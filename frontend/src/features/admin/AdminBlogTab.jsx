import { useState, useMemo, useEffect } from "react";
import { Plus, Pencil, Trash2, ExternalLink, FileText } from "lucide-react";
import { collection, deleteDoc, doc, orderBy, query, setDoc, onSnapshot } from "firebase/firestore";
import { BLOG_CATEGORY_OPTIONS } from "../../config/constants.js";
import { addNotification, db } from "../../services/firebase.js";
import { assertAdminAccess } from "../../services/firebaseAuth.js";
import { blogAdminStatus, getBlogCategoryMeta, getBlogCategoryValue, isBlogPublic } from "../../utils/blog.jsx";
import { adminDate, adminDateLabel, toSlug } from "../../utils/general.js";
import { AdminPagination } from "./adminShared.jsx";


import { AdminArticleEditor, AdminArticlePreview } from "./AdminArticleEditor.jsx";

export function AdminBlogTab() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [previewPost, setPreviewPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const BLOG_ADMIN_PAGE_SIZE = 8;
  const blank = {
    id: "", title: "", excerpt: "", content: "",
    titleEn: "", excerptEn: "", contentEn: "", readTimeEn: "3 min read",
    date: new Date().toISOString().slice(0, 10), readTime: "3 menit",
    category: "panduan-skincare", tags: [], coverImage: "",
    status: "draft", publishedAt: "",
  };

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, "blogs"), orderBy("date", "desc")),
      (snap) => { setPosts(snap.docs.map((d) => ({ ...d.data(), id: d.id }))); setLoading(false); },
      () => setLoading(false)
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => posts.filter((post) => {
    const haystack = `${post.title || ""} ${post.excerpt || ""} ${(post.tags || []).toString()}`.toLowerCase();
    const matchesSearch = !searchQuery.trim() || haystack.includes(searchQuery.trim().toLowerCase());
    const matchesCategory = categoryFilter === "all" || getBlogCategoryValue(post) === categoryFilter;
    const state = blogAdminStatus(post);
    const matchesStatus = statusFilter === "all" || state === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  }), [posts, searchQuery, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / BLOG_ADMIN_PAGE_SIZE));
  const pagedPosts = filtered.slice((page - 1) * BLOG_ADMIN_PAGE_SIZE, page * BLOG_ADMIN_PAGE_SIZE);
  useEffect(() => { setPage(1); }, [searchQuery, categoryFilter, statusFilter]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  const save = async (post, forcedStatus = null) => {
    if (!post.title?.trim()) return alert("Judul artikel wajib diisi.");
    setSaving(true);
    try {
      const firebaseUser = await assertAdminAccess();
      const existing = posts.find((item) => item.id === post.id);
      const id = post.id || `blog-${Date.now()}`;
      const status = forcedStatus || post.status || (existing ? (existing.status || "published") : "draft");
      const now = new Date().toISOString();
      let publishedAt = null;
      if (status === "published") {
        const parsed = adminDate(post.publishedAt);
        publishedAt = parsed ? parsed.toISOString() : (existing?.publishedAt || now);
      }
      const payload = {
        ...post,
        id,
        title: post.title.trim(),
        excerpt: String(post.excerpt || "").trim(),
        content: String(post.content || "").trim(),
        titleEn: String(post.titleEn || "").trim(),
        excerptEn: String(post.excerptEn || "").trim(),
        contentEn: String(post.contentEn || "").trim(),
        readTimeEn: String(post.readTimeEn || "").trim(),
        category: getBlogCategoryValue(post),
        tags: typeof post.tags === "string" ? post.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : (post.tags || []),
        coverImage: String(post.coverImage || "").trim(),
        status,
        publishedAt,
        date: post.date || (publishedAt ? publishedAt.slice(0, 10) : now.slice(0, 10)),
        createdAt: existing?.createdAt || post.createdAt || now,
        updatedAt: now,
        updatedBy: firebaseUser.email || "admin",
      };
      await setDoc(doc(db, "blogs", id), payload, { merge: true });
      window.dispatchEvent(
        new CustomEvent("mg:public-content-updated", { detail: { type: "blogs" } })
      );

      const publishDate = adminDate(publishedAt);
      const becamePublic = status === "published" && (!publishDate || publishDate.getTime() <= Date.now()) && (!existing || !isBlogPublic(existing));
      if (becamePublic) {
        addNotification(
          "Artikel baru: " + payload.title,
          payload.excerpt || "Baca artikel terbaru dari Morgen Geschäft.",
          `/id/artikel/${toSlug(payload.title)}-${id}`,
          "artikel",
          {
            titleEn: `New article: ${payload.titleEn || payload.title}`,
            bodyEn: payload.excerptEn || "Read the latest article from Morgen Geschäft.",
            urlEn: `/en/articles/${toSlug(payload.titleEn || payload.title)}-${id}`,
          }
        );
      }
      setEditing(null);
    } catch (err) {
      alert(err.message || "Gagal menyimpan artikel.");
    } finally {
      setSaving(false);
    }
  };

  const setPostStatus = async (post, status) => {
    const message = status === "draft" ? `Sembunyikan artikel "${post.title}" menjadi draft?` : `Terbitkan artikel "${post.title}" sekarang?`;
    if (!window.confirm(message)) return;
    await save({ ...post, publishedAt: status === "published" ? new Date().toISOString() : null }, status);
  };

  const hapus = async (id) => {
    const post = posts.find((item) => item.id === id);
    const confirmation = window.prompt(`Hapus artikel "${post?.title || id}"? Ketik HAPUS untuk melanjutkan.`);
    if (confirmation !== "HAPUS") return;
    await assertAdminAccess();
    await deleteDoc(doc(db, "blogs", id));
    window.dispatchEvent(
      new CustomEvent("mg:public-content-updated", { detail: { type: "blogs" } })
    );
  };

  if (loading) return <p className="admin-muted">Memuat blog...</p>;

  return (
    <div>
      <div className="admin-data-toolbar admin-article-toolbar">
        <input aria-label="Cari artikel" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Cari artikel..." />
        <select aria-label="Kategori artikel" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">Semua kategori</option>
          {BLOG_CATEGORY_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <select aria-label="Status artikel" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">Semua status</option>
          <option value="draft">Draft</option>
          <option value="published">Terbit</option>
          <option value="scheduled">Terjadwal</option>
        </select>
        <button onClick={() => setEditing({ ...blank })} className="admin-form-primary"><Plus size={14} aria-hidden="true" />Tambah artikel</button>
      </div>

      <div className="admin-list-card">
        {pagedPosts.length === 0 && <p className="admin-muted" style={{ padding: "18px" }}>Tidak ada artikel yang sesuai filter.</p>}
        {pagedPosts.map((post) => {
          const state = blogAdminStatus(post);
          return (
            <div key={post.id} className="admin-generic-row admin-blog-row">
              <span>
                <b>{post.title}</b>
                <small>{getBlogCategoryMeta(post).label} · {post.date || "-"} · {post.readTime || "3 menit"}</small>
                <small className={`admin-blog-status ${state}`}>
                  {state === "draft" ? "Draft" : state === "scheduled" ? `Terjadwal ${adminDateLabel(post.publishedAt)}` : `Terbit ${adminDateLabel(post.publishedAt || post.date, false)}`}
                </small>
              </span>
              <span className="admin-row-buttons admin-blog-actions">
                <button type="button" className="admin-blog-action preview-action" onClick={() => setPreviewPost(post)} title="Preview artikel">
                  <ExternalLink size={12} /><span>Preview</span>
                </button>
                <button type="button" className="admin-blog-action icon-only" onClick={() => setEditing({ ...post, status: post.status || "published" })} title="Edit artikel" aria-label="Edit artikel">
                  <Pencil size={13} />
                </button>
                {state === "draft" ? (
                  <button type="button" className="admin-blog-action status-action" onClick={() => setPostStatus(post, "published")} title="Terbitkan artikel">
                    <FileText size={12} /><span>Terbitkan</span>
                  </button>
                ) : (
                  <button type="button" className="admin-blog-action status-action" onClick={() => setPostStatus(post, "draft")} title="Sembunyikan menjadi draft">
                    <FileText size={12} /><span>Jadikan draft</span>
                  </button>
                )}
                <button type="button" className="admin-blog-action icon-only danger" onClick={() => hapus(post.id)} title="Hapus artikel" aria-label="Hapus artikel">
                  <Trash2 size={13} />
                </button>
              </span>
            </div>
          );
        })}
      </div>
      <AdminPagination page={page} totalPages={totalPages} onChange={setPage} totalItems={filtered.length} label="artikel" />

      {editing && <AdminArticleEditor post={editing} onChange={setEditing} saving={saving} onSave={save} onClose={() => setEditing(null)} />}
      {previewPost && <AdminArticlePreview post={previewPost} onClose={() => setPreviewPost(null)} />}
    </div>
  );
}
