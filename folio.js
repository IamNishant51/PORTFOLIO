/**
 * Folio: six matted plate leaves hinged on a tilted reading lectern over a
 * stepped classical plinth. At rest the folio stands open at plate 04. The
 * pointer turns to the leaf under it, lifting it upright while neighbours
 * fold away in staggered turns. The slider sets the turn stagger in ms.
 */
const {
  Cam, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rings, rrect,
  tdone, tset, tval, tween, disposer, mk, place, pointer, prism, put, reflect, register, solid,
} = HL;

const N = 6, W = 42, H = 48, TK = 1.6, TILT = 12, YF = 61, ZB = 8.4, LIFT = 3.5;
const REST_TH = [164, 149, 132, 86, 40, 18], REST_IDX = 3;
const CT = Math.cos(rad(TILT)), ST = Math.sin(rad(TILT));
const bedZ = (y) => 6.4 + (66 - y) * Math.tan(rad(TILT));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 1.68);
  fit(C, [
    [-66, -6, -6], [66, 76, -6], [66, -6, -6], [-66, 76, -6],
    [0, YF - H * CT, ZB + H * ST + W + LIFT],
  ], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // Two-tier stepped classical plinth + soft ground reflection
  const [p1r, p1i] = rings(-66, -6, 66, 76, 7, 2.0);
  const [p2r, p2i] = rings(-58, 0, 58, 70, 5.5, 1.6);
  reflect(svg, g, P, front, p1r, -6, 12);
  put(solid(g), prism(P, front, p1r, p1i, -6, 0));
  put(solid(g), prism(P, front, p2r, p2i, 0, 4));

  // Tilted lectern bed + central spine cradle
  const bOut = rrect(-52, 6, 52, 66, 4.5, 5), bIn = rrect(-50.2, 7.8, 50.2, 64.2, 3, 5);
  const bed = solid(g);
  bed.sil.setAttribute("d", poly(hull(ringAt(P, bOut, 4).concat(bOut.map((q) => P(q.u, q.v, bedZ(q.v)))))));
  bed.cr.remove();
  mk("path", { d: poly(bIn.map((q) => P(q.u, q.v, bedZ(q.v)))), class: "nf lo" }, bed.g);
  const spR = rrect(-3, 9, 3, 63, 2, 4), sp = solid(g);
  sp.sil.setAttribute("d", poly(hull(spR.map((q) => P(q.u, q.v, bedZ(q.v))).concat(spR.map((q) => P(q.u, q.v, bedZ(q.v) + 2.4))))));
  sp.cr.setAttribute("d", open(spR.map((q) => P(q.u, q.v, bedZ(q.v) + 2.4))));

  // Six matted folio leaves hinged along the spine
  const leafShape = fillet([[0, 0], [W, 0], [W, H], [0, H]], [1.2, 3.2, 3.2, 1.2]);
  const marginShape = fillet([[2.5, 3], [W - 2.5, 3], [W - 2.5, H - 3], [2.5, H - 3]], [0.8, 2.0, 2.0, 0.8]);
  const plateShape = fillet([[6.5, 7], [W - 11.5, 7], [W - 11.5, H - 7], [6.5, H - 7]], [1.2, 1.4, 1.4, 1.2]);
  const leavesGrp = mk("g", {}, g), leaves = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, leavesGrp);
    const sil = mk("path", { class: "sil" }, grp);
    const margin = mk("path", { class: "nf lo" }, grp);
    const plate = mk("path", { class: "nf" }, grp);
    const dots = [];
    for (let k = 0; k < 6; k++) dots.push(mk("circle", { r: 1.0, class: "dot " + (k === i ? "m" : "off") }, grp));
    leaves.push({
      i, sx: (i - 2.5) * 1.15, grp, sil, margin, plate, dots,
      th: tween(REST_TH[i]), lift: tween(i === REST_IDX ? 1.5 : 0), drawn: NaN,
    });
  }

  // Front page-stop lip painted after leaves so the bottom edge sits inside it
  const [lipR, lipI] = rings(-50, 61.5, 50, 65.5, 2, 0.8);
  put(solid(g), prism(P, front, lipR, lipI, bedZ(65.5), bedZ(61.5) + 3.6));

  const pt = (sx, u, v, cth, sth, lift) => P(sx + u * cth, YF - v * CT, ZB + v * ST + u * sth + lift);

  function drawLeaf(lf, deg, lift) {
    const k = Math.round(deg * 100) + Math.round(lift * 100) * 1e5;
    if (k === lf.drawn) return;
    lf.drawn = k;
    const r = rad(deg), cth = Math.cos(r), sth = Math.sin(r);
    const nx = -sth * CT, ny = cth * ST, nz = cth * CT;
    const s = (nx + ny + 0.5 * nz >= 0 ? 1 : -1) * (TK * 0.5);
    const pf = (u, v) => P(lf.sx + u * cth + s * nx, YF - v * CT + s * ny, ZB + v * ST + u * sth + lift + s * nz);
    const pb = (u, v) => P(lf.sx + u * cth - s * nx, YF - v * CT - s * ny, ZB + v * ST + u * sth + lift - s * nz);
    lf.sil.setAttribute("d", poly(hull(leafShape.map((q) => pf(q[0], q[1])).concat(leafShape.map((q) => pb(q[0], q[1]))))));
    lf.margin.setAttribute("d", poly(marginShape.map((q) => pf(q[0], q[1]))));
    lf.plate.setAttribute("d", poly(plateShape.map((q) => pf(q[0], q[1]))));
    lf.dots.forEach((el, d) => place(el, pf(W - 7.2 + (d % 2) * 3.1, H - 7 - Math.floor(d / 2) * 3.1)));
  }

  let ordered = -1;
  function orderLeaves(center) {
    if (center === ordered) return;
    ordered = center;
    for (let i = 0; i < center; i++) leavesGrp.appendChild(leaves[i].grp);
    for (let i = N - 1; i > center; i--) leavesGrp.appendChild(leaves[i].grp);
    leavesGrp.appendChild(leaves[center].grp);
  }

  function applyHighlight(hiIdx) {
    leaves.forEach((lf, i) => {
      const on = i === hiIdx;
      lf.sil.classList.toggle("hi", on);
      lf.plate.classList.toggle("hi", on);
      lf.dots[i].classList.toggle("m", !on);
    });
  }

  // Static hit points at resting leaf centers so moving pages never flicker
  const restPts = leaves.map((lf, i) => {
    const r = rad(REST_TH[i]);
    return pt(lf.sx, W * 0.65, H * 0.52, Math.cos(r), Math.sin(r), i === REST_IDX ? 1.5 : 0);
  });
  const xs = restPts.map((p) => p[0]), ys = restPts.map((p) => p[1]);
  const xMin = Math.min(...xs) - 34, xMax = Math.max(...xs) + 34;
  const yMin = Math.min(...ys) - 46, yMax = Math.max(...ys) + 42;

  function hit([x, y]) {
    if (x < xMin || x > xMax || y < yMin || y > yMax) return -1;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(x - restPts[i][0]) + Math.abs(y - restPts[i][1]) * 0.35;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  orderLeaves(REST_IDX);
  applyHighlight(REST_IDX);

  const B = register(stage, (_dt, now) => {
    let moving = false;
    leaves.forEach((lf) => {
      drawLeaf(lf, tval(lf.th, now), tval(lf.lift, now));
      if (!tdone(lf.th, now) || !tdone(lf.lift, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    const center = a >= 0 ? a : REST_IDX;
    orderLeaves(center);
    applyHighlight(center);
    leaves.forEach((lf, i) => {
      const delay = Math.abs(i - from) * stag;
      const th = a < 0 ? REST_TH[i] : i === a ? 90 : i < a ? 166 - i * 13 : 14 + (N - 1 - i) * 13;
      const lift = a < 0 ? (i === REST_IDX ? 1.5 : 0) : i === a ? LIFT : 0;
      tset(lf.th, th, now, delay);
      tset(lf.lift, lift, now, delay);
    });
    read.textContent = a < 0 ? "rest" : `folio 0${a + 1}`;
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "folio",
  means: "Six matted folio plates on a lectern: hover a leaf to lift it upright as neighbours fold away.",
  rules: [1, 2, 4, 5, 6, 8, 9],
  range: [25, 50, 85],
  tour: [[154, 146], [202, 114], [244, 174], null],
  mount,
});
