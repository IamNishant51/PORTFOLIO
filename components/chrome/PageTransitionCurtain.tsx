"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { coverPage, gsap, onPageVisible, playSteady, uncoverPage } from "@/lib/gsap";

const ART = "/assets/10-transitions";
const ROOMS = ["home", "projects", "about", "work", "colophon"] as const;
type Room = (typeof ROOMS)[number];

/** Past 100 degrees a leaf lies behind its jamb, clear of the camera. */
const OPEN_ANGLE = 104;
/** Overall speed of the journey; raise it to make every transition quicker. */
const PACE = 1.25;
/** Artwork that is not ready by now is skipped for a plain fade, so a click never feels ignored. */
const ART_WAIT_MS = 700;

/** Where each petal, leaf and dove flies as the doors open: heading (deg), final scale, start delay (s). */
const FLIGHT = [
  [200, 1.7, 0.05], [338, 1.5, 0.12], [152, 1.2, 0.2], [24, 1.9, 0.08], [98, 1.4, 0.26],
  [262, 1.3, 0.18], [308, 1.1, 0.32], [70, 1.6, 0.36], [176, 2.1, 0.3], [2, 2.0, 0.22],
  [128, 1.8, 0.4], [232, 1.6, 0.42],
] as const;
const DOVES = [
  [214, 1.5, 0.1], [322, 1.9, 0.22], [250, 1.1, 0.3],
] as const;

interface Trip {
  href: string;
  /** Destination name, one line per entry, painted across both doors. */
  lines: string[];
  room: Room;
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

/** Breaks long names so they stay large on a pair of tall doors. */
function toLines(name: string): string[] {
  return name.split(/\s+/).reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length < 11) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
}

/**
 * "The doors of the estate": the camera backs out through a painted doorway, its doors close with
 * the destination's name across them, the route swaps behind, then they open and the camera flies in.
 * Every section has its own doorway. Back/forward stays native so it never fights the browser's swipe.
 */
export function PageTransitionCurtain({ workTitles }: { workTitles: Record<string, string> }) {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>("idle");
  const openingRef = useRef<gsap.core.Timeline | null>(null);
  const arriveRef = useRef<(() => void) | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    depart = (href, label) => {
      if (phaseRef.current === "cover" || phaseRef.current === "hold") return;
      openingRef.current?.progress(1);

      const to = new URL(href, window.location.href).pathname;
      const room = ROOMS.find((r) => r === getRoom(to)) ?? "home";
      const names: Record<Room, string> = {
        home: "Nishant",
        projects: "Projects",
        about: "About",
        colophon: "Colophon",
        work: "Projects",
      };
      phaseRef.current = "cover";
      router.prefetch(href);
      setTrip({
        href,
        lines: toLines(label ?? workTitles[to.split("/")[2]] ?? names[room]),
        room,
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

  // Fetch every doorway once the first page is up and idle, so the first click is instant.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    let timer = 0;
    const cancel = onPageVisible(() => {
      timer = window.setTimeout(() => setWarm(true), 1200);
    });
    return () => {
      cancel();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.route = getRoom(pathname);
    if (phaseRef.current === "hold") arriveRef.current?.();
  }, [pathname]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!trip || !root) return;

    const { href } = trip;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = root.querySelector<HTMLElement>(".page-cut__scene[data-active]");
    const doorway = scene?.querySelector<HTMLElement>(".page-cut__doorway");
    if (!scene || !doorway) return;
    const leaves = gsap.utils.toArray<HTMLElement>(".page-cut__leaf", scene);
    const shades = gsap.utils.toArray<HTMLElement>(".page-cut__shade", scene);
    const corners = gsap.utils.toArray<HTMLElement>(".page-cut__corner", root);
    const flyers = gsap.utils.toArray<HTMLElement>(".page-cut__flyer", root);

    // Fit the name to the doors, then frame the scene around them.
    const vw = root.clientWidth;
    const vh = root.clientHeight;
    const type = scene.querySelector<HTMLElement>(".page-cut__type");
    const doorW = doorway.offsetWidth;
    const doorH = doorway.offsetHeight;
    scene.style.setProperty("--fit", "100px");
    const widest = (type?.offsetWidth ?? 100) / 100;
    scene.style.setProperty("--fit", `${Math.min((doorW * 0.84) / widest, doorH * 0.2)}px`);

    const cx = doorway.offsetLeft + doorW / 2;
    const cy = doorway.offsetTop + doorH / 2;
    const restY = gsap.utils.clamp(vh - scene.offsetHeight, 0, vh / 2 - cy);
    const rest = { scale: 1, y: restY };
    // Close enough that the opening is larger than the screen: nothing of the doorway shows.
    const through = { scale: Math.max(vw / doorW, vh / doorH) * 1.08, y: vh / 2 - cy };
    gsap.set(scene, { x: vw / 2 - cx, transformOrigin: `${cx}px ${cy}px` });

    const swing = (angle: number) => (i: number) => (i ? -angle : angle);
    const away = (axis: "x" | "y", distance: number) => (i: number) =>
      (axis === "x" ? i % 2 : i > 1) ? distance : -distance;

    const stops: (() => void)[] = [];
    let locked = false;
    let arrived = false;
    let plain = false;
    let drift: gsap.core.Tween | undefined;

    const play = (tl: gsap.core.Timeline) => stops.push(playSteady(tl.timeScale(PACE)));

    const open = () => {
      if (phaseRef.current !== "hold") return;
      phaseRef.current = "open";
      failsafe.kill();
      drift?.kill();
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          phaseRef.current = "idle";
          delete root.dataset.flying;
          gsap.set(root, { autoAlpha: 0 });
        },
      });
      openingRef.current = tl;
      play(tl);
      tl.set(root, { pointerEvents: "none" });
      if (plain) {
        uncoverPage();
        tl.to(root, { autoAlpha: 0, duration: 0.3, ease: "power1.out" });
        return;
      }
      if (reduced) {
        // No camera move and nothing flying: the doors simply open where they stand.
        tl.call(uncoverPage, undefined, 0.5)
          .to(leaves, { rotateY: swing(OPEN_ANGLE), duration: 0.9, ease: "power2.inOut" }, 0.3)
          .to(root, { autoAlpha: 0, duration: 0.5, ease: "power1.inOut" }, 0.8);
        return;
      }

      root.dataset.flying = "1";
      const reach = Math.hypot(vw, vh) * 0.62;
      const doorX = vw / 2;
      const doorY = restY + cy;
      tl.to(leaves, { rotateY: swing(OPEN_ANGLE), duration: 1, ease: "power2.inOut" }, 0.08)
        .to(shades, { opacity: 0.5, duration: 0.8, ease: "power1.in" }, 0.08)
        .call(uncoverPage, undefined, 0.55)
        .to(scene, { ...through, duration: 1.05, ease: "power3.in" }, 0.3)
        .to(
          corners,
          {
            xPercent: away("x", 75),
            yPercent: away("y", 75),
            scale: 2.1,
            rotation: (i: number) => (i === 0 || i === 3 ? -14 : 14),
            duration: 0.95,
            ease: "power2.in",
          },
          0.38
        );
      flyers.forEach((flyer, i) => {
        const dove = i >= FLIGHT.length;
        const [heading, size, delay] = dove ? DOVES[i - FLIGHT.length] : FLIGHT[i];
        const angle = (heading * Math.PI) / 180;
        const at = 0.3 + delay;
        const x = doorX + Math.cos(angle) * reach * 1.15;
        tl.fromTo(
          flyer,
          { x: doorX, y: doorY, scaleY: 0.3, rotation: 0, scaleX: dove && x < doorX ? -0.3 : 0.3 },
          {
            x,
            y: doorY + Math.sin(angle) * reach * 1.15,
            scaleX: dove && x < doorX ? -size : size,
            scaleY: size,
            rotation: dove ? 0 : (i % 2 ? -1 : 1) * (160 + heading / 3),
            duration: dove ? 1.05 : 0.95,
            ease: "power1.in",
          },
          at
        ).fromTo(flyer, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "none" }, at);
      });
    };

    // Open on three smooth frames in a row: the new route has painted and Lenis has settled its scroll.
    // Slow devices that never get there open after 0.7s.
    const tryOpen = () => {
      if (!locked || !arrived) return;
      let smooth = 0;
      let waited = 0;
      const settle = (_time: number, delta: number) => {
        waited += delta;
        smooth = delta < 34 ? smooth + 1 : 0;
        if (smooth < 3 && waited < 700) return;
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
        // A slow push-in keeps the closed doors alive if the next page takes a moment.
        if (!reduced && !plain) drift = gsap.to(scene, { scale: 1.06, duration: 8, ease: "none" });
        tryOpen();
      },
    });
    const swap = () => {
      phaseRef.current = "hold";
      coverPage();
      router.push(href);
    };

    const start = () => {
      root.toggleAttribute("data-plain", plain);
      cover.set(root, { autoAlpha: 1, opacity: 1, pointerEvents: "auto" }).set(flyers, { opacity: 0 }, 0);
      if (reduced || plain) {
        cover
          .set(scene, rest, 0)
          .set(leaves, { rotateY: 0 }, 0)
          .set(shades, { opacity: 0 }, 0)
          .set(corners, { xPercent: 0, yPercent: 0, scale: 1, rotation: 0 }, 0)
          .fromTo(root, { opacity: 0 }, { opacity: 1, duration: plain ? 0.2 : 0.4, ease: "power1.out" }, 0)
          .call(swap);
      } else {
        cover
          .fromTo(scene, through, { ...rest, duration: 0.95, ease: "power2.inOut" }, 0)
          .fromTo(
            leaves,
            { rotateY: swing(OPEN_ANGLE) },
            { rotateY: 0, duration: 0.7, ease: "power3.inOut", stagger: 0.04 },
            0.36
          )
          .fromTo(shades, { opacity: 0.5 }, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0.6)
          .fromTo(
            corners,
            { xPercent: away("x", 105), yPercent: away("y", 105), scale: 1.5, rotation: (i: number) => (i === 0 || i === 3 ? -30 : 30) },
            { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, duration: 0.85, ease: "power3.out", stagger: 0.04 },
            0.3
          )
          .call(swap, undefined, 1.1);
      }
      play(cover);
    };

    // Wait for the artwork, already warm in most cases, so a half-painted doorway never shows.
    let begun = false;
    const begin = (withArt: boolean) => {
      if (begun) return;
      begun = true;
      plain = !withArt;
      window.clearTimeout(patience);
      start();
    };
    const patience = window.setTimeout(() => begin(false), ART_WAIT_MS);
    const art = [...scene.querySelectorAll("img"), ...root.querySelectorAll<HTMLImageElement>(".page-cut__corner img")];
    Promise.all(art.map((img) => img.decode())).then(
      () => begin(true),
      () => begin(false)
    );

    return () => {
      begun = true;
      window.clearTimeout(patience);
      stops.forEach((stop) => stop());
      drift?.kill();
      failsafe.kill();
      cover.kill();
      openingRef.current?.kill();
    };
  }, [trip, router]);

  const rooms = warm ? ROOMS : ROOMS.filter((room) => room === trip?.room);

  return (
    <div ref={rootRef} className="page-cut" data-room={trip?.room} aria-hidden="true">
      {rooms.map((room) => (
        <Doorway key={room} room={room} lines={room === trip?.room ? trip.lines : null} />
      ))}
      {rooms.length > 0 &&
        [0, 1, 2, 3].map((i) => (
          <div key={i} className="page-cut__corner">
            <Image src={`${ART}/flowers-corner.webp`} alt="" width={980} height={980} sizes="(max-width: 768px) 200px, 34vw" loading="eager" />
          </div>
        ))}
      {trip &&
        [...FLIGHT, ...DOVES].map((_, i) => (
          <div key={i} className="page-cut__flyer">
            <span className={i < FLIGHT.length ? "page-cut__petal" : "page-cut__dove"} />
          </div>
        ))}
    </div>
  );
}

/** One painted wall with its opening cut out, mirrored outwards on wide screens, and two hinged leaves behind it. */
function Doorway({ room, lines }: { room: Room; lines: string[] | null }) {
  const wall = (
    <Image src={`${ART}/wall-${room}.webp`} alt="" width={2000} height={2000} sizes="(max-width: 768px) 400px, 80vw" loading="eager" />
  );
  return (
    <div className="page-cut__scene" data-room={room} data-active={lines ? "" : undefined}>
      <div className="page-cut__doorway">
        {[0, 1].map((side) => (
          <div key={side} className="page-cut__leaf">
            <div className="page-cut__face">
              <Image src={`${ART}/doors-${room}.webp`} alt="" width={660} height={1131} sizes="(max-width: 768px) 220px, 27vw" loading="eager" />
              <span className="page-cut__type">{lines?.join("\n")}</span>
            </div>
            <div className="page-cut__shade" />
          </div>
        ))}
      </div>
      <div className="page-cut__wall">{wall}</div>
      <div className="page-cut__wall page-cut__wall--left">{wall}</div>
      <div className="page-cut__wall page-cut__wall--right">{wall}</div>
    </div>
  );
}
