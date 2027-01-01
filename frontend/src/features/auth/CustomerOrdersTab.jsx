import { ChevronRight, Package, RefreshCw } from "lucide-react";

export function CustomerOrdersTab({ t, refreshAccount, loading, orders, onClose, renderOrder }) {
  return (
    <div>
      <div className="customer-section-heading">
        <h3>{t("Riwayat pesanan", "Order history")}</h3>
        <button
          type="button"
          className="customer-icon-button"
          onClick={() => refreshAccount({ force: true })}
          disabled={loading}
          aria-label={t("Muat ulang pesanan", "Refresh orders")}
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {orders.length === 0 ? (
        <div className="customer-empty">
          <Package size={32} aria-hidden="true" />
          <strong>{t("Belum ada pesanan", "No orders yet")}</strong>
          <button type="button" className="customer-primary-button" onClick={onClose}>
            {t("Mulai belanja", "Start shopping")}
            <ChevronRight size={15} />
          </button>
        </div>
      ) : (
        orders.map(renderOrder)
      )}
    </div>
  );
}
