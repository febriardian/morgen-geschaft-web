import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { usePageRouteTransition } from "./hooks/usePageRouteTransition.js";
import { useStorefrontDialogs } from "./hooks/useStorefrontDialogs.jsx";
import { useProducts, useCoupons, useBlogPosts } from "./hooks/useFirestoreData.js";
import { useAuthSession } from "./features/auth/AuthSessionProvider.jsx";
import { useNotifications } from "./hooks/useNotifications.js";
import { useCart } from "./hooks/useCart.js";
import { useFlashSale } from "./hooks/useFlashSale.js";
import { useFeatureFlags } from "./hooks/useFeatureFlags.js";
import {
  useGesaCompact,
  useHomeReturnTransition,
  useProductPageScrollReset,
  useScrollRestoration,
} from "./hooks/useStorefrontEffects.js";
import {
  getReferralCodeFromSearch,
  readPendingReferralCode,
  savePendingReferralCode,
} from "./utils/referral.js";
import { useLocale } from "./i18n/LocaleContext.jsx";
import { localizeRecord, parseLocalizedPath } from "./i18n/locale.js";

export function useStorefront() {
  const { locale, route, t } = useLocale();

  const { products: rawProducts, productsLoading } = useProducts();

  const rawCoupons = useCoupons();

  const { user, customer } = useAuthSession();

  const featureFlags = useFeatureFlags();

  const rawBlogPosts = useBlogPosts(user);

  const {
    products: saleProducts,
    flashSale,
    remainingMs: flashSaleRemainingMs,
  } = useFlashSale(rawProducts);

  const products = useMemo(
    () => saleProducts.map((product) => localizeRecord(product, locale, "product")),
    [saleProducts, locale]
  );

  const coupons = useMemo(
    () => rawCoupons.map((coupon) => localizeRecord(coupon, locale, "coupon")),
    [rawCoupons, locale]
  );

  const blogPosts = useMemo(
    () => rawBlogPosts.map((post) => localizeRecord(post, locale, "blog")),
    [rawBlogPosts, locale]
  );

  const {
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
  } = useCart(products);

  const notifState = useNotifications(user, customer);

  const {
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
  } = notifState;

  const [selected, setSelected] = useState(null);

  const [detailShared, setDetailShared] = useState(false);

  const [adminTapCount, setAdminTapCount] = useState(0);

  const adminTapTimer = useState(null);

  const routeParams = useParams();

  const navigate = useNavigate();

  const location = useLocation();

  const { activeDialog, backgroundLocation, openDialog, closeDialog } = useStorefrontDialogs();

  const view = activeDialog === "admin" && user ? "admin" : "store";

  const showLogin = activeDialog === "admin" && !user;

  const showCustomerAccount = activeDialog === "account";

  const showCheckout = activeDialog === "checkout";

  const accountPageMode = showCustomerAccount && (Boolean(customer?.uid) || !backgroundLocation);

  const isFlowPage = showCheckout || showLogin || accountPageMode;

  const setShowLogin = (open) => (open ? openDialog("admin") : closeDialog());

  const setShowCustomerAccount = (open) => (open ? openDialog("account") : closeDialog());

  const setShowCheckout = (open) => (open ? openDialog("checkout") : closeDialog());

  const setView = (nextView) => {
    if (nextView === "admin") openDialog("admin");
    else if (activeDialog === "admin") navigate(route("home"));
  };

  const [pendingReferralCode, setPendingReferralCode] = useState(
    () => getReferralCodeFromSearch(window.location.search) || readPendingReferralCode()
  );

  const routeInfo = parseLocalizedPath(location.pathname);

  const { routeTransition, navigateWithRouteTransition } = usePageRouteTransition(
    location,
    navigate
  );

  const showHomeReturnTransition = useHomeReturnTransition(routeInfo.key, location);

  useEffect(() => {
    if (!featureFlags.customerAccounts || !featureFlags.referral) return;
    const referralCode = getReferralCodeFromSearch(location.search);
    if (!referralCode) return;

    setPendingReferralCode(savePendingReferralCode(referralCode));
    const nextSearch = new URLSearchParams(location.search);
    nextSearch.delete("ref");
    navigate(
      {
        pathname: route("account"),
      },
      {
        replace: true,
        state: {
          storefrontBackground: {
            ...location,
            search: nextSearch.toString() ? `?${nextSearch.toString()}` : "",
          },
        },
      }
    );
  }, [featureFlags.customerAccounts, featureFlags.referral, location, navigate, route]);

  const isProductPage = routeInfo.key === "product";

  const isCatalogPage = routeInfo.key === "catalog";

  const isReviewsPage = routeInfo.key === "reviews";

  const isFaqPage = routeInfo.key === "faq";

  const isSkinQuizPage = routeInfo.key === "skinQuiz";

  const routeCategoryId = routeInfo.params?.categoryId || "semua";

  useProductPageScrollReset(isProductPage, location.key, routeParams.id, selected?.id);

  useScrollRestoration(location, productsLoading, blogPosts.length);

  const gesaCompact = useGesaCompact(location.pathname, location.search, view);

  const [gesaReady, setGesaReady] = useState(false);
  return {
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
  };
}
