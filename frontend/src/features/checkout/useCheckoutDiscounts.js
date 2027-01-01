import { useState, useEffect } from "react";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";
import {
  estimatedPointsEarned,
  maximumRedeemablePoints,
  normalizedRules,
  pointRedemptionValue,
} from "../../utils/loyalty.js";

export function useCheckoutDiscounts({ subtotal, contact }) {
  const { email, phone, accountRewards } = contact;
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [useReferralCredit, setUseReferralCredit] = useState(false);
  const discount = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? Math.round((subtotal * appliedCoupon.value) / 100)
      : appliedCoupon.value
    : 0;
  const loyaltyRules = normalizedRules(accountRewards?.rules);
  const availablePoints = Math.max(0, Math.floor(Number(accountRewards?.customer?.points || 0)));
  const maximumPointsForOrder = Math.min(
    maximumRedeemablePoints(subtotal, availablePoints, loyaltyRules),
    Math.floor(Math.max(0, subtotal - discount) / loyaltyRules.pointValue)
  );
  const normalizedPointsToUse = Math.min(
    maximumPointsForOrder,
    Math.max(0, Math.floor(Number(pointsToUse) || 0))
  );
  const loyaltyPointsToRedeem =
    usePoints && normalizedPointsToUse >= loyaltyRules.minimumRedemptionPoints
      ? normalizedPointsToUse
      : 0;
  const loyaltyDiscount = pointRedemptionValue(loyaltyPointsToRedeem, loyaltyRules);
  const availableReferralCredit =
    Math.floor(Number(accountRewards?.customer?.referralCredit || 0) / 10_000) * 10_000;
  const maximumReferralForOrder =
    Math.floor(Math.max(0, subtotal - discount - loyaltyDiscount) / 10_000) * 10_000;
  const referralCreditToRedeem = useReferralCredit
    ? Math.min(availableReferralCredit, maximumReferralForOrder)
    : 0;
  const rewardDiscount = loyaltyDiscount + referralCreditToRedeem;
  const pointsEstimated = estimatedPointsEarned(
    {
      subtotal,
      couponDiscount: discount,
      pointDiscount: loyaltyDiscount,
      referralDiscount: referralCreditToRedeem,
    },
    loyaltyRules
  );
  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code || couponLoading) return;

    setCouponLoading(true);
    setCouponError("");
    try {
      const response = await apiFetch(
        "/api/coupons/validate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, subtotal, email, phone }),
        },
        { timeoutMs: 12000, expectJson: true }
      );
      const data = await readJsonResponse(response);
      if (!response.ok || !data.valid || !data.coupon) {
        throw new Error(data.error || "Kupon tidak dapat digunakan.");
      }
      setAppliedCoupon(data.coupon);
      setCouponInput(code);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(error.message || "Kupon tidak dapat digunakan.");
    } finally {
      setCouponLoading(false);
    }
  };
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };
  useEffect(() => {
    if (!usePoints) return;
    if (maximumPointsForOrder < loyaltyRules.minimumRedemptionPoints) {
      setUsePoints(false);
      setPointsToUse(0);
      return;
    }
    setPointsToUse((current) =>
      Math.min(
        maximumPointsForOrder,
        Math.max(
          loyaltyRules.minimumRedemptionPoints,
          Math.floor(Number(current) || maximumPointsForOrder)
        )
      )
    );
  }, [loyaltyRules.minimumRedemptionPoints, maximumPointsForOrder, usePoints]);
  useEffect(() => {
    if (useReferralCredit && (availableReferralCredit === 0 || maximumReferralForOrder === 0)) {
      setUseReferralCredit(false);
    }
  }, [availableReferralCredit, maximumReferralForOrder, useReferralCredit]);
  const resetDiscounts = () => {
    removeCoupon();
    setUsePoints(false);
    setUseReferralCredit(false);
  };
  return {
    subtotal,
    couponInput,
    setCouponInput,
    appliedCoupon,
    couponError,
    setCouponError,
    couponLoading,
    applyCoupon,
    removeCoupon,
    discount,
    loyaltyRules,
    availablePoints,
    maximumPointsForOrder,
    pointsToUse,
    setPointsToUse,
    usePoints,
    setUsePoints,
    loyaltyPointsToRedeem,
    loyaltyDiscount,
    availableReferralCredit,
    maximumReferralForOrder,
    useReferralCredit,
    setUseReferralCredit,
    referralCreditToRedeem,
    rewardDiscount,
    pointsEstimated,
    resetDiscounts,
  };
}
