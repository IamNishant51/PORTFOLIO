"use client";

import { useState, useRef, useEffect } from "react";
import { aboutData } from "@/content/about";
import { PlateFrame } from "@/components/primitives/PlateFrame";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";

export function AboutPlatesGallery() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activePlate = aboutData.plates[activeIdx] || aboutData.plates[0];
  const inspectorImageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isFirstRender = useRef(true);

  // Sync sticky viewer when user scrolls through plates on desktop
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth < 1024) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.plateIndex);
            if (!Number.isNaN(idx)) {
              setActiveIdx(idx);
            }
          }
        });
      },
      { rootMargin: "-38% 0px -42% 0px" }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Interruptible WAAPI spring crossfade on active plate change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    const anim = inspectorImageRef.current?.animate(
      [
        { opacity: 0.65, transform: "scale(0.985)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 380, easing }
    );

    return () => anim?.cancel();
  }, [activeIdx]);

  return (
    <section
      className="relative w-full py-20 sm:py-28 border-b border-hairline bg-paper-soft/60"
      aria-label="Iconography and Curated Plates"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-12">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
          <div className="flex flex-col gap-2">
            <span className="meta-label text-terracotta">EXHIBITION · SIX PLATES</span>
            <h2 className="display-xl text-ink font-normal">
              Visual <em className="font-serif">editions.</em>
            </h2>
          </div>
          <span className="meta-label text-muted">
            {activePlate.plate} / PLATE VI
          </span>
        </div>

        {/* Mobile Selector Strip (< 1024px) */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {aboutData.plates.map((plate, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={plate.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-4 py-2 rounded-pill meta-label text-[0.6875rem] border shrink-0 transition-colors cursor-pointer min-h-[40px] ${
                  active
                    ? "bg-ink text-on-ink border-ink"
                    : "bg-paper text-ink border-hairline hover:border-ink"
                }`}
              >
                {plate.plate} · {plate.title}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Sticky Scrollytelling Exhibition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Right / Top Mobile Viewer (7 cols desktop) */}
          <div className="lg:col-span-7 lg:order-2 lg:sticky lg:top-24 flex flex-col gap-5">
            <div ref={inspectorImageRef}>
              <PlateFrame
                caption={`${activePlate.plate} · ${activePlate.title.toUpperCase()} · ${activePlate.year} EDITION`}
                aspectRatio="3/4"
              >
                <SkeletonImage
                  src={activePlate.src}
                  alt={`${activePlate.title} — ${activePlate.subtitle}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="object-cover"
                  priority
                />
              </PlateFrame>
            </div>

            {/* Mobile Active Dossier Readout */}
            <div className="flex lg:hidden flex-col gap-3 border-t border-hairline pt-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-serif text-3xl text-ink">{activePlate.title}</h3>
                <span className="meta-label text-terracotta">{activePlate.plate}</span>
              </div>
              <p className="font-serif italic text-lg text-ink-soft">{activePlate.subtitle}</p>
              <p className="body-sm text-body leading-relaxed">{activePlate.description}</p>
              <span className="meta-label text-muted text-[0.625rem]">
                MEDIUM: {activePlate.medium}
              </span>
            </div>
          </div>

          {/* Left Desktop Scrollytelling Ledger (5 cols desktop) */}
          <div className="hidden lg:flex lg:col-span-5 lg:order-1 flex-col divide-y divide-hairline border-y border-hairline">
            {aboutData.plates.map((plate, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={plate.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  data-plate-index={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`text-left py-8 px-4 -mx-4 transition-colors duration-[var(--dur-base)] cursor-pointer flex flex-col gap-3 rounded-xs ${
                    isSelected ? "bg-paper-edge/65" : "hover:bg-paper-edge/30 opacity-65 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between meta-label text-[0.6875rem]">
                    <span className={isSelected ? "text-terracotta font-semibold" : "text-muted"}>
                      {plate.plate}
                    </span>
                    <span className="text-muted">{plate.year}</span>
                  </div>

                  <h3 className="font-serif text-3xl text-ink leading-tight">
                    {plate.title}
                  </h3>

                  <p className="font-serif italic text-lg text-ink-soft leading-snug">
                    {plate.subtitle}
                  </p>

                  <p className="body-sm text-body leading-relaxed">
                    {plate.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {plate.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 border border-hairline bg-paper text-[0.625rem] font-mono uppercase tracking-wider text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
