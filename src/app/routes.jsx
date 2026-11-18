import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ErrorBoundary } from '../shared/ui/ErrorBoundary.jsx'
import RootLayout from './RootLayout.jsx'
import { registerRouterNavigation } from '../shared/utils/routerNavigation.js'
import { StorefrontLayout } from './layouts/storefront/StorefrontLayout.jsx'
import { CheckoutRoute } from './routes/guards/CheckoutRoute.jsx'
import { routeImporters } from './routePrefetch.js'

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
      {
        element: <StorefrontLayout />,
        children: [
          { path: '/', lazy: lazyRoute(() => import('../features/storefront/pages/HomePage.jsx')) },
          { path: '/collection', lazy: lazyRoute(routeImporters['/collection']) },
          { path: '/search', lazy: lazyRoute(() => import('../features/search/pages/SearchResultsPage.jsx')) },
          { path: '/offers', lazy: lazyRoute(routeImporters['/offers']) },
          { path: '/categories', lazy: lazyRoute(() => import('../features/catalog/pages/CategoriesPage.jsx')) },
          { path: '/brands', lazy: lazyRoute(() => import('../features/catalog/pages/BrandsPage.jsx')) },
          { path: '/product/:productId', lazy: lazyRoute(() => import('./routes/storefront/ProductDetailsRoute.jsx')) },
          { path: '/wishlist', lazy: lazyRoute(() => import('../features/wishlist/pages/WishlistPage.jsx')) },
          { path: '/cart', lazy: lazyRoute(() => import('../features/cart/pages/CartPage.jsx')) },
          { path: '/privacy-policy', lazy: lazyRoute(() => import('../features/storefront/pages/PrivacyPolicyPage.jsx')) },
          { path: '/terms', lazy: lazyRoute(() => import('../features/storefront/pages/TermsPage.jsx')) },
          { path: '/account', lazy: lazyRoute(() => import('../features/account/pages/AccountPage.jsx')) },
        ],
      },
      {
        element: <CheckoutRoute />,
        children: [
          { path: '/checkout/shipping', lazy: lazyRoute(() => import('../features/checkout/pages/ShippingPage.jsx')) },
          { path: '/checkout/payment', lazy: lazyRoute(() => import('../features/checkout/pages/PaymentPage.jsx')) },
        ],
      },
      { path: '/login', lazy: lazyRoute(() => import('../features/auth/pages/LoginPage.jsx')) },
      { path: '/signup', lazy: lazyRoute(() => import('../features/auth/pages/SignUpPage.jsx')) },
      { path: '/auth/callback', lazy: lazyRoute(() => import('../features/auth/pages/AuthCallbackPage.jsx')) },
      {
        lazy: async () => {
          const { AdminRoute } = await import('./routes/guards/AdminRoute.jsx')
          return { Component: AdminRoute }
        },
        children: [
          {
            lazy: async () => {
              const { AdminLayout } = await import('./layouts/admin/AdminLayout.jsx')
              return { Component: AdminLayout }
            },
            children: [
              { path: '/admin', lazy: lazyRoute(() => import('../features/admin/dashboard/pages/AdminDashboardPage.jsx')) },
              { path: '/admin/inventory', lazy: lazyRoute(() => import('../features/admin/inventory/pages/InventoryPage.jsx')) },
              { path: '/admin/inventory/image-audit', lazy: lazyRoute(() => import('../features/admin/inventory/pages/ImageAuditPage.jsx')) },
              { path: '/admin/inventory/add', lazy: lazyRoute(() => import('../features/admin/inventory/pages/AddProductPage.jsx')) },
              { path: '/admin/inventory/:productId/edit', lazy: lazyRoute(() => import('../features/admin/inventory/pages/AddProductPage.jsx')) },
              { path: '/admin/orders', lazy: lazyRoute(() => import('../features/orders/pages/OrdersPage.jsx')) },
              { path: '/admin/clients', lazy: lazyRoute(() => import('../features/admin/clients/pages/ClientsPage.jsx')) },
              { path: '/admin/analytics', lazy: lazyRoute(() => import('../features/admin/analytics/pages/AnalyticsPage.jsx')) },
              { path: '/admin/search-insights', lazy: lazyRoute(() => import('../features/admin/search-insights/pages/SearchInsightsPage.jsx')) },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

registerRouterNavigation(router)
