import { useState, useEffect } from "react";
import { Plus, Leaf, Check, Share2, Heart } from "lucide-react";
import { LabTag, OptimizedImage } from "../../components/shared/Media.jsx";
import { formatIDR, resolveProductImage, toSlug } from "../../utils/general.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";

function ProductCard({ product, onAdd, onOpen, isWishlisted, onToggleWishlist }) {
  const { route, t } = useLocale();
  const [shared, setShared] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = setTimeout(() => setJustAdded(false), 1300);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const handleShare = (e) => {
    e.stopPropagation();
    const productUrl = `${window.location.origin}${route("product", { id: `${toSlug(product.name)}-${product.id}` })}`;
    const text = `${product.name} — ${formatIDR(product.price)}\n${product.blurb}\n\n${t("Lihat produk", "View product")}: ${productUrl}`;
    if (navigator.share) {
      navigator.share({ title: product.name, text, url: productUrl });
    } else {
      navigator.clipboard.writeText(text).catch(() => {});
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <div
      style={{ background: "#FFFFFF", border: "1px solid #E3DCC9", height: "100%" }}
      className="premium-product-card flex flex-col"
    >
      <div
        onClick={() => onOpen(product)}
        role="button"
        tabIndex={0}
        aria-label={`Lihat detail ${product.name}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(product);
          }
        }}
        style={{ height: "0", paddingBottom: "75%", position: "relative", cursor: "pointer" }}
        className="w-full overflow-hidden"
      >
        {product.image ? (
          <OptimizedImage
            src={resolveProductImage(product)}
            alt={product.name}
            className="premium-product-image"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div
            style={{
              background: "linear-gradient(135deg, #DCE6D6 0%, #F6F1E7 60%)",
              position: "absolute",
              inset: 0,
            }}
            className="w-full h-full flex items-center justify-center"
          >
            <Leaf size={34} color="#4C6354" strokeWidth={1.4} />
          </div>
        )}
        <div
          className="product-card-tag"
          style={{ position: "absolute", top: 10, left: 10, width: "150px" }}
        >
          <LabTag text={product.tag} />
        </div>
        <button
          className="premium-icon-btn"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          title={isWishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            background: isWishlisted ? "#C97B5E" : "rgba(246,241,231,0.88)",
            border: isWishlisted ? "none" : "1px solid #E3DCC9",
            borderRadius: "50%",
            width: "30px",
            height: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.2s",
            backdropFilter: "blur(4px)",
          }}
        >
          <Heart
            size={14}
            fill={isWishlisted ? "#fff" : "none"}
            color={isWishlisted ? "#fff" : "#6B6558"}
          />
        </button>
        {product.stock <= 3 && product.stock > 0 && (
          <div
            style={{
              position: "absolute",
              bottom: 8,
              right: 8,
              background: "#C97B5E",
              color: "#fff",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "9px",
              padding: "3px 6px",
            }}
          >
            Sisa {product.stock}
          </div>
        )}
        {product.stock === 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(246,241,231,0.75)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#6B6558",
                background: "#F6F1E7",
                padding: "6px 12px",
                border: "1px solid #E3DCC9",
              }}
            >
              STOK HABIS
            </span>
          </div>
        )}
      </div>
      <div className="product-card-body p-4 flex flex-col gap-2 flex-1">
        <h3
          className="product-card-title"
          title={product.name}
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "17px",
            lineHeight: 1.3,
            color: "#162B45",
            minHeight: "44px",
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            overflow: "hidden",
          }}
        >
          {product.name}
        </h3>
        <div
          className="product-card-footer mt-1"
          style={{ display: "flex", flexDirection: "column", gap: "8px" }}
        >
          <div className={product.flashSale ? "product-card-flash-price" : ""}>
            <span
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontWeight: 600,
                fontSize: "15px",
                color: "#1F2E22",
              }}
            >
              {formatIDR(product.price)}
            </span>
            {product.flashSale && (
              <>
                <del>{formatIDR(product.flashSale.regularPrice)}</del>
                <em>−{product.flashSale.discountPercent}%</em>
              </>
            )}
          </div>
          <div
            className="product-card-actions"
            style={{ display: "flex", gap: "6px", alignItems: "center" }}
          >
            <button
              className="premium-icon-btn product-card-share"
              onClick={handleShare}
              title="Bagikan produk"
              style={{
                background: shared ? "#DCE6D6" : "transparent",
                border: `1px solid ${shared ? "#A8C5A0" : "#E3DCC9"}`,
                color: shared ? "#1F2E22" : "#6B6558",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "6px",
                transition: "all 0.2s",
                flexShrink: 0,
              }}
            >
              {shared ? <Check size={14} /> : <Share2 size={14} />}
            </button>
            <button
              onClick={() => {
                onAdd(product);
                setJustAdded(true);
              }}
              disabled={product.stock === 0}
              style={{
                background: product.stock === 0 ? "#C9C2AD" : justAdded ? "#4C6354" : "#1F2E22",
                color: "#F6F1E7",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                cursor: product.stock === 0 ? "not-allowed" : "pointer",
                flex: 1,
                minWidth: 0,
              }}
              className={`premium-primary-btn product-card-cart px-3 py-1.5 flex items-center justify-center gap-1 hover:opacity-85 transition ${justAdded ? "mg-added" : ""}`}
            >
              {justAdded ? (
                <>
                  <Check size={14} /> Ditambahkan
                </>
              ) : (
                <>
                  <Plus size={14} /> Keranjang
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { ProductCard };
