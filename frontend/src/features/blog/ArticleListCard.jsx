import { ArrowUpRight } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { formatLocalizedDate, localizedBlogCategoryLabel } from "../../i18n/locale.js";
import { getBlogCategoryMeta, getBlogCategoryValue, getArticleCover } from "../../utils/blog.jsx";
import "./ArticleList.css";

export function ArticleListCard({ post, onClick }) {
  const { locale, t } = useLocale();
  const category = getBlogCategoryValue(post);
  const cover = getArticleCover(post);

  return (
    <button
      type="button"
      className="article-list-card"
      onClick={onClick}
      aria-label={`${t("Baca Artikel", "Read Article")}: ${post.title}`}
    >
      <div className="article-list-cover">
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          width="640"
          height="400"
          sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 33vw"
        />
        <span className="article-list-category">
          {localizedBlogCategoryLabel(category, locale) || getBlogCategoryMeta(post).label}
        </span>
        {post.readTime && <span className="article-list-time">{post.readTime}</span>}
      </div>
      <div className="article-list-body">
        <h3>{post.title}</h3>
        <div className="article-list-bottom">
          <span>{formatLocalizedDate(post.date, locale)}</span>
          <span className="article-list-read">
            {t("Baca Artikel", "Read Article")}
            <ArrowUpRight size={17} aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );
}
