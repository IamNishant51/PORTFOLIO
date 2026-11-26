"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { gsap } from "@/lib/gsap";

function getRouteMeta(pathname: string) {
  if (pathname.startsWith("/projects")) {
    return { tint: "projects", label: "ARCHIVE · SELECTED SYSTEMS", veilClass: "bg-sand/95" };
  }
  if (pathname.startsWith("/about")) {
    return { tint: "about", label: "DOSSIER · NISHANT UNAVANE", veilClass: "bg-sage/95" };
  }
  if (pathname.startsWith("/work")) {
    return { tint: "work", label: "CASE STUDY · ARCHITECTURE", veilClass: "bg-paper-edge" };
  }
  if (pathname.startsWith("/colophon")) {
    return { tint: "colophon", label: "COLOPHON · EDITION 2027", veilClass: "bg-sky-pale" };
  }
  return { tint: "home", label: "PORTFOLIO · 2027", veilClass: "bg-sky-pale" };
}

export function PageTransitionCurtain() {
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const accentVeilRef = useRef<HTMLDivElement>(null);
  const monogramRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef(true);
  const [routeMeta, setRouteMeta] = useState(() => getRouteMeta(pathname));

  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.documentElement.dataset.route = meta.tint;
    setRouteMeta(meta);

    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (!curtainRef.current || !accentVeilRef.current) return;

    const tl = gsap.timeline();
    tl.set(curtainRef.current, { display: "flex", yPercent: -100, willChange: "transform" })
      .set(accentVeilRef.current, { yPercent: -100, willChange: "transform" })
      .to(accentVeilRef.current, {
        yPercent: 0,
        duration: 0.28,
        ease: "expo.out",
      })
      .to(
        curtainRef.current,
        {
          yPercent: 0,
          duration: 0.36,
          ease: "expo.out",
        },
        "-=0.2"
      )
      .fromTo(
        monogramRef.current,
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.22, ease: "expo.out" },
        "-=0.14"
      )
      .to(monogramRef.current, {
        scale: 1.03,
        opacity: 0,
        duration: 0.16,
        ease: "power2.in",
        delay: 0.05,
      })
      .to(curtainRef.current, {
        yPercent: 100,
        duration: 0.44,
        ease: "expo.inOut",
      })
      .to(
        accentVeilRef.current,
        {
          yPercent: 100,
          duration: 0.38,
          ease: "expo.inOut",
        },
        "-=0.36"
      )
      .set([curtainRef.current, accentVeilRef.current], {
        display: "none",
        clearProps: "willChange,transform",
      });

    return () => {
      tl.kill();
    };
  }, [pathname]);

  return (
    <>
      <div
        ref={accentVeilRef}
        className={`fixed inset-0 z-[99] hidden pointer-events-none select-none border-b-2 border-terracotta ${routeMeta.veilClass}`}
        aria-hidden="true"
      />
      <div
        ref={curtainRef}
        className="fixed inset-0 z-[100] bg-paper border-b border-hairline-strong hidden flex-col items-center justify-center pointer-events-none select-none"
        aria-hidden="true"
      >
        <div
          ref={monogramRef}
          className="flex flex-col items-center gap-3 opacity-0"
        >
          <div className="w-12 h-12 flex items-center justify-center border border-hairline-strong rounded-xs bg-paper-soft shadow-sm">
            <Image
              src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/09-brand/monogram.svg"
              alt=""
              width={24}
              height={24}
              className="w-6 h-6"
            />
          </div>
          <span className="meta-label tracking-[0.24em] text-ink font-semibold text-xs">
            {routeMeta.label}
          </span>
        </div>
      </div>
    </>
  );
}
