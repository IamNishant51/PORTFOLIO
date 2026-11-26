"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { experiments } from "@/content/experiments";
import { ActHeader } from "@/components/primitives/ActHeader";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { gsap } from "@/lib/gsap";

export function Act04Sea() {
  const containerRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      if (!cardsRef.current) return;
      const items = Array.from(cardsRef.current.children) as HTMLElement[];

      gsap.fromTo(
        items,
        { opacity: 0, y: 36, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.08,
          duration: 0.75,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 84%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Gentle Apple-like multi-lane scroll float on desktop
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        items.forEach((item, idx) => {
          const laneShift = idx % 3 === 1 ? -24 : idx % 3 === 2 ? 20 : 0;
          if (laneShift === 0) return;
          gsap.to(item, {
            y: laneShift,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.9,
            },
          });
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="sea"
      ref={containerRef}
      className="relative min-h-[100svh] w-full py-24 sm:py-32 md:py-40 bg-paper-soft border-t border-hairline/70 overflow-hidden flex flex-col justify-center"
      aria-label="Act 04: The Sea"
    >
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 flex flex-col gap-12 md:gap-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-hairline pb-8">
          <ActHeader
            headlineRegular="Smaller "
            headlineItalic="boats."
            headlineSuffix=""
            sub="Side projects, tools and experiments that didn't need to become companies."
          />
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 meta-label text-ink hover:text-terracotta transition-colors py-2 shrink-0 min-h-[44px]"
          >
            <span>VIEW ALL {experiments.length} EXPERIMENTS</span>
            <span className="font-serif text-sm" aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        {/* 6 Experiments in editorial frames (focus-dims siblings on hover) */}
        <div
          ref={cardsRef}
          className="group/grid grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pt-2"
        >
          {experiments.slice(0, 6).map((item, idx) => (
            <article
              key={item.title}
              className="group relative flex flex-col justify-between pt-5 border-t border-hairline hover:border-ink transition-[opacity,border-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] md:group-hover/grid:[&:not(:hover)]:opacity-60"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="meta-label text-terracotta text-xs font-semibold">
                    ( {String(idx + 1).padStart(2, "0")} )
                  </span>
                  <span className="meta-label text-muted text-[0.625rem]">
                    {item.tag}
                  </span>
                </div>

                {item.image && (
                  <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] p-3 bg-paper-edge/65 border border-hairline rounded-xs overflow-hidden">
                    <div className="relative w-full h-full overflow-hidden">
                      <SkeletonImage
                        src={item.image}
                        alt={`${item.title} preview`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                        className="object-contain transition-transform duration-[var(--dur-slow)] ease-[var(--ease-smooth)] group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                )}

                <h3 className="display-md text-ink font-normal group-hover:text-terracotta transition-colors duration-[var(--dur-fast)]">
                  {item.title}
                </h3>

                <p className="body-sm text-body leading-relaxed">
                  {item.line}
                </p>
              </div>

              <div className="pt-5 mt-4 border-t border-hairline/60 flex justify-between items-center">
                <span className="meta-label text-muted text-[0.625rem]">FIELD STUDY</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 meta-label text-ink hover:text-terracotta transition-colors group/link py-2 px-2 -my-1 -mr-2 min-h-[44px]"
                  aria-label={`Explore ${item.title}`}
                >
                  <span>EXPLORE</span>
                  <span
                    className="transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] group-hover/link:translate-x-1"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
