import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { CATEGORIES } from "../../config/constants.js";
import { adminDateLabel, formatIDR, resolveProductImage } from "../../utils/general.js";
import { AdminPagination } from "./adminShared.jsx";

export function AdminProductList({
  productView,
  setProductView,
  activeAdminProducts,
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
  setEditing,
  archiveProduct,
  productPage,
  totalProductPages,
  setProductPage,
  filteredAdminProducts,
}) {
  return (
    <div>
      <div className="admin-product-view-tabs">
        <button
          className={productView === "active" ? "active" : ""}
          onClick={() => setProductView("active")}
        >
          Produk Aktif ({activeAdminProducts.length})
        </button>
        <button
          className={productView === "archived" ? "active" : ""}
          onClick={() => setProductView("archived")}
        >
          Diarsipkan ({archivedAdminProducts.length})
        </button>
      </div>

      <div className="admin-data-toolbar">
        <input
          value={productSearch}
          onChange={(event) => setProductSearch(event.target.value)}
          placeholder="Cari nama, ID, atau label produk..."
        />
        <select
          value={productCategoryFilter}
          onChange={(event) => setProductCategoryFilter(event.target.value)}
        >
          <option value="all">Semua kategori</option>
          {CATEGORIES.filter((category) => category.id !== "semua").map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
        {productView === "active" && (
          <select
            value={productStockFilter}
            onChange={(event) => setProductStockFilter(event.target.value)}
          >
            <option value="all">Semua stok</option>
            <option value="out">Stok habis</option>
            <option value="low">Stok menipis (1–3)</option>
            <option value="safe">Stok aman (&gt;3)</option>
          </select>
        )}
        <select value={productSort} onChange={(event) => setProductSort(event.target.value)}>
          <option value="default">Urutan katalog</option>
          <option value="name">Nama A–Z</option>
          <option value="price-low">Harga termurah</option>
          <option value="price-high">Harga termahal</option>
          <option value="stock-low">Stok paling sedikit</option>
          <option value="stock-high">Stok paling banyak</option>
        </select>
      </div>

      <div className="admin-list-card">
        {pagedAdminProducts.length === 0 && (
          <p className="admin-muted" style={{ padding: "18px" }}>
            {productView === "archived"
              ? "Belum ada produk diarsipkan."
              : "Tidak ada produk yang sesuai filter."}
          </p>
        )}
        {pagedAdminProducts.map((product) => {
          const orderedIndex = activeAdminProducts.findIndex((item) => item.id === product.id);
          return (
            <div
              key={product.id}
              className={`admin-generic-row admin-product-row ${product.isArchived ? "archived" : ""}`}
            >
              <span className="admin-product-main">
                {canReorderProducts ? (
                  <span className="admin-reorder-buttons">
                    <button
                      onClick={() => reorderProduct(product, -1)}
                      disabled={orderedIndex <= 0}
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => reorderProduct(product, 1)}
                      disabled={orderedIndex < 0 || orderedIndex === activeAdminProducts.length - 1}
                    >
                      ▼
                    </button>
                  </span>
                ) : (
                  <span className="admin-reorder-placeholder" />
                )}
                {product.image && (
                  <img src={resolveProductImage(product)} alt={product.name} loading="lazy" />
                )}
                <span>
                  <b>{product.name}</b>
                  <small>
                    {formatIDR(Number(product.price || 0))} · stok {product.stock || 0} ·{" "}
                    {CATEGORIES.find((category) => category.id === product.category)?.label || "-"}
                  </small>
                  {product.isArchived && (
                    <small className="admin-archive-meta">
                      Diarsipkan {adminDateLabel(product.archivedAt)} ·{" "}
                      {product.archivedBy || "admin"}
                    </small>
                  )}
                </span>
              </span>
              <span className="admin-row-buttons">
                {product.isArchived ? (
                  <>
                    <button onClick={() => restoreProduct(product)} title="Pulihkan produk">
                      Pulihkan
                    </button>
                    <button
                      className="danger"
                      onClick={() => permanentlyDeleteProduct(product)}
                      title="Hapus permanen"
                    >
                      <Trash2 size={14} color="#C97B5E" />
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setQrProduct(product)} title="QR produk">
                      <ExternalLink size={14} />
                    </button>
                    <button onClick={() => setEditing(product)} title="Edit produk">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => archiveProduct(product.id)} title="Arsipkan produk">
                      <Trash2 size={14} color="#C97B5E" />
                    </button>
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <AdminPagination
        page={productPage}
        totalPages={totalProductPages}
        onChange={setProductPage}
        totalItems={filteredAdminProducts.length}
        label="produk"
      />
    </div>
  );
}
