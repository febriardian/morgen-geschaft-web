import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { ProductReviews } from "./ProductReviews.jsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderReviews(locale = "id") {
  return render(
    <MemoryRouter initialEntries={[`/${locale}`]}>
      <LocaleProvider>
        <ProductReviews productName="Body Wash Test" />
      </LocaleProvider>
    </MemoryRouter>
  );
}

it("shows an empty state only after a successful response with no matching reviews", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ reviews: [{ produk: "Another Product" }] }),
    }))
  );
  renderReviews();
  expect(await screen.findByText("Belum Ada Ulasan.")).toBeTruthy();
  expect(screen.queryByRole("article")).toBeNull();
});

it("distinguishes failed requests from an empty review list", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, json: async () => ({ error: "Unavailable" }) }))
  );
  renderReviews("en");
  expect(await screen.findByRole("status")).toHaveProperty(
    "textContent",
    "Reviews Could Not Be Loaded."
  );
  expect(screen.queryByText("No Reviews Yet.")).toBeNull();
});

it("filters and sorts reviews while retaining ratings, photos and verification", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        reviews: [
          {
            id: "old",
            produk: "Body Wash Test",
            nama: "Older Customer",
            rating: 3,
            komentar: "Older review",
            createdAt: "2026-01-01",
          },
          {
            id: "other",
            produk: "Other Product",
            nama: "Other Customer",
            rating: 1,
            komentar: "Unrelated review",
          },
          {
            id: "new",
            produk: "Body Wash Test",
            nama: "New Customer",
            rating: 5,
            komentar: "Newer review",
            createdAt: "2026-12-01",
            verifiedPurchase: true,
            photoUrl: "/photos/review-test.webp",
          },
        ],
      }),
    }))
  );
  renderReviews();
  const cards = await screen.findAllByRole("article");
  expect(cards).toHaveLength(2);
  expect(within(cards[0]).getByText("New Customer")).toBeTruthy();
  expect(within(cards[0]).getByText("Terverifikasi")).toBeTruthy();
  expect(within(cards[0]).getByRole("img").getAttribute("src")).toBe("/photos/review-test.webp");
  expect(screen.getByText("4.0")).toBeTruthy();
  expect(screen.queryByText("Unrelated review")).toBeNull();
});
