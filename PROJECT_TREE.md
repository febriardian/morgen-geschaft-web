# Morgen Geschäft — Project Tree

Dokumen ini dibuat otomatis untuk membantu memantau perubahan struktur project.

- Terakhir diperbarui: `2027-01-02T01:34:45.188Z`
- Jumlah file yang dipantau: **550**
- Jumlah folder yang ditampilkan: **65**
- Folder runtime, dependency, build, backup, log, upload, cache, serta file rahasia `.env` tidak ditampilkan.
- Folder `frontend/photos` diringkas pada tree, tetapi seluruh file gambarnya tetap dipantau oleh snapshot.

## Struktur project

```text
Morgen Geschaft Project/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── config.yml
│   │   └── feature_request.yml
│   ├── workflows/
│   │   └── ci.yml
│   ├── dependabot.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── .pdk/
│   ├── runtime/
│   │   ├── artifacts.mjs
│   │   └── fs-safe.mjs
│   ├── standards/
│   │   ├── ai-efficiency.md
│   │   ├── architecture.md
│   │   ├── artifacts.md
│   │   ├── code-quality.md
│   │   ├── database.md
│   │   ├── deployment.md
│   │   ├── documentation.md
│   │   ├── git.md
│   │   ├── index.md
│   │   ├── performance.md
│   │   ├── security.md
│   │   └── testing.md
│   ├── artifacts.json
│   ├── artifacts.mjs
│   ├── project.json
│   ├── rules.md
│   └── stack.md
├── assets/
│   └── logo.webp
├── backend/
│   ├── config/
│   │   └── ecosystem.config.cjs
│   ├── scripts/
│   │   ├── admin-claims.js
│   │   ├── admin-mfa.js
│   │   ├── biteship-setup.js
│   │   ├── firestore-backup-json.js
│   │   └── firestore-restore-emulator.mjs
│   ├── src/
│   │   ├── config/
│   │   │   ├── contentSecurityPolicy.js
│   │   │   ├── firebaseAdmin.js
│   │   │   └── serveFrontend.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── rateLimiter.js
│   │   │   └── sslRedirect.js
│   │   ├── routes/
│   │   │   ├── admin.js
│   │   │   ├── adminAccess.js
│   │   │   ├── adminReturns.js
│   │   │   ├── analytics.js
│   │   │   ├── biteshipWebhook.js
│   │   │   ├── chat.js
│   │   │   ├── checkout.js
│   │   │   ├── checkoutPricing.js
│   │   │   ├── customerAccount.js
│   │   │   ├── customerAuth.js
│   │   │   ├── customerReturns.js
│   │   │   ├── featureFlags.js
│   │   │   ├── flashSales.js
│   │   │   ├── health.js
│   │   │   ├── orders.js
│   │   │   ├── paymentNotifications.js
│   │   │   ├── products.js
│   │   │   ├── promotions.js
│   │   │   ├── publicContent.js
│   │   │   ├── returnRouteHelpers.js
│   │   │   ├── returns.js
│   │   │   ├── seo.js
│   │   │   ├── seoPages.js
│   │   │   └── shipping.js
│   │   ├── services/
│   │   │   ├── email/
│   │   │   │   ├── invoiceEmail.js
│   │   │   │   ├── invoiceLayout.js
│   │   │   │   ├── invoicePdf.js
│   │   │   │   └── invoiceSupport.js
│   │   │   ├── abandonedCart.js
│   │   │   ├── adminAccess.js
│   │   │   ├── biteshipWebhook.js
│   │   │   ├── biteshipWebhookUtils.js
│   │   │   ├── checkoutCleanup.js
│   │   │   ├── checkoutStock.js
│   │   │   ├── email.js
│   │   │   ├── featureFlags.js
│   │   │   ├── flashSales.js
│   │   │   ├── funnelAnalytics.js
│   │   │   ├── gesaKnowledge.js
│   │   │   ├── gesaPrompt.js
│   │   │   ├── imageCdn.js
│   │   │   ├── logger.js
│   │   │   ├── loyalty.js
│   │   │   ├── midtrans.js
│   │   │   ├── notifications.js
│   │   │   ├── orders.js
│   │   │   ├── photoModeration.js
│   │   │   ├── pricing.js
│   │   │   ├── redis.js
│   │   │   ├── returnRequests.js
│   │   │   ├── sentry.js
│   │   │   ├── shipping.js
│   │   │   ├── shippingQuote.js
│   │   │   ├── stockAlert.js
│   │   │   └── whatsapp.js
│   │   ├── utils/
│   │   │   ├── customerSecurity.js
│   │   │   ├── imageType.js
│   │   │   ├── index.js
│   │   │   ├── security.js
│   │   │   └── webhookIp.js
│   │   └── server.js
│   ├── storage/
│   ├── tests/
│   │   ├── adminAccess.test.js
│   │   ├── checkout.test.js
│   │   ├── cloudinary.test.js
│   │   ├── contentSecurityPolicy.test.js
│   │   ├── customer-security.test.js
│   │   ├── flashSales.test.js
│   │   ├── invoicePdf.test.js
│   │   ├── publicContent.test.js
│   │   ├── regression.test.js
│   │   ├── returns.test.js
│   │   ├── security-logic.test.js
│   │   ├── security.test.js
│   │   ├── shipping.test.js
│   │   ├── smtp.test.js
│   │   └── unit.test.js
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── package-lock.json
│   └── package.json
├── docs/
│   ├── frontend/
│   │   ├── DESIGN_SYSTEM.md
│   │   └── SEO.md
│   ├── infrastructure/
│   │   ├── LOCAL_SETUP.md
│   │   ├── RUMAHWEB_DEPLOY.md
│   │   ├── SEBELUM_DEPLOY.md
│   │   ├── SESUDAH_DEPLOY.md
│   │   └── SETUP.md
│   ├── integrations/
│   │   ├── EMAIL.md
│   │   └── GESA.md
│   ├── API_REFERENCE.md
│   ├── ARCHITECTURE.md
│   ├── CONFIGURATION.md
│   ├── DEVELOPMENT.md
│   ├── PROJECT_GUIDE.md
│   ├── README.md
│   ├── SYSTEM_DESIGN.md
│   └── USAGE.md
├── firebase/
│   ├── firestore.indexes.json
│   └── firestore.rules
├── frontend/
│   ├── config/
│   │   ├── apiProxy.js
│   │   ├── postcss.config.js
│   │   ├── tailwind.config.js
│   │   └── vite.config.js
│   ├── e2e/
│   │   └── checkout.spec.js
│   ├── photos/ (25 files)
│   ├── public/
│   │   ├── hero/
│   │   │   ├── product-6-640.webp
│   │   │   ├── product-6-960.webp
│   │   │   ├── product-55-640.webp
│   │   │   ├── product-55-960.webp
│   │   │   ├── product-80-640.webp
│   │   │   └── product-80-960.webp
│   │   ├── icons/
│   │   │   ├── icon-192.png
│   │   │   └── icon-512.png
│   │   ├── marketplace-icons/
│   │   │   └── shopee.webp
│   │   ├── photos/
│   │   │   └── thumbs/
│   │   │       ├── product-1-320.webp
│   │   │       ├── product-1-640.webp
│   │   │       ├── product-1-960.webp
│   │   │       ├── product-3-320.webp
│   │   │       ├── product-3-640.webp
│   │   │       ├── product-3-960.webp
│   │   │       ├── product-6-320.webp
│   │   │       ├── product-6-640.webp
│   │   │       ├── product-6-960.webp
│   │   │       ├── product-12-320.webp
│   │   │       ├── product-12-640.webp
│   │   │       ├── product-12-960.webp
│   │   │       ├── product-15-320.webp
│   │   │       ├── product-15-640.webp
│   │   │       ├── product-15-960.webp
│   │   │       ├── product-17-320.webp
│   │   │       ├── product-17-640.webp
│   │   │       ├── product-17-960.webp
│   │   │       ├── product-26-320.webp
│   │   │       ├── product-26-640.webp
│   │   │       ├── product-26-960.webp
│   │   │       ├── product-36-320.webp
│   │   │       ├── product-36-640.webp
│   │   │       ├── product-36-960.webp
│   │   │       ├── product-42-320.webp
│   │   │       ├── product-42-640.webp
│   │   │       ├── product-42-960.webp
│   │   │       ├── product-43-320.webp
│   │   │       ├── product-43-640.webp
│   │   │       ├── product-43-960.webp
│   │   │       ├── product-55-320.webp
│   │   │       ├── product-55-640.webp
│   │   │       ├── product-55-960.webp
│   │   │       ├── product-60-320.webp
│   │   │       ├── product-60-640.webp
│   │   │       ├── product-60-960.webp
│   │   │       ├── product-68-320.webp
│   │   │       ├── product-68-640.webp
│   │   │       ├── product-68-960.webp
│   │   │       ├── product-71-320.webp
│   │   │       ├── product-71-640.webp
│   │   │       ├── product-71-960.webp
│   │   │       ├── product-75-320.webp
│   │   │       ├── product-75-640.webp
│   │   │       ├── product-75-960.webp
│   │   │       ├── product-79-320.webp
│   │   │       ├── product-79-640.webp
│   │   │       ├── product-79-960.webp
│   │   │       ├── product-80-320.webp
│   │   │       ├── product-80-640.webp
│   │   │       ├── product-80-960.webp
│   │   │       ├── product-83-320.webp
│   │   │       ├── product-83-640.webp
│   │   │       ├── product-83-960.webp
│   │   │       ├── product-85-320.webp
│   │   │       ├── product-85-640.webp
│   │   │       └── product-85-960.webp
│   │   ├── android-chrome-192x192.png
│   │   ├── android-chrome-512x512.png
│   │   ├── apple-touch-icon.png
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── manifest.json
│   │   ├── maskot-88.webp
│   │   ├── maskot-full-144.webp
│   │   ├── maskot-full.png
│   │   ├── maskot.png
│   │   ├── robots.txt
│   │   └── service-worker.js
│   ├── scripts/
│   │   ├── convert-webp.js
│   │   └── generate-favicons.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── cart/
│   │   │   │   └── CartToasts.jsx
│   │   │   ├── layout/
│   │   │   │   ├── DesktopNav.jsx
│   │   │   │   ├── FlowPage.css
│   │   │   │   ├── FlowPage.jsx
│   │   │   │   ├── MobileDrawer.jsx
│   │   │   │   ├── NotificationPanel.jsx
│   │   │   │   ├── StandaloneStoreFooter.jsx
│   │   │   │   ├── StoreFooter.jsx
│   │   │   │   ├── StorefrontDialogs.jsx
│   │   │   │   ├── StorefrontView.jsx
│   │   │   │   ├── StoreHeader.jsx
│   │   │   │   └── StoreNavigation.test.jsx
│   │   │   └── shared/
│   │   │       ├── ErrorBoundaries.jsx
│   │   │       ├── LanguageSwitcher.jsx
│   │   │       ├── Media.jsx
│   │   │       ├── PrivacyNotice.jsx
│   │   │       ├── Skeletons.jsx
│   │   │       └── Transitions.jsx
│   │   ├── config/
│   │   │   ├── constants.js
│   │   │   └── seedData.js
│   │   ├── features/
│   │   │   ├── admin/
│   │   │   │   ├── AdminAccessTab.css
│   │   │   │   ├── AdminAccessTab.jsx
│   │   │   │   ├── AdminAccessTab.test.jsx
│   │   │   │   ├── AdminArticleEditor.jsx
│   │   │   │   ├── AdminBlogTab.jsx
│   │   │   │   ├── AdminCouponEditor.jsx
│   │   │   │   ├── AdminDashboardTab.jsx
│   │   │   │   ├── AdminEditors.test.jsx
│   │   │   │   ├── AdminFlashSalesTab.jsx
│   │   │   │   ├── AdminFormDialog.jsx
│   │   │   │   ├── AdminForms.css
│   │   │   │   ├── AdminOrdersTab.jsx
│   │   │   │   ├── AdminPanel.jsx
│   │   │   │   ├── AdminPanelView.jsx
│   │   │   │   ├── AdminProductEditor.jsx
│   │   │   │   ├── AdminProductList.jsx
│   │   │   │   ├── AdminPushTab.jsx
│   │   │   │   ├── AdminQRDialog.jsx
│   │   │   │   ├── AdminReturnControls.jsx
│   │   │   │   ├── AdminReturnDetail.jsx
│   │   │   │   ├── AdminReturnsTab.css
│   │   │   │   ├── AdminReturnsTab.jsx
│   │   │   │   ├── AdminReviewsTab.jsx
│   │   │   │   ├── adminShared.jsx
│   │   │   │   ├── adminShared.test.jsx
│   │   │   │   ├── AdminShippingTab.jsx
│   │   │   │   ├── AdminStockNotifyTab.jsx
│   │   │   │   ├── adminUtils.js
│   │   │   │   ├── AdminWorkspace.css
│   │   │   │   ├── AdminWorkspace.jsx
│   │   │   │   ├── useAdminCoupons.js
│   │   │   │   └── useAdminProductActions.js
│   │   │   ├── auth/
│   │   │   │   ├── AuthSessionProvider.jsx
│   │   │   │   ├── AuthSessionProvider.test.jsx
│   │   │   │   ├── CustomerAccountModal.css
│   │   │   │   ├── CustomerAccountModal.jsx
│   │   │   │   ├── CustomerAccountModal.sections.css
│   │   │   │   ├── CustomerAccountModal.shell.css
│   │   │   │   ├── CustomerAccountModal.sign-in.css
│   │   │   │   ├── CustomerAccountModal.test.jsx
│   │   │   │   ├── CustomerAccountModal.workspace-details.css
│   │   │   │   ├── CustomerAccountModal.workspace.css
│   │   │   │   ├── CustomerAddressesTab.jsx
│   │   │   │   ├── CustomerBalances.jsx
│   │   │   │   ├── CustomerLoginForm.jsx
│   │   │   │   ├── CustomerOrderCard.jsx
│   │   │   │   ├── CustomerOrdersTab.jsx
│   │   │   │   ├── CustomerRewardsTab.jsx
│   │   │   │   ├── CustomerSummaryTab.jsx
│   │   │   │   ├── LoginModal.jsx
│   │   │   │   ├── LoginModal.test.jsx
│   │   │   │   └── useCustomerAccount.js
│   │   │   ├── blog/
│   │   │   │   ├── ArticleList.css
│   │   │   │   ├── ArticleListCard.jsx
│   │   │   │   ├── Blog.jsx
│   │   │   │   ├── BlogDetailPage.jsx
│   │   │   │   ├── BlogEditorialCard.jsx
│   │   │   │   ├── BlogEditorialCard.test.jsx
│   │   │   │   └── RelatedBlogPosts.jsx
│   │   │   ├── cart/
│   │   │   │   └── Cart.jsx
│   │   │   ├── catalog/
│   │   │   │   ├── BackInStockNotify.jsx
│   │   │   │   ├── Catalog.css
│   │   │   │   ├── Catalog.jsx
│   │   │   │   ├── Catalog.test.jsx
│   │   │   │   ├── CatalogFilters.jsx
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   ├── ProductDetailPage.css
│   │   │   │   ├── ProductDetailPage.details.css
│   │   │   │   ├── ProductDetailPage.jsx
│   │   │   │   ├── ProductDetailPage.overview.css
│   │   │   │   ├── ProductDetailPage.test.jsx
│   │   │   │   ├── productDetails.js
│   │   │   │   ├── ProductQRModal.jsx
│   │   │   │   ├── ProductReviews.css
│   │   │   │   ├── ProductReviews.jsx
│   │   │   │   ├── ProductReviews.test.jsx
│   │   │   │   ├── SearchDropdown.jsx
│   │   │   │   ├── useCatalogProducts.js
│   │   │   │   └── useCatalogProducts.test.js
│   │   │   ├── checkout/
│   │   │   │   ├── CheckoutChannelStep.jsx
│   │   │   │   ├── CheckoutContactFields.jsx
│   │   │   │   ├── CheckoutDiscounts.jsx
│   │   │   │   ├── CheckoutEntryState.jsx
│   │   │   │   ├── CheckoutModal.css
│   │   │   │   ├── CheckoutModal.jsx
│   │   │   │   ├── CheckoutModal.page.css
│   │   │   │   ├── CheckoutModal.shipping.css
│   │   │   │   ├── CheckoutModal.test.jsx
│   │   │   │   ├── CheckoutOrderSummary.jsx
│   │   │   │   ├── CheckoutPaymentReceipt.jsx
│   │   │   │   ├── CheckoutPaymentStatus.jsx
│   │   │   │   ├── CheckoutRewards.jsx
│   │   │   │   ├── CheckoutShippingOptions.jsx
│   │   │   │   ├── CheckoutShippingStep.jsx
│   │   │   │   ├── CheckoutSummaryStep.jsx
│   │   │   │   ├── checkoutTransaction.js
│   │   │   │   ├── useCheckoutCustomer.js
│   │   │   │   ├── useCheckoutCustomer.test.js
│   │   │   │   ├── useCheckoutDiscounts.js
│   │   │   │   ├── useCheckoutPayment.js
│   │   │   │   ├── useCheckoutShipping.js
│   │   │   │   └── useCheckoutShipping.test.js
│   │   │   ├── flashSale/
│   │   │   │   ├── FlashSale.admin.css
│   │   │   │   ├── FlashSale.css
│   │   │   │   ├── FlashSale.editor.css
│   │   │   │   ├── FlashSale.storefront.css
│   │   │   │   ├── FlashSaleBanner.jsx
│   │   │   │   ├── FlashSaleBanner.test.jsx
│   │   │   │   ├── flashSaleUtils.js
│   │   │   │   └── flashSaleUtils.test.js
│   │   │   ├── home/
│   │   │   │   ├── FaqPageView.css
│   │   │   │   ├── FaqPageView.jsx
│   │   │   │   ├── FaqSection.jsx
│   │   │   │   ├── FaqSection.test.jsx
│   │   │   │   ├── HeroSection.jsx
│   │   │   │   ├── HeroSection.restore.test.jsx
│   │   │   │   ├── HomeContent.jsx
│   │   │   │   ├── HomeSections.jsx
│   │   │   │   ├── MarketplaceBanner.css
│   │   │   │   ├── MarketplaceBanner.jsx
│   │   │   │   ├── MarketplaceBanner.test.jsx
│   │   │   │   └── PushSubscriptionBanner.jsx
│   │   │   ├── orders/
│   │   │   │   ├── ReturnRequestForm.jsx
│   │   │   │   ├── returnRequestHelpers.js
│   │   │   │   ├── ReturnRequestPanel.css
│   │   │   │   ├── ReturnRequestPanel.form.css
│   │   │   │   ├── ReturnRequestPanel.jsx
│   │   │   │   ├── ReturnRequestPanel.status.css
│   │   │   │   ├── ReturnRequestPanel.test.jsx
│   │   │   │   ├── ReturnRequestStatus.jsx
│   │   │   │   ├── returnUtils.js
│   │   │   │   ├── returnUtils.test.js
│   │   │   │   ├── TrackedOrderDetails.jsx
│   │   │   │   ├── TrackedOrderHeader.jsx
│   │   │   │   ├── TrackedOrderItems.jsx
│   │   │   │   ├── TrackedPayment.jsx
│   │   │   │   ├── TrackedShipment.jsx
│   │   │   │   ├── TrackOrderSection.jsx
│   │   │   │   └── useOrderTracking.js
│   │   │   ├── reviews/
│   │   │   │   ├── ReviewForm.jsx
│   │   │   │   ├── reviewPresentation.js
│   │   │   │   ├── ReviewResults.jsx
│   │   │   │   ├── Reviews.css
│   │   │   │   ├── Reviews.form.css
│   │   │   │   ├── Reviews.jsx
│   │   │   │   ├── Reviews.results.css
│   │   │   │   ├── Reviews.test.jsx
│   │   │   │   └── StarRating.jsx
│   │   │   └── skinQuiz/
│   │   │       ├── skinQuizData.js
│   │   │       ├── skinQuizEngine.js
│   │   │       ├── skinQuizEngine.test.js
│   │   │       ├── SkinQuizPage.css
│   │   │       ├── SkinQuizPage.jsx
│   │   │       ├── SkinQuizPage.planner.css
│   │   │       ├── SkinQuizPage.questions.css
│   │   │       ├── SkinQuizPage.results.css
│   │   │       ├── SkinQuizPage.test.jsx
│   │   │       ├── SkinQuizPlanControls.jsx
│   │   │       ├── SkinQuizResult.jsx
│   │   │       ├── skinRoutinePlanner.js
│   │   │       ├── skinRoutinePlanner.test.js
│   │   │       └── skinRoutinePreferences.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useCart.js
│   │   │   ├── useFeatureFlags.js
│   │   │   ├── useFirestoreData.js
│   │   │   ├── useFlashSale.js
│   │   │   ├── useLocalStorage.js
│   │   │   ├── useModalAccessibility.js
│   │   │   ├── useNotifications.js
│   │   │   ├── usePageMeta.js
│   │   │   ├── usePageRouteTransition.js
│   │   │   ├── usePaymentCountdown.js
│   │   │   ├── useStorefrontDialogs.jsx
│   │   │   ├── useStorefrontDialogs.test.jsx
│   │   │   ├── useStorefrontEffects.js
│   │   │   ├── useStorefrontNavigation.js
│   │   │   └── useStorefrontPageScroll.js
│   │   ├── i18n/
│   │   │   ├── translations/
│   │   │   │   ├── ui.en.js
│   │   │   │   └── uiExtra.en.js
│   │   │   ├── locale.js
│   │   │   ├── locale.test.js
│   │   │   ├── localeContent.js
│   │   │   ├── LocaleContext.jsx
│   │   │   ├── localeRecords.js
│   │   │   ├── localeRouting.js
│   │   │   └── localeUiText.js
│   │   ├── pages/
│   │   │   ├── InstallPage.css
│   │   │   ├── InstallPage.test.jsx
│   │   │   ├── PrivacyPage.jsx
│   │   │   ├── StaticPages.jsx
│   │   │   └── TermsPage.jsx
│   │   ├── services/
│   │   │   ├── analytics.js
│   │   │   ├── analytics.test.js
│   │   │   ├── apiClient.js
│   │   │   ├── apiClient.test.js
│   │   │   ├── customerAuth.js
│   │   │   ├── errorMonitoring.js
│   │   │   ├── firebase.js
│   │   │   ├── firebaseAuth.js
│   │   │   ├── firebaseAuth.test.js
│   │   │   ├── firebaseCore.js
│   │   │   ├── heroExperiment.js
│   │   │   ├── heroExperiment.test.js
│   │   │   ├── publicContent.js
│   │   │   ├── publicContent.test.js
│   │   │   └── pushNotifications.js
│   │   ├── styles/
│   │   │   ├── animations.js
│   │   │   └── appStyles.js
│   │   ├── utils/
│   │   │   ├── blog.jsx
│   │   │   ├── general.js
│   │   │   ├── general.test.js
│   │   │   ├── loyalty.js
│   │   │   ├── loyalty.test.js
│   │   │   ├── midtrans.js
│   │   │   ├── navigation.js
│   │   │   ├── notificationInbox.js
│   │   │   ├── notificationInbox.test.js
│   │   │   ├── paymentStorage.js
│   │   │   ├── paymentStorage.test.js
│   │   │   ├── referral.js
│   │   │   └── referral.test.js
│   │   ├── App.jsx
│   │   ├── GesaChat.jsx
│   │   ├── index.base.css
│   │   ├── index.css
│   │   ├── index.responsive.css
│   │   ├── main.jsx
│   │   └── useStorefront.js
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── playwright.config.js
│   └── vitest.config.js
├── infra/
│   ├── nginx/
│   │   ├── morgen.conf
│   │   └── nginx.local.conf
│   └── scripts/
│       ├── firestore-backup.ps1
│       ├── firestore-backup.sh
│       ├── local-health-check.ps1
│       ├── pm2-resurrect.cmd
│       ├── register-external-backup-task.ps1
│       ├── register-firestore-backup-task.ps1
│       ├── register-local-health-monitor-task.ps1
│       ├── run-firestore-backup-hidden.vbs
│       ├── run-firestore-backup.ps1
│       ├── run-health-monitor-hidden.vbs
│       ├── start-nginx-local.ps1
│       ├── stop-nginx-local.ps1
│       └── sync-backup-to-external.ps1
├── scripts/
│   ├── tests/
│   │   ├── code-length.test.mjs
│   │   └── pdk-artifacts.test.mjs
│   ├── audit-sensitive-files.mjs
│   ├── check-file-length.mjs
│   ├── create-public-update.ps1
│   ├── generate-project-tree.mjs
│   ├── prepare-rumahweb-deploy.mjs
│   ├── remove-sensitive-backups.mjs
│   ├── reset-local-frontend.ps1
│   ├── restart-pm2-backend.ps1
│   ├── scan-production-log.mjs
│   ├── synthetic-storefront.mjs
│   ├── test.mjs
│   ├── verify-local-api.mjs
│   ├── verify-production.mjs
│   └── verify-public-content-routes.mjs
├── .editorconfig
├── .firebaserc
├── .gitattributes
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc.json
├── .project-tree.json
├── AGENTS.md
├── eslint.config.mjs
├── firebase.json
├── LICENSE
├── package-lock.json
├── package.json
├── PROJECT_TREE.md
├── README.md
└── SECURITY.md
```

## Memperbarui tree

Jalankan dari folder utama project:

```powershell
npm run tree
```

## Mengecek perubahan

```powershell
npm run tree:check
```

Tanda hasil pengecekan:

- `+` file baru
- `-` file dihapus
- `~` isi file berubah

> Folder foto tetap berada di `frontend/photos` karena jalur tersebut masih digunakan oleh aplikasi dan proses build.
