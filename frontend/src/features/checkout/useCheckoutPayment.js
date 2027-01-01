import { useState, useRef, useCallback, useEffect } from "react";
import { usePaymentCountdown } from "../../hooks/usePaymentCountdown.js";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";
import {
  clearPaymentSession,
  saveOrderToLocalHistory,
  savePaymentSession,
  saveCustomerData,
} from "../../utils/paymentStorage.js";
import { openMidtransPayment } from "../../utils/midtrans.js";
import { createCheckoutIdempotencyKey, createCheckoutTransaction } from "./checkoutTransaction.js";
import { copyTextWithFallback } from "../../utils/general.js";

export function useCheckoutPayment({
  contact,
  shipping,
  discounts,
  setStep,
  open,
  step,
  cart,
  locale,
  customer,
  featureFlags,
}) {
  const { name, email, phone, addressDetail, fullAddress } = contact;
  const { selectedArea, selectedShipping, shippingFree } = shipping;
  const { appliedCoupon } = discounts;
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentResult, setPaymentResult] = useState(null);
  const [paidOrderId, setPaidOrderId] = useState("");
  const [pendingPaymentSession, setPendingPaymentSession] = useState(null);
  const [copiedPaymentId, setCopiedPaymentId] = useState(false);
  const checkoutIdempotencyKey = useRef("");
  const pendingPaymentCountdown = usePaymentCountdown(pendingPaymentSession?.expiresAt);
  const paymentSessionRef = useRef(null);
  const callbackTimers = useRef(new Set());
  paymentSessionRef.current = open ? pendingPaymentSession : null;
  const pendingOrderId = pendingPaymentSession?.orderId;

  const clearCallbackTimers = useCallback(() => {
    callbackTimers.current.forEach((timer) => window.clearTimeout(timer));
    callbackTimers.current.clear();
  }, []);

  useEffect(() => {
    if (!open) paymentSessionRef.current = null;
    return () => {
      paymentSessionRef.current = null;
      clearCallbackTimers();
    };
  }, [open, clearCallbackTimers]);

  const scheduleCallback = (callback, delay) => {
    const timer = window.setTimeout(() => {
      callbackTimers.current.delete(timer);
      void callback();
    }, delay);
    callbackTimers.current.add(timer);
  };

  const syncCheckoutPaymentStatus = useCallback(
    async (session) => {
      if (!session?.orderId) return null;
      try {
        const response = await apiFetch(
          `/api/orders/${encodeURIComponent(session.orderId)}/payment-expire-check`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(session.customerAccessToken
                ? { "X-Customer-Access-Token": session.customerAccessToken }
                : {}),
            },
            body: JSON.stringify({ phone, customerAccessToken: session.customerAccessToken || "" }),
          }
        );
        const data = await readJsonResponse(response);
        if (!response.ok || paymentSessionRef.current?.orderId !== session.orderId) return null;

        const status = data.status || null;
        if (["expired", "failed", "cancelled"].includes(status)) {
          clearPaymentSession(session.orderId);
          paymentSessionRef.current = null;
          setPendingPaymentSession(null);
          setPaymentResult(status === "expired" ? "expired" : "failed");
          setPaymentError(
            status === "expired"
              ? "Sesi pembayaran sudah kedaluwarsa. Buat pesanan baru untuk mencoba kembali."
              : "Transaksi tidak dapat dilanjutkan. Silakan buat pesanan baru."
          );
          setStep(3);
        } else if (status === "paid") {
          clearPaymentSession(session.orderId);
          paymentSessionRef.current = null;
          setPendingPaymentSession(null);
          setPaymentResult("success");
          setPaymentError("");
          setStep(3);
        } else if (status === "pending" && data.paymentExpiresAt) {
          setPendingPaymentSession((current) =>
            current?.orderId === session.orderId
              ? { ...current, expiresAt: data.paymentExpiresAt }
              : current
          );
        }
        return status;
      } catch {
        return null;
      }
    },
    [phone, setStep]
  );
  useEffect(() => {
    if (!open || step !== 3 || paymentResult === "success" || !pendingOrderId) return undefined;
    const check = () => void syncCheckoutPaymentStatus(paymentSessionRef.current);
    check();
    const timer = window.setInterval(check, 20000);
    return () => {
      window.clearInterval(timer);
    };
  }, [open, step, paymentResult, pendingOrderId, syncCheckoutPaymentStatus]);
  const openSnapPayment = async (session) => {
    if (!session?.orderId || (!session?.token && !session?.redirectUrl)) {
      setPaymentError("Sesi pembayaran tidak tersedia.");
      setIsPaying(false);
      return;
    }

    saveOrderToLocalHistory(session.orderId, { email, phone });
    savePaymentSession(session);
    setPaidOrderId(session.orderId);
    paymentSessionRef.current = session;
    setPendingPaymentSession(session);
    setIsPaying(true);

    try {
      await openMidtransPayment({
        token: session.token,
        redirectUrl: session.redirectUrl,
        callbacks: {
          onSuccess: () => {
            if (paymentSessionRef.current?.orderId !== session.orderId) return;
            clearPaymentSession(session.orderId);
            paymentSessionRef.current = null;
            setPendingPaymentSession(null);
            if (appliedCoupon?.singleUse) {
              try {
                const usedCoupons = JSON.parse(localStorage.getItem("mg_used_coupons") || "[]");
                if (!usedCoupons.includes(appliedCoupon.code)) {
                  usedCoupons.push(appliedCoupon.code);
                  localStorage.setItem("mg_used_coupons", JSON.stringify(usedCoupons));
                }
              } catch {
                /* abaikan */
              }
            }
            setPaymentResult("success");
            setStep(3);
            setIsPaying(false);
          },
          onPending: () => {
            if (paymentSessionRef.current?.orderId !== session.orderId) return;
            setPaymentResult("pending");
            setStep(3);
            setIsPaying(false);
          },
          onError: () => {
            if (paymentSessionRef.current?.orderId !== session.orderId) return;
            setPaymentResult("pending");
            setStep(3);
            setIsPaying(false);
            scheduleCallback(async () => {
              if (paymentSessionRef.current?.orderId !== session.orderId) return;
              const status = await syncCheckoutPaymentStatus(session);
              if (
                paymentSessionRef.current?.orderId === session.orderId &&
                !["paid", "expired", "failed", "cancelled"].includes(status)
              ) {
                setPaymentError(
                  "Pembayaran belum berhasil. Kamu masih dapat mencoba lagi selama waktunya tersedia."
                );
              }
            }, 350);
          },
          onClose: () => {
            if (paymentSessionRef.current?.orderId !== session.orderId) return;
            // Popup ditutup bukan berarti order hilang. Simpan sesi dan tampilkan
            // halaman menunggu pembayaran agar pembeli bisa melanjutkan lagi.
            setPaymentResult("pending");
            setStep(3);
            setIsPaying(false);
            scheduleCallback(() => {
              if (paymentSessionRef.current?.orderId === session.orderId) {
                return syncCheckoutPaymentStatus(session);
              }
            }, 500);
          },
        },
      });
    } catch (error) {
      setPaymentError(error?.message || "Modul pembayaran gagal dibuka.");
      setIsPaying(false);
    }
  };
  const resumeCheckoutPayment = async () => {
    setPaymentError("");
    if (!pendingPaymentSession) return;
    setIsPaying(true);

    const status = await syncCheckoutPaymentStatus(pendingPaymentSession);
    if (paymentSessionRef.current?.orderId !== pendingPaymentSession.orderId) {
      setIsPaying(false);
      return;
    }
    if (["paid", "expired", "failed", "cancelled"].includes(status)) {
      setIsPaying(false);
      return;
    }
    if (pendingPaymentCountdown.expired) {
      setIsPaying(false);
      await syncCheckoutPaymentStatus(pendingPaymentSession);
      setPaymentError("Waktu pembayaran sudah berakhir. Tutup halaman ini lalu buat pesanan baru.");
      return;
    }
    await openSnapPayment(pendingPaymentSession);
  };
  const payWithMidtrans = async () => {
    setPaymentError("");
    if (!name || !phone || !addressDetail || !selectedArea) {
      setPaymentError("Lengkapi nama, no. HP, area tujuan, dan alamat dulu.");
      return;
    }
    if (!shippingFree && !selectedShipping) {
      setPaymentError("Pilih jasa pengiriman dulu.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setPaymentError("Format email tidak valid. Kosongkan jika tidak ingin menerima invoice.");
      return;
    }
    saveCustomerData({ name, email, phone, address: fullAddress });
    setIsPaying(true);

    // [FIX #4] Validasi stok dulu sebelum create transaction
    try {
      const stockCheck = await apiFetch(`/api/validate-stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart.map((c) => ({ id: c.id, name: c.name, qty: c.qty })) }),
      });
      const stockResult = await readJsonResponse(stockCheck);
      if (stockCheck.ok && stockResult.valid === false) {
        const msgs = stockResult.issues.map((i) =>
          i.issue === "not_found"
            ? `${i.name}: produk tidak tersedia`
            : `${i.name}: sisa stok ${i.available}`
        );
        setPaymentError("Stok berubah: " + msgs.join(", ") + ". Sesuaikan keranjangmu.");
        setIsPaying(false);
        return;
      }
    } catch {
      // Kalau endpoint validate-stock gagal, lanjut saja — create-transaction juga validasi stok
    }

    try {
      if (!checkoutIdempotencyKey.current) {
        checkoutIdempotencyKey.current = createCheckoutIdempotencyKey();
      }
      const session = await createCheckoutTransaction({
        idempotencyKey: checkoutIdempotencyKey.current,
        locale,
        customer,
        featureFlags,
        cart,
        contact,
        shipping,
        discounts,
      });
      checkoutIdempotencyKey.current = "";
      await openSnapPayment(session);
    } catch (err) {
      if (!String(err.message || "").includes("sedang dibuat")) checkoutIdempotencyKey.current = "";
      setPaymentError(err.message || "Terjadi kesalahan, coba lagi.");
      setIsPaying(false);
    }
  };
  const copyPaymentOrderId = async () => {
    if (!paidOrderId) return;
    const success = await copyTextWithFallback(paidOrderId);
    if (!success) {
      setPaymentError(
        "ID pesanan tidak dapat disalin otomatis. Silakan blok dan salin secara manual."
      );
      return;
    }
    setCopiedPaymentId(true);
    scheduleCallback(() => setCopiedPaymentId(false), 1800);
  };
  const resetPayment = () => {
    clearCallbackTimers();
    paymentSessionRef.current = null;
    setIsPaying(false);
    setPaidOrderId("");
    setPaymentError("");
    setPaymentResult(null);
    setPendingPaymentSession(null);
    setCopiedPaymentId(false);
    checkoutIdempotencyKey.current = "";
  };
  return {
    isPaying,
    paymentError,
    paymentResult,
    paidOrderId,
    pendingPaymentSession,
    copiedPaymentId,
    pendingPaymentCountdown,
    payWithMidtrans,
    resumeCheckoutPayment,
    copyPaymentOrderId,
    resetPayment,
  };
}
