import { StorefrontDialogs } from "./StorefrontDialogs.jsx";
import { CartToasts } from "../cart/CartToasts.jsx";
import React from "react";
import { APP_GLOBAL_STYLES, APP_REVEAL_STYLES } from "../../styles/appStyles.js";
import { APP_ANIMATION_STYLES } from "../../styles/animations.js";
import { StandaloneStoreFooter } from "./StandaloneStoreFooter.jsx";
import { StoreHeader } from "./StoreHeader.jsx";
import { MobileDrawer } from "./MobileDrawer.jsx";
import { ErrorBoundary } from "../shared/ErrorBoundaries.jsx";
import { PrivacyNotice } from "../shared/PrivacyNotice.jsx";
import {
  HomeReturnTransition,
  PageRouteTransition,
  SimpleBackHeader,
} from "../shared/Transitions.jsx";
import { CatalogSection } from "../../features/catalog/Catalog.jsx";
import { ProductDetailPage } from "../../features/catalog/ProductDetailPage.jsx";
import { FaqSection } from "../../features/home/HomeSections.jsx";
import { HomeContent } from "../../features/home/HomeContent.jsx";
import { TestimoniSection } from "../../features/reviews/Reviews.jsx";
import { formatIDR, toSlug } from "../../utils/general.js";

export function StorefrontView({
  isFaqPage,
  isSkinQuizPage,
  isReviewsPage,
  showHomeReturnTransition,
  routeTransition,
  t,
  isFlowPage,
  isCatalogPage,
  closeCatalogPage,
  closeReviewsPage,
  closeFaqPage,
  closeSkinQuizPage,
  user,
  customer,
  setShowCustomerAccount,
  featureFlags,
  view,
  setView,
  showMobileMenu,
  setShowMobileMenu,
  showSearch,
  setShowSearch,
  searchQuery,
  setSearchQuery,
  products,
  openProduct,
  openNavMenu,
  setOpenNavMenu,
  openCatalogCategory,
  scrollToSection,
  openReviewsPage,
  openReviewFormFromNav,
  openBlogCategory,
  openBlogPost,
  openFaqPage,
  openSkinQuizPage,
  handlePushSubscribe,
  pushState,
  pushToast,
  latestNavPost,
  wishlist,
  cartCount,
  setShowNotifPanel,
  setShowWishlist,
  setShowCart,
  showNotifPanel,
  notifications,
  notifsLoading,
  readNotifIds,
  setReadNotifIds,
  unreadCount,
  openNotifPanel,
  hideNotificationLocally,
  clearAllNotifications,
  adminTapCount,
  setAdminTapCount,
  adminTapTimer,
  setShowLogin,
  openMobileNav,
  setOpenMobileNav,
  mobileActiveGroup,
  isProductPage,
  selected,
  addToCart,
  closeProduct,
  detailShared,
  route,
  setDetailShared,
  productsLoading,
  navigate,
  activeCategory,
  sortBy,
  setSortBy,
  toggleWishlist,
  openAllProducts,
  location,
  SkinQuizPage,
  locale,
  flashSale,
  flashSaleRemainingMs,
  coupons,
  blogPosts,
  cart,
  setCart,
  showWishlist,
  WishlistDrawer,
  addWishlistItemsToCart,
  showCart,
  CartDrawer,
  changeQty,
  setShowCheckout,
  showLogin,
  LoginModal,
  closeDialog,
  showCustomerAccount,
  CustomerAccountModal,
  accountPageMode,
  pendingReferralCode,
  setPendingReferralCode,
  showCheckout,
  CheckoutModal,
  handleCheckoutConfirm,
  toasts,
  gesaReady,
  GesaChat,
  gesaCompact,
}) {
  return (
    <ErrorBoundary>
      <div
        className={isFaqPage || isSkinQuizPage || isReviewsPage ? "support-page-layout" : undefined}
        style={{ fontFamily: "'Work Sans', sans-serif", background: "#F6F1E7", minHeight: "100vh" }}
      >
        <HomeReturnTransition visible={showHomeReturnTransition} />
        <PageRouteTransition visible={routeTransition.visible} label={routeTransition.label} />
        <style>{APP_GLOBAL_STYLES}</style>

        {/* Skip navigation */}
        <a
          href="#katalog"
          style={{
            position: "absolute",
            left: "-9999px",
            top: "auto",
            width: "1px",
            height: "1px",
            overflow: "hidden",
          }}
          onFocus={(e) => {
            e.target.style.position = "fixed";
            e.target.style.left = "16px";
            e.target.style.top = "8px";
            e.target.style.width = "auto";
            e.target.style.height = "auto";
            e.target.style.zIndex = 9999;
            e.target.style.background = "#1F2E22";
            e.target.style.color = "#F6F1E7";
            e.target.style.padding = "8px 16px";
            e.target.style.fontSize = "13px";
            e.target.style.fontFamily = "'Work Sans', sans-serif";
            e.target.style.textDecoration = "none";
          }}
          onBlur={(e) => {
            e.target.style.position = "absolute";
            e.target.style.left = "-9999px";
            e.target.style.width = "1px";
            e.target.style.height = "1px";
          }}
        >
          {t("Langsung ke katalog", "Skip to catalog")}
        </a>
        {/* Header */}
        {!isFlowPage && (isCatalogPage || isReviewsPage || isFaqPage || isSkinQuizPage) && (
          <SimpleBackHeader
            onBack={
              isCatalogPage
                ? closeCatalogPage
                : isReviewsPage
                  ? closeReviewsPage
                  : isFaqPage
                    ? closeFaqPage
                    : closeSkinQuizPage
            }
          />
        )}

        {!isFlowPage && !isCatalogPage && !isReviewsPage && !isFaqPage && !isSkinQuizPage && (
          <StoreHeader
            user={user}
            customer={customer}
            onOpenCustomerAccount={() => setShowCustomerAccount(true)}
            customerAccountsEnabled={featureFlags.customerAccounts}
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
            pushMessage={pushToast}
            latestNavPost={latestNavPost}
            wishlist={wishlist}
            cartCount={cartCount}
            onOpenWishlist={() => {
              setShowNotifPanel(false);
              setShowWishlist(true);
            }}
            onOpenCart={() => {
              setShowNotifPanel(false);
              setShowCart(true);
            }}
            showNotifPanel={showNotifPanel}
            setShowNotifPanel={setShowNotifPanel}
            notifications={notifications}
            notifsLoading={notifsLoading}
            readNotifIds={readNotifIds}
            setReadNotifIds={setReadNotifIds}
            unreadCount={unreadCount}
            openNotifPanel={() => {
              setShowWishlist(false);
              setShowCart(false);
              openNotifPanel();
            }}
            onHideNotification={hideNotificationLocally}
            onClearAll={clearAllNotifications}
            adminTapCount={adminTapCount}
            setAdminTapCount={setAdminTapCount}
            adminTapTimer={adminTapTimer}
            setShowLogin={setShowLogin}
          />
        )}

        <MobileDrawer
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
          openMobileNav={openMobileNav}
          setOpenMobileNav={setOpenMobileNav}
          mobileActiveGroup={mobileActiveGroup}
          openCatalogCategory={openCatalogCategory}
          scrollToSection={scrollToSection}
          openReviewsPage={openReviewsPage}
          openReviewFormFromNav={openReviewFormFromNav}
          openBlogCategory={openBlogCategory}
          openFaqPage={openFaqPage}
          openSkinQuizPage={openSkinQuizPage}
          handlePushSubscribe={handlePushSubscribe}
          pushState={pushState}
        />

        {isFlowPage ? null : isProductPage ? (
          selected ? (
            <ProductDetailPage
              product={selected}
              products={products}
              onAdd={addToCart}
              onBack={closeProduct}
              onOpen={openProduct}
              shared={detailShared}
              onShare={() => {
                const productUrl = `${window.location.origin}${route("product", { id: `${toSlug(selected.name)}-${selected.id}` })}`;
                const text = `${selected.name} — ${formatIDR(selected.price)}\n${selected.blurb}\n\n${t("Lihat produk", "View product")}: ${productUrl}`;
                if (navigator.share) {
                  navigator.share({ title: selected.name, text, url: productUrl });
                } else {
                  navigator.clipboard.writeText(text).catch(() => {});
                  setDetailShared(true);
                  setTimeout(() => setDetailShared(false), 2000);
                }
              }}
            />
          ) : (
            <main className="product-route-state" aria-live="polite" aria-busy={productsLoading}>
              {productsLoading ? (
                <div className="product-route-skeleton" aria-label="Memuat detail produk">
                  <div className="product-route-skeleton-media" />
                  <div className="product-route-skeleton-copy">
                    <span />
                    <strong />
                    <strong className="is-short" />
                    <p />
                    <p className="is-short" />
                    <b />
                    <button type="button" disabled />
                  </div>
                </div>
              ) : (
                <div className="product-route-not-found">
                  <p>PRODUK TIDAK DITEMUKAN</p>
                  <h1>Produk yang kamu cari tidak tersedia.</h1>
                  <span>Link mungkin sudah berubah atau produknya telah dihapus dari katalog.</span>
                  <button type="button" onClick={() => navigate(route("catalog"))}>
                    Kembali ke katalog
                  </button>
                </div>
              )}
            </main>
          )
        ) : isCatalogPage ? (
          <>
            <CatalogSection
              products={products}
              productsLoading={productsLoading}
              mode="page"
              activeCategory={activeCategory}
              onCategoryChange={openCatalogCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onAdd={addToCart}
              onOpen={openProduct}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
              onViewAll={openAllProducts}
              onBack={closeCatalogPage}
            />
            <StandaloneStoreFooter />
          </>
        ) : isReviewsPage ? (
          <>
            <TestimoniSection
              products={products}
              isAdmin={!!user}
              pageMode
              openFormOnMount={Boolean(location.state?.openReviewForm)}
            />
            <StandaloneStoreFooter />
          </>
        ) : isFaqPage ? (
          <>
            <FaqSection pageMode />
            <StandaloneStoreFooter />
          </>
        ) : isSkinQuizPage ? (
          <>
            <React.Suspense
              fallback={
                <div
                  style={{
                    minHeight: "60vh",
                    display: "grid",
                    placeItems: "center",
                    color: "#6B6558",
                  }}
                >
                  {t("Menyiapkan kuis tipe kulit...", "Preparing skin type quiz...")}
                </div>
              }
            >
              <SkinQuizPage
                products={products}
                productsLoading={productsLoading}
                onAdd={addToCart}
                onOpen={(product, quizSession) =>
                  openProduct(product, {
                    skinQuizSession: quizSession,
                    skinQuizReturnState: location.state,
                  })
                }
                onBrowseCatalog={() => openCatalogCategory("semua")}
                session={location.state?.quizSession}
              />
            </React.Suspense>
            <StandaloneStoreFooter />
          </>
        ) : (
          <HomeContent
            locale={locale}
            route={route}
            navigate={navigate}
            location={location}
            products={products}
            productsLoading={productsLoading}
            flashSale={flashSale}
            flashSaleRemainingMs={flashSaleRemainingMs}
            coupons={coupons}
            blogPosts={blogPosts}
            user={user}
            wishlist={wishlist}
            cart={cart}
            setCart={setCart}
            setShowCart={setShowCart}
            pushState={pushState}
            handlePushSubscribe={handlePushSubscribe}
            addToCart={addToCart}
            toggleWishlist={toggleWishlist}
            openProduct={openProduct}
            openAllProducts={openAllProducts}
            closeCatalogPage={closeCatalogPage}
            openCatalogCategory={openCatalogCategory}
            openReviewsPage={openReviewsPage}
            openFaqPage={openFaqPage}
            openBlogCategory={openBlogCategory}
            openBlogPost={openBlogPost}
            scrollToSection={scrollToSection}
            setSortBy={setSortBy}
            featureFlags={featureFlags}
          />
        )}

        {/* Detail produk sekarang punya halaman sendiri di /produk/:id */}

        <StorefrontDialogs
          showWishlist={showWishlist}
          WishlistDrawer={WishlistDrawer}
          setShowWishlist={setShowWishlist}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          addToCart={addToCart}
          addWishlistItemsToCart={addWishlistItemsToCart}
          scrollToSection={scrollToSection}
          showCart={showCart}
          CartDrawer={CartDrawer}
          setShowCart={setShowCart}
          cart={cart}
          changeQty={changeQty}
          setShowCheckout={setShowCheckout}
          showLogin={showLogin}
          LoginModal={LoginModal}
          closeDialog={closeDialog}
          showCustomerAccount={showCustomerAccount}
          CustomerAccountModal={CustomerAccountModal}
          accountPageMode={accountPageMode}
          customer={customer}
          pendingReferralCode={pendingReferralCode}
          setPendingReferralCode={setPendingReferralCode}
          setShowCustomerAccount={setShowCustomerAccount}
          products={products}
          setCart={setCart}
          featureFlags={featureFlags}
          showCheckout={showCheckout}
          productsLoading={productsLoading}
          navigate={navigate}
          route={route}
          t={t}
          CheckoutModal={CheckoutModal}
          handleCheckoutConfirm={handleCheckoutConfirm}
          coupons={coupons}
        />

        {/* Toast notifications */}
        <CartToasts toasts={toasts} setShowCart={setShowCart} />

        <style>{APP_REVEAL_STYLES}</style>
        <style>{APP_ANIMATION_STYLES}</style>
        <div className="mg-scroll-progress" aria-hidden="true" />

        <PrivacyNotice />

        {gesaReady &&
          view !== "admin" &&
          !showCart &&
          !showCheckout &&
          !showWishlist &&
          !showNotifPanel &&
          !showCustomerAccount &&
          !showLogin &&
          !showMobileMenu && (
            <React.Suspense fallback={null}>
              <GesaChat compact={gesaCompact} locale={locale} />
            </React.Suspense>
          )}
      </div>
    </ErrorBoundary>
  );
}
