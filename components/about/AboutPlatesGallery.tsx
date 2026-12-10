"use client";

import { useState, useRef, useEffect } from "react";
import { aboutData, defaultPaperTheme, plateThemePalettes, type PlateThemePalette } from "@/content/about";
import { PlateFrame } from "@/components/primitives/PlateFrame";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

function getLuminance(color: string): number {
  let r = 255;
  let g = 255;
  let b = 255;
  const hex = color.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const v = parseInt(hex[1], 16);
    r = (v >> 16) & 255;
    g = (v >> 8) & 255;
    b = v & 255;
  } else {
    const m = color.match(/(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/);
    if (m) {
      r = Number(m[1]);
      g = Number(m[2]);
      b = Number(m[3]);
    }
  }
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function applyPaletteToRoot(palette: PlateThemePalette) {
  const root = document.documentElement;
  const body = document.body;
  root.style.setProperty("--color-paper", palette.bg);
  root.style.setProperty("--color-paper-soft", palette.soft);
  root.style.setProperty("--color-paper-deep", palette.deep);
  root.style.setProperty("--color-paper-edge", palette.edge);
  root.style.setProperty("--color-ink", palette.ink);
  root.style.setProperty("--color-ink-soft", palette.inkSoft);
  root.style.setProperty("--color-body", palette.body);
  root.style.setProperty("--color-muted", palette.muted);
  body.style.backgroundColor = palette.bg;
  root.style.backgroundColor = palette.bg;
  root.dataset.plateDark = palette.isDark ? "1" : "0";
}

function clearRootPalette() {
  const root = document.documentElement;
  const body = document.body;
  const props = [
    "--color-paper",
    "--color-paper-soft",
    "--color-paper-deep",
    "--color-paper-edge",
    "--color-ink",
    "--color-ink-soft",
    "--color-body",
    "--color-muted",
  ];
  for (const p of props) {
    root.style.removeProperty(p);
  }
  body.style.backgroundColor = "";
  root.style.backgroundColor = "";
  delete root.dataset.plateScrub;
  delete root.dataset.plateDark;
}

function interpolatePalette(a: PlateThemePalette, b: PlateThemePalette, t: number): PlateThemePalette {
  const clamped = Math.max(0, Math.min(1, t));
  const bg = gsap.utils.interpolate(a.bg, b.bg, clamped);
  const soft = gsap.utils.interpolate(a.soft, b.soft, clamped);
  const deep = gsap.utils.interpolate(a.deep, b.deep, clamped);
  const edge = gsap.utils.interpolate(a.edge, b.edge, clamped);

  const isDarkBg = getLuminance(bg) <= 0.179;
  if (a.isDark === b.isDark) {
    return {
      bg,
      soft,
      deep,
      edge,
      ink: gsap.utils.interpolate(a.ink, b.ink, clamped),
      inkSoft: gsap.utils.interpolate(a.inkSoft, b.inkSoft, clamped),
      body: gsap.utils.interpolate(a.body, b.body, clamped),
      muted: gsap.utils.interpolate(a.muted, b.muted, clamped),
      isDark: isDarkBg,
    };
  }

  const inkSource = isDarkBg ? (a.isDark ? a : b) : (a.isDark ? b : a);
  return {
    bg,
    soft,
    deep,
    edge,
    ink: inkSource.ink,
    inkSoft: inkSource.inkSoft,
    body: inkSource.body,
    muted: inkSource.muted,
    isDark: isDarkBg,
  };
}

export function AboutPlatesGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stickyCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const timelineDurationRef = useRef<number>(1);

  const [activeIdx, setActiveIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);

  const plates = aboutData.plates;
  const count = plates.length;

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reducedMotion === null) return;

    const section = sectionRef.current;
    if (!section) return;

    // Reduced-motion path: sticky cascading card deck below transparent navbar + smooth scroll-linked whole-page color interpolation
    if (reducedMotion) {
      document.documentElement.dataset.plateScrub = "1";
      let frame = 0;

      const updateScrollPalette = () => {
        frame = 0;
        const cards = stickyCardRefs.current;
        const firstEl = cards[0];
        const lastEl = cards[count - 1];
        if (!firstEl || !lastEl) return;

        const sectionRect = section.getBoundingClientRect();
        const leadInStart = window.innerHeight * 0.94;
        const leadInEnd = window.innerHeight * 0.18;

        if (sectionRect.top >= leadInStart) {
          clearRootPalette();
          document.documentElement.dataset.plateScrub = "1";
          return;
        }

        if (sectionRect.top > leadInEnd) {
          const t = (leadInStart - sectionRect.top) / Math.max(1, leadInStart - leadInEnd);
          applyPaletteToRoot(interpolatePalette(defaultPaperTheme, plateThemePalettes[0], t));
          setActiveIdx(0);
          return;
        }

        if (sectionRect.bottom <= window.innerHeight * 0.85) {
          const span = window.innerHeight * 0.68;
          const t = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - sectionRect.bottom) / span));
          if (t >= 1) {
            clearRootPalette();
            document.documentElement.dataset.plateScrub = "1";
          } else {
            applyPaletteToRoot(
              interpolatePalette(plateThemePalettes[count - 1], defaultPaperTheme, t)
            );
          }
          setActiveIdx(count - 1);
          return;
        }

        // Track scroll progress smoothly through the sticky stack section
        const totalTravel = Math.max(1, section.offsetHeight - window.innerHeight);
        const scrolledInto = Math.max(0, Math.min(totalTravel, -sectionRect.top));
        const p = (scrolledInto / totalTravel) * (count - 1);
        const idx = Math.min(count - 2, Math.floor(p));
        const frac = p - idx;

        applyPaletteToRoot(
          interpolatePalette(plateThemePalettes[idx], plateThemePalettes[idx + 1], frac)
        );
        const nearest = Math.round(p);
        setActiveIdx((prev) => (prev === nearest ? prev : nearest));
      };

      const onScroll = () => {
        if (!frame) {
          frame = requestAnimationFrame(updateScrollPalette);
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateScrollPalette();

      return () => {
        if (frame) cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        clearRootPalette();
      };
    }

    const stage = stageRef.current;
    if (!stage) return;

    document.documentElement.dataset.plateScrub = "1";

    const initialHold = 0.25;
    const moveDur = 1.0;
    const holdDur = 0.45;
    const stepDur = moveDur + holdDur;

    const ctx = gsap.context(() => {
      const transitions = count - 1;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === 0) {
          gsap.set(el, { yPercent: 0, scale: 1, opacity: 1 });
        } else {
          gsap.set(el, { yPercent: 108, scale: 0.96, opacity: 1 });
        }
      });

      textRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === 0) {
          gsap.set(el, { y: 0, opacity: 1 });
        } else {
          gsap.set(el, { y: 36, opacity: 0.25 });
        }
      });

      // 1. Lead-in smooth color blend from AboutHero cream (#FEFEF9) into Plate I ochre (#F8A907)
      const leadProxy = { t: 0 };
      gsap.to(leadProxy, {
        t: 1,
        ease: "none",
        onUpdate: () => {
          applyPaletteToRoot(
            interpolatePalette(defaultPaperTheme, plateThemePalettes[0], leadProxy.t)
          );
        },
        scrollTrigger: {
          trigger: section,
          start: "top 92%",
          end: "top top",
          scrub: 0.8,
          onLeaveBack: () => {
            clearRootPalette();
            document.documentElement.dataset.plateScrub = "1";
          },
        },
      });

      // 2. Pinned card-stack choreography + continuous whole-page scrubbed color morphing
      const colorProxy = { p: 0 };
      const stackTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 768 ? 5.2 : 6.4))}`,
          pin: stage,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            applyPaletteToRoot(plateThemePalettes[0]);
            setActiveIdx(0);
          },
          onEnterBack: () => {
            applyPaletteToRoot(plateThemePalettes[count - 1]);
            setActiveIdx(count - 1);
          },
        },
      });

      pinTriggerRef.current = stackTl.scrollTrigger ?? null;

      stackTl.to({}, { duration: initialHold }, 0);

      for (let i = 0; i < transitions; i++) {
        const tStart = initialHold + i * stepDur;
        const currentCard = cardRefs.current[i];
        const nextCard = cardRefs.current[i + 1];
        const nextText = textRefs.current[i + 1];

        if (currentCard) {
          stackTl.to(
            currentCard,
            {
              scale: 0.93 - i * 0.005,
              yPercent: -3.5,
              opacity: 0.42,
              duration: moveDur,
              ease: "power1.inOut",
            },
            tStart
          );
        }

        if (nextCard) {
          stackTl.fromTo(
            nextCard,
            { yPercent: 108, scale: 0.97, opacity: 1 },
            { yPercent: 0, scale: 1, opacity: 1, duration: moveDur, ease: "power1.inOut" },
            tStart
          );
        }

        if (nextText) {
          stackTl.fromTo(
            nextText,
            { y: 36, opacity: 0.25 },
            { y: 0, opacity: 1, duration: 0.8, ease: "power1.out" },
            tStart + 0.15
          );
        }

        stackTl.to(
          colorProxy,
          {
            p: i + 1,
            duration: moveDur,
            ease: "none",
            onUpdate: () => {
              const p = Math.max(0, Math.min(transitions, colorProxy.p));
              const idx = Math.min(transitions - 1, Math.floor(p));
              const frac = p - idx;
              applyPaletteToRoot(
                interpolatePalette(plateThemePalettes[idx], plateThemePalettes[idx + 1], frac)
              );

              const nearest = Math.round(p);
              setActiveIdx((prev) => (prev === nearest ? prev : nearest));
            },
          },
          tStart
        );

        stackTl.to({}, { duration: holdDur }, tStart + moveDur);
      }

      timelineDurationRef.current = stackTl.duration();

      // 3. Lead-out smooth color blend back to warm paper into AboutBio
      const exitProxy = { t: 0 };
      gsap.to(exitProxy, {
        t: 1,
        ease: "none",
        onUpdate: () => {
          applyPaletteToRoot(
            interpolatePalette(plateThemePalettes[count - 1], defaultPaperTheme, exitProxy.t)
          );
        },
        scrollTrigger: {
          trigger: section,
          start: "bottom bottom",
          end: "bottom 18%",
          scrub: 0.85,
          onLeave: () => {
            clearRootPalette();
            document.documentElement.dataset.plateScrub = "1";
          },
        },
      });
    }, section);

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      pinTriggerRef.current = null;
      ctx.revert();
      clearRootPalette();
    };
  }, [count, reducedMotion]);

  const scrollToPlate = (index: number) => {
    const trigger = pinTriggerRef.current;
    if (!trigger) return;
    const totalDur = Math.max(1, timelineDurationRef.current);
    const targetTime = index === 0 ? 0.05 : 0.25 + (index - 1) * 1.45 + 1.15;
    const progress = Math.max(0, Math.min(1, targetTime / totalDur));
    const targetY = trigger.start + (trigger.end - trigger.start) * progress;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.05 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  if (reducedMotion) {
    return (
      <section
        ref={sectionRef}
        className="relative w-full scroll-mt-24 pt-12 pb-16 sm:pt-16 sm:pb-24 bg-transparent"
        aria-label="Visual Plates"
      >
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10 flex flex-col gap-10 sm:gap-14">
          {plates.map((plate, idx) => {
            const theme = plateThemePalettes[idx] || plateThemePalettes[0];
            return (
              <div
                key={plate.id}
                ref={(el) => {
                  stickyCardRefs.current[idx] = el;
                }}
                data-plate-index={idx}
                style={{
                  zIndex: idx + 1,
                  top: `${82 + idx * 8}px`,
                  backgroundColor: theme.bg,
                  color: theme.ink,
                }}
                className={`sticky min-h-[calc(100svh-110px)] w-full rounded-[26px] sm:rounded-[34px] flex items-center px-6 py-7 sm:px-10 md:px-14 sm:py-10 shadow-[0_24px_70px_-18px_rgba(0,0,0,0.28)] ring-1 ${
                  theme.isDark ? "ring-white/12" : "ring-black/10"
                }`}
              >
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
                  <div className="lg:col-span-6 flex flex-col gap-2.5 sm:gap-4">
                    <span
                      style={{ color: theme.muted }}
                      className="font-mono text-[0.6875rem] uppercase tracking-[0.2em]"
                    >
                      0{idx + 1} / 0{count}
                    </span>
                    <h2
                      style={{ color: theme.ink }}
                      className="font-display font-extrabold uppercase leading-[0.84] tracking-[-0.025em] text-[clamp(2.75rem,11vw,7.75rem)] lg:-mr-10"
                    >
                      {plate.title}
                    </h2>
                    <p
                      style={{ color: theme.body }}
                      className="font-sans font-light text-[0.9375rem] sm:text-[1rem] max-w-[34ch]"
                    >
                      {plate.subtitle}
                    </p>
                  </div>
                  <div className="lg:col-span-6 flex justify-center lg:justify-end">
                    <div className="relative h-[36vh] sm:h-[48vh] lg:h-[58vh] max-h-[540px] aspect-[3/4] rounded-[20px] overflow-hidden shadow-[0_24px_64px_-18px_rgba(0,0,0,0.34)]">
                      <PlateFrame className="h-full" roundedClassName="h-full rounded-[20px]" aspectRatio="3/4">
                        <SkeletonImage
                          src={plate.src}
                          alt={`${plate.title} — ${plate.subtitle}`}
                          fill
                          sizes="(max-width: 1024px) 75vw, 480px"
                          className="object-cover"
                          priority={idx === 0}
                        />
                      </PlateFrame>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-transparent scroll-mt-24"
      aria-label="Visual Plates Stack"
    >
      {/* Pinned Full-Viewport Stage (clear clearance below transparent floating navbar) */}
      <div
        ref={stageRef}
        className="relative w-full h-[100svh] overflow-hidden flex flex-col justify-between pt-[82px] sm:pt-[92px] pb-4 sm:pb-6"
      >
        {/* Top Floating Progress Strip */}
        <div className="relative z-40 max-w-[1360px] mx-auto w-full px-4 sm:px-6 md:px-10 mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-2xl sm:text-3xl text-ink tabular-nums leading-none">
              0{activeIdx + 1}
            </span>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted">
              / 0{count}
            </span>
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Plate slides">
            {plates.map((plate, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={plate.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Jump to ${plate.title}`}
                  onClick={() => scrollToPlate(idx)}
                  className={`h-2 rounded-full transition-[width,background-color,opacity] duration-300 cursor-pointer ${
                    isCurrent ? "w-7 bg-ink opacity-100" : "w-2 bg-ink opacity-30 hover:opacity-65"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Inset Rounded Stacked Card Deck inside Smooth Whole-Page Color Canvas */}
        <div className="relative flex-1 w-full max-w-[1360px] mx-auto px-3 sm:px-6 md:px-10">
          <div className="relative w-full h-full">
            {plates.map((plate, idx) => {
              const theme = plateThemePalettes[idx] || plateThemePalettes[0];
              return (
                <div
                  key={plate.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  style={{
                    zIndex: idx + 1,
                    top: `${idx * 6}px`,
                    backgroundColor: theme.bg,
                    color: theme.ink,
                  }}
                  className={`absolute inset-x-0 bottom-0 overflow-hidden rounded-[26px] sm:rounded-[34px] shadow-[0_24px_70px_-18px_rgba(0,0,0,0.3)] ring-1 will-change-transform ${
                    theme.isDark ? "ring-white/12" : "ring-black/10"
                  }`}
                >
                  <div className="h-full px-6 py-5 sm:px-10 md:px-14 sm:py-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-8">
                    {/* Left: Bold Giant Condensed Typography + Short Subline */}
                    <div
                      ref={(el) => {
                        textRefs.current[idx] = el;
                      }}
                      className="lg:col-span-6 relative z-20 flex flex-col justify-center gap-2.5 sm:gap-4 will-change-transform"
                    >
                      <span
                        style={{ color: theme.muted }}
                        className="font-mono text-[0.6875rem] uppercase tracking-[0.2em]"
                      >
                        {plate.plate} · {plate.year}
                      </span>

                      <h2
                        style={{ color: theme.ink }}
                        className="font-display font-extrabold uppercase leading-[0.84] tracking-[-0.025em] text-[clamp(2.75rem,11vw,4.5rem)] sm:text-[clamp(3.75rem,8vw,6.25rem)] lg:text-[clamp(4.75rem,7.2vw,7.75rem)] lg:-mr-10"
                      >
                        {plate.title}
                      </h2>

                      <p
                        style={{ color: theme.body }}
                        className="font-sans font-light text-[0.9375rem] sm:text-[1rem] max-w-[34ch] leading-snug"
                      >
                        {plate.subtitle}
                      </p>
                    </div>

                    {/* Right: Full Plate Portrait */}
                    <div className="lg:col-span-6 flex items-center justify-center lg:justify-end h-full min-h-0">
                      <div className="relative h-[36vh] sm:h-[46vh] lg:h-[60vh] max-h-[540px] aspect-[3/4] rounded-[20px] overflow-hidden shadow-[0_24px_64px_-18px_rgba(0,0,0,0.34)]">
                        <PlateFrame className="h-full" roundedClassName="h-full rounded-[20px]" aspectRatio="3/4">
                          <SkeletonImage
                            src={plate.src}
                            alt={`${plate.title} — ${plate.subtitle}`}
                            fill
                            sizes="(max-width: 1024px) 75vw, 480px"
                            className="object-cover"
                            priority={idx === 0}
                          />
                        </PlateFrame>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Quiet Scroll Hint */}
        <div className="relative z-40 max-w-[1360px] mx-auto w-full px-4 sm:px-6 md:px-10 mt-3 flex items-center justify-between meta-label text-muted">
          <span>Scroll to stack plates</span>
          <span>{plates[activeIdx]?.title}</span>
        </div>
      </div>
    </section>
  );
}
