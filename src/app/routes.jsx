import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminRoute } from '../components/auth/AdminRoute.jsx'
import AccountPage from '../pages/account/AccountPage.jsx'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx'
import InventoryPage from '../pages/admin/InventoryPage.jsx'
import OrdersPage from '../pages/admin/OrdersPage.jsx'
import ClientsPage from '../pages/admin/ClientsPage.jsx'
import AddProductPage from '../pages/admin/AddProductPage.jsx'
import AnalyticsPage from '../pages/admin/AnalyticsPage.jsx'
import SearchInsightsPage from '../pages/admin/SearchInsightsPage.jsx'
import AuthCallbackPage from '../pages/auth/AuthCallbackPage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import SignUpPage from '../pages/auth/SignUpPage.jsx'
import CartPage from '../pages/checkout/CartPage.jsx'
import PaymentPage from '../pages/checkout/PaymentPage.jsx'
import ShippingPage from '../pages/checkout/ShippingPage.jsx'
import BrandsPage from '../pages/storefront/BrandsPage.jsx'
import CategoriesPage from '../pages/storefront/CategoriesPage.jsx'
import CollectionPage from '../pages/storefront/CollectionPage.jsx'
import SearchResultsPage from '../pages/storefront/SearchResultsPage.jsx'
import OffersPage from '../pages/storefront/OffersPage.jsx'
import HomePage from '../pages/storefront/HomePage.jsx'
import ProductDetailsPage from '../pages/storefront/ProductDetailsPage.jsx'
import WishlistPage from '../pages/storefront/WishlistPage.jsx'
import PrivacyPolicyPage from '../pages/storefront/PrivacyPolicyPage.jsx'
import TermsPage from '../pages/storefront/TermsPage.jsx'
import RootLayout from './RootLayout.jsx'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/collection',
        element: <CollectionPage />,
      },
      {
        path: '/search',
        element: <SearchResultsPage />,
      },
      {
        path: '/offers',
        element: <OffersPage />,
      },
      {
        path: '/categories',
        element: <CategoriesPage />,
      },
      {
        path: '/brands',
        element: <BrandsPage />,
      },
      {
        path: '/product/:productId',
        element: <ProductDetailsPage />,
      },
      {
        path: '/wishlist',
        element: <WishlistPage />,
      },
      {
        path: '/cart',
        element: <CartPage />,
      },
      {
        path: '/checkout/shipping',
        element: <ShippingPage />,
      },
      {
        path: '/checkout/payment',
        element: <PaymentPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/signup',
        element: <SignUpPage />,
      },
      {
        path: '/privacy-policy',
        element: <PrivacyPolicyPage />,
      },
      {
        path: '/terms',
        element: <TermsPage />,
      },
      {
        path: '/auth/callback',
        element: <AuthCallbackPage />,
      },
      {
        path: '/account',
        element: <AccountPage />,
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: '/admin',
            element: <AdminDashboardPage />,
          },
          {
            path: '/admin/inventory',
            element: <InventoryPage />,
          },
          {
            path: '/admin/inventory/add',
            element: <AddProductPage />,
          },
          {
            path: '/admin/inventory/:productId/edit',
            element: <AddProductPage />,
          },
          {
            path: '/admin/orders',
            element: <OrdersPage />,
          },
          {
            path: '/admin/clients',
            element: <ClientsPage />,
          },
          {
            path: '/admin/analytics',
            element: <AnalyticsPage />,
          },
          {
            path: '/admin/search-insights',
            element: <SearchInsightsPage />,
          },
        ],
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
])
