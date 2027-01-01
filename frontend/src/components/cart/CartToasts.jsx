import { resolveProductImage } from "../../utils/general.js";

export function CartToasts({ toasts, setShowCart }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 999,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "#1F2E22",
            color: "#F6F1E7",
            padding: "12px 16px",
            minWidth: "260px",
            maxWidth: "320px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            animation: "slideInToast 0.25s ease",
            pointerEvents: "auto",
            borderRadius: "12px",
          }}
        >
          {t.product.image ? (
            <img
              src={resolveProductImage(t.product)}
              alt=""
              loading="lazy"
              style={{
                width: "40px",
                height: "40px",
                objectFit: "cover",
                flexShrink: 0,
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
              }}
            />
          ) : (
            <div style={{ width: "40px", height: "40px", background: "#2E4232", flexShrink: 0 }} />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "10px",
                color: t.product._stockWarning ? "#F0C080" : "#A8C5A0",
                letterSpacing: "0.05em",
                marginBottom: "2px",
              }}
            >
              {t.product._stockWarning ? "STOK SUDAH MAKSIMAL" : "DITAMBAHKAN KE KERANJANG"}
            </p>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                fontWeight: 600,
                color: "#F6F1E7",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {t.product.name}
            </p>
          </div>
          <button
            onClick={() => setShowCart(true)}
            style={{
              background: "#4C6354",
              border: "none",
              color: "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              fontWeight: 600,
              padding: "5px 10px",
              cursor: "pointer",
              flexShrink: 0,
              whiteSpace: "nowrap",
            }}
          >
            Lihat →
          </button>
        </div>
      ))}
    </div>
  );
}
