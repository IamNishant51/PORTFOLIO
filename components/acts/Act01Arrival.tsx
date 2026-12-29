"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { SunsetSkylineHero } from "@/components/ui/sunset-skyline-hero";
import GradientText from "@/components/ui/GradientText";
import SpecularButton from "@/components/ui/SpecularButton";
import { gsap, onPageVisible } from "@/lib/gsap";
import { scrollToSection } from "@/lib/lenis";

const SKY_PLATE =
  "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-sky-plate.webp";

export function Act01Arrival() {
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const portraitWrapperRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLElement>(null);
  const heronRef = useRef<HTMLDivElement>(null);
  const cloudsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cancelIntro = () => {};
    const ctx = gsap.context(() => {
      const introTl = gsap.timeline({ paused: true });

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

      if (subRef.current) {
        introTl.fromTo(
          subRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.65, ease: "expo.out", clearProps: "transform" },
          "-=0.5"
        );
      }

      if (ctasRef.current) {
        introTl.fromTo(
          ctasRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", clearProps: "transform" },
          "-=0.45"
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
            duration: 0.85,
            ease: "expo.out",
            clearProps: "transform,willChange",
          },
          "-=0.65"
        );
      }

      cancelIntro = onPageVisible(() => introTl.play());

      // Depth: the portrait, heron and clouds sit at different distances from the pointer
      gsap.matchMedia().add("(min-width: 1024px) and (hover: hover) and (pointer: fine)", () => {
        const layers = [
          { el: portraitRef.current, reach: -12 },
          { el: heronRef.current, reach: 26 },
          { el: cloudsRef.current, reach: 16 },
        ].map(({ el, reach }) => ({
          reach,
          x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (window.scrollY > window.innerHeight) return;
          const px = (e.clientX / window.innerWidth) * 2 - 1;
          const py = (e.clientY / window.innerHeight) * 2 - 1;
          layers.forEach((l) => {
            l.x(px * l.reach);
            l.y(py * l.reach * 0.6);
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
    });

    return () => {
      cancelIntro();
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
      scrollHint="Scroll to explore"
      backdrop={
        <>
          {/* Cloud layer: Far (bottom-left) */}
          <div
            ref={cloudsRef}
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
            ref={heronRef}
            className="pointer-events-none hidden sm:block absolute right-6 top-20 h-20 w-20 opacity-85 md:right-[10%] md:top-24 md:h-28 md:w-28"
            aria-hidden="true"
          >
            <Image
              src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/a1-heron.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 80px, 112px"
              className="object-contain"
            />
          </div>
        </>
      }
    >
      {/* Editorial Poster Hero Container */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pb-12 pt-[88px] sm:px-8 sm:pb-14 sm:pt-28 md:px-12 lg:pb-16">
        {/* Main Poster Grid: Bold Condensed Type + Clean Portrait */}
        <div className="grid grid-cols-1 items-center gap-7 py-4 sm:gap-9 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-4">
          {/* Left / Foreground Display Stack */}
          <div className="relative z-30 flex flex-col gap-5 sm:gap-6 lg:col-span-7">
            <h1 className="font-display uppercase leading-[0.86] tracking-[-0.02em] text-[clamp(4.25rem,21.5vw,6rem)] md:text-[clamp(5.5rem,13vw,8.5rem)] lg:text-[clamp(6.25rem,9.8vw,9.75rem)] select-none">
              <span className="block overflow-hidden px-[0.03em] -mx-[0.03em] pb-[0.04em]">
                <span ref={line1Ref} className="block font-extrabold text-ink will-change-transform">
                  Software
                </span>
              </span>
              <span className="block overflow-hidden px-[0.04em] -mx-[0.04em] pb-[0.08em]">
                <span
                  ref={line2Ref}
                  className="block font-semibold text-terracotta will-change-transform"
                >
                  <GradientText
                    colors={[
                      "var(--color-ink)",
                      "var(--color-terracotta)",
                      "var(--color-sky-deep)",
                      "var(--color-muted)",
                    ]}
                    animationSpeed={8}
                    variant="flow"
                    scale={1.9}
                    glow={0}
                    followPointer
                  >
                    Engineer
                  </GradientText>
                </span>
              </span>
            </h1>

            {/* Positioning & CTAs */}
            <div className="flex flex-col gap-5 max-w-[30rem]">
              <div ref={subRef} className="flex items-start gap-3.5">
                <span
                  className="mt-1.5 hidden sm:block h-8 w-[1px] shrink-0 bg-ink/35"
                  aria-hidden="true"
                />
                <p className="body-editorial text-ink-soft">
                  <span className="font-medium text-ink">
                    I build interfaces, developer tools, and local-first coding agents.
                  </span>{" "}
                  <span className="text-body">
                    <span className="font-medium text-ink-soft">15+</span> shipped tools with{" "}
                    <span className="font-medium text-ink-soft">10,340</span> community downloads.
                  </span>
                </p>
              </div>

              <div
                ref={ctasRef}
                className="flex flex-wrap items-center gap-3.5 sm:gap-4"
              >
                <SpecularButton
                  size="sm"
                  onClick={() => scrollToSection("work")}
                  className="min-h-[44px] group"
                >
                  <span>View the work</span>
                  <span
                    className="ml-1 transition-transform duration-[var(--dur-hover-out)] group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </SpecularButton>

                <SpecularButton
                  variant="light"
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="sm"
                  className="min-h-[44px]"
                >
                  <span>Résumé</span>
                  <span className="ml-1 text-xs" aria-hidden="true">
                    ↗
                  </span>
                </SpecularButton>
              </div>
            </div>
          </div>

          {/* Right Portrait Plate */}
          <div
            ref={portraitWrapperRef}
            className="lg:col-span-5 flex justify-center lg:justify-end pt-1 lg:pt-0 relative z-20 will-change-transform"
          >
            <div className="relative w-full max-w-[270px] sm:max-w-[330px] md:max-w-[360px] lg:max-w-[360px]">
              <figure ref={portraitRef} className="relative z-10 w-full">
                <div
                  className="w-full p-2 sm:p-[10px] bg-paper-edge border border-hairline-strong rounded-xs overflow-hidden relative shadow-[0_18px_48px_-16px_rgba(27,25,22,0.22)]"
                  style={{ aspectRatio: "3/4" }}
                >
                  <div className="relative w-full h-full overflow-hidden rounded-[1px]">
                    <SkeletonImage
                      src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/02-act1-arrival/hero-slit-portrait.webp"
                      alt="Optical prism slit-scan portrait of Nishant Unavane with quote: Not every unanswered question needs an immediate answer, some clarity takes living."
                      fill
                      priority
                      sizes="(max-width: 768px) 340px, 390px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </div>

        {/* Spacer for bottom Scroll Cue */}
        <div className="h-4 lg:h-8" aria-hidden="true" />
      </div>
    </SunsetSkylineHero>
  );
}
