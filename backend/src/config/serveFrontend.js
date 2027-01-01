import fs from "node:fs";
import path from "node:path";
import express from "express";

export function mountFrontend(app, FRONTEND_BUILD_DIR) {
  const serveFrontend =
    process.env.SERVE_FRONTEND !== "false" &&
    fs.existsSync(path.join(FRONTEND_BUILD_DIR, "index.html"));

  if (serveFrontend) {
    const frontendIndexTemplate = fs.readFileSync(
      path.join(FRONTEND_BUILD_DIR, "index.html"),
      "utf8"
    );
    const publicSiteOrigin = String(process.env.PUBLIC_SITE_URL || "https://morgengeschaft.com")
      .trim()
      .replace(/\/$/, "");

    const localizedFrontendHtml = (pathname) => {
      const isEnglish = pathname === "/en" || pathname.startsWith("/en/");
      const canonical = new URL(pathname === "/" ? "/id" : pathname, publicSiteOrigin).href;
      const title = isEnglish
        ? "Morgen Geschäft — Clearly Labelled Skincare"
        : "Morgen Geschäft — Skincare yang Ditandai Seperti Resep";
      const description = isEnglish
        ? "Shop skincare with clearly labelled active ingredients and skin-type guidance."
        : "Belanja skincare dengan label bahan aktif dan panduan jenis kulit yang jelas.";

      return frontendIndexTemplate
        .replace(/<html lang="[^"]*">/i, `<html lang="${isEnglish ? "en" : "id"}">`)
        .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
        .replace(
          /<link rel="canonical" href="[^"]*"\s*\/?>/i,
          `<link rel="canonical" href="${canonical}" />`
        )
        .replace(
          /<meta name="description" content="[^"]*"\s*\/?>/i,
          `<meta name="description" content="${description}" />`
        )
        .replace(
          /<meta property="og:title" content="[^"]*"\s*\/?>/i,
          `<meta property="og:title" content="${title}" />`
        )
        .replace(
          /<meta property="og:description" content="[^"]*"\s*\/?>/i,
          `<meta property="og:description" content="${description}" />`
        )
        .replace(
          /<meta property="og:url" content="[^"]*"\s*\/?>/i,
          `<meta property="og:url" content="${canonical}" />`
        )
        .replace(
          /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
          `<meta name="twitter:title" content="${title}" />`
        )
        .replace(
          /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
          `<meta name="twitter:description" content="${description}" />`
        );
    };

    app.use(
      express.static(FRONTEND_BUILD_DIR, {
        index: false,
        maxAge: process.env.NODE_ENV === "production" ? "7d" : 0,
        setHeaders(response, filePath) {
          if (filePath.endsWith("service-worker.js") || filePath.endsWith("manifest.json")) {
            response.setHeader("Cache-Control", "no-cache");
            return;
          }
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            return;
          }
          if (/\.(?:avif|webp|png|jpe?g|gif|svg|woff2?)$/i.test(filePath)) {
            response.setHeader(
              "Cache-Control",
              "public, max-age=2592000, stale-while-revalidate=86400"
            );
          }
        },
      })
    );

    const knownFrontendPath = (pathname) => {
      if (["/", "/id", "/en"].includes(pathname)) return true;
      const parts = String(pathname || "")
        .split("/")
        .filter(Boolean);
      if (!["id", "en"].includes(parts[0])) return false;
      const isEnglish = parts[0] === "en";
      const fixedPages = new Set(
        isEnglish
          ? [
              "catalog",
              "reviews",
              "faq",
              "skin-type-quiz",
              "articles",
              "privacy-policy",
              "terms-and-conditions",
              "install",
            ]
          : [
              "katalog",
              "ulasan",
              "faq",
              "kuis-tipe-kulit",
              "artikel",
              "kebijakan-privasi",
              "syarat-ketentuan",
              "install",
            ]
      );
      if (parts.length === 2) return fixedPages.has(parts[1]);
      if (parts.length === 3 && parts[1] === (isEnglish ? "product" : "produk")) return true;
      if (parts.length === 3 && parts[1] === (isEnglish ? "catalog" : "katalog")) {
        const categories = new Set(
          isEnglish
            ? ["face-wash", "body-wash", "sunscreen", "serum", "bundles"]
            : ["face-wash", "body-wash", "sunscreen", "serum", "bundle"]
        );
        return categories.has(parts[2]);
      }
      if (parts.length === 3 && parts[1] === (isEnglish ? "articles" : "artikel")) return true;
      if (
        parts.length === 4 &&
        parts[1] === (isEnglish ? "articles" : "artikel") &&
        parts[2] === (isEnglish ? "category" : "kategori")
      ) {
        const categories = new Set(
          isEnglish
            ? ["skincare-guides", "active-ingredients", "daily-care", "product-news"]
            : ["panduan-skincare", "bahan-aktif", "perawatan-harian", "berita-produk"]
        );
        return categories.has(parts[3]);
      }
      return false;
    };

    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) return next();
      if (!req.accepts("html")) return next();
      const privatePage = /^\/(?:id\/akun|en\/account|(?:id|en)\/(?:checkout|admin))\/?$/.test(
        req.path
      );
      if (!privatePage && !knownFrontendPath(req.path)) {
        return res
          .status(404)
          .type("html")
          .send(
            '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>404 — Morgen Geschäft</title></head><body><main><h1>Halaman tidak ditemukan</h1><p><a href="/id">Kembali ke Morgen Geschäft</a></p></main></body></html>'
          );
      }
      // `no-cache` allows safe browser storage/revalidation and back-forward
      // cache restoration. `no-transform` also prevents Cloudflare from injecting
      // its RUM beacon into HTML when privacy extensions would block it.
      res.setHeader("Cache-Control", "private, no-cache, must-revalidate, no-transform");
      if (privatePage) res.setHeader("X-Robots-Tag", "noindex, nofollow");
      return res.status(200).type("html").send(localizedFrontendHtml(req.path));
    });
  }
}
