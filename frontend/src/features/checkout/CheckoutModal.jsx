import { useState } from "react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";
import { useCheckoutShipping } from "./useCheckoutShipping.js";
import { useCheckoutCustomer } from "./useCheckoutCustomer.js";
import { useCheckoutDiscounts } from "./useCheckoutDiscounts.js";
import { useCheckoutPayment } from "./useCheckoutPayment.js";
import { CheckoutChannelStep } from "./CheckoutChannelStep.jsx";
import { CheckoutShippingStep } from "./CheckoutShippingStep.jsx";
import { CheckoutSummaryStep } from "./CheckoutSummaryStep.jsx";
import { CheckoutPaymentStatus } from "./CheckoutPaymentStatus.jsx";
import "./CheckoutModal.css";

export function CheckoutModal({
  open,
  onClose,
  cart,
  onConfirm,
  onTrackOrder,
  onContinueShopping,
  onRetryOrder,
  customer,
  featureFlags,
}) {
  const { locale } = useLocale();
  const [step, setStep] = useState(0);
  const [channel, setChannel] = useState(null);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = useCheckoutShipping({ cart, open });
  const contact = useCheckoutCustomer({ open, customer, shipping });
  const discounts = useCheckoutDiscounts({ subtotal, contact });
  const payment = useCheckoutPayment({
    open,
    step,
    setStep,
    cart,
    locale,
    customer,
    featureFlags,
    contact,
    shipping,
    discounts,
  });
  const shippingFee = shipping.shippingFree ? 0 : shipping.selectedShipping?.price || 0;
  const total = Math.max(0, subtotal - discounts.discount - discounts.rewardDiscount + shippingFee);

  const resetCheckout = () => {
    setStep(0);
    setChannel(null);
    discounts.resetDiscounts();
    shipping.resetShipping();
    payment.resetPayment();
  };
  const handleClose = () => {
    resetCheckout();
    onClose();
  };
  const handleConfirm = () => {
    resetCheckout();
    onConfirm();
  };
  const dialogRef = useModalAccessibility({
    open,
    onClose: handleClose,
    canClose: !payment.isPaying,
  });

  if (!open) return null;

  return (
    <div className="checkout-backdrop flex items-center justify-center p-4" role="presentation">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-dialog-title"
        tabIndex={-1}
        className={"checkout-shell" + (step === 1 ? " is-shipping" : "")}
      >
        {step === 0 && (
          <CheckoutChannelStep
            cart={cart}
            contact={contact}
            discounts={discounts}
            customer={customer}
            featureFlags={featureFlags}
            locale={locale}
            total={total}
            setStep={setStep}
            setChannel={setChannel}
            handleClose={handleClose}
          />
        )}
        {step === 1 && (
          <CheckoutShippingStep
            contact={contact}
            shipping={shipping}
            customer={customer}
            setStep={setStep}
            onClose={handleClose}
          />
        )}
        {step === 2 && (
          <CheckoutSummaryStep
            cart={cart}
            contact={contact}
            shipping={shipping}
            discounts={discounts}
            payment={payment}
            shippingFee={shippingFee}
            locale={locale}
            total={total}
            setStep={setStep}
          />
        )}
        {step === 3 && (
          <CheckoutPaymentStatus
            contact={contact}
            shipping={shipping}
            payment={payment}
            locale={locale}
            channel={channel}
            total={total}
            handleClose={handleClose}
            handleConfirm={handleConfirm}
            onTrackOrder={onTrackOrder}
            onContinueShopping={onContinueShopping}
            onRetryOrder={onRetryOrder}
          />
        )}
      </div>
    </div>
  );
}
