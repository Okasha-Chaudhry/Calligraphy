import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { bootstrapAuth } from "@/features/auth/bootstrapAuth";
import { Header } from "./Header";

export function RootLayout() {
  useEffect(() => {
    // Silently re-establish the session from the httpOnly refresh cookie on first load —
    // the access token itself lives only in memory, so it never survives a page reload.
    void bootstrapAuth();
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <Outlet />
    </div>
  );
}
