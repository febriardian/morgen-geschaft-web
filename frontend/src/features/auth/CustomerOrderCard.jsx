import { ShoppingBag } from "lucide-react";
import { formatIDR } from "../../utils/general.js";

export function CustomerOrderCard({ order, dateFormatter, statusLabel, t, onReorder, onClose }) {
  return (
    <article key={order.orderId} className="customer-order">
      <div className="customer-order-top">
        <div>
          <span className="customer-order-id" data-preserve-case>
            {order.orderId}
          </span>
          <time className="customer-order-date">
            {order.createdAt ? dateFormatter.format(new Date(order.createdAt)) : ""}
          </time>
        </div>
        <span className="customer-status" data-status={order.status}>
          {statusLabel(order.status)}
        </span>
      </div>
      <p className="customer-order-items">
        {(order.items || []).map((item) => `${item.qty}× ${item.name}`).join(", ")}
      </p>
      {order.trackingNumber && (
        <p className="customer-order-tracking">
          {t("No. resi", "Tracking no.")}:{" "}
          <strong data-preserve-case>{order.trackingNumber}</strong>
        </p>
      )}
      <div className="customer-order-bottom">
        <strong>{formatIDR(order.amount)}</strong>
        <button
          type="button"
          className="customer-secondary-button"
          onClick={() => {
            onReorder?.(order.items);
            onClose();
          }}
        >
          <ShoppingBag size={15} />
          {t("Beli lagi", "Buy again")}
        </button>
      </div>
    </article>
  );
}
