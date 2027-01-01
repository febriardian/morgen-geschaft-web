import { shimmerCSS } from "../../components/shared/Skeletons.jsx";
import { formatIDR } from "../../utils/general.js";

export function CheckoutShippingOptions({ shipping }) {
  const {
    selectedArea,
    shippingOptions,
    selectedShipping,
    setSelectedShipping,
    shippingLoading,
    shippingFree,
    shippingMessage,
    selectArea,
    resetShipping,
  } = shipping;
  return (
    <>
      {" "}
      {/* Shipping loading — skeleton cards */}
      {shippingLoading && (
        <div style={{ marginBottom: "12px" }}>
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#6B6558",
              marginBottom: "8px",
            }}
          >
            ⏳ Menghitung ongkir dari Biteship...
          </p>
          <style>{shimmerCSS}</style>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 14px",
                marginBottom: "6px",
                border: "1px solid #E3DCC9",
                borderRadius: "10px",
                background: "#fff",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    width: `${100 + i * 20}px`,
                    height: "14px",
                    borderRadius: "4px",
                    background: "linear-gradient(90deg, #E8E3D5 25%, #F0EBE0 50%, #E8E3D5 75%)",
                    backgroundSize: "200% 100%",
                    animation: "mgShimmer 1.5s ease-in-out infinite",
                    marginBottom: "6px",
                  }}
                />
                <div
                  style={{
                    width: "80px",
                    height: "10px",
                    borderRadius: "4px",
                    background: "linear-gradient(90deg, #E8E3D5 25%, #F0EBE0 50%, #E8E3D5 75%)",
                    backgroundSize: "200% 100%",
                    animation: "mgShimmer 1.5s ease-in-out infinite",
                  }}
                />
              </div>
              <div
                style={{
                  width: "70px",
                  height: "14px",
                  borderRadius: "4px",
                  background: "linear-gradient(90deg, #E8E3D5 25%, #F0EBE0 50%, #E8E3D5 75%)",
                  backgroundSize: "200% 100%",
                  animation: "mgShimmer 1.5s ease-in-out infinite",
                }}
              />
            </div>
          ))}
        </div>
      )}
      {/* Free ongkir badge */}
      {shippingFree && (
        <div
          className="checkout-card"
          style={{
            background: "#DCE6D6",
            border: "1px solid #C8D8C2",
            padding: "11px 14px",
            marginBottom: "12px",
          }}
        >
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              color: "#1F2E22",
              fontWeight: 600,
            }}
          >
            🎉 {shippingMessage}
          </p>
        </div>
      )}
      {/* Courier selection */}
      {!shippingFree && shippingOptions.length > 0 && (
        <div style={{ marginBottom: "12px" }}>
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#6B6558",
              marginBottom: "6px",
            }}
          >
            Pilih jasa pengiriman:
          </p>
          {shippingOptions.map((opt) => {
            const isSelected =
              selectedShipping?.serviceCode === opt.serviceCode &&
              selectedShipping?.company === opt.company;
            return (
              <button
                type="button"
                key={`${opt.company}-${opt.serviceCode}`}
                className="checkout-choice"
                onClick={() => setSelectedShipping(opt)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  padding: "10px 12px",
                  marginBottom: "6px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "13px",
                  border: isSelected ? "2px solid #1F2E22" : "1px solid #E3DCC9",
                  borderRadius: "10px",
                  background: isSelected ? "#F6F1E7" : "#fff",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <div>
                  <span style={{ fontWeight: 600, color: "#162B45" }}>{opt.courierName}</span>
                  <span style={{ color: "#6B6558" }}> — {opt.serviceName}</span>
                  <p style={{ fontSize: "11px", color: "#A39E8E", margin: "2px 0 0" }}>
                    {opt.duration}
                  </p>
                </div>
                <span
                  style={{
                    fontWeight: 700,
                    color: "#1F2E22",
                    whiteSpace: "nowrap",
                    marginLeft: "12px",
                  }}
                >
                  {formatIDR(opt.price)}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {/* No courier available — with retry */}
      {!shippingFree && selectedArea && !shippingLoading && shippingOptions.length === 0 && (
        <div
          style={{
            background: "#FFF8F0",
            border: "1px solid #F0E0D0",
            padding: "12px 14px",
            borderRadius: "10px",
            marginBottom: "12px",
          }}
        >
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#C97B5E",
              marginBottom: "8px",
            }}
          >
            Tidak ada kurir tersedia untuk area ini, atau terjadi gangguan koneksi.
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => selectArea(selectedArea)}
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 600,
                background: "#1F2E22",
                color: "#F6F1E7",
                border: "none",
                padding: "6px 14px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={resetShipping}
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#6B6558",
                background: "none",
                border: "1px solid #E3DCC9",
                padding: "6px 14px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Ganti area
            </button>
          </div>
        </div>
      )}
    </>
  );
}
