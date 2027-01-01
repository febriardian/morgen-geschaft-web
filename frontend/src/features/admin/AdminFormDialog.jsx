import { X } from "lucide-react";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";
import "./AdminForms.css";

export function AdminFormDialog({ title, titleId, className = "", saving, onClose, onSubmit, actions, children }) {
  const dialogRef = useModalAccessibility({ open: true, onClose, canClose: !saving });

  return (
    <div className="admin-form-backdrop">
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={saving}
        tabIndex={-1}
        className={`admin-form-dialog ${className}`}
        onSubmit={(event) => { event.preventDefault(); if (!saving) onSubmit?.(event); }}
      >
        <header className="admin-form-head">
          <h3 id={titleId}>{title}</h3>
          <button type="button" className="admin-form-close" aria-label="Tutup" onClick={onClose} disabled={saving}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="admin-form-body">
          <fieldset disabled={saving} className="admin-form-fields">{children}</fieldset>
        </div>
        <footer className="admin-form-actions">
          {actions ?? <>
            <button type="button" className="admin-form-secondary" onClick={onClose} disabled={saving}>Batal</button>
            <button type="submit" className="admin-form-primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
          </>}
        </footer>
      </form>
    </div>
  );
}

export function AdminField({ label, hint, children, className = "" }) {
  return (
    <label className={`admin-form-field ${className}`}>
      <span className="admin-form-label">{label}{hint && <small>{hint}</small>}</span>
      {children}
    </label>
  );
}
