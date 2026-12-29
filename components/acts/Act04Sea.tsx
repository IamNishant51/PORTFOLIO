"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { experiments } from "@/content/experiments";
import { ActHeader } from "@/components/primitives/ActHeader";
import { Reveal } from "@/components/primitives/Reveal";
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

      // Lanes drift at different speeds on desktop; entrances live on the children (Reveal)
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
      className="relative min-h-[100svh] w-full py-24 sm:py-32 md:py-40 bg-paper-soft overflow-hidden flex flex-col justify-center"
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
            <span>View all {experiments.length} experiments</span>
            <span className="font-serif text-sm" aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        {/* 6 Experiments in editorial frames */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pt-2"
        >
          {experiments.slice(0, 6).map((item, idx) => (
            <article
              key={item.title}
              className="group relative flex flex-col justify-between"
            >
              <div className="flex flex-col gap-4">
                {item.image && (
                  <Reveal
                    mode="plate"
                    delay={(idx % 3) * 0.09}
                    className="relative w-full aspect-[4/5] sm:aspect-[3/4] p-3 bg-paper-edge/65 border border-hairline rounded-xs overflow-hidden"
                  >
                    <div className="relative w-full h-full transition-[scale] duration-[600ms] ease-[var(--ease-move)] group-hover:scale-[1.035]">
                      <SkeletonImage
                        src={item.image}
                        alt={`${item.title} preview`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                        className="object-contain"
                      />
                    </div>
                  </Reveal>
                )}

                <Reveal delay={(idx % 3) * 0.09} className="flex flex-col gap-2">
                  <h3 className="display-md text-ink">{item.title}</h3>
                  <p className="body-sm">{item.line}</p>
                </Reveal>
              </div>

              <div className="pt-3 mt-4 border-t border-hairline group-hover:border-ink transition-colors duration-[var(--dur-base)] flex justify-between items-center gap-4">
                <span className="meta-label">{item.tag}</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 meta-label text-ink hover:text-terracotta transition-colors py-2 min-h-[44px] after:absolute after:inset-0 after:content-['']"
                  aria-label={`Explore ${item.title}`}
                >
                  <span>Explore</span>
                  <span
                    className="transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
