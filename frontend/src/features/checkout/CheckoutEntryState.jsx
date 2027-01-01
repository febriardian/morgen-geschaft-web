import { ShoppingBag, X, ChevronRight } from "lucide-react";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";
import "./CheckoutModal.css";

export function CheckoutEntryState({ loading, onClose, onBrowse, t }) {
  const dialogRef = useModalAccessibility({ open: true, onClose });
  return (
    <div className="checkout-backdrop flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        className="checkout-shell checkout-entry-state"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-entry-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="checkout-entry-close"
          onClick={onClose}
          aria-label={t("Tutup pemesanan", "Close checkout")}
        >
          <X size={20} />
        </button>
        <ShoppingBag size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2 id="checkout-entry-title">
          {loading
            ? t("Menyiapkan pesanan", "Preparing checkout")
            : t("Keranjang masih kosong", "Your cart is empty")}
        </h2>
        {loading ? (
          <p role="status">{t("Memuat produk...", "Loading products...")}</p>
        ) : (
          <button type="button" className="checkout-entry-browse" onClick={onBrowse}>
            {t("Lihat katalog", "Browse catalog")}
            <ChevronRight size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
