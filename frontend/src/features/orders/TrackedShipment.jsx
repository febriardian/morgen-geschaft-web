export function TrackedShipment({
  order,
  fetchTracking,
  trackingLoading,
  tracking,
  trackingError,
  locale,
}) {
  return (
    <section style={{ marginTop: "16px", borderTop: "1px solid #EEE8DC", paddingTop: "15px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "10px",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              color: "#8D877A",
              marginBottom: "3px",
            }}
          >
            Nomor resi
          </p>
          <strong
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "12px",
              color: "#1F2E22",
            }}
          >
            {order.trackingNumber}
          </strong>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          <button
            onClick={() => fetchTracking(order.trackingNumber, order.shippingCourier || "jne")}
            disabled={trackingLoading}
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              fontWeight: 600,
              color: "#229ED9",
              background: "#fff",
              border: "1px solid #229ED9",
              borderRadius: "7px",
              padding: "6px 10px",
              cursor: trackingLoading ? "not-allowed" : "pointer",
            }}
          >
            {trackingLoading ? "Memuat..." : tracking ? "Refresh tracking" : "Lacak pengiriman"}
          </button>
          <a
            href={`https://tracking.biteship.com/?waybill_id=${encodeURIComponent(order.trackingNumber)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              fontWeight: 600,
              color: "#4C6354",
              border: "1px solid #4C6354",
              borderRadius: "7px",
              padding: "6px 10px",
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            Live tracking ↗
          </a>
        </div>
      </div>

      {trackingError && (
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#C97B5E",
          }}
        >
          {trackingError}
        </p>
      )}

      {tracking?.history?.length > 0 && (
        <div style={{ borderLeft: "2px solid #E3DCC9", paddingLeft: "14px", marginLeft: "6px" }}>
          {tracking.history
            .slice()
            .reverse()
            .map((historyItem, index) => (
              <div key={index} style={{ marginBottom: "10px", position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "-20px",
                    top: "4px",
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    background: index === 0 ? "#229ED9" : "#E3DCC9",
                  }}
                />
                <p
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "11px",
                    color: "#162B45",
                    margin: 0,
                  }}
                >
                  {historyItem.note}
                </p>
                <p
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "10px",
                    color: "#A39E8E",
                    marginTop: "3px",
                  }}
                >
                  {new Date(historyItem.updatedAt).toLocaleString(
                    locale === "en" ? "en-GB" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
                </p>
              </div>
            ))}
        </div>
      )}

      {tracking && (!tracking.history || tracking.history.length === 0) && (
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#6B6558",
          }}
        >
          Belum ada data tracking. Coba lagi nanti.
        </p>
      )}
    </section>
  );
}
