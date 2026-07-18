export default function NotFoundPlaceholder() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <p className="font-mono text-label uppercase text-gold">404</p>
      <h1 className="mt-4 font-display text-heading-1">This page hasn&rsquo;t been drawn yet.</h1>
      <p className="mt-3 max-w-sm font-sans text-body text-ink-muted">
        The full 404 experience lands in a later phase — for now, this confirms lazy-loaded
        routing works.
      </p>
    </main>
  );
}
