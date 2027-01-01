import { ArrowUpRight } from "lucide-react";
import { ShopeeIcon, TelegramIcon, TikTokIcon } from "../../components/shared/Media.jsx";
import { MARKETPLACE_LINKS } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import "./MarketplaceBanner.css";

export function MarketplaceBanner() {
  const { t } = useLocale();
  const newTab = t("dibuka di tab baru", "opens in a new tab");
  const stores = [
    {
      name: "Shopee",
      icon: <ShopeeIcon size={28} />,
      href: MARKETPLACE_LINKS.shopee,
      description: t("Voucher, ongkir, dan opsi COD.", "Vouchers, shipping, and COD options."),
      label: t("Belanja di Shopee", "Shop on Shopee"),
    },
    {
      name: "TikTok",
      icon: <TikTokIcon size={28} />,
      href: MARKETPLACE_LINKS.tiktok,
      description: t("Video dan ulasan produk.", "Product videos and reviews."),
      label: t("Buka TikTok", "Open TikTok"),
    },
    {
      name: "Telegram",
      icon: <TelegramIcon size={28} />,
      href: MARKETPLACE_LINKS.telegram,
      description: t("Katalog dan pemesanan lewat bot.", "Catalog and orders through the bot."),
      label: t("Pesan lewat Telegram", "Order through Telegram"),
    },
  ];

  return (
    <section className="store-channels" id="toko" aria-labelledby="store-channels-title">
      <div className="store-channels-inner">
        <div className="store-channels-intro">
          <h2 id="store-channels-title">{t("Platform lainnya", "Other platforms")}</h2>
        </div>
        <ul className="store-channels-list">
          {stores.map((store) => (
            <li key={store.name}>
              <a
                className="store-channel"
                href={store.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${store.label} (${newTab})`}
              >
                <span className="store-channel-icon" aria-hidden="true">
                  {store.icon}
                </span>
                <div className="store-channel-copy">
                  <h3>{store.name}</h3>
                  <p>{store.description}</p>
                </div>
                <span className="store-channel-action" aria-hidden="true">
                  <ArrowUpRight size={17} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
