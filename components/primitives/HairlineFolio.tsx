"use client";

import { useEffect, useRef, useState } from "react";
import { HL, type HairlineTween, type Point2 } from "@/lib/hairline-kernel";

const N = 6;
const W = 42;
const H = 48;
const TK = 1.6;
const TILT = 12;
const YF = 61;
const ZB = 8.4;
const LIFT = 3.5;
const REST_TH = [164, 149, 132, 86, 40, 18];
const REST_IDX = 3;
const STAGGER_MS = 50;
const TOUR_SEQUENCE = [0, 1, 2, 3, 4, 5, -1];
const TOUR_STEP_MS = 720;

const CT = Math.cos(HL.rad(TILT));
const ST = Math.sin(HL.rad(TILT));
const bedZ = (y: number) => 6.4 + (66 - y) * Math.tan(HL.rad(TILT));

interface LeafNode {
  i: number;
  sx: number;
  grp: SVGGElement;
  sil: SVGPathElement;
  margin: SVGPathElement;
  plate: SVGPathElement;
  dots: SVGCircleElement[];
  th: HairlineTween;
  lift: HairlineTween;
  drawn: number;
}

export function HairlineFolio() {
  const stageRef = useRef<HTMLDivElement>(null);
  const setActiveRef = useRef<((a: number) => void) | null>(null);
  const tourTimerRef = useRef<number | null>(null);
  const [readout, setReadout] = useState("rest");
  const [playing, setPlaying] = useState(false);

  const stopTour = (resetToRest = true) => {
    if (tourTimerRef.current !== null) {
      window.clearInterval(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setPlaying(false);
    if (resetToRest) {
      setActiveRef.current?.(-1);
    }
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    HL.inject(document);
    HL.setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    stage.replaceChildren();

    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    const bag = HL.disposer();

    const C = HL.Cam(45, 0.5, 1.68);
    HL.fit(
      C,
      [
        [-66, -6, -6],
        [66, 76, -6],
        [66, -6, -6],
        [-66, 76, -6],
        [0, YF - H * CT, ZB + H * ST + W + LIFT],
      ],
      200,
      168
    );
    const P = HL.proj(C);
    const front = HL.facing(C);
    const g = HL.mk("g", {}, svg);

    const [p1r, p1i] = HL.rings(-66, -6, 66, 76, 7, 2.0);
    const [p2r, p2i] = HL.rings(-58, 0, 58, 70, 5.5, 1.6);
    HL.reflect(svg, g, P, front, p1r, -6, 12);
    HL.put(HL.solid(g), HL.prism(P, front, p1r, p1i, -6, 0));
    HL.put(HL.solid(g), HL.prism(P, front, p2r, p2i, 0, 4));

    const bOut = HL.rrect(-52, 6, 52, 66, 4.5, 5);
    const bIn = HL.rrect(-50.2, 7.8, 50.2, 64.2, 3, 5);
    const bed = HL.solid(g);
    bed.sil.setAttribute(
      "d",
      HL.poly(HL.hull(HL.ringAt(P, bOut, 4).concat(bOut.map((q) => P(q.u, q.v, bedZ(q.v))))))
    );
    bed.cr.remove();
    HL.mk("path", { d: HL.poly(bIn.map((q) => P(q.u, q.v, bedZ(q.v)))), class: "nf lo" }, bed.g);

    const spR = HL.rrect(-3, 9, 3, 63, 2, 4);
    const sp = HL.solid(g);
    sp.sil.setAttribute(
      "d",
      HL.poly(
        HL.hull(
          spR
            .map((q) => P(q.u, q.v, bedZ(q.v)))
            .concat(spR.map((q) => P(q.u, q.v, bedZ(q.v) + 2.4)))
        )
      )
    );
    sp.cr.setAttribute("d", HL.open(spR.map((q) => P(q.u, q.v, bedZ(q.v) + 2.4))));

    const leafShape = HL.fillet(
      [
        [0, 0],
        [W, 0],
        [W, H],
        [0, H],
      ],
      [1.2, 3.2, 3.2, 1.2]
    );
    const marginShape = HL.fillet(
      [
        [2.5, 3],
        [W - 2.5, 3],
        [W - 2.5, H - 3],
        [2.5, H - 3],
      ],
      [0.8, 2.0, 2.0, 0.8]
    );
    const plateShape = HL.fillet(
      [
        [6.5, 7],
        [W - 11.5, 7],
        [W - 11.5, H - 7],
        [6.5, H - 7],
      ],
      [1.2, 1.4, 1.4, 1.2]
    );

    const leavesGrp = HL.mk("g", {}, g);
    const leaves: LeafNode[] = [];
    for (let i = 0; i < N; i++) {
      const grp = HL.mk("g", {}, leavesGrp);
      const sil = HL.mk("path", { class: "sil" }, grp);
      const margin = HL.mk("path", { class: "nf lo" }, grp);
      const plate = HL.mk("path", { class: "nf" }, grp);
      const dots: SVGCircleElement[] = [];
      for (let k = 0; k < 6; k++) {
        dots.push(HL.mk("circle", { r: 1.0, class: `dot ${k === i ? "m" : "off"}` }, grp));
      }
      leaves.push({
        i,
        sx: (i - 2.5) * 1.15,
        grp,
        sil,
        margin,
        plate,
        dots,
        th: HL.tween(REST_TH[i]),
        lift: HL.tween(i === REST_IDX ? 1.5 : 0),
        drawn: NaN,
      });
    }

    const [lipR, lipI] = HL.rings(-50, 61.5, 50, 65.5, 2, 0.8);
    HL.put(HL.solid(g), HL.prism(P, front, lipR, lipI, bedZ(65.5), bedZ(61.5) + 3.6));

    const pt = (sx: number, u: number, v: number, cth: number, sth: number, lift: number): Point2 =>
      P(sx + u * cth, YF - v * CT, ZB + v * ST + u * sth + lift);

    const drawLeaf = (lf: LeafNode, deg: number, lift: number) => {
      const k = Math.round(deg * 100) + Math.round(lift * 100) * 1e5;
      if (k === lf.drawn) return;
      lf.drawn = k;
      const r = HL.rad(deg);
      const cth = Math.cos(r);
      const sth = Math.sin(r);
      const nx = -sth * CT;
      const ny = cth * ST;
      const nz = cth * CT;
      const s = (nx + ny + 0.5 * nz >= 0 ? 1 : -1) * (TK * 0.5);
      const pf = (u: number, v: number): Point2 =>
        P(lf.sx + u * cth + s * nx, YF - v * CT + s * ny, ZB + v * ST + u * sth + lift + s * nz);
      const pb = (u: number, v: number): Point2 =>
        P(lf.sx + u * cth - s * nx, YF - v * CT - s * ny, ZB + v * ST + u * sth + lift - s * nz);

      lf.sil.setAttribute(
        "d",
        HL.poly(
          HL.hull(leafShape.map((q) => pf(q[0], q[1])).concat(leafShape.map((q) => pb(q[0], q[1]))))
        )
      );
      lf.margin.setAttribute("d", HL.poly(marginShape.map((q) => pf(q[0], q[1]))));
      lf.plate.setAttribute("d", HL.poly(plateShape.map((q) => pf(q[0], q[1]))));
      lf.dots.forEach((el, d) =>
        HL.place(el, pf(W - 7.2 + (d % 2) * 3.1, H - 7 - Math.floor(d / 2) * 3.1))
      );
    };

    let ordered = -1;
    const orderLeaves = (center: number) => {
      if (center === ordered) return;
      ordered = center;
      for (let i = 0; i < center; i++) leavesGrp.appendChild(leaves[i].grp);
      for (let i = N - 1; i > center; i--) leavesGrp.appendChild(leaves[i].grp);
      leavesGrp.appendChild(leaves[center].grp);
    };

    const applyHighlight = (hiIdx: number) => {
      leaves.forEach((lf, i) => {
        const on = i === hiIdx;
        lf.sil.classList.toggle("hi", on);
        lf.plate.classList.toggle("hi", on);
        lf.dots[i].classList.toggle("m", !on);
      });
    };

    const restPts = leaves.map((lf, i) => {
      const r = HL.rad(REST_TH[i]);
      return pt(lf.sx, W * 0.65, H * 0.52, Math.cos(r), Math.sin(r), i === REST_IDX ? 1.5 : 0);
    });
    const xs = restPts.map((p) => p[0]);
    const ys = restPts.map((p) => p[1]);
    const xMin = Math.min(...xs) - 34;
    const xMax = Math.max(...xs) + 34;
    const yMin = Math.min(...ys) - 46;
    const yMax = Math.max(...ys) + 42;

    const hit = ([x, y]: Point2) => {
      if (x < xMin || x > xMax || y < yMin || y > yMax) return -1;
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(x - restPts[i][0]) + Math.abs(y - restPts[i][1]) * 0.35;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    };

    orderLeaves(REST_IDX);
    applyHighlight(REST_IDX);

    const loop = HL.register(stage, (_dt, now) => {
      let moving = false;
      leaves.forEach((lf) => {
        drawLeaf(lf, HL.tval(lf.th, now), HL.tval(lf.lift, now));
        if (!HL.tdone(lf.th, now) || !HL.tdone(lf.lift, now)) moving = true;
      });
      return moving;
    });
    bag.add(loop.unregister);

    let act = -1;
    const setActive = (a: number) => {
      if (a === act) return;
      const now = performance.now();
      const from = a >= 0 ? a : act;
      act = a;
      const center = a >= 0 ? a : REST_IDX;
      orderLeaves(center);
      applyHighlight(center);
      leaves.forEach((lf, i) => {
        const delay = Math.abs(i - from) * STAGGER_MS;
        const th = a < 0 ? REST_TH[i] : i === a ? 90 : i < a ? 166 - i * 13 : 14 + (N - 1 - i) * 13;
        const lift = a < 0 ? (i === REST_IDX ? 1.5 : 0) : i === a ? LIFT : 0;
        HL.tset(lf.th, th, now, delay);
        HL.tset(lf.lift, lift, now, delay);
      });
      setReadout(a < 0 ? "rest" : `folio 0${a + 1}`);
      loop.wake();
    };

    setActiveRef.current = setActive;

    const onManualInput = () => {
      if (tourTimerRef.current !== null) {
        window.clearInterval(tourTimerRef.current);
        tourTimerRef.current = null;
        setPlaying(false);
      }
    };
    stage.addEventListener("pointerdown", onManualInput, { passive: true });
    stage.addEventListener("pointermove", onManualInput, { passive: true });
    bag.add(() => {
      stage.removeEventListener("pointerdown", onManualInput);
      stage.removeEventListener("pointermove", onManualInput);
    });

    bag.add(HL.pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
    bag.add(() => svg.replaceChildren());

    return () => {
      if (tourTimerRef.current !== null) {
        window.clearInterval(tourTimerRef.current);
        tourTimerRef.current = null;
      }
      setActiveRef.current = null;
      bag.dispose();
    };
  }, []);

  const togglePlay = () => {
    const activate = setActiveRef.current;
    if (!activate) return;
    if (playing) {
      stopTour(true);
      return;
    }
    let step = 0;
    setPlaying(true);
    activate(TOUR_SEQUENCE[step]);
    tourTimerRef.current = window.setInterval(() => {
      step = (step + 1) % TOUR_SEQUENCE.length;
      activate(TOUR_SEQUENCE[step]);
    }, TOUR_STEP_MS);
  };

  return (
    <div className="relative w-full border border-hairline-strong/80 bg-paper-soft/95 rounded-sm overflow-hidden">
      <div className="flex items-center justify-between px-3.5 pt-2.5">
        <span className="meta-label text-muted">FOLIO · 01–06</span>
        <div className="flex items-center gap-3">
          <span className="meta-label text-ink">{readout}</span>
          <button
            type="button"
            onClick={togglePlay}
            aria-pressed={playing}
            className="meta-label text-muted hover:text-terracotta transition-colors cursor-pointer py-1"
          >
            {playing ? "STOP" : "PLAY"}
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        data-hairline="folio"
        role="img"
        aria-label="Interactive isometric folio of six matted plates: hover or tap a leaf to lift it upright."
        className="w-full aspect-[5/4] cursor-pointer"
      />
    </div>
  );
}
