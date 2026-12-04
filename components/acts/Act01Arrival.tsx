"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollToSection } from "@/lib/lenis";

export function Act01Arrival() {
  const containerRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const cloudsFarRef = useRef<HTMLDivElement>(null);
  const heronRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const handStrokeRef = useRef<SVGPathElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const portraitWrapperRef = useRef<HTMLDivElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Entrance timeline: Line-by-line clip wipe for Instrument Serif headline
      // Coordinate with HelloPreloader's "o" portal opening when landing fresh.
      const pendingPreloader =
        document.documentElement.dataset.helloPending === "1";
      introTlRef.current = gsap.timeline({ paused: pendingPreloader });
      const introTl = introTlRef.current;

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

      // 2. Scroll-driven multiplane camera choreography
      const mm = gsap.matchMedia();

      // Mobile
      mm.add("(max-width: 767px)", () => {
        if (skyRef.current) {
          gsap.to(skyRef.current, {
            scale: 1.1,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (cloudsFarRef.current) {
          gsap.to(cloudsFarRef.current, {
            yPercent: -12,
            xPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (portraitWrapperRef.current) {
          gsap.to(portraitWrapperRef.current, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.9,
            },
          });
        }
        if (contentRef.current) {
          gsap.to(contentRef.current, {
            y: -30,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "30% top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
      });

      // Desktop
      mm.add("(min-width: 768px)", () => {
        if (skyRef.current) {
          gsap.to(skyRef.current, {
            scale: 1.18,
            yPercent: 14,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (cloudsFarRef.current) {
          gsap.to(cloudsFarRef.current, {
            yPercent: -28,
            xPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (heronRef.current) {
          gsap.to(heronRef.current, {
            xPercent: 45,
            yPercent: -35,
            rotate: 8,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (portraitWrapperRef.current) {
          gsap.to(portraitWrapperRef.current, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.9,
            },
          });
        }
        if (contentRef.current) {
          gsap.to(contentRef.current, {
            y: -70,
            opacity: 0.15,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "35% top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="arrival"
      ref={containerRef}
      className="relative min-h-[100svh] w-full bg-paper-static overflow-hidden flex flex-col justify-between pt-[72px] pb-16"
      aria-label="Act 01: Arrival"
    >
      {/* Background Constable painted sky plate */}
      <div
        ref={skyRef}
        className="absolute inset-0 -top-16 -bottom-16 w-full h-[120%] pointer-events-none z-0 scale-[1.04] will-change-transform"
      >
        <Image
          src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-sky-plate.webp"
          alt="John Constable atmospheric sky study with warm horizon and luminous cloud banks"
          fill
          priority
          sizes="100vw"
          className="object-cover object-top opacity-95"
        />
      </div>

      {/* Cloud layer: Far (bottom-left) */}
      <div
        ref={cloudsFarRef}
        className="absolute -bottom-8 -left-12 w-[320px] sm:w-[480px] md:w-[650px] h-[200px] sm:h-[300px] md:h-[380px] pointer-events-none z-10 opacity-80 will-change-transform"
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

      {/* Seamless bottom dissolve into #FEFEF9 paper */}
      <div
        className="absolute inset-x-0 bottom-0 h-44 sm:h-56 md:h-64 pointer-events-none z-[15] fade-to-paper-bottom"
        aria-hidden="true"
      />

      {/* Heron floating top right */}
      <div
        ref={heronRef}
        className="absolute top-20 md:top-28 right-6 md:right-[12%] w-16 h-16 sm:w-20 sm:h-20 md:w-32 md:h-32 pointer-events-none z-10 opacity-85 will-change-transform"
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

      {/* Content Container: Asymmetric 12-column layout */}
      <div
        ref={contentRef}
        className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 flex-1 flex flex-col justify-end"
      >
        {/* Main Content Grid: H1 baseline lands at ~65% */}
        <div
          data-hero-stage
          className="pt-10 md:pt-32 lg:pt-36 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end will-change-transform"
        >
          {/* Main Title & Subtitle */}
          <div className="lg:col-span-7 flex flex-col gap-6">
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
            <div className="w-full max-w-[320px] sm:max-w-[360px] md:max-w-[400px] lg:max-w-[430px]">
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
    </section>
  );
}
