"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";

const BANDS = [0, 1, 2, 3, 4];
/** Distance (vw) that parks a 200vw band fully outside the viewport. */
const OFFSTAGE = 150;

interface Trip {
  href: string;
  label: string;
  room: string;
  /** 1 = deeper into the site (enters from the right), -1 = back up. */
  dir: 1 | -1;
}

type Phase = "idle" | "cover" | "hold" | "open";

let depart: ((href: string, label?: string) => void) | null = null;

/** Programmatic navigation through the curtain. Links are picked up automatically. */
export function transitionTo(href: string, label?: string): void {
  if (depart) depart(href, label);
  else window.location.assign(href);
}

function getRoom(pathname: string): string {
  return pathname.split("/")[1] || "home";
}

function getDepth(pathname: string): number {
  return pathname.split("/").filter(Boolean).length;
}

/**
 * "The cut plate": five strips each carry one slice of the destination's name.
 * They sweep in, lock into a readable word, the route swaps behind them, then they shear apart.
 * Back/forward stays native so it never fights the browser's own swipe animation.
 */
export function PageTransitionCurtain({ workTitles }: { workTitles: Record<string, string> }) {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>("idle");
  const openingRef = useRef<gsap.core.Timeline | null>(null);
  const arriveRef = useRef<(() => void) | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    depart = (href, label) => {
      if (phaseRef.current === "cover" || phaseRef.current === "hold") return;
      openingRef.current?.progress(1);

      const to = new URL(href, window.location.href).pathname;
      const room = getRoom(to);
      const names: Record<string, string> = {
        home: "Nishant",
        projects: "Projects",
        about: "About",
        colophon: "Colophon",
      };
      phaseRef.current = "cover";
      router.prefetch(href);
      setTrip({
        href,
        label: label ?? workTitles[to.split("/")[2]] ?? names[room] ?? "Nishant",
        room,
        dir: getDepth(to) < getDepth(window.location.pathname) ? -1 : 1,
      });
    };

    // Capture phase: runs before next/link, which skips navigation once default is prevented.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link?.href || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (/\.\w+$/.test(url.pathname)) return;

      e.preventDefault();
      transitionTo(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      depart = null;
    };
  }, [router, workTitles]);

  useEffect(() => {
    document.documentElement.dataset.route = getRoom(pathname);
    if (phaseRef.current === "hold") arriveRef.current?.();
  }, [pathname]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!trip || !root) return;

    const { href, dir } = trip;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bands = gsap.utils.toArray<HTMLElement>(".page-cut__band", root);
    const names = gsap.utils.toArray<HTMLElement>(".page-cut__name", root);

    // Fit the name to the long edge: width on landscape, height on portrait (where it is rotated).
    const vw = root.clientWidth;
    const vh = root.clientHeight;
    root.style.setProperty("--fit", "100px");
    const ratio = names[0].offsetWidth / 100;
    root.style.setProperty("--fit", `${Math.min((Math.max(vw, vh) * 0.88) / ratio, Math.min(vw, vh) * 0.92)}px`);

    const shear = (amount: number) => (i: number) => `${(i % 2 ? -1 : 1) * amount}vw`;
    const stops: (() => void)[] = [];
    let locked = false;
    let arrived = false;

    // Site-wide lagSmoothing is off for Lenis, so a busy route mount would skip the timeline ahead.
    // Stepping it with a capped delta makes it wait out the stall instead.
    const play = (tl: gsap.core.Timeline) => {
      const step = (_time: number, delta: number) => {
        tl.time(tl.time() + Math.min(delta, 50) / 1000);
        if (tl.progress() === 1) gsap.ticker.remove(step);
      };
      gsap.ticker.add(step);
      stops.push(() => gsap.ticker.remove(step));
    };

    const open = () => {
      if (phaseRef.current !== "hold") return;
      phaseRef.current = "open";
      failsafe.kill();
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          phaseRef.current = "idle";
          gsap.set(root, { autoAlpha: 0 });
        },
      });
      openingRef.current = tl;
      play(tl);
      tl.set(root, { pointerEvents: "none" });
      if (reduced) {
        tl.to(root, { autoAlpha: 0, duration: 0.25, ease: "power1.out" });
        return;
      }
      tl.to(bands, { x: `${-dir * OFFSTAGE}vw`, duration: 0.75, ease: "power4.inOut", stagger: 0.05 }).to(
        names,
        { x: shear(-14), duration: 0.75, ease: "power4.inOut", stagger: 0.05 },
        0
      );
    };

    // Open on three smooth frames in a row: the new route has painted and Lenis has settled its scroll.
    // Slow devices that never get there open after 1.2s.
    const tryOpen = () => {
      if (!locked || !arrived) return;
      let smooth = 0;
      let waited = 0;
      const settle = (_time: number, delta: number) => {
        waited += delta;
        smooth = delta < 34 ? smooth + 1 : 0;
        if (smooth < 3 && waited < 1200) return;
        gsap.ticker.remove(settle);
        open();
      };
      gsap.ticker.add(settle);
      stops.push(() => gsap.ticker.remove(settle));
    };
    arriveRef.current = () => {
      arrived = true;
      tryOpen();
    };
    // A stalled navigation must never trap the visitor behind the curtain.
    const failsafe = gsap.delayedCall(8, open);

    const cover = gsap.timeline({
      paused: true,
      onComplete: () => {
        locked = true;
        tryOpen();
      },
    });
    const swap = () => {
      phaseRef.current = "hold";
      router.push(href);
    };

    cover.set(root, { autoAlpha: 1, pointerEvents: "auto" });
    if (reduced) {
      cover
        .set([...bands, ...names], { x: 0 })
        .fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power1.out" })
        .call(swap);
    } else {
      cover
        .fromTo(bands, { x: `${dir * OFFSTAGE}vw` }, { x: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 }, 0)
        .fromTo(names, { x: shear(14) }, { x: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 }, 0)
        // Every band already covers the viewport here; the rest is the name locking into place.
        .call(swap, undefined, 0.62);
    }
    play(cover);

    return () => {
      stops.forEach((stop) => stop());
      failsafe.kill();
      cover.kill();
      openingRef.current?.kill();
    };
  }, [trip, router]);

  return (
    <div ref={rootRef} className="page-cut" data-room={trip?.room} aria-hidden="true">
      {BANDS.map((i) => (
        <div key={i} className="page-cut__band">
          <div className="page-cut__plate">
            <span className="page-cut__name">
              <span className="page-cut__type">{trip?.label}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
