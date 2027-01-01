import { formatIDR } from "../../utils/general.js";

export function CheckoutSummaryStep({
  contact,
  shipping,
  discounts,
  payment,
  cart,
  shippingFee,
  locale,
  total,
  setStep,
  pageMode = false,
}) {
  const { fullAddress } = contact;
  const { selectedShipping, shippingFree } = shipping;
  const {
    subtotal,
    appliedCoupon,
    discount,
    loyaltyPointsToRedeem,
    loyaltyDiscount,
    referralCreditToRedeem,
  } = discounts;
  const { isPaying, paymentError, payWithMidtrans } = payment;
  if (pageMode) {
    const text = (id, en) => (locale === "en" ? en : id);
    return (
      <div className="checkout-payment-form">
        <h1 id="checkout-dialog-title">{text("Konfirmasi pesanan", "Review your order")}</h1>
        <p className="checkout-payment-step">
          {text("Pengiriman selesai", "Shipping complete")} <span> / </span>{" "}
          {text("Pembayaran", "Payment")}
        </p>
        <section className="checkout-destination">
          <div>
            <h2>{text("Dikirim ke", "Deliver to")}</h2>
            <button type="button" disabled={isPaying} onClick={() => setStep(1)}>
              {text("Ubah", "Edit")}
            </button>
          </div>
          <strong>{contact.name}</strong>
          <p>{contact.phone}</p>
          <p>{fullAddress}</p>
          <span>
            {shippingFree
              ? text("Diantar langsung", "Local delivery")
              : `${selectedShipping?.courierName || ""} ${selectedShipping?.serviceName || ""}`}
          </span>
        </section>
        <div className="checkout-payment-methods">
          <h2>{text("Pembayaran", "Payment")}</h2>
          <p>
            {text(
              "Transfer bank, QRIS, e-wallet, atau kartu kredit.",
              "Bank transfer, QRIS, e-wallet, or credit card."
            )}
          </p>
        </div>
        {paymentError && (
          <p role="alert" className="checkout-field-error">
            {paymentError}
          </p>
        )}
        <div className="checkout-payment-total">
          <span>Total</span>
          <strong>{formatIDR(total)}</strong>
        </div>
        <button
          type="button"
          className="checkout-pay-button"
          disabled={isPaying}
          onClick={payWithMidtrans}
        >
          {isPaying
            ? text("Menyiapkan pembayaran...", "Preparing payment...")
            : text("Bayar Sekarang", "Pay now")}
        </button>
        <button
          type="button"
          className="checkout-edit-shipping"
          disabled={isPaying}
          onClick={() => setStep(1)}
        >
          {text("Kembali ke pengiriman", "Back to shipping")}
        </button>
      </div>
    );
  }
  return (
    <>
      <h2
        id="checkout-dialog-title"
        style={{ fontFamily: "'Fraunces', serif", fontSize: "19px", color: "#162B45" }}
        className="mb-3"
      >
        Konfirmasi pesanan
      </h2>
      <div
        className="checkout-card"
        style={{
          background: "#fff",
          border: "1px solid #E3DCC9",
          padding: "14px 16px",
          marginBottom: "16px",
          boxShadow: "0 8px 22px rgba(22,43,69,.035)",
        }}
      >
        {cart.map((i) => (
          <div
            key={i.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              color: "#162B45",
              padding: "4px 0",
            }}
          >
            <span>
              {i.name} ×{i.qty}
            </span>
            <span style={{ fontWeight: 600 }}>{formatIDR(i.price * i.qty)}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid #E3DCC9", marginTop: "8px", paddingTop: "8px" }}>
          {(appliedCoupon || shippingFee > 0 || shippingFree) && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#6B6558",
                padding: "3px 0",
              }}
            >
              <span>Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
          )}
          {appliedCoupon && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#C97B5E",
                padding: "3px 0",
              }}
            >
              <span>Diskon ({appliedCoupon.code})</span>
              <span>−{formatIDR(discount)}</span>
            </div>
          )}
          {loyaltyDiscount > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans',sans-serif",
                fontSize: 13,
                color: "#4C6354",
                padding: "3px 0",
              }}
            >
              <span>
                {locale === "en"
                  ? `Points (${loyaltyPointsToRedeem})`
                  : `Poin (${loyaltyPointsToRedeem})`}
              </span>
              <span>−{formatIDR(loyaltyDiscount)}</span>
            </div>
          )}
          {referralCreditToRedeem > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans',sans-serif",
                fontSize: 13,
                color: "#4C6354",
                padding: "3px 0",
              }}
            >
              <span>{locale === "en" ? "Referral balance" : "Saldo referral"}</span>
              <span>−{formatIDR(referralCreditToRedeem)}</span>
            </div>
          )}
          {shippingFee > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#6B6558",
                padding: "3px 0",
              }}
            >
              <span>
                Ongkir ({selectedShipping?.courierName} {selectedShipping?.serviceName})
              </span>
              <span>{formatIDR(shippingFee)}</span>
            </div>
          )}
          {shippingFree && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#4C6354",
                padding: "3px 0",
              }}
            >
              <span>Ongkir</span>
              <span style={{ fontWeight: 600 }}>GRATIS</span>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 700,
              fontSize: "14px",
              paddingTop: "6px",
              borderTop: "1px solid #E3DCC9",
              marginTop: "4px",
            }}
          >
            <span>Total</span>
            <span>{formatIDR(total)}</span>
          </div>
        </div>
        {/* Alamat tujuan */}
        <div style={{ borderTop: "1px solid #F0EBE0", marginTop: "8px", paddingTop: "8px" }}>
          <p style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "12px", color: "#6B6558" }}>
            📍 {fullAddress}
          </p>
        </div>
      </div>
      <p
        style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "13px", color: "#6B6558" }}
        className="mb-3"
      >
        Pembayaran diproses langsung di website (Midtrans) — bisa transfer bank, e-wallet, QRIS,
        atau kartu kredit.
      </p>
      {paymentError && (
        <p
          style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "12px", color: "#C97B5E" }}
          className="mb-3"
        >
          {paymentError}
        </p>
      )}
      <button
        onClick={payWithMidtrans}
        disabled={isPaying}
        style={{
          background: isPaying ? "#C9C2AD" : "#C97B5E",
          color: "#F6F1E7",
          fontFamily: "'Work Sans', sans-serif",
          fontWeight: 600,
          borderRadius: "9px",
          cursor: isPaying ? "not-allowed" : "pointer",
          boxShadow: isPaying ? "none" : "0 10px 22px rgba(201,123,94,.18)",
        }}
        className="w-full py-2.5 text-sm"
      >
        {isPaying ? "Menyiapkan pembayaran..." : "Bayar Sekarang"}
      </button>
      <button
        onClick={() => setStep(1)}
        style={{
          fontFamily: "'Work Sans', sans-serif",
          color: "#6B6558",
          fontSize: "12px",
          background: "none",
          border: "none",
          cursor: "pointer",
          width: "100%",
          textAlign: "center",
          marginTop: "10px",
        }}
      >
        Kembali
      </button>
    </>
  );
}
