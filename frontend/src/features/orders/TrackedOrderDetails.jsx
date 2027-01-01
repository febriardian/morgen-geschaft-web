import { TrackedOrderHeader } from "./TrackedOrderHeader.jsx";
import { TrackedPayment } from "./TrackedPayment.jsx";
import { TrackedOrderItems } from "./TrackedOrderItems.jsx";
import { TrackedShipment } from "./TrackedShipment.jsx";

import { adminDateLabel, formatIDR } from "../../utils/general.js";

import { ReturnRequestPanel } from "./ReturnRequestPanel.jsx";

export function TrackedOrderDetails({
  order,
  copyTrackedOrderId,
  copiedOrderId,
  visibleOrderStatus,
  visibleOrderStatusLabel,
  timelineSteps,
  getTimelineState,
  paymentToken,
  paymentRedirectUrl,
  paymentCountdown,
  paymentExpiresAt,
  resumePayment,
  resumingPayment,
  paymentCancelToken,
  setShowCancelConfirm,
  paymentActionError,
  repeatCurrentOrder,
  onReorder,
  browseCatalog,
  getProductImage,
  products,
  phone,
  lookupOrder,
  contactAdminUrl,
  fetchTracking,
  trackingLoading,
  tracking,
  trackingError,
  locale,
}) {
  return (
    <article
      style={{
        background: "#fff",
        border: "1px solid #DED6C5",
        borderRadius: "14px",
        overflow: "hidden",
        boxShadow: "0 18px 42px rgba(22,43,69,.055)",
      }}
    >
      <TrackedOrderHeader
        order={order}
        copyTrackedOrderId={copyTrackedOrderId}
        copiedOrderId={copiedOrderId}
        visibleOrderStatus={visibleOrderStatus}
        visibleOrderStatusLabel={visibleOrderStatusLabel}
      />

      <div style={{ padding: "20px 22px 22px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${timelineSteps.length}, minmax(0, 1fr))`,
            marginBottom: "22px",
          }}
        >
          {timelineSteps.map((label, index) => {
            const state = getTimelineState(index);
            const color =
              state === "error"
                ? "#C97B5E"
                : state === "done" || state === "active"
                  ? "#1F2E22"
                  : "#D7D0C1";
            return (
              <div
                key={label}
                style={{ position: "relative", textAlign: "center", padding: "0 4px" }}
              >
                {index < timelineSteps.length - 1 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "12px",
                      left: "50%",
                      right: "-50%",
                      height: "2px",
                      background: state === "done" ? "#1F2E22" : "#E4DED1",
                      zIndex: 0,
                    }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    zIndex: 1,
                    width: "25px",
                    height: "25px",
                    margin: "0 auto 7px",
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    background: state === "upcoming" ? "#fff" : color,
                    color: state === "upcoming" ? "#A8A294" : "#fff",
                    border: `2px solid ${color}`,
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {state === "error" ? "×" : state === "done" ? "✓" : index + 1}
                </span>
                <span
                  style={{
                    display: "block",
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "10px",
                    lineHeight: 1.35,
                    color: state === "upcoming" ? "#AAA497" : "#4A4540",
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {visibleOrderStatus === "pending" && (paymentToken || paymentRedirectUrl) && (
          <TrackedPayment
            paymentCountdown={paymentCountdown}
            paymentExpiresAt={paymentExpiresAt}
            resumePayment={resumePayment}
            resumingPayment={resumingPayment}
            paymentCancelToken={paymentCancelToken}
            setShowCancelConfirm={setShowCancelConfirm}
            paymentActionError={paymentActionError}
          />
        )}

        {visibleOrderStatus === "pending" && !paymentToken && !paymentRedirectUrl && (
          <section
            style={{
              background: "#F7F4EE",
              border: "1px solid #DED6C5",
              padding: "14px 15px",
              marginBottom: "18px",
              borderRadius: "10px",
            }}
          >
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#6B6558",
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              Buka pesanan di perangkat yang dipakai saat checkout untuk melanjutkan pembayaran,
              atau buat pesanan baru.
            </p>
          </section>
        )}

        {visibleOrderStatus === "expired" && (
          <section
            style={{
              background: "#F7F2EA",
              border: "1px solid #DFCDB9",
              padding: "16px",
              marginBottom: "18px",
              borderRadius: "11px",
            }}
          >
            <strong
              style={{
                display: "block",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#7F5736",
                marginBottom: "5px",
              }}
            >
              Sesi pembayaran telah berakhir
            </strong>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#6B6558",
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              Pembayaran belum diterima dan stok belum dikurangi. Buat pesanan baru untuk memesan
              lagi.
              {order.expiredAt && <> Sesi berakhir pada {adminDateLabel(order.expiredAt)}.</>}
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "13px" }}>
              <button
                onClick={repeatCurrentOrder}
                disabled={typeof onReorder !== "function"}
                style={{
                  background: "#1F2E22",
                  color: "#F6F1E7",
                  border: "none",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Buat pesanan ulang
              </button>
              <button
                onClick={browseCatalog}
                style={{
                  background: "#fff",
                  color: "#4C6354",
                  border: "1px solid #D8D0C0",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Kembali ke katalog
              </button>
            </div>
          </section>
        )}

        {visibleOrderStatus === "cancelled" && (
          <section
            style={{
              background: "#F7F4EE",
              border: "1px solid #DED6C5",
              padding: "16px",
              marginBottom: "18px",
              borderRadius: "11px",
            }}
          >
            <strong
              style={{
                display: "block",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#6B6558",
                marginBottom: "5px",
              }}
            >
              Pesanan dibatalkan oleh pelanggan
            </strong>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#6B6558",
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              Sesi pembayaran sudah ditutup.
              {order.cancelledAt && (
                <> Pesanan dibatalkan pada {adminDateLabel(order.cancelledAt)}.</>
              )}
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "13px" }}>
              <button
                onClick={repeatCurrentOrder}
                disabled={typeof onReorder !== "function"}
                style={{
                  background: "#1F2E22",
                  color: "#F6F1E7",
                  border: "none",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Buat pesanan ulang
              </button>
              <button
                onClick={browseCatalog}
                style={{
                  background: "#fff",
                  color: "#4C6354",
                  border: "1px solid #D8D0C0",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Kembali ke katalog
              </button>
            </div>
          </section>
        )}

        <TrackedOrderItems order={order} getProductImage={getProductImage} products={products} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "10px",
            marginBottom: "4px",
          }}
          className="track-info-grid"
        >
          <section
            style={{
              background: "#FBF8F2",
              border: "1px solid #E8E1D5",
              borderRadius: "10px",
              padding: "13px 14px",
            }}
          >
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "9px",
                color: "#9A9486",
                letterSpacing: ".08em",
                marginBottom: "7px",
              }}
            >
              ALAMAT PENGIRIMAN
            </p>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#4A4540",
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {order.address || "-"}
            </p>
          </section>
          <section
            style={{
              background: "#FBF8F2",
              border: "1px solid #E8E1D5",
              borderRadius: "10px",
              padding: "13px 14px",
            }}
          >
            <p
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "9px",
                color: "#9A9486",
                letterSpacing: ".08em",
                marginBottom: "7px",
              }}
            >
              PENGIRIMAN
            </p>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: "#4A4540",
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {order.shippingFee > 0
                ? `${formatIDR(Number(order.shippingFee || 0))} · ${(order.shippingCourier || "-").toUpperCase()} ${(order.shippingService || "").toUpperCase()}`
                : order.destinationAreaName
                  ? "Gratis ongkir"
                  : "Belum ditentukan"}
            </p>
            {order.trackingNumber && (
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "10px",
                  color: "#4C6354",
                  marginTop: "5px",
                }}
              >
                Resi {order.trackingNumber}
              </p>
            )}
          </section>
        </div>

        <ReturnRequestPanel
          order={order}
          phone={phone}
          products={products}
          onRefresh={() => lookupOrder(order.id)}
        />

        {["paid", "processing", "shipped"].includes(visibleOrderStatus) && (
          <div style={{ marginTop: "14px", display: "flex", justifyContent: "flex-end" }}>
            <a
              href={contactAdminUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                background: "#fff",
                color: "#4C6354",
                border: "1px solid #BFCBBC",
                borderRadius: "9px",
                padding: "9px 13px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "11px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Hubungi admin
            </a>
          </div>
        )}

        {(order.status === "shipped" || order.status === "delivered") && order.trackingNumber && (
          <TrackedShipment
            order={order}
            fetchTracking={fetchTracking}
            trackingLoading={trackingLoading}
            tracking={tracking}
            trackingError={trackingError}
            locale={locale}
          />
        )}
      </div>
    </article>
  );
}
