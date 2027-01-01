import { getArticleCover } from "../../utils/blog.jsx";
import { formatLocalizedDate } from "../../i18n/locale.js";

export function RelatedBlogPosts({ relatedPosts, openRelatedBlogPost, locale }) {
  return (
    <section style={{ marginTop: "48px", paddingTop: "34px", borderTop: "1px solid #E3DCC9" }}>
      <div
        style={{
          display: "flex",
          alignItems: "end",
          justifyContent: "space-between",
          gap: "18px",
          marginBottom: "18px",
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "10px",
              color: "#F59A1A",
              letterSpacing: ".12em",
              marginBottom: "7px",
            }}
          >
            BACA JUGA
          </p>
          <h2
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "22px",
              color: "#162B45",
              lineHeight: 1.2,
            }}
          >
            Artikel lainnya
          </h2>
        </div>
      </div>

      <div
        className="blog-related-grid"
        style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}
      >
        {relatedPosts.map((item) => {
          return (
            <button
              key={item.id}
              onClick={() => openRelatedBlogPost(item)}
              className="blog-related-card"
              style={{
                background: "#fff",
                border: "1px solid #E3DCC9",
                borderRadius: "14px",
                padding: 0,
                margin: 0,
                textAlign: "left",
                cursor: "pointer",
                overflow: "hidden",
                transition: "transform .22s ease, box-shadow .22s ease, border-color .22s ease",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                justifyContent: "flex-start",
                appearance: "none",
                WebkitAppearance: "none",
                fontSize: 0,
                lineHeight: 0,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "110px",
                  flex: "0 0 110px",
                  overflow: "hidden",
                  background: "#F6F1E7",
                  display: "block",
                  margin: 0,
                  padding: 0,
                  lineHeight: 0,
                }}
              >
                <img
                  src={getArticleCover(item)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    margin: 0,
                    padding: 0,
                  }}
                />
              </div>
              <div
                style={{
                  width: "100%",
                  padding: "16px",
                  margin: 0,
                  display: "block",
                  lineHeight: 1.4,
                  fontSize: "initial",
                }}
              >
                <p
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "10px",
                    color: "#A39E8E",
                    marginBottom: "8px",
                  }}
                >
                  {formatLocalizedDate(item.date, locale)} · {item.readTime}
                </p>
                <h3
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: "16px",
                    color: "#162B45",
                    lineHeight: 1.3,
                    marginBottom: "8px",
                  }}
                >
                  {item.title}
                </h3>
                <span
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "12px",
                    color: "#4C6354",
                    fontWeight: 600,
                  }}
                >
                  Baca selengkapnya →
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
