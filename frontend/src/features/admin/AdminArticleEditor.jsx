import { useState } from "react";
import { BLOG_CATEGORY_OPTIONS } from "../../config/constants.js";
import { adminDate } from "../../utils/general.js";
import { getBlogCategoryMeta, getBlogCategoryValue, getBlogCover, renderBlogContent, toDateTimeLocal } from "../../utils/blog.jsx";
import { AdminImageUpload } from "./adminShared.jsx";
import { AdminField, AdminFormDialog } from "./AdminFormDialog.jsx";

function ArticleContent({ post }) {
  return (
    <article className="admin-article-preview">
      <p className="admin-article-meta">{getBlogCategoryMeta(post).cardLabel} · {post.date || "Tanpa tanggal"} · {post.readTime || "3 menit"}</p>
      <h1>{post.title || "Judul artikel"}</h1>
      {getBlogCover(post) && <img src={getBlogCover(post)} alt={post.title || "Cover artikel"} />}
      {post.excerpt && <p className="admin-article-excerpt">{post.excerpt}</p>}
      <div className="admin-blog-preview-content">{renderBlogContent(post.content || "Isi artikel belum ditulis.")}</div>
    </article>
  );
}

export function AdminArticlePreview({ post, onClose }) {
  return (
    <AdminFormDialog title="Pratinjau artikel" titleId="admin-article-preview-title" className="admin-article-form" onClose={onClose} actions={<button type="button" className="admin-form-secondary" onClick={onClose}>Tutup</button>}>
      <ArticleContent post={post} />
    </AdminFormDialog>
  );
}

export function AdminArticleEditor({ post, onChange, onSave, onClose, saving }) {
  const [preview, setPreview] = useState(false);
  const update = (key, value) => onChange({ ...post, [key]: value });
  const input = (key, label, type = "text", placeholder = "") => (
    <AdminField label={label}>
      <input type={type} value={post[key] || ""} onChange={(event) => update(key, event.target.value)} required={key === "title"} placeholder={placeholder} />
    </AdminField>
  );
  const scheduled = adminDate(post.publishedAt)?.getTime() > Date.now();

  return (
    <AdminFormDialog
      title={preview ? "Pratinjau artikel" : post.id ? "Edit artikel" : "Artikel baru"}
      titleId="admin-article-editor-title"
      className="admin-article-form"
      saving={saving}
      onClose={onClose}
      onSubmit={(event) => onSave(post, event.nativeEvent.submitter?.value || post.status || "draft")}
      actions={<>
        <button type="button" className="admin-form-secondary admin-article-preview-toggle" onClick={() => setPreview(!preview)} disabled={saving}>{preview ? "Kembali ke editor" : "Pratinjau"}</button>
        <button type="submit" value="draft" className="admin-form-secondary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan draft"}</button>
        <button type="submit" value="published" className="admin-form-primary" disabled={saving}>{saving ? "Menyimpan..." : scheduled ? "Jadwalkan" : "Terbitkan"}</button>
      </>}
    >
      {preview ? <ArticleContent post={post} /> : <>
        <section className="admin-form-section">
          {input("title", "Judul artikel")}
          <AdminField label="Ringkasan">
            <textarea rows={2} value={post.excerpt || ""} onChange={(event) => update("excerpt", event.target.value)} />
          </AdminField>
          <div className="admin-form-grid">
            <AdminField label="Kategori">
              <select value={getBlogCategoryValue(post)} onChange={(event) => update("category", event.target.value)}>
                {BLOG_CATEGORY_OPTIONS.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
              </select>
            </AdminField>
            <AdminField label="Status">
              <select value={post.status || "draft"} onChange={(event) => update("status", event.target.value)}>
                <option value="draft">Draft</option><option value="published">Terbit / terjadwal</option>
              </select>
            </AdminField>
          </div>
          <div className="admin-product-photo-row">
            <AdminField label="Cover" hint="Opsional">
              <input value={post.coverImage || ""} onChange={(event) => update("coverImage", event.target.value)} placeholder="URL atau /photos/nama.webp" />
            </AdminField>
            <AdminImageUpload label="Upload cover" onUploaded={(url) => onChange((current) => ({ ...current, coverImage: url }))} />
          </div>
          {post.coverImage && <img className="admin-article-cover" src={post.coverImage} alt="Cover artikel" />}
          <AdminField label="Isi artikel" hint="Markdown">
            <textarea rows={12} value={post.content || ""} onChange={(event) => update("content", event.target.value)} />
          </AdminField>
        </section>
        <details className="admin-form-details">
          <summary>English <span>Opsional</span></summary>
          <div className="admin-form-grid">
            <div className="admin-form-wide">{input("titleEn", "Title")}</div>
            <AdminField label="Summary" className="admin-form-wide">
              <textarea rows={2} value={post.excerptEn || ""} onChange={(event) => update("excerptEn", event.target.value)} />
            </AdminField>
            <AdminField label="Content" hint="Markdown" className="admin-form-wide">
              <textarea rows={10} value={post.contentEn || ""} onChange={(event) => update("contentEn", event.target.value)} />
            </AdminField>
            {input("readTimeEn", "Read time", "text", "3 min read")}
          </div>
        </details>
        <section className="admin-form-section">
          <h4>Penerbitan</h4>
          <div className="admin-form-grid">
            {input("date", "Tanggal artikel", "date")}
            {input("readTime", "Waktu baca", "text", "3 menit")}
            <AdminField label="Waktu terbit" hint="Opsional">
              <input type="datetime-local" value={toDateTimeLocal(post.publishedAt)} onChange={(event) => update("publishedAt", event.target.value)} />
            </AdminField>
            <AdminField label="Tag" hint="Pisahkan dengan koma">
              <input value={Array.isArray(post.tags) ? post.tags.join(", ") : post.tags || ""} onChange={(event) => update("tags", event.target.value)} placeholder="skincare, pemula" />
            </AdminField>
          </div>
        </section>
      </>}
    </AdminFormDialog>
  );
}
