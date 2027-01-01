import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { MARKETPLACE_LINKS } from "../../config/constants.js";
import { MarketplaceBanner } from "./MarketplaceBanner.jsx";

function renderStores(locale = "id") {
  return render(
    <MemoryRouter initialEntries={[`/${locale}`]}>
      <LocaleProvider>
        <MarketplaceBanner />
      </LocaleProvider>
    </MemoryRouter>
  );
}

afterEach(() => cleanup());

describe("MarketplaceBanner", () => {
  it("keeps all three store destinations accessible and opens them in a separate tab", () => {
    renderStores();

    const section = screen.getByRole("region", { name: "Platform lainnya" });
    expect(within(section).getAllByRole("link")).toHaveLength(3);

    for (const [name, url] of [
      [/Belanja di Shopee/, MARKETPLACE_LINKS.shopee],
      [/Buka TikTok/, MARKETPLACE_LINKS.tiktok],
      [/Pesan lewat Telegram/, MARKETPLACE_LINKS.telegram],
    ]) {
      const link = within(section).getByRole("link", { name });
      expect(link.getAttribute("href")).toBe(url);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("aria-label")).toContain("dibuka di tab baru");
    }
  });

  it("provides English headings and destination labels", () => {
    renderStores("en");

    const section = screen.getByRole("region", { name: "Other platforms" });
    expect(within(section).getByRole("heading", { level: 2 }).textContent).toBe("Other platforms");
    expect(within(section).getByRole("link", { name: /Shop on Shopee.*new tab/ })).toBeTruthy();
    expect(within(section).getByRole("link", { name: /Open TikTok.*new tab/ })).toBeTruthy();
    expect(
      within(section).getByRole("link", { name: /Order through Telegram.*new tab/ })
    ).toBeTruthy();
    expect(within(section).getByText("Vouchers, shipping, and COD options.")).toBeTruthy();
  });
});
