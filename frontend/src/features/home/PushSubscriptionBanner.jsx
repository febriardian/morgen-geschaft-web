import { useState, useEffect } from "react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import {
  getExistingPushSubscription,
  subscribeToBrowserPush,
} from "../../services/pushNotifications.js";

export function PushSubscriptionBanner() {
  const { locale, t } = useLocale();
  const [state, setState] = useState("idle"); // idle | subscribed | denied | unsupported | loading | error
  const [dismissed, setDismissed] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const inspectSubscription = async () => {
      if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        if (!cancelled) setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setState("denied");
        return;
      }
      if (Notification.permission === "granted") {
        try {
          const subscription = await getExistingPushSubscription();
          if (!cancelled && subscription) setState("subscribed");
        } catch {
          if (!cancelled) setState("idle");
        }
      }
    };

    inspectSubscription();
    try {
      if (localStorage.getItem("mg_push_dismissed")) setDismissed(true);
    } catch {}

    return () => {
      cancelled = true;
    };
  }, []);

  const subscribe = async () => {
    setState("loading");
    setMessage("");

    try {
      await subscribeToBrowserPush(locale);
      setState("subscribed");
      setMessage(
        t("Notifikasi browser berhasil diaktifkan.", "Browser notifications are now active.")
      );
    } catch (error) {
      if (error.code === "denied") setState("denied");
      else if (error.code === "unsupported" || error.code === "insecure") setState("unsupported");
      else if (error.code === "dismissed") setState("idle");
      else setState("error");

      setMessage(
        error.message ||
          t(
            "Notifikasi belum bisa diaktifkan. Coba lagi nanti.",
            "Could not enable notifications. Try again later."
          )
      );
    }
  };

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem("mg_push_dismissed", "1");
    } catch {}
  };

  if (state === "subscribed" || state === "unsupported" || dismissed) return null;

  return (
    <section
      style={{
        borderTop: "1px solid rgba(245,154,26,.28)",
        borderBottom: "1px solid #E3DCC9",
        background: state === "error" || state === "denied" ? "#FFF2E8" : "#FFF8ED",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: "220px" }}
        >
          <span
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              background: "rgba(245,154,26,.14)",
              color: "#F59A1A",
              border: "1px solid rgba(245,154,26,.28)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "17px",
              flexShrink: 0,
            }}
          >
            {state === "error" || state === "denied" ? "!" : "🔔"}
          </span>
          <div>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                fontWeight: 700,
                color: "#162B45",
                margin: 0,
              }}
            >
              {state === "denied"
                ? t("Notifikasi diblokir oleh browser", "Notifications are blocked by the browser")
                : state === "error"
                  ? t("Notifikasi belum berhasil diaktifkan", "Notifications could not be enabled")
                  : t("Kabar promo dan produk baru", "Promotions and new products")}
            </p>
            <p
              role="status"
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                color: state === "error" || state === "denied" ? "#8A4D1C" : "#6B6558",
                margin: "3px 0 0",
                lineHeight: 1.5,
              }}
            >
              {message ||
                (state === "denied"
                  ? t(
                      "Izinkan notifikasi melalui pengaturan situs di browser.",
                      "Allow notifications from the browser site settings."
                    )
                  : t(
                      "Terima notifikasi di browser ini.",
                      "Receive notifications in this browser."
                    ))}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
          <button
            type="button"
            onClick={subscribe}
            disabled={state === "loading" || state === "denied"}
            style={{
              background: state === "error" ? "#F59A1A" : "#162B45",
              color: state === "error" ? "#162B45" : "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 700,
              padding: "9px 16px",
              border: "none",
              cursor: state === "loading" || state === "denied" ? "not-allowed" : "pointer",
              borderRadius: "9px",
              opacity: state === "loading" || state === "denied" ? 0.62 : 1,
            }}
          >
            {state === "loading"
              ? t("Mengaktifkan...", "Enabling...")
              : state === "denied"
                ? t("Izin diblokir", "Permission blocked")
                : state === "error"
                  ? t("Coba lagi", "Try again")
                  : t("Aktifkan", "Enable")}
          </button>
          <button
            type="button"
            onClick={dismiss}
            style={{
              background: "#FFFDF8",
              border: "1px solid #E9D1AA",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#173B5E",
              padding: "9px 13px",
              cursor: "pointer",
              borderRadius: "9px",
            }}
          >
            {t("Nanti", "Later")}
          </button>
        </div>
      </div>
    </section>
  );
}
