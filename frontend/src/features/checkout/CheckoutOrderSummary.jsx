import { formatIDR, resolveProductImage } from "../../utils/general.js";

export function CheckoutOrderSummary({
  cart,
  subtotal,
  discount,
  rewardDiscount,
  shippingFee,
  shippingReady,
  total,
  locale,
}) {
  const text = (id, en) => (locale === "en" ? en : id);
  return (
    <aside className="checkout-order-summary" aria-labelledby="checkout-order-title">
      <div className="checkout-order-heading">
        <h2 id="checkout-order-title">{text("Pesananmu", "Your order")}</h2>
        <span>
          {cart.reduce((sum, item) => sum + item.qty, 0)} {text("produk", "items")}
        </span>
      </div>
      <ul className="checkout-order-items">
        {cart.map((item) => (
          <li key={item.id}>
            {item.image && <img src={resolveProductImage(item)} alt="" width="64" height="76" />}
            <div>
              <p>{item.name}</p>
              <span>
                {item.qty} × {formatIDR(item.price)}
              </span>
            </div>
            <strong>{formatIDR(item.price * item.qty)}</strong>
          </li>
        ))}
      </ul>
      <dl className="checkout-order-costs">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatIDR(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div>
            <dt>{text("Diskon", "Discount")}</dt>
            <dd>−{formatIDR(discount)}</dd>
          </div>
        )}
        {rewardDiscount > 0 && (
          <div>
            <dt>{text("Poin & saldo", "Points & credit")}</dt>
            <dd>−{formatIDR(rewardDiscount)}</dd>
          </div>
        )}
        <div>
          <dt>{text("Ongkir", "Shipping")}</dt>
          <dd>
            {shippingReady
              ? shippingFee
                ? formatIDR(shippingFee)
                : text("Gratis", "Free")
              : text("Pilih alamat", "Choose an address")}
          </dd>
        </div>
        <div className="checkout-order-total">
          <dt>Total</dt>
          <dd>{formatIDR(total)}</dd>
        </div>
      </dl>
    </aside>
  );
}
