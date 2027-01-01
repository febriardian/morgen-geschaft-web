import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { routePath } from "../../i18n/locale.js";
import { DesktopNav } from "./DesktopNav.jsx";
import { MobileDrawer } from "./MobileDrawer.jsx";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{JSON.stringify(location)}</output>;
}

afterEach(cleanup);

describe("Store navigation", () => {
  it.each([
    ["desktop", "id"],
    ["desktop", "en"],
    ["mobile", "id"],
    ["mobile", "en"],
  ])("keeps quiz and APK access in the %s More menu (%s)", (layout, locale) => {
    const openSkinQuizPage = vi.fn();
    const closeMenu = vi.fn();
    const menu =
      layout === "desktop" ? (
        <DesktopNav
          openNavMenu="more"
          setOpenNavMenu={closeMenu}
          openSkinQuizPage={openSkinQuizPage}
        />
      ) : (
        <MobileDrawer
          showMobileMenu
          openMobileNav="more"
          setShowMobileMenu={closeMenu}
          openSkinQuizPage={openSkinQuizPage}
        />
      );

    render(
      <MemoryRouter initialEntries={[`/${locale}?source=menu`]}>
        <LocaleProvider>
          {menu}
          <LocationProbe />
        </LocaleProvider>
      </MemoryRouter>
    );

    const role = layout === "desktop" ? "menuitem" : "button";
    fireEvent.click(
      screen.getByRole(role, { name: locale === "id" ? "Kuis Tipe Kulit" : "Skin Type Quiz" })
    );
    expect(openSkinQuizPage).toHaveBeenCalledOnce();
    expect(closeMenu).toHaveBeenLastCalledWith(layout === "desktop" ? null : false);

    fireEvent.click(
      screen.getByRole(role, { name: locale === "id" ? "Unduh APK" : "Download APK" })
    );
    const location = JSON.parse(screen.getByTestId("location").textContent);
    expect(location.pathname).toBe(routePath(locale, "install"));
    expect(location.state.from).toBe(`/${locale}?source=menu`);
    expect(location.state.scrollY).toBe(0);
    expect(closeMenu).toHaveBeenLastCalledWith(layout === "desktop" ? null : false);
  });

  it("does not list the quiz under desktop promotions", () => {
    render(
      <MemoryRouter initialEntries={["/id"]}>
        <LocaleProvider>
          <DesktopNav openNavMenu="promo" setOpenNavMenu={vi.fn()} />
        </LocaleProvider>
      </MemoryRouter>
    );
    expect(screen.queryByRole("menuitem", { name: /Kuis Tipe Kulit/ })).toBeNull();
  });
});
