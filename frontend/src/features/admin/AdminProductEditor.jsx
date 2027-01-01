import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES } from "../../config/constants.js";
import { resolveProductImage } from "../../utils/general.js";
import { AdminImageUpload } from "./adminShared.jsx";
import { AdminField, AdminFormDialog } from "./AdminFormDialog.jsx";

export function AdminProductEditor({ product, onChange, saving, onSave, onClose }) {
  const [ingredientText, setIngredientText] = useState({ ingredients: (product.ingredients || []).join(", "), ingredientsEn: (product.ingredientsEn || []).join(", ") });
  const update = (key, value) => onChange({ ...product, [key]: value });
  const textField = (key, label, placeholder = "", type = "text") => (
    <AdminField label={label}>
      <input type={type} required={key === "name"} value={product[key] ?? ""} placeholder={placeholder} onChange={(event) => update(key, type === "number" ? Number(event.target.value) : event.target.value)} />
    </AdminField>
  );
  const ingredientsField = (key, label) => (
    <AdminField label={label} hint="Pisahkan dengan koma">
      <input value={ingredientText[key]} onChange={(event) => {
        setIngredientText((current) => ({ ...current, [key]: event.target.value }));
        update(key, event.target.value.split(",").map((item) => item.trim()).filter(Boolean));
      }} placeholder="Niacinamide, Glycerin" />
    </AdminField>
  );

  return (
    <AdminFormDialog title={product.id ? "Edit produk" : "Produk baru"} titleId="admin-product-editor-title" className="admin-product-form" saving={saving} onSubmit={() => onSave(product)} onClose={onClose}>
      <section className="admin-form-section">
        <div className="admin-form-grid">
          {textField("name", "Nama produk")}
          {textField("tag", "Label", "NIACINAMIDE · OILY")}
          <AdminField label="Deskripsi singkat" className="admin-form-wide">
            <textarea rows={2} value={product.blurb || ""} onChange={(event) => update("blurb", event.target.value)} />
          </AdminField>
          <AdminField label="Kategori">
            <select value={product.category || "facewash"} onChange={(event) => update("category", event.target.value)}>
              {CATEGORIES.filter((category) => category.id !== "semua").map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
            </select>
          </AdminField>
          {textField("stock", "Stok", "0", "number")}
          {textField("price", "Harga (Rp)", "0", "number")}
          {textField("originalPrice", "Harga asli / bundle (Rp)", "Opsional", "number")}
        </div>
      </section>
      <section className="admin-form-section">
        <h4>Foto</h4>
        <div className="admin-product-photo-row">
          <AdminField label="Foto utama">
            <input value={product.image || ""} onChange={(event) => update("image", event.target.value)} placeholder="URL atau /photos/nama.webp" />
          </AdminField>
          <AdminImageUpload onUploaded={(url) => onChange((current) => ({ ...current, image: url, images: current.images?.length ? [url, ...current.images.slice(1)] : [url] }))} />
        </div>
        {product.image && <div className="admin-product-photo-preview"><img src={resolveProductImage(product)} alt="Foto utama" onError={(event) => { event.target.style.display = "none"; }} /></div>}
        <div className="admin-product-gallery">
          {(product.images || []).map((image, index) => (
            <div className="admin-product-gallery-row" key={index}>
              <img src={resolveProductImage(image)} alt="" onError={(event) => { event.target.style.display = "none"; }} />
              <input aria-label={`URL foto ${index + 1}`} value={image} onChange={(event) => update("images", product.images.map((value, position) => position === index ? event.target.value : value))} />
              <button type="button" className="admin-form-close" aria-label={`Hapus foto ${index + 1}`} onClick={() => update("images", product.images.filter((_, position) => position !== index))}><X size={16} aria-hidden="true" /></button>
            </div>
          ))}
          <AdminImageUpload label="Tambah foto" onUploaded={(url) => onChange((current) => ({ ...current, images: [...(current.images || []), url] }))} />
        </div>
      </section>
      <section className="admin-form-section">
        <h4>Informasi produk</h4>
        {ingredientsField("ingredients", "Bahan aktif")}
        <div className="admin-form-grid">
          {textField("bpomNumber", "Nomor BPOM")}
          {textField("netContent", "Isi bersih", "100 ml")}
          {textField("batchInfo", "Batch")}
          {textField("expiryInfo", "Kedaluwarsa")}
          <AdminField label="Pemakaian & penyimpanan" className="admin-form-wide">
            <textarea rows={2} value={product.warnings || ""} onChange={(event) => update("warnings", event.target.value)} />
          </AdminField>
        </div>
      </section>
      <details className="admin-form-details">
        <summary>English <span>Opsional</span></summary>
        <div className="admin-form-grid">
          {textField("nameEn", "Product name")}
          {textField("tagEn", "Label")}
          <AdminField label="Short description" className="admin-form-wide">
            <textarea rows={2} value={product.blurbEn || ""} onChange={(event) => update("blurbEn", event.target.value)} />
          </AdminField>
          <div className="admin-form-wide">{ingredientsField("ingredientsEn", "Ingredients")}</div>
          <AdminField label="Usage & storage" className="admin-form-wide">
            <textarea rows={2} value={product.warningsEn || ""} onChange={(event) => update("warningsEn", event.target.value)} />
          </AdminField>
        </div>
      </details>
    </AdminFormDialog>
  );
}
