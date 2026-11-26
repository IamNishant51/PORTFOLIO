"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { aboutData } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

const Lanyard = dynamic(() => import("@/components/ui/Lanyard"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center border border-hairline bg-paper-soft/70 rounded-xs gap-2">
      <span className="meta-label text-muted text-xs">EDITORIAL PASS ARTIFACT</span>
      <span className="meta-label text-muted/70 text-[0.625rem]">( INITIALIZING 3D )</span>
    </div>
  ),
});

export function AboutHero() {
  const lanyardTriggerRef = useRef<HTMLDivElement>(null);
  const [lanyardActive, setLanyardActive] = useState(false);

  useEffect(() => {
    const el = lanyardTriggerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLanyardActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative w-full pt-28 sm:pt-36 pb-16 sm:pb-24 border-b border-hairline">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-10">
        {/* Top Breadcrumb & Archive Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4 meta-label text-[0.6875rem]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-ink hover:text-terracotta transition-colors py-2 pr-3 min-h-[44px] group"
            aria-label="Return to portfolio home"
          >
            <span className="transition-transform group-hover:-translate-x-1" aria-hidden="true">
              ←
            </span>
            <span>INDEX / PORTFOLIO</span>
          </Link>
          <div className="flex items-center gap-3 text-muted">
            <span>ARCHIVE DOSSIER</span>
            <span aria-hidden="true">·</span>
            <span className="text-terracotta">PUNE, IN</span>
          </div>
        </div>

        {/* Hero Title + Interactive 3D Editorial Pass */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <Reveal>
                <span className="meta-label text-terracotta tracking-[0.22em]">
                  DOSSIER & BIOGRAPHY
                </span>
              </Reveal>
              <Reveal delay={0.08}>
                <h1 className="display-mega text-ink font-normal leading-[0.92]">
                  The mind behind
                  <br />
                  the <em className="font-serif">machine.</em>
                </h1>
              </Reveal>
              <Reveal delay={0.14}>
                <p className="font-serif italic text-xl sm:text-2xl md:text-3xl text-ink-soft max-w-[56ch] leading-snug">
                  &ldquo;{aboutData.bioLead}&rdquo;
                </p>
              </Reveal>
            </div>

            {/* Clean Hairline Civil Register Ledger (No nested boxy container) */}
            <div className="border-t border-hairline-strong divide-y divide-hairline font-mono text-xs sm:text-[0.8125rem]">
              <div className="py-3 grid grid-cols-3 gap-4 items-baseline">
                <span className="meta-label text-muted">NAME</span>
                <span className="col-span-2 text-ink font-medium">{aboutData.name}</span>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4 items-baseline">
                <span className="meta-label text-muted">BORN</span>
                <span className="col-span-2 text-ink">
                  {aboutData.dobFormatted} <span className="text-terracotta">({aboutData.age} YRS)</span>
                </span>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4 items-baseline">
                <span className="meta-label text-muted">BASE</span>
                <span className="col-span-2 text-ink">
                  {aboutData.location} · <span className="text-muted">{aboutData.coordinates}</span>
                </span>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4 items-baseline">
                <span className="meta-label text-muted">CORRESPONDENCE</span>
                <a
                  href={`mailto:${aboutData.emails.primary}`}
                  className="col-span-2 text-terracotta hover:underline break-all"
                >
                  {aboutData.emails.primary}
                </a>
              </div>
              <div className="py-3.5 flex flex-wrap items-center gap-5 meta-label text-xs">
                <a
                  href={aboutData.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  GITHUB ↗
                </a>
                <span className="text-hairline-strong" aria-hidden="true">·</span>
                <a
                  href={aboutData.socials.devto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  DEV.TO ↗
                </a>
                <span className="text-hairline-strong" aria-hidden="true">·</span>
                <a
                  href={aboutData.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  LINKEDIN ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Relocated 3D Interactive Metallic/Editorial Lanyard Pass */}
          <div
            ref={lanyardTriggerRef}
            className="lg:col-span-5 flex flex-col items-center justify-center"
          >
            <div className="w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] h-[360px] sm:h-[420px] md:h-[460px] relative rounded-xs border border-hairline bg-paper-soft/55">
              {lanyardActive ? (
                <Lanyard
                  frontImage="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-editorial-pass.webp"
                  backImage="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-spiderman.webp"
                  imageFit="cover"
                  finish="glossy"
                  cardColor="#E5DDD0"
                  strapColor="#24201C"
                  metal="silver"
                  gravity={1}
                  damping={0.55}
                  elasticity={0.48}
                  breeze={0.32}
                  size={0.62}
                  strapLength={0.42}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                  <span className="meta-label text-muted text-xs">EDITORIAL PASS ARTIFACT</span>
                  <span className="meta-label text-muted/70 text-[0.625rem]">( PRESS PASS )</span>
                </div>
              )}
            </div>
            <p className="meta-label text-muted text-[0.625rem] tracking-wider mt-3 text-center select-none">
              ( EDITORIAL PASS · DRAG TO SWING · CLICK TO FLIP )
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
