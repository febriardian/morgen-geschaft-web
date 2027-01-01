import { deleteDoc, doc, setDoc } from "firebase/firestore";
import { addNotification, db } from "../../services/firebase.js";
import { assertAdminAccess } from "../../services/firebaseAuth.js";

export function useAdminProductActions({
  setSaving,
  adminProducts,
  notifyProductsUpdated,
  setEditing,
  activeAdminProducts,
}) {
  const save = async (product) => {
    setSaving(true);
    try {
      await assertAdminAccess();
      const payload = {
        ...product,
        name: String(product.name || "").trim(),
        tag: String(product.tag || "").trim(),
        blurb: String(product.blurb || "").trim(),
        nameEn: String(product.nameEn || "").trim(),
        tagEn: String(product.tagEn || "").trim(),
        blurbEn: String(product.blurbEn || "").trim(),
        ingredients: Array.isArray(product.ingredients) ? product.ingredients : [],
        ingredientsEn: Array.isArray(product.ingredientsEn) ? product.ingredientsEn : [],
        bpomNumber: String(product.bpomNumber || "").trim(),
        netContent: String(product.netContent || "").trim(),
        batchInfo: String(product.batchInfo || "").trim(),
        expiryInfo: String(product.expiryInfo || "").trim(),
        warnings: String(product.warnings || "").trim(),
        warningsEn: String(product.warningsEn || "").trim(),
        isArchived: false,
      };
      if (!payload.name) throw new Error("Nama produk wajib diisi.");
      if (product.id && adminProducts.find((item) => item.id === product.id)) {
        await setDoc(doc(db, "products", product.id), payload, { merge: true });
      } else {
        const newId = "p" + Date.now();
        await setDoc(doc(db, "products", newId), { ...payload, id: newId });
        addNotification(
          "Produk baru: " + payload.name,
          payload.blurb || "Lihat produk terbaru di Morgen Geschäft!",
          "/id#katalog",
          "produk",
          {
            titleEn: `New product: ${payload.nameEn || payload.name}`,
            bodyEn: payload.blurbEn || "Discover the latest product at Morgen Geschäft!",
            urlEn: "/en#catalog",
          }
        );
      }
      notifyProductsUpdated();
      setEditing(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const archiveProduct = async (id) => {
    const product = adminProducts.find((item) => item.id === id);
    if (!product) return;
    const confirmation = window.prompt(
      `Arsipkan produk "${product.name}"? Ketik nama produk persis untuk melanjutkan.`
    );
    if (confirmation !== product.name) return;
    try {
      const firebaseUser = await assertAdminAccess();
      await setDoc(
        doc(db, "products", id),
        {
          isArchived: true,
          archivedAt: new Date().toISOString(),
          archivedBy: firebaseUser.email || "admin",
        },
        { merge: true }
      );
      notifyProductsUpdated();
    } catch (err) {
      alert(err.message);
    }
  };

  const restoreProduct = async (product) => {
    if (!window.confirm(`Pulihkan produk "${product.name}" ke katalog aktif?`)) return;
    try {
      const firebaseUser = await assertAdminAccess();
      await setDoc(
        doc(db, "products", product.id),
        {
          isArchived: false,
          restoredAt: new Date().toISOString(),
          restoredBy: firebaseUser.email || "admin",
        },
        { merge: true }
      );
      notifyProductsUpdated();
    } catch (err) {
      alert(err.message);
    }
  };

  const permanentlyDeleteProduct = async (product) => {
    const confirmation = window.prompt(
      `Hapus permanen produk "${product.name}"? Ketik HAPUS PERMANEN untuk melanjutkan.`
    );
    if (confirmation !== "HAPUS PERMANEN") return;
    try {
      await assertAdminAccess();
      await deleteDoc(doc(db, "products", product.id));
      notifyProductsUpdated();
    } catch (err) {
      alert(err.message);
    }
  };

  const reorderProduct = async (product, direction) => {
    const ordered = [...activeAdminProducts].sort(
      (a, b) => Number(a.order ?? 999999) - Number(b.order ?? 999999)
    );
    const index = ordered.findIndex((item) => item.id === product.id);
    const newIndex = index + direction;
    if (index < 0 || newIndex < 0 || newIndex >= ordered.length) return;
    try {
      await assertAdminAccess();
      const target = ordered[newIndex];
      await setDoc(doc(db, "products", product.id), { order: newIndex }, { merge: true });
      await setDoc(doc(db, "products", target.id), { order: index }, { merge: true });
      notifyProductsUpdated();
    } catch (err) {
      alert(err.message);
    }
  };
  return { save, archiveProduct, restoreProduct, permanentlyDeleteProduct, reorderProduct };
}
