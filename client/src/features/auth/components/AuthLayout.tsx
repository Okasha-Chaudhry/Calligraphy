import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-gutter-mobile py-16">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-10 block text-center font-mono text-label uppercase tracking-[0.2em] text-ink-muted transition-colors duration-instant hover:text-gold"
        >
          Atelier Noir
        </Link>
        <div className="rounded-lg bg-surface-raised p-8 shadow-md sm:p-10">
          <h1 className="font-display text-heading-1 text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-body text-ink-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-body-sm text-ink-muted">{footer}</div>}
      </div>
    </main>
  );
}
