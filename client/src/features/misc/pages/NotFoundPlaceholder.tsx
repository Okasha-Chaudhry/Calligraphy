import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";

export default function NotFoundPlaceholder() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <Reveal className="flex flex-col items-center">
        <p className="font-mono text-label uppercase text-gold">404</p>
        <h1 className="mt-4 font-display text-heading-1">This page hasn&rsquo;t been drawn yet.</h1>
        <p className="mt-3 max-w-sm font-sans text-body text-ink-muted">
          The piece you&rsquo;re looking for doesn&rsquo;t exist, or the link may be out of date.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button variant="gold" asChild>
            <Link to="/">Back to home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/products">Shop the gallery</Link>
          </Button>
        </div>
      </Reveal>
    </main>
  );
}
