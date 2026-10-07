import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminRoute } from '../components/auth/AdminRoute.jsx'
import { ErrorBoundary } from '../components/common/ErrorBoundary.jsx'
import RootLayout from './RootLayout.jsx'

const lazyRoute = (importPage) => async () => ({
  Component: (await importPage()).default,
})

export const router = createBrowserRouter([
  {
    element: (
      <ErrorBoundary>
        <RootLayout />
      </ErrorBoundary>
    ),
    children: [
      { path: '/', lazy: lazyRoute(() => import('../pages/storefront/HomePage.jsx')) },
      { path: '/collection', lazy: lazyRoute(() => import('../pages/storefront/CollectionPage.jsx')) },
      { path: '/search', lazy: lazyRoute(() => import('../pages/storefront/SearchResultsPage.jsx')) },
      { path: '/offers', lazy: lazyRoute(() => import('../pages/storefront/OffersPage.jsx')) },
      { path: '/categories', lazy: lazyRoute(() => import('../pages/storefront/CategoriesPage.jsx')) },
      { path: '/brands', lazy: lazyRoute(() => import('../pages/storefront/BrandsPage.jsx')) },
      { path: '/product/:productId', lazy: lazyRoute(() => import('../pages/storefront/ProductDetailsPage.jsx')) },
      { path: '/wishlist', lazy: lazyRoute(() => import('../pages/storefront/WishlistPage.jsx')) },
      { path: '/cart', lazy: lazyRoute(() => import('../pages/checkout/CartPage.jsx')) },
      { path: '/checkout/shipping', lazy: lazyRoute(() => import('../pages/checkout/ShippingPage.jsx')) },
      { path: '/checkout/payment', lazy: lazyRoute(() => import('../pages/checkout/PaymentPage.jsx')) },
      { path: '/login', lazy: lazyRoute(() => import('../pages/auth/LoginPage.jsx')) },
      { path: '/signup', lazy: lazyRoute(() => import('../pages/auth/SignUpPage.jsx')) },
      { path: '/privacy-policy', lazy: lazyRoute(() => import('../pages/storefront/PrivacyPolicyPage.jsx')) },
      { path: '/terms', lazy: lazyRoute(() => import('../pages/storefront/TermsPage.jsx')) },
      { path: '/auth/callback', lazy: lazyRoute(() => import('../pages/auth/AuthCallbackPage.jsx')) },
      { path: '/account', lazy: lazyRoute(() => import('../pages/account/AccountPage.jsx')) },
      {
        element: <AdminRoute />,
        children: [
          { path: '/admin', lazy: lazyRoute(() => import('../pages/admin/AdminDashboardPage.jsx')) },
          { path: '/admin/inventory', lazy: lazyRoute(() => import('../pages/admin/InventoryPage.jsx')) },
          { path: '/admin/inventory/add', lazy: lazyRoute(() => import('../pages/admin/AddProductPage.jsx')) },
          { path: '/admin/inventory/:productId/edit', lazy: lazyRoute(() => import('../pages/admin/AddProductPage.jsx')) },
          { path: '/admin/orders', lazy: lazyRoute(() => import('../pages/admin/OrdersPage.jsx')) },
          { path: '/admin/clients', lazy: lazyRoute(() => import('../pages/admin/ClientsPage.jsx')) },
          { path: '/admin/analytics', lazy: lazyRoute(() => import('../pages/admin/AnalyticsPage.jsx')) },
          { path: '/admin/search-insights', lazy: lazyRoute(() => import('../pages/admin/SearchInsightsPage.jsx')) },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
