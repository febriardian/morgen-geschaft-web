import { cleanupFailedCheckout } from "../services/checkoutCleanup.js";
import { shippingItemsFingerprint, verifyShippingQuoteToken } from "../services/shippingQuote.js";
import { calculateCouponDiscount, calculateOrderTotal } from "../services/pricing.js";
import { loyaltyRedemptionValue, maximumRedeemablePoints } from "../services/loyalty.js";

export async function prepareCheckoutPricing({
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
}) {
  // Validate the signed shipping quote before coupon claims are created.
  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  let shippingQuote;
  try {
    shippingQuote = verifyShippingQuoteToken(shippingQuoteToken, {
      destinationAreaId,
      itemHash: shippingItemsFingerprint(verifiedItems),
    });
  } catch (quoteError) {
    await cleanupFailedCheckout(cleanupContext, "shipping_quote_invalid");
    cleanupContext = null;
    return {
      failure: {
        status: 400,
        body: { error: quoteError.message || "Quote pengiriman tidak valid." },
      },
    };
  }

  const shippingAmount = Math.max(0, Number(shippingQuote.shippingFee || 0));
  const shippingCourier = String(shippingQuote.shippingCourier || "");
  const shippingService = String(shippingQuote.shippingService || "");
  const verifiedDestinationAreaName = String(shippingQuote.destinationAreaName || "");

  // Validate and calculate the coupon with server-side product prices.
  let discountAmount = 0;
  if (couponCode) {
    const normalizedCouponCode = String(couponCode).trim().toUpperCase();
    const couponSnap = await db.collection("coupons").doc(normalizedCouponCode).get();
    if (!couponSnap.exists) {
      await cleanupFailedCheckout(cleanupContext, "coupon_invalid");
      cleanupContext = null;
      return { failure: { status: 400, body: { error: "Kupon tidak valid." } } };
    }
    const couponData = couponSnap.data();

    if (
      couponData.active === false ||
      (couponData.expiresAt && new Date(couponData.expiresAt) < new Date())
    ) {
      await cleanupFailedCheckout(cleanupContext, "coupon_inactive");
      cleanupContext = null;
      return { failure: { status: 400, body: { error: "Kupon sudah tidak berlaku." } } };
    }
    if (couponData.minOrder && subtotal < Number(couponData.minOrder)) {
      await cleanupFailedCheckout(cleanupContext, "coupon_minimum_not_met");
      cleanupContext = null;
      return {
        failure: {
          status: 400,
          body: {
            error: `Minimum order untuk kupon ini adalah Rp${Number(couponData.minOrder).toLocaleString("id-ID")}.`,
          },
        },
      };
    }

    discountAmount = calculateCouponDiscount(couponData, subtotal);

    // Claim a single-use coupon only after all quote and coupon validation passes.
    if (couponData.singleUse) {
      const identifier = normalizedEmail || normalizedPhone;
      if (!identifier) {
        await cleanupFailedCheckout(cleanupContext, "coupon_identity_missing");
        cleanupContext = null;
        return {
          failure: {
            status: 400,
            body: { error: "Email atau nomor WhatsApp diperlukan untuk kupon ini." },
          },
        };
      }
      const claimDocId = `${normalizedCouponCode}__${identifier.replace(/[^a-zA-Z0-9@._-]/g, "_")}`;
      const claimRef = db.collection("couponClaims").doc(claimDocId);

      try {
        await db.runTransaction(async (tx) => {
          const claimSnap = await tx.get(claimRef);
          if (claimSnap.exists) throw { type: "COUPON_ALREADY_USED" };

          // tx.get pada query agar pengecekan "sudah dipakai" ikut dalam
          // conflict set transaksi (mencegah race antar checkout bersamaan).
          const usedQuery = await tx.get(
            db
              .collection("orders")
              .where("couponCode", "==", normalizedCouponCode)
              .where("status", "in", ["paid", "processing", "shipped", "delivered"])
              .limit(10)
          );
          const alreadyUsed = usedQuery.docs.some((document) => {
            const order = document.data();
            return (
              (normalizedEmail && order.customerEmail === normalizedEmail) ||
              (normalizedPhone && order.customerPhone === normalizedPhone)
            );
          });
          if (alreadyUsed) throw { type: "COUPON_ALREADY_USED" };

          tx.set(claimRef, {
            couponCode: normalizedCouponCode,
            customerEmail: normalizedEmail,
            customerPhone: normalizedPhone,
            claimedAt: new Date().toISOString(),
            status: "pending",
          });
        });
        cleanupContext.claimRef = claimRef;
      } catch (claimError) {
        if (claimError.type === "COUPON_ALREADY_USED") {
          await cleanupFailedCheckout(cleanupContext, "coupon_already_used");
          cleanupContext = null;
          return {
            failure: {
              status: 400,
              body: { error: "Kupon ini sudah pernah digunakan oleh pelanggan ini." },
            },
          };
        }
        throw claimError;
      }
    }
  }

  const couponDiscountAmount = discountAmount;
  const requestedPoints = Math.max(0, Math.floor(Number(loyaltyPointsToRedeem) || 0));
  const loyaltyDiscountAmount = loyaltyRedemptionValue(requestedPoints);
  const requestedReferralCredit = Math.max(0, Math.floor(Number(referralCreditToRedeem) || 0));
  if (loyaltyDiscountAmount < 0 || requestedReferralCredit % 10_000 !== 0) {
    await cleanupFailedCheckout(cleanupContext, "reward_invalid");
    cleanupContext = null;
    return { failure: { status: 400, body: { error: "Nominal penukaran reward tidak valid." } } };
  }
  if (requestedPoints > maximumRedeemablePoints(subtotal)) {
    await cleanupFailedCheckout(cleanupContext, "points_exceed_limit");
    cleanupContext = null;
    return {
      failure: { status: 400, body: { error: "Potongan poin maksimal 20% dari subtotal produk." } },
    };
  }
  if ((requestedPoints > 0 || requestedReferralCredit > 0) && !firebaseUser?.uid) {
    await cleanupFailedCheckout(cleanupContext, "reward_auth_required");
    cleanupContext = null;
    return {
      failure: { status: 401, body: { error: "Masuk ke akun pelanggan untuk memakai reward." } },
    };
  }
  const rewardDiscountAmount = Math.max(0, loyaltyDiscountAmount) + requestedReferralCredit;
  if (rewardDiscountAmount > Math.max(0, subtotal - couponDiscountAmount)) {
    await cleanupFailedCheckout(cleanupContext, "reward_exceeds_subtotal");
    cleanupContext = null;
    return {
      failure: {
        status: 400,
        body: { error: "Reward yang dipakai melebihi nilai produk setelah kupon." },
      },
    };
  }
  discountAmount += rewardDiscountAmount;
  const totals = calculateOrderTotal(verifiedItems, discountAmount, shippingAmount);
  discountAmount = totals.discountAmount;
  const expectedAmount = totals.total;
  if (expectedAmount < 0) {
    await cleanupFailedCheckout(cleanupContext, "total_invalid");
    cleanupContext = null;
    return { failure: { status: 400, body: { error: "Total pembayaran tidak valid." } } };
  }

  return {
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
  };
}
