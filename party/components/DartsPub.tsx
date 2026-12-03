"use client";
/* CLOSEST TO WINS, THE RESULT: THE DARTS PUB (3 Dec, the owner's pick: "Use this for closest to wins.. Add the team
   letter in the middle of the tip of the dart.. make the beers real beers and arrive only for the top 3, when they
   land.. score in green and add +").
   A cosy pub at night: green wallpaper with its gold pattern over dark wood panels, the bar's bottles glowing on one
   side, rain on the window on the other, the fire's glow, a brass lamp over the dartboard. The teams stand at the oche,
   a chalk slate over each. One by one, the last place first, each throws its dart (its flight in its team's colour):
   the closer the team was (2 teams: the more questions it took; 3 to 8, the more points), the nearer the bull
   (lib/dartsPub.ts: the clock). Stuck in the board we see the dart end on: its flight a cross in its team's colour, the
   team's letter in the middle. As each dart thunks in, its slate gets its number (green, with a "+") and its place in
   chalk; the top 3 (only them) get a real pint, slid into the hand as their dart lands. The winner throws last:
   BULLSEYE, the board shakes, the bull lights up, the pub cheers; then each team's points fly into its total in the
   game's own header. Nothing in front of a mascot is in its team's colour. It never draws scores of its own: it sits
   under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the phone's own). The TV keeps the bottom
   strip clear for the game's walk-on celebration. With a TV: on the TV while the result is up. With no TV: on every
   phone, then the phone's result. Every setup, 2 to 8 teams (a phone upright with 3 or more: two rows; with 5 or more,
   each team's letter for its name, as the phone's header shows them); held sideways, the TV's picture. Never skipped.
   Motion off: the last picture, still. Only transform and opacity move. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/darts-pub.css";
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
import { dpPlan, dpSecs, type DartsPubData } from "@/lib/dartsPub";
export { closestOfMany, closestOfTwo, type DartsPubData } from "@/lib/dartsPub";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const DP_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)

type Z = { m: number; sl: number; num: number; plc: number; lab: number };
type Spot = { x: number; y: number; w: number };

/* with many teams (the TV 5 to 8, a phone upright 3 to 8): how they stand. "rows", two rows (the first build); the options for the
   owner (3 Dec, "I dont like the 2 rows of mascots... suggest and show me"): "row", one row, a slate over each; "chalk",
   one row, the scores on a big chalkboard by the board; "doors", one row, the scores on the cabinet's open doors */
export type DpLay = "rows" | "row" | "chalk" | "doors";
type Panel = { x: number; y: number; w: number; h: number; ts: number[] };

function geo(W: number, H: number, d: DartsPubData, up: boolean, lay0?: DpLay) {
  const k = d.teams.length, two = k === 2, P = dpPlan(d);
  const many = up ? k >= 3 : k >= 5;
  /* (the owner's pick, 3 Dec: "Option 3 on tv but 2 on phone": the TV, and a phone held sideways, the cabinet doors; a phone upright, the chalkboard) */
  const lay: DpLay = lay0 ?? (up ? "chalk" : "doors");
  if (many && lay !== "rows") return geoRow(W, H, d, up, lay, P);
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08);
  const Z: Z = up ? (two ? { m: 100, sl: 64, num: 26, plc: 11, lab: 11 } : { m: 54, sl: 46, num: 18, plc: 9, lab: 9 })
    : two ? { m: 150 * f, sl: 104 * f, num: 46 * f, plc: 17 * f, lab: 17 * f } : k <= 4 ? { m: 96 * f, sl: 80 * f, num: 34 * f, plc: 13 * f, lab: 13 * f }
    : { m: 82 * f, sl: 70 * f, num: 30 * f, plc: 12 * f, lab: 12 * f };
  const mH = (Z.m * 128) / 112, slH = Z.sl * 0.8, gap = up ? 4 : 8 * f, plate = Z.lab * 1.85 + 4;
  const feet = up ? H - 6 - plate : H - WALK_ROOM - 6 - plate;
  const slateTop = (y: number) => y - mH * 0.93 - gap - slH;
  const spot: Spot[] = [];
  let C: number;
  if (!up && k <= 4) {
    /* the TV (and a phone held sideways), 2 to 4 teams: half each side of the board */
    C = Math.min((feet + plate - 22) / 2, two ? W * 0.18 : W * 0.2);
    const half = Math.ceil(k / 2);
    d.teams.forEach((_, t) => { const left = t < half, j = left ? t : t - half, n = left ? half : k - half, cw = two ? W * 0.3 : (W / 2 - C - 24) / n;
      spot[t] = { x: two ? (left ? W * 0.17 : W * 0.83) : left ? 12 + cw * (j + 0.5) : W - 12 - cw * (n - j - 0.5), y: feet, w: cw }; });
  } else if (!up) {
    /* 5 to 8 teams: half each side of the board, two rows a side (the first two in front) */
    C = Math.min((feet + plate - 22) / 2, W * 0.19);
    const half = Math.ceil(k / 2), cw = (W / 2 - C - 24) / 2, back = feet - (mH * 0.93 + gap + slH + 8 + plate);
    d.teams.forEach((_, t) => { const left = t < half, j = left ? t : t - half, n = left ? half : k - half, r = j < 2 ? 0 : 1, c = r ? j - 2 : j, nr = r ? n - 2 : Math.min(2, n);
      const x0 = left ? 12 + cw * (c + 0.5) + (nr === 1 ? cw * 0.5 : 0) : W - 12 - cw * (nr - c - 0.5) - (nr === 1 ? cw * 0.5 : 0);
      spot[t] = { x: x0, y: r ? back : feet, w: cw }; });
  } else if (two) {
    d.teams.forEach((_, t) => (spot[t] = { x: (W / 2) * (t + 0.5), y: feet, w: W / 2 }));
    C = Math.min((slateTop(feet) - 18) / 2, W * 0.475);
  } else {
    /* a phone upright, 3 to 8 teams: two rows, the first teams in front */
    const per = Math.ceil(k / 2), back = feet - (mH * 0.93 + 4 + slH + 6 + plate);
    d.teams.forEach((_, t) => { const r = t < per ? 0 : 1, j = r ? t - per : t, n = r ? k - per : per, cw = W / n;
      spot[t] = { x: cw * (j + 0.5), y: r ? back : feet, w: cw }; });
    C = Math.min((slateTop(back) - 18) / 2, W * 0.42);
  }
  const R = C / 1.32, bx = W / 2, by = (up ? 10 : 12) + C;
  return { k, two, f, Z, mH, slH, gap, spot, R, C, bx, by, letters: up && k > 4, P, panels: [] as Panel[], slates: true, lh: 0 };
}

/* one row along the oche (the options) */
function geoRow(W: number, H: number, d: DartsPubData, up: boolean, lay: DpLay, P: ReturnType<typeof dpPlan>) {
  const k = d.teams.length, f = up ? 1 : clamp(H / 577, 0.72, 1.08), cw = (W - (up ? 8 : 20)) / k;
  const m = up ? Math.min(54, cw * 0.86) : Math.min(84 * f, cw * 0.62);
  const lab = up ? (k > 5 ? 9 : 10) : 12 * f;
  const slates = lay === "row", sl = slates ? (up ? Math.min(46, cw - 4) : 66 * f) : 0;
  const Z: Z = { m, sl, num: up ? Math.min(18, sl * 0.4) : 28 * f, plc: up ? Math.min(9, sl * 0.2) : 12 * f, lab };
  const mH = (m * 128) / 112, slH = sl * 0.8, gap = up ? 4 : 8 * f, plate = lab * 1.85 + 4;
  const feet = up ? H - 6 - plate : H - WALK_ROOM - 6 - plate;
  const spot: Spot[] = d.teams.map((_, t) => ({ x: (up ? 4 : 10) + cw * (t + 0.5), y: feet, w: cw }));
  const roof = feet - mH * 0.93 - (slates ? gap + slH : 0) - (up ? 8 : 14 * f);   // the lowest the wall's things may come
  const top0 = up ? 10 : 12, panels: Panel[] = [];
  let C: number, bx = W / 2, lh = 0;
  if (lay === "row") C = Math.min((roof - top0) / 2, up ? W * 0.47 : W * 0.24);
  else if (lay === "chalk") {
    if (up) {
      /* a phone: the chalkboard across the wall under the board, a line a team */
      lh = clamp((roof - top0) * 0.34 / k, 15, k <= 4 ? 30 : 22); const ch = lh * k + 22;
      panels.push({ x: 14, y: roof - ch, w: W - 28, h: ch, ts: [...P.rank] });
      C = Math.min((roof - ch - 10 - top0) / 2, W * 0.42);
      const R = C / 1.32, by = top0 + C + Math.max(0, (roof - ch - 10 - top0 - 2 * C) / 2);
      return { k, two: false, f, Z, mH, slH, gap, spot, R, C, bx, by, letters: up && k > 4, P, panels, slates, lh };
    } else {
      C = Math.min((roof - top0) / 2, W * 0.2); bx = W * 0.06 + C + 20;
      const x = bx + C + 34 * f, w = W - x - 30 * f; lh = Math.min(46 * f, (C * 2 - 50 * f) / k);
      panels.push({ x, y: top0, w, h: C * 2, ts: [...P.rank] });
    }
  } else {
    /* the cabinet's doors, open either side of the board: half the teams on each */
    const half = Math.ceil(k / 2);
    C = Math.min((roof - top0) / 2, up ? W * 0.27 : W * 0.2);
    const dw = up ? (W - 12 - C * 2) / 2 : Math.min(C * 1.05, W / 2 - C - 20);
    lh = (C * 2 - (up ? 30 : 46 * f)) / half;
    panels.push({ x: bx - C - dw, y: top0, w: dw, h: C * 2, ts: d.teams.map((_, t) => t).slice(0, half) },
      { x: bx + C, y: top0, w: dw, h: C * 2, ts: d.teams.map((_, t) => t).slice(half) });
  }
  /* (the board, and its doors, in the middle of the wall over the teams) */
  const dy = Math.max(0, (roof - top0 - 2 * C) / 2) * (lay === "chalk" ? 0 : 1);
  panels.forEach((pn) => (pn.y += dy));
  const R = C / 1.32, by = top0 + C + dy;
  return { k, two: false, f, Z, mH, slH, gap, spot, R, C, bx, by, letters: up && k > 4, P, panels, slates, lh };
}

/* where each dart lands: the winner in the bull (tied winners around it), the others nearer the bull the closer they were */
function hits(d: DartsPubData, g: ReturnType<typeof geo>) {
  const { P, R, bx, by } = g, k = d.teams.length, nf = P.firsts.length;
  const others = P.rank.filter((t) => d.places[t] !== 1);
  const best = Math.max(...others.map((t) => d.num[t]), -Infinity), worst = Math.min(...others.map((t) => d.num[t]), Infinity);
  const top = Math.max(...d.num);
  const out: { x: number; y: number }[] = [];
  P.rank.forEach((t, i) => {
    let rf: number, ang: number;
    if (d.places[t] === 1) { const j = P.firsts.indexOf(t); rf = nf > 1 ? 0.17 : 0.012; ang = -Math.PI / 2 + 0.6 + (j * Math.PI * 2) / Math.max(1, nf); }
    else {
      const span = top - worst || 1, q = best === worst ? (d.places[t] - 1) / Math.max(1, k - 1) : (top - d.num[t]) / span;
      rf = (nf > 1 ? 0.34 : 0.2) + 0.62 * clamp(q, 0, 1); ang = i * 2.399 + 0.9 + (rnd(t + 7) - 0.5) * 0.3;
    }
    out[t] = { x: bx + Math.cos(ang) * R * Math.min(rf, 0.9), y: by + Math.sin(ang) * R * Math.min(rf, 0.9) };
  });
  return out;
}

/* ---------- the pub, one still picture (behind the header too) ---------- */
function Room({ W, H, top, up, f, id }: { W: number; H: number; top: number; up: boolean; f: number; id: string }) {
  const BH = top + H, u = up ? 0.5 : f, wain = top + H * (up ? 0.6 : 0.62), cell = up ? 26 : 40 * f;
  const paper: ReactNode[] = [];
  for (let y = 0, r = 0; y < wain; y += cell, r++) for (let x = (r % 2) * (cell / 2), i = 0; x < W + cell; x += cell, i++)
    paper.push(<path key={r + "-" + i} d={`M${N(x)} ${N(y + cell * 0.15)} q${N(cell * 0.15)} ${N(cell * 0.22)} 0 ${N(cell * 0.45)} q${N(-cell * 0.15)} ${N(-cell * 0.22)} 0 ${N(-cell * 0.45)}z`} />);
  const pw = up ? 60 : 120 * f, panels: ReactNode[] = [];
  for (let x = 0, i = 0; x < W; x += pw, i++) panels.push(<g key={i}><rect x={N(x + 6 * u)} y={N(wain + 12 * u)} width={N(pw - 12 * u)} height={N(Math.max(0, BH - wain - 24 * u))} rx={N(4 * u)} fill="none" stroke="#2a160b" strokeWidth={N(3 * u)} />
    <rect x={N(x + 9 * u)} y={N(wain + 15 * u)} width={N(pw - 18 * u)} height={N(2 * u)} fill="#a0683a" opacity=".3" /></g>);
  /* the bar on the left: shelves of bottles; the window on the right, its rain */
  const shx = up ? 4 : 20 * f, shw = up ? W * 0.26 : W * 0.22, sh1 = top + (up ? 16 : 30 * f), row = up ? 34 : 66 * f, nb = up ? 6 : 9;
  const bottles: ReactNode[] = [];
  for (let r = 0; r < 3; r++) { const y = sh1 + r * row, base = y + row * 0.82;
    bottles.push(<rect key={"s" + r} x={N(shx)} y={N(base)} width={N(shw)} height={N(5 * u)} fill="#5a3418" />);
    for (let i = 0; i < nb; i++) { const bw = (up ? 6 : 12 * f) * (0.8 + rnd(r * 9 + i) * 0.4), bh = row * 0.62 * (0.7 + rnd(r * 7 + i) * 0.35), x = shx + 4 + i * (shw / nb), col = ["#2f8a4a", "#c9762a", "#7a1f24", "#d9c27a", "#3a6ab8", "#a8d0c8"][(r * 3 + i) % 6];
      bottles.push(<g key={r + "b" + i} opacity=".8"><rect x={N(x)} y={N(base - bh)} width={N(bw)} height={N(bh)} rx={N(bw * 0.3)} fill={col} /><rect x={N(x + bw * 0.3)} y={N(base - bh * 1.25)} width={N(bw * 0.4)} height={N(bh * 0.3)} fill={col} />
        <rect x={N(x + bw * 0.15)} y={N(base - bh * 0.7)} width={N(bw * 0.18)} height={N(bh * 0.5)} fill="#fff" opacity=".4" /></g>); } }
  const wx = W - shx - shw, wy = sh1 - 6 * u, wh = row * 2.8;
  return (
    <svg className="dp-room" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "pa"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0c2418" /><stop offset="1" stopColor="#173b2b" /></linearGradient>
        <linearGradient id={id + "wd"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4a2814" /><stop offset="1" stopColor="#24120a" /></linearGradient>
        <radialGradient id={id + "lp"} cx=".5" cy="0" r="1"><stop offset="0" stopColor="#ffd890" stopOpacity=".42" /><stop offset=".55" stopColor="#ffb860" stopOpacity=".08" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "nt"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0a1430" /><stop offset="1" stopColor="#1c2c5a" /></linearGradient>
        <radialGradient id={id + "fr"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ff8c3c" stopOpacity=".3" /><stop offset="1" stopColor="#ff8c3c" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + "vg"} cx="50%" cy="45%" r="75%"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></radialGradient>
        <filter id={id + "bl"}><feGaussianBlur stdDeviation={up ? 1.1 : 2} /></filter>
      </defs>
      <rect width={N(W)} height={N(wain)} fill={`url(#${id}pa)`} />
      <g fill="#c9a24a" opacity=".13">{paper}</g>
      <rect y={N(wain)} width={N(W)} height={N(BH - wain)} fill={`url(#${id}wd)`} />{panels}
      <rect y={N(wain - 4 * u)} width={N(W)} height={N(12 * u)} fill="#6b3a1c" /><rect y={N(wain - 4 * u)} width={N(W)} height={N(2 * u)} fill="#c98a4a" opacity=".6" />
      <g filter={`url(#${id}bl)`}><rect x={N(shx - 4)} y={N(sh1 - 8 * u)} width={N(shw + 8)} height={N(row * 3 + 12 * u)} fill="#1a0d06" />{bottles}</g>
      <rect x={N(wx)} y={N(wy)} width={N(shw)} height={N(wh)} fill={`url(#${id}nt)`} stroke="#3a2010" strokeWidth={N(9 * u)} />
      <circle cx={N(wx + shw * 0.7)} cy={N(wy + wh * 0.25)} r={N(15 * u)} fill="#ffe9b0" opacity=".5" />
      <path d={`M${N(wx + shw / 2)} ${N(wy)} V${N(wy + wh)} M${N(wx)} ${N(wy + wh / 2)} H${N(wx + shw)}`} stroke="#3a2010" strokeWidth={N(5 * u)} />
      <ellipse cx={N(W - 120 * u)} cy={N(BH - 120 * u)} rx={N(300 * u)} ry={N(240 * u)} fill={`url(#${id}fr)`} className="dp-fire" />
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}lp)`} />
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}vg)`} />
    </svg>);
}

/* the rain on the window: its streaks falling (only transform moves) */
function Rain({ W, top, H, up, f }: { W: number; top: number; H: number; up: boolean; f: number }) {
  const u = up ? 0.5 : f, shx = up ? 4 : 20 * f, shw = up ? W * 0.26 : W * 0.22, sh1 = top + (up ? 16 : 30 * f), row = up ? 34 : 66 * f, wx = W - shx - shw, wy = sh1 - 6 * u, wh = row * 2.8;
  void H;
  return (<div className="dp-rainw" style={{ left: px(wx + 5 * u), top: px(wy + 5 * u), width: px(shw - 10 * u), height: px(wh - 10 * u) }} aria-hidden>
    {Array.from({ length: up ? 14 : 30 }, (_, i) => <i key={i} style={{ left: px(rnd(i + 500) * (shw - 10 * u)), top: px(rnd(i + 503) * (wh - 30 * u)), ["--y0" as string]: px(rnd(i + 503) * (wh - 30 * u)), height: px(up ? 10 : 20 * f), ["--d" as string]: S(0.5 + rnd(i + 501) * 0.4), ["--dl" as string]: S(-rnd(i + 502)), ["--h" as string]: px(wh + 30) } as CSSProperties} />)}
  </div>);
}

/* the dartboard in its cabinet: 20 segments, the doubles and trebles, its numbers and wires, the bull */
function Board({ R, id }: { R: number; id: string }) {
  const C = R * 1.32, order = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const ring = (r0: number, r1: number, cA: string, cB: string, key: string) => Array.from({ length: 20 }, (_, i) => {
    const a0 = ((i - 0.5) / 20) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 0.5) / 20) * Math.PI * 2 - Math.PI / 2;
    return <path key={key + i} d={`M${N(Math.cos(a0) * r0)} ${N(Math.sin(a0) * r0)} L${N(Math.cos(a0) * r1)} ${N(Math.sin(a0) * r1)} A${N(r1)} ${N(r1)} 0 0 1 ${N(Math.cos(a1) * r1)} ${N(Math.sin(a1) * r1)} L${N(Math.cos(a1) * r0)} ${N(Math.sin(a1) * r0)} A${N(r0)} ${N(r0)} 0 0 0 ${N(Math.cos(a0) * r0)} ${N(Math.sin(a0) * r0)}Z`} fill={i % 2 ? cB : cA} />; });
  return (
    <svg width={N(C * 2)} height={N(C * 2)} viewBox={`${N(-C)} ${N(-C)} ${N(C * 2)} ${N(C * 2)}`} style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={id + "sh"}><stop offset=".85" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></radialGradient>
        <radialGradient id={id + "lt"} cx=".5" cy=".2" r=".8"><stop offset="0" stopColor="#fff2c8" stopOpacity=".22" /><stop offset="1" stopColor="#fff2c8" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "cb"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#4a2610" /><stop offset="1" stopColor="#2a1408" /></linearGradient>
      </defs>
      <rect x={N(-C)} y={N(-C)} width={N(C * 2)} height={N(C * 2)} rx={N(R * 0.08)} fill={`url(#${id}cb)`} stroke="#1a0c05" strokeWidth={N(R * 0.03)} />
      <rect x={N(-C + R * 0.06)} y={N(-C + R * 0.06)} width={N(C * 2 - R * 0.12)} height={N(C * 2 - R * 0.12)} rx={N(R * 0.05)} fill="#22130a" />
      <circle r={N(R * 1.24)} fill="#111" />
      {order.map((n, i) => { const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
        return <text key={"n" + i} x={N(Math.cos(a) * R * 1.13)} y={N(Math.sin(a) * R * 1.13 + R * 0.045)} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={N(R * 0.12)} fill="#efe6cc">{n}</text>; })}
      {ring(R * 0.1, R * 0.58, "#141414", "#efe6cc", "a")}{ring(R * 0.58, R * 0.64, "#c8262c", "#1f8a4a", "b")}{ring(R * 0.64, R * 0.94, "#141414", "#efe6cc", "c")}{ring(R * 0.94, R, "#c8262c", "#1f8a4a", "d")}
      {Array.from({ length: 20 }, (_, i) => { const a = ((i - 0.5) / 20) * Math.PI * 2 - Math.PI / 2;
        return <path key={"w" + i} d={`M${N(Math.cos(a) * R * 0.1)} ${N(Math.sin(a) * R * 0.1)} L${N(Math.cos(a) * R)} ${N(Math.sin(a) * R)}`} stroke="#b8bcc6" strokeWidth={N(Math.max(0.6, R * 0.006))} />; })}
      {[0.58, 0.64, 0.94, 1].map((q) => <circle key={q} r={N(R * q)} fill="none" stroke="#b8bcc6" strokeWidth={N(Math.max(0.6, R * 0.006))} />)}
      <circle r={N(R * 0.1)} fill="#1f8a4a" stroke="#b8bcc6" strokeWidth={N(Math.max(0.6, R * 0.006))} /><circle r={N(R * 0.045)} fill="#c8262c" />
      <circle r={N(R * 1.24)} fill={`url(#${id}sh)`} /><circle r={N(R * 1.24)} fill={`url(#${id}lt)`} />
    </svg>);
}

/* a dart side on, in the air: its steel point, the knurled barrel, the shaft, its flight in its team's colour */
const DartAir = ({ l, rot, color }: { l: number; rot: number; color: string }) => (
  <svg className="dp-dart" width={N(l)} height={N(l * 0.42)} viewBox="0 0 100 42" style={{ top: px(-l * 0.21), transform: `rotate(${N(rot)}deg)` }} aria-hidden>
    <path d="M0 21 L12 19 L12 23 Z" fill="#d8dde6" /><rect x="12" y="16" width="30" height="10" rx="4" fill="#b4bccb" />
    {Array.from({ length: 6 }, (_, q) => <rect key={q} x={N(15 + q * 4.4)} y="16" width="1.6" height="10" fill="#5a6274" />)}
    <rect x="42" y="19.5" width="22" height="3" fill="#222" /><path d="M60 21 L94 -6 L100 0 L76 21 L100 42 L94 48 Z" fill={color} stroke="rgba(0,0,0,.6)" strokeWidth="2" />
  </svg>);
/* a dart stuck in the board, seen end on: its flight a cross in its team's colour, the team's letter in the middle */
const DartStuck = ({ w, color, letter, turn }: { w: number; color: string; letter: string; turn: number }) => (
  <svg width={N(w)} height={N(w)} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <circle r="16" fill="#000" opacity=".45" transform="translate(6 7)" />
    <g transform={`rotate(${N(turn)})`}>
      {["M0 0 L40 -11 L49 0 L40 11 Z", "M0 0 L11 40 L0 49 L-11 40 Z", "M0 0 L-40 11 L-49 0 L-40 -11 Z", "M0 0 L-11 -40 L0 -49 L11 -40 Z"].map((p) =>
        <path key={p} d={p} fill={color} stroke="rgba(0,0,0,.65)" strokeWidth="3" strokeLinejoin="round" />)}
      <path d="M8 -2 L38 -9" stroke="#fff" strokeWidth="3" opacity=".4" strokeLinecap="round" />
    </g>
    <circle r="19" fill="#e9edf3" stroke="#4a5262" strokeWidth="3" />
    <circle r="15" fill="none" stroke="#9aa3b4" strokeWidth="1.5" />
    <text y="10.5" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="29" fill="#14171e">{letter}</text>
  </svg>);

/* a real pint: a nonic glass, the amber beer with its bubbles, a thick creamy head, the cold glass beaded with drops */
function Pint({ h, id }: { h: number; id: string }) {
  return (
    <svg width={N(h * 0.64)} height={N(h)} viewBox="0 0 40 62" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <linearGradient id={id + "b"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#7a3c06" /><stop offset=".22" stopColor="#d9850f" /><stop offset=".5" stopColor="#f7b52a" /><stop offset=".72" stopColor="#e39a18" /><stop offset="1" stopColor="#6e3404" /></linearGradient>
        <linearGradient id={id + "d"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#3a1a02" stopOpacity=".45" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset=".7" stopColor="#f4e9cf" /><stop offset="1" stopColor="#d9c08a" /></linearGradient>
        <clipPath id={id + "c"}><path d="M4.5 11 Q3 14 4.6 18 L8 58 Q8.4 60 10.5 60 L29.5 60 Q31.6 60 32 58 L35.4 18 Q37 14 35.5 11 Z" /></clipPath>
      </defs>
      <ellipse cx="20" cy="61" rx="15" ry="2" fill="#000" opacity=".35" />
      {/* the beer, its shading, its rising bubbles */}
      <g clipPath={`url(#${id}c)`}>
        <rect x="0" y="9" width="40" height="53" fill={`url(#${id}b)`} />
        <rect x="0" y="9" width="40" height="53" fill={`url(#${id}d)`} />
        {[[12, 0], [17, 0.4], [22, 0.15], [27, 0.7], [15, 0.9], [25, 0.55]].map(([x, dl], i) =>
          <circle key={i} className="dp-bub" cx={x} cy="56" r={i % 2 ? 0.7 : 0.9} fill="#fff6d8" opacity=".75" style={{ ["--dl" as string]: S(-(dl as number) * 1.4) } as CSSProperties} />)}
        <rect x="8.5" y="54" width="23" height="6" fill="#fff" opacity=".1" />
      </g>
      {/* the head: thick and creamy, its bumps over the rim, a drip down the side */}
      <g className="dp-head">
        <path d="M3.6 12 Q2.4 6 6 5.2 Q7.6 1.6 11.4 3.2 Q14 0.2 17.6 2.2 Q20.6 -0.4 23.8 2 Q27.4 0.2 29.6 3.4 Q33.6 2.6 34.6 6 Q38 7.6 36.4 12 Q30 14.2 20 14 Q10 14.2 3.6 12 Z" fill={`url(#${id}f)`} stroke="#e2cf9e" strokeWidth=".5" />
        <path d="M33.8 11 Q35.6 14 35 18.6 Q34.6 20.2 33.6 19 Q33.4 15.6 32 12.6 Z" fill="#fbf3de" />
        {[[9, 6, 1.1], [15, 4.6, 0.8], [22, 5.2, 1], [28, 6.4, 0.9], [12, 9.4, 0.7], [25, 9.6, 0.8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".9" />)}
      </g>
      {/* the glass: its outline, the nonic bulge, the thick base, its light and its cold drops */}
      <path d="M4.5 11 Q3 14 4.6 18 L8 58 Q8.4 60 10.5 60 L29.5 60 Q31.6 60 32 58 L35.4 18 Q37 14 35.5 11" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.1" />
      <path d="M7.4 52 L32.6 52" stroke="rgba(255,255,255,.3)" strokeWidth=".8" />
      <path d="M7.2 19 L10 54" stroke="#fff" strokeWidth="2.2" opacity=".45" strokeLinecap="round" />
      <path d="M31.4 22 L30 50" stroke="#fff" strokeWidth="1" opacity=".25" strokeLinecap="round" />
      {[[13, 24], [26, 30], [18, 40], [29, 44], [11, 46], [22, 50], [15, 33], [27, 37]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i % 3 ? 0.7 : 1} fill="#fff" opacity=".55" /><circle cx={x - 0.25} cy={y - 0.3} r=".25" fill="#fff" /></g>)}
    </svg>);
}

/* the brass lamp over the board */
const Lamp = ({ w }: { w: number }) => (
  <svg width={N(w)} height={N(w * 0.3)} viewBox="0 0 100 30" style={{ display: "block" }} aria-hidden>
    <path d="M4 24 Q10 4 50 4 Q90 4 96 24 Z" fill="#a8823a" stroke="#5a4018" strokeWidth="2" /><path d="M20 10 Q50 2 80 10" stroke="#e6c27a" strokeWidth="2" fill="none" opacity=".7" />
    <ellipse cx="50" cy="24" rx="44" ry="4" fill="#fff2c0" /></svg>);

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
export function DartsPub({ d, W, H, top = 0, up = false, sound, hold, sky, aim, lay }: { d: DartsPubData; W: number; H: number; top?: number; up?: boolean; lay?: DpLay;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "dp" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2;
  const g = useMemo(() => geo(W, H, d, up, lay), [W, H, d, up, lay]);
  const P = g.P, { Z, f, mH, R, C, bx, by } = g;
  const hit = useMemo(() => hits(d, g), [d, g]);
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([...T.map((_, t) => P.throwOf(t) - 0.18), ...T.map((_, t) => P.hit(t)), P.bull], still);
  const champs = P.firsts.filter((t) => d.award[t] > 0);
  const beer = (t: number) => d.places[t] <= 3;
  const moodOf = (t: number): Mood => (now < P.throwOf(t) - 0.18 ? "idle" : now < P.hit(t) ? "think" : champs.includes(t) ? "yay" : d.award[t] > 0 ? "right" : "wrong");
  const fmt = (n: number) => (n > 0 ? "+" + n : String(n));

  /* the sounds: each dart thunks in, a pint clinks for the top 3, the bullseye, the pub's cheer, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    P.throws.forEach((t, i) => { if (two || i % 2 === 0 || P.firsts.includes(t)) at(P.hit(t), () => playSound("pin", 0, 0.75)); });
    P.throws.forEach((t) => { if (beer(t) && !P.firsts.includes(t)) at(P.hit(t) + 0.25, () => playSound("clink", 0, 0.55)); });
    at(P.bull + 0.05, () => playSound("reveal", 0, 0.8));
    at(P.bull + 0.15, () => playSound("cheer", 0, 0.7));
    at(P.bull + 0.3, () => Snd.win());
    at(P.bull + 0.5, () => playSound("clink", 0, 0.6));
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
  /* the board shakes as each dart thunks in */
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    const ts = T.map((_, t) => window.setTimeout(() => { const b = board.current, s = hit[t].x < bx ? -1 : 1, big = P.firsts.includes(t);
      try { b?.animate([{ transform: "none" }, { transform: `translate(${N(s * (big ? -5 : -2.5) * (up ? 0.6 : f))}px, ${N((big ? 3 : 1.5) * (up ? 0.6 : f))}px)` }, { transform: "none" }], { duration: big ? 220 : 160 }); } catch { /* old browser */ } }, P.hit(t) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (the number on its slate) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-dp-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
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
  const cls = "dp" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="dp-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"dp-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="dp-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);
  const fw = Math.max(R * (two ? 0.3 : 0.24), up ? (two ? 34 : 28) : 40 * f), dl = R * (two ? 0.62 : 0.5), lw = R * 0.9;

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H), ["--bull" as string]: S(P.bull) } as CSSProperties} role="img" aria-label={label}>
      <Room W={W} H={H} top={top} up={up} f={f} id={id + "r"} />
      <Rain W={W} top={top} H={H} up={up} f={f} />
      <div className="dp-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the board, the lamp over it; the bull lights up for the winner, its sparks */}
        <div ref={board} className="dp-board" style={{ left: px(bx - C), top: px(by - C) }}><Board R={R} id={id + "b"} /></div>
        <div className="dp-glow" style={{ left: px(bx - R * 0.55), top: px(by - R * 0.55), width: px(R * 1.1), height: px(R * 1.1) }} />
        <div className="dp-lamp" style={{ left: px(bx - lw / 2), top: px(by - C - lw * 0.12) }}><Lamp w={lw} /></div>
        {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, dd = R * (0.4 + rnd(i + 40) * 0.35);
          return <i key={"sp" + i} className="dp-spark" style={{ left: px(bx), top: px(by), ["--sx" as string]: px(Math.cos(a) * dd), ["--sy" as string]: px(Math.sin(a) * dd) } as CSSProperties} />; })}
        {/* each team: its slate on the wall, its mascot at the oche (its pint, the top 3), its name on its plate */}
        {T.map((tm, t) => {
          const s = g.spot[t], size = Z.m, side = (s.x > W / 2 + 1 ? -1 : 1) * (two ? -1 : 1), th = P.throwOf(t), land = P.hit(t), z = 6 + Math.round(s.y / 40);
          const sw = Math.min(Z.sl, s.w - 8), headTop = s.y - mH * 0.93, slY = headTop - g.gap - g.slH / 2;
          const ph = size * (up ? 0.6 : 0.52), pX = s.x + side * (size * 0.47 + ph * 0.16), pY = s.y - mH * 0.18 - ph * 0.5;
          return (<div key={"t" + t} className="dp-team" style={{ ["--at" as string]: S(land), ["--th" as string]: S(th - 0.18), ["--in" as string]: S(0.1 + t * 0.05), ["--s" as string]: side } as CSSProperties}>
            {g.slates && <div className="dp-slate" style={{ left: px(s.x), top: px(slY), width: px(sw), height: px(g.slH), zIndex: 3 }}>
              <b className={"dp-num" + (d.num[t] > 0 ? " up" : "")} data-dp-num={t} style={{ fontSize: px(Z.num) }}>{fmt(d.num[t])}</b>
              <i className={"dp-plc" + (champs.includes(t) ? " first" : "")} style={{ fontSize: px(Z.plc) }}>{place(d.places[t])}</i>
            </div>}
            <div className="dp-m" style={{ left: px(s.x - size / 2), top: px(headTop), width: px(size), zIndex: z }}>
              <div className={"dp-j" + (champs.includes(t) ? " win" : "")}><Mascot kind={mascotOf(picks, t)} color={tm.color} mood={moodOf(t)} size={0} delay={t * 0.37} /></div>
            </div>
            {beer(t) && <div className="dp-pint" style={{ left: px(pX - ph * 0.32), top: px(pY), zIndex: z + 1, ["--bx" as string]: px(side * -size * 0.9) } as CSSProperties}><Pint h={ph} id={id + "p" + t} /></div>}
            <span className="dp-plate" style={{ left: px(s.x), top: px(s.y + Z.lab * 0.92 + 4), fontSize: px(Z.lab), maxWidth: px(s.w - 6), color: tm.color, zIndex: z }}>
              {g.letters ? <span>{LETTERS[t]}</span> : <FitLine min={0.5} style={{ color: tm.color }}><bdi>{tm.name}</bdi></FitLine>}</span>
          </div>); })}
        {/* (the options) the chalkboard, or the cabinet's open doors: a line a team, written in as its dart goes in */}
        {g.panels.map((pn, n) => { const door = g.panels.length === 2, u = up ? 1 : f, small = up && door, lk = door && !up ? 0.3 : 0.6;   // (each line's letters: a share of its height)
          return (<div key={"pn" + n} className={"dp-ch" + (door ? " door" : "")} style={{ left: px(pn.x), top: px(pn.y), width: px(pn.w), height: px(pn.h), padding: px((up ? 8 : 16) * u) }}>
            {pn.ts.map((t) => (<div key={t} className={"dp-ln" + (door && !up ? " two" : "")} style={{ height: px(g.lh), fontSize: px(clamp(g.lh * lk, 9, up ? 14 : 24 * f)), ["--at" as string]: S(P.hit(t)) } as CSSProperties}>
              <span className="lt" style={{ background: T[t].color }}>{LETTERS[t]}</span>
              {!small && <span className="nm" style={{ color: T[t].color }}><FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></span>}
              <b className={"dp-num" + (d.num[t] > 0 ? " up" : "")} data-dp-num={t}>{fmt(d.num[t])}</b>
              <i className={"dp-plc" + (champs.includes(t) ? " first" : "")}>{place(d.places[t])}</i>
            </div>))}
          </div>); })}
        {/* the darts: thrown, the last place first; in the air side on, then stuck in the board, end on, the letter in the middle */}
        {P.throws.map((t) => {
          const s = g.spot[t], side = s.x > W / 2 + 1 ? -1 : 1, e = hit[t], fx = s.x + side * Z.m * 0.3, fy = s.y - mH * 0.62;
          const rot = (Math.atan2(fy - e.y, fx - e.x) * 180) / Math.PI;
          return (<div key={"d" + t} className="dp-hit" style={{ left: px(e.x), top: px(e.y), zIndex: P.firsts.includes(t) ? 41 : 40, ["--at" as string]: S(P.throwOf(t)), ["--land" as string]: S(P.hit(t)),
            ["--dx" as string]: px(fx - e.x), ["--dy" as string]: px(fy - e.y), ["--arc" as string]: px(up ? 28 : 70 * f) } as CSSProperties}>
            <div className="dp-air"><DartAir l={dl} rot={rot} color={T[t].color} /></div>
            <div className="dp-stuck" style={{ left: px(-fw / 2), top: px(-fw / 2) }}><DartStuck w={fw} color={T[t].color} letter={LETTERS[t]} turn={rnd(t + 21) * 90} /></div>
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

export function DartsPubTv({ d, sound, hold, under: under0, lay }: { d: DartsPubData; sound?: boolean; hold?: boolean; under?: boolean; lay?: DpLay }) {
  const way = useContext(SktWay), under = under0 ?? way ?? DP_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("dp-on"); if (!under) stage.classList.add("dp-full"); return () => stage.classList.remove("dp-on", "dp-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), dpSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("dartsPub", busy && !hold);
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
    <div className={"dp-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <DartsPub d={d} lay={lay} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useDartsPubShow(id: string | null, on: boolean, d: DartsPubData | null): SceneShow {
  const secs = d ? dpSecs(d) + 0.3 : 0;
  return useSceneShow("dartsPub", "qmb-dp:", id, on, secs);
}
export function useDartsNextHold(key: string | null, d: DartsPubData | null) {
  return useRevealHold(d ? key : null, d ? dpSecs(d) : 0);
}
export function DartsPubPhone({ d, hold, under: under0, lay }: { d: DartsPubData; hold?: boolean; under?: boolean; lay?: DpLay }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? DP_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("dp-full"); return () => document.documentElement.classList.remove("dp-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="dp-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><DartsPub d={d} lay={lay} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="dp-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><DartsPub d={d} lay={lay} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"dp-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="dp-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
