import React from "react";
import { CheckoutEntryState } from "../../features/checkout/CheckoutEntryState.jsx";
import { analytics } from "../../services/analytics.js";
import { clearPendingReferralCode } from "../../utils/referral.js";

export function StorefrontDialogs({
  showWishlist,
  WishlistDrawer,
  setShowWishlist,
  wishlist,
  toggleWishlist,
  addToCart,
  addWishlistItemsToCart,
  scrollToSection,
  showCart,
  CartDrawer,
  setShowCart,
  cart,
  changeQty,
  setShowCheckout,
  showLogin,
  LoginModal,
  closeDialog,
  showCustomerAccount,
  CustomerAccountModal,
  accountPageMode,
  customer,
  pendingReferralCode,
  setPendingReferralCode,
  setShowCustomerAccount,
  products,
  setCart,
  featureFlags,
  showCheckout,
  productsLoading,
  navigate,
  route,
  t,
  CheckoutModal,
  handleCheckoutConfirm,
  coupons,
}) {
  return (
    <React.Suspense fallback={null}>
      {showWishlist && (
        <WishlistDrawer
          open={showWishlist}
          onClose={() => setShowWishlist(false)}
          wishlist={wishlist}
          onRemove={toggleWishlist}
          onAdd={addToCart}
          onAddAll={addWishlistItemsToCart}
          onBrowseCatalog={() => scrollToSection("katalog")}
        />
      )}
      {showCart && (
        <CartDrawer
          open={showCart}
          onClose={() => setShowCart(false)}
          cart={cart}
          onQty={changeQty}
          onCheckout={() => {
            setShowCart(false);
            setShowCheckout(true);
            analytics.beginCheckout(cart);
          }}
        />
      )}
      {showLogin && <LoginModal open={showLogin} onClose={closeDialog} />}
      {showCustomerAccount && (
        <CustomerAccountModal
          open={showCustomerAccount}
          pageMode={accountPageMode}
          customer={customer}
          initialReferralCode={pendingReferralCode}
          onReferralHandled={() => {
            clearPendingReferralCode();
            setPendingReferralCode("");
          }}
          onClose={() => setShowCustomerAccount(false)}
          onReorder={(items = []) => {
            const reorderedCart = items
              .map((item) => {
                const latest = products.find((product) => product.id === item.id);
                if (!latest || Number(latest.stock || 0) <= 0) return null;
                return {
                  ...latest,
                  qty: Math.max(1, Math.min(Number(item.qty || 1), Number(latest.stock || 0))),
                };
              })
              .filter(Boolean);
            if (reorderedCart.length === 0) return;
            setCart(reorderedCart);
            setShowCart(true);
          }}
          featureFlags={featureFlags}
        />
      )}
      {showCheckout &&
        (productsLoading || cart.length === 0 ? (
          <CheckoutEntryState
            pageMode
            loading={productsLoading}
            onClose={closeDialog}
            onBrowse={() => navigate(route("catalog"))}
            t={t}
          />
        ) : (
          <CheckoutModal
            open={showCheckout}
            pageMode
            onClose={() => setShowCheckout(false)}
            cart={cart}
            onConfirm={() => {
              handleCheckoutConfirm();
              closeDialog();
            }}
            onTrackOrder={(trackedOrderId) => {
              scrollToSection("lacak");
              window.setTimeout(() => {
                window.dispatchEvent(
                  new CustomEvent("mg:track-order", { detail: { orderId: trackedOrderId } })
                );
              }, 180);
            }}
            onContinueShopping={() => navigate(route("catalog"))}
            onRetryOrder={() => setShowCart(true)}
            coupons={coupons}
            customer={customer}
            featureFlags={featureFlags}
          />
        ))}
    </React.Suspense>
  );
}
