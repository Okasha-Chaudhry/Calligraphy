import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { HeroParallax } from "@/components/motion/HeroParallax";
import { Reveal } from "@/components/motion/Reveal";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { SplitText } from "@/components/motion/SplitText";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { useCategories, useFeaturedProducts } from "@/features/catalog/hooks/useCatalog";

export default function HomePage() {
  const { data: featured, isLoading: featuredLoading } = useFeaturedProducts(8);
  const { data: categories } = useCategories();

  return (
    <main className="bg-canvas text-ink">
      <HeroParallax
        videoUrl="/hero/hero-arabic-calligraphy.mp4"
        imageUrl="/hero/hero-calligraphy.jpg"
        imageAlt="Handwritten Arabic ink calligraphy"
      >
        <section className="container py-section-y-mobile lg:py-section-y-desktop">
          <p className="font-mono text-label uppercase text-canvas/70">Khadija</p>
          <h1 className="mt-6 font-display text-display-1 text-canvas">
            <SplitText as="span" text="Where ink" />
            <br />
            <SplitText as="span" text="becomes art." className="italic text-gold" />
          </h1>
          <p className="mt-6 max-w-xl font-editorial text-editorial italic text-canvas/80">
            &ldquo;Watch the ink find its shape — every piece written by hand, stroke by stroke.&rdquo;
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button variant="gold" asChild>
              <Link to="/products">Explore the Gallery</Link>
            </Button>
          </div>
        </section>
      </HeroParallax>

      {categories && categories.length > 0 && (
        <section className="container pb-section-y-mobile lg:pb-section-y-desktop">
          <Reveal as="section">
            <h2 className="font-display text-heading-1 text-ink">Shop by category</h2>
            <RevealGroup className="mt-8 flex flex-wrap gap-4">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/products?category=${category.slug}`}
                  className="rounded-full border border-border-strong px-6 py-3 font-mono text-label uppercase text-ink transition-colors duration-fast ease-premium hover:border-gold hover:text-gold"
                >
                  {category.name}
                </Link>
              ))}
            </RevealGroup>
          </Reveal>
        </section>
      )}

      <section className="container pb-section-y-mobile lg:pb-section-y-desktop">
        <Reveal as="section">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-heading-1 text-ink">Featured pieces</h2>
            <Link to="/products" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
              View all
            </Link>
          </div>

          {featuredLoading && <p className="mt-8 text-body text-ink-muted">Loading…</p>}
          {featured && featured.length === 0 && <p className="mt-8 text-body text-ink-muted">No featured pieces yet.</p>}

          {featured && featured.length > 0 && (
            <RevealGroup className="mt-8 grid grid-cols-2 gap-card-gap sm:grid-cols-3 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </RevealGroup>
          )}
        </Reveal>
      </section>
    </main>
  );
}
