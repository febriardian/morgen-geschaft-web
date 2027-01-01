import { Check, ChevronRight, Clock3, Copy, Gift, RefreshCw } from "lucide-react";
import { formatIDR } from "../../utils/general.js";

export function CustomerRewardsTab({
  t,
  refreshAccount,
  loading,
  balances,
  featureFlags,
  account,
  pointValue,
  profile,
  copyValue,
  copiedKey,
  referralLink,
  rewardTransactions,
  locale,
  rewardTransactionLabel,
  dateFormatter,
}) {
  return (
    <div>
      <div className="customer-section-heading">
        <h3>{t("Poin dan reward", "Points and rewards")}</h3>
        <button
          type="button"
          className="customer-icon-button"
          onClick={() => refreshAccount({ force: true })}
          disabled={loading}
          aria-label={t("Muat ulang reward", "Refresh rewards")}
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {balances}
      {featureFlags?.loyalty !== false && (
        <details className="customer-points-guide">
          <summary>
            {t("Aturan poin", "Point rules")}
            <ChevronRight size={16} />
          </summary>
          <dl className="customer-point-rules">
            <div>
              <dt>{t("Setiap belanja bersih", "Net product spend")}</dt>
              <dd>
                {formatIDR(account?.rules?.spendPerPoint || 10_000)} = 1 {t("poin", "point")}
              </dd>
            </div>
            <div>
              <dt>1 {t("poin", "point")}</dt>
              <dd>{formatIDR(pointValue)}</dd>
            </div>
            <div>
              <dt>{t("Minimal penggunaan", "Minimum redemption")}</dt>
              <dd>
                {account?.rules?.minimumRedemptionPoints || 10} {t("poin", "points")}
              </dd>
            </div>
            <div>
              <dt>{t("Maksimal potongan", "Maximum discount")}</dt>
              <dd>
                {Math.round((account?.rules?.maximumPointDiscountRate ?? 0.2) * 100)}%{" "}
                {t("subtotal produk", "of product subtotal")}
              </dd>
            </div>
          </dl>
          <p>
            {t(
              "Poin masuk setelah pembayaran berhasil, tanpa kedaluwarsa. Bisa digabung dengan kupon dan saldo referral. Ongkir tidak menghasilkan poin dan tidak bisa dibayar dengan poin.",
              "Points arrive after successful payment and do not expire. Combine them with coupons and referral balance. Shipping does not earn points and cannot be paid with points."
            )}
          </p>
        </details>
      )}
      {featureFlags?.referral !== false && (
        <section className="customer-referral-panel">
          <div className="customer-referral-intro">
            <Gift size={24} aria-hidden="true" />
            <h4>{t("Undang teman", "Invite a friend")}</h4>
            <p>
              {formatIDR(account?.rules?.referralReward || 10_000)}{" "}
              {t("untuk kamu dan teman.", "for you and your friend.")}
            </p>
          </div>
          <div className="customer-reward-code">
            <div>
              <span>{t("Kode referral", "Referral code")}</span>
              <strong data-preserve-case>{profile.referralCode || "—"}</strong>
            </div>
            <button
              type="button"
              className="customer-secondary-button"
              disabled={!profile.referralCode}
              onClick={() => copyValue(profile.referralCode, "code")}
              aria-label={t("Salin kode referral", "Copy referral code")}
            >
              {copiedKey === "code" ? <Check size={16} /> : <Copy size={16} />}
              {copiedKey === "code" ? t("Tersalin", "Copied") : t("Salin kode", "Copy code")}
            </button>
          </div>
          <div className="customer-share-link">
            <label htmlFor="customer-referral-link">{t("Tautan undangan", "Invite link")}</label>
            <div className="customer-share-row">
              <input
                id="customer-referral-link"
                className="customer-input"
                readOnly
                value={referralLink}
                aria-label={t("Tautan referral", "Referral link")}
              />
              <button
                type="button"
                className="customer-primary-button"
                disabled={!referralLink}
                onClick={() => copyValue(referralLink, "link")}
              >
                {copiedKey === "link" ? <Check size={16} /> : <Copy size={16} />}
                {copiedKey === "link" ? t("Tersalin", "Copied") : t("Salin tautan", "Copy link")}
              </button>
            </div>
          </div>
          <ol
            className="customer-referral-steps"
            aria-label={t("Cara undang teman", "How to invite friends")}
          >
            <li>
              <span className="customer-step-number" aria-hidden="true">
                1
              </span>
              <div>
                <strong>{t("Bagikan tautan", "Share your link")}</strong>
                <p>
                  {t(
                    "Kode terisi dari tautan atau dimasukkan saat daftar.",
                    "The link fills in the code, or your friend enters it when signing up."
                  )}
                </p>
              </div>
            </li>
            <li>
              <span className="customer-step-number" aria-hidden="true">
                2
              </span>
              <div>
                <strong>{t("Teman membuat akun", "Your friend signs up")}</strong>
                <p>
                  {t(
                    "Hanya untuk akun baru. Satu kode per akun.",
                    "New accounts only. One code per account."
                  )}
                </p>
              </div>
            </li>
            <li>
              <span className="customer-step-number" aria-hidden="true">
                3
              </span>
              <div>
                <strong>{t("Bonus masuk", "Receive the bonus")}</strong>
                <p>
                  {t(
                    "Masing-masing mendapat " +
                      formatIDR(account?.rules?.referralReward || 10_000) +
                      " setelah pesanan pertama teman minimal " +
                      formatIDR(account?.rules?.referralMinimumSpend || 100_000) +
                      " berhasil dibayar.",
                    "You each receive " +
                      formatIDR(account?.rules?.referralReward || 10_000) +
                      " after your friend's first paid order of at least " +
                      formatIDR(account?.rules?.referralMinimumSpend || 100_000) +
                      "."
                  )}
                </p>
              </div>
            </li>
          </ol>
          {profile.referredByCode && (
            <p className="customer-referral-bound">
              <Check size={14} />
              {t("Kode pengundang", "Inviter code")}: <span>{profile.referredByCode}</span>
            </p>
          )}
        </section>
      )}
      <section className="customer-reward-history">
        <h4>{t("Riwayat reward", "Reward history")}</h4>
        {rewardTransactions.length === 0 ? (
          <div className="customer-history-empty">
            <Clock3 size={20} />
            <span>{t("Belum ada aktivitas reward", "No reward activity yet")}</span>
          </div>
        ) : (
          rewardTransactions.map((transaction) => {
            const amount = transaction.points || transaction.referralCredit || 0;
            const isNegative = amount < 0;
            const valueLabel = transaction.points
              ? `${amount > 0 ? "+" : ""}${amount.toLocaleString(locale === "en" ? "en-US" : "id-ID")} ${t("poin", "points")}`
              : `${amount > 0 ? "+" : amount < 0 ? "−" : ""}${formatIDR(Math.abs(amount))}`;
            const status =
              transaction.status === "pending"
                ? t("Menunggu pembayaran", "Awaiting payment")
                : transaction.status === "cancelled"
                  ? t("Dibatalkan", "Cancelled")
                  : "";
            return (
              <div key={transaction.id} className="customer-reward-entry">
                <div>
                  <strong>{rewardTransactionLabel(transaction)}</strong>
                  <small>
                    {transaction.orderId}
                    {transaction.createdAt
                      ? ` · ${dateFormatter.format(new Date(transaction.createdAt))}`
                      : ""}
                  </small>
                </div>
                <div className={`customer-reward-entry-value${isNegative ? " negative" : ""}`}>
                  {valueLabel}
                  {transaction.points ? (
                    <em>
                      {formatIDR(Math.abs(transaction.value || amount * pointValue))}
                      {status ? ` · ${status}` : ""}
                    </em>
                  ) : status ? (
                    <em>{status}</em>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
