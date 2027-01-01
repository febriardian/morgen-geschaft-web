import { Router } from "express";
import { getAdminDb } from "../config/firebaseAdmin.js";
import { rateLimit, webhookRateLimit } from "../middleware/rateLimiter.js";
import {
  handleOrderBecamePaid,
  restoreReservedStock,
  releaseCouponClaim,
} from "../services/orders.js";
import { log } from "../services/logger.js";
import {
  paymentAmountMatches,
  resolveOrderStatusTransition,
  verifyMidtransSignature,
} from "../utils/security.js";
import { parseCidr, ipMatchesCidrs } from "../utils/webhookIp.js";
import { trackFunnelEvent } from "../services/funnelAnalytics.js";
import { releaseLoyaltyReservation } from "../services/loyalty.js";

const router = Router();

const WEBHOOK_ALLOWED_IPS = (process.env.MIDTRANS_WEBHOOK_IPS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const PARSED_WEBHOOK_CIDRS = WEBHOOK_ALLOWED_IPS.map(parseCidr).filter(Boolean);

function isWebhookIpAllowed(ip) {
  if (PARSED_WEBHOOK_CIDRS.length === 0) return true; // no whitelist configured
  return ipMatchesCidrs(ip, PARSED_WEBHOOK_CIDRS);
}

router.post("/api/midtrans-notification", webhookRateLimit, async (req, res) => {
  try {
    const body = req.body;
    const { order_id, status_code, gross_amount, signature_key, transaction_status } = body;
    if (!order_id || !status_code || !gross_amount || !signature_key)
      return res.status(400).json({ error: "Notifikasi tidak lengkap." });

    // Type validation — semua field webhook harus string
    if (
      typeof order_id !== "string" ||
      typeof status_code !== "string" ||
      typeof gross_amount !== "string" ||
      typeof signature_key !== "string" ||
      (transaction_status !== undefined && typeof transaction_status !== "string")
    ) {
      log("warn", "webhook", "Webhook payload type mismatch", {
        order_id: typeof order_id,
        status_code: typeof status_code,
      });
      return res.status(400).json({ error: "Invalid payload types." });
    }

    // FIX #4: Log source IP + optional IP whitelist
    const sourceIp = String(req.ip || req.connection?.remoteAddress || "unknown").replace(
      /^::ffff:/,
      ""
    );
    log("info", "webhook", `Midtrans notification from ${sourceIp}`, {
      ip: sourceIp,
      orderId: order_id,
      status: transaction_status,
    });
    if (!isWebhookIpAllowed(req.ip)) {
      log("warn", "webhook", `Webhook IP ${sourceIp} not in whitelist — REJECTED`, {
        ip: sourceIp,
        orderId: order_id,
      });
      return res.status(403).json({ error: "IP tidak diizinkan." });
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!verifyMidtransSignature(order_id, status_code, gross_amount, serverKey, signature_key)) {
      log("warn", "webhook", "Signature tidak valid", { orderId: order_id });
      return res.status(403).json({ error: "Signature tidak valid." });
    }

    const db = getAdminDb();
    const orderRef = db.collection("orders").doc(order_id);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists)
      return res.status(200).json({ message: "Order tidak ditemukan, diabaikan." });

    const order = orderSnap.data();

    const nextStatus = resolveOrderStatusTransition(order.status, transaction_status);
    if (nextStatus === "paid" && !paymentAmountMatches(order.amount, gross_amount)) {
      log("warn", "webhook", "gross_amount tidak cocok dengan order.amount", {
        orderId: order_id,
        grossAmount: gross_amount,
        orderAmount: order.amount,
      });
      await orderRef.update({
        paymentSessionStatus: "amount_mismatch",
        manualReviewRequired: true,
        receivedGrossAmount: String(gross_amount),
        updatedAt: new Date().toISOString(),
      });
      return res
        .status(200)
        .json({ message: "Nominal tidak cocok; pembayaran ditahan untuk review." });
    }
    const isSuccess = nextStatus === "paid";
    const isExpired = nextStatus === "expired";
    const isCancelled = nextStatus === "cancelled";
    const isFailed = nextStatus === "failed";

    if (isSuccess) {
      await handleOrderBecamePaid(order_id, {
        paymentType: body.payment_type,
        transactionId: body.transaction_id,
        transactionStatus: transaction_status,
        settlementTime: body.settlement_time,
        transactionTime: body.transaction_time,
      });
    } else if (isExpired && order.status !== "paid") {
      // FIX #5: Restore stock saat expire via webhook
      if (order.stockReserved) {
        await restoreReservedStock(db, order.items || []);
      }
      await orderRef.update({
        status: "expired",
        paymentSessionStatus: "expired",
        failReason: "payment_expired",
        transactionStatus: transaction_status,
        snapToken: null,
        snapRedirectUrl: null,
        stockReserved: false,
        expiredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else if (isCancelled && order.status !== "paid") {
      // FIX #5: Restore stock saat cancel via webhook
      if (order.stockReserved) {
        await restoreReservedStock(db, order.items || []);
      }
      const cancelledAt = new Date().toISOString();
      await orderRef.update({
        status: "cancelled",
        paymentSessionStatus: "cancelled",
        failReason: "payment_cancelled",
        transactionStatus: transaction_status,
        snapToken: null,
        snapRedirectUrl: null,
        stockReserved: false,
        cancellationSource: order.cancellationSource || "payment_gateway",
        cancelledBy: order.cancelledBy || "system",
        cancelledAt: order.cancelledAt || cancelledAt,
        customerCancelEnabled: false,
        updatedAt: cancelledAt,
      });
    } else if (isFailed && order.status !== "paid") {
      // FIX #5: Restore stock saat fail via webhook
      if (order.stockReserved) {
        await restoreReservedStock(db, order.items || []);
      }
      await orderRef.update({
        status: "failed",
        paymentSessionStatus: "failed",
        failReason: transaction_status,
        transactionStatus: transaction_status,
        snapToken: null,
        snapRedirectUrl: null,
        stockReserved: false,
        updatedAt: new Date().toISOString(),
      });
    }

    // Lepas klaim kupon sekali-pakai bila pembayaran gagal/kedaluwarsa/dibatalkan
    // agar pelanggan dapat memakainya lagi. Klaim TIDAK dilepas untuk order paid.
    const isTerminalPaymentFailure =
      isExpired ||
      isCancelled ||
      isFailed ||
      ["expired", "cancelled", "failed"].includes(order.status);
    if (isTerminalPaymentFailure && order.status !== "paid") {
      await releaseCouponClaim(db, order);
      const failedOrder = await orderRef.get();
      if (failedOrder.exists) await releaseLoyaltyReservation(db, failedOrder.data());
    }

    return res.status(200).json({ message: "OK" });
  } catch (err) {
    log("error", "webhook", "midtrans-notification error", { error: err.message });
    return res.status(200).json({ message: "Error dicatat di server." });
  }
});

router.post("/api/validate-stock", rateLimit, async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: "Data item tidak lengkap." });
    const db = getAdminDb();

    // FIX #10: Parallel reads
    const refs = items.map((item) => db.collection("products").doc(item.id));
    const snaps = await db.getAll(...refs);

    const issues = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const snap = snaps[i];
      if (!snap.exists) {
        issues.push({ id: item.id, name: item.name, issue: "not_found" });
        continue;
      }
      const currentStock = snap.data().stock || 0;
      if (currentStock < item.qty)
        issues.push({
          id: item.id,
          name: item.name,
          issue: "insufficient",
          available: currentStock,
          requested: item.qty,
        });
    }
    if (issues.length > 0) return res.status(200).json({ valid: false, issues });
    trackFunnelEvent("addToCart").catch(() => {});
    return res.status(200).json({ valid: true });
  } catch (err) {
    log("error", "checkout", "validate-stock error", { error: err.message });
    return res.status(500).json({ error: "Gagal validasi stok." });
  }
});

export default router;
