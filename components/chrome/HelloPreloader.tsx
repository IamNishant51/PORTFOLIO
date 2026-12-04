"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const SESSION_KEY = "hello-preloader-seen";
const HELLO_PENDING_ATTR = "helloPending";

/**
 * First-visit "Hello" preloader using GSAP + an SVG mask aperture.
 * Activated before paint only when JS runs on a fresh session with motion allowed.
 */
export function HelloPreloader() {
  const maskId = useId().replace(/:/g, "");
  const overlayRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<SVGCircleElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const hellRef = useRef<HTMLSpanElement>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const shouldPlay =
      root.dataset[HELLO_PENDING_ATTR] === "1" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!shouldPlay) {
      delete root.dataset[HELLO_PENDING_ATTR];
      setDone(true);
      return;
    }

    const overlay = overlayRef.current;
    const hole = holeRef.current;
    const word = wordRef.current;
    const hell = hellRef.current;
    const oEl = oRef.current;
    if (!overlay || !hole || !word || !hell || !oEl) {
      delete root.dataset[HELLO_PENDING_ATTR];
      setDone(true);
      return;
    }

    const lenis = getLenis();
    lenis?.stop();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const oRect = oEl.getBoundingClientRect();
    const oCx = oRect.left + oRect.width / 2;
    const oCy = oRect.top + oRect.height / 2;
    const dx = vw / 2 - oCx;
    const dy = vh / 2 - oCy;
    // Matches SVG <circle cx="50" cy="50" r="37" strokeWidth="22"> inner aperture (37 - 11 = 26)
    const baseInnerR = Math.max(8, oRect.width * 0.26);
    const midScale = 2.35;
    const maxViewportR = Math.hypot(vw, vh) * 0.62;
    const finalScale = maxViewportR / baseInnerR;

    const holeState = { cx: oCx, cy: oCy, r: 0 };
    const ringState = { scale: midScale };

    const syncHole = () => {
      hole.setAttribute("cx", holeState.cx.toFixed(2));
      hole.setAttribute("cy", holeState.cy.toFixed(2));
      hole.setAttribute("r", holeState.r.toFixed(2));
    };
    syncHole();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // Ignore private-browsing storage restrictions
          }
          delete root.dataset[HELLO_PENDING_ATTR];
          lenis?.start();
          setDone(true);
        },
      });

      // Beat 1: Crisp editorial settle of "Hello" (avoids opacity blink on hydration)
      tl.from(word, { scale: 0.94, duration: 0.36, ease: "expo.out" })
        // Beat 2: "Hell" slides aside while "o" glides to center & enlarges with an inner peephole
        .to(
          hell,
          {
            xPercent: -115,
            opacity: 0,
            duration: 0.44,
            ease: "power3.inOut",
          },
          "+=0.14"
        )
        .to(
          oEl,
          {
            x: dx,
            y: dy,
            scale: midScale,
            duration: 0.48,
            ease: "expo.inOut",
          },
          "<"
        )
        .to(
          holeState,
          {
            cx: vw / 2,
            cy: vh / 2,
            r: baseInnerR * midScale,
            duration: 0.46,
            ease: "expo.inOut",
            onUpdate: syncHole,
          },
          "<"
        )
        // Beat 3: Expanding "o" scales across the screen so the website emerges out of it
        .to(
          ringState,
          {
            scale: finalScale,
            duration: 0.82,
            ease: "expo.inOut",
            onUpdate: () => {
              gsap.set(oEl, { scale: ringState.scale });
              holeState.r = baseInnerR * ringState.scale;
              syncHole();
            },
          },
          "+=0.14"
        )
        .to(
          oEl,
          {
            opacity: 0,
            duration: 0.22,
            ease: "power1.out",
          },
          "-=0.22"
        );
    }, overlay);

    return () => {
      ctx.revert();
      delete root.dataset[HELLO_PENDING_ATTR];
      lenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      className="hello-preloader fixed inset-0 z-[120] items-center justify-center pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            <circle ref={holeRef} cx="50%" cy="50%" r={0} fill="black" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="var(--color-paper)"
          mask={`url(#${maskId})`}
        />
      </svg>

      <div
        ref={wordRef}
        className="relative flex items-baseline font-sans font-semibold text-ink tracking-[-0.045em] leading-none text-[clamp(4.25rem,15vw,11.5rem)]"
      >
        <span className="inline-block overflow-hidden pr-[0.025em]">
          <span ref={hellRef} className="inline-block will-change-transform">
            Hell
          </span>
        </span>
        <span
          ref={oRef}
          className="relative top-[0.02em] inline-flex items-center justify-center w-[0.58em] h-[0.58em] ml-[0.015em] will-change-transform"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="37"
              fill="none"
              stroke="currentColor"
              strokeWidth="22"
            />
          </svg>
        </span>
      </div>
    </div>
  );
}
