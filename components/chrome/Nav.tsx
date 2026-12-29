"use client";

import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { profile } from "@/content/profile";
import { getLenis, scrollToSection, setPendingSection } from "@/lib/lenis";
import { transitionTo } from "@/components/chrome/PageTransitionCurtain";
import SpecularButton from "@/components/ui/SpecularButton";

function buildFigmaGlassMap(width: number, height: number): string {
  const w = Math.max(160, Math.round(width));
  const h = Math.max(40, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const data = img.data;
  // Wide end-cap splay dome + vertical bevel (Refraction 100 / Depth 100 / Splay 100)
  const rx = h * 2.25;
  const halfH = h * 0.5;

  for (let y = 0; y < h; y++) {
    const dyNorm = (y + 0.5 - halfH) / halfH;
    const absY = Math.abs(dyNorm);
    const rimY = absY > 0.24 ? (absY - 0.24) / 0.76 : 0;

    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      let ex = 0;
      let inSignX = 0;
      if (x + 0.5 < rx) {
        ex = (rx - (x + 0.5)) / rx;
        inSignX = 1;
      } else if (x + 0.5 > w - rx) {
        ex = (x + 0.5 - (w - rx)) / rx;
        inSignX = -1;
      }

      const d = Math.min(1, Math.hypot(ex, rimY));
      let gx = 0;
      let gy = 0;
      if (d > 0.001) {
        const splayRipple = 1 + 0.2 * Math.sin(d * Math.PI * 3);
        const mag = Math.min(1, Math.pow(d, 1.32) * splayRipple);
        const inSignY = dyNorm >= 0 ? -1 : 1;
        const len = Math.hypot(ex, rimY) || 1;
        gx = ((inSignX * ex) / len) * mag;
        gy = ((inSignY * rimY) / len) * mag * 0.65;
      }

      data[idx] = Math.round(128 + gx * 127);
      data[idx + 1] = 128;
      data[idx + 2] = Math.round(128 + gy * 127);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function Nav() {
  const pathname = usePathname();
  const filterId = useId().replace(/:/g, "");
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>("arrival");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [glass, setGlass] = useState<{ url: string; width: number; height: number } | null>(null);
  const [supportsBackdropSvg, setSupportsBackdropSvg] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isChromeLike =
      (ua.includes("chrome") || ua.includes("chromium") || ua.includes("edg")) &&
      !ua.includes("firefox");
    // SVG displacement backdrop is CPU-heavy on touch GPUs and janks scroll: mouse devices only
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setSupportsBackdropSvg(isChromeLike && hasFinePointer);

    let lastW = -1;
    const updateMap = () => {
      const w = Math.max(160, Math.round(capsuleRef.current?.offsetWidth ?? Math.min(window.innerWidth - 32, 1120)));
      // Mobile URL-bar resizes change height only: don't rebuild the map for them
      if (w === lastW) return;
      lastW = w;
      const h = Math.max(40, Math.round(capsuleRef.current?.offsetHeight ?? 54));
      setGlass({ url: buildFigmaGlassMap(w, h), width: w, height: h });
    };
    updateMap();
    window.addEventListener("resize", updateMap, { passive: true });
    return () => window.removeEventListener("resize", updateMap);
  }, []);

  // Reading down hides the bar, any upward scroll brings it back
  useEffect(() => {
    const root = document.documentElement;
    let anchor = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - anchor) < 12) return;
      if (y > anchor && y > 240) root.dataset.navHidden = "1";
      else delete root.dataset.navHidden;
      anchor = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.navHidden;
    };
  }, [pathname]);

  // Track active section with IntersectionObserver (zero layout reflow)
  useEffect(() => {
    const sections = ["arrival", "work", "sea", "about", "studio", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-72px 0px -70% 0px" }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  // Keep the sheet up until the route swaps, so it closes unseen behind the page transition
  useEffect(() => setMobileMenuOpen(false), [pathname]);

  // Lock body scroll and pause Lenis when mobile sheet is open
  useEffect(() => {
    const lenis = getLenis();
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      lenis?.stop();
    } else {
      document.body.style.overflow = "";
      lenis?.start();
    }
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [mobileMenuOpen]);

  const handleSectionClick = (sectionId: "studio" | "contact") => {
    if (pathname === "/") {
      setMobileMenuOpen(false);
      scrollToSection(sectionId);
      return;
    }
    setPendingSection(sectionId);
    transitionTo("/", sectionId === "studio" ? "Studio" : "Contact");
  };

  const isWorkRoute = pathname === "/projects" || pathname.startsWith("/work");
  const navPillClass = (active: boolean) =>
    `inline-flex items-center min-h-11 px-3.5 rounded-full transition-[background-color,color] duration-[var(--dur-fast)] ease-[var(--ease-snappy)] ${
      active
        ? "bg-ink/[0.08] text-ink"
        : "text-ink-soft hover:text-ink hover:bg-ink/[0.04]"
    }`;

  const backdropStyle: CSSProperties | undefined =
    supportsBackdropSvg && glass?.url
      ? {
          backdropFilter: `url(#${filterId})`,
          WebkitBackdropFilter: `url(#${filterId})`,
        }
      : undefined;

  return (
    <>
      {glass?.url && (
        <svg className="fixed w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={glass.width}
              height={glass.height}
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={0.85} result="FROSTED" />
              <feImage
                href={glass.url}
                x={0}
                y={0}
                width={glass.width}
                height={glass.height}
                preserveAspectRatio="none"
                result="DISP_MAP"
              />
              <feDisplacementMap
                in="FROSTED"
                in2="DISP_MAP"
                scale={54}
                xChannelSelector="R"
                yChannelSelector="B"
              />
            </filter>
          </defs>
        </svg>
      )}

      <header
        className={`site-header fixed top-0 inset-x-0 mx-auto max-w-[1440px] h-[72px] z-50 pl-safe pr-safe ${
          mobileMenuOpen ? "bg-paper border-b border-hairline/75" : "pointer-events-none"
        }`}
      >
        <div
          ref={capsuleRef}
          className={
            mobileMenuOpen
              ? "relative h-full px-6 flex items-center justify-between"
              : "pointer-events-auto relative mx-auto mt-[11px] w-[calc(100%-24px)] sm:w-[calc(100%-48px)] max-w-[1120px] h-[54px] rounded-full px-5 sm:px-7 flex items-center justify-between overflow-hidden nav-figma-glass"
          }
        >
          {!mobileMenuOpen && (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full pointer-events-none nav-figma-glass-refract"
                style={backdropStyle}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full pointer-events-none nav-figma-glass-surface"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full pointer-events-none nav-figma-glass-dispersion"
              />
            </>
          )}

          {/* Left: Responsive Brand Logos (mobile N.U mark + desktop NISHANT.U wordmark) */}
          <Link
            href="/"
            className="relative z-10 flex items-center shrink-0 px-2 -mx-2 py-3 -my-3 group focus-visible:outline-ink focus-visible:outline-2"
            aria-label={`${profile.name} — Home`}
          >
            <span className="md:hidden flex items-center">
              <Image
                src="/assets/09-brand/nav-logo-mobile-dark.png"
                alt=""
                width={270}
                height={112}
                sizes="48px"
                priority
                aria-hidden="true"
                className="nav-logo-dark h-[20px] w-auto object-contain"
              />
              <Image
                src="/assets/09-brand/nav-logo-mobile-light.png"
                alt=""
                width={270}
                height={112}
                sizes="48px"
                priority
                aria-hidden="true"
                className="nav-logo-light h-[20px] w-auto object-contain"
              />
            </span>
            <span className="hidden md:flex items-center">
              <Image
                src="/assets/09-brand/nav-logo-dark.png"
                alt=""
                width={793}
                height={117}
                sizes="118px"
                priority
                aria-hidden="true"
                className="nav-logo-dark h-[17px] w-auto object-contain"
              />
              <Image
                src="/assets/09-brand/nav-logo-light.png"
                alt=""
                width={793}
                height={117}
                sizes="118px"
                priority
                aria-hidden="true"
                className="nav-logo-light h-[17px] w-auto object-contain"
              />
            </span>
          </Link>

          {/* Center: Unified Nav Links with inner selection pill */}
          <nav
            className="relative z-10 hidden md:flex items-center gap-1 lg:gap-2 text-[0.875rem] font-medium text-ink transition-colors"
            aria-label="Primary navigation"
          >
            <Link href="/projects" className={navPillClass(isWorkRoute)}>
              Projects
            </Link>
            <Link href="/about" className={navPillClass(pathname === "/about")}>
              About
            </Link>
            <button
              type="button"
              onClick={() => handleSectionClick("studio")}
              className={`${navPillClass(activeSection === "studio" && pathname === "/")} cursor-pointer`}
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick("contact")}
              className={`${navPillClass(activeSection === "contact" && pathname === "/")} cursor-pointer`}
            >
              Contact
            </button>
          </nav>

          {/* Right: Resume Pill Button & Colophon Link (solid ink avoids glass-on-glass stacking) */}
          <div className="relative z-10 hidden md:flex items-center gap-4">
            <Link
              href="/colophon"
              className="meta-label inline-flex items-center min-h-11 px-2 -mx-2 transition-colors text-ink-soft hover:text-terracotta"
            >
              Colophon
            </Link>
            <SpecularButton
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              className="px-4 py-1.5 min-h-11 text-[0.8125rem]"
            >
              <span>Résumé</span>
              <span className="ml-1 text-[0.75rem]" aria-hidden="true">
                ↗
              </span>
            </SpecularButton>
          </div>

          {/* Mobile menu button (44x44px HIG touch target, avoids glass-on-glass fill) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`relative z-10 md:hidden flex flex-col justify-center items-center w-11 h-11 focus-visible:outline-ink focus-visible:outline-2 transition-[border-radius,background-color] duration-300 ${
              !mobileMenuOpen
                ? "rounded-full hover:bg-ink/[0.06]"
                : "rounded-xs border border-hairline-strong bg-paper-soft"
            }`}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <span
              className={`block w-4 h-[1.5px] bg-ink transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] ${
                mobileMenuOpen ? "rotate-45 translate-y-[3.5px]" : "mb-1"
              }`}
            />
            <span
              className={`block w-4 h-[1.5px] bg-ink transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] ${
                mobileMenuOpen ? "-rotate-45 -translate-y-[2px]" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* Mobile paper sheet navigation overlay - rendered outside header containing block */}
      {mobileMenuOpen && (
        <div
          className="mobile-sheet-enter md:hidden fixed inset-x-0 top-[72px] bottom-0 z-50 flex flex-col px-8 py-8 border-t overflow-y-auto pb-[calc(2.5rem+env(safe-area-inset-bottom))] bg-paper text-ink border-hairline"
          style={{ height: "calc(100dvh - 72px)", maxHeight: "calc(100dvh - 72px)" }}
        >
          <nav className="flex flex-col font-display text-[2.75rem] leading-none font-semibold" aria-label="Mobile navigation">
            <Link
              href="/projects"
              onClick={() => pathname === "/projects" && setMobileMenuOpen(false)}
              style={{ "--n": 0 } as CSSProperties}
              className={`sheet-item py-3.5 border-b flex items-center min-h-[48px] ${
                isWorkRoute
                  ? "text-muted border-hairline/40"
                  : "text-ink hover:text-ink-soft border-hairline/40"
              }`}
            >
              Projects
            </Link>
            <Link
              href="/about"
              onClick={() => pathname === "/about" && setMobileMenuOpen(false)}
              style={{ "--n": 1 } as CSSProperties}
              className={`sheet-item py-3.5 border-b flex items-center min-h-[48px] ${
                pathname === "/about"
                  ? "text-muted border-hairline/40"
                  : "text-ink hover:text-ink-soft border-hairline/40"
              }`}
            >
              About Me
            </Link>
            <button
              type="button"
              onClick={() => handleSectionClick("studio")}
              style={{ "--n": 2 } as CSSProperties}
              className="sheet-item py-3.5 border-b flex items-center min-h-[48px] text-left text-ink hover:text-ink-soft border-hairline/40 cursor-pointer"
            >
              The Studio
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick("contact")}
              style={{ "--n": 3 } as CSSProperties}
              className="sheet-item py-3.5 border-b flex items-center min-h-[48px] text-left text-ink hover:text-ink-soft border-hairline/40 cursor-pointer"
            >
              Contact
            </button>
            <Link
              href="/colophon"
              onClick={() => pathname === "/colophon" && setMobileMenuOpen(false)}
              style={{ "--n": 4 } as CSSProperties}
              className={`sheet-item py-3.5 flex items-center min-h-[48px] ${
                pathname === "/colophon" ? "text-muted" : "text-ink hover:text-ink-soft"
              }`}
            >
              Colophon
            </Link>
          </nav>
          <div className="mt-auto pt-8 border-t border-hairline flex items-center justify-between">
            <span className="meta-label text-muted">{profile.location}</span>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 meta-label text-terracotta font-medium py-2 px-3 -my-2 -mx-3 min-h-[44px]"
            >
              Résumé ↗
            </a>
          </div>
        </div>
      )}
    </>
  );
}
