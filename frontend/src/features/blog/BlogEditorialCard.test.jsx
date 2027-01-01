import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { BlogEditorialCard } from "./BlogEditorialCard.jsx";
import { ArticleListCard } from "./ArticleListCard.jsx";
import { BlogDetailPage } from "./Blog.jsx";
import { fetchPublicBlogs } from "../../services/publicContent.js";

vi.mock("../../services/publicContent.js", () => ({
  fetchPublicBlogs: vi.fn(),
  sortBlogs: (posts) => posts,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps a long article title complete and opens the article from its card", () => {
  const onClick = vi.fn();
  const post = {
    title: "Salicylic Acid Vs Niacinamide: Mana Yang Kamu Butuhkan?",
    excerpt: "Long promotional summary",
    category: "bahan-aktif",
    date: "2026-06-10",
    readTime: "4 menit",
  };
  render(
    <MemoryRouter initialEntries={["/id/artikel"]}>
      <LocaleProvider>
        <ArticleListCard post={post} onClick={onClick} />
      </LocaleProvider>
    </MemoryRouter>
  );
  expect(screen.getByRole("heading").textContent).toBe(post.title);
  expect(screen.getByText("Bahan Aktif")).toBeTruthy();
  expect(screen.queryByText(post.excerpt)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: `Baca Artikel: ${post.title}` }));
  expect(onClick).toHaveBeenCalledOnce();
});

it("keeps the original home preview with its summary and read-more action", () => {
  const onClick = vi.fn();
  const post = {
    title: "Panduan Skincare",
    excerpt: "Ringkasan artikel di beranda.",
    category: "panduan-skincare",
    date: "2026-06-20",
    readTime: "3 menit",
  };
  render(
    <MemoryRouter initialEntries={["/id"]}>
      <LocaleProvider>
        <BlogEditorialCard post={post} onClick={onClick} />
      </LocaleProvider>
    </MemoryRouter>
  );
  expect(screen.getByText(post.excerpt)).toBeTruthy();
  expect(screen.getByText(/Baca selengkapnya/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: `Baca artikel ${post.title}` }));
  expect(onClick).toHaveBeenCalledOnce();
});

it("uses an article's own cover when one is provided", () => {
  const post = {
    title: "Artikel Dengan Sampul",
    category: "bahan-aktif",
    coverImage: "/article-cover.webp",
    date: "2026-06-10",
  };
  const { container } = render(
    <MemoryRouter initialEntries={["/id/artikel"]}>
      <LocaleProvider>
        <ArticleListCard post={post} onClick={vi.fn()} />
      </LocaleProvider>
    </MemoryRouter>
  );
  expect(container.querySelector("img").getAttribute("src")).toBe(post.coverImage);
});

it("keeps home, list and detail covers in sync when an article has no uploaded cover", async () => {
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("requestAnimationFrame", (callback) => setTimeout(callback, 0));
  vi.stubGlobal("cancelAnimationFrame", (id) => clearTimeout(id));
  const post = {
    id: "cover-regression",
    title: "Panduan Dengan Sampul Pengganti",
    category: "panduan-skincare",
    date: "2026-12-20",
    content: "Isi artikel untuk pengujian.",
  };
  fetchPublicBlogs.mockResolvedValueOnce([post]);
  const preview = render(
    <MemoryRouter initialEntries={["/id/artikel"]}>
      <LocaleProvider>
        <ArticleListCard post={post} onClick={vi.fn()} />
      </LocaleProvider>
    </MemoryRouter>
  );
  const expectedCover = preview.container.querySelector("img").getAttribute("src");
  preview.unmount();

  const home = render(
    <MemoryRouter initialEntries={["/id"]}>
      <LocaleProvider>
        <BlogEditorialCard post={post} onClick={vi.fn()} />
      </LocaleProvider>
    </MemoryRouter>
  );
  expect(home.container.querySelector("img").getAttribute("src")).toBe(expectedCover);
  home.unmount();

  const detail = render(
    <MemoryRouter initialEntries={[`/id/artikel/${post.id}`]}>
      <LocaleProvider>
        <Routes>
          <Route path="/id/artikel/:blogId" element={<BlogDetailPage />} />
        </Routes>
      </LocaleProvider>
    </MemoryRouter>
  );
  await screen.findByRole("heading", { level: 1, name: post.title });
  expect(detail.container.querySelector(".blog-detail-visual img").getAttribute("src")).toBe(
    expectedCover
  );
  const related = screen.getByRole("heading", { name: "Artikel lainnya" }).closest("section");
  expect(related.textContent).not.toMatch(/Semua artikel/);
  expect(related.querySelectorAll(".blog-related-card img").length).toBeGreaterThan(0);
});
