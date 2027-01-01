import {
  useCatalogPageScroll,
  useReviewsPageScroll,
  useFaqPageScroll,
} from "./hooks/useStorefrontPageScroll.js";
import { useStorefront } from "./useStorefront.js";
import { StorefrontView } from "./components/layout/StorefrontView.jsx";

import React, { useState, useEffect, useLayoutEffect } from "react";

import { useHashSectionScroll, useSectionReveal } from "./hooks/useStorefrontEffects.js";
import { useStorefrontNavigation } from "./hooks/useStorefrontNavigation.js";
import { initAnalytics } from "./services/analytics.js";
import { isBlogPublic } from "./utils/blog.jsx";
import { toSlug } from "./utils/general.js";

import { internalSectionId } from "./i18n/locale.js";

const SkinQuizPage = React.lazy(() => import("./features/skinQuiz/SkinQuizPage.jsx"));
const GesaChat = React.lazy(() => import("./GesaChat.jsx"));
const LoginModal = React.lazy(() =>
  import("./features/auth/LoginModal.jsx").then((module) => ({ default: module.LoginModal }))
);
const CustomerAccountModal = React.lazy(() => import("./features/auth/CustomerAccountModal.jsx"));
const CartDrawer = React.lazy(() =>
  import("./features/cart/Cart.jsx").then((module) => ({ default: module.CartDrawer }))
);
const WishlistDrawer = React.lazy(() =>
  import("./features/cart/Cart.jsx").then((module) => ({ default: module.WishlistDrawer }))
);
const CheckoutModal = React.lazy(() =>
  import("./features/checkout/CheckoutModal.jsx").then((module) => ({
    default: module.CheckoutModal,
  }))
);

export default function App() {
  const {
    locale,
    route,
    t,
    productsLoading,
    user,
    customer,
    featureFlags,
    flashSale,
    flashSaleRemainingMs,
    products,
    coupons,
    blogPosts,
    cart,
    setCart,
    wishlist,
    showCart,
    setShowCart,
    showWishlist,
    setShowWishlist,
    toasts,
    addToCart,
    toggleWishlist,
    addWishlistItemsToCart,
    changeQty,
    cartCount,
    handleCheckoutConfirm,
    showNotifPanel,
    setShowNotifPanel,
    notifications,
    notifsLoading,
    readNotifIds,
    setReadNotifIds,
    pushState,
    pushToast,
    handlePushSubscribe,
    unreadCount,
    openNotifPanel,
    hideNotificationLocally,
    clearAllNotifications,
    selected,
    setSelected,
    detailShared,
    setDetailShared,
    adminTapCount,
    setAdminTapCount,
    adminTapTimer,
    routeParams,
    navigate,
    location,
    closeDialog,
    view,
    showLogin,
    showCustomerAccount,
    showCheckout,
    accountPageMode,
    isFlowPage,
    setShowLogin,
    setShowCustomerAccount,
    setShowCheckout,
    setView,
    pendingReferralCode,
    setPendingReferralCode,
    routeInfo,
    routeTransition,
    navigateWithRouteTransition,
    showHomeReturnTransition,
    isProductPage,
    isCatalogPage,
    isReviewsPage,
    isFaqPage,
    isSkinQuizPage,
    routeCategoryId,
    gesaCompact,
    gesaReady,
    setGesaReady,
  } = useStorefront();

  useEffect(() => {
    const revealAssistant = () => setGesaReady(true);
    const timer = window.setTimeout(revealAssistant, 8000);
    window.addEventListener("pointerdown", revealAssistant, { once: true, passive: true });
    window.addEventListener("keydown", revealAssistant, { once: true });
    window.addEventListener("scroll", revealAssistant, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", revealAssistant);
      window.removeEventListener("keydown", revealAssistant);
      window.removeEventListener("scroll", revealAssistant);
    };
  }, [setGesaReady]);

  // Animasi reveal untuk setiap section utama.
  useSectionReveal(view, location.pathname, location.search, selected);

  // Sinkronkan produk aktif dengan URL. useLayoutEffect dipakai agar produk lama,
  // beranda, atau halaman lain tidak sempat terlihat ketika route berubah.
  useLayoutEffect(() => {
    if (!routeParams.id) {
      setSelected(null);
      return;
    }

    if (products.length === 0) return;

    // ID ada di akhir slug setelah dash terakhir (mis: "kahf-bright-aminogel-p3" → "p3").
    // Coba match full param dulu untuk kompatibilitas URL lama /produk/p3.
    let match = products.find((product) => product.id === routeParams.id);

    if (!match) {
      match = products.find(
        (product) => `${toSlug(product.name)}-${product.id}` === routeParams.id
      );
    }

    if (!match) {
      const parts = routeParams.id.split("-");
      const possibleId = parts[parts.length - 1];
      match = products.find((product) => product.id === possibleId);

      if (!match && parts.length >= 2) {
        const possibleId2 = parts.slice(-2).join("-");
        match = products.find((product) => product.id === possibleId2);
      }
    }

    setSelected(match || null);
  }, [routeParams.id, products, setSelected]);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [openNavMenu, setOpenNavMenu] = useState(null);
  const [openMobileNav, setOpenMobileNav] = useState(null);

  // Semua handler navigasi storefront (buka/tutup produk, katalog, ulasan, FAQ,
  // blog, section) diekstrak ke hook. Objek dependency memberi state & setter.
  const {
    openProduct,
    closeProduct,
    openAllProducts,
    closeCatalogPage,
    closeReviewsPage,
    closeFaqPage,
    closeSkinQuizPage,
    scrollToSection,
    openCatalogCategory,
    openReviewsPage,
    openReviewFormFromNav,
    openFaqPage,
    openSkinQuizPage,
    openBlogCategory,
    openBlogPost,
  } = useStorefrontNavigation({
    navigate,
    location,
    route,
    locale,
    routeInfo,
    isProductPage,
    isCatalogPage,
    isReviewsPage,
    isFaqPage,
    navigateWithRouteTransition,
    setSelected,
    setView,
    setOpenNavMenu,
    setOpenMobileNav,
    setShowMobileMenu,
  });

  const [activeCategory, setActiveCategory] = useState("semua");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    if (isCatalogPage) {
      setActiveCategory(routeCategoryId);
      setSortBy("default");
    }
  }, [isCatalogPage, routeCategoryId]);

  const mobileActiveGroup = (() => {
    if (isCatalogPage || isProductPage) return "catalog";
    if (isReviewsPage) return "reviews";
    if (isFaqPage || isSkinQuizPage) return "more";
    if (["blog", "blogCategory", "blogDetail"].includes(routeInfo.key)) return "articles";

    const activeHash = internalSectionId(locale, location.hash);
    if (activeHash === "promo") return "promo";
    if (activeHash === "tentang") return "about";
    if (["lacak", "faq", "kontak"].includes(activeHash)) return "more";
    return null;
  })();

  useEffect(() => {
    if (!showMobileMenu) {
      setOpenNavMenu(null);
      setOpenMobileNav(null);
      return undefined;
    }

    const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;
    if (!isMobileViewport) return undefined;

    setOpenMobileNav(mobileActiveGroup);

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [showMobileMenu, mobileActiveGroup]);

  useEffect(() => {
    initAnalytics();
  }, []);

  // Navigasi section beranda memakai hash bersih (mis. /#promo) + koreksi posisi
  // setelah produk selesai dimuat.
  useHashSectionScroll(locale, location, productsLoading);

  const latestNavPost = blogPosts.find(isBlogPublic) || blogPosts[0] || null;

  return (
    <StorefrontView
      isFaqPage={isFaqPage}
      isSkinQuizPage={isSkinQuizPage}
      isReviewsPage={isReviewsPage}
      showHomeReturnTransition={showHomeReturnTransition}
      routeTransition={routeTransition}
      t={t}
      isFlowPage={isFlowPage}
      isCatalogPage={isCatalogPage}
      closeCatalogPage={closeCatalogPage}
      closeReviewsPage={closeReviewsPage}
      closeFaqPage={closeFaqPage}
      closeSkinQuizPage={closeSkinQuizPage}
      user={user}
      customer={customer}
      setShowCustomerAccount={setShowCustomerAccount}
      featureFlags={featureFlags}
      view={view}
      setView={setView}
      showMobileMenu={showMobileMenu}
      setShowMobileMenu={setShowMobileMenu}
      showSearch={showSearch}
      setShowSearch={setShowSearch}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      products={products}
      openProduct={openProduct}
      openNavMenu={openNavMenu}
      setOpenNavMenu={setOpenNavMenu}
      openCatalogCategory={openCatalogCategory}
      scrollToSection={scrollToSection}
      openReviewsPage={openReviewsPage}
      openReviewFormFromNav={openReviewFormFromNav}
      openBlogCategory={openBlogCategory}
      openBlogPost={openBlogPost}
      openFaqPage={openFaqPage}
      openSkinQuizPage={openSkinQuizPage}
      handlePushSubscribe={handlePushSubscribe}
      pushState={pushState}
      pushToast={pushToast}
      latestNavPost={latestNavPost}
      wishlist={wishlist}
      cartCount={cartCount}
      setShowNotifPanel={setShowNotifPanel}
      setShowWishlist={setShowWishlist}
      setShowCart={setShowCart}
      showNotifPanel={showNotifPanel}
      notifications={notifications}
      notifsLoading={notifsLoading}
      readNotifIds={readNotifIds}
      setReadNotifIds={setReadNotifIds}
      unreadCount={unreadCount}
      openNotifPanel={openNotifPanel}
      hideNotificationLocally={hideNotificationLocally}
      clearAllNotifications={clearAllNotifications}
      adminTapCount={adminTapCount}
      setAdminTapCount={setAdminTapCount}
      adminTapTimer={adminTapTimer}
      setShowLogin={setShowLogin}
      openMobileNav={openMobileNav}
      setOpenMobileNav={setOpenMobileNav}
      mobileActiveGroup={mobileActiveGroup}
      isProductPage={isProductPage}
      selected={selected}
      addToCart={addToCart}
      closeProduct={closeProduct}
      detailShared={detailShared}
      route={route}
      setDetailShared={setDetailShared}
      productsLoading={productsLoading}
      navigate={navigate}
      activeCategory={activeCategory}
      sortBy={sortBy}
      setSortBy={setSortBy}
      toggleWishlist={toggleWishlist}
      openAllProducts={openAllProducts}
      location={location}
      SkinQuizPage={SkinQuizPage}
      locale={locale}
      flashSale={flashSale}
      flashSaleRemainingMs={flashSaleRemainingMs}
      coupons={coupons}
      blogPosts={blogPosts}
      cart={cart}
      setCart={setCart}
      showWishlist={showWishlist}
      WishlistDrawer={WishlistDrawer}
      addWishlistItemsToCart={addWishlistItemsToCart}
      showCart={showCart}
      CartDrawer={CartDrawer}
      changeQty={changeQty}
      setShowCheckout={setShowCheckout}
      showLogin={showLogin}
      LoginModal={LoginModal}
      closeDialog={closeDialog}
      showCustomerAccount={showCustomerAccount}
      CustomerAccountModal={CustomerAccountModal}
      accountPageMode={accountPageMode}
      pendingReferralCode={pendingReferralCode}
      setPendingReferralCode={setPendingReferralCode}
      showCheckout={showCheckout}
      CheckoutModal={CheckoutModal}
      handleCheckoutConfirm={handleCheckoutConfirm}
      toasts={toasts}
      gesaReady={gesaReady}
      GesaChat={GesaChat}
      gesaCompact={gesaCompact}
    />
  );
}

export function CatalogPage() {
  useCatalogPageScroll();
  return <App />;
}
export function ReviewsPage() {
  useReviewsPageScroll();
  return <App />;
}
export function FaqPage() {
  useFaqPageScroll();
  return <App />;
}
