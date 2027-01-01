import { formatIDR } from "../../utils/general.js";
import { X } from "lucide-react";
import { CheckoutRewards } from "./CheckoutRewards.jsx";

export function CheckoutDiscounts({
  discounts,
  total,
  contact,
  customer,
  featureFlags,
  locale,
  showTotal = true,
}) {
  const {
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
  } = discounts;
  return (
    <div
      className="checkout-card checkout-discount-card"
      style={{
        background: "#fff",
        border: "1px solid #E3DCC9",
        padding: "14px 16px",
        marginBottom: "16px",
        boxShadow: "0 8px 22px rgba(22,43,69,.035)",
      }}
    >
      <p
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "10px",
          color: "#4C6354",
          letterSpacing: "0.06em",
          marginBottom: "8px",
        }}
      >
        KODE PROMO
      </p>
      {appliedCoupon ? (
        <div
          className="checkout-card"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#DCE6D6",
            padding: "9px 11px",
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "12px",
                fontWeight: 600,
                color: "#1F2E22",
              }}
            >
              {appliedCoupon.code}
            </p>
            <p
              style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "11px", color: "#4C6354" }}
            >
              {appliedCoupon.desc} · hemat {formatIDR(discount)}
            </p>
          </div>
          <button
            onClick={removeCoupon}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#4C6354" }}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <>
          <div className="checkout-coupon-row">
            <input
              aria-label="Kode kupon"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value.toUpperCase());
                setCouponError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyCoupon();
                }
              }}
              placeholder="Masukkan kode kupon"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "12px",
                border: "1px solid #E3DCC9",
                borderRadius: "10px",
                padding: "9px 11px",
                outline: "none",
                background: "#F6F1E7",
                letterSpacing: "0.05em",
              }}
            />
            <button
              onClick={applyCoupon}
              disabled={couponLoading || !couponInput.trim()}
              style={{
                background: "#1F2E22",
                color: "#F6F1E7",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 600,
                padding: "0 15px",
                border: "none",
                borderRadius: "9px",
                cursor: couponLoading ? "wait" : "pointer",
                opacity: couponLoading || !couponInput.trim() ? 0.62 : 1,
              }}
            >
              {couponLoading ? "Memeriksa..." : "Pakai"}
            </button>
          </div>
          {couponError && (
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "11px",
                color: "#C97B5E",
                marginTop: "5px",
              }}
            >
              {couponError}
            </p>
          )}
        </>
      )}
      {showTotal && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "13px",
            color: "#6B6558",
            marginTop: "10px",
            paddingTop: "10px",
            borderTop: "1px solid #E3DCC9",
          }}
        >
          <span>Total bayar</span>
          <span style={{ fontWeight: 700, color: "#162B45", fontSize: "15px" }}>
            {formatIDR(total)}
          </span>
        </div>
      )}
      {showTotal && appliedCoupon && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#4C6354",
            marginTop: "3px",
          }}
        >
          <span>Subtotal: {formatIDR(subtotal)}</span>
          <span>Hemat: −{formatIDR(discount)}</span>
        </div>
      )}
      {
        <CheckoutRewards
          discounts={discounts}
          contact={contact}
          customer={customer}
          featureFlags={featureFlags}
          locale={locale}
        />
      }
    </div>
  );
}
