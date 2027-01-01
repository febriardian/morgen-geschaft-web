import { useState } from "react";
import { API_BASE } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";

function BackInStockNotify({ productId, productName }) {
  const { t } = useLocale();
  const [bisEmail, setBisEmail] = useState("");
  const [bisStatus, setBisStatus] = useState("idle");
  const [bisMsg, setBisMsg] = useState("");
  const submit = async () => {
    if (!bisEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bisEmail.trim())) {
      setBisStatus("error");
      setBisMsg(t("Masukkan email yang valid.", "Enter a valid email address."));
      return;
    }
    setBisStatus("loading");
    try {
      const res = await fetch(`${API_BASE}/api/notify-stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: bisEmail.trim(), productId, productName }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || t("Gagal mendaftar.", "Could not register your email."));
      setBisStatus("success");
      setBisMsg(
        data.message ||
          t(
            "Kamu akan dinotifikasi saat produk tersedia.",
            "You will be notified when the product is available."
          )
      );
    } catch (err) {
      setBisStatus("error");
      setBisMsg(err.message);
    }
  };
  if (bisStatus === "success")
    return (
      <div
        style={{
          background: "#DCE6D6",
          padding: "12px 14px",
          marginTop: "12px",
          fontSize: "13px",
          color: "#1F2E22",
          fontFamily: "'Work Sans', sans-serif",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span>🔔</span>
        <span>{bisMsg}</span>
      </div>
    );
  return (
    <div
      style={{
        background: "#FFF8F0",
        border: "1px solid #F0E0D0",
        padding: "14px",
        marginTop: "12px",
      }}
    >
      <p
        style={{
          fontFamily: "'Work Sans', sans-serif",
          fontSize: "13px",
          color: "#8B6914",
          fontWeight: 600,
          marginBottom: "8px",
        }}
      >
        {t("🔔 Beritahu saya saat tersedia", "🔔 Notify me when available")}
      </p>
      <div style={{ display: "flex", gap: "8px" }}>
        <input
          type="email"
          value={bisEmail}
          onChange={(e) => {
            setBisEmail(e.target.value);
            setBisStatus("idle");
            setBisMsg("");
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={t("Email kamu", "Your email")}
          style={{
            flex: 1,
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "13px",
            border: "1px solid #E3DCC9",
            padding: "8px 12px",
            outline: "none",
            background: "#fff",
          }}
        />
        <button
          onClick={submit}
          disabled={bisStatus === "loading"}
          style={{
            background: bisStatus === "loading" ? "#C9C2AD" : "#1F2E22",
            color: "#F6F1E7",
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "12px",
            fontWeight: 600,
            padding: "8px 16px",
            border: "none",
            cursor: bisStatus === "loading" ? "not-allowed" : "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {bisStatus === "loading" ? "..." : t("Notifikasi", "Notify me")}
        </button>
      </div>
      {bisStatus === "error" && bisMsg && (
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "12px",
            color: "#C97B5E",
            marginTop: "6px",
          }}
        >
          {bisMsg}
        </p>
      )}
    </div>
  );
}

export { BackInStockNotify };
