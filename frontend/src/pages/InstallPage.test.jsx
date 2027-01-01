import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { LocaleProvider } from "../i18n/LocaleContext.jsx";
import { InstallPage } from "./StaticPages.jsx";

afterEach(cleanup);

function LocationProbe() {
  return <output data-testid="location">{JSON.stringify(useLocation())}</output>;
}

function renderInstall(locale, state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: `/${locale}/install`, state }]}>
      <LocaleProvider>
        <InstallPage />
        <LocationProbe />
      </LocaleProvider>
    </MemoryRouter>
  );
}

it.each(["id", "en"])("preserves the APK URL and catalog navigation in %s", (locale) => {
  renderInstall(locale);
  expect(
    screen
      .getByRole("link", { name: locale === "id" ? "Unduh APK" : "Download APK" })
      .getAttribute("href")
  ).toBe("/download/morgen-geschaft-v1.0.0.apk");
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  fireEvent.click(
    screen.getByRole("button", { name: locale === "id" ? "Buka Katalog" : "Browse Catalog" })
  );
  const location = JSON.parse(screen.getByTestId("location").textContent);
  expect(location.pathname).toBe(`/${locale}`);
  expect(location.state).toEqual({ restoreSection: "katalog", returnTransition: "home" });
});

it("returns to the captured page and scroll position", () => {
  renderInstall("id", { from: "/id/faq", scrollY: 320 });
  fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
  const location = JSON.parse(screen.getByTestId("location").textContent);
  expect(location.pathname).toBe("/id/faq");
  expect(location.state.restoreScrollY).toBe(320);
});
