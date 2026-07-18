import { lazy, Suspense, type JSX, type LazyExoticComponent } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { RootLayout } from "@/components/layout/RootLayout";

const HomePlaceholder = lazy(() => import("../features/home/pages/HomePlaceholder"));
const NotFoundPlaceholder = lazy(() => import("../features/misc/pages/NotFoundPlaceholder"));
const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("../features/auth/pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../features/auth/pages/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("../features/auth/pages/VerifyEmailPage"));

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
      { index: true, element: withSuspense(HomePlaceholder) },
      { path: "login", element: withSuspense(LoginPage) },
      { path: "register", element: withSuspense(RegisterPage) },
      { path: "forgot-password", element: withSuspense(ForgotPasswordPage) },
      { path: "reset-password", element: withSuspense(ResetPasswordPage) },
      { path: "verify-email", element: withSuspense(VerifyEmailPage) },
      { path: "*", element: withSuspense(NotFoundPlaceholder) },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
