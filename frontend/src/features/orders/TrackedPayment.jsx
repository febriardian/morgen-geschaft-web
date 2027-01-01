import { adminDateLabel } from "../../utils/general.js";
import { formatPaymentCountdown } from "../../utils/paymentStorage.js";

export function TrackedPayment({
  paymentCountdown,
  paymentExpiresAt,
  resumePayment,
  resumingPayment,
  paymentCancelToken,
  setShowCancelConfirm,
  paymentActionError,
}) {
  return (
    <section
      style={{
        background: "#FFF7EC",
        border: "1px solid #EBCFAE",
        padding: "16px",
        marginBottom: "18px",
        borderRadius: "11px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#7B5737",
              marginBottom: "5px",
            }}
          >
            Pembayaran belum selesai
          </p>
          {paymentCountdown.hasExpiry ? (
            <>
              <strong
                style={{
                  display: "block",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "23px",
                  color: "#C97B5E",
                  letterSpacing: ".04em",
                }}
              >
                {formatPaymentCountdown(paymentCountdown.remainingMs)}
              </strong>
              <small
                style={{
                  display: "block",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "10px",
                  color: "#9A7555",
                  marginTop: "4px",
                }}
              >
                Berakhir {adminDateLabel(paymentExpiresAt)}
              </small>
            </>
          ) : (
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#6B6558",
                margin: 0,
              }}
            >
              Lanjutkan pembayaran dari perangkat ini.
            </p>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "190px" }}>
          <button
            onClick={resumePayment}
            disabled={resumingPayment}
            style={{
              width: "100%",
              background: resumingPayment ? "#C9C2AD" : "#1F2E22",
              color: "#F6F1E7",
              border: "none",
              borderRadius: "9px",
              padding: "10px 16px",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 700,
              cursor: resumingPayment ? "not-allowed" : "pointer",
            }}
          >
            {resumingPayment ? "Membuka..." : "Lanjutkan pembayaran"}
          </button>
          {paymentCancelToken && (
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              style={{
                width: "100%",
                background: "transparent",
                color: "#A9573D",
                border: "1px solid #C97B5E",
                borderRadius: "9px",
                padding: "9px 16px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Batalkan pesanan
            </button>
          )}
        </div>
      </div>
      {paymentActionError && (
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#C97B5E",
            marginTop: "9px",
          }}
        >
          {paymentActionError}
        </p>
      )}
    </section>
  );
}
