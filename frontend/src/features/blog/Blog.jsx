import { useState, useEffect, useLayoutEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FileText } from "lucide-react";
import { StandaloneStoreFooter } from "../../components/layout/StandaloneStoreFooter.jsx";
import { BlogGridSkeleton } from "../../components/shared/Skeletons.jsx";
import { PageRouteTransition, SimpleBackHeader } from "../../components/shared/Transitions.jsx";

import { BLOG_CATEGORY_OPTIONS } from "../../config/constants.js";
import { BLOG_POSTS } from "../../config/seedData.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import { usePageRouteTransition } from "../../hooks/usePageRouteTransition.js";
import { fetchPublicBlogs, sortBlogs } from "../../services/publicContent.js";
import { getBlogCategoryValue } from "../../utils/blog.jsx";
import { toSlug } from "../../utils/general.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import {
  localizeRecord,
  localizedBlogCategoryLabel,
  parseLocalizedPath,
} from "../../i18n/locale.js";
import { ArticleListCard } from "./ArticleListCard.jsx";

// ---------- Halaman Semua Blog (URL /blog) ----------

export function BlogListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { locale, route, t } = useLocale();
  const { routeTransition, navigateWithRouteTransition } = usePageRouteTransition(
    location,
    navigate
  );
  const [rawPosts, setRawPosts] = useState(BLOG_POSTS);
  const posts = useMemo(
    () => rawPosts.map((post) => localizeRecord(post, locale, "blog")),
    [rawPosts, locale]
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 6;

  const returnPath = String(location.state?.from || route("home"));
  const returnScrollY = Number(location.state?.scrollY || 0);

  const listNavigationState = {
    from: returnPath.startsWith("/") ? returnPath : route("home"),
    scrollY: Number.isFinite(returnScrollY) && returnScrollY >= 0 ? returnScrollY : 0,
  };

  const changeBlogCategory = (categoryValue) => {
    const destination =
      categoryValue === "semua"
        ? route("blog")
        : route("blogCategory", { categoryId: categoryValue });
    if (destination === location.pathname) return;
    navigateWithRouteTransition(destination, { state: listNavigationState }, "Menyiapkan artikel");
  };

  const openBlogPostFromList = (post) => {
    navigateWithRouteTransition(
      route("blogDetail", { blogId: `${toSlug(post.title)}-${post.id}` }),
      {
        state: {
          fromList: `${location.pathname}${location.search}${location.hash}`,
          listScrollY: window.scrollY,
          returnFrom: listNavigationState.from,
          returnScrollY: listNavigationState.scrollY,
        },
      },
      "Membuka artikel"
    );
  };

  const handleBackFromBlogList = () => {
    // Daftar artikel adalah turunan dari section Artikel di beranda.
    // Saat kembali, arahkan tepat ke section tersebut, bukan ke posisi footer
    // yang mungkin tersimpan ketika tinggi halaman berubah.
    navigate(route("home"), {
      state: { restoreSection: "blog", returnTransition: "home" },
    });
  };

  useLayoutEffect(() => {
    const savedScrollY = Number(location.state?.restoreScrollY);
    const targetScrollY = Number.isFinite(savedScrollY) && savedScrollY >= 0 ? savedScrollY : 0;

    let secondFrame = null;
    const firstFrame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetScrollY, left: 0, behavior: "auto" });
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetScrollY, left: 0, behavior: "auto" });
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [location.key, loading]);

  const routeInfo = parseLocalizedPath(location.pathname);
  const requestedCategory =
    routeInfo.key === "blogCategory" ? routeInfo.params.categoryId : "semua";
  const activeBlogCategory =
    requestedCategory === "semua" ||
    BLOG_CATEGORY_OPTIONS.some((item) => item.value === requestedCategory)
      ? requestedCategory
      : "semua";

  usePageMeta(
    locale === "en" ? "Articles" : "Artikel",
    locale === "en"
      ? "Skincare tips and guides from Morgen Geschäft."
      : "Tips & panduan skincare dari Morgen Geschäft",
    null
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const posts = await fetchPublicBlogs();
        if (!cancelled && posts.length > 0) setRawPosts(posts);
      } catch {
        if (!cancelled) setRawPosts(sortBlogs(BLOG_POSTS));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeBlogCategory]);

  const filteredPosts =
    activeBlogCategory === "semua"
      ? posts
      : posts.filter((post) => getBlogCategoryValue(post) === activeBlogCategory);

  const totalPages = Math.ceil(filteredPosts.length / PER_PAGE);
  const paged = filteredPosts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div
      className="article-page-layout"
      style={{ fontFamily: "'Work Sans', sans-serif", background: "#F6F1E7", minHeight: "100vh" }}
    >
      <PageRouteTransition visible={routeTransition.visible} label={routeTransition.label} />
      {/* Header */}
      <SimpleBackHeader onBack={handleBackFromBlogList} />

      <main className="article-page-shell">
        <header className="article-page-heading">
          <h1>{t("Artikel", "Articles")}</h1>
          <p role="status">
            {filteredPosts.length} {t("Artikel", "Articles")}
          </p>
        </header>

        <nav
          className="article-categories"
          aria-label={t("Kategori Artikel", "Article Categories")}
        >
          <button
            type="button"
            aria-pressed={activeBlogCategory === "semua"}
            onClick={() => changeBlogCategory("semua")}
          >
            {t("Semua", "All")}
          </button>
          {BLOG_CATEGORY_OPTIONS.map((category) => (
            <button
              key={category.value}
              type="button"
              aria-pressed={activeBlogCategory === category.value}
              onClick={() => changeBlogCategory(category.value)}
            >
              {localizedBlogCategoryLabel(category.value, locale) || category.label}
            </button>
          ))}
        </nav>

        {loading ? (
          <BlogGridSkeleton count={6} />
        ) : (
          <>
            {filteredPosts.length === 0 ? (
              <div
                style={{
                  border: "1px solid #E3DCC9",
                  borderRadius: "12px",
                  background: "#fff",
                  padding: "42px 24px",
                  textAlign: "center",
                }}
              >
                <FileText
                  size={30}
                  color="#C9C2AD"
                  strokeWidth={1.4}
                  style={{ margin: "0 auto 10px" }}
                />
                <p
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: "18px",
                    color: "#162B45",
                    marginBottom: "5px",
                  }}
                >
                  {t("Belum Ada Artikel", "No Articles Yet")}
                </p>
                <p style={{ fontSize: "13px", color: "#A39E8E" }}>
                  {t("Pilih Kategori Lain.", "Choose Another Category.")}
                </p>
              </div>
            ) : (
              <div className="article-list-grid">
                {paged.map((post) => (
                  <ArticleListCard
                    key={post.id}
                    post={post}
                    onClick={() => openBlogPostFromList(post)}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div
                style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "32px" }}
              >
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setPage(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    style={{
                      width: 36,
                      height: 36,
                      border: "1px solid #E3DCC9",
                      background: p === page ? "#1F2E22" : "#fff",
                      color: p === page ? "#F6F1E7" : "#162B45",
                      fontFamily: "'Work Sans', sans-serif",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                      borderRadius: "9px",
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <StandaloneStoreFooter />
    </div>
  );
}

// ---------- Halaman Detail Blog (URL /blog/:blogId) ----------

export { BlogDetailPage } from "./BlogDetailPage.jsx";
