"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { gsap } from "@/lib/gsap";
import { scrollToSection } from "@/lib/lenis";
import { PlateFrame } from "@/components/primitives/PlateFrame";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { HairlineFolio } from "@/components/primitives/HairlineFolio";

export function Act06Horizon() {
  const containerRef = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const birdsRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        if (plateRef.current) {
          gsap.to(plateRef.current, {
            scale: 1.14,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.9,
            },
          });
        }

        if (birdsRef.current) {
          gsap.to(birdsRef.current, {
            xPercent: 32,
            yPercent: -16,
            rotate: -4,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.9,
            },
          });
        }
      });

      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { opacity: 0, clipPath: "inset(0 0 100% 0)" },
          {
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.8,
            ease: "expo.out",
            clearProps: "clipPath,willChange",
            scrollTrigger: {
              trigger: headlineRef.current,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      id="contact"
      ref={containerRef}
      className="relative min-h-[92svh] w-full pt-20 sm:pt-28 md:pt-32 pb-[max(2rem,env(safe-area-inset-bottom))] sm:pb-[max(2.5rem,env(safe-area-inset-bottom))] bg-paper-static overflow-hidden flex flex-col justify-between"
      aria-label="Act 06: The Horizon and Footer"
    >
      {/* Background horizon plate — desktop */}
      <div
        ref={plateRef}
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45 z-0 scale-[1.03] will-change-transform hidden md:block"
      >
        <Image
          src="https://ik.imagekit.io/9pfz6g8ri/footer.png"
          alt="Classical stone columns framing a bright mountain valley under a blue sky with doves and wildflowers"
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>

      {/* Fixed top dissolve veil (outside parallax plateRef so no edge ever shows) */}
      <div
        className="absolute inset-x-0 top-0 h-[44%] min-h-[240px] pointer-events-none z-10 fade-from-paper-top hidden md:block"
        aria-hidden="true"
      />

      {/* Birds drifting in flight — desktop only */}
      <div
        ref={birdsRef}
        className="absolute right-8 lg:right-20 top-20 md:top-28 w-28 h-20 md:w-36 md:h-28 pointer-events-none z-10 opacity-85 will-change-transform hidden md:block"
        aria-hidden="true"
      >
        <Image
          src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/07-act6-horizon/a6-birds.webp"
          alt=""
          fill
          sizes="144px"
          className="object-contain"
        />
      </div>

      {/* Main Closing Invitation */}
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 flex flex-col gap-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Left: Invitation Copy & Contact */}
          <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
            <h2
              ref={headlineRef}
              className="display-mega text-ink font-normal leading-[0.94] will-change-transform"
            >
              Let&apos;s make something
              <br />
              <em className="font-serif">worth keeping.</em>
            </h2>

            <div className="flex flex-col gap-5 pt-4 sm:pt-6">
              <div>
                <a
                  href={`mailto:${profile.email}`}
                  className="font-serif text-[1.45rem] min-[400px]:text-2xl sm:text-3xl md:text-4xl lg:display-lg text-ink hover:text-terracotta underline decoration-hairline-strong hover:decoration-terracotta underline-offset-8 break-words inline-block hover:translate-x-1 transition-[transform,color,text-decoration-color] duration-[var(--dur-base)] ease-[var(--ease-snappy)]"
                  aria-label={`Send email to ${profile.email}`}
                >
                  {profile.email}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 pt-1">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-label text-ink hover:text-terracotta transition-colors text-xs font-semibold py-2 pr-2 inline-flex items-center min-h-[44px]"
                >
                  GITHUB ↗
                </a>
                <span className="text-hairline-strong hidden sm:inline">/</span>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-label text-ink hover:text-terracotta transition-colors text-xs font-semibold py-2 px-2 inline-flex items-center min-h-[44px]"
                >
                  LINKEDIN ↗
                </a>
                <span className="text-hairline-strong hidden sm:inline">/</span>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-label text-ink hover:text-terracotta transition-colors text-xs font-semibold py-2 px-2 inline-flex items-center min-h-[44px]"
                >
                  RÉSUMÉ ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right: Interactive Hairline Folio + Editorial Dispatch Note */}
          <div className="lg:col-span-4 flex flex-col gap-5 lg:mb-2">
            <HairlineFolio />

            <div className="flex flex-col gap-4 border-t border-hairline-strong pt-5">
              <span className="meta-label text-muted">DISPATCH · {profile.location.toUpperCase()}</span>
              <p className="body-sm text-body leading-relaxed">
                {profile.status}. Explore full system breakdowns in Work or the interactive pass on About.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-pill border border-hairline-strong bg-paper/90 hover:border-terracotta hover:text-terracotta text-ink meta-label text-[0.6875rem] transition-colors min-h-[40px]"
                >
                  <span>ABOUT & PASS</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-pill bg-ink text-on-ink hover:bg-terracotta meta-label text-[0.6875rem] transition-colors min-h-[40px]"
                >
                  <span>ALL PROJECTS</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Editorial Footer */}
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 mt-14 sm:mt-20 pt-8 border-t border-hairline-strong/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-[0.875rem]">
          <div className="flex flex-col gap-2">
            <span className="meta-label text-muted">IDENTITY</span>
            <p className="font-serif text-xl text-ink">{profile.name}</p>
            <p className="body-sm text-ink-soft font-medium">{profile.location}</p>
            <p className="body-sm text-body">{profile.status}</p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="meta-label text-muted">NAVIGATE</span>
            <nav className="flex flex-col items-start gap-1.5 font-medium" aria-label="Footer navigation">
              <button
                type="button"
                onClick={() => scrollToSection("arrival")}
                className="text-ink hover:text-terracotta transition-colors py-1.5 cursor-pointer"
              >
                Arrival (Hero)
              </button>
              <Link href="/projects" className="text-ink hover:text-terracotta transition-colors py-1.5">
                Selected Work
              </Link>
              <Link href="/about" className="text-ink hover:text-terracotta transition-colors py-1.5">
                About & Plates
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection("studio")}
                className="text-ink hover:text-terracotta transition-colors py-1.5 cursor-pointer"
              >
                The Studio
              </button>
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="meta-label text-muted">ELSEWHERE</span>
              <div className="flex flex-col gap-1.5 font-medium">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1.5"
                >
                  GitHub Profile ↗
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1.5"
                >
                  LinkedIn Profile ↗
                </a>
                <Link href="/colophon" className="text-ink hover:text-terracotta transition-colors py-1.5">
                  Site Colophon
                </Link>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <p className="meta-label text-muted text-[0.625rem]">
                {profile.copyright}
              </p>
              <p className="font-mono text-[0.6875rem] text-muted">
                {profile.colophon}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile horizon plate */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 mt-10 block md:hidden">
        <PlateFrame
          caption="PLATE 06 — THE HORIZON · COLUMNS OVER THE VALLEY"
          aspectRatio="16/9"
        >
          <div className="relative w-full h-full overflow-hidden">
            <SkeletonImage
              src="https://ik.imagekit.io/9pfz6g8ri/footer.png"
              alt="Classical stone columns framing a bright mountain valley under a blue sky with doves and wildflowers"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </PlateFrame>
      </div>
    </footer>
  );
}
