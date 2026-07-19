import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Max total background drift per docs/DESIGN_SYSTEM.md §7 hero parallax spec. */
const MAX_TRAVEL_PX = 80;

interface HeroParallaxProps {
  /** Looping background video (preferred — shows real motion/writing). */
  videoUrl?: string;
  /** Static fallback/poster image; used alone if videoUrl is omitted. */
  imageUrl: string;
  imageAlt: string;
  children: ReactNode;
  className?: string;
}

/**
 * Background media drifts slower than the scroll (bounded to MAX_TRAVEL_PX total),
 * foreground content scrolls normally. GSAP has no built-in reduced-motion switch
 * (unlike Framer's MotionConfig) so this gates the ScrollTrigger via gsap.matchMedia().
 * Video autoplay is itself skipped under prefers-reduced-motion (shows the poster frame).
 */
export function HeroParallax({ videoUrl, imageUrl, imageAlt, children, className }: HeroParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const [allowMotion, setAllowMotion] = useState(false);

  useLayoutEffect(() => {
    setAllowMotion(window.matchMedia("(prefers-reduced-motion: no-preference)").matches);
  }, []);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const media = mediaRef.current;
    const curtain = curtainRef.current;
    if (!container || !media || !curtain) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Background drifts slower than scroll (bounded, subtle) for the whole time the hero
      // is anywhere in the viewport.
      const parallax = gsap.fromTo(
        media,
        { y: -MAX_TRAVEL_PX / 2 },
        {
          y: MAX_TRAVEL_PX / 2,
          ease: "none",
          scrollTrigger: { trigger: container, start: "top bottom", end: "bottom top", scrub: true },
        }
      );

      // One-time "curtain" wipe revealing the artwork — plays once when the hero enters
      // view (it's already in view on load, so this runs as an entrance reveal) and does NOT
      // reverse/replay on scrolling back up, so it can't be scrubbed back and forth like a toy.
      const reveal = gsap.fromTo(
        curtain,
        { scaleX: 1 },
        {
          scaleX: 0,
          duration: 1.4,
          ease: "power3.inOut",
          transformOrigin: "right center",
          scrollTrigger: { trigger: container, start: "top 90%", toggleActions: "play none none none", once: true },
        }
      );

      return () => {
        parallax.kill();
        reveal.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className ?? ""}`}>
      <div ref={mediaRef} className="absolute -top-10 -bottom-10 left-0 right-0">
        {videoUrl && allowMotion ? (
          <video
            className="h-full w-full object-cover"
            src={videoUrl}
            poster={imageUrl}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
          />
        ) : (
          <img src={imageUrl} alt={imageAlt} className="h-full w-full object-cover" />
        )}
        {/* Scrim follows the text (left-aligned, upper portion) rather than a plain top/bottom
            fade — darkest where the heading/quote/CTA sit, lighter toward the right so the
            artwork itself stays visible. */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/55 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/10 to-ink/40" />
        {/* Curtain: covers the art on mount, wipes away right-to-left once. transform-origin
            "right" + scaleX 1->0 means it shrinks away toward the right edge, uncovering
            left-to-right — reads as the artwork being "revealed", not scrubbed back and forth. */}
        <div ref={curtainRef} className="absolute inset-0 origin-right bg-canvas" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
