import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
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
import { CheckoutOrderSummary } from "./CheckoutOrderSummary.jsx";
import { FlowPage } from "../../components/layout/FlowPage.jsx";
import "./CheckoutModal.css";

const PAGE_TITLES = [
  ["Pilih tempat belanja", "Where would you like to shop?"],
  ["Data pengiriman", "Shipping details"],
  ["Konfirmasi pesanan", "Review your order"],
];

export function CheckoutModal({
  open,
  pageMode = false,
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
  const pageHeadingRef = useRef(null);
  useEffect(() => {
    if (open && pageMode) window.scrollTo({ top: 0, behavior: "instant" });
  }, [open, pageMode, step]);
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
    modal: !pageMode,
    initialFocusRef: pageMode ? pageHeadingRef : undefined,
  });

  if (!open) return null;

  const Wrapper = pageMode ? FlowPage : "div";
  const language = locale === "en" ? 1 : 0;
  const pageTitle = pageMode ? PAGE_TITLES[step]?.[language] : null;
  const wrapperProps = pageMode
    ? {
        onBack: handleClose,
        backDisabled: payment.isPaying,
        className: "checkout-page",
      }
    : { className: "checkout-backdrop flex items-center justify-center p-4", role: "presentation" };

  return (
    <Wrapper {...wrapperProps}>
      {pageTitle && (
        <header className="checkout-page-heading">
          <h1 id="checkout-dialog-title" ref={pageHeadingRef} tabIndex={-1}>
            {pageTitle}
          </h1>
          {step > 0 && (
            <p className="checkout-step-indicator">
              <span aria-current={step === 1 ? "step" : undefined}>
                {language ? "Shipping" : "Pengiriman"}
              </span>
              <ChevronRight size={13} aria-hidden="true" />
              <span aria-current={step === 2 ? "step" : undefined}>
                {language ? "Payment" : "Pembayaran"}
              </span>
            </p>
          )}
        </header>
      )}
      <div
        className={pageMode ? `checkout-page-grid${step === 2 ? " is-confirmation" : ""}${step === 3 ? " is-status" : ""}` : undefined}
      >
        <div
          ref={dialogRef}
          role={pageMode ? "region" : "dialog"}
          aria-modal={pageMode ? undefined : true}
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
              pageMode={pageMode}
            />
          )}
          {step === 1 && (
            <CheckoutShippingStep
              contact={contact}
              shipping={shipping}
              customer={customer}
              setStep={setStep}
              onClose={handleClose}
              pageMode={pageMode}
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
              pageMode={pageMode}
            />
          )}
          {step === 3 && (
            <CheckoutPaymentStatus
              pageMode={pageMode}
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
        {pageMode && step !== 3 && (
          <CheckoutOrderSummary
            cart={cart}
            subtotal={subtotal}
            discount={discounts.discount}
            rewardDiscount={discounts.rewardDiscount}
            shippingFee={shippingFee}
            shippingReady={Boolean(shipping.shippingFree || shipping.selectedShipping)}
            total={total}
            locale={locale}
          />
        )}
      </div>
    </Wrapper>
  );
}
