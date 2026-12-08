"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { aboutData, lanyardTheme } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

const Lanyard = dynamic(() => import("@/components/ui/Lanyard"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <span className="meta-label text-muted">Loading pass</span>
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
    <section className="relative w-full min-h-[100svh] flex flex-col justify-center pt-28 sm:pt-32 pb-14 sm:pb-16 bg-paper overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-10">
        {/* Clean Floating Breadcrumb Row (Zero Divider Line) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-paper-deep/75 text-ink hover:bg-paper-deep hover:text-terracotta transition-[background-color,color,transform] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] text-[0.875rem] font-medium active:scale-[0.97] group"
            aria-label="Return to portfolio home"
          >
            <span className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true">
              ←
            </span>
            <span>Portfolio</span>
          </Link>
          <span className="meta-label text-muted">Pune, India · 18°31&apos;N</span>
        </div>

        {/* Hero Title + Unboxed 3D Lanyard Pass */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <Reveal>
                <h1 className="display-mega text-ink leading-[0.9]">
                  The mind behind
                  <br />
                  the <em className="font-serif">machine.</em>
                </h1>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="body-editorial text-body text-lg sm:text-xl max-w-[46ch]">
                  {aboutData.bioLead}
                </p>
              </Reveal>
            </div>

            {/* Borderless Soft Metadata Pills & Links (Zero Table Lines) */}
            <Reveal delay={0.14}>
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2.5 text-[0.9375rem] text-ink">
                  <span className="px-4 py-2 rounded-full bg-paper-deep/75 font-medium">
                    {aboutData.name}
                  </span>
                  <span className="px-4 py-2 rounded-full bg-paper-deep/75 text-body">
                    Born {aboutData.dobFormatted} · {aboutData.age}
                  </span>
                  <a
                    href={`mailto:${aboutData.emails.primary}`}
                    className="px-4 py-2 rounded-full bg-paper-deep/75 text-terracotta hover:bg-terracotta hover:text-on-ink transition-[background-color,color,transform] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] active:scale-[0.97]"
                  >
                    {aboutData.emails.primary}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-[0.875rem] font-medium">
                  <a
                    href={aboutData.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={aboutData.socials.devto}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                  >
                    Dev.to ↗
                  </a>
                  <a
                    href={aboutData.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Unboxed, Free-Hanging 3D Editorial Lanyard */}
          <div
            ref={lanyardTriggerRef}
            className="lg:col-span-5 flex flex-col items-center justify-center"
          >
            <div className="w-full max-w-[420px] h-[380px] sm:h-[440px] md:h-[490px] relative rounded-[28px] bg-[radial-gradient(circle_at_50%_48%,var(--color-paper-deep),transparent_74%)]">
              {lanyardActive ? (
                <Lanyard
                  frontImage="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-editorial-pass.webp"
                  backImage="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-spiderman.webp"
                  imageFit="cover"
                  finish="glossy"
                  cardColor={lanyardTheme.cardColor}
                  strapColor={lanyardTheme.strapColor}
                  metal="silver"
                  gravity={1}
                  damping={0.55}
                  elasticity={0.48}
                  breeze={0.32}
                  size={0.62}
                  strapLength={0.42}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="meta-label text-muted">Editorial pass</span>
                </div>
              )}
            </div>
            <p className="meta-label text-muted mt-2 text-center select-none">
              Drag to swing · Click to flip
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
