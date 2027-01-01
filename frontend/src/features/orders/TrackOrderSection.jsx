import { useOrderTracking } from "./useOrderTracking.js";
import { TrackedOrderDetails } from "./TrackedOrderDetails.jsx";

import { X } from "lucide-react";
import { API_BASE, STORE_WHATSAPP } from "../../config/constants.js";

import { copyTextWithFallback, resolveProductImage } from "../../utils/general.js";
import { clearPaymentSession } from "../../utils/paymentStorage.js";

function TrackOrderSection({ products = [], onReorder, onBrowseCatalog }) {
  const {
    locale,
    orderId,
    setOrderId,
    phone,
    setPhone,
    order,
    setOrder,
    loading,
    error,
    history,
    tracking,
    trackingLoading,
    trackingError,
    paymentActionError,
    setPaymentActionError,
    resumingPayment,
    copiedOrderId,
    setCopiedOrderId,
    showCancelConfirm,
    setShowCancelConfirm,
    cancellingOrder,
    setCancellingOrder,
    paymentToken,
    paymentRedirectUrl,
    paymentCancelToken,
    paymentExpiresAt,
    paymentCountdown,
    visibleOrderStatus,
    visibleOrderStatusLabel,
    fetchTracking,
    lookupOrder,
    resumePayment,
  } = useOrderTracking();

  const timelineSteps = ["Pesanan dibuat", "Pembayaran", "Diproses", "Dikirim"];

  const getTimelineState = (index) => {
    const status = visibleOrderStatus;

    if (["expired", "failed", "cancelled"].includes(status)) {
      if (index === 0) return "done";
      if (index === 1) return "error";
      return "upcoming";
    }

    const progressByStatus = {
      pending: 1,
      paid: 2,
      processing: 2,
      shipped: 3,
      delivered: 4,
    };
    const progress = progressByStatus[status] ?? 0;

    if (index < progress) return "done";
    if (index === progress && progress < timelineSteps.length) return "active";
    return "upcoming";
  };

  const getProductImage = (item) => {
    const latest = products.find((product) => product.id === item.id);
    const source = latest?.image || latest?.images?.[0] || item.image || item.images?.[0] || "";

    return resolveProductImage(source);
  };

  const repeatCurrentOrder = () => {
    if (!order?.items?.length || typeof onReorder !== "function") return;
    onReorder(order.items);
  };

  const browseCatalog = () => {
    if (typeof onBrowseCatalog === "function") onBrowseCatalog();
    else document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const copyTrackedOrderId = async () => {
    if (!order?.id) return;
    const success = await copyTextWithFallback(order.id);
    if (!success) {
      setPaymentActionError(
        "ID pesanan tidak dapat disalin otomatis. Silakan blok dan salin secara manual."
      );
      return;
    }
    setCopiedOrderId(true);
    window.setTimeout(() => setCopiedOrderId(false), 1800);
  };

  const cancelPendingOrder = async () => {
    if (!order?.id || visibleOrderStatus !== "pending" || cancellingOrder) return;
    if (!paymentCancelToken) {
      setShowCancelConfirm(false);
      setPaymentActionError(
        "Pembatalan hanya dapat dilakukan dari perangkat yang digunakan saat checkout."
      );
      return;
    }

    setCancellingOrder(true);
    setPaymentActionError("");
    try {
      const response = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(order.id)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cancelToken: paymentCancelToken }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Pesanan tidak dapat dibatalkan.");

      clearPaymentSession(order.id);
      setOrder((current) =>
        current && current.id === order.id
          ? {
              ...current,
              status: "cancelled",
              paymentSessionStatus: "cancelled",
              transactionStatus: data.transactionStatus || "cancel",
              cancellationSource: "customer",
              cancelledBy: "customer",
              cancelledAt: data.cancelledAt || new Date().toISOString(),
              snapToken: null,
              snapRedirectUrl: null,
            }
          : current
      );
      setShowCancelConfirm(false);
    } catch (error) {
      setShowCancelConfirm(false);
      setPaymentActionError(error.message || "Pesanan tidak dapat dibatalkan.");
      window.setTimeout(() => lookupOrder(order.id), 500);
    } finally {
      setCancellingOrder(false);
    }
  };

  const contactAdminUrl = order?.id
    ? `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Halo Morgen Geschäft, saya ingin meminta bantuan terkait pesanan ${order.id}.`)}`
    : `https://wa.me/${STORE_WHATSAPP}`;

  return (
    <section id="lacak" style={{ borderBottom: "1px solid #E3DCC9", background: "#F6F1E7" }}>
      <style>{`
        @media (max-width: 640px) {
          .track-search-row { flex-direction: column; }
          .track-search-row > button { width: 100%; padding: 12px 16px !important; }
          .track-info-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "48px 32px 56px" }}>
        <div style={{ marginBottom: "26px" }}>
          <h2
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(26px, 4vw, 38px)",
              color: "#162B45",
              margin: 0,
            }}
          >
            Lacak pesanan
          </h2>
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              color: "#6B6558",
              marginTop: "8px",
              lineHeight: 1.65,
            }}
          >
            Masukkan ID pesanan dan nomor WhatsApp yang digunakan saat checkout.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, .9fr) auto",
            gap: "10px",
            marginBottom: "18px",
          }}
          className="track-search-row"
        >
          <input
            aria-label="ID pesanan"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lookupOrder()}
            placeholder="ID pesanan (mis. MG-1719...)"
            style={{
              minWidth: 0,
              fontFamily: "'Work Sans', sans-serif",
              border: "1px solid #DCD4C2",
              padding: "13px 15px",
              fontSize: "14px",
              outline: "none",
              borderRadius: "10px",
              background: "#fff",
              color: "#162B45",
            }}
          />
          <input
            aria-label="Nomor HP/WhatsApp"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lookupOrder()}
            inputMode="tel"
            autoComplete="tel"
            placeholder="Nomor WhatsApp"
            style={{
              minWidth: 0,
              fontFamily: "'Work Sans', sans-serif",
              border: "1px solid #DCD4C2",
              padding: "13px 15px",
              fontSize: "14px",
              outline: "none",
              borderRadius: "10px",
              background: "#fff",
              color: "#162B45",
            }}
          />
          <button
            onClick={() => lookupOrder()}
            disabled={loading}
            style={{
              background: loading ? "#A9A291" : "#1F2E22",
              color: "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 600,
              padding: "0 24px",
              minHeight: "48px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              borderRadius: "10px",
              whiteSpace: "nowrap",
            }}
          >
            {loading ? "Mencari..." : "Cek pesanan"}
          </button>
        </div>

        {history.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "11px",
                color: "#8D877A",
                marginBottom: "8px",
              }}
            >
              Pesanan terakhir di perangkat ini
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
              {history.slice(0, 5).map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    setOrderId(id);
                    lookupOrder(id);
                  }}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "10px",
                    border: order?.id === id ? "1px solid #1F2E22" : "1px solid #DCD4C2",
                    background: order?.id === id ? "#EEF2EA" : "#FFFCF6",
                    padding: "6px 9px",
                    cursor: "pointer",
                    color: "#4C6354",
                    borderRadius: "7px",
                  }}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              background: "#FFF2EE",
              border: "1px solid #E9C8BD",
              color: "#A45A43",
              padding: "12px 14px",
              borderRadius: "9px",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {order && (
          <TrackedOrderDetails
            order={order}
            copyTrackedOrderId={copyTrackedOrderId}
            copiedOrderId={copiedOrderId}
            visibleOrderStatus={visibleOrderStatus}
            visibleOrderStatusLabel={visibleOrderStatusLabel}
            timelineSteps={timelineSteps}
            getTimelineState={getTimelineState}
            paymentToken={paymentToken}
            paymentRedirectUrl={paymentRedirectUrl}
            paymentCountdown={paymentCountdown}
            paymentExpiresAt={paymentExpiresAt}
            resumePayment={resumePayment}
            resumingPayment={resumingPayment}
            paymentCancelToken={paymentCancelToken}
            setShowCancelConfirm={setShowCancelConfirm}
            paymentActionError={paymentActionError}
            repeatCurrentOrder={repeatCurrentOrder}
            onReorder={onReorder}
            browseCatalog={browseCatalog}
            getProductImage={getProductImage}
            products={products}
            phone={phone}
            lookupOrder={lookupOrder}
            contactAdminUrl={contactAdminUrl}
            fetchTracking={fetchTracking}
            trackingLoading={trackingLoading}
            tracking={tracking}
            trackingError={trackingError}
            locale={locale}
          />
        )}
      </div>

      {showCancelConfirm && (
        <div
          onClick={() => !cancellingOrder && setShowCancelConfirm(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 140,
            display: "grid",
            placeItems: "center",
            padding: "20px",
            background: "rgba(22,43,69,.50)",
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            style={{
              width: "min(430px, 94vw)",
              background: "#FFFDF8",
              border: "1px solid #E3DCC9",
              borderRadius: "16px",
              boxShadow: "0 28px 80px rgba(22,43,69,.22)",
              padding: "24px",
            }}
          >
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "12px",
                background: "#FFF0EA",
                display: "grid",
                placeItems: "center",
                color: "#A9573D",
                marginBottom: "15px",
              }}
            >
              <X size={21} />
            </div>
            <h3
              id="cancel-order-title"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "21px",
                color: "#162B45",
                margin: "0 0 8px",
              }}
            >
              Batalkan pesanan?
            </h3>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#6B6558",
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              Sesi pembayaran akan ditutup. Kamu bisa memesan ulang lewat Lacak Pesanan.
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "9px",
                marginTop: "22px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                disabled={cancellingOrder}
                style={{
                  background: "#fff",
                  color: "#4C6354",
                  border: "1px solid #D8D0C0",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: cancellingOrder ? "not-allowed" : "pointer",
                }}
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={cancelPendingOrder}
                disabled={cancellingOrder}
                style={{
                  background: cancellingOrder ? "#D7B2A5" : "#A9573D",
                  color: "#fff",
                  border: "none",
                  borderRadius: "9px",
                  padding: "9px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: cancellingOrder ? "not-allowed" : "pointer",
                }}
              >
                {cancellingOrder ? "Membatalkan..." : "Ya, batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export { TrackOrderSection };
