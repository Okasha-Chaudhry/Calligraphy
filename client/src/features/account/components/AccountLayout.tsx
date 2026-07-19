import { NavLink, Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useDocumentTitle } from "@/lib/useDocumentTitle";

const TABS = [
  { to: "/account", label: "Profile", end: true },
  { to: "/account/addresses", label: "Addresses" },
  { to: "/account/orders", label: "Orders" },
];

export function AccountLayout() {
  useDocumentTitle("My Account");

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <h1 className="font-display text-display-2 text-ink">My Account</h1>

      <div className="mt-8 flex gap-6 border-b border-border">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cn(
                "border-b-2 pb-3 font-mono text-label uppercase transition-colors duration-fast ease-premium",
                isActive ? "border-gold text-ink" : "border-transparent text-ink-muted hover:text-gold"
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <div className="mt-10">
        <Outlet />
      </div>
    </main>
  );
}
