import { ShoppingBag, X, ChevronRight } from "lucide-react";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";
import "./CheckoutModal.css";
import { FlowPage } from "../../components/layout/FlowPage.jsx";

export function CheckoutEntryState({ loading, onClose, onBrowse, t, pageMode = false }) {
  const dialogRef = useModalAccessibility({ open: true, onClose, modal: !pageMode });
  const Wrapper = pageMode ? FlowPage : "div";
  const Heading = pageMode ? "h1" : "h2";
  const wrapperProps = pageMode
    ? { onBack: onClose, className: "checkout-page" }
    : { className: "checkout-backdrop flex items-center justify-center p-4" };
  return (
    <Wrapper {...wrapperProps}>
      <div
        ref={dialogRef}
        className="checkout-shell checkout-entry-state"
        role={pageMode ? "region" : "dialog"}
        aria-modal={pageMode ? undefined : true}
        aria-labelledby="checkout-entry-title"
        tabIndex={-1}
      >
        {!pageMode && (
          <button
            type="button"
            className="checkout-entry-close"
            onClick={onClose}
            aria-label={t("Tutup pemesanan", "Close checkout")}
          >
            <X size={20} />
          </button>
        )}
        <ShoppingBag size={30} strokeWidth={1.3} aria-hidden="true" />
        <Heading id="checkout-entry-title">
          {loading
            ? t("Menyiapkan pesanan", "Preparing checkout")
            : t("Keranjang masih kosong", "Your cart is empty")}
        </Heading>
        {loading ? (
          <p role="status">{t("Memuat produk...", "Loading products...")}</p>
        ) : (
          <button type="button" className="checkout-entry-browse" onClick={onBrowse}>
            {t("Lihat katalog", "Browse catalog")}
            <ChevronRight size={17} />
          </button>
        )}
      </div>
    </Wrapper>
  );
}
