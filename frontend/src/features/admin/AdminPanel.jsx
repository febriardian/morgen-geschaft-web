import { useAdminProductActions } from "./useAdminProductActions.js";
import { useAdminCoupons } from "./useAdminCoupons.js";
import { AdminPanelView } from "./AdminPanelView.jsx";

import { useState, useMemo, useEffect } from "react";
import {
  ShoppingBag,
  Lock,
  ExternalLink,
  Star,
  Bell,
  Tag,
  Megaphone,
  Package,
  FileText,
  RotateCcw,
  Zap,
  UsersRound,
} from "lucide-react";
import { collection, doc, setDoc, onSnapshot } from "firebase/firestore";

import { PRODUCTS_SEED } from "../../config/seedData.js";

import { useLocale } from "../../i18n/LocaleContext.jsx";
import { db } from "../../services/firebase.js";
import { assertAdminAccess } from "../../services/firebaseAuth.js";

export function AdminPanel({ products, coupons: initialCoupons = [] }) {
  const { route } = useLocale();
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [adminTab, setAdminTab] = useState("dashboard");
  const [adminOrderPreset, setAdminOrderPreset] = useState(null);
  const [qrProduct, setQrProduct] = useState(null);
  const [showSiteQR, setShowSiteQR] = useState(false);
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetting, setResetting] = useState(false);
  const [adminProducts, setAdminProducts] = useState(products);
  const [adminCoupons, setAdminCoupons] = useState(initialCoupons);
  const [productView, setProductView] = useState("active");
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productStockFilter, setProductStockFilter] = useState("all");
  const [productSort, setProductSort] = useState("default");
  const [productPage, setProductPage] = useState(1);
  const PRODUCT_ADMIN_PAGE_SIZE = 8;
  const siteUrl = window.location.origin;
  const blank = {
    id: "",
    name: "",
    tag: "",
    blurb: "",
    nameEn: "",
    tagEn: "",
    blurbEn: "",
    ingredientsEn: [],
    price: 0,
    stock: 0,
    image: "",
    images: [],
    ingredients: [],
    category: "facewash",
    bpomNumber: "",
    netContent: "",
    batchInfo: "",
    expiryInfo: "",
    warnings: "",
    warningsEn: "",
  };
  const notifyProductsUpdated = () => {
    window.dispatchEvent(
      new CustomEvent("mg:public-content-updated", { detail: { type: "products" } })
    );
  };

  useEffect(
    () => setAdminProducts((current) => (current.length > 0 ? current : products)),
    [products]
  );
  useEffect(
    () => setAdminCoupons((current) => (current.length > 0 ? current : initialCoupons)),
    [initialCoupons]
  );
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "coupons"),
      (snap) => {
        const rows = snap.docs.map((item) => {
          const data = item.data();
          return { ...data, code: item.id, isPublic: data.isPublic !== false };
        });
        rows.sort((a, b) => String(a.code || "").localeCompare(String(b.code || "")));
        setAdminCoupons(rows);
      },
      () => setAdminCoupons(initialCoupons)
    );
    return () => unsub();
  }, [initialCoupons]);
  useEffect(() => {
    const seedOrder = PRODUCTS_SEED.map((product) => product.id);
    const unsub = onSnapshot(
      collection(db, "products"),
      (snap) => {
        const rows = snap.docs.map((item) => ({ ...item.data(), id: item.id }));
        rows.sort((a, b) => {
          const orderA = typeof a.order === "number" ? a.order : seedOrder.indexOf(a.id);
          const orderB = typeof b.order === "number" ? b.order : seedOrder.indexOf(b.id);
          if (orderA === -1 && orderB === -1)
            return String(a.name || "").localeCompare(String(b.name || ""));
          if (orderA === -1) return 1;
          if (orderB === -1) return -1;
          return orderA - orderB;
        });
        setAdminProducts(rows);
      },
      () => setAdminProducts(products)
    );
    return () => unsub();
  }, [products]);

  const activeAdminProducts = useMemo(
    () => adminProducts.filter((product) => product.isArchived !== true),
    [adminProducts]
  );
  const archivedAdminProducts = useMemo(
    () => adminProducts.filter((product) => product.isArchived === true),
    [adminProducts]
  );
  const filteredAdminProducts = useMemo(() => {
    const source = productView === "archived" ? archivedAdminProducts : activeAdminProducts;
    const queryText = productSearch.trim().toLowerCase();
    const filtered = source.filter((product) => {
      const haystack =
        `${product.name || ""} ${product.tag || ""} ${product.id || ""}`.toLowerCase();
      const matchesSearch = !queryText || haystack.includes(queryText);
      const matchesCategory =
        productCategoryFilter === "all" || product.category === productCategoryFilter;
      const stock = Number(product.stock || 0);
      const matchesStock =
        productView === "archived" ||
        productStockFilter === "all" ||
        (productStockFilter === "out"
          ? stock <= 0
          : productStockFilter === "low"
            ? stock > 0 && stock <= 3
            : stock > 3);
      return matchesSearch && matchesCategory && matchesStock;
    });
    return [...filtered].sort((a, b) => {
      if (productSort === "name") return String(a.name || "").localeCompare(String(b.name || ""));
      if (productSort === "price-low") return Number(a.price || 0) - Number(b.price || 0);
      if (productSort === "price-high") return Number(b.price || 0) - Number(a.price || 0);
      if (productSort === "stock-low") return Number(a.stock || 0) - Number(b.stock || 0);
      if (productSort === "stock-high") return Number(b.stock || 0) - Number(a.stock || 0);
      return Number(a.order ?? 999999) - Number(b.order ?? 999999);
    });
  }, [
    productView,
    archivedAdminProducts,
    activeAdminProducts,
    productSearch,
    productCategoryFilter,
    productStockFilter,
    productSort,
  ]);

  const totalProductPages = Math.max(
    1,
    Math.ceil(filteredAdminProducts.length / PRODUCT_ADMIN_PAGE_SIZE)
  );
  const pagedAdminProducts = filteredAdminProducts.slice(
    (productPage - 1) * PRODUCT_ADMIN_PAGE_SIZE,
    productPage * PRODUCT_ADMIN_PAGE_SIZE
  );
  const canReorderProducts =
    productView === "active" &&
    !productSearch.trim() &&
    productCategoryFilter === "all" &&
    productStockFilter === "all" &&
    productSort === "default";
  useEffect(() => {
    setProductPage(1);
  }, [productView, productSearch, productCategoryFilter, productStockFilter, productSort]);
  useEffect(() => {
    if (productPage > totalProductPages) setProductPage(totalProductPages);
  }, [productPage, totalProductPages]);

  const { save, archiveProduct, restoreProduct, permanentlyDeleteProduct, reorderProduct } =
    useAdminProductActions({
      setSaving,
      adminProducts,
      notifyProductsUpdated,
      setEditing,
      activeAdminProducts,
    });

  const downloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products: adminProducts,
      coupons: adminCoupons,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `morgen-geschaft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const resetData = async () => {
    if (resetConfirm !== "RESET") return;
    setResetting(true);
    try {
      const firebaseUser = await assertAdminAccess();
      await Promise.all(
        PRODUCTS_SEED.map((product) =>
          setDoc(
            doc(db, "products", product.id),
            { ...product, isArchived: false },
            { merge: true }
          )
        )
      );
      const extras = adminProducts.filter(
        (product) => !PRODUCTS_SEED.some((seed) => seed.id === product.id)
      );
      await Promise.all(
        extras.map((product) =>
          setDoc(
            doc(db, "products", product.id),
            {
              isArchived: true,
              archivedAt: new Date().toISOString(),
              archivedBy: firebaseUser.email || "admin",
            },
            { merge: true }
          )
        )
      );
      notifyProductsUpdated();
      setResetConfirm("");
      alert(
        "Produk awal berhasil dipulihkan. Produk tambahan dipindahkan ke arsip, bukan dihapus permanen."
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setResetting(false);
    }
  };

  const { editingCoupon, setEditingCoupon, savingCoupon, blankCoupon, saveCoupon, deleteCoupon } =
    useAdminCoupons({ adminCoupons });

  const tabs = [
    { key: "dashboard", label: "Dashboard", icon: <Package size={16} /> },
    { key: "produk", label: "Produk", icon: <ShoppingBag size={16} /> },
    { key: "pesanan", label: "Pesanan", icon: <Package size={16} /> },
    { key: "retur", label: "Komplain & Retur", icon: <RotateCcw size={16} /> },
    { key: "pengiriman", label: "Pengiriman", icon: <ExternalLink size={16} /> },
    { key: "promo", label: "Promo", icon: <Tag size={16} /> },
    { key: "flash-sale", label: "Flash Sale", icon: <Zap size={16} /> },
    { key: "blog", label: "Artikel", icon: <FileText size={16} /> },
    { key: "ulasan", label: "Ulasan", icon: <Star size={16} /> },
    { key: "notifikasi", label: "Notifikasi", icon: <Megaphone size={16} /> },
    { key: "stok-notify", label: "Permintaan Stok", icon: <Bell size={16} /> },
    { key: "akses", label: "Akses admin", icon: <UsersRound size={16} /> },
    { key: "pengaturan", label: "Pengaturan", icon: <Lock size={16} /> },
  ];

  const activeLabel = tabs.find((tab) => tab.key === adminTab)?.label || "Panel Admin";

  const navigateAdmin = (tab, preset = null) => {
    setAdminOrderPreset(tab === "pesanan" ? preset : null);
    setAdminTab(tab);
  };

  return (
    <AdminPanelView
      tabs={tabs}
      adminTab={adminTab}
      navigateAdmin={navigateAdmin}
      activeLabel={activeLabel}
      setShowSiteQR={setShowSiteQR}
      setEditing={setEditing}
      blank={blank}
      setEditingCoupon={setEditingCoupon}
      blankCoupon={blankCoupon}
      adminCoupons={adminCoupons}
      activeAdminProducts={activeAdminProducts}
      adminOrderPreset={adminOrderPreset}
      deleteCoupon={deleteCoupon}
      productView={productView}
      setProductView={setProductView}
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
      archiveProduct={archiveProduct}
      productPage={productPage}
      totalProductPages={totalProductPages}
      setProductPage={setProductPage}
      filteredAdminProducts={filteredAdminProducts}
      downloadBackup={downloadBackup}
      resetConfirm={resetConfirm}
      setResetConfirm={setResetConfirm}
      resetting={resetting}
      resetData={resetData}
      qrProduct={qrProduct}
      siteUrl={siteUrl}
      route={route}
      showSiteQR={showSiteQR}
      editing={editing}
      saving={saving}
      save={save}
      editingCoupon={editingCoupon}
      savingCoupon={savingCoupon}
      saveCoupon={saveCoupon}
    />
  );
}

export { AdminPagination, AdminImageUpload } from "./adminShared.jsx";
export { AdminDashboardTab } from "./AdminDashboardTab.jsx";
export { AdminOrdersTab } from "./AdminOrdersTab.jsx";
export { AdminReviewsTab } from "./AdminReviewsTab.jsx";
export { AdminPushTab } from "./AdminPushTab.jsx";
export { AdminStockNotifyTab } from "./AdminStockNotifyTab.jsx";
export { AdminShippingTab } from "./AdminShippingTab.jsx";
export { AdminBlogTab } from "./AdminBlogTab.jsx";
