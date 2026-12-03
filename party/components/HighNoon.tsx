"use client";
/* RUSSIAN ROULETTE, THE RESULT: HIGH NOON (3 Dec, the owner's pick: option A, built into the game the same day with the
   owner's note on the sketch: "the sad face is weird why did you add a black thing over his eyes…?": no soot on the
   face; a team that loses its bullet, or ends at the bottom, has the game's own sad face. 8 seconds at most, from the
   start to the points landing).
   A Wild West main street at sundown: a huge low sun, mesas and cacti, the town's wooden fronts and the water tower
   behind, a dusty street; "Russian Roulette" burnt into a plank hanging over it. Each team's mascot (the game's own
   drawing, never changed) stands in a cowboy hat with a revolver in its hand, a fence beside it with a tin can for each
   spin on its rail; its name on a plank at its feet. Three shots, a spin each, every team at once (lib/highNoon.ts has
   the clock): a can knocked flying is its points ("+3"); a miss kicks up dust and the can stays ("0"); the bullet is
   BANG: right, the gold can blown to bits ("+5"); wrong, the revolver backfires, a puff of smoke, the sad face ("−3").
   Its total over its head. Then the places: the winner gets the sheriff's star and blows the smoke off its barrel, a
   tumbleweed rolls through; each team's place and what it adds ("1st +10"), and those points fly up into its box in
   the game's own header, the most first, its mascot riding them, the box lighting up (the totals wait until then).
   Nothing in front of a mascot is in its team's colour: the planks dark wood, the cans tin, the star gold; the team's
   colour only in the writing on its plank.
   It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the
   phone's own) and its points fly into that header's totals. On the TV, the strip along the bottom stays street, for
   the game's own walk-on celebration ("Close enough!"), clear of the planks, the numbers and the mascots.
   With a TV: on the TV while the result is up (the phones as before). With no TV: on every phone for its 8 seconds,
   then the phone's result as before. Every setup, 2 to 8 teams; a phone upright: 3 or more in two rows, the back one
   smaller; held sideways, the TV's picture. Never skipped. Motion off: the last picture, still.
   Light to draw (3 Dec, the owner: "the right balance between realistic and how heavy it is to load"): the town is one
   still drawing; only transform and opacity move; no filters, no blend modes. */
import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/high-noon.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { useUnderHeader } from "./NoTv";
import { useRevealHold } from "./WatchTv";
import { useShowOn } from "@/lib/showHold";
import { setDishHold } from "@/lib/dishBar";
import { hush, playBed, playSound, Snd } from "@/lib/sound";
import { signedPts } from "@/lib/stakes";
import { hnBullet, hnFlyOrder, hnPlan, hnSecs, hnShots, hnShotsOf, type HighNoonData } from "@/lib/highNoon";
export { highNoonOfMany, highNoonOfTwo, type HighNoonData } from "@/lib/highNoon";

/* THE ONE SWITCH (as the casino's: one scene, both ways). true: the scene sits under the game's header, which stays as it
   is in every game (the default). false: the scene fills the whole screen, the town running up behind the header, and
   of the header only its score boxes stay, on top; the street and everything on it stay under the header's band. */
export const HN_UNDER = true;
/* (the screen check's page only: one screen the other way; the game never sets it) */
export const HnWay = createContext<boolean | null>(null);

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const GOOD = "var(--color-ok)", BAD = "var(--color-no)", MID = "#e8dcc4";
const tone = (v: number) => (v > 0 ? GOOD : v < 0 ? BAD : MID);
const ord = (n: number) => ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"][n] || `${n}th`;

/* ---------- where everything stands, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Z = { msc: number; can: number; tal: number; pop: number; plank: number; tag: number; sign: number };
type Slot = { t: number; x: number; y: number; w: number; sc: number; row: number };
type Geo = { W: number; H: number; up: boolean; two: boolean; Z: Z; slots: Slot[]; horizon: number; mH0: number; backY: number; floor: number;
  sign: { w: number; h: number; y: number }; tw: number };
/* the strip along the bottom of the TV kept for the walk-on celebration (its mascots, about 90 px tall) */
const WALK = 100;
function geo(W: number, H: number, k: number, up: boolean, walk: boolean, n = 3): Geo {
  const two = k === 2;
  let Z: Z, floor: number, padX: number;
  if (up) {
    Z = two ? { msc: 100, can: 20, tal: 30, pop: 20, plank: 12, tag: 16, sign: 20 } : { msc: 66, can: 12, tal: 18, pop: 13, plank: 8.5, tag: 11, sign: 18 };
    floor = H - (two ? 44 : 30); padX = 4;
  } else {
    const f = two ? clamp(H / 560, 0.75, 1.05) : clamp(H / 500, 0.75, 1.05), z0 = two ? { msc: 210, can: 40, tal: 54, pop: 36, plank: 20, tag: 26, sign: 34 } : { msc: 108, can: 19, tal: 30, pop: 20, plank: 11.5, tag: 16, sign: 30 };
    Z = Object.fromEntries(Object.entries(z0).map(([a, v]) => [a, v * f])) as Z;
    floor = H - (walk ? WALK : 8) - Z.plank * 1.8; padX = two ? (150 * W) / 1280 : 6;
  }
  const mH0 = (Z.msc * 128) / 112, rowH = mH0 * 0.94 + Z.tal * 0.5 + Z.tag * 1.7 + Z.plank * 2.2 + 8;
  const backY = up && !two ? floor - rowH : floor;
  const slots: Slot[] = [];
  /* (3 to 8 teams on a wide screen: the row fits from the first team's hat to the last team's fence, 3 Dec, the screen
     check: each team's mascot sits 0.2 of its spot left of the middle, its fence 0.24 right, as the actors draw them) */
  if (!up && !two) { const cw = Z.can * (n <= 3 ? 1 : 0.82), fw = cw * ((n <= 3 ? 1.3 : 1.15) * (n - 1) + 1) + cw * 0.6, L = Z.msc * 0.62, m = 6;
    const w = (W - 2 * m - L - fw / 2) / (k - 0.56), a = m + L + 0.2 * w;
    for (let t = 0; t < k; t++) slots.push({ t, x: a + w * t, y: floor, w, sc: 1, row: 0 }); }
  else if (!up || two) { const w = (W - padX * 2) / k; for (let t = 0; t < k; t++) slots.push({ t, x: padX + w * (t + 0.5), y: floor, w, sc: 1, row: 0 }); }
  else {
    const back = Math.ceil(k / 2), front = k - back, wb = (W - padX * 2) / back, wf = (W - padX * 2) / Math.max(front, 1);
    for (let i = 0; i < back; i++) slots.push({ t: i, x: padX + wb * (i + 0.5), y: backY, w: wb, sc: 0.86, row: 1 });
    for (let i = 0; i < front; i++) slots.push({ t: back + i, x: padX + wf * (i + 0.5), y: floor, w: wf, sc: 1, row: 0 });
  }
  const horizon = up && !two ? backY - mH0 * 0.5 : floor - mH0 * 0.6;
  const sign = up ? { w: two ? 230 : 250, h: 34, y: 22 } : { w: two ? 440 : 480, h: 56, y: 34 };
  return { W, H, up, two, Z, slots, horizon, mH0, backY, floor, sign, tw: up ? 30 : 60 };
}

/* ---------- the town at sundown: one still drawing, behind the header too (the full screen) ---------- */
function Town({ W, H, horizon, up, id }: { W: number; H: number; horizon: number; up: boolean; id: string }) {
  const m1 = up ? 0.5 : 1, sunR = up ? 70 : 150, sunX = W * 0.62, sunY = horizon - (up ? 10 : 20);
  const mesa = `M0 ${N(horizon - 40 * m1)} L${N(W * 0.08)} ${N(horizon - 40 * m1)} L${N(W * 0.1)} ${N(horizon - 70 * m1)} L${N(W * 0.24)} ${N(horizon - 72 * m1)} L${N(W * 0.27)} ${N(horizon - 30 * m1)} L${N(W * 0.7)} ${N(horizon - 26 * m1)} L${N(W * 0.73)} ${N(horizon - 88 * m1)} L${N(W * 0.84)} ${N(horizon - 90 * m1)} L${N(W * 0.87)} ${N(horizon - 36 * m1)} L${N(W)} ${N(horizon - 40 * m1)} L${N(W)} ${N(horizon)} L0 ${N(horizon)} Z`;
  const ridge = `M0 ${N(horizon - 14 * m1)} Q${N(W * 0.3)} ${N(horizon - 30 * m1)} ${N(W * 0.55)} ${N(horizon - 12 * m1)} T${N(W)} ${N(horizon - 18 * m1)} L${N(W)} ${N(horizon)} L0 ${N(horizon)} Z`;
  /* the false fronts along the far side of the street: saloon, bank, store; lit windows, a porch, swing doors */
  const bw = up ? 70 : 150, fronts: ReactNode[] = [];
  for (let x = -bw * 0.3, i = 0; x < W; x += bw * (0.95 + rnd(i) * 0.2), i++) {
    const w = bw * (0.8 + rnd(i + 3) * 0.3), h = (up ? 90 : 210) * (0.75 + rnd(i + 5) * 0.45), y = horizon - h, wood = ["#5a3320", "#6b3e22", "#4d2a1a", "#734528"][i % 4];
    fronts.push(<g key={i}>
      <rect x={N(x)} y={N(y)} width={N(w)} height={N(h)} fill={wood} /><rect x={N(x)} y={N(y)} width={N(w)} height={N(h)} fill={`url(#${id}pl)`} />
      <rect x={N(x + w * 0.15)} y={N(y + h * 0.25)} width={N(w * 0.25)} height={N(h * 0.22)} fill="#ffc46b" opacity=".85" /><rect x={N(x + w * 0.6)} y={N(y + h * 0.25)} width={N(w * 0.25)} height={N(h * 0.22)} fill="#ffc46b" opacity=".85" />
      <rect x={N(x - 4)} y={N(y + h * 0.55)} width={N(w + 8)} height={up ? 3 : 6} fill="#2e180c" />
      {[0, 1, 2, 3].map((q) => <rect key={q} x={N(x + (w * q) / 3 - 1.5)} y={N(y + h * 0.55)} width={up ? 2 : 3} height={N(h * 0.45)} fill="#2e180c" />)}
      <rect x={N(x + w * 0.38)} y={N(y + h * 0.68)} width={N(w * 0.24)} height={N(h * 0.32)} fill="#1a0d06" />
      <path d={`M${N(x + w * 0.38)} ${N(y + h * 0.72)} h${N(w * 0.11)} v${N(h * 0.16)} h${N(-w * 0.11)} Z M${N(x + w * 0.51)} ${N(y + h * 0.72)} h${N(w * 0.11)} v${N(h * 0.16)} h${N(-w * 0.11)} Z`} fill="#8a5a32" />
      <rect x={N(x)} y={N(y - 5)} width={N(w)} height="5" fill="#2e180c" /></g>);
  }
  const tx = W * (up ? 0.86 : 0.9), th = up ? 120 : 270;
  const cacti = Array.from({ length: 6 }, (_, i) => { const x = rnd(i + 30) * W, h = (up ? 18 : 36) * (0.6 + rnd(i + 31) * 0.6), y = horizon - (up ? 30 : 60) * rnd(i + 33), sw = N(h * 0.12);
    return <g key={i}><rect x={N(x - h * 0.08)} y={N(y - h)} width={N(h * 0.16)} height={N(h)} rx={N(h * 0.08)} />
      <path d={`M${N(x - h * 0.08)} ${N(y - h * 0.5)} h${N(-h * 0.2)} v${N(-h * 0.25)} M${N(x + h * 0.08)} ${N(y - h * 0.6)} h${N(h * 0.2)} v${N(-h * 0.22)}`} stroke="#3a1a24" strokeWidth={sw} fill="none" strokeLinecap="round" /></g>; });
  return (
    <svg className="hn-town" width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2b1238" /><stop offset=".45" stopColor="#a3324a" /><stop offset=".8" stopColor="#f07a3a" /><stop offset="1" stopColor="#ffc061" /></linearGradient>
        <radialGradient id={id + "su"}><stop offset="0" stopColor="#fff4c4" /><stop offset=".5" stopColor="#ffd36a" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "du"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c58a52" /><stop offset="1" stopColor="#7a4a2a" /></linearGradient>
        <radialGradient id={id + "vg"} cx=".5" cy=".55" r=".8"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></radialGradient>
        <pattern id={id + "pl"} width={up ? 6 : 10} height="10" patternUnits="userSpaceOnUse"><rect width="1" height="10" fill="#000" opacity=".25" /></pattern>
      </defs>
      <rect width={N(W)} height={N(horizon)} fill={`url(#${id}sk)`} />
      <circle cx={N(sunX)} cy={N(sunY)} r={N(sunR * 1.8)} fill={`url(#${id}su)`} opacity=".7" /><circle cx={N(sunX)} cy={N(sunY)} r={N(sunR * 0.6)} fill="#fff1c0" />
      {[0.2, 0.32, 0.44].map((f, i) => <path key={i} d={`M${N(W * (0.05 + i * 0.2))} ${N(horizon * f)} q${N(W * 0.15)} -6 ${N(W * 0.3)} 0`} stroke="#ffb27a" strokeWidth={up ? 2 : 4} opacity=".35" fill="none" />)}
      <path d={mesa} fill="#6a2d3a" /><path d={ridge} fill="#4a1f2c" />
      <g fill="#3a1a24" opacity=".8">{cacti}</g>
      <g fill="#2a1410"><rect x={N(tx - th * 0.25)} y={N(horizon - th)} width={N(th * 0.5)} height={N(th * 0.35)} rx="4" /><path d={`M${N(tx - th * 0.3)} ${N(horizon - th)} L${N(tx)} ${N(horizon - th * 1.18)} L${N(tx + th * 0.3)} ${N(horizon - th)} Z`} />
        {[-0.22, -0.07, 0.07, 0.22].map((q) => <rect key={q} x={N(tx + th * q - 2)} y={N(horizon - th * 0.65)} width="4" height={N(th * 0.65)} />)}</g>
      {fronts}
      <rect x="0" y={N(horizon)} width={N(W)} height={N(H - horizon)} fill={`url(#${id}du)`} />
      {[0, 1, 2].map((i) => <path key={i} d={`M0 ${N(horizon + (H - horizon) * (0.2 + i * 0.28))} Q${N(W / 2)} ${N(horizon + (H - horizon) * (0.24 + i * 0.28))} ${N(W)} ${N(horizon + (H - horizon) * (0.18 + i * 0.28))}`} stroke="#8a5a34" strokeWidth={up ? 2 : 4} fill="none" opacity=".45" />)}
      <rect x="0" y={N(horizon)} width={N(W)} height={N((H - horizon) * 0.25)} fill="#ffb26a" opacity=".18" />
      <rect width={N(W)} height={N(H)} fill={`url(#${id}vg)`} />
    </svg>);
}

/* what every mascot wears and holds, drawn in its body (it moves with it): a cowboy hat, a revolver in its right hand
   (kicking at each shot); the sheriff's star for the winner. (No soot on its face: the owner, 3 Dec.) */
const HAT_Y = [24, 20, 28, 24, 12, 26, 24, 26];
function Gear({ kind, kicks, star, id }: { kind: number; kicks: number[]; star: number | null; id: string }) {
  const hy = HAT_Y[((kind % 8) + 8) % 8];
  return (<>
    <defs><linearGradient id={id + "h"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8a5631" /><stop offset="1" stopColor="#5e3a20" /></linearGradient></defs>
    <g className="hn-gun" style={{ animation: kicks.map((a) => `hnKick .3s ease-out ${S(a)}`).join(", ") }}>
      <path d="M84 66 L118 58 L119 64 L92 70 Z" fill="#3a3d45" /><rect x="92" y="60" width="12" height="9" rx="3" fill="#5b606b" transform="rotate(-12 98 64)" />
      <path d="M86 61.4 L117 54.6" stroke="#9aa0ab" strokeWidth=".9" opacity=".7" />
      <path d="M84 66 L80 80 L88 81 L92 70 Z" fill="#6b3e22" /><ellipse cx="88" cy="70" rx="6.5" ry="8.5" fill="rgba(0,0,0,.35)" /></g>
    {star != null && <g className="hn-star" style={{ animationDelay: S(star) }}><path d="M50 74 L53 80 L60 80 L54.5 84 L57 91 L50 86.5 L43 91 L45.5 84 L40 80 L47 80 Z" fill="#f5c518" stroke="#7a5a00" strokeWidth="1.2" />
      <circle cx="50" cy="82.6" r="1.6" fill="#fff4c0" /></g>}
    <g>
      <path d={`M10 ${hy + 8} Q50 ${hy + 20} 90 ${hy + 8} Q94 ${hy + 14} 86 ${hy + 16} Q50 ${hy + 28} 14 ${hy + 16} Q6 ${hy + 14} 10 ${hy + 8} Z`} fill="#6b4226" stroke="#3a2212" strokeWidth="1.2" />
      <path d={`M28 ${hy + 13} Q26 ${hy - 14} 40 ${hy - 14} Q50 ${hy - 6} 60 ${hy - 14} Q74 ${hy - 14} 72 ${hy + 13} Q50 ${hy + 20} 28 ${hy + 13} Z`} fill={`url(#${id}h)`} stroke="#3a2212" strokeWidth="1.2" />
      <path d={`M28 ${hy + 7} Q50 ${hy + 14} 72 ${hy + 7}`} stroke="#2a160a" strokeWidth="3.2" fill="none" />
      <path d={`M34 ${hy - 8} Q38 ${hy - 12} 44 ${hy - 11}`} stroke="#c08a5a" strokeWidth="1.2" fill="none" opacity=".6" strokeLinecap="round" /></g>
  </>);
}

/* a tin can, its label; the bullet's can gold */
function Can({ gold, w }: { gold: boolean; w: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg width={N(w)} height={N(w * 1.35)} viewBox="0 0 20 27" aria-hidden>
      <defs><linearGradient id={"c" + id} x1="0" x2="1"><stop offset="0" stopColor={gold ? "#8a6410" : "#7d828c"} /><stop offset=".4" stopColor={gold ? "#ffe27a" : "#eef1f5"} /><stop offset="1" stopColor={gold ? "#9a7010" : "#868b95"} /></linearGradient></defs>
      <rect x="1" y="2" width="18" height="24" rx="1.5" fill={`url(#c${id})`} /><ellipse cx="10" cy="2.2" rx="9" ry="2" fill={gold ? "#fff0b0" : "#d9dde4"} stroke="#666" strokeWidth=".4" />
      {gold ? <path d="M6 14 h8" stroke="#6b4a00" strokeWidth="2" /> : <><rect x="1" y="8" width="18" height="10" fill="#efe6cf" /><rect x="1" y="11" width="18" height="3" fill="#9b3d2a" /></>}
    </svg>);
}
/* the gold can blown to bits: one drawing of its shards, flying out as one */
function Burst({ w }: { w: number }) {
  return (
    <svg width={N(w)} height={N(w)} viewBox="-50 -50 100 100" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2 + rnd(i) * 0.4, r = 26 + rnd(i + 3) * 20, x = Math.cos(a) * r, y = Math.sin(a) * r;
        return <rect key={i} x={N(x - 3)} y={N(y - 1.6)} width="6" height="3.2" rx=".6" fill={["#ffe27a", "#f5c518", "#fff4c8", "#ff9a3c"][i % 4]} transform={`rotate(${N((a * 180) / Math.PI + rnd(i + 7) * 90)} ${N(x)} ${N(y)})`} />; })}
      <circle r="13" fill="#fff6d0" opacity=".9" /><circle r="22" fill="none" stroke="#ffd84a" strokeWidth="3" opacity=".7" />
    </svg>);
}
/* a tumbleweed */
const Tumbleweed = () => (
  <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden><g fill="none" stroke="#a8814f" strokeWidth="1.4">
    {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="20" cy="20" rx={17 - (i % 3) * 3} ry={10 + (i % 4) * 2} transform={`rotate(${i * 21} 20 20)`} />)}</g></svg>);

/* the clock: what has happened by now (the moments the state changes; the motions themselves are CSS, on the same clock) */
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

/* the scene itself, W by H (the band under the header; top: the header's height over it, in the full screen); walk: the
   TV, the bottom strip kept for the walk-on celebration */
export function HighNoon({ d, W, H, top = 0, up = false, walk = false, sound, hold, sky, aim }: { d: HighNoonData; W: number; H: number; top?: number; up?: boolean; walk?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "hn" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, shots = useMemo(() => d.spins.map(hnShots), [d]), n = hnShotsOf(d), P = hnPlan(k, n);
  const g = useMemo(() => geo(W, H, k, up, walk, n), [W, H, k, up, walk, n]);
  const { Z } = g, small = up && !g.two;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const order = hnFlyOrder(d.award), maxPlace = Math.max(...d.places);
  const winner = (t: number) => d.award[t] > 0 && d.places[t] === 1;
  const sadEnd = (t: number) => d.pts[t] < 0 || (d.award[t] === 0 && d.pts[t] <= 0) || (g.two ? d.places[t] > 1 : d.places[t] === maxPlace && maxPlace > 1);
  /* when things change: each shot's aim and its hit, the places */
  const times = useMemo(() => { const x: number[] = []; for (let i = 0; i < n; i++) x.push(P.shot(i), P.hit(i) + 0.05); x.push(P.fin, P.fin + 0.2); return x; }, [k, n]);   // eslint-disable-line react-hooks/exhaustive-deps
  const now = useNow(times, still);
  const fin = now >= P.fin;
  const runAt = (t: number) => (fin ? d.pts[t] : shots[t].reduce((a, v, i) => a + (now >= P.hit(i) + 0.05 ? v : 0), 0));
  const faceAt = (t: number): { mood: Mood; sad: boolean } => {
    if (fin) { if (winner(t)) return { mood: "right", sad: false }; if (sadEnd(t)) return { mood: "idle", sad: true };
      return { mood: d.award[t] > 0 && d.places[t] <= 3 ? "yay" : "idle", sad: false }; }
    let i = -1; for (let q = 0; q < shots[t].length; q++) if (now >= P.shot(q)) i = q;
    if (i < 0) return { mood: "idle", sad: false };
    if (now < P.hit(i) + 0.05) return { mood: "think", sad: false };
    const v = shots[t][i]; return v > 0 ? { mood: "yay", sad: false } : v < 0 ? { mood: "idle", sad: true } : { mood: "idle", sad: false };
  };

  /* the sounds, where the game's sounds play: the street, the shots, the cans, the bang, the places, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, f: () => void) => ts.push(window.setTimeout(() => { try { f(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    /* (never too loud with eight at once: a sound a shot for every team together; the bang and the shot a little quieter
       than elsewhere, the can and the ricochet small, the cheer and the ride under the points landing) */
    const bed = playBed("western", P.landed + 0.4);
    for (let i = 0; i < n; i++) {
      const vs = shots.map((s) => s[i]).filter((v) => v != null), bang = vs.some(hnBullet);
      at(P.fire(i), () => playSound(bang ? "boom" : "pistol", 0, bang ? 0.75 : 0.7));
      if (bang && vs.some((v) => v !== 5 && v !== -3)) at(P.fire(i) + 0.04, () => playSound("pistol", 0, 0.45));
      if (vs.some((v) => v > 0)) { at(P.hit(i), () => playSound("can", 0, 0.8)); at(P.hit(i) + 0.12, () => Snd.coin(i * 2, 0.25)); }
      if (vs.some((v) => v === 0)) at(P.hit(i) + (vs.some((v) => v > 0) ? 0.1 : 0), () => playSound("ricochet", 0, 0.7));
    }
    const won = d.award.some((a) => a > 0);
    if (won) { at(P.fin, () => playSound("win", 0)); at(P.fin + 0.1, () => playSound("cheer", 0, 0.6)); }
    else at(P.fin, () => playSound("sad"));
    if (order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.land(0), () => Snd.point(true, 0.7)); if (order.length > 2) at(P.land(order.length - 1), () => Snd.point(true, 0.7)); }
    return () => { ts.forEach(clearTimeout); bed?.(); };
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the header's totals wait while the points are in the air, each rolling up as its own land (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (order.includes(t) ? t0 + P.land(order.indexOf(t)) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its place's tag over its mascot) and to (its total in the game's own header),
     measured a beat before they go; in px of the layer they fly in (the sky over the whole screen) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const st = root.current; if (!st) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = st.getBoundingClientRect().width / (st.offsetWidth || 1);
      order.forEach((t) => { const a = st.querySelector(`[data-hn-tag="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.75),
          ["--fu" as string]: px((Z.tag / 16) * u * (up ? 1.4 : g.two ? 0.8 : 1)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* each box in the header lights up as its points land, then is itself again */
  useEffect(() => {
    if (still || !aim) return;
    const ts = order.map((t, i) => window.setTimeout(() => {
      const el = aim(t) as HTMLElement | null, box = (el?.closest(".hud-team, .hs") ?? el) as HTMLElement | null; if (!box || typeof box.animate !== "function") return;
      const c = "rgba(61,220,132,.95)";
      box.animate([{ boxShadow: "0 0 0 0 rgba(0,0,0,0)" }, { boxShadow: `0 0 0 3px ${c}, 0 0 28px 8px ${c}`, offset: 0.18 }, { boxShadow: `0 0 0 2px ${T[t].color}, 0 0 18px 4px ${T[t].color}`, offset: 0.6 },
        { boxShadow: "0 0 0 0 rgba(0,0,0,0)" }], { duration: 1400, easing: "ease-out" });
      el?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.25 }, { transform: "scale(1)" }], { duration: 600, easing: "cubic-bezier(.3,1.5,.5,1)" });
    }, P.land(i) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = T.map((x, t) => `${x.name}: ${signedPts(d.pts[t])} (${d.spins[t].map(signedPts).join(", ")})${d.award[t] > 0 ? `, ${ord(d.places[t])}, +${d.award[t]}` : ""}`).join(". ");
  const cls = "hn" + (up ? " up" : " wide") + (g.two ? " two" : " many") + (still ? " still" : "");

  const fly = still || !sky ? null : createPortal(
    <div className={"hn-sky" + (up ? " up" : "")} aria-hidden>{order.map((t, i) => (
      <div key={t} className={"hn-fly" + (i === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(i)), ["--dur" as string]: S(P.ride), ["--c" as string]: T[t].color, ...aimAt[t] } as CSSProperties}>
        <i className="hn-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i><b>+{d.award[t]}</b></div>))}</div>, sky);

  /* each team's things */
  const actors = g.slots.map((s) => {
    const t = s.t, sc = s.sc, size = Z.msc * sc, mH = (size * 128) / 112, two = g.two, fz = small ? 1 : sc;
    const mx = s.x - s.w * (two ? 0.14 : 0.2), y = s.y, my = y - mH * 0.94;
    const sh = shots[t], nn = sh.length, cw = Z.can * sc * (nn <= 3 ? 1 : 0.82), sp = nn <= 3 ? 1.3 : 1.15;
    const fx = s.x + s.w * 0.24, fh = mH * 0.48, rail = y - fh, fw = cw * (sp * (nn - 1) + 1) + cw * 0.6;
    const gun: [number, number] = [mx - size / 2 + (124 / 112) * size, my + (63 / 128) * mH];
    const fs = Z.pop * fz, kind = mascotOf(picks, t), face = faceAt(t), z = (q: number) => q - s.row * 3, win = winner(t);
    return (
      <div key={t} className="hn-team">
        {/* the fence beside it, its cans on the rail */}
        <svg className="hn-fence" width={N(fw)} height={N(fh + 4)} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ left: px(fx - fw / 2), top: px(rail - 3), zIndex: z(4) }} aria-hidden>
          <rect x="6" y="0" width="9" height="100" fill="#5a3a22" /><rect x="85" y="0" width="9" height="100" fill="#5a3a22" />
          <rect x="0" y="2" width="100" height="12" fill="#7a5232" /><rect x="0" y="45" width="100" height="10" fill="#6b462a" /><ellipse cx="50" cy="99" rx="54" ry="3" fill="rgba(0,0,0,.35)" /></svg>
        {sh.map((v, q) => { const cx = fx + (q - (nn - 1) / 2) * cw * sp, cy = rail - cw * 0.7, a = P.hit(q), gold = hnBullet(v) && q < 5;
          const kindCls = v > 0 ? (v === 5 ? " pop" : " off") : v < 0 ? " dim" : " wob";
          /* (a can knocked flying, and the gold can's shards, are gone by the places: off the page, not just out of sight) */
          const gone = v > 0 && now >= P.fin;
          return (<div key={"c" + q}>
            {!gone && <div className={"hn-can" + kindCls} style={{ left: px(cx - cw / 2), top: px(rail - cw * 1.35), zIndex: z(5), ["--a" as string]: S(a), ["--dx" as string]: px(cw * (1.4 + rnd(t + q) * 0.6)), ["--up" as string]: px(-cw * 2.4) } as CSSProperties}><Can gold={gold} w={cw} /></div>}
            {v === 5 && !gone && <div className="hn-burst" style={{ left: px(cx - cw * 2), top: px(cy - cw * 2), width: px(cw * 4), height: px(cw * 4), zIndex: z(6), ["--a" as string]: S(a) } as CSSProperties}><Burst w={cw * 4} /></div>}
            {v === 0 && <div className="hn-dust" style={{ left: px(cx - cw), top: px(cy - cw * 1.2), width: px(cw * 2), height: px(cw * 1.4), zIndex: z(3), ["--a" as string]: S(a) } as CSSProperties} />}
            {v < 0 && <div className="hn-smk" style={{ left: px(gun[0] - size * 0.2), top: px(gun[1] - size * 0.28), width: px(size * 0.42), height: px(size * 0.36), zIndex: z(13), ["--a" as string]: S(a - 0.1) } as CSSProperties} />}
            {hnBullet(v) && <div className="hn-bang" style={{ left: px(mx), top: px(my + mH * 0.52), fontSize: px(fs * 1.05), zIndex: 15, ["--a" as string]: S(P.fire(q) - 0.02) } as CSSProperties}>BANG!</div>}
            <div className="hn-pop" style={{ left: px(cx), top: px(cy - cw * 1.6), fontSize: px(fs), color: tone(v), zIndex: 16, ["--a" as string]: S(a) } as CSSProperties}>{signedPts(v)}</div>
          </div>); })}
        {/* the mascot, in its hat, its revolver in its hand */}
        <div className="hn-m" style={{ left: px(mx - size / 2), top: px(my), width: px(size), zIndex: z(5), ["--sd" as string]: S(0.1 + t * 0.05), ["--fx" as string]: px(-s.w * 0.3) } as CSSProperties}>
          <Mascot kind={kind} color={T[t].color} mood={face.mood} className={face.sad ? "sad" : undefined} size={0} delay={t * 0.37}
            wear={<Gear kind={kind} kicks={sh.map((_, q) => P.fire(q))} star={win ? P.fin : null} id={id + "g" + t} />} /></div>
        {/* the muzzle flash, a shot at a time */}
        <div className="hn-flash" style={{ left: px(gun[0] - fs), top: px(gun[1] - fs), width: px(fs * 2), height: px(fs * 2), zIndex: 14, animation: sh.map((_, q) => `hnFlash .22s ease-out ${S(P.fire(q))}`).join(", ") }} />
        {/* the winner blows the smoke off its barrel */}
        {win && [0, 1, 2].map((q) => <div key={"w" + q} className="hn-curl" style={{ left: px(gun[0] - size * 0.08), top: px(gun[1] - size * 0.12), width: px(size * 0.16), height: px(size * 0.16), zIndex: 13, ["--a" as string]: S(P.fin + 0.3 + q * 0.3), ["--dy" as string]: px(-size * 0.45), ["--dx" as string]: px(size * 0.05) } as CSSProperties} />)}
        {/* its name on a plank at its feet */}
        <div className="hn-plank" style={{ left: px(s.x), top: px(y + Z.plank * 0.95), fontSize: px(Z.plank * fz), maxWidth: px(s.w * 0.94), zIndex: z(9) }}>
          <FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></div>
        {/* its total over its head, and at the end its place and what it adds */}
        <div className={"hn-tal" + (fin ? " fin" : "")} style={{ left: px(mx), top: px(my + mH * 0.02 - Z.tal * 0.3), fontSize: px(Z.tal * fz), color: now < P.hit(0) ? MID : tone(runAt(t)), zIndex: 12, ["--dn" as string]: px(Z.tal * 0.5) } as CSSProperties}>
          <span key={runAt(t) + ":" + fin}>{signedPts(runAt(t))}</span></div>
        {d.award[t] > 0 && <div className="hn-tag" data-hn-tag={t} style={{ left: px(mx), top: px(my - Z.tal * 0.75), fontSize: px(Z.tag * fz), zIndex: 14, ["--a" as string]: S(P.fin + 0.1 + (win ? 0 : 0.2)) } as CSSProperties}>
          <b>{ord(d.places[t])}</b><i>+{d.award[t]}</i></div>}
      </div>);
  });

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      <Town W={W} H={top + H} horizon={top + g.horizon} up={up} id={id + "t"} />
      <div className="hn-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the sign over the street: the game's name burnt into a plank, hanging on two chains */}
        <div className="hn-sign" style={{ left: px(W / 2 - g.sign.w / 2), top: px(g.sign.y - g.sign.h / 2), width: px(g.sign.w), height: px(g.sign.h), ["--ch" as string]: px(top + g.sign.y) } as CSSProperties}>
          <svg width={N(g.sign.w)} height={N(g.sign.h)} viewBox={`0 0 ${N(g.sign.w)} ${N(g.sign.h)}`} aria-hidden>
            <path d={`M${N(g.sign.w * 0.15)} 0 L${N(g.sign.w * 0.2)} ${N(-top - g.sign.y)} M${N(g.sign.w * 0.85)} 0 L${N(g.sign.w * 0.8)} ${N(-top - g.sign.y)}`} stroke="#2a2a2a" strokeWidth="2" strokeDasharray="4 2" />
            <rect x="0" y="0" width={N(g.sign.w)} height={N(g.sign.h)} rx="4" fill="#6b3e22" stroke="#2a160a" strokeWidth="3" />
            <path d={`M4 ${N(g.sign.h * 0.35)} H${N(g.sign.w - 4)} M4 ${N(g.sign.h * 0.7)} H${N(g.sign.w - 4)}`} stroke="#4a2814" strokeWidth="1.5" />
            <circle cx="10" cy={N(g.sign.h / 2)} r="2.5" fill="#2a160a" /><circle cx={N(g.sign.w - 10)} cy={N(g.sign.h / 2)} r="2.5" fill="#2a160a" /></svg>
          <span style={{ fontSize: px(g.sign.h * 0.56), maxWidth: px(g.sign.w - 24) }}><FitLine min={0.5}>Russian Roulette</FitLine></span>
        </div>
        {/* a tumbleweed rolls through as the places come up */}
        <div className="hn-tumble" style={{ left: px(-g.tw), top: px(g.backY - g.tw * 0.9), width: px(g.tw), height: px(g.tw), ["--dx" as string]: px(W + g.tw * 2), ["--a" as string]: S(P.fin - 0.3) } as CSSProperties}><Tumbleweed /></div>
        {actors}
      </div>
      {fly}
    </div>);
}

/* ---------- where it goes ---------- */
/* a phone held sideways (wider than tall) gets the TV's picture */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const f = () => setW(window.innerWidth > window.innerHeight * 1.15); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return w;
}

/* on the TV: under its own header (the game's, 2 teams or 3 to 8, never covered: its totals are the ones the points fly
   into), over the rest of the stage, while the result is up; HN_UNDER false: the whole stage, the header's score boxes
   on top */
export function HighNoonTv({ d, sound, hold, under: under0 }: { d: HighNoonData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(HnWay), under = under0 ?? way ?? HN_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("hn-on"); if (!under) stage.classList.add("hn-full"); return () => stage.classList.remove("hn-on", "hn-full"); }, [stage, under]);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), hnSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("highNoon", busy && !hold);
  useLayoutEffect(() => {
    if (!stage) return;
    const bar = stage.querySelector<HTMLElement>(".hud");
    const m = () => { const s = stage.getBoundingClientRect(), k = s.height / (stage.offsetHeight || s.height) || 1; setTop(bar ? Math.max(0, Math.round((bar.getBoundingClientRect().bottom - s.top) / k)) : 0); };
    m(); if (!bar || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect();
  }, [stage]);
  const SH = stage?.offsetHeight || 720, SW = stage?.offsetWidth || 1280;
  return <span ref={setAnchor} hidden>{stage && top != null && createPortal(
    <div className={"hn-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <HighNoon d={d} W={SW} H={SH - top} top={under ? 0 : top} walk sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), for its 8 seconds, then
   the phone's result as before (the sound only on the phone running the game: lib/sound.ts) */
export function useHighNoonShow(id: string | null, on: boolean, d: HighNoonData | null) {
  const [show, setShow] = useState(false);
  const secs = d ? hnSecs(d) + 0.3 : 0;
  useLayoutEffect(() => {
    if (!on) { setShow(false); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem("qmb-hn:" + id) === "1"; sessionStorage.setItem("qmb-hn:" + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = window.setTimeout(() => setShow(false), secs * 1000);
    return () => clearTimeout(t);
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("highNoon", show);   // (never cut short: lib/showHold.ts)
  return show;
}
/* with a TV, the Next on the result waits until the points have landed, so a tap can't cut it short */
export function useHighNoonNextHold(key: string | null, d: HighNoonData | null) {
  return useRevealHold(d ? key : null, d ? hnSecs(d) : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones the
   points fly into); held sideways, beside the header's column, the TV's picture */
export function HighNoonPhone({ d, hold, under: under0 }: { d: HighNoonData; hold?: boolean; under?: boolean }) {
  const way = useContext(HnWay), under = under0 ?? way ?? HN_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("hn-full"); return () => document.documentElement.classList.remove("hn-full"); }, [under]);
  /* the scene's own size, and how much it's scaled to fit: upright, 360 wide; sideways, the TV's 1280 */
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = clamp((1280 * (size.h - topPx)) / size.w, 440, 1200), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="hn-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><HighNoon d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = clamp((360 * (size.h - topPx)) / size.w, 480, 840), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="hn-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><HighNoon d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"hn-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="hn-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
