"use client";
/* GUESS THE MAP, THE RESULT: THE EXPEDITION MAP (4 Dec, the owner's pick: option 4, "make sure it's looking like an old
   map... fix some of the design parts to make it really realistic").
   An explorer's chart laid on a dark table: aged parchment with stains, fibres and fold creases, its edges burnt and
   torn; a neat-line border in black and white bars; coastlines in ink with the old engravers' water-lines round them,
   hill country hatched in, little forests, rivers, a church or two; rhumb lines fanning out from the compass rose; a sea
   serpent ("Hic sunt dracones") and a galleon riding the waves; the place names in old italic script.
   Each team's mascot starts at its own camp at the foot of the map (its tent beside it, its name on an ink banner).
   Then they set off, all at once: for every map the team got right the mascot hops on to the next stop, a dotted trail
   inking itself behind it and a pin in its colour going in at each stop, its count on a tag over its head. No maps: it
   stays at camp. Then the compass needle spins round and points at the winner; the winner's last stop is circled in red
   ink, gold light on it; each team's place goes on a wax seal; then each team's points fly up into its total in the
   game's own header. Nothing in front of a mascot is in its team's colour (its tent and its pins beside it, its trail
   under it). It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with
   no TV, the phone's own). The TV keeps the bottom strip clear for the game's walk-on celebration. With a TV: on the TV
   while the result is up. With no TV: on every phone, then the phone's result. Every setup, 2 to 8 teams (a phone
   upright with 3 or more: two rows; with 5 or more, each team's letter for its name, as the phone's header shows them);
   held sideways, the TV's picture. Never skipped. Motion off: the last picture, still. Only transform and opacity move
   (and the red ink of the circle drawing itself). */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/expedition.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { SktWay } from "./StakesTable";
import { place } from "./many/PartsMany";
import { useUnderHeader } from "./NoTv";
import { useRevealHold } from "./WatchTv";
import { useShowOn } from "@/lib/showHold";
import { useKeptH, useSceneShow, useTvSceneHeld, type SceneShow } from "@/lib/sceneHold";
import { setDishHold } from "@/lib/dishBar";
import { hush, playSound, Snd } from "@/lib/sound";
import { mxPlan, mxSecs, type MapNightData } from "@/lib/mapNight";
export { mapOfMany, mapOfTwo, type MapNightData } from "@/lib/mapNight";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const EX_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)
const INK = "#3a2412";

type Z = { m: number; tag: number; lab: number; pin: number; dot: number; seal: number };
type Lane = { x0: number; home: number; lw: number; P: [number, number][] };

function geo(W: number, H: number, d: MapNightData, up: boolean) {
  const k = d.teams.length, two = k === 2, P = mxPlan(d);
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08);
  const Z: Z = up ? (two ? { m: 82, tag: 18, lab: 11, pin: 18, dot: 3.2, seal: 30 } : k <= 4 ? { m: 50, tag: 13, lab: 9.5, pin: 13, dot: 2.3, seal: 22 } : { m: 36, tag: 10, lab: 8, pin: 10, dot: 1.8, seal: 17 })
    : two ? { m: 118 * f, tag: 26 * f, lab: 16 * f, pin: 26 * f, dot: 4.5 * f, seal: 44 * f } : k <= 4 ? { m: 88 * f, tag: 20 * f, lab: 13 * f, pin: 20 * f, dot: 3.4 * f, seal: 34 * f }
    : { m: 62 * f, tag: 16 * f, lab: 11 * f, pin: 16 * f, dot: 2.6 * f, seal: 28 * f };
  const mH = (Z.m * 128) / 112, rows = up && !two ? 2 : 1, perRow = Math.ceil(k / rows), floor = up ? H - 6 : H - WALK_ROOM;
  const lanes: Lane[] = d.teams.map((_, t) => {
    const r = rows === 2 && t >= perRow ? 1 : 0, n = rows === 2 ? (r ? k - perRow : perRow) : k, j = r ? t - perRow : t, lw = two ? W / 2 : W / n;
    const x0 = two ? W * (t ? 0.76 : 0.24) : lw * (j + 0.5), amp = two ? W * (up ? 0.08 : 0.07) : lw * 0.2;
    const top0 = rows === 2 ? (r * floor) / 2 : 0, bot0 = rows === 2 ? ((r + 1) * floor) / 2 : floor;
    const home = bot0 - Z.lab * (up ? 2.4 : 2.6) - (up ? 4 : 10), topY = top0 + mH + Z.tag * 1.7 + (up ? (r ? 6 : 14) : 24 * f);
    const lo = Z.m * 0.75, hi = W - Z.m * 0.75, pts: [number, number][] = [[x0, home]];
    for (let i = 1; i <= d.got[t]; i++) pts.push([clamp(x0 + (i % 2 ? amp : -amp) * (i === d.got[t] && two ? 0.6 : 1), lo, hi), home - ((home - topY) * i) / P.scale]);
    return { x0, home, lw, P: pts };
  });
  const cs = two ? (up ? 74 : 150 * f) : up ? 116 : 200 * f;
  const comp = { x: W / 2, y: two ? H * (up ? 0.3 : 0.3) : floor * (up ? 0.5 : 0.46), s: cs };
  return { k, two, f, Z, mH, rows, lanes, comp, floor, letters: up && k > 4 };
}

/* ---------- the chart itself: one still picture (only the ship, the serpent and the compass move, each on its own) ---------- */
/* a smooth closed coastline through jittered points round a centre (Catmull-Rom into Béziers) */
function coast(cx: number, cy: number, R: number, s: number, sx = 1.25, n = 18) {
  const p: [number, number][] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = R * (0.74 + rnd(s + i) * 0.34 + Math.sin(i * 2.7 + s) * 0.07);
    p.push([cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * 0.82]); }
  let d = `M${N(p[0][0])} ${N(p[0][1])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += ` C${N(p1[0] + (p2[0] - p0[0]) / 6)} ${N(p1[1] + (p2[1] - p0[1]) / 6)} ${N(p2[0] - (p3[0] - p1[0]) / 6)} ${N(p2[1] - (p3[1] - p1[1]) / 6)} ${N(p2[0])} ${N(p2[1])}`; }
  return d + "Z";
}
/* a hill drawn the old way: a molehill in ink, hatched on its shaded side */
function hill(x: number, y: number, s: number, k: number) {
  return (<g key={k}>
    <path d={`M${N(x - s)} ${N(y)} Q${N(x - s * 0.45)} ${N(y - s * 1.25)} ${N(x)} ${N(y - s * 1.1)} Q${N(x + s * 0.5)} ${N(y - s * 1.2)} ${N(x + s)} ${N(y)}`} fill="#e2cc96" stroke={INK} strokeWidth={N(Math.max(0.7, s * 0.09))} strokeLinecap="round" />
    {[0.18, 0.38, 0.58, 0.78].map((q) => <path key={q} d={`M${N(x + s * q * 0.9)} ${N(y - s * (1.05 - q * 0.95))} l${N(s * 0.12)} ${N(s * (0.9 - q * 0.6))}`} stroke={INK} strokeWidth={N(Math.max(0.45, s * 0.05))} opacity=".7" />)}
  </g>);
}
const tree = (x: number, y: number, s: number, k: number) => (<g key={k}>
  <path d={`M${N(x)} ${N(y)} v${N(-s * 0.7)}`} stroke={INK} strokeWidth={N(Math.max(0.5, s * 0.12))} />
  <circle cx={N(x)} cy={N(y - s * 1.05)} r={N(s * 0.5)} fill="#9a9a5a" stroke={INK} strokeWidth={N(Math.max(0.45, s * 0.08))} />
  <path d={`M${N(x + s * 0.1)} ${N(y - s * 1.3)} a${N(s * 0.3)} ${N(s * 0.3)} 0 0 1 ${N(s * 0.28)} ${N(s * 0.32)}`} stroke={INK} strokeWidth={N(Math.max(0.35, s * 0.05))} fill="none" opacity=".6" />
</g>);
const church = (x: number, y: number, s: number, k: number) => (<g key={k} stroke={INK} strokeWidth={N(Math.max(0.5, s * 0.08))} fill="#efdfb4">
  <rect x={N(x - s * 0.5)} y={N(y - s * 0.6)} width={N(s)} height={N(s * 0.6)} /><path d={`M${N(x - s * 0.62)} ${N(y - s * 0.6)} L${N(x)} ${N(y - s * 1.1)} L${N(x + s * 0.62)} ${N(y - s * 0.6)}Z`} fill="#b8432e" />
  <path d={`M${N(x)} ${N(y - s * 1.1)} v${N(-s * 0.45)} M${N(x - s * 0.16)} ${N(y - s * 1.38)} h${N(s * 0.32)}`} fill="none" />
</g>);

function Chart({ W, BH, top, g, id }: { W: number; BH: number; top: number; g: ReturnType<typeof geo>; id: string }) {
  const up = W < 500, u = up ? 0.5 : g.f, m = Math.min(W, BH), two = g.two;
  /* the land: a continent off each side, islands between (placed clear of the compass) */
  const lands: [number, number, number, number, number][] = up
    ? [[-0.06, 0.2, 0.32, 3, 1.1], [1.06, 0.62, 0.3, 17, 1.1], [0.62, 0.08, 0.12, 31, 1.3], [0.22, 0.6, 0.1, 47, 1.25], [0.74, 0.9, 0.09, 61, 1.3]]
    : [[-0.04, 0.24, 0.34, 3, 1.2], [1.04, 0.72, 0.32, 17, 1.2], [0.64, 0.1, 0.13, 31, 1.4], [0.34, 0.78, 0.12, 47, 1.35], [0.86, 0.2, 0.08, 61, 1.3]];
  const shapes = lands.map(([x, y, r, s, sx]) => ({ cx: x * W, cy: top + y * (BH - top), R: r * m, s, d: coast(x * W, top + y * (BH - top), r * m, s, sx) }));
  /* the hills, the forests, the rivers and the churches on each piece of land */
  const marks: ReactNode[] = [];
  shapes.forEach((L, li) => {
    const big = L.R > m * 0.2, nh = big ? (up ? 6 : 9) : up ? 2 : 3, hs = (up ? 6 : 12) * u * (big ? 1.15 : 0.9);
    const hl: [number, number, number][] = [];
    for (let i = 0; i < nh; i++) { const a = rnd(L.s + i * 5) * Math.PI * 2, rr = rnd(L.s + i * 5 + 1) * L.R * 0.5;
      hl.push([L.cx + Math.cos(a) * rr * 1.1, L.cy + Math.sin(a) * rr * 0.55, hs * (0.75 + rnd(L.s + i) * 0.6)]); }
    hl.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => marks.push(hill(x, y, s, li * 100 + i)));
    const nt = big ? (up ? 7 : 12) : up ? 3 : 5, ts = (up ? 3.4 : 6.5) * u;
    const tx = L.cx + (rnd(L.s + 77) - 0.5) * L.R * 0.6, ty = L.cy + L.R * 0.28;
    for (let i = 0; i < nt; i++) marks.push(tree(tx + (rnd(L.s + i * 3 + 90) - 0.5) * L.R * 0.55, ty + (rnd(L.s + i * 3 + 91) - 0.5) * L.R * 0.18, ts * (0.8 + rnd(L.s + i) * 0.4), li * 100 + 50 + i));
    if (big) { const [hx, hy] = hl[0], ex = L.cx + (L.cx < W / 2 ? 1 : -1) * L.R * 1.05, ey = L.cy + L.R * 0.35;
      marks.push(<path key={"r" + li} d={`M${N(hx)} ${N(hy)} Q${N((hx + ex) / 2 + L.R * 0.15)} ${N((hy + ey) / 2 - L.R * 0.1)} ${N((hx + ex) / 2)} ${N((hy + ey) / 2)} T${N(ex)} ${N(ey)}`} stroke="#4d6476" strokeWidth={N(1.3 * u + 0.4)} fill="none" opacity=".75" />);
      marks.push(church(L.cx + (rnd(L.s + 9) - 0.5) * L.R * 0.5, L.cy - L.R * 0.05, (up ? 6 : 11) * u, li * 100 + 99)); }
  });
  /* the rhumb lines, from the compass rose and from a second wind-rose */
  const rh = (cx: number, cy: number, n: number, key: string) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, L = Math.hypot(W, BH);
    return <path key={key + i} d={`M${N(cx)} ${N(cy)} L${N(cx + Math.cos(a) * L)} ${N(cy + Math.sin(a) * L)}`} stroke={i % 2 ? "#8a2a1e" : INK} strokeWidth={i % 4 ? 0.5 : 0.9} opacity={i % 2 ? 0.14 : 0.2} />; });
  const cx = g.comp.x, cy = top + g.comp.y;
  /* the burnt, torn edge: a jagged line round the sheet, the table beyond it, char along it */
  const pts: [number, number][] = [], step = up ? 9 : 14, ed = up ? 5 : 9 * u, bite = (i: number) => (rnd(i * 7 + 3) > 0.965 ? ed * 2.2 : 0);
  let i = 0;
  for (let x = 0; x < W; x += step, i++) pts.push([x, 1 + rnd(i) * ed + bite(i)]);
  for (let y = 0; y < BH; y += step, i++) pts.push([W - 1 - rnd(i) * ed - bite(i), y]);
  for (let x = W; x > 0; x -= step, i++) pts.push([x, BH - 1 - rnd(i) * ed - bite(i)]);
  for (let y = BH; y > 0; y -= step, i++) pts.push([1 + rnd(i) * ed + bite(i), y]);
  const edge = "M" + pts.map(([x, y]) => `${N(x)} ${N(y)}`).join(" L") + "Z";
  /* the neat-line border: two ink lines, black and white bars between them */
  const b0 = up ? 9 : 16 * u, bw = up ? 4 : 7 * u, seg = up ? 16 : 34 * u, bars: ReactNode[] = [];
  for (let x = b0, n = 0; x < W - b0; x += seg, n++) if (n % 2) { const w = Math.min(seg, W - b0 - x); bars.push(<rect key={"t" + n} x={N(x)} y={N(b0)} width={N(w)} height={N(bw)} />, <rect key={"b" + n} x={N(x)} y={N(BH - b0 - bw)} width={N(w)} height={N(bw)} />); }
  for (let y = b0, n = 0; y < BH - b0; y += seg, n++) if (n % 2) { const h = Math.min(seg, BH - b0 - y); bars.push(<rect key={"l" + n} x={N(b0)} y={N(y)} width={N(bw)} height={N(h)} />, <rect key={"r" + n} x={N(W - b0 - bw)} y={N(y)} width={N(bw)} height={N(h)} />); }
  /* the waves, drawn in the sea as little ink strokes */
  const waves: ReactNode[] = [];
  for (let n = 0; n < (up ? 22 : 44); n++) { const x = rnd(n + 300) * W, y = top + rnd(n + 301) * (BH - top), w = (up ? 7 : 12) * u + 2;
    waves.push(<path key={n} d={`M${N(x)} ${N(y)} q${N(w / 2)} ${N(-w / 3)} ${N(w)} 0 t${N(w)} 0`} />); }
  const lab = (x: number, y: number, s: number, txt: string, k: string, sp = 0.18, rot = 0) => (
    <text key={k} x={N(x)} y={N(y)} fontSize={N(s)} textAnchor="middle" fontFamily="'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif" fontStyle="italic" fill={INK} opacity=".62" letterSpacing={N(s * sp)} transform={rot ? `rotate(${rot} ${N(x)} ${N(y)})` : undefined}>{txt}</text>);
  const fs = up ? 9 : 17 * u;
  return (
    <svg className="ex-chart" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <radialGradient id={id + "pa"} cx="50%" cy="45%" r="70%"><stop offset="0" stopColor="#f1e2b8" /><stop offset=".6" stopColor="#e6d0a0" /><stop offset="1" stopColor="#c9a568" /></radialGradient>
        <filter id={id + "fb"} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .2 0" /></filter>
        <filter id={id + "st"} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={up ? ".012" : ".006"} numOctaves="3" seed="11" /><feColorMatrix values="0 0 0 0 .48  0 0 0 0 .3  0 0 0 0 .1  0 0 0 1.6 -.72" /></filter>
        <radialGradient id={id + "bu"} cx="50%" cy="50%" r="72%"><stop offset=".62" stopColor="#8a5a24" stopOpacity="0" /><stop offset=".9" stopColor="#7a4a18" stopOpacity=".35" /><stop offset="1" stopColor="#3a1c06" stopOpacity=".75" /></radialGradient>
        <linearGradient id={id + "ld"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c6b578" /><stop offset="1" stopColor="#ab9a5c" /></linearGradient>
        <clipPath id={id + "cl"}><path d={edge} /></clipPath>
      </defs>
      <rect width={N(W)} height={N(BH)} fill="#24160c" />
      <g clipPath={`url(#${id}cl)`}>
        {/* the sheet: its colour, its fibres, its stains */}
        <rect width={N(W)} height={N(BH)} fill={`url(#${id}pa)`} />
        <rect width={N(W)} height={N(BH)} filter={`url(#${id}fb)`} />
        <rect width={N(W)} height={N(BH)} filter={`url(#${id}st)`} opacity=".55" />
        {/* the rhumb lines */}
        <g>{rh(cx, cy, 32, "a")}{rh(W * (cx > W * 0.6 ? 0.18 : 0.84), top + (BH - top) * 0.82, 16, "b")}</g>
        {/* the sea: its waves */}
        <g stroke={INK} strokeWidth={N(0.9 * u + 0.3)} fill="none" opacity=".4">{waves}</g>
        {/* the land: the engravers' water-lines round each coast, the wash, the coast in ink */}
        {shapes.map((L, n) => (<g key={n}>
          {[1.22, 1.15, 1.09, 1.04].map((sc, q) => <path key={q} d={L.d} transform={`translate(${N(L.cx)} ${N(L.cy)}) scale(${sc}) translate(${N(-L.cx)} ${N(-L.cy)})`} fill="none" stroke={INK} strokeWidth={up ? 0.5 : 0.8} vectorEffect="non-scaling-stroke" opacity={N(0.12 + q * 0.09)} />)}
          <path d={L.d} fill={`url(#${id}ld)`} opacity=".55" />
          <path d={L.d} transform={`translate(${N(L.cx)} ${N(L.cy)}) scale(.9) translate(${N(-L.cx)} ${N(-L.cy)})`} fill="#e9d6a4" opacity=".35" />
          <path d={L.d} fill="none" stroke={INK} strokeWidth={up ? 1.1 : 1.8 * u + 0.3} strokeLinejoin="round" />
        </g>))}
        {marks}
        {/* the names, in the old script */}
        {lab(W * 0.1, top + (BH - top) * (up ? 0.12 : 0.1), fs * 1.05, "Terra Incognita", "t1", 0.12, -8)}
        {lab(W * (up ? 0.86 : 0.9), top + (BH - top) * (up ? 0.56 : 0.62), fs, "Nova Terra", "t2", 0.12, 6)}
        {!(up && !two) && lab(W * 0.5, top + (BH - top) * (two ? (up ? 0.47 : 0.9) : 0.1), fs * 1.35, "Mare Ignotum", "t3", 0.42)}
        {!up && lab(W * 0.64, top + (BH - top) * 0.2, fs * 0.8, "Insula Aurea", "t4", 0.1)}
        {/* a coffee ring, a fold or two */}
        <g fill="none" stroke="#7a4a1a" opacity=".16"><circle cx={N(W * 0.9)} cy={N(top + (BH - top) * 0.32)} r={N((up ? 26 : 58) * u + 6)} strokeWidth={up ? 2.4 : 5} /><circle cx={N(W * 0.9 + 3)} cy={N(top + (BH - top) * 0.32 + 2)} r={N((up ? 22 : 50) * u + 5)} strokeWidth="1" /></g>
        <path d={`M${N(W / 2)} 0 V${N(BH)}`} stroke="#fff8e0" strokeWidth={up ? 1.4 : 2.4} opacity=".35" /><path d={`M${N(W / 2 + 1.5)} 0 V${N(BH)}`} stroke="#6b4a2a" strokeWidth="1" opacity=".16" />
        <path d={`M0 ${N(top + (BH - top) / 2)} H${N(W)}`} stroke="#fff8e0" strokeWidth={up ? 1.2 : 2} opacity=".28" /><path d={`M0 ${N(top + (BH - top) / 2 + 1.5)} H${N(W)}`} stroke="#6b4a2a" strokeWidth="1" opacity=".12" />
        {/* the neat-line border */}
        <g fill={INK} opacity=".78">{bars}</g>
        <rect x={N(b0)} y={N(b0)} width={N(W - 2 * b0)} height={N(BH - 2 * b0)} fill="none" stroke={INK} strokeWidth={up ? 0.9 : 1.4} opacity=".8" />
        <rect x={N(b0 + bw)} y={N(b0 + bw)} width={N(W - 2 * b0 - 2 * bw)} height={N(BH - 2 * b0 - 2 * bw)} fill="none" stroke={INK} strokeWidth={up ? 0.6 : 0.9} opacity=".7" />
        {/* the burn: browned towards the edges, charred along them */}
        <rect width={N(W)} height={N(BH)} fill={`url(#${id}bu)`} />
        <path d={edge} fill="none" stroke="#7a4214" strokeWidth={up ? 14 : 26 * u} opacity=".28" />
        <path d={edge} fill="none" stroke="#3a1c06" strokeWidth={up ? 6 : 11 * u} opacity=".6" />
        <path d={edge} fill="none" stroke="#1a0c02" strokeWidth={up ? 2 : 3.5 * u} opacity=".9" />
      </g>
    </svg>);
}

/* the sea serpent, its coils out of the water */
const Serpent = ({ w }: { w: number }) => (
  <svg width={N(w)} height={N(w * 0.45)} viewBox="-82 -38 164 74" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <defs><linearGradient id="exSrp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6f8a58" /><stop offset=".7" stopColor="#a3ad72" /><stop offset="1" stopColor="#d6c98e" /></linearGradient></defs>
    <g fill="url(#exSrp)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
      <path d="M-80 6 C-78 -6 -70 -10 -66 -4 C-70 -4 -72 0 -72 6 Z" />
      <path d="M-62 6 C-60 -24 -32 -24 -30 6 L-38 6 C-40 -12 -52 -12 -54 6 Z" />
      <path d="M-24 6 C-22 -26 8 -26 10 6 L2 6 C0 -13 -14 -13 -16 6 Z" />
      <path d="M16 6 C18 -18 30 -32 50 -31 C62 -30 72 -25 78 -18 L72 -13 C66 -17 60 -18 56 -16 C46 -13 34 -2 31 6 Z" />
      <path d="M72 -13 L77 -7 C68 -6 60 -9 56 -12 Z" fill="#c9806a" />
    </g>
    {/* its crest, its scales, its eye, its tongue */}
    <g stroke={INK} strokeWidth="1" fill="#8a2a1e">{[[-52, -19], [-44, -21], [-36, -18], [-14, -20], [-6, -22], [2, -19], [24, -22], [32, -28], [40, -31]].map(([x, y], i) => <path key={i} d={`M${x - 3} ${y + 2} L${x} ${y - 5} L${x + 3} ${y + 2}`} />)}</g>
    <g stroke={INK} strokeWidth=".6" fill="none" opacity=".7">{[-58, -50, -42, -20, -12, -4, 22, 28, 36].map((x) => <path key={x} d={`M${x} ${x > 20 ? -8 : -6} q3 2 6 0`} />)}</g>
    <circle cx="60" cy="-24" r="2.4" fill="#f2e3b6" stroke={INK} strokeWidth="1" /><circle cx="60.6" cy="-24" r="1.1" fill={INK} />
    <path d="M77 -10 l7 -1 l-3 -2 M84 -11 l-3 2" stroke="#8a2a1e" strokeWidth="1" fill="none" />
    {/* the water where it breaks the surface */}
    <g stroke={INK} strokeWidth="1" fill="none" opacity=".65">{[-74, -58, -36, -20, 4, 14, 34].map((x) => <path key={x} d={`M${x - 6} 8 q3 -3 6 0 t6 0`} />)}<path d="M-80 14 q8 -3 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" opacity=".5" /></g>
  </svg>);

/* the galleon: three masts, its sails full, its flags out, the sea round it */
const Galleon = ({ w }: { w: number }) => {
  const sail = (x: number, y: number, sw: number, h: number, k: string) => (<g key={k}>
    <path d={`M${x - sw} ${y} C${x - sw * 0.6} ${y + h * 0.45} ${x + sw * 0.6} ${y + h * 0.45} ${x + sw} ${y} L${x + sw * 0.92} ${y + h} C${x + sw * 0.5} ${y + h * 1.22} ${x - sw * 0.5} ${y + h * 1.22} ${x - sw * 0.92} ${y + h} Z`} fill="#f3e6c2" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
    {[0.35, 0.6, 0.85].map((q) => <path key={q} d={`M${N(x + sw * q * 0.9)} ${N(y + h * 0.15)} q${N(sw * 0.05)} ${N(h * 0.4)} 0 ${N(h * 0.85)}`} stroke={INK} strokeWidth=".55" fill="none" opacity=".55" />)}
  </g>);
  return (
    <svg width={N(w)} height={N(w * 0.92)} viewBox="-62 -92 124 114" style={{ display: "block", overflow: "visible" }} aria-hidden>
      {/* the rigging, the masts, the bowsprit */}
      <g stroke={INK} strokeWidth=".6" opacity=".7" fill="none"><path d="M-44 -18 L-20 -78 L6 -86 L28 -70 L58 -32" /><path d="M-20 -78 L-38 -14 M6 -86 L-6 -12 M28 -70 L40 -12" /></g>
      <g stroke={INK} strokeWidth="2" strokeLinecap="round"><path d="M-20 -8 V-80 M6 -8 V-88 M28 -8 V-72" /><path d="M42 -12 L60 -30" strokeWidth="1.6" /></g>
      {sail(-20, -74, 14, 24, "a")}{sail(-20, -46, 17, 28, "b")}{sail(6, -82, 15, 26, "c")}{sail(6, -52, 19, 32, "d")}{sail(28, -66, 12, 22, "e")}{sail(28, -40, 15, 24, "f")}
      <path d="M44 -14 L58 -30 L52 -10 Z" fill="#f3e6c2" stroke={INK} strokeWidth="1" />
      <g fill="#b8342a" stroke={INK} strokeWidth=".7"><path d="M-20 -80 l12 3 -12 3Z" /><path d="M6 -88 l15 3.5 -15 3.5Z" /><path d="M28 -72 l11 3 -11 3Z" /><path d="M-46 -26 l-12 2 12 3Z" /></g>
      {/* the hull: its castles, its planks, its gunports */}
      <path d="M-50 -10 L-50 -26 L-32 -26 L-30 -10 Z" fill="#6e4220" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M34 -10 L36 -18 L48 -18 L50 -10 Z" fill="#6e4220" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M-52 -10 L52 -10 L42 10 Q0 18 -42 10 Z" fill="#7d4c26" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <g stroke={INK} strokeWidth=".6" opacity=".7" fill="none"><path d="M-50 -4 Q0 4 50 -4" /><path d="M-46 3 Q0 11 46 3" /></g>
      <g fill="#2a1608">{[-30, -18, -6, 6, 18, 30].map((x) => <rect key={x} x={x - 2} y="-7" width="4" height="3.4" />)}</g>
      <path d="M-50 -10 h102" stroke="#c9a24a" strokeWidth="1.2" />
      {/* the sea round it */}
      <g stroke={INK} strokeWidth="1.1" fill="none" opacity=".7"><path d="M-60 14 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" /><path d="M-48 20 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" opacity=".55" /></g>
    </svg>);
};

/* the compass rose: sixteen points in ink and red, the fleur-de-lis at the north; its brass needle spins */
function Rose({ s, aim, at, id }: { s: number; aim: number; at: number; id: string }) {
  const pt = (a: number, L: number, w: number, dark: string, light: string, k: string) => (<g key={k} transform={`rotate(${a})`}>
    <path d={`M0 0 L0 ${-L} L${-w} ${-w * 1.1} Z`} fill={dark} stroke={INK} strokeWidth=".5" strokeLinejoin="round" />
    <path d={`M0 0 L0 ${-L} L${w} ${-w * 1.1} Z`} fill={light} stroke={INK} strokeWidth=".5" strokeLinejoin="round" /></g>);
  return (
    <svg width={N(s)} height={N(s)} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs><radialGradient id={id} cx="50%" cy="45%" r="55%"><stop offset="0" stopColor="#f4e6c0" /><stop offset="1" stopColor="#e2c88e" /></radialGradient></defs>
      <circle r="47" fill={`url(#${id})`} stroke={INK} strokeWidth="1.4" />
      <circle r="43" fill="none" stroke={INK} strokeWidth=".6" /><circle r="37" fill="none" stroke={INK} strokeWidth=".5" opacity=".7" />
      {Array.from({ length: 64 }, (_, i) => <path key={i} d={`M0 -43 V${i % 8 ? (i % 2 ? -41.5 : -40) : -37}`} stroke={INK} strokeWidth={i % 8 ? 0.4 : 0.9} transform={`rotate(${i * 5.625})`} />)}
      {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => pt(a, 24, 3.4, INK, "#e8d4a2", "m" + a))}
      {[45, 135, 225, 315].map((a) => pt(a, 31, 5, "#8a2a1e", "#efdcb0", "i" + a))}
      {[0, 90, 180, 270].map((a) => pt(a, 39, 6.5, INK, "#f2e3bc", "c" + a))}
      <circle r="5.5" fill="#efdcb0" stroke={INK} strokeWidth=".7" />
      <path d="M0 -58 C-3.6 -54 -3.6 -50 0 -46.5 C3.6 -50 3.6 -54 0 -58Z M0 -51 C-7 -57 -11.5 -49 -4.5 -47 M0 -51 C7 -57 11.5 -49 4.5 -47" fill="#8a2a1e" stroke={INK} strokeWidth=".7" />
      {[["E", 90], ["S", 180], ["W", 270]].map(([L, a]) => { const r = ((a as number) * Math.PI) / 180; return <text key={L as string} x={N(Math.sin(r) * 52)} y={N(-Math.cos(r) * 52 + 3)} fontSize="7.5" textAnchor="middle" fontFamily="'Palatino Linotype', Palatino, Georgia, serif" fontWeight="700" fill={INK}>{L}</text>; })}
      {/* the brass needle */}
      <g className="ex-needle" style={{ ["--aim" as string]: N(720 + aim) + "deg", ["--at" as string]: S(at) } as CSSProperties}>
        <path d="M0 -34 L3.2 0 L0 34 L-3.2 0 Z" fill="#c9a24a" stroke={INK} strokeWidth=".8" /><path d="M0 -34 L3.2 0 L-3.2 0 Z" fill="#b8342a" stroke={INK} strokeWidth=".8" />
      </g>
      <circle r="2.6" fill="#e8c766" stroke={INK} strokeWidth=".7" />
    </svg>);
}

/* a pin in its team's colour, pushed into the map */
const MapPin = ({ s, color }: { s: number; color: string }) => (
  <svg width={N(s)} height={N(s * 1.3)} viewBox="0 0 20 26" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <ellipse cx="10" cy="25" rx="4" ry="1.4" fill={INK} opacity=".35" />
    <path d="M10 25 C4 16 2 13 2 9 A8 8 0 0 1 18 9 C18 13 16 16 10 25Z" fill={color} stroke="#2a1a0a" strokeWidth="1.2" />
    <circle cx="10" cy="9" r="3.2" fill="#fff8e6" /><path d="M5 6 Q7 3 10 2.6" stroke="#fff" strokeWidth="1.2" fill="none" opacity=".5" strokeLinecap="round" />
  </svg>);
/* the tent at each team's camp, in its colour (beside its mascot, never in front) */
const Tent = ({ s, color }: { s: number; color: string }) => (
  <svg width={N(s)} height={N(s * 0.85)} viewBox="-20 -22 40 34" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <path d="M0 -20 V-24 l6 1.6 -6 1.6" stroke={INK} strokeWidth="1" fill="#b8342a" />
    <path d="M-18 8 L0 -20 L18 8 Z" fill={color} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M-18 8 L0 -20 L-4 8 Z" fill="#000" opacity=".18" />
    <path d="M0 -20 L4 8 H-4 Z" fill="#2a1608" opacity=".75" />
    <path d="M-22 8 H22" stroke={INK} strokeWidth="1.2" /><path d="M-18 8 l-4 3 M18 8 l4 3" stroke={INK} strokeWidth=".8" />
  </svg>);

function useNow(times: number[], still: boolean) {
  const [now, setNow] = useState(still ? 1e9 : -1);
  useEffect(() => {
    if (still) { setNow(1e9); return; }
    setNow(-1);
    const ts = [...new Set(times)].map((x) => window.setTimeout(() => setNow((n) => Math.max(n, x)), x * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps
  return now;
}

/* the scene itself, W by H (the band under the header; top: the header's height over it, in the full screen) */
export function MapNight({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: MapNightData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ex" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2, P = mxPlan(d);
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const { Z, mH, f } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([0.6, 1.5, P.flare + 0.1], still);
  const champs = T.map((_, t) => t).filter((t) => d.places[t] === 1 && d.got[t] > 0);
  const moodOf = (t: number): Mood => (now < 0.6 ? "idle" : now < P.flare + 0.1 ? (d.got[t] === 0 && now >= 1.5 ? "wrong" : "think")
    : champs.includes(t) ? "right" : d.got[t] > 0 && d.award[t] > 0 ? "yay" : "wrong");
  /* the needle points at the winner (one winner; tied, it swings back to the north) */
  const last = (t: number) => g.lanes[t].P[g.lanes[t].P.length - 1];
  const aimDeg = champs.length === 1 ? (Math.atan2(last(champs[0])[0] - g.comp.x, -(last(champs[0])[1] - mH * 0.5 - g.comp.y)) * 180) / Math.PI : 0;

  /* the sounds: they set off, a pin at each stop, the compass, the winner's, the room, the seals, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(P.s0, () => playSound("soft"));
    for (let i = 1; i <= P.best; i++) at(P.stopAt(i), () => playSound("click"));
    at(P.flare - 0.6, () => playSound("reveal", 0, 0.8));
    at(P.flare + 0.1, () => Snd.win());
    at(P.flare + 0.3, () => playSound("ooh", 0, 0.7));
    at(P.flare + 0.35, () => playSound("happy", 0, 0.7));
    at(P.flare + 0.45, () => playSound("thud", 0, 0.6));
    if (P.order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.first, () => Snd.point(true, 0.7)); if (P.order.length > 2) at(P.landed, () => Snd.point(true, 0.6)); }
    return () => ts.forEach(clearTimeout);
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the header's totals wait while the points are in the air (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (d.award[t] > 0 ? t0 + P.landOf(t) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its tag over its head) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ex-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - r.left) / kk, ya = (a.top + a.height / 2 - r.top) / kk, xb = (b.left + b.width / 2 - r.left) / kk, yb = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * u * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${d.got[t]} of ${d.of}, +${d.award[t]}`).join("; ");
  const cls = "ex" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="ex-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ex-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ex-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  /* where the ship and the serpent ride: clear of the compass and of the lanes' camps (2 teams: between the lanes) */
  const BH = top + H, deco = two ? { gx: W * 0.5, gy: top + H * (up ? 0.74 : 0.78), sx: W * 0.5, sy: top + H * (up ? 0.53 : 0.46) }
    : { gx: W * 0.8, gy: top + g.floor * (up ? 0.28 : 0.3), sx: W * 0.24, sy: top + g.floor * (up ? 0.76 : 0.72) };
  const gw = up ? (two ? 58 : 64) : (two ? 104 : 120) * f, sw = up ? (two ? 92 : 104) : (two ? 190 : 220) * f;

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(BH), ["--flare" as string]: S(P.flare) } as CSSProperties} role="img" aria-label={label}>
      <Chart W={W} BH={BH} top={top} g={g} id={id + "c"} />
      <div className="ex-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the serpent and the galleon, riding the waves */}
        <div className="ex-deco" style={{ left: px(deco.sx - sw / 2), top: px(deco.sy - top - sw * 0.25), opacity: two ? 1 : 0.8 }}><div className="ex-swim"><Serpent w={sw} /></div></div>
        <div className="ex-deco" style={{ left: px(deco.gx - gw / 2), top: px(deco.gy - top - gw * 0.8), opacity: two ? 1 : 0.85 }}><div className="ex-bob"><Galleon w={gw} /></div></div>
        {!up && <svg className="ex-deco" style={{ left: px(deco.sx - sw * 0.3), top: px(deco.sy - top + sw * 0.24) }} width={N(sw * 0.8)} height={N(sw * 0.12)} aria-hidden>
          <text x={N(sw * 0.3)} y={N(sw * 0.09)} fontSize={N(sw * 0.075)} textAnchor="middle" fontFamily="'Palatino Linotype', Palatino, Georgia, serif" fontStyle="italic" fill={INK} opacity=".6" letterSpacing={N(sw * 0.006)}>Hic sunt dracones</text></svg>}
        {/* the compass rose */}
        <div className="ex-rose" style={{ left: px(g.comp.x - g.comp.s / 2), top: px(g.comp.y - g.comp.s / 2), opacity: two ? 1 : 0.62 }}><Rose s={g.comp.s} aim={aimDeg} at={P.flare - 0.6} id={id + "r"} /></div>
        {/* each team's trail: its dots inking themselves in, stop by stop */}
        <svg className="ex-trail" width={N(W)} height={N(H)} aria-hidden>
          {T.map((tm, t) => { const L = g.lanes[t], amp = two ? W * 0.07 : L.lw * 0.2, out: ReactNode[] = [];
            for (let i = 1; i < L.P.length; i++) { const a = L.P[i - 1], b = L.P[i], t0 = P.s0 + (i - 1) * P.step, nd = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (Z.dot * 4.2)));
              for (let q = 1; q < nd; q++) { const fr = q / nd, x = a[0] + (b[0] - a[0]) * fr + Math.sin(fr * Math.PI) * amp * 0.35 * (i % 2 ? -1 : 1), y = a[1] + (b[1] - a[1]) * fr;
                out.push(<circle key={i * 100 + q} className="ex-dot" cx={N(x)} cy={N(y)} r={N(Z.dot)} fill={tm.color} stroke={INK} strokeWidth={up ? 0.5 : 0.8} style={{ ["--at" as string]: S(t0 + P.hop * fr) } as CSSProperties} />); } }
            return <g key={t}>{out}</g>; })}
        </svg>
        {/* each team's camp (its tent), its pins at each stop */}
        {T.map((tm, t) => { const L = g.lanes[t], ts = Z.m * 0.56;
          return (<div key={"c" + t} className="ex-camp">
            <div className="ex-tent" style={{ left: px(L.x0 - Z.m * 0.62 - ts / 2), top: px(L.home - ts * 0.85 + 2), ["--at" as string]: S(0.1 + t * 0.05) } as CSSProperties}><Tent s={ts} color={tm.color} /></div>
            {L.P.slice(1).map((b, n) => { const i = n + 1, side = i % 2 ? 1 : -1, pz = Z.pin, x = clamp(b[0] + side * Z.m * 0.5, pz * 0.6, W - pz * 0.6);
              return <div key={i} className="ex-pin" style={{ left: px(x - pz / 2), top: px(b[1] - pz * 1.3), ["--at" as string]: S(P.stopAt(i)) } as CSSProperties}><MapPin s={pz} color={tm.color} /></div>; })}
          </div>); })}
        {/* the winner: gold light on its last stop, the red ink circle round it */}
        {champs.map((t) => { const [x, y] = last(t), rx = Z.m * 0.7, ry = mH * 0.6, cy = y - mH * 0.45, len = 2 * Math.PI * Math.max(rx, ry) * 1.05;
          return (<div key={"w" + t} className="ex-camp">
            <span className="ex-glow" style={{ left: px(x - rx * 1.6), top: px(cy - rx * 1.6), width: px(rx * 3.2), height: px(rx * 3.2) }} />
            <svg className="ex-ring" width={N(W)} height={N(H)} aria-hidden><path d={`M${N(x + rx)} ${N(cy)} A${N(rx)} ${N(ry)} 0 1 1 ${N(x + rx * 0.9)} ${N(cy - ry * 0.35)}`} fill="none" stroke="#b3241b" strokeWidth={up ? (two ? 3 : 1.8) : (two ? 5 : 3.2) * f} strokeLinecap="round"
              style={{ ["--len" as string]: N(len), strokeDasharray: `${N(len)} ${N(len)}` } as CSSProperties} /></svg>
          </div>); })}
        {/* each team's mascot, hopping from stop to stop, its count on its tag */}
        {T.map((tm, t) => { const L = g.lanes[t];
          let inner: ReactNode = (<div className={"ex-joy" + (champs.includes(t) ? " on" : "")} style={{ ["--j" as string]: px(-Z.m * 0.2) } as CSSProperties}>
            <Mascot kind={mascotOf(picks, t)} color={tm.color} mood={moodOf(t)} size={0} delay={t * 0.37} />
            <span className="ex-tag" data-ex-num={t} style={{ left: px(Z.m / 2), top: px(-Z.tag * 0.25), fontSize: px(Z.tag) }}>
              {L.P.map((_, i) => <b key={i} className={i < L.P.length - 1 ? "was" : undefined} style={{ ["--at" as string]: S(i ? P.stopAt(i) : 0), ["--off" as string]: S(P.stopAt(i + 1)) } as CSSProperties}>{i}</b>)}</span>
          </div>);
          for (let i = L.P.length - 1; i >= 1; i--) { const a = L.P[i - 1], b = L.P[i];
            inner = <div className="ex-hop" style={{ ["--dx" as string]: px(b[0] - a[0]), ["--dy" as string]: px(b[1] - a[1]), ["--lift" as string]: px(-Z.m * 0.22), ["--at" as string]: S(P.s0 + (i - 1) * P.step), ["--dur" as string]: S(P.hop) } as CSSProperties}>{inner}</div>; }
          return <div key={"m" + t} className="ex-m" style={{ left: px(L.x0 - Z.m / 2), top: px(L.home - mH * 0.94), width: px(Z.m), ["--at" as string]: S(0.15 + t * 0.05) } as CSSProperties}>{inner}</div>; })}
        {/* each team's name on its ink banner; its place on a wax seal */}
        {T.map((tm, t) => { const L = g.lanes[t], p1 = d.places[t] === 1 && d.award[t] > 0, sx = Math.min(W - Z.seal * 0.55, L.x0 + Z.m * 0.62 + (two ? Z.seal * 0.15 : 0)), sy = L.home - Z.seal * 0.5;
          return (<div key={"n" + t} className="ex-camp">
            <span className="ex-ban" style={{ left: px(L.x0), top: px(L.home + Z.lab * 1.5), fontSize: px(Z.lab), maxWidth: px(two ? W * 0.42 : L.lw - 4), color: tm.color }}>
              {g.letters ? <span>{LETTERS[t]}</span> : <FitLine min={0.5} style={{ color: tm.color }}><bdi>{tm.name}</bdi></FitLine>}</span>
            <span className={"ex-seal" + (p1 ? " gold" : "")} style={{ left: px(sx - Z.seal / 2), top: px(sy - Z.seal / 2), width: px(Z.seal), height: px(Z.seal), fontSize: px(Z.seal * 0.36), ["--at" as string]: S(P.flare + 0.45 + t * 0.04) } as CSSProperties}>{place(d.places[t])}</span>
          </div>); })}
      </div>
      {fly}
    </div>);
}

/* ---------- where it goes (as the other result scenes) ---------- */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const fn = () => setW(window.innerWidth > window.innerHeight * 1.15); fn(); window.addEventListener("resize", fn); return () => window.removeEventListener("resize", fn); }, []);
  return w;
}

export function MapNightTv({ d, sound, hold, under: under0 }: { d: MapNightData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? EX_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ex-on"); if (!under) stage.classList.add("ex-full"); return () => stage.classList.remove("ex-on", "ex-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), mxSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("mapNight", busy && !hold);
  useTvSceneHeld(stage, !busy && !hold);   // (then its mascots jump on until Next: lib/sceneHold.ts)
  useLayoutEffect(() => {
    if (!stage) return;
    const bar = stage.querySelector<HTMLElement>(".hud");
    const m = () => { const s = stage.getBoundingClientRect(), k = s.height / (stage.offsetHeight || s.height) || 1; setTop(bar ? Math.max(0, Math.round((bar.getBoundingClientRect().bottom - s.top) / k)) : 0); };
    m(); if (!bar || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect();
  }, [stage]);
  const SH = stage?.offsetHeight || 720, SW = stage?.offsetWidth || 1280;
  return <span ref={setAnchor} hidden>{stage && top != null && createPortal(
    <div className={"ex-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <MapNight d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useMapNightShow(id: string | null, on: boolean, d: MapNightData | null): SceneShow {
  const secs = d ? mxSecs(d) + 0.3 : 0;
  return useSceneShow("mapNight", "qmb-ex:", id, on, secs);
}
export function useMapNextHold(key: string | null, d: MapNightData | null) {
  return useRevealHold(d ? key : null, d ? mxSecs(d) : 0);
}
export function MapNightPhone({ d, hold, under: under0 }: { d: MapNightData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? EX_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ex-full"); return () => document.documentElement.classList.remove("ex-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ex-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><MapNight d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ex-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><MapNight d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ex-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ex-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
