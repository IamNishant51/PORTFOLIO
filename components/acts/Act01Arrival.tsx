"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { SunsetSkylineHero } from "@/components/ui/sunset-skyline-hero";
import { gsap } from "@/lib/gsap";
import { scrollToSection } from "@/lib/lenis";

const SKY_PLATE =
  "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-sky-plate.webp";

export function Act01Arrival() {
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const handStrokeRef = useRef<SVGPathElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const portraitWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      // Entrance timeline: line-by-line clip wipe for the serif headline.
      // Coordinate with HelloPreloader's "o" portal opening when landing fresh.
      const pendingPreloader =
        document.documentElement.dataset.helloPending === "1";
      const introTl = gsap.timeline({ paused: pendingPreloader });

      if (line1Ref.current && line2Ref.current) {
        introTl
          .fromTo(
            line1Ref.current,
            { clipPath: "inset(0 0 100% 0)", yPercent: 18, opacity: 0 },
            {
              clipPath: "inset(0 0 0% 0)",
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              ease: "expo.out",
              clearProps: "clipPath,transform,willChange",
            }
          )
          .fromTo(
            line2Ref.current,
            { clipPath: "inset(0 0 100% 0)", yPercent: 18, opacity: 0 },
            {
              clipPath: "inset(0 0 0% 0)",
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              ease: "expo.out",
              clearProps: "clipPath,transform,willChange",
            },
            "-=0.7"
          );
      }

      if (handStrokeRef.current) {
        const len = handStrokeRef.current.getTotalLength();
        introTl.fromTo(
          handStrokeRef.current,
          { strokeDasharray: len, strokeDashoffset: len, opacity: 0 },
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 0.7,
            ease: "expo.out",
          },
          "-=0.45"
        );
      }

      if (subRef.current) {
        introTl.fromTo(
          subRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", clearProps: "transform" },
          "-=0.55"
        );
      }

      if (ctasRef.current) {
        introTl.fromTo(
          ctasRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "expo.out", clearProps: "transform" },
          "-=0.5"
        );
      }

      if (portraitWrapperRef.current) {
        introTl.fromTo(
          portraitWrapperRef.current,
          { opacity: 0, y: 24, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: "expo.out",
            clearProps: "transform,willChange",
          },
          "-=0.6"
        );
      }

      if (pendingPreloader) {
        const playPortalReveal = () => {
          introTl.play();
        };
        window.addEventListener("hello:portal-open", playPortalReveal, { once: true });
        // Safety fallback so hero content always completes even if preloader bails
        const fallbackTimer = window.setTimeout(() => {
          if (introTl.paused()) introTl.play();
        }, 2600);
        return () => {
          window.removeEventListener("hello:portal-open", playPortalReveal);
          window.clearTimeout(fallbackTimer);
        };
      }
    });

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <SunsetSkylineHero
      id="arrival"
      ariaLabel="Act 01: Arrival"
      imageSrc={SKY_PLATE}
      imageAlt="John Constable atmospheric sky study with warm horizon and luminous cloud banks"
      brandMark={profile.name}
      backdrop={
        <>
          {/* Cloud layer: Far (bottom-left) */}
          <div
            className="pointer-events-none absolute -bottom-8 -left-12 h-[200px] w-[320px] opacity-80 sm:h-[300px] sm:w-[480px] md:h-[380px] md:w-[650px]"
            aria-hidden="true"
          >
            <Image
              src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-clouds-far.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 480px, 650px"
              className="object-contain"
            />
          </div>

          {/* Heron floating top right */}
          <div
            className="pointer-events-none absolute right-6 top-20 h-16 w-16 opacity-85 sm:h-20 sm:w-20 md:right-[12%] md:top-28 md:h-32 md:w-32"
            aria-hidden="true"
          >
            <Image
              src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-heron.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 80px, 128px"
              className="object-contain"
            />
          </div>
        </>
      }
    >
      {/* Content Container: Asymmetric 12-column layout */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-6 pb-16 pt-[72px] md:px-12">
        {/* Main Content Grid: H1 baseline lands at ~65% */}
        <div className="grid grid-cols-1 items-end gap-10 pb-8 pt-10 md:pt-32 lg:grid-cols-12 lg:pt-24">
          {/* Main Title & Subtitle */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h1 className="display-mega text-ink font-normal leading-[0.92]">
              <span className="block overflow-hidden pb-1">
                <span ref={line1Ref} className="block will-change-transform">
                  Software,
                </span>
              </span>
              <span className="block overflow-hidden pb-3">
                <span ref={line2Ref} className="block will-change-transform">
                  made by{" "}
                  <em className="relative inline-block font-serif italic font-normal text-ink pr-[0.04em]">
                    hand.
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 14"
                      preserveAspectRatio="none"
                      className="absolute left-0 -bottom-[0.03em] w-full h-[0.13em] text-terracotta/90 pointer-events-none"
                    >
                      <path
                        ref={handStrokeRef}
                        d="M3 10.5 C 48 4.2, 118 2.8, 177 8.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </em>
                </span>
              </span>
            </h1>

            <p
              ref={subRef}
              className="body-editorial text-body text-lg md:text-xl max-w-[58ch] leading-relaxed"
            >
              I build interfaces, developer tools, and local-first coding agents.
              15+ shipped tools with 10,340 community downloads.
            </p>

            {/* CTAs */}
            <div
              ref={ctasRef}
              className="flex flex-wrap items-center gap-4 sm:gap-5 pt-2"
            >
              <button
                type="button"
                onClick={() => scrollToSection("work")}
                className="inline-flex items-center justify-center px-6 py-3 rounded-pill bg-ink text-on-ink font-semibold text-[0.875rem] hover:bg-terracotta transition-[transform,background-color] duration-[var(--dur-base)] ease-[var(--ease-snappy)] active:scale-[0.97] min-h-[44px] shadow-sm group cursor-pointer"
              >
                <span>View the work</span>
                <span
                  className="ml-2 font-serif text-sm transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </button>

              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-3 rounded-pill border border-hairline-strong hover:border-ink bg-transparent text-ink font-semibold text-[0.875rem] transition-[transform,border-color,background-color] duration-[var(--dur-base)] ease-[var(--ease-snappy)] active:scale-[0.97] hover:bg-paper-soft min-h-[44px]"
              >
                <span>Résumé</span>
                <span className="ml-1 text-xs" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Hero Optical Prism Portrait Plate */}
          <div
            ref={portraitWrapperRef}
            className="lg:col-span-5 flex justify-center lg:justify-end pb-2 pt-6 lg:pt-0 will-change-transform"
          >
            <div className="w-full max-w-[320px] sm:max-w-[360px] md:max-w-[400px] lg:max-w-[360px]">
              <figure className="w-full flex flex-col gap-2.5 min-w-0">
                <div
                  className="w-full p-[10px] bg-paper-edge border border-hairline-strong rounded-xs overflow-hidden relative shadow-[0_8px_32px_rgba(27,25,22,0.08)]"
                  style={{ aspectRatio: "3/4" }}
                >
                  <div className="relative w-full h-full overflow-hidden rounded-[1px]">
                    <SkeletonImage
                      src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-slit-portrait.webp"
                      alt="Optical prism slit-scan portrait of Nishant Unavane with quote: Not every unanswered question needs an immediate answer, some clarity takes living."
                      fill
                      priority
                      sizes="(max-width: 768px) 360px, 430px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </SunsetSkylineHero>
  );
}
