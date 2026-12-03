"use client";
/* DROP THE PIN, THE RESULT: THE SKYDIVE (3 Dec, the owner's pick: option 2, "the idea is perfect.. execution not so
   much... the plane doesnt look nice at all. the background is good but not great", so the art is drawn again: a proper
   jump plane, a deeper airfield).
   A sunny airfield: a deep blue sky with a sun and shaded clouds, hazy hills and a tree line, the runway, an arched
   hangar and the tower, bunting over the crowd behind its rope, mown stripes on the grass, a windsock, and a giant red
   and white target painted on the grass. The jump plane (high wing, its door open, the propeller a blur) comes over
   and the teams jump, the last place first, the winner last; each canopy opens over its mascot and they glide down onto
   the target, the closer the team was the nearer the middle (lib/pinNight.ts: the clock). Each lands in a puff of dust,
   its number over its head (green, with a "+": 2 teams, the landmarks it took; 3 to 8, its points), its place at its
   feet (1st, 2nd…), its name on its plate. The winner lands dead in the middle: the bull lights up, a giant map pin
   drops in beside it, the crowd cheers; then each team's points fly into its total in the game's own header.
   Nothing in front of a mascot is in its team's colour: its canopy over its head, its harness dark. It never draws
   scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the phone's own).
   The TV keeps the bottom strip clear for the game's walk-on celebration. With a TV: on the TV while the result is up.
   With no TV: on every phone, then the phone's result. Every setup, 2 to 8 teams (a phone upright with 3 or more: two
   rows on the target; with 5 or more, each team's letter for its name, as the phone's header shows them); held
   sideways, the TV's picture. Never skipped. Motion off: the last picture, still. Only transform and opacity move. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/pin-night.css";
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
import { pnPlan, pnSecs, type PinNightData } from "@/lib/pinNight";
export { pinOfMany, pinOfTwo, type PinNightData } from "@/lib/pinNight";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const PN_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)

type Z = { m: number; can: number; num: number; plc: number; lab: number; f: number };
type Spot = { x: number; y: number; sc: number; w: number };

function geo(W: number, H: number, d: PinNightData, up: boolean) {
  const k = d.teams.length, two = k === 2, P = pnPlan(d);
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08);
  const Z: Z = up ? (two ? { m: 84, can: 118, num: 26, plc: 11, lab: 11, f } : { m: 50, can: 70, num: 16, plc: 9, lab: 9, f })
    : two ? { m: 120 * f, can: 172 * f, num: 40 * f, plc: 15 * f, lab: 16 * f, f } : k <= 4 ? { m: 92 * f, can: 132 * f, num: 30 * f, plc: 13 * f, lab: 13 * f, f } : { m: 72 * f, can: 102 * f, num: 24 * f, plc: 11 * f, lab: 11 * f, f };
  const hz = up ? H * 0.27 : H * 0.3;
  const tc = { x: W / 2, y: up ? (two ? H * 0.66 : H * 0.62) : Math.max(H * 0.56, H - WALK_ROOM - 6 - Z.plc * 2.6 - Z.lab * 1.9) };
  const rx = up ? W * 0.47 : W * (two ? 0.36 : 0.43), ry = up ? (two ? H * 0.11 : H * 0.15) : H * 0.14;
  const spot: Spot[] = [];
  if (!(up && !two)) {
    const step = Math.min(up ? 140 : two ? 300 * f : 170 * f, (W - 20) / (k + (k % 2 ? 0 : 1)));
    const firsts = P.firsts;
    P.rank.forEach((t, i) => {
      if (firsts.length > 1 && d.places[t] === 1) { const j = firsts.indexOf(t); spot[t] = { x: tc.x + (j - (firsts.length - 1) / 2) * step, y: tc.y, sc: 1, w: step }; return; }
      const off = firsts.length > 1 ? i - firsts.length + 1 : i, side = off % 2 ? -1 : 1, dd = Math.ceil(off / 2) + (firsts.length > 1 ? (firsts.length - 1) / 2 : 0);
      spot[t] = { x: tc.x + side * dd * step, y: tc.y, sc: 1, w: step };
    });
  } else {
    /* (a phone upright, 3 to 8 teams: the nearest three on the front row, the rest behind them) */
    const fr = P.rank.slice(0, 3), bk = P.rank.slice(3), fx = [0, -1, 1], bx = [0, -1, 1, -2, 2];
    /* (the rows far enough apart that a front number never meets a plate behind it: the screen check, 3 Dec) */
    fr.forEach((t, i) => (spot[t] = { x: tc.x + fx[i] * 112, y: tc.y + 62, sc: 1, w: 108 }));
    bk.forEach((t, i) => (spot[t] = { x: tc.x + bx[i] * 70, y: tc.y - 52, sc: 0.84, w: 68 }));
  }
  return { k, two, f, Z, hz, tc, rx, ry, spot, letters: up && k > 4 };
}

/* ---------- the airfield, one still picture ---------- */
function Cloud({ x, y, w, o = 1 }: { x: number; y: number; w: number; o?: number }) {
  const puffs = [[-0.36, 0.06, 0.22], [-0.14, -0.1, 0.3], [0.14, -0.16, 0.34], [0.38, 0.02, 0.24], [0.02, 0.06, 0.28]];
  return (<g opacity={o}>
    {puffs.map(([dx, dy, r], i) => <circle key={"s" + i} cx={N(x + dx * w)} cy={N(y + dy * w + w * 0.06)} r={N(r * w)} fill="#c9d9ec" />)}
    {puffs.map(([dx, dy, r], i) => <circle key={"w" + i} cx={N(x + dx * w)} cy={N(y + dy * w)} r={N(r * w)} fill="#fff" />)}
  </g>);
}

function Field({ W, H, top, g, id }: { W: number; H: number; top: number; g: ReturnType<typeof geo>; id: string }) {
  const BH = top + H, hz = top + g.hz, up = W < 500, f = g.f, u = up ? 0.42 : f;
  /* the hills, far and near; the tree line along the horizon */
  const far = `M0 ${N(hz - 30 * u)} Q${N(W * 0.16)} ${N(hz - 78 * u)} ${N(W * 0.34)} ${N(hz - 40 * u)} T${N(W * 0.66)} ${N(hz - 54 * u)} T${N(W)} ${N(hz - 36 * u)} V${N(hz)} H0 Z`;
  const near = `M0 ${N(hz - 14 * u)} Q${N(W * 0.22)} ${N(hz - 40 * u)} ${N(W * 0.46)} ${N(hz - 18 * u)} T${N(W * 0.86)} ${N(hz - 24 * u)} T${N(W * 1.1)} ${N(hz - 12 * u)} V${N(hz)} H0 Z`;
  const trees: ReactNode[] = [];
  for (let x = -6, i = 0; x < W + 10; i++) { const r = (up ? 5 : 11 * f) * (0.75 + rnd(i + 40) * 0.6); trees.push(<circle key={i} cx={N(x)} cy={N(hz - r * 0.55)} r={N(r)} fill={i % 3 ? "#3d7440" : "#356a3a"} />); x += r * 1.25; }
  /* the hangar (left) and the tower (right) */
  const hgW = up ? 96 : 250 * f, hgH = hgW * 0.42, hgX = up ? 8 : W * 0.05, hgY = hz + (up ? 4 : 8 * f);
  const ribs: ReactNode[] = []; for (let i = 1; i < 14; i++) { const x = (hgW * i) / 14, yy = hgY - hgH * Math.sqrt(1 - Math.pow((x - hgW / 2) / (hgW / 2), 2)); ribs.push(<path key={i} d={`M${N(hgX + x)} ${N(yy)} V${N(hgY - hgH * 0.32)}`} stroke="#9aa3b4" strokeWidth={up ? 0.6 : 1.2} />); }
  const twX = up ? W - 30 : W * 0.88, twH = up ? 40 : 110 * f, twW = up ? 9 : 22 * f;
  /* the crowd behind the rope (bodies and heads, a few waving), the bunting over it */
  const cy = hz + (up ? 13 : 30 * f), people: ReactNode[] = [];
  const skin = ["#f1c9a5", "#d9a47a", "#a66a43", "#7a4a2a", "#f5d6bc"], tops = ["#3a6ab8", "#c2452e", "#f5c518", "#2f8a4a", "#ffffff", "#8a4bd6", "#ef7b2a", "#1d2340"];
  for (let x = up ? 4 : 10, i = 0; x < W; i++) {
    const s = (up ? 0.45 : 1 * f) * (0.85 + rnd(i + 300) * 0.3), bx = x, inHangar = bx > hgX - 6 && bx < hgX + hgW + 6;
    if (!inHangar) people.push(<g key={i} className={"pn-fan" + (i % 4 === 1 ? " wave" : "")} style={{ ["--d" as string]: S(0.32 + rnd(i) * 0.3), ["--dl" as string]: S(-rnd(i + 3)) } as CSSProperties}>
      <rect x={N(bx - 5 * s)} y={N(cy - 15 * s)} width={N(10 * s)} height={N(15 * s)} rx={N(4 * s)} fill={tops[i % tops.length]} />
      <circle cx={N(bx)} cy={N(cy - 19 * s)} r={N(4.2 * s)} fill={skin[i % skin.length]} />
      {i % 4 === 1 && <path d={`M${N(bx + 4 * s)} ${N(cy - 13 * s)} L${N(bx + 8 * s)} ${N(cy - 24 * s)}`} stroke={skin[i % skin.length]} strokeWidth={N(2.4 * s)} strokeLinecap="round" />}
    </g>);
    x += (up ? 6.5 : 14 * f) * (0.9 + rnd(i + 7) * 0.25);
  }
  const flags: ReactNode[] = []; const by0 = cy - (up ? 22 : 50 * f), bx0 = hgX + hgW + 10, bx1 = twX - twW;
  for (let i = 0, n = Math.max(4, Math.floor((bx1 - bx0) / (up ? 12 : 26 * f))); i < n; i++) { const x = bx0 + ((bx1 - bx0) * (i + 0.5)) / n, sag = Math.sin(((i + 0.5) / n) * Math.PI) * (up ? 4 : 10 * f), y = by0 + sag, s = up ? 4 : 9 * f;
    flags.push(<path key={i} d={`M${N(x - s)} ${N(y)} L${N(x + s)} ${N(y)} L${N(x)} ${N(y + s * 1.5)} Z`} fill={["#e23a3a", "#f5c518", "#2f7fd8", "#ffffff", "#2f8a4a"][i % 5]} />); }
  /* the grass: mown stripes towards the horizon; the runway along the far side */
  const stripes: ReactNode[] = []; const nS = up ? 9 : 14;
  for (let i = 0; i < nS; i += 2) { const a = W / 2 + (i / nS - 0.5) * W * 0.5, b = W / 2 + ((i + 1) / nS - 0.5) * W * 0.5, c = W / 2 + ((i + 1) / nS - 0.5) * W * 3.2, dd = W / 2 + (i / nS - 0.5) * W * 3.2;
    stripes.push(<path key={i} d={`M${N(a)} ${N(cy + 2)} L${N(b)} ${N(cy + 2)} L${N(c)} ${N(BH)} L${N(dd)} ${N(BH)} Z`} fill="#fff" opacity=".055" />); }
  const sun = { x: W * (up ? 0.82 : 0.86), y: top + (up ? 26 : 40 * f), r: up ? 16 : 34 * f };
  return (
    <svg className="pn-field" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f6fd1" /><stop offset=".65" stopColor="#6fb4ee" /><stop offset="1" stopColor="#cfe9fb" /></linearGradient>
        <radialGradient id={id + "sun"}><stop offset="0" stopColor="#fffbe6" /><stop offset=".25" stopColor="#fff3b8" stopOpacity=".95" /><stop offset=".6" stopColor="#ffe9a0" stopOpacity=".25" /><stop offset="1" stopColor="#ffe9a0" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "gr"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8ccc63" /><stop offset=".45" stopColor="#5fae45" /><stop offset="1" stopColor="#3d8a33" /></linearGradient>
        <linearGradient id={id + "hg"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#eef1f6" /><stop offset="1" stopColor="#b8c0cd" /></linearGradient>
        <linearGradient id={id + "dr"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a1f2a" /><stop offset="1" stopColor="#3a4152" /></linearGradient>
        <radialGradient id={id + "vg"} cx="50%" cy="40%" r="75%"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0a2a10" stopOpacity=".28" /></radialGradient>
      </defs>
      <rect width={N(W)} height={N(hz)} fill={`url(#${id}sk)`} />
      <circle cx={N(sun.x)} cy={N(sun.y)} r={N(sun.r * 4)} fill={`url(#${id}sun)`} /><circle cx={N(sun.x)} cy={N(sun.y)} r={N(sun.r)} fill="#fffbe9" />
      {Array.from({ length: up ? 4 : 7 }, (_, i) => <Cloud key={i} x={rnd(i + 12) * W} y={top + (hz - top) * (0.18 + rnd(i + 13) * 0.5)} w={(up ? 46 : 120 * f) * (0.6 + rnd(i + 14) * 0.7)} o={0.9 + rnd(i) * 0.1} />)}
      <path d={far} fill="#9cc0d8" /><path d={near} fill="#7fa98e" />{trees}
      <rect x="0" y={N(hz)} width={N(W)} height={N(BH - hz)} fill={`url(#${id}gr)`} />
      {/* the runway, along the far side of the field, its centre line */}
      <rect x="0" y={N(hz + 1)} width={N(W)} height={up ? 4 : 9 * f} fill="#7d838e" />
      <path d={`M0 ${N(hz + 1 + (up ? 2 : 4.5 * f))} H${N(W)}`} stroke="#f4f4f4" strokeWidth={up ? 0.8 : 1.6} strokeDasharray={up ? "8 7" : "22 18"} />
      {/* the hangar: its curved roof in ribs, its door open */}
      <path d={`M${N(hgX)} ${N(hgY)} V${N(hgY - hgH * 0.3)} A${N(hgW / 2)} ${N(hgH)} 0 0 1 ${N(hgX + hgW)} ${N(hgY - hgH * 0.3)} V${N(hgY)} Z`} fill={`url(#${id}hg)`} stroke="#8a93a5" strokeWidth={up ? 0.8 : 1.5} />
      {ribs}
      <rect x={N(hgX + hgW * 0.16)} y={N(hgY - hgH * 0.56)} width={N(hgW * 0.68)} height={N(hgH * 0.56)} fill={`url(#${id}dr)`} />
      <path d={`M${N(hgX + hgW * 0.3)} ${N(hgY - hgH * 0.16)} l${N(hgW * 0.4)} 0 l${N(-hgW * 0.05)} ${N(-hgH * 0.06)} l${N(-hgW * 0.3)} 0 Z`} fill="#c9ced8" opacity=".55" />
      {/* the tower */}
      <rect x={N(twX - twW / 2)} y={N(hz - twH)} width={N(twW)} height={N(twH)} fill="#e6e9ef" stroke="#a7aebb" strokeWidth={up ? 0.6 : 1.2} />
      <path d={`M${N(twX - twW * 1.15)} ${N(hz - twH)} L${N(twX + twW * 1.15)} ${N(hz - twH)} L${N(twX + twW * 0.95)} ${N(hz - twH - twW * 0.9)} L${N(twX - twW * 0.95)} ${N(hz - twH - twW * 0.9)} Z`} fill="#4a8fd0" stroke="#2c4a6e" strokeWidth={up ? 0.6 : 1.2} />
      <rect x={N(twX - twW * 1.2)} y={N(hz - twH - twW * 1.1)} width={N(twW * 2.4)} height={N(twW * 0.22)} fill="#2c3240" />
      <path d={`M${N(twX)} ${N(hz - twH - twW * 1.1)} v${N(-twW * 0.9)}`} stroke="#2c3240" strokeWidth={up ? 0.8 : 1.6} /><circle cx={N(twX)} cy={N(hz - twH - twW * 2)} r={up ? 1.2 : 2.4} fill="#e23a3a" />
      {/* the bunting, the crowd, the rope and its posts */}
      <path d={`M${N(bx0)} ${N(by0)} Q${N((bx0 + bx1) / 2)} ${N(by0 + (up ? 8 : 20 * f))} ${N(bx1)} ${N(by0)}`} stroke="#fff" strokeWidth={up ? 0.6 : 1.2} fill="none" />{flags}
      {people}
      <path d={`M0 ${N(cy - (up ? 4 : 9 * f))} H${N(W)}`} stroke="#fff" strokeWidth={up ? 1 : 2} />
      {Array.from({ length: up ? 8 : 16 }, (_, i) => <rect key={i} x={N(((i + 0.5) / (up ? 8 : 16)) * W - 1)} y={N(cy - (up ? 6 : 12 * f))} width={up ? 1.5 : 3} height={up ? 7 : 14 * f} fill="#f2efe6" />)}
      {stripes}
      <rect x="0" y={N(hz)} width={N(W)} height={N(BH - hz)} fill={`url(#${id}vg)`} />
    </svg>);
}

/* the target painted on the grass, its rings, the bull (it lights up for the winner) */
function Target({ g, id }: { g: ReturnType<typeof geo>; id: string }) {
  const { tc, rx, ry } = g, n = 6, rings: ReactNode[] = [];
  for (let i = n; i >= 1; i--) rings.push(<ellipse key={i} cx={N(tc.x)} cy={N(tc.y)} rx={N((rx * i) / n)} ry={N((ry * i) / n)} fill={i % 2 ? "#dc3434" : "#f7f2e4"} />);
  return (<svg className="pn-tgt" width="100%" height="100%" aria-hidden style={{ overflow: "visible" }}>
    <defs><radialGradient id={id + "tg"} cx="50%" cy="40%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></radialGradient></defs>
    <ellipse cx={N(tc.x)} cy={N(tc.y + ry * 0.05)} rx={N(rx * 1.035)} ry={N(ry * 1.06)} fill="#2a6024" opacity=".5" />
    {rings}
    <ellipse cx={N(tc.x)} cy={N(tc.y)} rx={N(rx)} ry={N(ry)} fill={`url(#${id}tg)`} />
    <ellipse cx={N(tc.x)} cy={N(tc.y)} rx={N(rx / 13)} ry={N(ry / 13)} fill="#f5c518" stroke="#b8860b" strokeWidth="1.5" />
  </svg>);
}

/* the jump plane: a high-wing utility plane, white with a red and navy stripe, its door open, the propeller a blur */
export function Plane({ w, id }: { w: number; id: string }) {
  return (
    <svg width={N(w)} height={N(w * 0.42)} viewBox="0 0 240 100" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <linearGradient id={id + "pb"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#eef1f6" /><stop offset="1" stopColor="#b9c2d0" /></linearGradient>
        <linearGradient id={id + "pw"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f7f9fc" /><stop offset="1" stopColor="#c3cad6" /></linearGradient>
        <linearGradient id={id + "pg"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#7fb2e6" /><stop offset=".5" stopColor="#2a4f80" /><stop offset="1" stopColor="#16243a" /></linearGradient>
        <radialGradient id={id + "pp"} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#c9ced8" stopOpacity=".55" /><stop offset=".8" stopColor="#c9ced8" stopOpacity=".18" /><stop offset="1" stopColor="#c9ced8" stopOpacity="0" /></radialGradient>
      </defs>
      {/* the far wing (behind the body), the tailplane */}
      <path d="M118 30 L190 28 L196 31 L120 34 Z" fill="#a9b2c1" />
      <path d="M10 47 L44 45 L46 50 L12 52 Z" fill="#b6bfcd" stroke="#7d8798" strokeWidth="1" />
      {/* the fin, its red tip */}
      <path d="M22 46 L8 14 Q8 9 14 10 L22 11 L46 42 Z" fill={`url(#${id}pw)`} stroke="#7d8798" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 14 Q8 9 14 10 L22 11 L26 17 L11 20 Z" fill="#dc3434" />
      {/* the body */}
      <path d="M16 48 Q18 42 34 41 L100 36 Q150 33 190 36 Q212 38 222 50 Q214 62 190 65 L104 68 Q60 67 32 58 Q18 54 16 48 Z" fill={`url(#${id}pb)`} stroke="#7d8798" strokeWidth="1.6" strokeLinejoin="round" />
      {/* the stripe: red over navy, along the body */}
      <path d="M30 51 Q110 54 214 46 L218 50 Q112 61 33 56 Z" fill="#dc3434" />
      <path d="M33 56 Q112 61 218 50 L219 53 Q112 65 37 59 Z" fill="#1f3a8a" />
      {/* the engine's cowling, the spinner, the propeller's blur */}
      <path d="M200 38 Q218 40 224 50 Q218 61 200 63 Z" fill="#1f3a8a" />
      <path d="M206 42 L214 44" stroke="#4a6bc4" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="227" cy="50" rx="5" ry="6" fill="#dc3434" stroke="#8a1a1a" strokeWidth="1" />
      <ellipse cx="231" cy="50" rx="4" ry="30" fill={`url(#${id}pp)`} />
      <g className="pn-prop"><rect x="229.5" y="22" width="3" height="56" rx="1.5" fill="#3a3f4a" opacity=".55" /></g>
      {/* the windscreen and the cabin's windows */}
      <path d="M176 37 Q194 37 204 45 L182 46 Z" fill={`url(#${id}pg)`} stroke="#2c3240" strokeWidth="1" />
      {[150, 132].map((x) => <rect key={x} x={x} y="40" width="14" height="9" rx="3" fill={`url(#${id}pg)`} stroke="#2c3240" strokeWidth="1" />)}
      {/* the jump door, open: the dark cabin, the door slid back along the body */}
      <rect x="98" y="39" width="22" height="25" rx="2" fill="#141a26" stroke="#5a6274" strokeWidth="1.2" />
      <rect x="100" y="41" width="18" height="6" rx="1" fill="#2a3346" />
      <rect x="76" y="40" width="20" height="24" rx="2" fill="#dfe4ec" stroke="#8a93a5" strokeWidth="1" opacity=".95" />
      <text x="50" y="50" fontFamily="Anton, Impact, sans-serif" fontSize="8" fill="#1f3a8a" letterSpacing=".5">QMB</text>
      {/* the near wing over the cabin, its strut down to the body */}
      <path d="M100 33 L198 30 Q206 31 202 35 L104 38 Q96 36 100 33 Z" fill={`url(#${id}pw)`} stroke="#7d8798" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M196 30 Q206 31 202 35 L194 35 Z" fill="#dc3434" />
      <path d="M160 37 L150 62" stroke="#7d8798" strokeWidth="2.4" strokeLinecap="round" />
      {/* the wheels: the mains in their spats, the nose wheel */}
      <path d="M150 66 L144 80 M206 60 L206 80" stroke="#5a6274" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="144" cy="82" r="7" fill="#1f232c" /><circle cx="144" cy="82" r="2.5" fill="#9aa3b4" />
      <path d="M134 82 Q136 72 146 72 Q156 73 156 80 Q150 78 144 78 Q138 79 134 82 Z" fill="#eef1f6" stroke="#7d8798" strokeWidth="1" />
      <circle cx="206" cy="82" r="5" fill="#1f232c" /><circle cx="206" cy="82" r="1.8" fill="#9aa3b4" />
    </svg>);
}

/* a ram-air canopy over its mascot, in its team's colour: its cells, the light on its top, its lines down to the harness */
function Canopy({ w, color, id }: { w: number; color: string; id: string }) {
  return (
    <svg width={N(w)} height={N(w * 0.74)} viewBox="0 0 100 74" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></linearGradient></defs>
      {[6, 20, 35, 50, 65, 80, 94].map((x) => <path key={x} d={`M${x} ${x === 50 ? 16 : 24 + Math.abs(x - 50) * 0.08} L${N(50 + (x - 50) * 0.16)} 74`} stroke="#2c3240" strokeWidth=".8" opacity=".75" />)}
      <path d="M2 24 Q50 -6 98 24 L95 33 Q50 8 5 33 Z" fill={color} stroke="rgba(0,0,0,.4)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M2 24 Q50 -6 98 24 L95 33 Q50 8 5 33 Z" fill={`url(#${id})`} />
      {[16, 28, 40, 50, 60, 72, 84].map((x) => { const y0 = 24 - (1 - Math.pow((x - 50) / 48, 2)) * 15, y1 = 33 - (1 - Math.pow((x - 50) / 45, 2)) * 13;
        return <path key={x} d={`M${x} ${N(y0)} L${x} ${N(y1)}`} stroke="rgba(0,0,0,.28)" strokeWidth="1" />; })}
      <path d="M8 22 Q50 -2 92 22" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" fill="none" />
      <rect x="45" y="56" width="10" height="4" rx="1" fill="#e6e9ef" opacity=".85" />
    </svg>);
}
/* the harness (dark straps, a silver buckle), drawn in the mascot's body */
const Harness = () => (<g><path d="M20 84 Q50 93 80 84" stroke="#23262f" strokeWidth="4" fill="none" /><path d="M33 88 L39 100 M67 88 L61 100" stroke="#23262f" strokeWidth="4" />
  <rect x="44" y="84" width="12" height="7" rx="2" fill="#c9ced8" stroke="#5a6274" strokeWidth="1" /><path d="M15 60 L23 86 M85 60 L77 86" stroke="#23262f" strokeWidth="3.5" /></g>);

/* the giant map pin, dropped in beside the winner */
const BigPin = ({ h, id }: { h: number; id: string }) => (
  <svg width={N(h * 0.6)} height={N(h)} viewBox="0 0 60 100" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <defs><radialGradient id={id} cx="35%" cy="28%" r="70%"><stop offset="0" stopColor="#ff7a7a" /><stop offset=".55" stopColor="#dc2f2f" /><stop offset="1" stopColor="#8a1414" /></radialGradient></defs>
    <ellipse cx="30" cy="98" rx="12" ry="3.5" fill="rgba(0,0,0,.35)" />
    <path d="M30 98 L19 52 A27 27 0 1 1 41 52 Z" fill={`url(#${id})`} stroke="#6e1010" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="30" cy="30" r="10.5" fill="#fff" stroke="#6e1010" strokeWidth="1.2" />
    <path d="M13 22 Q17 9 30 7" stroke="#fff" strokeWidth="3" fill="none" opacity=".55" strokeLinecap="round" />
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
export function PinNight({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: PinNightData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "pn" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2, P = pnPlan(d);
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const { Z, f } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([...T.map((_, t) => P.touch(t)), P.wAt], still);
  const champs = P.firsts.filter((t) => d.award[t] > 0);
  const moodOf = (t: number): Mood => (now < P.touch(t) ? "idle" : champs.includes(t) ? "yay" : d.award[t] > 0 ? "idle" : "wrong");
  const fmt = (n: number) => (n > 0 ? "+" + n : String(n));

  /* the plane: across the sky; where its door is when each team jumps */
  const pw = up ? 118 : 250 * f, py = up ? 10 : 18 * f, x0 = -pw - 30, x1 = W + 30;
  const planeX = (tt: number) => x0 + ((x1 - x0) * (tt - P.plane)) / P.cross;

  /* the sounds: the plane over, the jumps, the landings, the winner's, the pin, the cheer, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(P.plane, () => playSound("whoosh", 0, 0.6));
    P.jumps.forEach((t, i) => { if (two || i % 2 === 0 || t === P.jumps[P.jumps.length - 1]) at(P.jumpOf(t), () => playSound("jump", 0, 0.6)); });
    P.jumps.forEach((t, i) => { if (!P.firsts.includes(t) && (two || i % 3 === 0)) at(P.touch(t), () => playSound("thud", 0, 0.5)); });
    at(P.wAt, () => Snd.win());
    at(P.wAt + 0.1, () => playSound("cheer", 0, 0.7));
    at(P.wAt + 0.55, () => playSound("pin", 0, 0.8));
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

  /* where each team's points fly from (its number over its head) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-pn-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - r.left) / kk, ya = (a.top + a.height / 2 - r.top) / kk, xb = (b.left + b.width / 2 - r.left) / kk, yb = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * u * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${fmt(d.num[t])}, +${d.award[t]}`).join("; ");
  const cls = "pn" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="pn-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"pn-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="pn-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H), ["--wat" as string]: S(P.wAt) } as CSSProperties} role="img" aria-label={label}>
      <Field W={W} H={H} top={top} g={g} id={id + "f"} />
      <div className="pn-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        <Target g={g} id={id + "t"} />
        {/* the bull lights up as the winner lands */}
        <div className="pn-bull" style={{ left: px(g.tc.x - g.rx * 0.36), top: px(g.tc.y - g.ry * 0.36), width: px(g.rx * 0.72), height: px(g.ry * 0.72) }} />
        {/* the windsock, by the target */}
        <svg className="pn-sock" style={{ left: px(up ? W - 34 : W * 0.93), top: px(g.hz + (up ? 30 : 70 * f)) }} width={up ? 34 : 80 * f} height={up ? 44 : 100 * f} viewBox="0 0 80 100" aria-hidden>
          <rect x="4" y="6" width="3" height="94" fill="#e6e9ef" /><g className="pn-sockf"><path d="M7 8 L70 14 L70 24 L7 30 Z" fill="#ef6a1f" />
          {[0.25, 0.6].map((q) => <path key={q} d={`M${N(7 + 63 * q)} ${N(8 + 6 * q)} V${N(30 - 6 * q)}`} stroke="#fff" strokeWidth="9" />)}</g></svg>
        {/* the plane, and its shadow over the grass */}
        <div className="pn-shadow" style={{ top: px(g.hz + (up ? 26 : 52 * f)), width: px(pw * 0.8), height: px(pw * 0.08), ["--x0" as string]: px(x0 + pw * 0.1), ["--x1" as string]: px(x1 + pw * 0.1), ["--at" as string]: S(P.plane), ["--dur" as string]: S(P.cross) } as CSSProperties} />
        <div className="pn-plane" style={{ top: px(py), ["--x0" as string]: px(x0), ["--x1" as string]: px(x1), ["--at" as string]: S(P.plane), ["--dur" as string]: S(P.cross) } as CSSProperties}>
          <div className="pn-bob"><Plane w={pw} id={id + "p"} /></div></div>
        {/* the skydivers: each out of the door, its canopy open, a swaying glide down onto its spot */}
        {P.jumps.map((t) => {
          const s = g.spot[t], size = Z.m * s.sc, mH = (size * 128) / 112, cw = Z.can * s.sc, jump = P.jumpOf(t), land = P.touch(t);
          const dx = clamp(planeX(jump) + pw * 0.45, 10, W - 10) - s.x, dy = py + pw * 0.2 - s.y;
          return (
            <div key={"j" + t} className="pn-g" style={{ left: px(s.x), top: px(s.y), zIndex: 4 + Math.round(s.y / 40), ["--dx" as string]: px(dx), ["--dy" as string]: px(dy),
              ["--sw" as string]: px((up ? 10 : 24 * f) * (t % 2 ? 1 : -1)), ["--at" as string]: S(jump), ["--dur" as string]: S(P.fall), ["--open" as string]: S(jump + P.fall * 0.12), ["--land" as string]: S(land) } as CSSProperties}>
              <div className="pn-can" style={{ left: px(-cw / 2), top: px(-mH * 0.9 - cw * 0.74) }}><Canopy w={cw} color={T[t].color} id={id + "c" + t} /></div>
              <div className="pn-m" style={{ left: px(-size / 2), top: px(-mH * 0.93), width: px(size) }}>
                <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodOf(t)} size={0} delay={t * 0.37} wear={<Harness />} /></div>
            </div>); })}
        {/* each team, once down: a puff of dust; its number over its head, its place at its feet, its name on its plate */}
        {T.map((tm, t) => { const s = g.spot[t], size = Z.m * s.sc, mH = (size * 128) / 112, land = P.touch(t), z = 30 + Math.round(s.y / 40);
          return (<div key={"l" + t} className="pn-lab" style={{ ["--at" as string]: S(land) } as CSSProperties}>
            <span className="pn-dust" style={{ left: px(s.x), top: px(s.y), width: px(size * 1.4), height: px(size * 0.45) }} />
            <span className={"pn-num" + (d.num[t] > 0 ? " up" : "")} data-pn-num={t} style={{ left: px(s.x), top: px(s.y - mH * 0.98 - Z.num * 0.55 * s.sc), fontSize: px(Z.num * s.sc), zIndex: z }}>{fmt(d.num[t])}</span>
            <span className={"pn-plc" + (champs.includes(t) ? " first" : "")} style={{ left: px(s.x), top: px(s.y + Z.plc * 0.95 * s.sc), fontSize: px(Z.plc * s.sc), zIndex: z }}>{place(d.places[t])}</span>
            <span className="pn-plate" style={{ left: px(s.x), top: px(s.y + Z.plc * 2.5 * s.sc + Z.lab * 0.62 * s.sc), fontSize: px(Z.lab * s.sc), maxWidth: px(s.w - 6), color: tm.color, zIndex: z }}>
              {g.letters ? <span>{LETTERS[t]}</span> : <FitLine min={0.5} style={{ color: tm.color }}><bdi>{tm.name}</bdi></FitLine>}</span>
          </div>); })}
        {/* the giant pin, beside the winner (beside each, tied); the winner jumps for joy */}
        {champs.map((t) => { const s = g.spot[t], ph = Z.m * 1.1 * s.sc, x = s.x + Z.m * 0.58 * s.sc;
          return x + ph * 0.6 < W ? <div key={"p" + t} className="pn-pin" style={{ left: px(x), top: px(s.y - ph * 0.98), zIndex: 4 + Math.round(s.y / 40) }}><BigPin h={ph} id={id + "bp" + t} /></div> : null; })}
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

export function PinNightTv({ d, sound, hold, under: under0 }: { d: PinNightData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? PN_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("pn-on"); if (!under) stage.classList.add("pn-full"); return () => stage.classList.remove("pn-on", "pn-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), pnSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("pinNight", busy && !hold);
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
    <div className={"pn-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <PinNight d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function usePinNightShow(id: string | null, on: boolean, d: PinNightData | null): SceneShow {
  const secs = d ? pnSecs(d) + 0.3 : 0;
  return useSceneShow("pinNight", "qmb-pn:", id, on, secs);
}
export function usePinNextHold(key: string | null, d: PinNightData | null) {
  return useRevealHold(d ? key : null, d ? pnSecs(d) : 0);
}
export function PinNightPhone({ d, hold, under: under0 }: { d: PinNightData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? PN_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("pn-full"); return () => document.documentElement.classList.remove("pn-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="pn-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><PinNight d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="pn-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><PinNight d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"pn-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="pn-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
