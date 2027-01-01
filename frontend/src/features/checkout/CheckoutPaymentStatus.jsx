import { Check, X } from "lucide-react";
import { CheckoutPaymentReceipt } from "./CheckoutPaymentReceipt.jsx";
import { adminDateLabel } from "../../utils/general.js";
import { STORE_WHATSAPP } from "../../config/constants.js";

export function CheckoutPaymentStatus({
  pageMode = false,
  contact,
  shipping,
  payment,
  locale,
  channel,
  total,
  handleClose,
  onRetryOrder,
  onContinueShopping,
  handleConfirm,
  onTrackOrder,
}) {
  const Heading = pageMode ? "h1" : "h2";
  const { name, email, phone, fullAddress } = contact;
  const { selectedShipping } = shipping;
  const {
    isPaying,
    paymentError,
    paymentResult,
    paidOrderId,
    pendingPaymentSession,
    pendingPaymentCountdown,
    resumeCheckoutPayment,
  } = payment;
  const whatsappConfirmationText =
    locale === "en"
      ? `Hello Morgen Geschäft 🌿

I have paid for my order.
Order ID: ${paidOrderId}
Name: ${name}
Phone: ${phone}
Address: ${fullAddress}
Courier: ${selectedShipping ? `${selectedShipping.courierName} ${selectedShipping.serviceName}` : "Direct delivery (free shipping)"}

Please confirm my payment. Thank you!`
      : `Halo Morgen Geschäft 🌿

Saya sudah bayar pesanan saya.
ID Pesanan: ${paidOrderId}
Nama: ${name}
No. HP: ${phone}
Alamat: ${fullAddress}
Kurir: ${selectedShipping ? `${selectedShipping.courierName} ${selectedShipping.serviceName}` : "Diantar langsung (gratis ongkir)"}

Mohon dikonfirmasi ya, terima kasih!`;
  return (
    <div className="flex flex-col items-center text-center gap-3 py-2">
      <div
        style={{
          background:
            paymentResult === "success"
              ? "#DCE6D6"
              : paymentResult === "expired" || paymentResult === "failed"
                ? "#F3E6E1"
                : "#FFF1E2",
          borderRadius: "50%",
          width: 50,
          height: 50,
        }}
        className="flex items-center justify-center"
      >
        {paymentResult === "success" ? (
          <Check size={23} color="#1F2E22" />
        ) : paymentResult === "expired" || paymentResult === "failed" ? (
          <X size={23} color="#C97B5E" />
        ) : (
          <span style={{ fontSize: "21px" }}>⏳</span>
        )}
      </div>

      <div>
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "9px",
            color: "#F59A1A",
            letterSpacing: ".12em",
            marginBottom: "6px",
          }}
        >
          STATUS PESANAN
        </p>
        <Heading
          id="checkout-dialog-title"
          style={{ fontFamily: "'Fraunces', serif", fontSize: "22px", color: "#162B45", margin: 0 }}
        >
          {channel === "midtrans"
            ? paymentResult === "success"
              ? "Pembayaran berhasil"
              : paymentResult === "expired" || pendingPaymentCountdown.expired
                ? "Waktu pembayaran habis"
                : paymentResult === "failed"
                  ? "Pembayaran gagal"
                  : "Menunggu pembayaran"
            : "Diarahkan ke toko"}
        </Heading>
      </div>

      {<CheckoutPaymentReceipt payment={payment} channel={channel} total={total} />}

      <p
        style={{
          fontFamily: "'Work Sans', sans-serif",
          fontSize: "12px",
          color: "#6B6558",
          lineHeight: 1.65,
          maxWidth: "410px",
          margin: "2px 0",
        }}
      >
        {channel === "midtrans"
          ? paymentResult === "success"
            ? "Pembayaran telah diterima. Pesananmu akan segera diproses dan invoice dikirim ke email yang kamu masukkan."
            : paymentResult === "expired" || pendingPaymentCountdown.expired
              ? "Sesi pembayaran telah berakhir. Produk belum dibayar dan kamu perlu membuat pesanan baru."
              : paymentResult === "failed"
                ? "Transaksi tidak dapat dilanjutkan. Kamu dapat mencoba membuat pesanan baru."
                : "Pembayaran belum selesai. Popup boleh ditutup dan sesi pembayaran dapat dibuka kembali sebelum waktunya habis."
          : "Selesaikan pembelian di tab toko yang baru terbuka."}
      </p>

      {channel === "midtrans" &&
        !["success", "expired", "failed"].includes(paymentResult) &&
        pendingPaymentSession &&
        !pendingPaymentCountdown.expired && (
          <div
            className="checkout-card"
            style={{
              width: "100%",
              background: "#FFF8F0",
              border: "1px solid #F0D9C6",
              padding: "14px",
              borderRadius: "12px",
            }}
          >
            {pendingPaymentCountdown.hasExpiry && (
              <p
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "10px",
                  color: "#8A5B35",
                  marginBottom: "9px",
                }}
              >
                Selesaikan sebelum {adminDateLabel(pendingPaymentSession.expiresAt)}
              </p>
            )}
            <button
              onClick={resumeCheckoutPayment}
              disabled={isPaying}
              style={{
                width: "100%",
                background: isPaying ? "#C9C2AD" : "#1F2E22",
                color: "#F6F1E7",
                border: "none",
                borderRadius: "9px",
                padding: "11px 14px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                fontWeight: 700,
                cursor: isPaying ? "not-allowed" : "pointer",
              }}
            >
              {isPaying ? "Membuka pembayaran..." : "Lanjutkan pembayaran"}
            </button>
          </div>
        )}

      {paymentError && channel === "midtrans" && paymentResult !== "success" && (
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "11px",
            color: "#C97B5E",
            lineHeight: 1.55,
          }}
        >
          {paymentError}
        </p>
      )}

      {email && channel === "midtrans" && paymentResult === "success" && (
        <p style={{ fontFamily: "'Work Sans', sans-serif", fontSize: "11px", color: "#4C6354" }}>
          Konfirmasi dan invoice dikirim ke {email}
        </p>
      )}

      {channel === "midtrans" && paymentResult === "success" && (
        <a
          href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(whatsappConfirmationText)}`}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "7px",
            width: "100%",
            background: "#F2F7F0",
            color: "#2F6E49",
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 600,
            fontSize: "12px",
            padding: "10px 14px",
            border: "1px solid #BED8C5",
            borderRadius: "9px",
            cursor: "pointer",
            textDecoration: "none",
          }}
        >
          Konfirmasi melalui WhatsApp
        </a>
      )}

      <div
        style={{ width: "100%", display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "2px" }}
      >
        {channel === "midtrans" &&
        (paymentResult === "expired" ||
          paymentResult === "failed" ||
          pendingPaymentCountdown.expired) ? (
          <>
            <button
              onClick={() => {
                handleClose();
                if (typeof onRetryOrder === "function") window.setTimeout(onRetryOrder, 40);
              }}
              style={{
                flex: "1 1 180px",
                background: "#1F2E22",
                color: "#F6F1E7",
                border: "none",
                borderRadius: "9px",
                padding: "10px 14px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Buat pesanan ulang
            </button>
            <button
              onClick={() => {
                handleClose();
                if (typeof onContinueShopping === "function")
                  window.setTimeout(onContinueShopping, 40);
              }}
              style={{
                flex: "1 1 150px",
                background: "#fff",
                color: "#4C6354",
                border: "1px solid #D8D0C0",
                borderRadius: "9px",
                padding: "10px 14px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Kembali ke katalog
            </button>
          </>
        ) : (
          <>
            {paidOrderId && (
              <button
                onClick={() => {
                  const trackedId = paidOrderId;
                  handleConfirm();
                  if (typeof onTrackOrder === "function")
                    window.setTimeout(() => onTrackOrder(trackedId), 60);
                }}
                style={{
                  flex: "1 1 170px",
                  background: "#fff",
                  color: "#1F2E22",
                  border: "1px solid #BFC8BC",
                  borderRadius: "9px",
                  padding: "10px 14px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Lihat status pesanan
              </button>
            )}
            <button
              onClick={() => {
                handleConfirm();
                if (typeof onContinueShopping === "function")
                  window.setTimeout(onContinueShopping, 40);
              }}
              style={{
                flex: "1 1 140px",
                background: "#F8F4EC",
                color: "#6B6558",
                border: "1px solid #D8D0C0",
                borderRadius: "9px",
                padding: "10px 14px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Lanjut belanja
            </button>
          </>
        )}
      </div>
    </div>
  );
}
