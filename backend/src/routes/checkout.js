import { prepareCheckoutPricing } from "./checkoutPricing.js";
import { reserveCheckoutStock } from "../services/checkoutStock.js";
import { cleanupFailedCheckout } from "../services/checkoutCleanup.js";
import paymentNotifications from "./paymentNotifications.js";
// routes/checkout.js
// Endpoint: create-transaction, midtrans-notification (webhook), validate-stock

import { Router } from "express";
import { getAdminDb } from "../config/firebaseAdmin.js";
import { hashCustomerCancelToken } from "../utils/index.js";
import { rateLimit } from "../middleware/rateLimiter.js";
import { createSnapTransaction } from "../services/midtrans.js";
import { restoreReservedStock } from "../services/orders.js";
import { log } from "../services/logger.js";

import { normalizeRequestedItems } from "../services/pricing.js";

import { notifyOrderCreated, notifyAdminNewOrder } from "../services/whatsapp.js";
import { trackFunnelEvent } from "../services/funnelAnalytics.js";
import { optionalCustomerUser } from "../middleware/auth.js";
import {
  ensureCustomerProfile,
  releaseLoyaltyReservation,
  reserveRewardTransactions,
} from "../services/loyalty.js";
import {
  deriveCheckoutToken,
  generateSecureOrderId,
  hashOpaqueToken,
  isValidIdempotencyKey,
} from "../utils/customerSecurity.js";

import { getFeatureFlags } from "../services/featureFlags.js";

const router = Router();

const rawPaymentExpiry = Number.parseInt(process.env.PAYMENT_EXPIRY_MINUTES || "15", 10);
const PAYMENT_EXPIRY_MINUTES = Math.min(
  7 * 24 * 60,
  Math.max(5, Number.isFinite(rawPaymentExpiry) ? rawPaymentExpiry : 15)
);

// POST /api/create-transaction
router.post("/api/create-transaction", rateLimit, async (req, res) => {
  let cleanupContext = null;
  try {
    const {
      idempotencyKey,
      locale,
      customerName,
      customerEmail,
      customerPhone,
      address,
      items,
      couponCode,
      shippingQuoteToken,
      destinationAreaId,
      heroVariant,
      loyaltyPointsToRedeem,
      referralCreditToRedeem,
    } = req.body;
    const featureFlags = await getFeatureFlags();
    if (!featureFlags.loyalty && Number(loyaltyPointsToRedeem || 0) > 0) {
      return res.status(409).json({ error: "Penukaran poin sedang dinonaktifkan." });
    }
    if (!featureFlags.referral && Number(referralCreditToRedeem || 0) > 0) {
      return res.status(409).json({ error: "Program referral sedang dinonaktifkan." });
    }
    const orderLocale = locale === "en" ? "en" : "id";
    const normalizedPhone = String(customerPhone || "").replace(/\D/g, "");
    const normalizedEmail = String(customerEmail || "")
      .trim()
      .toLowerCase();
    if (!isValidIdempotencyKey(idempotencyKey)) {
      return res
        .status(400)
        .json({ error: "Kunci checkout tidak valid. Muat ulang halaman lalu coba lagi." });
    }
    if (!Array.isArray(items) || items.length === 0 || !destinationAreaId || !shippingQuoteToken) {
      return res.status(400).json({ error: "Data pesanan atau pengiriman tidak lengkap." });
    }
    if (
      String(customerName || "").trim().length < 2 ||
      String(customerName || "").trim().length > 100
    ) {
      return res.status(400).json({ error: "Nama pelanggan harus 2-100 karakter." });
    }
    if (normalizedPhone.length < 9 || normalizedPhone.length > 16) {
      return res.status(400).json({ error: "Nomor WhatsApp tidak valid." });
    }
    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: "Email pelanggan tidak valid." });
    }
    if (String(address || "").trim().length < 10 || String(address || "").trim().length > 1000) {
      return res.status(400).json({ error: "Alamat harus 10-1000 karakter." });
    }
    if (String(destinationAreaId).length > 200 || String(shippingQuoteToken).length > 3000) {
      return res.status(400).json({ error: "Data pengiriman tidak valid." });
    }
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) return res.status(500).json({ error: "Server key belum dikonfigurasi." });

    const db = getAdminDb();
    const firebaseUser = await optionalCustomerUser(req);
    if (firebaseUser?.email && firebaseUser.email.toLowerCase() !== normalizedEmail) {
      return res
        .status(403)
        .json({ error: "Email checkout harus sama dengan akun pelanggan yang sedang masuk." });
    }
    const customerProfile = firebaseUser?.uid
      ? await ensureCustomerProfile(firebaseUser.uid, normalizedEmail)
      : null;
    const normalizedReferralCode = featureFlags.referral
      ? String(customerProfile?.referredByCode || "")
      : "";
    const referrerUid = featureFlags.referral ? String(customerProfile?.referredByUid || "") : "";

    const checkoutRequestHash = hashOpaqueToken(idempotencyKey);
    const checkoutRequestRef = db.collection("checkoutRequests").doc(checkoutRequestHash);
    const checkoutClaim = await db.runTransaction(async (tx) => {
      const snapshot = await tx.get(checkoutRequestRef);
      if (snapshot.exists && snapshot.data().status !== "failed") {
        return { created: false, orderId: snapshot.data().orderId };
      }
      const newOrderId = generateSecureOrderId();
      tx.set(checkoutRequestRef, {
        orderId: newOrderId,
        status: "creating",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return { created: true, orderId: newOrderId };
    });
    const orderId = checkoutClaim.orderId;
    const customerAccessToken = deriveCheckoutToken(idempotencyKey, "customer-access");
    const customerCancelToken = deriveCheckoutToken(idempotencyKey, "customer-cancel");
    const failCheckoutClaim = () =>
      checkoutRequestRef.set(
        {
          status: "failed",
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

    if (!checkoutClaim.created) {
      const existingSnap = await db.collection("orders").doc(orderId).get();
      if (!existingSnap.exists) {
        return res.status(409).json({
          code: "CHECKOUT_IN_PROGRESS",
          error: "Checkout sedang dibuat. Coba lagi beberapa detik.",
        });
      }
      const existing = existingSnap.data();
      if (existing.snapToken && existing.status === "pending") {
        return res.status(200).json({
          token: existing.snapToken,
          redirect_url: existing.snapRedirectUrl || "",
          orderId,
          paymentExpiresAt: existing.paymentExpiresAt,
          paymentExpiryMinutes: existing.paymentExpiryMinutes || PAYMENT_EXPIRY_MINUTES,
          cancelToken: customerCancelToken,
          customerAccessToken,
          idempotent: true,
        });
      }
      return res
        .status(409)
        .json({ error: "Checkout ini sudah selesai atau tidak dapat digunakan lagi." });
    }

    cleanupContext = {
      db,
      verifiedItems: [],
      orderId,
      claimRef: null,
      orderCreated: false,
      midtransAttempted: false,
      checkoutRequestRef,
    };

    // FIX #5 + #10: Validasi stok, harga, DAN reserve stok dalam satu Firestore transaction
    // Semua product reads dilakukan paralel via getAll()
    const validItems = normalizeRequestedItems(items);
    if (validItems.length === 0) {
      await failCheckoutClaim();
      return res.status(400).json({ error: "Tidak ada item valid dalam pesanan." });
    }

    let verifiedItems;

    try {
      verifiedItems = await reserveCheckoutStock({ db, items, validItems, featureFlags });
    } catch (err) {
      if (err.type === "OUT_OF_STOCK") {
        await failCheckoutClaim();
        return res.status(400).json({ error: `Stok tidak cukup: ${err.message}` });
      }
      if (err.type === "PRICE_CHANGED") {
        await failCheckoutClaim();
        return res.status(409).json({
          code: "PRICE_CHANGED",
          error:
            "Harga produk baru saja berubah karena jadwal flash sale. Periksa kembali keranjang sebelum melanjutkan.",
          prices: err.prices,
        });
      }
      throw err;
    }

    cleanupContext = {
      db,
      verifiedItems,
      orderId,
      claimRef: null,
      orderCreated: false,
      midtransAttempted: false,
      checkoutRequestRef,
    };

    const pricing = await prepareCheckoutPricing({
      db,
      verifiedItems,
      shippingQuoteToken,
      destinationAreaId,
      couponCode,
      normalizedEmail,
      normalizedPhone,
      loyaltyPointsToRedeem,
      referralCreditToRedeem,
      firebaseUser,
      cleanupContext,
    });
    if (pricing.failure) {
      cleanupContext = null;
      return res.status(pricing.failure.status).json(pricing.failure.body);
    }
    const {
      subtotal,
      shippingAmount,
      shippingCourier,
      shippingService,
      verifiedDestinationAreaName,
      discountAmount,
      couponDiscountAmount,
      requestedPoints,
      loyaltyDiscountAmount,
      requestedReferralCredit,
      expectedAmount,
    } = pricing;

    const paymentStartedAtDate = new Date();
    const paymentStartedAt = paymentStartedAtDate.toISOString();
    const paymentExpiresAt = new Date(
      paymentStartedAtDate.getTime() + PAYMENT_EXPIRY_MINUTES * 60 * 1000
    ).toISOString();
    const customerCancelTokenHash = hashCustomerCancelToken(customerCancelToken);
    const customerAccessTokenHash = hashOpaqueToken(customerAccessToken);
    const flashSaleDiscount = verifiedItems.reduce(
      (sum, item) => sum + Number(item.flashSaleDiscountAmount || 0) * item.qty,
      0
    );
    const flashSaleIds = [
      ...new Set(verifiedItems.map((item) => item.flashSaleId).filter(Boolean)),
    ];

    const orderPayload = {
      orderId,
      locale: orderLocale,
      status: "pending",
      amount: expectedAmount,
      subtotal,
      discount: discountAmount,
      heroVariant: heroVariant === "A" || heroVariant === "B" ? heroVariant : "",
      couponDiscount: couponDiscountAmount,
      loyaltyDiscount: Math.max(0, loyaltyDiscountAmount),
      loyaltyPointsRedeemed: requestedPoints,
      referralCreditRedeemed: requestedReferralCredit,
      referralCode: normalizedReferralCode,
      referrerUid,
      flashSaleDiscount,
      flashSaleIds,
      shippingFee: shippingAmount,
      shippingCourier: shippingCourier || "",
      shippingService: shippingService || "",
      destinationAreaId: destinationAreaId || "",
      destinationAreaName: verifiedDestinationAreaName,
      couponCode: couponCode ? String(couponCode).trim().toUpperCase() : "",
      customerName: String(customerName || "").trim(),
      customerEmail: normalizedEmail,
      // Simpan id klaim kupon sekali-pakai agar bisa dilepas bila pembayaran gagal.
      couponClaimId: cleanupContext.claimRef ? cleanupContext.claimRef.id : "",
      customerPhone: normalizedPhone,
      address: String(address || "").trim(),
      items: verifiedItems.map((it) => ({
        id: it.id,
        name: it.name,
        nameEn: it.nameEn || "",
        price: it.price,
        regularPrice: it.regularPrice,
        flashSaleId: it.flashSaleId || "",
        flashSaleDiscountPercent: it.flashSaleDiscountPercent || 0,
        qty: it.qty,
      })),
      paymentSessionStatus: "creating",
      customerCancelTokenHash,
      customerAccessTokenHash,
      customerUid: firebaseUser?.uid || "",
      checkoutRequestHash,
      customerCancelEnabled: true,
      stockReserved: true, // FIX #5: flag stok sudah direserve
      paymentStartedAt,
      paymentExpiresAt,
      paymentExpiryMinutes: PAYMENT_EXPIRY_MINUTES,
      reminderSent: false,
      createdAt: paymentStartedAt,
      updatedAt: paymentStartedAt,
    };

    await db.runTransaction(async (tx) => {
      const orderRef = db.collection("orders").doc(orderId);
      if (!firebaseUser?.uid || (requestedPoints === 0 && requestedReferralCredit === 0)) {
        tx.create(orderRef, orderPayload);
        return;
      }
      const profileRef = db.collection("customerProfiles").doc(firebaseUser.uid);
      const profileSnapshot = await tx.get(profileRef);
      if (!profileSnapshot.exists)
        throw Object.assign(new Error("Profil pelanggan belum tersedia."), {
          code: "PROFILE_MISSING",
        });
      const profile = profileSnapshot.data();
      if (
        Number(profile.points || 0) < requestedPoints ||
        Number(profile.referralCredit || 0) < requestedReferralCredit
      ) {
        throw Object.assign(new Error("Saldo reward tidak mencukupi."), { code: "REWARD_BALANCE" });
      }
      tx.update(profileRef, {
        points: Number(profile.points || 0) - requestedPoints,
        referralCredit: Number(profile.referralCredit || 0) - requestedReferralCredit,
        updatedAt: paymentStartedAt,
      });
      reserveRewardTransactions(tx, db, {
        customerUid: firebaseUser.uid,
        orderId,
        points: requestedPoints,
        pointValue: Math.max(0, loyaltyDiscountAmount),
        referralCredit: requestedReferralCredit,
        createdAt: paymentStartedAt,
      });
      tx.create(orderRef, orderPayload);
    });
    cleanupContext.orderCreated = true;
    cleanupContext.midtransAttempted = true;

    const midtransRes = await createSnapTransaction(verifiedItems, {
      orderId,
      expectedAmount,
      customerName: String(customerName || "").trim(),
      customerEmail: normalizedEmail,
      customerPhone: normalizedPhone,
      discountAmount,
      couponCode: couponCode ? String(couponCode).trim().toUpperCase() : "",
      shippingAmount,
      shippingCourier,
      shippingService,
      paymentStartedAtDate,
      PAYMENT_EXPIRY_MINUTES,
    });

    const data = await midtransRes.json();
    if (!midtransRes.ok) {
      log("error", "checkout", "Midtrans create-transaction error", { data });
      // FIX #5: Restore stock jika Midtrans gagal
      await restoreReservedStock(db, verifiedItems);
      // FIX: Clean up coupon claim so customer can retry
      if (couponCode && (normalizedEmail || normalizedPhone)) {
        const identifier = normalizedEmail || normalizedPhone;
        const normalizedCouponCode = String(couponCode).trim().toUpperCase();
        const claimDocId = `${normalizedCouponCode}__${identifier.replace(/[^a-zA-Z0-9@._-]/g, "_")}`;
        await db
          .collection("couponClaims")
          .doc(claimDocId)
          .delete()
          .catch((e) =>
            log("warn", "checkout", "Failed to clean up coupon claim", { error: e.message })
          );
      }
      await db.collection("orders").doc(orderId).update({
        status: "failed",
        paymentSessionStatus: "failed",
        failReason: "create_transaction_error",
        stockReserved: false,
        updatedAt: new Date().toISOString(),
      });
      const failedOrder = await db.collection("orders").doc(orderId).get();
      if (failedOrder.exists) await releaseLoyaltyReservation(db, failedOrder.data());
      await checkoutRequestRef.set(
        { status: "failed", updatedAt: new Date().toISOString() },
        { merge: true }
      );
      return res
        .status(midtransRes.status)
        .json({ error: data.error_messages || "Gagal membuat transaksi." });
    }
    await db
      .collection("orders")
      .doc(orderId)
      .update({
        snapToken: data.token,
        snapRedirectUrl: data.redirect_url || "",
        paymentSessionStatus: "active",
        updatedAt: new Date().toISOString(),
      });
    await checkoutRequestRef.set(
      { status: "active", updatedAt: new Date().toISOString() },
      { merge: true }
    );
    cleanupContext = null;

    const notificationOrder = {
      orderId,
      locale: orderLocale,
      customerName: String(customerName || "").trim(),
      customerEmail: normalizedEmail,
      customerPhone: normalizedPhone,
      items: verifiedItems.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
      })),
      total: expectedAmount,
      amount: expectedAmount,
    };

    // Opsional dan fire-and-forget. Checkout tetap sukses walau provider
    // WhatsApp atau pencatatan funnel sedang tidak tersedia.
    notifyOrderCreated(notificationOrder, orderId).catch((error) =>
      log("warn", "checkout", "Gagal kirim WhatsApp pelanggan", { error: error.message, orderId })
    );
    notifyAdminNewOrder(notificationOrder, orderId).catch((error) =>
      log("warn", "checkout", "Gagal kirim WhatsApp admin", { error: error.message, orderId })
    );
    trackFunnelEvent("checkout").catch(() => {});

    return res.status(200).json({
      token: data.token,
      redirect_url: data.redirect_url,
      orderId,
      paymentExpiresAt,
      paymentExpiryMinutes: PAYMENT_EXPIRY_MINUTES,
      cancelToken: customerCancelToken,
      customerAccessToken,
    });
  } catch (err) {
    log("error", "checkout", "create-transaction error", { error: err.message });
    const cleanupResult = await cleanupFailedCheckout(cleanupContext, "unexpected_checkout_error");
    const uncertain = cleanupResult === "uncertain";
    return res.status(uncertain ? 502 : 500).json({
      error: uncertain
        ? "Status pembayaran belum dapat dipastikan. Jangan mengulang pembayaran sebelum menghubungi Customer Service."
        : "Terjadi kesalahan di server.",
    });
  }
});

// POST /api/midtrans-notification — Webhook

// POST /api/validate-stock

router.use(paymentNotifications);

export default router;
