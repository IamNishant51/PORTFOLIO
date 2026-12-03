export interface HairlineCamera {
  az: number;
  k: number;
  S: number;
}

export type Point2 = [number, number];
export type Point3 = [number, number, number];
export type RingSample = { u: number; v: number; nu: number; nv: number };
export type Projector = (x: number, y: number, z: number) => Point2;

export interface HairlineTween {
  a: number;
  b: number;
  t0: number;
  d: number;
}

export interface HairlineSolid {
  g: SVGGElement;
  sil: SVGPathElement;
  cr: SVGPathElement;
}

export interface HairlineDisposer {
  add: (fn: () => void) => void;
  dispose: () => void;
}

export const HL: {
  Cam: (azDeg: number, k: number, S: number) => HairlineCamera;
  facing: (C: HairlineCamera) => (sample: RingSample) => boolean;
  fillet: (points: Point2[], radii: number[], n?: number) => Point2[];
  fit: (C: HairlineCamera, points: Point3[], cx: number, cy: number) => void;
  hull: (points: Point2[]) => Point2[];
  open: (points: Point2[]) => string;
  poly: (points: Point2[]) => string;
  proj: (C: HairlineCamera) => Projector;
  rad: (deg: number) => number;
  ringAt: (P: Projector, ring: RingSample[], z: number) => Point2[];
  rings: (x0: number, y0: number, x1: number, y1: number, r: number, b: number) => [RingSample[], RingSample[]];
  rrect: (u0: number, v0: number, u1: number, v1: number, r: number, n?: number) => RingSample[];
  tdone: (tw: HairlineTween, now: number) => boolean;
  tset: (tw: HairlineTween, to: number, now: number, delay: number) => void;
  tval: (tw: HairlineTween, now: number) => number;
  tween: (v: number, dur?: number) => HairlineTween;
  disposer: () => HairlineDisposer;
  inject: (root: Document) => void;
  mk: <K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number>,
    parent?: Element
  ) => SVGElementTagNameMap[K];
  place: (el: Element, point: Point2) => void;
  pointer: (
    stage: HTMLElement,
    handlers: { move?: (p: Point2) => void; down?: (p: Point2) => void; leave?: () => void }
  ) => () => void;
  prism: (
    P: Projector,
    front: (sample: RingSample) => boolean,
    ring: RingSample[],
    inner: RingSample[],
    z0: number,
    z1: number
  ) => { sil: string; crease: string };
  put: (s: HairlineSolid, paths: { sil: string; crease: string }) => void;
  reflect: (
    svg: SVGSVGElement,
    parent: Element,
    P: Projector,
    front: (sample: RingSample) => boolean,
    ring: RingSample[],
    z0: number,
    depth: number
  ) => void;
  register: (
    stage: HTMLElement,
    tick: (dt: number, now: number) => boolean
  ) => { wake: () => void; unregister: () => void };
  setReducedMotion: (on: boolean) => void;
  solid: (parent: Element) => HairlineSolid;
  tour: (
    stage: HTMLElement,
    stops: Array<Point2 | null>,
    onStop?: (i: number) => void
  ) => { stop: () => void };
};
