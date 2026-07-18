import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

const HomePlaceholder = lazy(() => import("../features/home/pages/HomePlaceholder"));
const NotFoundPlaceholder = lazy(() => import("../features/misc/pages/NotFoundPlaceholder"));

function RouteFallback() {
  return <div className="flex min-h-screen items-center justify-center bg-canvas text-ink-muted">Loading…</div>;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<RouteFallback />}>
        <HomePlaceholder />
      </Suspense>
    ),
  },
  {
    path: "*",
    element: (
      <Suspense fallback={<RouteFallback />}>
        <NotFoundPlaceholder />
      </Suspense>
    ),
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
