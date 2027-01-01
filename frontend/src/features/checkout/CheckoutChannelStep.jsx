import { ShopeeIcon, TikTokIcon, TelegramIcon } from "../../components/shared/Media.jsx";
import { MARKETPLACE_LINKS } from "../../config/constants.js";
import { CheckoutDiscounts } from "./CheckoutDiscounts.jsx";
import { ChevronRight } from "lucide-react";

export function CheckoutChannelStep({
  setStep,
  cart,
  discounts,
  contact,
  customer,
  featureFlags,
  locale,
  total,
  setChannel,
  handleClose,
  pageMode = false,
}) {
  const CARD_ICON = (
    <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="8" fill="#1F2E22" />
      <rect x="9" y="13" width="22" height="15" rx="2" stroke="white" strokeWidth="1.8" />
      <path d="M9 18h22" stroke="white" strokeWidth="1.8" />
      <rect x="12" y="22" width="6" height="2.5" rx="0.5" fill="white" />
    </svg>
  );
  const CHANNELS = [
    {
      id: "midtrans",
      icon: CARD_ICON,
      label: "Bayar di Website",
      desc: "Transfer bank, e-wallet, QRIS, kartu kredit",
      action: () => setStep(1),
    },
    {
      id: "shopee",
      icon: <ShopeeIcon size={28} />,
      label: "Shopee",
      action: () => {
        if (
          window.confirm(
            "Kamu akan dialihkan ke Shopee.\nKeranjang dari website tidak terbawa — kamu perlu cari dan tambah produk lagi di Shopee.\n\nLanjutkan?"
          )
        ) {
          window.open(MARKETPLACE_LINKS.shopee, "_blank");
        }
      },
    },
    {
      id: "tiktok",
      icon: <TikTokIcon size={28} />,
      label: "TikTok Shop",
      action: () => {
        if (
          window.confirm(
            "Kamu akan dialihkan ke TikTok Shop.\nKeranjang dari website tidak terbawa — kamu perlu cari produk lagi di TikTok.\n\nLanjutkan?"
          )
        ) {
          window.open(MARKETPLACE_LINKS.tiktok, "_blank");
        }
      },
    },
    {
      id: "telegram",
      icon: <TelegramIcon size={28} />,
      label: "Bot Telegram",
      action: () => {
        const itemList = cart.map((c) => `${c.name} x${c.qty}`).join("\n");
        window.open(
          `https://t.me/MorgenGeschaftBot?start=${encodeURIComponent(itemList)}`,
          "_blank"
        );
      },
    },
  ];
  return (
    <>
      {!pageMode && (
        <h2
          id="checkout-dialog-title"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "19px",
            color: "#162B45",
            marginBottom: "4px",
          }}
        >
          {locale === "en" ? "Where would you like to shop?" : "Pilih tempat belanja"}
        </h2>
      )}

      {/* Coupon input */}
      <CheckoutDiscounts
        discounts={discounts}
        contact={contact}
        customer={customer}
        featureFlags={featureFlags}
        locale={locale}
        total={total}
        showTotal={!pageMode}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {CHANNELS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className="checkout-choice checkout-channel-choice"
            onClick={() => {
              setChannel(ch.id);
              ch.action();
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 16px",
              background: "#fff",
              border: "1px solid #E3DCC9",
              cursor: "pointer",
              textAlign: "left",
              transition: "border-color 0.15s, transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#1F2E22";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 10px 24px rgba(22,43,69,.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#E3DCC9";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div className="checkout-channel-icon" aria-hidden="true">
              {ch.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "#162B45",
                }}
              >
                {ch.label}
              </p>
              {ch.desc && (
                <p
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "12px",
                    color: "#6B6558",
                  }}
                >
                  {ch.desc}
                </p>
              )}
            </div>
            <ChevronRight size={16} color="#A39E8E" />
          </button>
        ))}
      </div>
      <button type="button" onClick={handleClose} className="checkout-channel-cancel">
        {locale === "en" ? "Cancel" : "Batal"}
      </button>
    </>
  );
}
