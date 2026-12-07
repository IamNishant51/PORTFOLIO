"use client";

import { useState, useRef, useEffect } from "react";
import { aboutData } from "@/content/about";
import { PlateFrame } from "@/components/primitives/PlateFrame";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { Reveal } from "@/components/primitives/Reveal";

export function AboutPlatesGallery() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activePlate = aboutData.plates[activeIdx] || aboutData.plates[0];
  const inspectorImageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isFirstRender = useRef(true);

  // Sync sticky viewer when scrolling through plates on desktop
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

  // Interruptible WAAPI crossfade with subtle blur settle on active plate switch
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";

    const anim = inspectorImageRef.current?.animate(
      reduced
        ? [{ opacity: 0.72 }, { opacity: 1 }]
        : [
            { opacity: 0.7, transform: "scale(0.98)", filter: "blur(3px)" },
            { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
          ],
      { duration: reduced ? 160 : 380, easing }
    );

    return () => anim?.cancel();
  }, [activeIdx]);

  return (
    <section
      className="relative w-full py-20 sm:py-28 bg-paper-deep/55 scroll-mt-24"
      aria-label="Visual Plates"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-10 sm:gap-12">
        {/* Clean Header (Zero Eyebrow, Zero Line) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <Reveal>
            <h2 className="display-xl text-ink font-normal">
              Visual <em className="font-serif">editions.</em>
            </h2>
          </Reveal>
          <span className="font-serif text-2xl text-muted tabular-nums">
            0{activeIdx + 1} / 0{aboutData.plates.length}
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
                className={`px-4 py-2 rounded-full text-[0.875rem] font-medium shrink-0 transition-[background-color,color,transform] duration-[var(--dur-quick)] cursor-pointer min-h-[40px] active:scale-[0.97] ${
                  active
                    ? "bg-ink text-on-ink"
                    : "bg-paper text-ink hover:bg-paper-soft"
                }`}
              >
                {plate.title}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Sticky Exhibition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Right / Top Mobile Viewer (7 cols desktop) */}
          <div className="lg:col-span-7 lg:order-2 lg:sticky lg:top-24 flex flex-col gap-5">
            <div ref={inspectorImageRef}>
              <PlateFrame
                roundedClassName="rounded-[20px] shadow-[0_28px_72px_-24px_rgba(26,24,21,0.2)]"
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

            {/* Concise Floating Caption Pill Bar */}
            <div className="rounded-[20px] bg-paper/90 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-serif text-xl text-ink">{activePlate.title}</span>
                <span className="body-sm text-body">{activePlate.subtitle}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePlate.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-paper-deep/80 text-[0.6875rem] font-mono uppercase tracking-[0.12em] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Left Desktop Scrollytelling Selector (5 cols desktop, Zero Lines & Zero Boxes) */}
          <div className="hidden lg:flex lg:col-span-5 lg:order-1 flex-col gap-2">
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
                  className={`group text-left py-6 px-6 rounded-[20px] transition-[background-color,opacity,box-shadow,transform] duration-[var(--dur-standard)] ease-[var(--ease-move)] cursor-pointer flex flex-col gap-2 active:scale-[0.99] ${
                    isSelected
                      ? "bg-paper shadow-[0_14px_38px_-18px_rgba(26,24,21,0.14)] opacity-100"
                      : "bg-transparent opacity-55 hover:opacity-100 hover:bg-paper/55"
                  }`}
                >
                  <div className="flex items-center justify-between meta-label">
                    <span className={isSelected ? "text-terracotta" : "text-muted"}>
                      0{idx + 1}
                    </span>
                    <span className="text-muted">{plate.year}</span>
                  </div>

                  <h3 className="font-serif text-3xl text-ink leading-tight transition-transform duration-[var(--dur-hover-out)] group-hover:duration-[var(--dur-hover-in)] group-hover:translate-x-1">
                    {plate.title}
                  </h3>

                  <p className="body-sm text-body">
                    {plate.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
