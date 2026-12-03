"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { profile } from "@/content/profile";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis, scrollToSection, setPendingSection } from "@/lib/lenis";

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
    const ox = Math.max(qx, 0);
    const oy = Math.max(qy, 0);
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(ox, oy) - r;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const distIn = -sdf(x + 0.5, y + 0.5);
      let dx = 0;
      let dy = 0;

      if (distIn >= 0 && distIn < bezel) {
        const t = distIn / bezel;
        // Convex glass edge curve: strong refraction near the rim, flattening smoothly into the plateau
        const mag = Math.pow(1 - t, 1.5);
        const gx = sdf(x + 1.5, y + 0.5) - sdf(x - 0.5, y + 0.5);
        const gy = sdf(x + 0.5, y + 1.5) - sdf(x + 0.5, y - 0.5);
        const len = Math.hypot(gx, gy) || 1;
        dx = (gx / len) * mag;
        dy = (gy / len) * mag;
      }

      data[idx] = Math.round(128 + dx * 127);
      data[idx + 1] = Math.round(128 + dy * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const leftGroupRef = useRef<HTMLAnchorElement>(null);
  const centerNavRef = useRef<HTMLElement>(null);
  const rightGroupRef = useRef<HTMLDivElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);
  const shiftRef = useRef<{ x: number }>({ x: 0 });
  const isScrolledRef = useRef(false);
  const [activeSection, setActiveSection] = useState<string>("arrival");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dispMapUrl, setDispMapUrl] = useState<string>("");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const computeShift = () => {
      const hdr = headerRef.current;
      const glass = glassRef.current;
      if (!hdr || !glass) return 0;
      const vw = hdr.clientWidth;
      const gw = glass.offsetWidth;
      const padOuter = window.innerWidth >= 768 ? 48 : 24;
      const padInner = window.innerWidth >= 640 ? 26 : 18;
      return Math.max(0, (vw - gw) / 2 + padInner - padOuter);
    };

    const applyImmediate = (active: boolean) => {
      const s = active ? shiftRef.current.x : 0;
      const y = active ? 2 : 0;
      if (glassRef.current) {
        gsap.set(glassRef.current, { opacity: active ? 1 : 0, scaleX: active ? 1 : 1.04, y: active ? 0 : -4 });
      }
      if (leftGroupRef.current) gsap.set(leftGroupRef.current, { x: s, y });
      if (rightGroupRef.current) gsap.set(rightGroupRef.current, { x: -s, y });
      if (centerNavRef.current) gsap.set(centerNavRef.current, { y });
      if (mobileBtnRef.current) gsap.set(mobileBtnRef.current, { x: -s, y });
    };

    const morphTo = (active: boolean) => {
      isScrolledRef.current = active;
      shiftRef.current.x = computeShift();
      if (reduced) {
        applyImmediate(active);
        return;
      }
      const s = active ? shiftRef.current.x : 0;
      const y = active ? 2 : 0;
      const duration = active ? 0.72 : 0.62;
      const ease = "power3.out";

      if (glassRef.current) {
        gsap.to(glassRef.current, {
          opacity: active ? 1 : 0,
          scaleX: active ? 1 : 1.04,
          y: active ? 0 : -4,
          duration,
          ease,
          overwrite: "auto",
        });
      }
      if (leftGroupRef.current) {
        gsap.to(leftGroupRef.current, { x: s, y, duration, ease, overwrite: "auto" });
      }
      if (rightGroupRef.current) {
        gsap.to(rightGroupRef.current, { x: -s, y, duration, ease, overwrite: "auto" });
      }
      if (centerNavRef.current) {
        gsap.to(centerNavRef.current, { y, duration, ease, overwrite: "auto" });
      }
      if (mobileBtnRef.current) {
        gsap.to(mobileBtnRef.current, { x: -s, y, duration, ease, overwrite: "auto" });
      }
    };

    shiftRef.current.x = computeShift();
    const initialActive = window.scrollY > 24;
    isScrolledRef.current = initialActive;
    applyImmediate(initialActive);

    const st = ScrollTrigger.create({
      start: 24,
      end: "max",
      onEnter: () => morphTo(true),
      onLeaveBack: () => morphTo(false),
    });

    const onResize = () => {
      shiftRef.current.x = computeShift();
      applyImmediate(isScrolledRef.current);
    };
    window.addEventListener("resize", onResize, { passive: true });

    // IntersectionObserver for active section detection (zero layout reflow)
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

    return () => {
      st.kill();
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf([
        glassRef.current,
        leftGroupRef.current,
        rightGroupRef.current,
        centerNavRef.current,
        mobileBtnRef.current,
      ]);
      observer.disconnect();
    };
  }, []);

  // Build capsule SDF lens refraction map matching capsule dimensions
  useEffect(() => {
    const updateMap = () => {
      const gw = glassRef.current?.offsetWidth ?? Math.min(window.innerWidth - 32, 1120);
      setDispMapUrl(buildCapsuleRefractionMap(Math.min(gw, 560), 54, 15));
    };
    updateMap();
    window.addEventListener("resize", updateMap, { passive: true });
    return () => window.removeEventListener("resize", updateMap);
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

  const isDark = false;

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

  return (
    <>
      {dispMapUrl && (
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter
              id="nav-liquid-glass"
              x="-4%"
              y="-18%"
              width="108%"
              height="136%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={dispMapUrl}
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="22"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 mx-auto max-w-[1440px] h-[72px] z-50 ${
          mobileMenuOpen ? "bg-paper border-b border-hairline/75" : ""
        }`}
      >
        {!mobileMenuOpen && (
          <div
            ref={glassRef}
            aria-hidden="true"
            className="absolute inset-x-0 mx-auto top-[11px] w-[calc(100%-24px)] sm:w-[calc(100%-48px)] max-w-[1120px] h-[54px] rounded-[27px] pointer-events-none nav-liquid-glass will-change-transform"
            style={{ opacity: 0 }}
          />
        )}
        <div className="relative z-10 h-full px-6 md:px-12 flex items-center justify-between">
        {/* Left: Name */}
        <Link
          ref={leftGroupRef}
          href="/"
          className="flex items-center group focus-visible:outline-ink focus-visible:outline-2 will-change-transform"
          aria-label={`${profile.name} — Home`}
        >
          <span
            className={`meta-label tracking-[0.2em] font-medium text-[0.75rem] transition-colors ${
              isDark ? "text-on-dark" : "text-ink"
            }`}
          >
            {profile.name}
          </span>
        </Link>

        {/* Center: Editorial Nav Links (Desktop) */}
        <nav
          ref={centerNavRef}
          className="hidden md:flex items-center gap-6 lg:gap-8 text-[0.875rem] font-medium text-ink transition-colors will-change-transform"
          aria-label="Primary navigation"
        >
          <Link
            href="/projects"
            className={`transition-colors duration-hoverIn py-2 ${
              isWorkRoute
                ? "text-ink underline underline-offset-4"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            Work
          </Link>
          <Link
            href="/about"
            className={`transition-colors duration-hoverIn py-2 ${
              pathname === "/about"
                ? "text-ink underline underline-offset-4"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            About
          </Link>
          <button
            type="button"
            onClick={() => handleSectionClick("studio")}
            className={`transition-colors duration-hoverIn py-2 cursor-pointer ${
              activeSection === "studio" && pathname === "/"
                ? "text-ink underline underline-offset-4"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick("contact")}
            className={`transition-colors duration-hoverIn py-2 cursor-pointer ${
              activeSection === "contact" && pathname === "/"
                ? "text-ink underline underline-offset-4"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right: Resume Pill Button & Colophon Link */}
        <div ref={rightGroupRef} className="hidden md:flex items-center gap-4 will-change-transform">
          <Link
            href="/colophon"
            className={`meta-label transition-colors text-[0.6875rem] ${
              isDark ? "text-white/60 hover:text-white" : "text-ink-soft hover:text-terracotta"
            }`}
          >
            Colophon
          </Link>
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center px-4 py-2 border rounded-pill text-[0.8125rem] font-medium transition-[transform,border-color,background-color,color] duration-[var(--dur-base)] ease-[var(--ease-snappy)] active:scale-[0.97] ${
              isDark
                ? "border-white/25 text-on-dark hover:border-white hover:bg-white/10"
                : "border-ink/25 bg-paper-soft/45 text-ink hover:border-ink hover:bg-paper-soft/80"
            }`}
          >
            <span>Résumé</span>
            <span className="ml-1 text-[0.75rem]" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>

        {/* Mobile menu button (44x44px accessible touch target) */}
        <button
          ref={mobileBtnRef}
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`md:hidden flex flex-col justify-center items-center w-11 h-11 border focus-visible:outline-ink focus-visible:outline-2 transition-[border-radius,background-color] duration-300 will-change-transform ${
            !mobileMenuOpen ? "rounded-full border-ink/20 bg-paper-soft/45" : "rounded-xs border-hairline-strong bg-paper-soft"
          }`}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <span
            className={`block w-4 h-[1.5px] transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] ${
              isDark ? "bg-on-dark" : "bg-ink"
            } ${mobileMenuOpen ? "rotate-45 translate-y-[3.5px]" : "mb-1"}`}
          />
          <span
            className={`block w-4 h-[1.5px] transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)] ${
              isDark ? "bg-on-dark" : "bg-ink"
            } ${mobileMenuOpen ? "-rotate-45 -translate-y-[2px]" : ""}`}
          />
        </button>
      </div>
    </header>

    {/* Mobile paper sheet navigation overlay - rendered outside header containing block */}
    {mobileMenuOpen && (
      <div
        className={`mobile-sheet-enter md:hidden fixed inset-x-0 top-[72px] bottom-0 z-50 flex flex-col px-8 py-8 border-t overflow-y-auto pb-[calc(2.5rem+env(safe-area-inset-bottom))] ${
          isDark ? "bg-navy text-on-dark border-white/15" : "bg-paper text-ink border-hairline"
        }`}
        style={{ height: "calc(100dvh - 72px)", maxHeight: "calc(100dvh - 72px)" }}
      >
          <div
            className={`meta-label mb-6 tracking-[0.2em] ${
              isDark ? "text-white/50" : "text-muted"
            }`}
          >
            NAVIGATION
          </div>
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
              Work & Projects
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
          <div
            className={`mt-auto pt-8 border-t flex items-center justify-between ${
              isDark ? "border-white/15" : "border-hairline"
            }`}
          >
            <span
              className={`meta-label ${isDark ? "text-white/60" : "text-muted"}`}
            >
              {profile.location}
            </span>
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
