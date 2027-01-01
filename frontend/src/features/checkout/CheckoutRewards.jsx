import { formatIDR } from "../../utils/general.js";
import { Check } from "lucide-react";

export function CheckoutRewards({ contact, discounts, customer, featureFlags, locale }) {
  const { accountRewards } = contact;
  const {
    loyaltyRules,
    availablePoints,
    maximumPointsForOrder,
    pointsToUse,
    setPointsToUse,
    usePoints,
    setUsePoints,
    loyaltyDiscount,
    availableReferralCredit,
    maximumReferralForOrder,
    useReferralCredit,
    setUseReferralCredit,
    referralCreditToRedeem,
    pointsEstimated,
  } = discounts;
  return (
    customer &&
    accountRewards &&
    (featureFlags?.loyalty !== false || featureFlags?.referral !== false) && (
      <div
        style={{
          borderTop: "1px solid #E3DCC9",
          marginTop: 10,
          paddingTop: 10,
          display: "grid",
          gap: 10,
        }}
      >
        {featureFlags?.loyalty !== false && (
          <div
            style={{
              border: "1px solid #E7DDC9",
              borderRadius: 12,
              background: "#FFFCF6",
              padding: "10px 11px",
            }}
          >
            <label
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                alignItems: "center",
                fontSize: 12,
                color: "#162B45",
                cursor:
                  maximumPointsForOrder >= loyaltyRules.minimumRedemptionPoints
                    ? "pointer"
                    : "default",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <input
                  type="checkbox"
                  checked={usePoints}
                  disabled={maximumPointsForOrder < loyaltyRules.minimumRedemptionPoints}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setUsePoints(checked);
                    setPointsToUse(checked ? maximumPointsForOrder : 0);
                  }}
                />{" "}
                {locale === "en" ? "Use points" : "Gunakan poin"}
              </span>
              <strong>
                {usePoints
                  ? `−${formatIDR(loyaltyDiscount)}`
                  : `${availablePoints.toLocaleString(locale === "en" ? "en-US" : "id-ID")} ${locale === "en" ? "points" : "poin"}`}
              </strong>
            </label>
            {usePoints && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0,1fr) auto",
                  gap: 8,
                  alignItems: "center",
                  marginTop: 9,
                }}
              >
                <input
                  type="number"
                  min={loyaltyRules.minimumRedemptionPoints}
                  max={maximumPointsForOrder}
                  step="1"
                  value={pointsToUse}
                  onChange={(event) => setPointsToUse(event.target.value)}
                  aria-label={locale === "en" ? "Points to use" : "Poin yang digunakan"}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    border: "1px solid #DCD3C0",
                    borderRadius: 9,
                    padding: "8px 9px",
                    color: "#162B45",
                    background: "#fff",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setPointsToUse(maximumPointsForOrder)}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: "#A86200",
                    fontWeight: 700,
                    fontSize: 11,
                    cursor: "pointer",
                    padding: 4,
                  }}
                >
                  {locale === "en" ? "Use max" : "Pakai maks."}
                </button>
              </div>
            )}
            <small style={{ display: "block", color: "#80786B", lineHeight: 1.45, marginTop: 7 }}>
              {maximumPointsForOrder >= loyaltyRules.minimumRedemptionPoints
                ? locale === "en"
                  ? `Minimum ${loyaltyRules.minimumRedemptionPoints} points. Maximum ${maximumPointsForOrder} points for this order.`
                  : `Minimal ${loyaltyRules.minimumRedemptionPoints} poin. Maksimal ${maximumPointsForOrder} poin untuk pesanan ini.`
                : locale === "en"
                  ? `At least ${loyaltyRules.minimumRedemptionPoints} points are required.`
                  : `Minimal ${loyaltyRules.minimumRedemptionPoints} poin diperlukan.`}
            </small>
          </div>
        )}
        {featureFlags?.referral !== false && (
          <label
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              fontSize: 12,
              color: "#162B45",
            }}
          >
            <span>
              <input
                type="checkbox"
                checked={useReferralCredit}
                disabled={availableReferralCredit === 0 || maximumReferralForOrder === 0}
                onChange={(event) => setUseReferralCredit(event.target.checked)}
              />{" "}
              {locale === "en" ? "Use referral balance" : "Gunakan saldo referral"}
            </span>
            <span>
              {referralCreditToRedeem > 0
                ? `−${formatIDR(referralCreditToRedeem)}`
                : formatIDR(availableReferralCredit)}
            </span>
          </label>
        )}
        {featureFlags?.referral !== false && accountRewards.customer.referredByCode && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "8px 10px",
              borderRadius: 9,
              background: "#FFF7E8",
              color: "#7B5A20",
              fontSize: 12,
            }}
          >
            <Check size={14} /> Kode referral {accountRewards.customer.referredByCode} sudah
            diterapkan pada akun
          </div>
        )}
        {featureFlags?.loyalty !== false && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              color: "#6D665B",
              fontSize: 11,
            }}
          >
            <span>
              {locale === "en" ? "Estimated after payment" : "Perkiraan setelah pembayaran"}
            </span>
            <strong style={{ color: "#4C6354" }}>
              +{pointsEstimated} {locale === "en" ? "points" : "poin"}
            </strong>
          </div>
        )}
      </div>
    )
  );
}
