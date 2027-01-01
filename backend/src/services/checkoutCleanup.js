import { cancelMidtransTransaction } from "./midtrans.js";
import { restoreReservedStock } from "./orders.js";
import { log } from "./logger.js";
import { releaseLoyaltyReservation } from "./loyalty.js";

export async function cleanupFailedCheckout(context, reason = "checkout_error") {
  if (!context?.db || !Array.isArray(context.verifiedItems)) return "not-needed";

  let safeToRelease = context.midtransAttempted !== true;
  if (context.midtransAttempted) {
    try {
      const cancellation = await cancelMidtransTransaction(context.orderId);
      safeToRelease = cancellation.ok === true;
    } catch (error) {
      log("error", "checkout", "Tidak dapat memastikan pembatalan Midtrans", {
        orderId: context.orderId,
        error: error.message,
      });
      safeToRelease = false;
    }
  }

  if (!safeToRelease) {
    if (context.orderCreated) {
      await context.db
        .collection("orders")
        .doc(context.orderId)
        .update({
          paymentSessionStatus: "uncertain",
          failReason: "midtrans_state_uncertain",
          updatedAt: new Date().toISOString(),
        })
        .catch((error) =>
          log("error", "checkout", "Gagal menandai status transaksi tidak pasti", {
            orderId: context.orderId,
            error: error.message,
          })
        );
    }
    return "uncertain";
  }

  await restoreReservedStock(context.db, context.verifiedItems);
  if (context.claimRef) {
    await context.claimRef.delete().catch((error) =>
      log("warn", "checkout", "Gagal membersihkan claim kupon", {
        orderId: context.orderId,
        error: error.message,
      })
    );
  }
  if (context.orderCreated) {
    await context.db
      .collection("orders")
      .doc(context.orderId)
      .update({
        status: "failed",
        paymentSessionStatus: "failed",
        failReason: reason,
        stockReserved: false,
        updatedAt: new Date().toISOString(),
      })
      .catch((error) =>
        log("error", "checkout", "Gagal memperbarui order yang gagal", {
          orderId: context.orderId,
          error: error.message,
        })
      );
    const failedOrder = await context.db.collection("orders").doc(context.orderId).get();
    if (failedOrder.exists) await releaseLoyaltyReservation(context.db, failedOrder.data());
  }
  if (context.checkoutRequestRef) {
    await context.checkoutRequestRef.set(
      { status: "failed", updatedAt: new Date().toISOString() },
      { merge: true }
    );
  }
  return "released";
}
