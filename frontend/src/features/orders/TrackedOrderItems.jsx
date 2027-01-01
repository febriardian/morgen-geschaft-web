import { Leaf } from "lucide-react";
import { formatIDR } from "../../utils/general.js";

export function TrackedOrderItems({ order, getProductImage, products }) {
  return (
    <section
      style={{
        border: "1px solid #E8E1D5",
        borderRadius: "10px",
        overflow: "hidden",
        marginBottom: "16px",
      }}
    >
      <div
        style={{
          padding: "11px 14px",
          background: "#FBF8F2",
          borderBottom: "1px solid #E8E1D5",
        }}
      >
        <h3
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "15px",
            color: "#162B45",
            margin: 0,
          }}
        >
          Ringkasan produk
        </h3>
      </div>
      <div style={{ padding: "4px 14px" }}>
        {(order.items || []).map((item, index) => {
          const image = getProductImage(item);
          return (
            <div
              key={`${item.id || item.name}-${index}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "11px",
                padding: "10px 0",
                borderBottom: index < (order.items || []).length - 1 ? "1px solid #F0EBE1" : "none",
              }}
            >
              <div
                style={{
                  width: "46px",
                  height: "46px",
                  flexShrink: 0,
                  background: "#F4F0E7",
                  border: "1px solid #E7E0D3",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {image ? (
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Leaf size={18} color="#8BA08E" />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#162B45",
                    margin: 0,
                  }}
                >
                  {products.find((product) => product.id === item.id)?.name || item.name}
                </p>
                <small
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "10px",
                    color: "#9B9588",
                  }}
                >
                  {item.qty} × {formatIDR(Number(item.price || 0))}
                </small>
              </div>
              <strong
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  color: "#162B45",
                  whiteSpace: "nowrap",
                }}
              >
                {formatIDR(Number(item.price || 0) * Number(item.qty || 0))}
              </strong>
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "13px 14px",
          background: "#FBF8F2",
          borderTop: "1px solid #E8E1D5",
        }}
      >
        <span
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "13px",
            fontWeight: 700,
            color: "#162B45",
          }}
        >
          Total
        </span>
        <strong style={{ fontFamily: "'Fraunces', serif", fontSize: "18px", color: "#162B45" }}>
          {formatIDR(Number(order.amount || 0))}
        </strong>
      </div>
    </section>
  );
}
