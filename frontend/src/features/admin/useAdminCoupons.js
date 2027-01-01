import { useState } from "react";
import { deleteDoc, doc, setDoc } from "firebase/firestore";
import { addNotification, db } from "../../services/firebase.js";
import { assertAdminAccess } from "../../services/firebaseAuth.js";
import { formatIDR } from "../../utils/general.js";

export function useAdminCoupons({ adminCoupons }) {
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [savingCoupon, setSavingCoupon] = useState(false);

  const blankCoupon = {
    code: "",
    type: "percent",
    value: 0,
    desc: "",
    minOrder: 0,
    label: "",
    active: true,
    isPublic: true,
    singleUse: false,
  };

  const saveCoupon = async (coupon) => {
    if (!coupon.code.trim()) return;
    setSavingCoupon(true);
    const code = coupon.code.trim().toUpperCase();
    const isNew = !adminCoupons.find((item) => item.code === code);
    try {
      await assertAdminAccess();
      await setDoc(doc(db, "coupons", code), {
        ...coupon,
        code,
        active: coupon.active !== false,
        isPublic: coupon.isPublic !== false,
        singleUse: coupon.singleUse === true,
      });
      if (isNew)
        addNotification(
          "Promo baru: " + code,
          coupon.type === "percent"
            ? `Diskon ${coupon.value}% — ${coupon.desc || "Gunakan sekarang!"}`
            : `Potongan ${formatIDR(coupon.value)} — ${coupon.desc || "Gunakan sekarang!"}`,
          "/#promo",
          "promo"
        );
      window.dispatchEvent(
        new CustomEvent("mg:public-content-updated", { detail: { type: "promotions" } })
      );
      setEditingCoupon(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingCoupon(false);
    }
  };

  const deleteCoupon = async (code) => {
    const confirmation = window.prompt(`Hapus kupon ${code}? Ketik kode kupon untuk melanjutkan.`);
    if (confirmation !== code) return;
    try {
      await assertAdminAccess();
      await deleteDoc(doc(db, "coupons", code));
      window.dispatchEvent(
        new CustomEvent("mg:public-content-updated", { detail: { type: "promotions" } })
      );
    } catch (err) {
      alert(err.message);
    }
  };
  return { editingCoupon, setEditingCoupon, savingCoupon, blankCoupon, saveCoupon, deleteCoupon };
}
