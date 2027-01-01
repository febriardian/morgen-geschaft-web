import {
  buildCurrentFlashSalesQuery,
  getProductFlashSalePrice,
  resolveActiveFlashSale,
} from "./flashSales.js";

export async function reserveCheckoutStock({ db, items, validItems, featureFlags }) {
  const productRefs = validItems.map((item) => db.collection("products").doc(item.id));
  const requestedPrices = new Map();
  for (const item of items) {
    const productId = String(item?.id || "").trim();
    const requestedPrice = Number(item?.price);
    if (productId && Number.isFinite(requestedPrice) && requestedPrice >= 0) {
      requestedPrices.set(productId, Math.round(requestedPrice));
    }
  }

  return await db.runTransaction(async (tx) => {
    // Harga flash sale dan produk dibaca di transaksi yang sama. Dengan
    // begitu admin tidak dapat mengubah jadwal di tengah validasi checkout.
    const pricingNow = Date.now();
    const saleSnapshot = await tx.get(buildCurrentFlashSalesQuery(db, pricingNow, 20));
    const productSnaps = await tx.getAll(...productRefs);
    const activeSale = featureFlags.flashSale
      ? resolveActiveFlashSale(
          saleSnapshot.docs.map((document) => ({ id: document.id, ...document.data() })),
          pricingNow
        )
      : null;

    const outOfStock = [];
    const priceChanges = [];
    const verified = [];

    for (let i = 0; i < validItems.length; i++) {
      const item = validItems[i];
      const productSnap = productSnaps[i];

      if (!productSnap.exists) {
        outOfStock.push({ name: item.name || item.id, reason: "produk tidak ditemukan" });
        continue;
      }
      const productData = productSnap.data();
      const currentStock = Math.max(0, Number(productData.stock || 0));
      const flashPricing = getProductFlashSalePrice(
        { id: item.id, ...productData },
        activeSale,
        pricingNow
      );
      const productPrice = flashPricing.price;
      if (!Number.isFinite(productPrice) || productPrice <= 0) {
        outOfStock.push({ name: productData.name || item.id, reason: "harga produk tidak valid" });
        continue;
      }
      if (currentStock < item.qty) {
        outOfStock.push({
          name: productData.name || item.id,
          available: currentStock,
          requested: item.qty,
        });
        continue;
      }

      const requestedPrice = requestedPrices.get(item.id);
      if (requestedPrice !== undefined && requestedPrice !== productPrice) {
        priceChanges.push({
          id: item.id,
          name: String(productData.name || item.id).slice(0, 120),
          price: productPrice,
          regularPrice: flashPricing.regularPrice,
          flashSaleId: flashPricing.flashSaleId,
        });
      }

      verified.push({
        id: item.id,
        name: String(productData.name || item.id).slice(0, 120),
        nameEn: String(productData.nameEn || productData.translations?.en?.name || "").slice(
          0,
          120
        ),
        price: productPrice,
        regularPrice: flashPricing.regularPrice,
        flashSaleId: flashPricing.flashSaleId,
        flashSaleDiscountPercent: flashPricing.discountPercent,
        flashSaleDiscountAmount: flashPricing.discountAmount,
        qty: Math.min(item.qty, currentStock),
      });
    }

    if (outOfStock.length > 0) {
      const msg = outOfStock
        .map((o) =>
          o.reason
            ? `${o.name}: ${o.reason}`
            : `${o.name}: stok tersisa ${o.available}, kamu minta ${o.requested}`
        )
        .join("; ");
      throw { type: "OUT_OF_STOCK", message: msg };
    }

    if (priceChanges.length > 0) {
      throw { type: "PRICE_CHANGED", prices: priceChanges };
    }

    // Semua validasi harga dan stok sudah selesai. Baru setelah itu stok
    // direservasi, tetap di dalam transaksi atomik yang sama.
    verified.forEach((item, index) => {
      const productData = productSnaps[index].data();
      const currentStock = Math.max(0, Number(productData.stock || 0));
      tx.update(productRefs[index], { stock: currentStock - item.qty });
    });

    return verified;
  });
}
