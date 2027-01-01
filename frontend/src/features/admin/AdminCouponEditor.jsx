import { useState } from "react";
import { AdminField, AdminFormDialog } from "./AdminFormDialog.jsx";

export function AdminCouponEditor({ coupon, onChange, saving, onSave, onClose }) {
  const [isNew] = useState(!coupon.code);
  const update = (key, value) => onChange({ ...coupon, [key]: value });
  return (
    <AdminFormDialog title={isNew ? "Kupon baru" : "Edit kupon"} titleId="admin-coupon-editor-title" className="admin-coupon-form" saving={saving} onSubmit={() => onSave(coupon)} onClose={onClose}>
      <div className="admin-form-grid">
        <AdminField label="Kode kupon">
          <input required value={coupon.code} onChange={(event) => update("code", event.target.value.toUpperCase())} placeholder="HEMAT20" autoCapitalize="characters" className="admin-code-input" />
        </AdminField>
        <AdminField label="Label">
          <input value={coupon.label} onChange={(event) => update("label", event.target.value)} placeholder="Diskon 20%" />
        </AdminField>
        <AdminField label="Deskripsi" className="admin-form-wide">
          <input value={coupon.desc} onChange={(event) => update("desc", event.target.value)} placeholder="Promo akhir pekan" />
        </AdminField>
      </div>
      <section className="admin-form-section">
        <h4>Potongan</h4>
        <div className="admin-form-grid">
          <AdminField label="Jenis diskon">
            <select value={coupon.type} onChange={(event) => update("type", event.target.value)}>
              <option value="percent">Persen (%)</option>
              <option value="fixed">Nominal (Rp)</option>
            </select>
          </AdminField>
          <AdminField label={coupon.type === "percent" ? "Nilai (%)" : "Nilai (Rp)"}>
            <input type="number" value={coupon.value} onChange={(event) => update("value", Number(event.target.value))} />
          </AdminField>
          <AdminField label="Minimum belanja (Rp)">
            <input type="number" value={coupon.minOrder} onChange={(event) => update("minOrder", Number(event.target.value))} />
          </AdminField>
          <AdminField label="Berlaku hingga" hint="Opsional">
            <input type="date" value={coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : ""} onChange={(event) => update("expiresAt", event.target.value ? new Date(event.target.value).toISOString() : null)} />
          </AdminField>
        </div>
      </section>
      <div className="admin-form-options">
        <label><input type="checkbox" checked={coupon.singleUse === true} onChange={(event) => update("singleUse", event.target.checked)} /><span>1× per pelanggan</span></label>
        <label><input type="checkbox" checked={coupon.active !== false} onChange={(event) => update("active", event.target.checked)} /><span>Kupon aktif</span></label>
        <label><input type="checkbox" checked={coupon.isPublic !== false} onChange={(event) => update("isPublic", event.target.checked)} /><span>Tampil di promo</span></label>
      </div>
    </AdminFormDialog>
  );
}
