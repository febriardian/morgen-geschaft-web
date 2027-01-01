import { Coins, Gift } from "lucide-react";
import { formatIDR } from "../../utils/general.js";

export function CustomerBalances({ featureFlags, t, profile, locale, pointValue }) {
  return (
    <div className="customer-stats">
      {featureFlags?.loyalty !== false && (
        <div className="customer-stat">
          <span className="customer-stat-label">
            <Coins size={18} />
            {t("Poin", "Points")}
          </span>
          <strong>
            {Number(profile?.points || 0).toLocaleString(locale === "en" ? "en-US" : "id-ID")}
          </strong>
          <span>
            {t("Senilai", "Worth")} {formatIDR(Number(profile?.points || 0) * pointValue)}
          </span>
        </div>
      )}
      {featureFlags?.referral !== false && (
        <div className="customer-stat">
          <span className="customer-stat-label">
            <Gift size={18} />
            {t("Saldo referral", "Referral balance")}
          </span>
          <strong>{formatIDR(Number(profile?.referralCredit || 0))}</strong>
          <span>
            {Number(profile?.successfulReferrals || 0)}{" "}
            {t("undangan berhasil", "successful invites")}
          </span>
        </div>
      )}
    </div>
  );
}
