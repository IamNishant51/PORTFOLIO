"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export interface SunsetSkylineHeroProps {
  imageSrc: string;
  imageAlt: string;
  /** Name that composes in over the plate once the copy has cleared. Decorative. */
  brandMark?: string;
  scrollHint?: string;
  /** Extra scroll distance (px) the stage stays locked on desktop. */
  scrubDistance?: number;
  id?: string;
  ariaLabel?: string;
  /** Decorative layers that must ride the zooming plate (clouds, birds). */
  backdrop?: ReactNode;
  children: ReactNode;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Locked scroll-scrub hero. The stage sticks for `scrubDistance` px while the
 * plate zooms, the copy lifts away and the name composes in. Native scroll
 * throughout (no wheel hijack), so keyboard, trackpad and scrollbar all work.
 * Desktop only; below 1024px it renders as a normal static hero.
 */
export function SunsetSkylineHero({
  imageSrc,
  imageAlt,
  brandMark,
  scrollHint = "Scroll",
  scrubDistance = 2000,
  id,
  ariaLabel,
  backdrop,
  children,
}: SunsetSkylineHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      section.style.height = `calc(100svh + ${scrubDistance}px)`;

      const apply = (p: number) => {
        if (imageRef.current) {
          imageRef.current.style.transform = `translate3d(0, ${(-p * 3).toFixed(2)}%, 0) scale(${(1.04 + p * 0.12).toFixed(3)})`;
        }

        const out = clamp01(p / 0.34);
        if (contentRef.current) {
          contentRef.current.style.opacity = String(1 - out);
          contentRef.current.style.transform = `translate3d(0, ${(-out * 40).toFixed(1)}px, 0)`;
          contentRef.current.toggleAttribute("inert", out > 0.5);
        }

        const mark = clamp01((p - 0.44) / 0.28);
        if (markRef.current) {
          markRef.current.style.opacity = String(mark);
          markRef.current.style.transform = `translate3d(0, ${((1 - mark) * 24).toFixed(1)}px, 0) scale(${(0.96 + mark * 0.04).toFixed(3)})`;
        }

        if (progressRef.current) {
          progressRef.current.style.scale = `${p} 1`;
        }
        if (hintRef.current) {
          hintRef.current.style.opacity = p > 0.01 ? "0" : "1";
        }
      };

      apply(0);

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
      });

      return () => {
        st.kill();
        section.style.height = "";
        for (const ref of [imageRef, contentRef, markRef, progressRef, hintRef]) {
          if (ref.current) ref.current.style.cssText = "";
        }
        contentRef.current?.removeAttribute("inert");
      };
    });

    return () => mm.revert();
  }, [scrubDistance]);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-label={ariaLabel}
      className="relative w-full bg-paper-static"
    >
      <div
        data-hero-stage
        className="relative flex min-h-[100svh] w-full flex-col overflow-hidden lg:sticky lg:top-0 lg:h-[100svh] lg:min-h-0"
      >
        <div
          ref={imageRef}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
          {backdrop}
        </div>

        <div
          ref={contentRef}
          className="relative z-20 flex w-full flex-1 flex-col will-change-transform lg:absolute lg:inset-0"
        >
          {children}
        </div>

        {brandMark && (
          <div
            ref={markRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[19] flex items-center justify-center px-6 text-center opacity-0 will-change-transform"
          >
            <span className="display-mega italic text-ink/90">{brandMark}</span>
          </div>
        )}

        <div
          className="fade-to-paper-bottom pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-44 sm:h-56 md:h-64"
          aria-hidden="true"
        />

        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-300 lg:flex"
        >
          <span className="meta-label">{scrollHint}</span>
          <svg
            width="12"
            height="16"
            viewBox="0 0 12 16"
            aria-hidden="true"
            className="text-muted"
          >
            <path
              d="M6 1 L6 15 M1.5 10.5 L6 15 L10.5 10.5"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 z-30 h-px bg-hairline-strong"
          aria-hidden="true"
        >
          <div
            ref={progressRef}
            className="h-full w-full origin-left scale-x-0 bg-ink"
          />
        </div>
      </div>
    </section>
  );
}
