"use client";
/* MAJORITY RULES, THE RESULT: ELECTION NIGHT (3 Dec, the owner's pick: option A, "Election night"; the owner's rule the
   same day: 8 seconds at most, from the start to the points landing; and "the right balance between realistic and how
   heavy it is to load").
   The count, live: a hall on election night, a navy backdrop with gold stars and bunting, the game's name on the banner,
   TV lights sweeping, the counting tables in the dark behind, the balloons waiting in nets under the roof. Each team's
   mascot (the game's own drawing, never changed) stands on the stage in a gold rosette, worn on its chest (in its body),
   beside its own counting table. The count: a bundle of ballot papers lands on each table, one for every tenth of its
   answers that were right, its stack growing to its share and the share counting up on its card ("63%"). The
   declaration: the tallest stack wins, the spotlight finds it, the nets open and the balloons pour down, the confetti
   after them; each team's place and what it adds ("1st", "+10"); the game's own line runs along the bottom like the
   news ("Most right: Lea & Rita, 8 of 10"). Then each team's points fly up into its total in the game's own header, its
   mascot riding them, the winner's first, and its box lights up as they land (the totals wait for them: lib/dishBar.ts
   useDishHold). lib/electionNight.ts has the clock.
   Nothing in front of a mascot is in its team's colour: the rosettes gold, the ballots white, the tables dark wood, the
   balloons gold, white and silver; the team's colour only in the writing on its plate.
   It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the
   phone's own) and its points fly into that header's totals. On the TV the stage's front is kept clear for the game's
   own walkers ("The crowd knows best!"), who come on as on every result.
   With a TV: on the TV while the result is up (the phones as before). With no TV: on every phone once, then the phone's
   result as before. Every setup, 2 to 8 teams; a phone upright: 2 teams side by side, 3 to 8 in two rows; held
   sideways, the TV's picture. Never skipped. Motion off: the last picture, still. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/election-night.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { place } from "./many/PartsMany";
import { useUnderHeader } from "./NoTv";
import { SktWay } from "./StakesTable";
import { useRevealHold } from "./WatchTv";
import { setDishHold } from "@/lib/dishBar";
import { useShowOn } from "@/lib/showHold";
import { useKeptH, useSceneShow, useTvSceneHeld, type SceneShow } from "@/lib/sceneHold";
import { hush, playBed, playSound, Snd } from "@/lib/sound";
import { elBundles, elPlan, elSecs, type ElectionData } from "@/lib/electionNight";
export { electionOfMany, electionOfTwo, type ElectionData } from "@/lib/electionNight";

/* THE ONE SWITCH (3 Dec, the owner: one scene, both ways). true: the scene sits under the game's header, which stays as
   it is (the default). false: the scene fills the whole screen, the hall running up behind the header, and of the
   header only its score boxes stay, on top; the stage and everything on it stay under the header's band either way.
   (The screen check's page turns one screen the other way with SktWay, the same switch as Secret Stakes'.) */
export const EL_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const MH = 128 / 112;   // a mascot's height, for its width
const FEET = 0.94;      // where its feet are, from its top

/* ---------- the stage's geometry, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Z = { msc: number; bw: number; bh: number; pct: number; plate: number; tag: number };
type Slot = { t: number; x: number; y: number; w: number; sc: number; row: number; mx: number; ms: number; tx: number; bw: number; bh: number };
type Geo = { W: number; H: number; up: boolean; Z: Z; slots: Slot[]; stageY: number; banner: { y: number; w: number; h: number }; third: { w: number; fs: number }; f: number };
const MS_WIDE: Record<number, number> = { 2: 168, 3: 140, 4: 128, 5: 116, 6: 108, 7: 104, 8: 100 };

function geo(W: number, H: number, k: number, up: boolean, boxes = false): Geo {
  /* (upright, the most-right and least-right boxes take more of the bottom than the one band did: the stage starts higher) */
  const lift = up && boxes ? 66 : 0;
  const two = k === 2;
  if (!up) {
    /* the TV, and a phone held sideways: every team in a row along the stage; the stage's front (about two fifths of the
       band) kept clear for the game's walkers and the line along the bottom */
    const f = two ? clamp(H / 580, 0.7, 1.05) : clamp(H / 520, 0.72, 1.05), ms = (MS_WIDE[k] ?? 100) * f;
    const Z: Z = { msc: ms, bw: ms * 0.48, bh: ms * 0.1, pct: Math.max(16 * f, ms * 0.155), plate: two ? 20 * f : clamp(ms * 0.115, 11.5 * f, 15 * f), tag: Math.max(16 * f, ms * 0.155) };
    const floor = H - Math.round(0.43 * H), pad = ((two ? 170 : 6) * W) / 1280, w = (W - pad * 2) / k;
    const slots: Slot[] = Array.from({ length: k }, (_, t) => { const x = pad + w * (t + 0.5);
      return { t, x, y: floor, w, sc: 1, row: 0, mx: x - w * (two ? 0.13 : 0.17), ms, tx: x + w * (two ? 0.2 : 0.24), bw: Z.bw, bh: Z.bh }; });
    return { W, H, up, Z, slots, stageY: floor - 30 * f, banner: { y: 46 * f, w: (two ? 460 : 500) * f, h: 58 * f }, third: { w: Math.min(W - 80, (540 * W) / 1280), fs: 17 * f }, f };
  }
  /* a phone held upright (360 wide): 2 teams side by side; 3 to 8 in two rows, the back one a little smaller */
  if (two) {
    const Z: Z = { msc: 112, bw: 52, bh: 12, pct: 16, plate: 12, tag: 17 }, floor = H - 100 - lift, w = (W - 8) / 2;
    const slots: Slot[] = [0, 1].map((t) => { const x = 4 + w * (t + 0.5); return { t, x, y: floor, w, sc: 1, row: 0, mx: x - w * 0.18, ms: Z.msc, tx: x + w * 0.25, bw: Z.bw, bh: Z.bh }; });
    return { W, H, up, Z, slots, stageY: floor - 16, banner: { y: 26, w: 230, h: 34 }, third: { w: W - 8, fs: 11 }, f: 1 };
  }
  const Z: Z = { msc: 64, bw: 28, bh: 7, pct: 11, plate: 8.5, tag: 11.5 }, floor = H - 96 - lift;
  const mH0 = Z.msc * MH, rowH = Math.max(mH0 * FEET, 10 * Z.bh + Z.bh * 2.2 + Z.pct * 1.4) + Z.tag * 1.8 + Z.plate * 2.2 + 6;
  const back = Math.ceil(k / 2), front = k - back, backY = floor - rowH, slots: Slot[] = [];
  const row = (n: number, i: number, t: number, y: number, sc: number, r: number) => { const w = (W - 8) / n, x = 4 + w * (i + 0.5), ms = Z.msc * sc;
    slots.push({ t, x, y, w, sc, row: r, mx: x - w * 0.17, ms, tx: x + w * 0.24, bw: Z.bw * sc, bh: Z.bh * sc }); };
  for (let i = 0; i < back; i++) row(back, i, i, backY, 0.86, 1);
  for (let i = 0; i < front; i++) row(front, i, back + i, floor, 1, 0);
  return { W, H, up, Z, slots, stageY: backY - 16, banner: { y: 26, w: 250, h: 34 }, third: { w: W - 8, fs: 11 }, f: 1 };
}

/* ---------- drawings ---------- */
/* every candidate's gold rosette, on its chest (drawn in its body, so it moves with it) */
const ROSETTE = (
  <g transform="translate(66 74)">
    {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="0" cy="-6" rx="2.6" ry="5.5" fill={i % 2 ? "#ffe27a" : "#d89c12"} transform={`rotate(${i * 30})`} />)}
    <path d="M-3 4 L-6 16 L-2 13 L0 17 Z M3 4 L6 16 L2 13 L0 17 Z" fill="#d89c12" />
    <circle r="4.2" fill="#fff4c8" stroke="#b8860b" strokeWidth="1" />
  </g>);

/* the hall, one still picture: the backdrop (navy, drapes, gold stars, bunting), the counting tables in the dark behind,
   the stage's boards and its front, the footlights; the nets under the roof */
function Hall({ g, top, id }: { g: Geo; top: number; id: string }) {
  const { W, H, up } = g, BH = top + H, stage = top + g.stageY, bk0 = top + g.banner.y + g.banner.h * 0.28;
  const stars: ReactNode[] = [], bunt: ReactNode[] = [], tables: ReactNode[] = [], drapes: ReactNode[] = [], boards: ReactNode[] = [], foot: ReactNode[] = [];
  for (let i = 0; i < (up ? 18 : 40); i++) stars.push(<path key={i} transform={`translate(${N(rnd(i) * W)} ${N(bk0 + 24 + rnd(i + 9) * Math.max(10, stage - bk0 - 60))}) scale(${up ? 0.5 : 0.9})`} d="M0 -8 L2 -2 L8 -2 L3 2 L5 8 L0 4 L-5 8 L-3 2 L-8 -2 L-2 -2 Z" fill="#c9a24a" opacity=".35" />);
  const nb = up ? 9 : 20;
  for (let i = 0; i < nb; i++) { const x = (W * i) / nb, w = W / nb; bunt.push(<path key={i} d={`M${N(x)} ${N(bk0)} L${N(x + w)} ${N(bk0)} L${N(x + w / 2)} ${N(bk0 + (up ? 14 : 26))} Z`} fill={["#b3172f", "#f3efe4", "#1d3a8a"][i % 3]} />); }
  const dw = up ? 24 : 40;
  for (let x = 0, i = 0; x < W; x += dw, i++) drapes.push(<rect key={i} x={x} y={N(bk0)} width={dw / 2} height={N(Math.max(0, stage - bk0))} fill="#000" opacity=".12" />);
  const nt = up ? 3 : 5;
  for (let i = 0; i < nt; i++) { const tx = (W * (i + 0.5)) / nt, ty = stage - (up ? 20 : 36), s = up ? 0.45 : 1;
    tables.push(<g key={i} opacity=".5"><rect x={N(tx - 90 * s)} y={N(ty)} width={N(180 * s)} height={N(10 * s)} fill="#2a2f4a" />
      {Array.from({ length: 5 }, (_, q) => { const h = (12 + rnd(q + i) * 12) * s; return <rect key={q} x={N(tx - 80 * s + q * 34 * s)} y={N(ty - h)} width={N(22 * s)} height={N(h)} fill="#d9d4c4" />; })}
      <circle cx={N(tx - 50 * s)} cy={N(ty - 30 * s)} r={N(12 * s)} fill="#1a1e33" /><circle cx={N(tx + 54 * s)} cy={N(ty - 28 * s)} r={N(12 * s)} fill="#1a1e33" /></g>); }
  /* (the boards, running away from us; the stage's lip and its footlights along the bottom) */
  const vx = W / 2, nbd = up ? 9 : 17;
  for (let i = 0; i <= nbd; i++) { const xb = (W * 1.6 * i) / nbd - W * 0.3; boards.push(<path key={i} d={`M${N(vx + (xb - vx) * 0.55)} ${N(stage)} L${N(xb)} ${N(BH)}`} stroke="#000" strokeOpacity=".28" strokeWidth={up ? 1 : 1.5} />); }
  for (let i = 0; i < (up ? 7 : 14); i++) { const x = (W * (i + 0.5)) / (up ? 7 : 14); foot.push(<ellipse key={i} cx={N(x)} cy={N(BH - 1)} rx={up ? 16 : 34} ry={up ? 7 : 12} fill={`url(#${id}fl)`} />); }
  return (
    <svg className="el-hall" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "bk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0b1236" /><stop offset="1" stopColor="#16205a" /></linearGradient>
        <radialGradient id={id + "gw"} cx=".5" cy=".75" r=".6"><stop offset="0" stopColor="#5a74ff" stopOpacity=".32" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "st"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a2a1c" /><stop offset=".12" stopColor="#2a1e14" /><stop offset="1" stopColor="#120c08" /></linearGradient>
        <radialGradient id={id + "fl"}><stop offset="0" stopColor="#ffe6a8" stopOpacity=".55" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + "sh"} cx=".5" cy="0" r=".9"><stop offset="0" stopColor="#ffdca0" stopOpacity=".12" /><stop offset="1" stopColor="#ffdca0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={N(W)} height={N(stage)} fill={`url(#${id}bk)`} /><rect width={N(W)} height={N(stage)} fill={`url(#${id}gw)`} />
      {drapes}{stars}
      <path d={`M0 ${N(bk0)} H${N(W)}`} stroke="#555" strokeWidth="1.5" />{bunt}{tables}
      <rect x="0" y={N(stage)} width={N(W)} height={N(BH - stage)} fill={`url(#${id}st)`} />
      {boards}
      <rect x="0" y={N(stage)} width={N(W)} height={N(BH - stage)} fill={`url(#${id}sh)`} />
      <rect x="0" y={N(stage)} width={N(W)} height={up ? 2 : 3} fill="#c9a24a" opacity=".7" />
      {foot}
    </svg>);
}
/* the nets under the roof, full of balloons (they open at the declaration) */
function Nets({ g, top, at }: { g: Geo; top: number; at: number }) {
  const { W, up } = g, ny = Math.max(4, top - (up ? 10 : 20)) + 4, bal: ReactNode[] = [], net: ReactNode[] = [], st = up ? 10 : 18;
  for (let i = 0; i < (up ? 22 : 50); i++) bal.push(<circle key={i} cx={N(rnd(i + 70) * W)} cy={N(ny + rnd(i + 71) * (up ? 18 : 30))} r={up ? 7 : 13} fill={["#f5c518", "#f3efe4", "#c9ced9", "#e8b923"][i % 4]} opacity=".9" />);
  for (let x = 0, i = 0; x < W; x += st, i++) net.push(<path key={i} d={`M${x} ${N(ny - 6)} L${x + st} ${N(ny + (up ? 26 : 44))} M${x + st} ${N(ny - 6)} L${x} ${N(ny + (up ? 26 : 44))}`} stroke="#ddd" strokeWidth=".7" opacity=".45" />);
  const h = ny + (up ? 30 : 48);
  return (<>
    <svg className="el-nets" width={N(W)} height={N(h)} viewBox={`0 0 ${N(W)} ${N(h)}`} style={{ left: 0, top: 0, ["--a0" as string]: S(at) } as CSSProperties} aria-hidden>{bal}</svg>
    <svg width={N(W)} height={N(h)} viewBox={`0 0 ${N(W)} ${N(h)}`} style={{ position: "absolute", left: 0, top: 0, zIndex: 1 }} aria-hidden>{net}</svg>
  </>);
}
/* the balloons pouring down, then the confetti: a few whole sheets, each falling the height of the hall */
function Falls({ g, top, at }: { g: Geo; top: number; at: number }) {
  const { W, H, up } = g, BH = top + H, L = BH * 0.8, sheets: ReactNode[] = [];
  const cols = ["#f5c518", "#f3efe4", "#c9ced9", "#e8b923", "#fff6d6"];
  for (let s = 0; s < 2; s++) {
    const bs: ReactNode[] = [], n = up ? 12 : 24;
    for (let i = 0; i < n; i++) { const q = s * 31 + i, r = (up ? 9 : 17) * (0.75 + rnd(q + 3) * 0.5), x = rnd(q + 90) * W, y = rnd(q + 91) * (L - r * 3), c = cols[q % 5];
      bs.push(<g key={i} transform={`translate(${N(x - r)} ${N(y)}) scale(${N(r / 10)}) rotate(${N((rnd(q + 7) - 0.5) * 30)} 10 14)`}>
        <path d="M10 0 C17 0 20 6 20 10 C20 16 14 21 10 22 C6 21 0 16 0 10 C0 6 3 0 10 0 Z" fill={c} /><path d="M9 22 L11 22 L10 24 Z" fill={c} />
        <path d="M10 24 Q8 26 10 29" stroke="#bbb" strokeWidth=".6" fill="none" /><ellipse cx="6.5" cy="6" rx="2.2" ry="3.4" fill="#fff" opacity=".55" /></g>); }
    sheets.push(<svg key={"b" + s} className="el-fall" width={N(W)} height={N(L)} viewBox={`0 0 ${N(W)} ${N(L)}`} aria-hidden
      style={{ ["--y0" as string]: px(-L - 10 - top), ["--y1" as string]: px(BH + 10), ["--sx" as string]: px((s % 2 ? 1 : -1) * (up ? 6 : 14)), ["--d" as string]: S(2.5 + s * 0.4), ["--a0" as string]: S(at + 0.05 + s * 0.2) } as CSSProperties}>{bs}</svg>);
  }
  for (let s = 0; s < 1; s++) {
    /* (light: each colour's bits in one shape, every bit a turned little card) */
    const by = cols.map(() => "");
    for (let i = 0; i < (up ? 44 : 80); i++) { const q = s * 97 + i, w = (up ? 3 : 5) + rnd(q) * (up ? 4 : 6), hh = w * 0.55, x = rnd(q + 1) * W, y = rnd(q + 2) * L, a = rnd(q + 3) * Math.PI;
      const c = Math.cos(a), sn = Math.sin(a), pt = (dx: number, dy: number) => `${N(x + dx * c - dy * sn)} ${N(y + dx * sn + dy * c)}`;
      by[q % 5] += `M${pt(0, 0)}L${pt(w, 0)}L${pt(w, hh)}L${pt(0, hh)}Z`; }
    const bits = by.map((d, i) => (d ? <path key={i} d={d} fill={cols[i]} /> : null));
    sheets.push(<svg key={"c" + s} className="el-fall cf" width={N(W)} height={N(L)} viewBox={`0 0 ${N(W)} ${N(L)}`} aria-hidden
      style={{ ["--y0" as string]: px(-L - 10 - top), ["--y1" as string]: px(BH + 10), ["--sx" as string]: px((s ? -1 : 1) * (up ? 8 : 20)), ["--d" as string]: S(3.4 + s * 0.4), ["--a0" as string]: S(at + 0.2 + s * 0.25) } as CSSProperties}>{bits}</svg>);
  }
  return <>{sheets}</>;
}
/* a counting table, dark wood */
function Table({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <svg className="el-table" width={N(w)} height={N(h)} viewBox="0 0 60 22" preserveAspectRatio="none" style={{ left: px(x - w / 2), top: px(y - h) }} aria-hidden>
      <rect x="0" y="0" width="60" height="5" fill="#5a3a22" /><rect x="3" y="5" width="4" height="17" fill="#3a2414" /><rect x="53" y="5" width="4" height="17" fill="#3a2414" />
      <rect x="0" y="0" width="60" height="1.4" fill="#8a6038" /><rect x="7" y="5" width="46" height="1.2" fill="#000" opacity=".35" />
    </svg>);
}
/* a stack of n bundles of ballots, w wide, each h high (a half one on top for the last odd 5%) */
function Bundles({ n, w, h }: { n: number; w: number; h: number }) {
  /* (light: the whole stack in four shapes, the paper, its edges, the straps, the gaps between bundles) */
  const H = Math.max(1, n * h);
  let edges = "", gaps = "";
  for (let i = 0; i < Math.ceil(n); i++) { const hh = i + 1 > n ? h / 2 : h, y = H - i * h - hh;
    for (let q = 0; q < Math.max(1, Math.round((hh / h) * 4)); q++) edges += `M0 ${N(y + (q + 0.6) * (h / 4))}H${N(w)}`;
    gaps += `M0 ${N(y + hh - 0.4)}H${N(w)}`; }
  return (
    <svg className="el-stack" width={N(w)} height={N(H)} viewBox={`0 0 ${N(w)} ${N(H)}`} aria-hidden>
      <rect width={N(w)} height={N(H)} fill="#f6f3ea" /><path d={edges} stroke="#cfc9b6" strokeWidth=".6" />
      <rect x={N(w * 0.43)} width={N(w * 0.075)} height={N(H)} fill="#9b6a3c" /><path d={gaps} stroke="#000" strokeOpacity=".18" strokeWidth=".8" /></svg>);
}

/* the clock: what has happened by now (the moments the moods change; the motions themselves are CSS, on the same clock) */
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
export function Election({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: ElectionData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "el" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, P = elPlan(d);
  const boxes = !!(d.line && elCards(d.line)), g = useMemo(() => geo(W, H, k, up, boxes), [W, H, k, up, boxes]);
  const { Z } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const n = d.shares.map(elBundles), pc = d.shares.map((s) => Math.round(s * 100));
  const won = (t: number) => !d.pending && d.places[t] === 1 && (d.award[t] > 0 || d.award.every((a) => a === 0));
  const last = Math.max(...d.places);
  const now = useNow([P.C0 + 0.1, P.R, P.R + 0.25], still);
  const moodAt = (t: number): Mood => {
    if (now < P.C0 + 0.1) return "idle";
    if (now < P.R || d.pending) return now >= P.R ? "none" : "think";
    if (won(t)) return "right";
    if (now < P.R + 0.25) return "think";
    return d.two || (d.places[t] === last && last > 2) ? "wrong" : d.places[t] <= 3 ? "yay" : "idle";
  };
  const root = useRef<HTMLDivElement>(null);

  /* the count: each stack steps up as its bundle lands, the bundle falling onto it, the card riding up with it, its share
     counting up (Web Animations, on the scene's clock; held still, the last picture) */
  useEffect(() => {
    const st = root.current; if (!st || still || typeof st.animate !== "function") return;
    const anims: Animation[] = [], raf: number[] = [];
    const t0 = performance.now();
    g.slots.forEach((s) => {
      const t = s.t, nb = Math.ceil(n[t]), bh = s.bh; if (!nb) return;
      const D = P.C0 + nb * P.STEP, steps: Keyframe[] = [{ offset: 0, transform: `translateY(${px(n[t] * bh)})`, easing: "steps(1, end)" }];
      for (let i = 0; i < nb; i++) steps.push({ offset: (P.C0 + (i + 1) * P.STEP) / D - (i === nb - 1 ? 0 : 1e-4), transform: `translateY(${px((n[t] - Math.min(n[t], i + 1)) * bh)})`, easing: "steps(1, end)" });
      steps[steps.length - 1].offset = 1;
      const stack = st.querySelector<HTMLElement>(`[data-el-stack="${t}"]`), card = st.querySelector<HTMLElement>(`[data-el-card="${t}"]`), drop = st.querySelector<HTMLElement>(`[data-el-drop="${t}"]`);
      if (stack) anims.push(stack.animate(steps, { duration: D * 1000, fill: "both" }));
      if (card) anims.push(card.animate(steps.map((x) => ({ ...x, easing: "linear" })), { duration: D * 1000, fill: "both" }));
      if (drop) {
        const kf: Keyframe[] = [{ offset: 0, opacity: 0, transform: `translateY(${px(-5 * bh)})` }];
        for (let i = 0; i < nb; i++) { const s0 = P.C0 + i * P.STEP, half = i + 1 > n[t], sy = half ? 0.5 : 1;
          kf.push({ offset: s0 / D, opacity: 0, transform: `translateY(${px(-i * bh - 5 * bh)}) scaleY(${sy})`, easing: "linear" },
            { offset: (s0 + 0.05) / D, opacity: 1, transform: `translateY(${px(-i * bh - 3.6 * bh)}) scaleY(${sy})`, easing: "cubic-bezier(.5,0,.9,.6)" },
            { offset: (s0 + P.STEP) / D - 2e-4, opacity: 1, transform: `translateY(${px(-i * bh)}) scaleY(${sy})`, easing: "steps(1, end)" }); }
        kf.push({ offset: 1, opacity: 0, transform: `translateY(${px(-(nb - 1) * bh)})` });
        anims.push(drop.animate(kf, { duration: D * 1000, fill: "both" }));
      }
      /* its share, counting up as the stack grows */
      const num = card?.querySelector("span");
      if (num) { const to = pc[t], dur = nb * P.STEP * 1000; num.textContent = "0%";
        const f = () => { const x = clamp((performance.now() - t0 - P.C0 * 1000) / dur, 0, 1), v = Math.round(to * (1 - Math.pow(1 - x, 2)));
          num.textContent = v + "%"; if (x < 1) raf.push(requestAnimationFrame(f)); };
        raf.push(requestAnimationFrame(f)); }
    });
    return () => { anims.forEach((a) => a.cancel()); raf.forEach(cancelAnimationFrame); };
  }, [still, g]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the sounds, where the game's sounds play: the hall, the ballots counted, a bundle landing, the declaration, the
     balloons, the cheer, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, f: () => void) => ts.push(window.setTimeout(() => { try { f(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    /* (never too loud with several at once: the hall a bed under it all, the bundles and the ride a little quieter) */
    const bed = playBed("count", P.landed + 0.4);
    at(P.C0 - 0.1, () => playSound("ballots", 0, 0.5));
    at(P.C0 + 0.05, () => Snd.drumroll());
    const most = Math.max(...n.map((x) => Math.ceil(x)));
    for (let i = 0; i < most; i++) at(P.C0 + (i + 1) * P.STEP - 0.03, () => playSound("thud", 0, 0.6));
    if (!d.pending) {
      at(P.R, () => playSound("trumpet"));
      at(P.R + 0.05, () => playSound("balloons", 0, 0.8));
      at(P.R + 0.3, () => playSound("cheer", 0, 0.6));
      at(P.R + 0.55, () => playSound("win", 0));
    }
    if (P.order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.land(0), () => Snd.point(true, 0.7)); if (P.order.length > 2) at(P.land(P.order.length - 1), () => Snd.point(true, 0.7)); }
    return () => { ts.forEach(clearTimeout); bed?.(); };
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its "+10") and to (its total in the game's own header), measured a beat before
     they go; in px of the layer they fly in (the sky over the whole screen) */
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky || !P.order.length) return;
    const measure = () => { const st = root.current; if (!st) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = st.getBoundingClientRect().width / (st.offsetWidth || 1);
      P.order.forEach((t) => { const a = st.querySelector(`[data-el-aw="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px((Z.tag / 26) * u * (up ? 1.6 : 1.15)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* each box in the header lights up as its points land, then is itself again */
  useEffect(() => {
    if (still || !aim) return;
    const ts = P.order.map((t, i) => window.setTimeout(() => {
      const el = aim(t) as HTMLElement | null, box = (el?.closest(".hud-team, .hs") ?? el) as HTMLElement | null; if (!box || typeof box.animate !== "function") return;
      const c = "rgba(61,220,132,.95)";
      box.animate([{ boxShadow: "0 0 0 0 rgba(0,0,0,0)" }, { boxShadow: `0 0 0 3px ${c}, 0 0 28px 8px ${c}`, offset: 0.18 }, { boxShadow: `0 0 0 2px ${T[t].color}, 0 0 18px 4px ${T[t].color}`, offset: 0.6 },
        { boxShadow: "0 0 0 0 rgba(0,0,0,0)" }], { duration: 1400, easing: "ease-out" });
      el?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.25 }, { transform: "scale(1)" }], { duration: 600, easing: "cubic-bezier(.3,1.5,.5,1)" });
    }, P.land(i) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = `${d.title}: ` + T.map((x, t) => `${x.name} ${pc[t]}%${d.pending ? "" : `, ${place(d.places[t])}${d.award[t] > 0 ? ` +${d.award[t]}` : ""}`}`).join(". ") + (d.line ? `. ${d.line}` : "");
  const cls = "el" + (up ? " up" : " wide") + (k === 2 ? " two" : " many") + (still ? " still" : "");
  const fs = (s: Slot, v: number) => px(v * (up && k > 2 ? 1 : s.sc));
  const fly = still || !sky ? null : createPortal(
    <div className={"el-sky" + (up ? " up" : "")} aria-hidden>{P.order.map((t, i) => (
      <div key={t} className={"el-fly" + (i === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--c" as string]: T[t].color, ["--at" as string]: S(P.flyAt(i)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /><span>+{d.award[t]}</span></div>))}</div>, sky);

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      <Hall g={g} top={top} id={id + "h"} />
      {/* the TV lights, sweeping */}
      {Array.from({ length: up ? 3 : 4 }, (_, i) => { const nL = up ? 3 : 4, x = (W * (i + 0.5)) / nL, wd = up ? 70 : 150;
        return <div key={i} className="el-beam" style={{ position: "absolute", left: px(x - wd / 2), width: px(wd), height: px(top + H), ["--a0" as string]: (i % 2 ? -14 : 10) + "deg", ["--a1" as string]: (i % 2 ? 10 : -12) + "deg",
          ["--d" as string]: "3.4s", ["--dl" as string]: S(-i * 0.6) } as CSSProperties}>
          {/* (a drawn cone, not a clipped box: light to move) */}
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><polygon points="42,0 58,0 100,100 0,100" fill={`url(#${id}bm)`} /></svg></div>; })}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><defs><linearGradient id={id + "bm"} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#bed2ff" stopOpacity=".15" /><stop offset=".55" stopColor="#bed2ff" stopOpacity=".05" /><stop offset="1" stopColor="#bed2ff" stopOpacity="0" /></linearGradient></defs></svg>
      <div className="el-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        <Nets g={g} top={0} at={d.pending ? 1e4 : P.R} />
        {/* the banner: the game's name */}
        <div className="el-banner" style={{ left: px(W / 2 - g.banner.w / 2), top: px(g.banner.y - g.banner.h / 2), width: px(g.banner.w), height: px(g.banner.h) }}>
          <svg width={N(g.banner.w)} height={N(g.banner.h)} viewBox={`0 0 ${N(g.banner.w)} ${N(g.banner.h)}`} aria-hidden>
            <path d={`M0 0 H${N(g.banner.w)} L${N(g.banner.w - 10)} ${N(g.banner.h / 2)} L${N(g.banner.w)} ${N(g.banner.h)} H0 L10 ${N(g.banner.h / 2)} Z`} fill="#13214f" stroke="#c9a24a" strokeWidth="2" />
            <path d={`M14 4 H${N(g.banner.w - 14)} M14 ${N(g.banner.h - 4)} H${N(g.banner.w - 14)}`} stroke="#c9a24a" strokeWidth="1" opacity=".6" /></svg>
          <FitLine min={0.5} style={{ maxWidth: px(g.banner.w - 40) }}><b style={{ fontSize: px(g.banner.h * 0.5) }}>{d.title}</b></FitLine>
        </div>
        {/* each team: its table and stack, its mascot, its card, its plate; at the declaration its place and what it adds */}
        {g.slots.map((s) => { const t = s.t, mH = s.ms * MH, my = s.y - mH * FEET, tw = s.bw * 1.5, th = s.bh * 2.2, base = s.y - th + 1, top0 = base - s.bh * n[t];
          const tagY = Math.min(my - s.ms * (up ? 0.12 : 0.2), top0 - Z.pct * 1.6 - Z.tag * 0.75), win = won(t);
          return (
            <div key={t} className="el-slot" style={{ zIndex: 3 + (s.row ? 0 : 1) }}>
              {win && <div className="el-spot" style={{ left: px(s.mx - s.ms), top: px(-top), width: px(s.ms * 2), height: px(top + s.y + 8), ["--a0" as string]: S(P.R) } as CSSProperties} />}
              {win && <div className="el-pool" style={{ left: px(s.mx - s.ms * 0.8), top: px(s.y - s.ms * 0.12), width: px(s.ms * 1.6), height: px(s.ms * 0.3), ["--a0" as string]: S(P.R) } as CSSProperties} />}
              <Table x={s.tx} y={s.y} w={tw} h={th} />
              <div className="el-clip" style={{ left: px(s.tx - s.bw / 2), top: px(base - s.bh * 10.2), width: px(s.bw), height: px(s.bh * 10.2) }}>
                <div data-el-stack={t} style={{ position: "absolute", left: 0, bottom: 0 }}><Bundles n={n[t]} w={s.bw} h={s.bh} /></div></div>
              {n[t] > 0 && <svg className="el-drop" data-el-drop={t} width={N(s.bw)} height={N(s.bh)} viewBox={`0 0 ${N(s.bw)} ${N(s.bh)}`} style={{ left: px(s.tx - s.bw / 2), top: px(base - s.bh), transformOrigin: "50% 100%" }} aria-hidden>
                <rect width={N(s.bw)} height={N(s.bh)} fill="#f6f3ea" /><rect x={N(s.bw * 0.43)} width={N(s.bw * 0.075)} height={N(s.bh)} fill="#9b6a3c" /></svg>}
              <div className="el-m" style={{ left: px(s.mx - s.ms / 2), top: px(my), width: px(s.ms), ["--sd" as string]: S(0.1 + t * 0.05), ["--fx" as string]: px(-s.w * 0.2) } as CSSProperties}>
                <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodAt(t)} size={0} delay={t * 0.37} wear={ROSETTE} /></div>
              <div className={"el-pct" + (win && now >= P.R ? " win" : "")} data-el-card={t} style={{ left: px(s.tx), top: px(top0 - Z.pct * 0.9), fontSize: fs(s, Z.pct), ["--a0" as string]: S(P.C0) } as CSSProperties}>
                <span>{still ? pc[t] + "%" : "0%"}</span></div>
              <div className="el-plate" style={{ left: px(s.x), top: px(s.y + Z.plate * 0.95 * (up && k > 2 ? 1 : s.sc)), fontSize: fs(s, Z.plate), maxWidth: px(s.w * 0.94) }}>
                <FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></div>
              {!d.pending && <div className="el-tag" style={{ left: px(s.mx), top: px(tagY), fontSize: fs(s, Z.tag), ["--a0" as string]: S(win ? P.tags : P.tags + 0.25) } as CSSProperties}>
                <b>{place(d.places[t])}</b>{d.award[t] > 0 && <i data-el-aw={t}>+{d.award[t]}</i>}</div>}
            </div>); })}
        {!d.pending && <Falls g={g} top={top} at={P.R} />}
        {d.line && (() => { const C = elCards(d.line);
          /* (the most right and the least right in two boxes of their own, like the night's awards: 3 Dec, the owner) */
          if (C) return <div className={"el-cards" + (up ? " up" : "")} style={{ width: px(g.third.w), fontSize: px(g.third.fs), ["--a0" as string]: S(P.line) } as CSSProperties}>
            {C.map((c, i) => <div key={i} className={"el-card" + (c.boo ? " boo" : "")}><b>{c.t}</b><span><bdi>{c.who}</bdi></span>{c.n && <i>{c.n}</i>}</div>)}</div>;
          return <div className="el-third" style={{ width: px(g.third.w), fontSize: px(g.third.fs), ["--a0" as string]: S(P.line) } as CSSProperties}><span><bdi>{d.line}</bdi></span></div>; })()}
      </div>
      {fly}
    </div>);
}

/* the game's line ("Most right: Lea & Rita, 8 of 10. Least right: Sam, 2 of 10.", lib/minis/majority.ts) as its two
   boxes: who, and their score under it; any other line ("Everyone got 5 of 10.") stays the one band */
function elCards(line: string): { t: string; who: string; n: string | null; boo?: boolean }[] | null {
  const m = /^Most right: (.+)\. Least right: (.+)\.$/.exec(line); if (!m) return null;
  const part = (x: string) => { const k = /^(.*?),? (\d+ of \d+)$/.exec(x); return k && !/\d+ of \d+/.test(k[1]) ? { who: k[1], n: k[2] } : { who: x, n: null }; };
  return [{ t: "Most right", ...part(m[1]) }, { t: "Least right", ...part(m[2]), boo: true }];
}

/* ---------- where it goes ---------- */
/* a phone held sideways (wider than tall) gets the TV's picture */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const f = () => setW(window.innerWidth > window.innerHeight * 1.15); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return w;
}
/* the header's totals wait while the points are in the air, each rolling up as its own land (lib/dishBar.ts) */
function useTotalsHold(d: ElectionData, hold?: boolean) {
  useLayoutEffect(() => {
    if (hold || motionOff()) return;
    const P = elPlan(d), t0 = Date.now(), until = d.teams.map(() => 0);
    P.order.forEach((t, i) => { until[t] = t0 + P.land(i) * 1000; });
    setDishHold({ award: [...d.award], until });
    return () => setDishHold(null);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}

/* on the TV: under its own header (the game's, 2 teams or 3 to 8, never covered: its totals are the ones the points fly
   into), over the rest of the stage, while the result is up; EL_UNDER false: the whole stage, the header's score
   boxes on top */
export function ElectionTv({ d, sound, hold, under: under0 }: { d: ElectionData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? EL_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("el-on"); if (!under) stage.classList.add("el-full"); return () => stage.classList.remove("el-on", "el-full"); }, [stage, under]);
  useTotalsHold(d, hold);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), elSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("election", busy && !hold);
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
    <div className={"el-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <Election d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), then the phone's result
   as before (the sound only on the phone running the game: lib/sound.ts) */
export function useElectionShow(id: string | null, on: boolean, d: ElectionData | null): SceneShow {
  const secs = d ? elSecs(d) + 0.3 : 0;
  return useSceneShow("election", "qmb-el:", id, on, secs);   // (then held until Next: lib/sceneHold.ts)
}
/* with a TV, the Next on the result waits until the scene's points have landed, so a tap can't cut it short */
export function useElectionNextHold(key: string | null, d: ElectionData | null) {
  return useRevealHold(d ? key : null, d ? elSecs(d) : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones the
   points fly into); held sideways, beside the header's column, the TV's picture */
export function ElectionPhone({ d, hold, under: under0 }: { d: ElectionData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? EL_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useTotalsHold(d, hold);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("el-full"); return () => document.documentElement.classList.remove("el-full"); }, [under]);
  /* the scene's own size, and how much it's scaled to fit: upright, 360 wide; sideways, the TV's 1280 */
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="el-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><Election d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="el-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><Election d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"el-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="el-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
