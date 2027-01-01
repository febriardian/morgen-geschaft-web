import { AdminProductList } from "./AdminProductList.jsx";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { AdminQRDialog } from "./AdminQRDialog.jsx";
import { auth } from "../../services/firebaseAuth.js";
import { formatIDR, toSlug } from "../../utils/general.js";
import { AdminProductEditor } from "./AdminProductEditor.jsx";
import { AdminCouponEditor } from "./AdminCouponEditor.jsx";
import { AdminDashboardTab } from "./AdminDashboardTab.jsx";
import { AdminOrdersTab } from "./AdminOrdersTab.jsx";
import { AdminReviewsTab } from "./AdminReviewsTab.jsx";
import { AdminPushTab } from "./AdminPushTab.jsx";
import { AdminStockNotifyTab } from "./AdminStockNotifyTab.jsx";
import { AdminShippingTab } from "./AdminShippingTab.jsx";
import { AdminBlogTab } from "./AdminBlogTab.jsx";
import { AdminReturnsTab } from "./AdminReturnsTab.jsx";
import { AdminFlashSalesTab } from "./AdminFlashSalesTab.jsx";
import { AdminAccessTab } from "./AdminAccessTab.jsx";

export function AdminPanelView({
  tabs,
  adminTab,
  navigateAdmin,
  activeLabel,
  setShowSiteQR,
  setEditing,
  blank,
  setEditingCoupon,
  blankCoupon,
  adminCoupons,
  activeAdminProducts,
  adminOrderPreset,
  deleteCoupon,
  productView,
  setProductView,
  archivedAdminProducts,
  productSearch,
  setProductSearch,
  productCategoryFilter,
  setProductCategoryFilter,
  productStockFilter,
  setProductStockFilter,
  productSort,
  setProductSort,
  pagedAdminProducts,
  canReorderProducts,
  reorderProduct,
  restoreProduct,
  permanentlyDeleteProduct,
  setQrProduct,
  archiveProduct,
  productPage,
  totalProductPages,
  setProductPage,
  filteredAdminProducts,
  downloadBackup,
  resetConfirm,
  setResetConfirm,
  resetting,
  resetData,
  qrProduct,
  siteUrl,
  route,
  showSiteQR,
  editing,
  saving,
  save,
  editingCoupon,
  savingCoupon,
  saveCoupon,
}) {
  return (
    <div className="admin-panel-root">
      <div className="admin-panel-shell">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-brand">
            <img src="/photos/logo-512.webp" alt="Morgen Geschäft" />
            <span>
              <b>Panel Admin</b>
              <small>{auth.currentUser?.email || "Admin"}</small>
            </span>
          </div>
          <nav>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={adminTab === tab.key ? "active" : ""}
                onClick={() => navigateAdmin(tab.key)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="admin-workspace">
          <header className="admin-workspace-head">
            <div>
              <h1>{activeLabel}</h1>
            </div>
            <div className="admin-header-actions">
              {adminTab === "produk" && (
                <>
                  <button className="secondary" onClick={() => setShowSiteQR(true)}>
                    QR Website
                  </button>
                  <button className="primary" onClick={() => setEditing(blank)}>
                    <Plus size={14} /> Produk
                  </button>
                </>
              )}
              {adminTab === "promo" && (
                <button className="primary" onClick={() => setEditingCoupon(blankCoupon)}>
                  <Plus size={14} /> Kupon
                </button>
              )}
            </div>
          </header>

          <section
            className={`admin-content-card ${adminTab === "promo" && adminCoupons.length === 0 ? "admin-promo-content-empty" : ""}`}
          >
            {adminTab === "dashboard" && (
              <AdminDashboardTab products={activeAdminProducts} onNavigate={navigateAdmin} />
            )}
            {adminTab === "pesanan" && <AdminOrdersTab preset={adminOrderPreset} />}
            {adminTab === "retur" && <AdminReturnsTab />}
            {adminTab === "pengiriman" && <AdminShippingTab />}
            {adminTab === "flash-sale" && <AdminFlashSalesTab products={activeAdminProducts} />}
            {adminTab === "blog" && <AdminBlogTab />}
            {adminTab === "ulasan" && <AdminReviewsTab />}
            {adminTab === "notifikasi" && <AdminPushTab />}
            {adminTab === "stok-notify" && <AdminStockNotifyTab />}
            {adminTab === "akses" && <AdminAccessTab />}

            {adminTab === "promo" &&
              (adminCoupons.length === 0 ? (
                <div className="admin-promo-empty" role="status">
                  <Tag size={27} strokeWidth={1.4} aria-hidden="true" />
                  <p>Belum ada kupon</p>
                  <button
                    type="button"
                    className="admin-form-secondary"
                    onClick={() => setEditingCoupon(blankCoupon)}
                  >
                    <Plus size={15} aria-hidden="true" />
                    Tambah kupon
                  </button>
                </div>
              ) : (
                <div className="admin-list-card">
                  {adminCoupons.map((coupon) => (
                    <div key={coupon.code} className="admin-generic-row">
                      <span>
                        <b>{coupon.code}</b>
                        <small>
                          {coupon.label} · {coupon.desc} ·{" "}
                          {coupon.type === "percent" ? `${coupon.value}%` : formatIDR(coupon.value)}
                        </small>
                        <small>
                          {coupon.active === false ? "Nonaktif" : "Aktif"} ·{" "}
                          {coupon.isPublic !== false ? "Tampil di promo publik" : "Kode privat"}
                        </small>
                      </span>
                      <span className="admin-row-buttons">
                        <button onClick={() => setEditingCoupon(coupon)}>
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => deleteCoupon(coupon.code)}>
                          <Trash2 size={14} color="#C97B5E" />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              ))}

            {adminTab === "produk" && (
              <AdminProductList
                productView={productView}
                setProductView={setProductView}
                activeAdminProducts={activeAdminProducts}
                archivedAdminProducts={archivedAdminProducts}
                productSearch={productSearch}
                setProductSearch={setProductSearch}
                productCategoryFilter={productCategoryFilter}
                setProductCategoryFilter={setProductCategoryFilter}
                productStockFilter={productStockFilter}
                setProductStockFilter={setProductStockFilter}
                productSort={productSort}
                setProductSort={setProductSort}
                pagedAdminProducts={pagedAdminProducts}
                canReorderProducts={canReorderProducts}
                reorderProduct={reorderProduct}
                restoreProduct={restoreProduct}
                permanentlyDeleteProduct={permanentlyDeleteProduct}
                setQrProduct={setQrProduct}
                setEditing={setEditing}
                archiveProduct={archiveProduct}
                productPage={productPage}
                totalProductPages={totalProductPages}
                setProductPage={setProductPage}
                filteredAdminProducts={filteredAdminProducts}
              />
            )}

            {adminTab === "pengaturan" && (
              <div className="admin-settings-grid">
                <article>
                  <h3>Backup data</h3>
                  <button className="secondary" onClick={downloadBackup}>
                    Unduh produk dan kupon (JSON)
                  </button>
                </article>
                <article className="danger-zone">
                  <h3>Reset produk</h3>
                  <p>Produk bawaan dipulihkan, produk tambahan diarsipkan.</p>
                  <label>
                    Ketik <b>RESET</b> untuk mengaktifkan tombol.
                  </label>
                  <input
                    value={resetConfirm}
                    onChange={(event) => setResetConfirm(event.target.value)}
                    placeholder="RESET"
                  />
                  <button
                    className="danger"
                    disabled={resetConfirm !== "RESET" || resetting}
                    onClick={resetData}
                  >
                    {resetting ? "Memproses..." : "Reset produk"}
                  </button>
                </article>
              </div>
            )}
          </section>
        </main>
      </div>

      {qrProduct && (
        <AdminQRDialog
          title={qrProduct.name}
          url={`${siteUrl}${route("product", { id: `${toSlug(qrProduct.name)}-${qrProduct.id}` })}`}
          filename={`QR-${qrProduct.name.replace(/[^a-zA-Z0-9]/g, "-")}.png`}
          onClose={() => setQrProduct(null)}
        />
      )}
      {showSiteQR && (
        <AdminQRDialog
          title="QR Website"
          url={siteUrl}
          filename="QR-Morgen-Geschaft-Website.png"
          onClose={() => setShowSiteQR(false)}
        />
      )}

      {editing && (
        <AdminProductEditor
          product={editing}
          onChange={setEditing}
          saving={saving}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {editingCoupon && (
        <AdminCouponEditor
          coupon={editingCoupon}
          onChange={setEditingCoupon}
          saving={savingCoupon}
          onSave={saveCoupon}
          onClose={() => setEditingCoupon(null)}
        />
      )}
    </div>
  );
}
