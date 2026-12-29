"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, playSteady, uncoverPage } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const HELLO_PENDING_ATTR = "helloPending";
/** Longest the "o" waits for the hero artwork and fonts before opening anyway. */
const MAX_WAIT_MS = 4000;

function buildBackdropPath(vw: number, vh: number, cx: number, cy: number, r: number): string {
  const outer = `M0,0 H${vw} V${vh} H0 Z`;
  if (r <= 0.25) return outer;
  const rr = r.toFixed(2);
  const startX = (cx - r).toFixed(2);
  const startY = cy.toFixed(2);
  const diameter = (r * 2).toFixed(2);
  return `${outer} M${startX},${startY} a${rr},${rr} 0 1,0 ${diameter},0 a${rr},${rr} 0 1,0 -${diameter},0 Z`;
}

/**
 * Initial load & browser reload "Hello" portal preloader:
 * 1. "Hello" rises smoothly from behind an invisible baseline mask.
 * 2. The whole word glides left until "o" docks at viewport center.
 * 3. "Hell" peels away while the "o" turns into a window: the hero's sky shows through it, far off.
 * 4. The window waits for the hero artwork, then the camera dives through it as the hero rushes up
 *    to full size, trailed by a thin second rim.
 * Any key, click or tap fast-forwards.
 */
export function HelloPreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropPathRef = useRef<SVGPathElement>(null);
  const portalRingRef = useRef<SVGCircleElement>(null);
  const echoRingRef = useRef<SVGCircleElement>(null);
  const riseMaskRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const hellRef = useRef<HTMLSpanElement>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset[HELLO_PENDING_ATTR] !== "1") {
      setDone(true);
      return;
    }

    const overlay = overlayRef.current;
    const backdropPath = backdropPathRef.current;
    const portalRing = portalRingRef.current;
    const echoRing = echoRingRef.current;
    const riseMask = riseMaskRef.current;
    const word = wordRef.current;
    const hell = hellRef.current;
    const oEl = oRef.current;
    if (!overlay || !backdropPath || !portalRing || !echoRing || !riseMask || !word || !hell || !oEl) {
      delete root.dataset[HELLO_PENDING_ATTR];
      uncoverPage();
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
    const maxViewportR = Math.hypot(vw, vh) * 0.62;
    // Matches SVG <circle cx="50" cy="50" r="37"> tapering from strokeWidth 22 -> 6 (final inner = 34%)
    const finalScale = maxViewportR / Math.max(8, oRect.width * 0.34);

    const ringState = { scale: 1, sw: 22, iris: 0 };

    const syncPortal = () => {
      const centerR = oRect.width * 0.37 * ringState.scale;
      const strokeW = (oRect.width * (ringState.sw / 100)) * ringState.scale;
      const innerR = Math.max(0, centerR - strokeW / 2);
      const holeR = innerR * ringState.iris;

      portalRing.setAttribute("r", centerR.toFixed(2));
      portalRing.setAttribute("stroke-width", strokeW.toFixed(2));
      backdropPath.setAttribute("d", buildBackdropPath(vw, vh, vw / 2, vh / 2, holeR));
      echoRing.setAttribute("r", (holeR * 0.84).toFixed(2));
      echoRing.setAttribute("stroke-width", (strokeW * 0.14).toFixed(2));
    };

    for (const ring of [portalRing, echoRing]) {
      ring.setAttribute("cx", (vw / 2).toFixed(2));
      ring.setAttribute("cy", (vh / 2).toFixed(2));
    }
    syncPortal();

    const heroStage = document.querySelector<HTMLElement>("[data-hero-stage]");

    // Never open onto artwork that is still loading
    let ready = false;
    const markReady = () => {
      ready = true;
    };
    const waitTimer = window.setTimeout(markReady, MAX_WAIT_MS);
    Promise.allSettled([document.fonts.ready, heroStage?.querySelector("img")?.decode()]).then(markReady);

    let stopPlayback = () => {};
    let skip = () => {};

    const ctx = gsap.context(() => {
      // Measure happened at true resting y=0 while word had opacity-0; now tuck below mask & show
      gsap.set(word, { yPercent: 118, opacity: 1 });
      if (heroStage) {
        gsap.set(heroStage, { scale: 1.32 });
      }

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          delete root.dataset[HELLO_PENDING_ATTR];
          lenis?.start();
          setDone(true);
        },
      });

      // Beat 1: Whole "Hello" rises smoothly from below its baseline mask
      tl.to(word, {
        yPercent: 0,
        duration: 0.72,
        ease: "power3.out",
      })
        // Release baseline mask cleanly before horizontal travel & portal scale
        .set(riseMask, { overflow: "visible" })
        // Beat 2: Whole "Hello" glides left until "o" reaches viewport center
        .to(
          word,
          {
            x: dx,
            y: dy,
            duration: 0.74,
            ease: "power3.inOut",
          },
          "+=0.05"
        )
        // A slight lean into the glide that settles exactly as the "o" docks
        .to(word, { skewX: 5, duration: 0.3, ease: "sine.inOut" }, "<")
        .to(word, { skewX: 0, duration: 0.44, ease: "power2.out" }, "<0.3")
        // Beat 3: the centred "o" becomes a pure-vector ring; "Hell" peels away as its window opens
        .addLabel("window")
        .set(oEl, { opacity: 0 })
        .set(portalRing, { opacity: 1 })
        .to(
          hell,
          { x: -Math.min(180, vw * 0.24), opacity: 0, duration: 0.6, ease: "power2.inOut" },
          "window-=0.1"
        )
        .to(
          ringState,
          { iris: 1, sw: 15, duration: 0.55, ease: "power3.out", onUpdate: syncPortal },
          "window+=0.06"
        )
        // Beat 4: dive through it
        .addLabel("dive", "window+=0.5")
        .to(ringState, { sw: 6, duration: 1.3, ease: "power2.out" }, "dive")
        .to(
          ringState,
          { scale: finalScale, duration: 1.3, ease: "power3.inOut", onUpdate: syncPortal },
          "dive"
        )
        .fromTo(echoRing, { opacity: 0 }, { opacity: 0.7, duration: 0.4, ease: "none" }, "dive+=0.1")
        .to([portalRing, echoRing], { opacity: 0, duration: 0.36, ease: "power1.out" }, "dive+=0.94")
        .call(uncoverPage, undefined, "dive+=0.45");

      if (heroStage) {
        tl.to(
          heroStage,
          { scale: 1, duration: 1.5, ease: "power3.inOut", clearProps: "transform" },
          "dive"
        );
      }

      stopPlayback = playSteady(tl, () => ready || tl.time() < tl.labels.dive);
      skip = () => {
        ready = true;
        tl.timeScale(3.5);
      };
      window.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
    }, overlay);

    return () => {
      window.clearTimeout(waitTimer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      stopPlayback();
      ctx.revert();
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
        <path
          ref={backdropPathRef}
          d="M0,0 H9999 V9999 H0 Z"
          fill="var(--color-paper)"
          fillRule="evenodd"
        />
        <circle
          ref={portalRingRef}
          cx="50%"
          cy="50%"
          r={0}
          fill="none"
          stroke="var(--color-ink)"
          opacity={0}
        />
        <circle ref={echoRingRef} r={0} fill="none" stroke="var(--color-sky-deep)" opacity={0} />
      </svg>

      <div ref={riseMaskRef} className="relative overflow-hidden py-[0.12em] px-[0.04em]">
        <div
          ref={wordRef}
          className="relative flex items-baseline font-sans font-semibold text-ink tracking-[-0.045em] leading-none text-[clamp(4.25rem,15vw,11.5rem)] opacity-0 will-change-transform"
        >
          <span ref={hellRef} className="inline-block pr-[0.025em] will-change-transform">
            Hell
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
    </div>
  );
}
