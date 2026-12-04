"use client";

import { type CSSProperties, Fragment, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { profile } from "@/content/profile";
import { getLenis, scrollToSection, setPendingSection } from "@/lib/lenis";

const RGB_CHANNELS = [
  { id: "RED", scale: 10, matrix: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { id: "GREEN", scale: 9, matrix: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { id: "BLUE", scale: 8, matrix: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
] as const;

function buildCapsuleRefractionMap(width: number, height: number, bezel = 16): string {
  const w = Math.max(120, Math.round(width));
  const h = Math.max(40, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const data = img.data;
  const hw = w / 2;
  const hh = h / 2;
  const r = hh;

  const sdf = (x: number, y: number) => {
    const qx = Math.abs(x - hw) - (hw - r);
    const qy = Math.abs(y - hh) - (hh - r);
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const distIn = -sdf(x + 0.5, y + 0.5);
      let dx = 0;
      let dy = 0;

      if (distIn >= 0 && distIn < bezel) {
        const t = distIn / bezel;
        const edgeFade = Math.min(1, distIn / 2);
        const mag = Math.pow(1 - t, 1.5) * edgeFade;
        const gx = sdf(x + 1.5, y + 0.5) - sdf(x - 0.5, y + 0.5);
        const gy = sdf(x + 0.5, y + 1.5) - sdf(x + 0.5, y - 0.5);
        const len = Math.hypot(gx, gy) || 1;
        // Point inward so convex rim refraction always samples inside the backdrop bounds
        dx = -(gx / len) * mag;
        dy = -(gy / len) * mag;
      }

      data[idx] = Math.round(128 + dx * 127);
      const yByte = Math.round(128 + dy * 127);
      data[idx + 1] = yByte;
      data[idx + 2] = yByte;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const filterId = useId().replace(/:/g, "");
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>("arrival");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dispMapUrl, setDispMapUrl] = useState<string>("");
  const [supportsSvgBackdrop, setSupportsSvgBackdrop] = useState(false);

  // Detect browser SVG filter support safely on client & build capsule SDF map
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isFirefox = ua.includes("firefox");
    const isSafari = ua.includes("safari") && !ua.includes("chrome") && !ua.includes("chromium");
    setSupportsSvgBackdrop(!isFirefox && !isSafari);

    const updateMap = () => {
      const gw = capsuleRef.current?.offsetWidth ?? Math.min(window.innerWidth - 32, 1120);
      setDispMapUrl(buildCapsuleRefractionMap(Math.min(gw, 560), 54, 16));
    };
    updateMap();
    window.addEventListener("resize", updateMap, { passive: true });
    return () => window.removeEventListener("resize", updateMap);
  }, []);

  // Apple HIG scroll-edge separation indicator (threshold-gated to avoid per-frame React state churn)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  // Specular rim angle tracking via CSS custom properties (zero React re-renders, reduced-motion gated)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const el = capsuleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (e.clientY > rect.bottom + 140) return;

      const ox = Math.max(-50, Math.min(50, ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 100));
      const oy = Math.max(-50, Math.min(50, ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 100));
      el.style.setProperty("--lg-angle", `${(135 + ox * 1.2).toFixed(1)}deg`);
      el.style.setProperty("--lg-s1", `${Math.max(10, 33 + oy * 0.3).toFixed(1)}%`);
      el.style.setProperty("--lg-s2", `${Math.min(90, 66 + oy * 0.4).toFixed(1)}%`);
      el.style.setProperty("--lg-a1", `${((0.18 + Math.abs(ox) * 0.008) * 100).toFixed(1)}%`);
      el.style.setProperty("--lg-a2", `${((0.55 + Math.abs(ox) * 0.01) * 100).toFixed(1)}%`);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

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
    setMobileMenuOpen(false);
    if (pathname === "/") {
      scrollToSection(sectionId);
      return;
    }
    setPendingSection(sectionId);
    router.push("/");
  };

  const isWorkRoute = pathname === "/projects" || pathname.startsWith("/work");
  const navPillClass = (active: boolean) =>
    `px-3.5 py-1.5 rounded-full transition-[background-color,color] duration-[var(--dur-fast)] ease-[var(--ease-snappy)] ${
      active
        ? "bg-ink/[0.08] text-ink"
        : "text-ink-soft hover:text-ink hover:bg-ink/[0.04]"
    }`;

  const refractionStyle = {
    "--lg-filter": supportsSvgBackdrop && dispMapUrl ? `url(#${filterId})` : "none",
  } as CSSProperties & Record<"--lg-filter", string>;

  return (
    <>
      {dispMapUrl && (
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              x="-15%"
              y="-35%"
              width="130%"
              height="170%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={dispMapUrl}
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="DISPLACEMENT_MAP"
              />
              {RGB_CHANNELS.map(({ id, scale, matrix }) => (
                <Fragment key={id}>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="DISPLACEMENT_MAP"
                    scale={scale}
                    xChannelSelector="R"
                    yChannelSelector="B"
                    result={`${id}_DISPLACED`}
                  />
                  <feColorMatrix
                    in={`${id}_DISPLACED`}
                    type="matrix"
                    values={matrix}
                    result={`${id}_CHANNEL`}
                  />
                </Fragment>
              ))}
              <feBlend in="GREEN_CHANNEL" in2="BLUE_CHANNEL" mode="screen" result="GB_COMBINED" />
              <feBlend in="RED_CHANNEL" in2="GB_COMBINED" mode="screen" result="RGB_COMBINED" />
              <feGaussianBlur in="RGB_COMBINED" stdDeviation={0.25} />
            </filter>
          </defs>
        </svg>
      )}

      {/* Apple HIG scroll-edge separation scrim behind floating glass bar */}
      <div
        aria-hidden="true"
        className={`fixed top-0 inset-x-0 h-[88px] z-40 pointer-events-none nav-scroll-edge transition-opacity duration-[var(--dur-fast)] ${
          scrolled && !mobileMenuOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <header
        className={`fixed top-0 inset-x-0 mx-auto max-w-[1440px] h-[72px] z-50 ${
          mobileMenuOpen ? "bg-paper border-b border-hairline/75" : "pointer-events-none"
        }`}
      >
        <div
          ref={capsuleRef}
          className={
            mobileMenuOpen
              ? "relative h-full px-6 flex items-center justify-between"
              : "pointer-events-auto relative mx-auto mt-[11px] w-[calc(100%-24px)] sm:w-[calc(100%-48px)] max-w-[1120px] h-[54px] rounded-[27px] px-5 sm:px-7 flex items-center justify-between overflow-hidden nav-liquid-glass-shell"
          }
        >
          {/* Regular Liquid Glass optical stack */}
          {!mobileMenuOpen && (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[27px] pointer-events-none nav-liquid-glass-refract"
                style={refractionStyle}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[27px] pointer-events-none nav-liquid-glass-tint"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[27px] pointer-events-none nav-liquid-glass-rim nav-liquid-glass-rim--screen mix-blend-screen opacity-50"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[27px] pointer-events-none nav-liquid-glass-rim nav-liquid-glass-rim--overlay mix-blend-overlay"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[27px] pointer-events-none mix-blend-overlay nav-liquid-glass-sheen"
              />
            </>
          )}

          {/* Left: Name */}
          <Link
            href="/"
            className="relative z-10 flex items-center group focus-visible:outline-ink focus-visible:outline-2"
            aria-label={`${profile.name} — Home`}
          >
            <span className="meta-label tracking-[0.2em] font-medium text-[0.75rem] text-ink transition-colors">
              {profile.name}
            </span>
          </Link>

          {/* Center: Unified Nav Links with inner selection pill */}
          <nav
            className="relative z-10 hidden md:flex items-center gap-1 lg:gap-2 text-[0.875rem] font-medium text-ink transition-colors"
            aria-label="Primary navigation"
          >
            <Link href="/projects" className={navPillClass(isWorkRoute)}>
              Work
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
              className="meta-label transition-colors text-[0.6875rem] text-ink-soft hover:text-terracotta"
            >
              Colophon
            </Link>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-1.5 border border-ink bg-ink text-on-ink rounded-pill text-[0.8125rem] font-medium transition-[transform,background-color,border-color] duration-[var(--dur-base)] ease-[var(--ease-snappy)] active:scale-[0.97] hover:bg-ink-soft hover:border-ink-soft"
            >
              <span>Résumé</span>
              <span className="ml-1 text-[0.75rem]" aria-hidden="true">
                ↗
              </span>
            </a>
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
          <div className="meta-label mb-6 tracking-[0.2em] text-muted">NAVIGATION</div>
          <nav className="flex flex-col text-2xl font-serif">
            <Link
              href="/projects"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-3 transition-colors border-b flex items-center min-h-[48px] ${
                isWorkRoute
                  ? "text-ink font-semibold border-hairline/40"
                  : "text-ink hover:text-ink-soft border-hairline/40"
              }`}
            >
              Work &amp; Projects
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-3 transition-colors border-b flex items-center min-h-[48px] ${
                pathname === "/about"
                  ? "text-ink font-semibold border-hairline/40"
                  : "text-ink hover:text-ink-soft border-hairline/40"
              }`}
            >
              About Me
            </Link>
            <button
              type="button"
              onClick={() => handleSectionClick("studio")}
              className="py-3 transition-colors border-b flex items-center min-h-[48px] text-left text-ink hover:text-ink-soft border-hairline/40 cursor-pointer"
            >
              The Studio
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick("contact")}
              className="py-3 transition-colors border-b flex items-center min-h-[48px] text-left text-ink hover:text-ink-soft border-hairline/40 cursor-pointer"
            >
              Contact
            </button>
            <Link
              href="/colophon"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-3 transition-colors flex items-center min-h-[48px] ${
                pathname === "/colophon" ? "text-ink font-semibold" : "text-ink hover:text-ink-soft"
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
              RÉSUMÉ ↗
            </a>
          </div>
        </div>
      )}
    </>
  );
}
