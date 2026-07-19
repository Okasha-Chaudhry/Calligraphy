import { lazy, Suspense, type JSX, type LazyExoticComponent } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { RootLayout } from "@/components/layout/RootLayout";
import { RequireRole } from "@/components/layout/RequireRole";
import { AccountLayout } from "@/features/account/components/AccountLayout";

const HomePage = lazy(() => import("../features/home/pages/HomePage"));
const NotFoundPlaceholder = lazy(() => import("../features/misc/pages/NotFoundPlaceholder"));
const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("../features/auth/pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../features/auth/pages/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("../features/auth/pages/VerifyEmailPage"));
const ProductListPage = lazy(() => import("../features/catalog/pages/ProductListPage"));
const ProductDetailPage = lazy(() => import("../features/catalog/pages/ProductDetailPage"));
const CartPage = lazy(() => import("../features/cart/pages/CartPage"));
const CheckoutPage = lazy(() => import("../features/orders/pages/CheckoutPage"));
const OrderConfirmationPage = lazy(() => import("../features/orders/pages/OrderConfirmationPage"));
const TrackOrderPage = lazy(() => import("../features/orders/pages/TrackOrderPage"));
const AdminProductsPage = lazy(() => import("../features/admin/pages/AdminProductsPage"));
const AdminCouponsPage = lazy(() => import("../features/admin/pages/AdminCouponsPage"));
const AccountProfilePage = lazy(() => import("../features/account/pages/AccountProfilePage"));
const AccountAddressesPage = lazy(() => import("../features/account/pages/AccountAddressesPage"));
const AccountOrdersPage = lazy(() => import("../features/account/pages/AccountOrdersPage"));
const AccountOrderDetailPage = lazy(() => import("../features/account/pages/AccountOrderDetailPage"));

function RouteFallback() {
  return <div className="flex min-h-screen items-center justify-center bg-canvas text-ink-muted">Loading…</div>;
}

function withSuspense(Component: LazyExoticComponent<() => JSX.Element>) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Component />
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: withSuspense(HomePage) },
      { path: "login", element: withSuspense(LoginPage) },
      { path: "register", element: withSuspense(RegisterPage) },
      { path: "forgot-password", element: withSuspense(ForgotPasswordPage) },
      { path: "reset-password", element: withSuspense(ResetPasswordPage) },
      { path: "verify-email", element: withSuspense(VerifyEmailPage) },
      { path: "products", element: withSuspense(ProductListPage) },
      { path: "products/:slug", element: withSuspense(ProductDetailPage) },
      { path: "cart", element: withSuspense(CartPage) },
      { path: "checkout", element: withSuspense(CheckoutPage) },
      { path: "order-confirmation", element: withSuspense(OrderConfirmationPage) },
      { path: "track-order", element: withSuspense(TrackOrderPage) },
      {
        path: "admin",
        element: <RequireRole roles={["admin", "superadmin"]} />,
        children: [
          { path: "products", element: withSuspense(AdminProductsPage) },
          { path: "coupons", element: withSuspense(AdminCouponsPage) },
        ],
      },
      {
        path: "account",
        element: <RequireRole roles={["customer", "admin", "superadmin"]} />,
        children: [
          {
            element: <AccountLayout />,
            children: [
              { index: true, element: withSuspense(AccountProfilePage) },
              { path: "addresses", element: withSuspense(AccountAddressesPage) },
              { path: "orders", element: withSuspense(AccountOrdersPage) },
            ],
          },
          { path: "orders/:orderNumber", element: withSuspense(AccountOrderDetailPage) },
        ],
      },
      { path: "*", element: withSuspense(NotFoundPlaceholder) },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
