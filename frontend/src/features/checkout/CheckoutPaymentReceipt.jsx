import { Check } from "lucide-react";
import { formatIDR } from "../../utils/general.js";
import { formatPaymentCountdown } from "../../utils/paymentStorage.js";

export function CheckoutPaymentReceipt({ payment, channel, total }) {
  const {
    paymentResult,
    paidOrderId,
    copiedPaymentId,
    pendingPaymentCountdown,
    copyPaymentOrderId,
  } = payment;
  return (
    paidOrderId && (
      <div
        className="checkout-card"
        style={{
          width: "100%",
          background: "#F8F4EC",
          border: "1px solid #E3DCC9",
          borderRadius: "12px",
          padding: "13px 15px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "11px", color: "#8B8578" }}
          >
            ID pesanan
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
            <strong
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "12px",
                color: "#1F2E22",
              }}
            >
              {paidOrderId}
            </strong>
            <button
              type="button"
              onClick={copyPaymentOrderId}
              style={{
                minWidth: copiedPaymentId ? "84px" : "28px",
                height: "28px",
                padding: copiedPaymentId ? "0 8px" : 0,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "5px",
                border: "1px solid #D8D0C0",
                background: copiedPaymentId ? "#EEF2EA" : "#fff",
                borderRadius: "8px",
                cursor: "pointer",
                color: "#4C6354",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "9px",
                fontWeight: 600,
                transition: "min-width .18s ease, background .18s ease",
              }}
              title={copiedPaymentId ? "ID tersalin" : "Salin ID"}
              aria-label={copiedPaymentId ? "ID pesanan tersalin" : "Salin ID pesanan"}
            >
              {copiedPaymentId ? (
                <>
                  <Check size={12} /> Tersalin
                </>
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4C6354"
                  strokeWidth="2"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {channel === "midtrans" && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "12px",
              marginTop: "12px",
              paddingTop: "12px",
              borderTop: "1px solid #E8E1D5",
            }}
          >
            <div style={{ textAlign: "left" }}>
              <span
                style={{
                  display: "block",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "10px",
                  color: "#8B8578",
                  marginBottom: "3px",
                }}
              >
                Total pembayaran
              </span>
              <strong
                style={{ fontFamily: "'Fraunces', serif", fontSize: "20px", color: "#162B45" }}
              >
                {formatIDR(total)}
              </strong>
            </div>
            {!["success", "expired", "failed"].includes(paymentResult) &&
              pendingPaymentCountdown.hasExpiry && (
                <div style={{ textAlign: "right" }}>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "'Work Sans', sans-serif",
                      fontSize: "10px",
                      color: "#8B8578",
                      marginBottom: "3px",
                    }}
                  >
                    Waktu tersisa
                  </span>
                  <strong
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "18px",
                      color: "#C97B5E",
                    }}
                  >
                    {formatPaymentCountdown(pendingPaymentCountdown.remainingMs)}
                  </strong>
                </div>
              )}
          </div>
        )}
      </div>
    )
  );
}
