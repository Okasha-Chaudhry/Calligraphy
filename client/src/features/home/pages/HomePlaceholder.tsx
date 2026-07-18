/**
 * Phase 0 placeholder — proves the design-token pipeline (fonts, colors, type scale,
 * spacing, shadows) renders correctly end to end. Replaced by the real luxury hero
 * and homepage sections in Phase 3 (see docs/DESIGN_SYSTEM.md).
 */
export default function HomePlaceholder() {
  const swatches = [
    { name: "canvas", className: "bg-canvas border border-border" },
    { name: "surface", className: "bg-surface" },
    { name: "ink", className: "bg-ink" },
    { name: "gold", className: "bg-gold" },
    { name: "gold-tint", className: "bg-gold-tint" },
  ];

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="container py-section-y-mobile lg:py-section-y-desktop">
        <p className="font-mono text-label uppercase text-ink-muted">Atelier Noir — Design System Preview</p>

        <h1 className="mt-6 font-display text-display-1 text-ink">
          Ink, patience,
          <br />
          <span className="italic text-gold">and a steady hand.</span>
        </h1>

        <p className="mt-6 max-w-xl font-editorial text-editorial italic text-ink-muted">
          &ldquo;Every stroke is drawn once, by hand, and never repeated the same way twice.&rdquo;
        </p>

        <p className="mt-8 max-w-lg font-sans text-body text-ink-muted">
          This placeholder confirms the Phase 0 foundation is wired correctly: Playfair
          Display and Cormorant Garamond for display type, Inter for UI copy, Space
          Grotesk for labels, and the full cream/gold/ink color palette from{" "}
          <code className="font-mono text-body-sm">docs/DESIGN_SYSTEM.md</code>.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            className="rounded bg-gold px-8 py-3 font-mono text-label uppercase text-canvas shadow-gold transition-colors duration-fast ease-premium hover:bg-gold-hover"
          >
            Explore the Gallery
          </button>
          <button
            type="button"
            className="rounded border border-border-strong px-8 py-3 font-mono text-label uppercase text-ink transition-colors duration-fast ease-premium hover:border-gold hover:text-gold"
          >
            About the Artist
          </button>
        </div>

        <div className="mt-16 flex flex-wrap gap-3">
          {swatches.map((s) => (
            <div key={s.name} className="flex flex-col items-center gap-2">
              <div className={`h-16 w-16 rounded-lg shadow-sm ${s.className}`} />
              <span className="font-mono text-body-sm text-ink-muted">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
