import { RelatedBlogPosts } from "./RelatedBlogPosts.jsx";
import { useState, useEffect, useLayoutEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Leaf, ChevronRight, Check, Share2 } from "lucide-react";
import { StandaloneStoreFooter } from "../../components/layout/StandaloneStoreFooter.jsx";
import { BlogDetailSkeleton } from "../../components/shared/Skeletons.jsx";
import { PageRouteTransition } from "../../components/shared/Transitions.jsx";
import { LanguageSwitcher } from "../../components/shared/LanguageSwitcher.jsx";
import { BLOG_POSTS } from "../../config/seedData.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import { usePageRouteTransition } from "../../hooks/usePageRouteTransition.js";
import { fetchPublicBlogs } from "../../services/publicContent.js";
import { getArticleCover, isBlogPublic, renderBlogContent } from "../../utils/blog.jsx";
import { toSlug } from "../../utils/general.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { formatLocalizedDate, localizeRecord, parseLocalizedPath } from "../../i18n/locale.js";

export function BlogDetailPage() {
  const { blogId: blogSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { locale, route } = useLocale();
  const { routeTransition, navigateWithRouteTransition } = usePageRouteTransition(
    location,
    navigate
  );
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [blogShared, setBlogShared] = useState(false);
  const [allBlogPosts, setAllBlogPosts] = useState([]);

  // Setiap artikel selalu dibuka dari bagian paling atas, termasuk ketika
  // berpindah dari artikel lain tanpa reload halaman. Jalankan dua frame agar
  // scroll restoration bawaan browser tidak mengembalikan posisi halaman lama.
  useLayoutEffect(() => {
    let secondFrame = null;
    const firstFrame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [location.key, blogSlug]);

  // Ulangi setelah data artikel selesai dimuat karena tinggi skeleton dan
  // konten asli berbeda. Ini mencegah detail artikel terbuka di bagian bawah.
  useLayoutEffect(() => {
    if (loading || !post) return undefined;
    let secondFrame = null;
    const firstFrame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [loading, post?.id]);

  // Dynamic SEO — must be called before any early return (Rules of Hooks)
  usePageMeta(post ? post.title : "Morgen Geschäft Blog", post ? post.excerpt : "", null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let allBlogs = [];
      try {
        allBlogs = await fetchPublicBlogs();
      } catch {
        allBlogs = [];
      }
      // Always merge seed as fallback (deduplicate by id)
      const ids = new Set(allBlogs.map((b) => b.id));
      for (const seed of BLOG_POSTS) {
        if (!ids.has(seed.id)) allBlogs.push(seed);
      }
      allBlogs = allBlogs.filter(isBlogPublic);
      const localizedBlogs = allBlogs.map((item) => localizeRecord(item, locale, "blog"));

      // Samakan urutan artikel dengan homepage dan halaman semua artikel:
      // artikel terbaru selalu mendapat nomor paling kecil (01, 02, 03, ...).
      localizedBlogs.sort((a, b) => {
        const dateA = new Date(a.date || a.createdAt || 0).getTime();
        const dateB = new Date(b.date || b.createdAt || 0).getTime();
        if (dateB !== dateA) return dateB - dateA;
        return String(a.id || "").localeCompare(String(b.id || ""));
      });

      // Match strategies (most specific → least specific)
      let found = localizedBlogs.find((b) => b.id === blogSlug);
      if (!found) found = localizedBlogs.find((b) => `${toSlug(b.title)}-${b.id}` === blogSlug);
      if (!found) found = localizedBlogs.find((b) => blogSlug.endsWith(`-${b.id}`));
      // Fallback: match slug portion only (ignoring ID suffix)
      if (!found) found = localizedBlogs.find((b) => blogSlug.startsWith(toSlug(b.title)));

      if (!cancelled) {
        setAllBlogPosts(localizedBlogs);
        setPost(found || null);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [blogSlug, locale]);

  const goBackToBlog = () => {
    const listPath = String(location.state?.fromList || route("blog"));
    const listScrollY = Number(location.state?.listScrollY || 0);
    const originPath = String(location.state?.returnFrom || location.state?.from || route("home"));
    const originScrollY = Number(location.state?.returnScrollY ?? location.state?.scrollY ?? 0);

    navigate(
      parseLocalizedPath(listPath.split(/[?#]/)[0]).key === "blog" ||
        parseLocalizedPath(listPath.split(/[?#]/)[0]).key === "blogCategory"
        ? listPath
        : route("blog"),
      {
        state: {
          from: originPath.startsWith("/") ? originPath : route("home"),
          scrollY: Number.isFinite(originScrollY) && originScrollY >= 0 ? originScrollY : 0,
          restoreScrollY: Number.isFinite(listScrollY) && listScrollY >= 0 ? listScrollY : 0,
        },
      }
    );
  };

  const openRelatedBlogPost = (item) => {
    navigateWithRouteTransition(
      route("blogDetail", { blogId: `${toSlug(item.title)}-${item.id}` }),
      { state: location.state },
      "Membuka artikel"
    );
  };

  const shareBlog = () => {
    const url = window.location.href;
    const text = `${post.title}\n${post.excerpt}\n\n${url}`;
    if (navigator.share) {
      navigator.share({ title: post.title, text: post.excerpt, url });
    } else {
      navigator.clipboard.writeText(text).catch(() => {});
      setBlogShared(true);
      setTimeout(() => setBlogShared(false), 2000);
    }
  };

  if (loading) {
    return (
      <>
        <PageRouteTransition visible={routeTransition.visible} label={routeTransition.label} />
        <BlogDetailSkeleton />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <PageRouteTransition visible={routeTransition.visible} label={routeTransition.label} />
        <div
          style={{
            fontFamily: "'Work Sans', sans-serif",
            background: "#F6F1E7",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 20px",
            textAlign: "center",
          }}
        >
          <Leaf size={48} color="#C9C2AD" strokeWidth={1.2} style={{ marginBottom: "20px" }} />
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "28px",
              color: "#162B45",
              marginBottom: "8px",
            }}
          >
            Artikel tidak ditemukan
          </h1>
          <p style={{ fontSize: "14px", color: "#6B6558", marginBottom: "24px" }}>
            Artikel yang kamu cari sudah dihapus atau tidak ada.
          </p>
          <button
            onClick={() => navigate(route("home"))}
            style={{
              background: "#1F2E22",
              color: "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 600,
              fontSize: "14px",
              padding: "12px 28px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Kembali ke Beranda
          </button>
        </div>
      </>
    );
  }

  const relatedPosts = post ? allBlogPosts.filter((item) => item.id !== post.id).slice(0, 3) : [];

  return (
    <div
      style={{ fontFamily: "'Work Sans', sans-serif", background: "#F6F1E7", minHeight: "100vh" }}
    >
      <PageRouteTransition visible={routeTransition.visible} label={routeTransition.label} />
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .blog-related-card{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;appearance:none!important;-webkit-appearance:none!important;font-size:0!important;line-height:0!important;vertical-align:top!important}
        .blog-related-card > *{margin-top:0!important;margin-bottom:0}
        .blog-related-card:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(22,43,69,.08);border-color:rgba(245,154,26,.45)!important}
        @media(max-width:760px){.blog-related-grid{grid-template-columns:1fr!important}}
      `}</style>
      <header
        style={{
          borderBottom: "1px solid #E3DCC9",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          background: "#F6F1E7",
          zIndex: 40,
        }}
      >
        <button
          onClick={() => navigate(route("home"))}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <img src="/photos/logo-512.webp" alt="Logo" style={{ width: "28px", height: "28px" }} />
          <span style={{ fontFamily: "'Fraunces', serif", fontSize: "20px", color: "#173B5E" }}>
            Morgen Geschäft
          </span>
        </button>
        <LanguageSwitcher />
      </header>

      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "42px 32px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "28px",
          }}
        >
          <button
            onClick={goBackToBlog}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "#6B6558",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              padding: 0,
            }}
          >
            <ChevronRight size={14} style={{ transform: "rotate(180deg)" }} /> Semua artikel
          </button>
          <button
            onClick={shareBlog}
            aria-label="Bagikan artikel"
            style={{
              background: blogShared ? "#DCE6D6" : "transparent",
              border: `1px solid ${blogShared ? "#A8C5A0" : "#E3DCC9"}`,
              padding: "6px 14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              color: "#4C6354",
              fontWeight: 600,
            }}
          >
            {blogShared ? <Check size={14} /> : <Share2 size={14} />}{" "}
            {blogShared ? "Tersalin" : "Bagikan"}
          </button>
        </div>

        <article>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#4C6354",
              letterSpacing: "0.06em",
              marginBottom: "12px",
            }}
          >
            {formatLocalizedDate(post.date, locale)} · {post.readTime}
          </p>
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(24px, 4vw, 36px)",
              color: "#162B45",
              lineHeight: 1.2,
              marginBottom: "22px",
            }}
          >
            {post.title}
          </h1>

          <div
            className="blog-detail-visual"
            style={{
              height: "300px",
              border: "1px solid #E3DCC9",
              borderRadius: "14px",
              marginBottom: "32px",
              overflow: "hidden",
              background: "#fff",
            }}
          >
            <img
              src={getArticleCover(post)}
              alt={post.title}
              decoding="async"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div style={{ fontSize: "15px", color: "#162B45", lineHeight: 1.85 }}>
            {renderBlogContent(post.content)}
          </div>
          {post.tags && post.tags.length > 0 && (
            <div
              aria-label="Tag artikel"
              style={{
                display: "flex",
                gap: "8px 12px",
                marginTop: "32px",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "10px",
                    color: "#6B6558",
                    letterSpacing: ".04em",
                    background: "transparent",
                    border: "none",
                    padding: 0,
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        {relatedPosts.length > 0 && (
          <RelatedBlogPosts
            relatedPosts={relatedPosts}
            openRelatedBlogPost={openRelatedBlogPost}
            locale={locale}
          />
        )}
      </div>

      <StandaloneStoreFooter />
    </div>
  );
}
