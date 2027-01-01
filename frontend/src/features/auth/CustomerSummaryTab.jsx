import { ChevronRight, RefreshCw } from "lucide-react";

export function CustomerSummaryTab({
  t,
  refreshAccount,
  loading,
  account,
  balances,
  selectTab,
  orders,
  addresses,
  featureFlags,
  onClose,
}) {
  return (
    <div>
      <div className="customer-section-heading">
        <h3>{t("Ringkasan akun", "Account overview")}</h3>
        <button
          type="button"
          className="customer-icon-button"
          onClick={() => refreshAccount({ force: true })}
          disabled={loading}
          aria-label={t("Muat ulang akun", "Refresh account")}
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {loading && !account ? (
        <p role="status" className="customer-loading">
          {t("Memuat akun...", "Loading account...")}
        </p>
      ) : (
        <>
          {balances}
          <div className="customer-quick-grid">
            <button
              type="button"
              className="customer-quick-card"
              onClick={() => selectTab("orders")}
            >
              <strong>{t("Pesanan saya", "My orders")}</strong>
              <span>
                {t(orders.length + " pesanan", orders.length + " orders")}
                <ChevronRight size={16} aria-hidden="true" />
              </span>
            </button>
            <button
              type="button"
              className="customer-quick-card"
              onClick={() => selectTab("addresses")}
            >
              <strong>{t("Alamat tersimpan", "Saved addresses")}</strong>
              <span>
                {t(addresses.length + "/5 alamat", addresses.length + "/5 addresses")}
                <ChevronRight size={16} aria-hidden="true" />
              </span>
            </button>
            {(featureFlags?.loyalty !== false || featureFlags?.referral !== false) && (
              <button
                type="button"
                className="customer-quick-card"
                onClick={() => selectTab("rewards")}
              >
                <strong>{t("Reward saya", "My rewards")}</strong>
                <span>
                  {featureFlags?.loyalty === false
                    ? t("Saldo referral", "Referral balance")
                    : featureFlags?.referral === false
                      ? t("Poin dan riwayat", "Points and history")
                      : t("Poin dan referral", "Points and referrals")}
                  <ChevronRight size={16} aria-hidden="true" />
                </span>
              </button>
            )}
            <button type="button" className="customer-quick-card" onClick={onClose}>
              <strong>{t("Lanjut belanja", "Continue shopping")}</strong>
              <span>
                {t("Kembali ke katalog", "Back to the catalog")}
                <ChevronRight size={16} aria-hidden="true" />
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
