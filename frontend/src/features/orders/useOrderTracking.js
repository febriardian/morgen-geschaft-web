import { useState, useMemo, useEffect, useCallback } from "react";
import { API_BASE, ORDER_STATUS_LABEL } from "../../config/constants.js";
import { usePaymentCountdown } from "../../hooks/usePaymentCountdown.js";
import {
  clearPaymentSession,
  getLocalOrderHistory,
  getOrderAccessToken,
  getPaymentSession,
  loadSavedCustomer,
} from "../../utils/paymentStorage.js";
import { openMidtransPayment } from "../../utils/midtrans.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { localizedOrderStatus } from "../../i18n/locale.js";
import { customerAuthorizationHeader } from "../../services/customerAuth.js";

export function useOrderTracking() {
  const { locale } = useLocale();

  const [orderId, setOrderId] = useState("");

  const [phone, setPhone] = useState(() => loadSavedCustomer().phone || "");

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);

  const [tracking, setTracking] = useState(null);

  const [trackingLoading, setTrackingLoading] = useState(false);

  const [trackingError, setTrackingError] = useState("");

  const [paymentActionError, setPaymentActionError] = useState("");

  const [resumingPayment, setResumingPayment] = useState(false);

  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const [cancellingOrder, setCancellingOrder] = useState(false);

  const localPaymentSession = useMemo(
    () => (order?.id ? getPaymentSession(order.id) : null),
    [order?.id, order?.snapToken, order?.paymentExpiresAt]
  );

  const paymentToken = localPaymentSession?.token || order?.snapToken || "";

  const paymentRedirectUrl = localPaymentSession?.redirectUrl || order?.snapRedirectUrl || "";

  const paymentCancelToken = localPaymentSession?.cancelToken || "";

  const customerAccessToken = getOrderAccessToken(order?.id);

  const paymentExpiresAt = order?.paymentExpiresAt || localPaymentSession?.expiresAt || "";

  const paymentCountdown = usePaymentCountdown(paymentExpiresAt);

  const visibleOrderStatus =
    order?.status === "pending" && paymentCountdown.expired ? "expired" : order?.status;

  const visibleOrderStatusLabel =
    visibleOrderStatus === "cancelled" &&
    (order?.cancelledBy === "customer" || order?.cancellationSource === "customer")
      ? locale === "en"
        ? "Cancelled by customer"
        : "Dibatalkan oleh pelanggan"
      : localizedOrderStatus(visibleOrderStatus, locale) ||
        ORDER_STATUS_LABEL[visibleOrderStatus]?.label ||
        visibleOrderStatus;

  const syncPaymentStatus = useCallback(
    async (targetOrderId) => {
      if (!targetOrderId) return null;
      try {
        const accountHeaders = await customerAuthorizationHeader().catch(() => ({}));
        const response = await fetch(
          `${API_BASE}/api/orders/${encodeURIComponent(targetOrderId)}/payment-expire-check`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(customerAccessToken ? { "X-Customer-Access-Token": customerAccessToken } : {}),
              ...accountHeaders,
            },
            body: JSON.stringify({ phone, customerAccessToken }),
          }
        );
        const data = await response.json().catch(() => ({}));
        if (!response.ok) return null;

        const syncedStatus = data.status || null;
        if (["paid", "expired", "failed", "cancelled"].includes(syncedStatus)) {
          clearPaymentSession(targetOrderId);
          setOrder((current) =>
            current && current.id === targetOrderId
              ? {
                  ...current,
                  status: syncedStatus,
                  transactionStatus: data.transactionStatus || current.transactionStatus,
                  paymentSessionStatus: syncedStatus,
                  snapToken: null,
                  snapRedirectUrl: null,
                }
              : current
          );
        } else if (syncedStatus === "pending" && data.paymentExpiresAt) {
          setOrder((current) =>
            current && current.id === targetOrderId
              ? { ...current, paymentExpiresAt: data.paymentExpiresAt }
              : current
          );
        }
        return syncedStatus;
      } catch {
        return null;
      }
    },
    [phone, customerAccessToken]
  );

  const fetchTracking = async (waybill, courier) => {
    setTrackingLoading(true);
    setTrackingError("");
    setTracking(null);
    try {
      const res = await fetch(
        `${API_BASE}/api/shipping/track?waybill=${encodeURIComponent(waybill)}&courier=${encodeURIComponent(courier)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTracking(data);
    } catch (err) {
      setTrackingError(err.message || "Gagal mengambil data tracking.");
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    setHistory(getLocalOrderHistory());
  }, []);

  useEffect(() => {
    const h = getLocalOrderHistory();
    if (h.length > 0 && !order && !orderId) {
      lookupOrder(h[0]);
    }
  }, []);

  const lookupOrder = async (id) => {
    const targetId = (id || orderId).trim();
    if (!targetId || !phone.trim()) {
      setError("Masukkan ID pesanan dan nomor WhatsApp yang digunakan saat checkout.");
      return;
    }
    setLoading(true);
    setError("");
    setPaymentActionError("");
    setOrder(null);
    setTracking(null);
    setTrackingError("");
    try {
      const accountHeaders = await customerAuthorizationHeader().catch(() => ({}));
      const response = await fetch(`${API_BASE}/api/orders/lookup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(getOrderAccessToken(targetId)
            ? { "X-Customer-Access-Token": getOrderAccessToken(targetId) }
            : {}),
          ...accountHeaders,
        },
        body: JSON.stringify({
          orderId: targetId,
          phone,
          customerAccessToken: getOrderAccessToken(targetId),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.order) {
        throw new Error(data.error || "Pesanan tidak ditemukan. Periksa ID dan nomor WhatsApp.");
      }
      setOrder(data.order);
    } catch {
      setError("Gagal mengambil data pesanan. Coba lagi sebentar.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleTrackOrderRequest = (event) => {
      const requestedId = String(event?.detail?.orderId || "").trim();
      if (!requestedId) return;
      setHistory(getLocalOrderHistory());
      setOrderId(requestedId);
      lookupOrder(requestedId);
    };

    window.addEventListener("mg:track-order", handleTrackOrderRequest);
    return () => window.removeEventListener("mg:track-order", handleTrackOrderRequest);
  }, []);

  useEffect(() => {
    if (!order?.id || order.status !== "pending") return undefined;

    let cancelled = false;
    const checkStatus = async () => {
      const syncedStatus = await syncPaymentStatus(order.id);
      if (cancelled || !syncedStatus) return;
      if (["paid", "expired", "failed", "cancelled"].includes(syncedStatus)) {
        setPaymentActionError("");
      }
    };

    // Cek langsung dan lanjutkan polling. Ini tetap bekerja walaupun order lama
    // belum mempunyai paymentExpiresAt, karena status diambil dari Midtrans.
    checkStatus();
    const timer = window.setInterval(checkStatus, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [order?.id, order?.status, syncPaymentStatus]);

  const resumePayment = async () => {
    setPaymentActionError("");
    if (!order?.id || visibleOrderStatus !== "pending") return;

    setResumingPayment(true);
    const syncedStatus = await syncPaymentStatus(order.id);
    if (["paid", "expired", "failed", "cancelled"].includes(syncedStatus)) {
      setResumingPayment(false);
      if (syncedStatus === "expired") {
        setPaymentActionError("");
      }
      return;
    }

    if (paymentCountdown.expired) {
      setResumingPayment(false);
      await syncPaymentStatus(order.id);
      setPaymentActionError("Waktu pembayaran sudah berakhir. Silakan buat pesanan baru.");
      return;
    }
    if (!paymentToken && !paymentRedirectUrl) {
      setResumingPayment(false);
      setPaymentActionError("Sesi pembayaran tidak ditemukan pada perangkat ini.");
      return;
    }

    try {
      await openMidtransPayment({
        token: paymentToken,
        redirectUrl: paymentRedirectUrl,
        callbacks: {
          onSuccess: () => {
            clearPaymentSession(order.id);
            setResumingPayment(false);
            window.setTimeout(() => {
              syncPaymentStatus(order.id).then(() => lookupOrder(order.id));
            }, 900);
          },
          onPending: () => {
            setResumingPayment(false);
            window.setTimeout(() => syncPaymentStatus(order.id), 600);
          },
          onError: () => {
            setResumingPayment(false);
            window.setTimeout(async () => {
              const status = await syncPaymentStatus(order.id);
              if (status === "expired") {
                setPaymentActionError("");
              } else {
                setPaymentActionError(
                  "Pembayaran belum berhasil. Kamu masih dapat mencoba lagi selama waktunya tersedia."
                );
              }
            }, 350);
          },
          onClose: () => {
            setResumingPayment(false);
            window.setTimeout(() => syncPaymentStatus(order.id), 500);
          },
        },
      });
    } catch (error) {
      setResumingPayment(false);
      setPaymentActionError(error?.message || "Pembayaran tidak dapat dibuka.");
    }
  };
  return {
    locale,
    orderId,
    setOrderId,
    phone,
    setPhone,
    order,
    setOrder,
    loading,
    error,
    history,
    tracking,
    trackingLoading,
    trackingError,
    paymentActionError,
    setPaymentActionError,
    resumingPayment,
    copiedOrderId,
    setCopiedOrderId,
    showCancelConfirm,
    setShowCancelConfirm,
    cancellingOrder,
    setCancellingOrder,
    paymentToken,
    paymentRedirectUrl,
    paymentCancelToken,
    paymentExpiresAt,
    paymentCountdown,
    visibleOrderStatus,
    visibleOrderStatusLabel,
    fetchTracking,
    lookupOrder,
    resumePayment,
  };
}
