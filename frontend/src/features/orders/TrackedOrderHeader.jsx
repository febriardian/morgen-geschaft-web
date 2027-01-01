import { Check } from "lucide-react";
import { ORDER_STATUS_LABEL } from "../../config/constants.js";
import { adminDateLabel } from "../../utils/general.js";

export function TrackedOrderHeader({
  order,
  copyTrackedOrderId,
  copiedOrderId,
  visibleOrderStatus,
  visibleOrderStatusLabel,
}) {
  return (
    <header
      style={{
        padding: "20px 22px 18px",
        borderBottom: "1px solid #EEE8DC",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        flexWrap: "wrap",
      }}
    >
      <div>
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "10px",
            color: "#8D877A",
            letterSpacing: ".08em",
            marginBottom: "7px",
          }}
        >
          ID PESANAN
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <strong
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "14px",
              color: "#162B45",
            }}
          >
            {order.id}
          </strong>
          <button
            type="button"
            onClick={copyTrackedOrderId}
            title={copiedOrderId ? "ID tersalin" : "Salin ID pesanan"}
            aria-label={copiedOrderId ? "ID pesanan tersalin" : "Salin ID pesanan"}
            style={{
              minWidth: copiedOrderId ? "86px" : "30px",
              height: "30px",
              padding: copiedOrderId ? "0 9px" : 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              border: "1px solid #DED6C5",
              background: copiedOrderId ? "#EEF2EA" : "#FFFCF6",
              borderRadius: "8px",
              cursor: "pointer",
              color: "#4C6354",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "10px",
              fontWeight: 600,
              transition: "min-width .18s ease, background .18s ease",
            }}
          >
            {copiedOrderId ? (
              <>
                <Check size={13} /> ID tersalin
              </>
            ) : (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>
        </div>
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#9B9588",
            marginTop: "7px",
          }}
        >
          Dibuat {adminDateLabel(order.createdAt)}
        </p>
      </div>

      <span
        style={{
          fontFamily: "'Work Sans', sans-serif",
          fontSize: "11px",
          fontWeight: 700,
          color: "#fff",
          background: ORDER_STATUS_LABEL[visibleOrderStatus]?.color || "#6B6558",
          padding: "7px 11px",
          borderRadius: "8px",
          whiteSpace: "nowrap",
        }}
      >
        {visibleOrderStatusLabel}
      </span>
    </header>
  );
}
