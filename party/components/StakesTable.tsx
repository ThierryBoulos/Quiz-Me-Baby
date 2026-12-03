"use client";
/* SECRET STAKES, THE RESULT: THE CASINO TABLE (3 Dec, the owner's pick: the poker table, "Casino Royale vibe"; built into
   the game the same day with the owner's notes on the sketch: "They should be sitting naturally behind the table";
   the thing in the middle at the bottom "doesn't make sense... make it something useful and real"; the props and the
   shapes "should really feel like a real movie"; and 8 seconds at most, from the start to the points landing).
   We're the dealer: the near edge of a big table along the bottom of the screen, its far side curving away. The teams'
   mascots (the game's own drawings, never changed) sit behind the far rail in high-backed leather chairs, the rail and
   the table hiding their laps, their arms on the rail, a little shadow where they meet it; the far ones a little
   smaller. In front of each, its name on a plate on the rail and its stack of chips on the felt. A dim casino behind,
   out of focus; a lamp over the table, its warm pool of light on the felt.
   Three hands, one a question (lib/stakesTable.ts has the clock): the brass sign at the dealer's place says "Round 1 of
   3"; a card each, face down, dealt from the near edge; each team pushes its bet into its circle, its level on a tag;
   the hand settles, every team at once ("Hard +6": the dealer pays from the near edge; "Hard −6": the dealer takes the
   chips and the card back; Easy: its chip comes home); the cards are collected. Then the winners happy with big stacks,
   the losers glum with small ones; the winners' props (sunglasses and a cap, a cigar, a glass of whisky slid across);
   the biggest winner in the lamp's light. Then each team's points fly up into its box in the game's own header, the
   biggest winner's first, its mascot riding them, and the box lights up (the totals stay: the bets went on them at
   each reveal).
   Nothing in front of a mascot is in its team's colour: the chips gold, black and white, the cards navy and gold, the
   felt green, the rail dark leather and brass; the team's colour only in the writing on its plate (and its total).
   It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the
   phone's own) and its points fly into that header's totals.
   With a TV: on the TV while the result is up (the phones as before). With no TV: on every phone for its 8 seconds,
   then the phone's result as before. Every setup, 2 to 8 teams; a phone upright: the table's far side curves round into
   a horseshoe from 4 teams (each team behind its own bit of rail), held sideways the TV's picture. Never skipped. Motion
   off: the last picture, still. */
import { createContext, Fragment, memo, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/stakes-table.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { crownFit } from "./Crown";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { useUnderHeader } from "./NoTv";
import { useRevealHold } from "./WatchTv";
import { useShowOn } from "@/lib/showHold";
import { hush, playBed, playSound, Snd } from "@/lib/sound";
import { signedPts, skLevelWord } from "@/lib/stakes";
import { sktFlyOrder, sktPlan, sktRanks, sktSecs, type StakesTableData } from "@/lib/stakesTable";
export { stakesOfMany, stakesOfTwo, type StakesTableData } from "@/lib/stakesTable";

/* THE ONE SWITCH (3 Dec, the owner: one scene, both ways). true: the scene sits under the game's header, which stays as
   it is in every game (the default). false: the scene fills the whole screen, the room running up behind the header,
   and of the header only its score boxes stay, on top; the table and everything on it stay under the header's band
   either way. */
export const SKT_UNDER = true;
/* (the screen check's page only: one screen the other way, to see and record it both ways; the game never sets it) */
export const SktWay = createContext<boolean | null>(null);

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const GOOD = "var(--color-ok)", BAD = "var(--color-no)", MID = "#d8d2c4";
const tone = (v: number) => (v > 0 ? GOOD : v < 0 ? BAD : MID);

/* ---------- the table's geometry, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Pt = [number, number];
type Seat = {
  t: number; x: number; y: number;       // the rail's top edge across the mascot's middle (its waist)
  s: number; sc: number;                 // the mascot's width; how near it is (1: the middle of the far side)
  plate: Pt; plateW: number; stack: Pt; circle: Pt; card: Pt; tag: Pt; pill: Pt; glass: Pt; tally: Pt; deal: Pt; bank: Pt;
  rot: number;                           // how its cards lie
};
type Shape = { e: [number, number, number, number] } | { r: [number, number, number, number] };
type Z = { chip: number; card: number; plate: number; tally: number; pill: number; tag: number; rail: number; apron: number; sign: number };
type Geo = { W: number; H: number; up: boolean; shoe: boolean; Z: Z; seats: Seat[]; shapes: Shape[]; apronY: number;
  pool: { x: number; y: number; rx: number; ry: number }; lamp: { x: number; y: number; w: number }; sign: { x: number; y: number; w: number; h: number }; horizon: number };

/* where the rail meets a mascot, from its top (its viewBox y 88: under its arms and its mouth, so it sits with its
   arms on the rail and its face clear) */
const WAIST = 0.8;
const stackMax = (chip: number) => 8 * 0.17 * chip + 0.42 * chip + 4;
const MS_WIDE: Record<number, number> = { 2: 186, 3: 150, 4: 136, 5: 124, 6: 114, 7: 106, 8: 100 };
const SPAN_WIDE: Record<number, number> = { 2: 600, 3: 760, 4: 900, 5: 990, 6: 1060, 7: 1100, 8: 1124 };

/* the TV, and a phone held sideways: the far side of a big oval table, every seat along it */
function geoWide(W: number, H: number, k: number): Geo {
  const two = k === 2, f = two ? clamp(H / 578, 0.72, 1.05) : clamp(H / 520, 0.74, 1.05);
  const Z: Z = two ? { chip: 54 * f, card: 58 * f, plate: 19 * f, tally: 44 * f, pill: 22 * f, tag: 18 * f, rail: 24 * f, apron: 40 * f, sign: 19 * f }
    : { chip: 31 * f, card: 36 * f, plate: 12.5 * f, tally: 26 * f, pill: 14 * f, tag: 13 * f, rail: 18 * f, apron: 38 * f, sign: 16 * f };
  const ms = (MS_WIDE[k] ?? 100) * f, span = ((SPAN_WIDE[k] ?? 1124) * W) / 1280, mH0 = (ms * 128) / 112;
  const y0 = 4 + Z.tally * 0.9 + WAIST * mH0, apronY = H - Z.apron;
  const cx = W / 2, rx = W * 0.8, cy = H * 1.1, ry = cy - y0;
  const seats: Seat[] = [];
  for (let j = 0; j < k; j++) {
    const x = cx + (k === 1 ? 0 : (j / (k - 1) - 0.5) * span), dx = (x - cx) / rx, y = cy - ry * Math.sqrt(Math.max(0, 1 - dx * dx));
    const sc = 1 + (0.9 * (y - y0)) / H, s = ms * sc;
    /* into the felt: the oval's own way in, leaning toward the dealer */
    let nx = -(x - cx) / (rx * rx), ny = -(y - cy) / (ry * ry); const d0 = Math.hypot(nx, ny); nx = nx / d0; ny = ny / d0 + 1; const d1 = Math.hypot(nx, ny); nx /= d1; ny /= d1;
    seats.push(seatAlong(j, x, y, s, sc, nx, ny, Z, apronY, W, H, k));
  }
  return { W, H, up: false, shoe: false, Z, seats, shapes: [{ e: [cx, cy, rx, ry] }], apronY,
    pool: { x: cx, y: y0 + (apronY - y0) * 0.42, rx: W * 0.46, ry: (apronY - y0) * 0.85 },
    lamp: { x: cx, y: two ? Math.max(30, y0 - mH0 * 0.62) : k % 2 ? -6 : 14 * f, w: two ? 250 : 170 } /* (a seat in the middle: the lamp hangs out of sight above it, only its light) */, sign: signAt(W, H, Z), horizon: y0 - mH0 * 0.12 };
}
/* a seat on the far side: its things down the felt in front of it (dn: into the felt, dt: along the rail) */
function seatAlong(t: number, x: number, y: number, s: number, sc: number, nx: number, ny: number, Z: Z, apronY: number, W: number, H: number, k: number): Seat {
  const tx = ny, ty = -nx, P = (dn: number, dt = 0): Pt => [x + nx * dn + tx * dt, y + ny * dn + ty * dt];
  const chip = Z.chip * sc, mH = (s * 128) / 112;
  const dS = Z.rail + Z.plate * 0.95 + 8 + stackMax(chip);
  const rem = apronY - y - dS, dC = dS + clamp(rem * 0.36, chip * 0.95, chip * 3.2);
  const spacing = k > 1 ? Math.min(W * 0.9, ((SPAN_WIDE[k] ?? 1124) * W) / 1280 / (k - 1)) : W;
  return { t, x, y, s, sc, plate: P(2 + Z.plate * 0.72), plateW: Math.min(k === 2 ? 330 : spacing - 16, k === 2 ? W * 0.3 : 9999),
    stack: P(dS, s * 0.16), bank: P(dS, s * 0.16), circle: P(dC), card: P(dC, -(chip * 0.66 + Z.card * sc * 0.58)), tag: P(dC + chip * 0.42 + Z.tag * 0.75),
    pill: P(dC + chip * 0.6 + Z.pill * 1.05), glass: P(dS, -s * 0.36), tally: [x, y - WAIST * mH - Z.tally * 0.22],
    deal: dealFrom(x, W, H, Z), rot: (rnd(t * 7 + 3) - 0.5) * 14 };
}
/* where the dealer's hands are: just off the near edge, toward the seat, never through the sign */
function dealFrom(x: number, W: number, H: number, Z: Z): Pt {
  const cx = W / 2, half = signW(W, Z) / 2 + 24; let dx = (x - cx) * 0.45;
  if (Math.abs(dx) < half) dx = (dx < 0 || (dx === 0 && x < cx) ? -1 : 1) * half;
  return [cx + dx, H + Z.card * 0.9];
}
const signW = (W: number, Z: Z) => Math.min(W * 0.36, Z.sign * 11.5);
function signAt(W: number, H: number, Z: Z) { const w = signW(W, Z), h = Z.sign * 2.5; return { x: W / 2, y: H - h * 0.5 - Z.apron * 0.1, w, h }; }

/* a phone held upright (360 wide): 2 teams side by side, 3 along the far side, 4 to 8 round a horseshoe */
function geoUp(W: number, H: number, k: number): Geo {
  if (k <= 3) {
    const two = k === 2;
    const Z: Z = two ? { chip: 30, card: 32, plate: 12, tally: 26, pill: 14, tag: 12, rail: 13, apron: 26, sign: 12 }
      : { chip: 22, card: 24, plate: 10, tally: 19, pill: 11.5, tag: 10, rail: 11, apron: 24, sign: 11 };
    const ms = two ? 112 : 84, mH0 = (ms * 128) / 112, y0 = 4 + Z.tally * 0.9 + WAIST * mH0, apronY = H - Z.apron;
    const cx = W / 2, rx = two ? 330 : 300, cy = H * 1.12, ry = cy - y0, xs = two ? [97, 263] : [66, 180, 294];
    const seats = xs.map((x, j) => {
      const dx = (x - cx) / rx, y = cy - ry * Math.sqrt(1 - dx * dx), sc = 1 + (0.9 * (y - y0)) / H;
      let nx = 0, ny = 1;
      if (!two) { nx = -(x - cx) / (rx * rx); ny = -(y - cy) / (ry * ry); const d0 = Math.hypot(nx, ny); nx /= d0; ny = ny / d0 + 1.5; const d1 = Math.hypot(nx, ny); nx /= d1; ny /= d1; }
      const st = seatAlong(j, x, y, ms * sc, sc, nx, ny, Z, apronY, W, H, k);
      return { ...st, plateW: two ? 160 : 108 };
    });
    return { W, H, up: true, shoe: false, Z, seats, shapes: [{ e: [cx, cy, rx, ry] }], apronY,
      pool: { x: cx, y: y0 + (apronY - y0) * 0.4, rx: W * 0.55, ry: (apronY - y0) * 0.8 }, lamp: { x: cx, y: two ? Math.max(24, y0 - mH0 * 0.55) : 8, w: two ? 120 : 80 },
      sign: signAt(W, H, Z), horizon: y0 - mH0 * 0.1 };
  }
  /* the horseshoe: a seat or two at the far end, the rest down the sides, each in a bay of rail of its own */
  const Z: Z = { chip: 16, card: 18, plate: 8.6, tally: 15, pill: 10, tag: 9, rail: 9, apron: 22, sign: 10.5 };
  const topN = k % 2 === 0 ? 2 : 1, sideN = (k - topN) / 2, apronY = H - Z.apron;
  const fx0 = 102, fx1 = W - 102, cx = W / 2, rxC = (fx1 - fx0) / 2, ryC = 70;
  const ms0 = 50, mH0 = (ms0 * 128) / 112, capTop = 4 + Z.tally * 0.9 + WAIST * mH0, capCy = capTop + ryC;
  const shapes: Shape[] = [{ e: [cx, capCy, rxC, ryC] }, { r: [fx0, capCy, fx1 - fx0, H + 40 - capCy] }];
  const seats: Seat[] = [];
  const deal = (x: number) => dealFrom(x, W, H, Z);
  /* the far end */
  for (let j = 0; j < topN; j++) {
    const x = topN === 1 ? cx : cx + (j ? 1 : -1) * 40, dx = (x - cx) / rxC, y = capCy - ryC * Math.sqrt(1 - dx * dx);
    const s = ms0, chip = Z.chip, dS = Z.rail + Z.plate + 6 + stackMax(chip);
    const lane = topN === 1 ? cx : cx + (j ? 1 : -1) * 20;
    seats.push({ t: -1, x, y, s, sc: 1, plate: [x, y + 2 + Z.plate * 0.72], plateW: topN === 1 ? 140 : 84, stack: [x + (j ? 1 : -1) * s * 0.22, y + dS], bank: [x + (j ? 1 : -1) * s * 0.22, y + dS],
      circle: [lane, y + dS + 26], card: [lane, y + dS + 52], tag: [lane, y + dS + 26 + chip * 0.45 + Z.tag * 0.7], pill: [lane, y + dS + 26 + chip * 0.5 + Z.pill],
      glass: [x + (j ? -1 : 1) * s * 0.34, y + dS], tally: [x, y - WAIST * ((s * 128) / 112) - Z.tally * 0.22], deal: deal(x), rot: 0 });
  }
  /* down the sides, nearer (bigger) as they come down */
  const yA = capTop + 128, yB = apronY - 62;
  for (let i = 0; i < sideN; i++) {
    const y = sideN === 1 ? (yA + yB) / 2 : yA + ((yB - yA) * i) / (sideN - 1), s = 52 + i * 4, sc = 1 + i * 0.06, chip = Z.chip * sc;
    for (const side of [-1, 1]) {
      const x = side < 0 ? 48 : W - 48, edge = side < 0 ? fx0 : fx1, inw = -side;
      /* its bay: an oval of rail round its lap, joined to the table */
      const L = side < 0 ? x - 0.47 * s : edge - 14, R = side < 0 ? edge + 14 : x + 0.47 * s, bcx = (L + R) / 2, brx = (R - L) / 2, bry = 0.36 * s;
      const h = bry * Math.sqrt(Math.max(0, 1 - ((x - bcx) / brx) ** 2)), bcy = y + h;
      shapes.push({ e: [bcx, bcy, brx, bry] });
      const lane = edge + inw * 40;
      seats.push({ t: -1, x, y, s, sc, plate: [x, y + 2 + Z.plate * 0.72], plateW: 2 * Math.min(x, W - x) - 6, stack: [edge + inw * 14, y + 30 * sc], bank: [edge + inw * 14, y + 30 * sc],
        circle: [lane, y + 10], card: [lane, y - 16], tag: [lane, y + 10 + chip * 0.45 + Z.tag * 0.7], pill: [lane, y + 34], glass: [edge + inw * 16, y - 12],
        tally: [x, y - WAIST * ((s * 128) / 112) - Z.tally * 0.22], deal: deal(edge + inw * 30), rot: 90 + (rnd(i * 5 + side) - 0.5) * 10 });
    }
  }
  /* (teams in order round the table: the far end left to right, then down the left side and down the right) */
  const order: Seat[] = [];
  const top = seats.slice(0, topN), sides = seats.slice(topN), left = sides.filter((s) => s.x < cx), right = sides.filter((s) => s.x > cx);
  [...top, ...left, ...right].forEach((s) => order.push(s));
  /* (seat to team: the far end first, so team A sits at the top) */
  order.forEach((s, t) => { s.t = t; });
  order.sort((a, b) => a.t - b.t);
  return { W, H, up: true, shoe: true, Z, seats: order, shapes, apronY, pool: { x: cx, y: capTop + (apronY - capTop) * 0.4, rx: W * 0.5, ry: (apronY - capTop) * 0.75 },
    lamp: { x: cx, y: topN === 1 ? 4 : Math.max(8, capTop - 34), w: topN === 1 ? 60 : 64 }, sign: signAt(W, H, Z), horizon: capTop - 10 };
}

/* ---------- drawings ---------- */
/* clay chips: gold, black and white, each its own colour round the edge, a ring on top, a little uneven; a soft shadow
   under the stack on the felt. n chips, w wide; columns of eight, side by side (the big winners' stacks) */
const CHIP = [{ top: "#e9b73a", side: "url(#sktCg)", edge: "#8a650f", spot: "#fff6d6", ring: "#fff0bd" },
  { top: "#2a2a31", side: "url(#sktCb)", edge: "#09090c", spot: "#f2efe6", ring: "#d9d4c4" },
  { top: "#f1ece0", side: "url(#sktCw)", edge: "#a39b88", spot: "#1f2a52", ring: "#2a3466" }];
const MIX = [0, 1, 0, 2, 0, 1, 2, 0];
export function chipsBox(n: number, w: number) {
  const per = 8, cols = Math.max(1, Math.ceil(n / per)), th = w * 0.17, ry = w * 0.21, colW = w * 0.94;
  return { W: colW * (cols - 1) + w + 6, H: per * th + ry * 2 + 6, base: per * th + ry + 3, cols, th, ry, colW };
}
function Chips({ n, w, seed = 0, white, at, cls, style }: { n: number; w: number; seed?: number; white?: boolean; at: Pt; cls?: string; style?: CSSProperties }) {
  const B = chipsBox(Math.max(1, n), w), g: ReactNode[] = [];
  for (let c = 0; c < B.cols; c++) {
    const m = Math.min(8, n - c * 8), x00 = 3 + c * B.colW;
    for (let i = 0; i < m; i++) {
      const x0 = x00 + (rnd(seed * 31 + c * 13 + i * 7) - 0.5) * w * 0.07, y = B.base - i * B.th, K = CHIP[white ? 2 : MIX[(i + c * 3 + seed) % MIX.length]];
      g.push(<g key={c + ":" + i}>
        <path d={`M${N(x0)} ${N(y - B.th)} V${N(y)} A${N(w / 2)} ${N(B.ry)} 0 0 0 ${N(x0 + w)} ${N(y)} V${N(y - B.th)} Z`} fill={K.side} />
        {[0.1, 0.36, 0.64, 0.9].map((q, j) => { const ww = w * (j === 0 || j === 3 ? 0.05 : 0.085); return <rect key={j} x={N(x0 + w * q - ww / 2)} y={N(y - B.th * 0.82)} width={N(ww)} height={N(B.th * 0.62 + (j === 0 || j === 3 ? 0 : B.ry * 0.25))} fill={K.spot} opacity=".9" />; })}
        <path d={`M${N(x0)} ${N(y)} A${N(w / 2)} ${N(B.ry)} 0 0 0 ${N(x0 + w)} ${N(y)}`} fill="none" stroke={K.edge} strokeWidth=".7" opacity=".7" />
        <ellipse cx={N(x0 + w / 2)} cy={N(y - B.th)} rx={N(w / 2)} ry={N(B.ry)} fill={K.top} stroke={K.edge} strokeWidth=".6" />
        {i === m - 1 && <><ellipse cx={N(x0 + w / 2)} cy={N(y - B.th)} rx={N(w * 0.36)} ry={N(B.ry * 0.7)} fill="none" stroke={K.ring} strokeWidth={N(Math.max(0.8, w * 0.05))} strokeDasharray={`${N(w * 0.1)} ${N(w * 0.075)}`} opacity=".85" />
          <ellipse cx={N(x0 + w / 2)} cy={N(y - B.th)} rx={N(w * 0.2)} ry={N(B.ry * 0.4)} fill="rgba(255,255,255,.14)" />
          <ellipse cx={N(x0 + w * 0.36)} cy={N(y - B.th - B.ry * 0.35)} rx={N(w * 0.16)} ry={N(B.ry * 0.18)} fill="#fff" opacity=".22" /></>}
      </g>);
    }
  }
  return (
    <svg className={"skt-chips" + (cls ? " " + cls : "")} width={N(B.W)} height={N(B.H)} viewBox={`0 0 ${N(B.W)} ${N(B.H)}`} aria-hidden
      style={{ left: px(at[0] - B.W / 2), top: px(at[1] - B.base - B.ry), ...style }}>
      <ellipse cx={N(B.W / 2)} cy={N(B.base + B.ry * 0.55)} rx={N(B.W * 0.56)} ry={N(B.ry * 1.25)} fill="url(#sktSh)" />
      {g}
    </svg>);
}
const ChipsM = memo(Chips);
/* a bet or a pay on the move: the chips in a box of their own size (the box moves in, the chips inside it move out) */
function MoveChips({ n, w, seed, white, at, cls, style }: { n: number; w: number; seed?: number; white?: boolean; at: Pt; cls: string; style?: CSSProperties }) {
  const B = chipsBox(Math.max(1, n), w);
  return (<div className={cls} style={{ left: px(at[0] - B.W / 2), top: px(at[1] - B.base - B.ry), width: px(B.W), height: px(B.H), ...style }} aria-hidden>
    <Chips n={n} w={w} seed={seed} white={white} at={[B.W / 2, B.base + B.ry]} /></div>);
}

/* a heavy cut-crystal tumbler, amber whisky, an ice cube, its light on the felt */
function Whisky({ w, at, style }: { w: number; at: Pt; style?: CSSProperties }) {
  const h = (w * 46) / 40;
  return (
    <svg className="skt-glass" width={N(w)} height={N(h)} viewBox="0 0 40 46" aria-hidden style={{ left: px(at[0] - w / 2), top: px(at[1] - h * (42 / 46)), ...style }}>
      <ellipse cx="20" cy="42.5" rx="19" ry="3.6" fill="url(#sktAm)" />
      <ellipse cx="20" cy="42" rx="14" ry="2.1" fill="#000" opacity=".5" />
      <path d="M4 4 L36 4 L34.4 41 Q20 43.6 5.6 41 Z" fill="rgba(210,228,255,.1)" />
      <path d="M5.1 17 L34.9 17 L34.5 34.6 L5.5 34.6 Z" fill="url(#sktWh)" />
      <ellipse cx="20" cy="17" rx="14.9" ry="1.9" fill="#f2b75a" />
      <g transform="rotate(16 18 17)"><rect x="11.5" y="10.5" width="12" height="11.5" rx="2.4" fill="rgba(236,248,255,.5)" stroke="rgba(255,255,255,.85)" strokeWidth=".6" />
        <path d="M13 12.5 L21 12 M13.5 15 L15 20" stroke="#fff" strokeWidth=".8" opacity=".7" /></g>
      <path d="M5.5 34.6 L34.5 34.6 L34.4 41 Q20 43.6 5.6 41 Z" fill="rgba(230,240,255,.32)" />
      {[8.5, 12.5, 16.5, 20.5, 24.5, 28.5, 32].map((x, i) => <path key={i} d={`M${x} 6 L${N(x + (x - 20) * -0.04)} 33`} stroke={i % 2 ? "rgba(255,255,255,.5)" : "rgba(40,60,90,.35)"} strokeWidth=".7" />)}
      <path d="M7 36.5 L12 39.5 L17 36.5 L22 39.5 L27 36.5 L32 39.5 M7 39.5 L12 36.5 L17 39.5 L22 36.5 L27 39.5 L32 36.5" stroke="rgba(255,255,255,.55)" strokeWidth=".6" fill="none" />
      <path d="M4 4 L36 4 L34.4 41 Q20 43.6 5.6 41 Z" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.1" />
      <ellipse cx="20" cy="4" rx="16" ry="1.7" fill="none" stroke="rgba(255,255,255,.9)" strokeWidth=".9" />
      <path d="M7.4 7 L8.6 38" stroke="#fff" strokeWidth="1.8" opacity=".75" strokeLinecap="round" />
      <path d="M31.6 7 L30.9 30" stroke="#fff" strokeWidth=".9" opacity=".5" strokeLinecap="round" />
    </svg>);
}

/* what a winner wears at the end, drawn in its body (it moves with it): sunglasses, a cap, a cigar */
function Wear({ kind, props, id }: { kind: number; props: string[]; id: string }) {
  const one = ((kind % 8) + 8) % 8 === 6, f = crownFit(kind), s = f.w / 48;
  return (<>
    <defs>
      <linearGradient id={id + "l"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#030305" /><stop offset=".55" stopColor="#141019" /><stop offset="1" stopColor="#3a2634" /></linearGradient>
      <linearGradient id={id + "c"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#36425f" /><stop offset=".45" stopColor="#1a2136" /><stop offset="1" stopColor="#0a0d18" /></linearGradient>
      <linearGradient id={id + "p"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2a3452" /><stop offset="1" stopColor="#0c1020" /></linearGradient>
      <linearGradient id={id + "g"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8a5530" /><stop offset=".45" stopColor="#6a3a1c" /><stop offset="1" stopColor="#3a1d0c" /></linearGradient>
      <radialGradient id={id + "e"}><stop offset="0" stopColor="#fff2b0" /><stop offset=".35" stopColor="#ff9a2a" /><stop offset=".75" stopColor="#d63a0c" /><stop offset="1" stopColor="#5a1204" /></radialGradient>
      <linearGradient id={id + "b"} x1="0" x2="1"><stop offset="0" stopColor="#8a6418" /><stop offset=".5" stopColor="#ffe18a" /><stop offset="1" stopColor="#8a6418" /></linearGradient>
    </defs>
    {props.includes("cap") && (
      <g transform={`translate(${f.x} ${f.y}) rotate(${f.r}) scale(${N(s)}) translate(-24 -27)`}><g className="skt-pr skt-cap">
        <path d="M2.6 27.6 Q24 32 45.4 27.6 L45 29.6 Q24 34 3 29.6 Z" fill="#000" opacity=".3" />
        <path d="M3 27 C3 12 12 3 24 3 C36 3 45 12 45 27 Q24 30.6 3 27 Z" fill={`url(#${id}c)`} />
        <path d="M24 3.4 Q16.5 12 13 28.6 M24 3.4 Q31.5 12 35 28.6 M24 3.4 Q24 16 24 30" fill="none" stroke="#05070e" strokeWidth=".9" />
        <path d="M23 4 Q15.6 12.4 12.1 28.4 M25 4 Q32.4 12.4 35.9 28.4" fill="none" stroke="#5a6890" strokeWidth=".45" strokeDasharray="1 1" />
        <circle cx="15.6" cy="13.4" r=".9" fill="#05070e" /><circle cx="32.4" cy="13.4" r=".9" fill="#05070e" />
        <path d="M8 13 Q14 5.5 22 4.2" fill="none" stroke="#ffd9a0" strokeWidth="1" opacity=".4" strokeLinecap="round" />
        <path d="M21.6 16.2 Q24 12.6 26.4 16.2 Q26.8 18.6 24.6 18.4 L25.2 20.6 L22.8 20.6 L23.4 18.4 Q21.2 18.6 21.6 16.2 Z" fill={`url(#${id}b)`} />
        <path d="M3 27 Q24 30.6 45 27" fill="none" stroke="#3d4a70" strokeWidth=".8" />
        <path d="M17 27.6 Q38 25 64 30.4 Q60.6 36.6 46 37.4 Q30 37.6 15.6 31.4 Z" fill={`url(#${id}p)`} />
        <path d="M17.6 29.6 Q38 27.4 61.4 31.6" fill="none" stroke="#5a6890" strokeWidth=".45" strokeDasharray="1.2 1" />
        <path d="M15.6 31.4 Q30 37.6 46 37.4 Q60.6 36.6 64 30.4 Q60 34.2 46 35.2 Q30 35.4 16.4 30.6 Z" fill="#04050a" opacity=".8" />
        <circle cx="24" cy="3.4" r="2.1" fill="#141a2c" /><circle cx="23.4" cy="2.8" r=".7" fill="#7a88b0" />
      </g></g>)}
    {props.includes("shades") && (
      <g className="skt-pr skt-shades">
        <path d="M18 44 L26 45.6 M82 44 L74 45.6" stroke="#0b0b0e" strokeWidth="2" strokeLinecap="round" />
        {one ? <path d="M27 42 H73 Q74.4 44 73.4 50 Q71 64.6 50 65.4 Q29 64.6 26.6 50 Q25.6 44 27 42 Z" fill={`url(#${id}l)`} stroke="#0b0b0e" strokeWidth="1.6" />
          : <><path d="M25 44.4 H49 Q50.2 46 49.6 50.4 Q48 61.6 37.6 62 Q26.8 61.6 25.4 51.4 Q24.8 46 25 44.4 Z" fill={`url(#${id}l)`} stroke="#0b0b0e" strokeWidth="1.6" />
            <path d="M51 44.4 H75 Q75.2 46 74.6 51.4 Q73.2 61.6 62.4 62 Q52 61.6 50.4 50.4 Q49.8 46 51 44.4 Z" fill={`url(#${id}l)`} stroke="#0b0b0e" strokeWidth="1.6" />
            <path d="M48.6 46.4 Q50 44.6 51.4 46.4" fill="none" stroke="#0b0b0e" strokeWidth="1.8" /></>}
        {/* (the lamp, in the lenses) */}
        {(one ? [36] : [30, 56]).map((x) => <g key={x}><ellipse cx={x + 1} cy="48" rx="3.6" ry="1.4" fill="#ffe2a6" opacity=".85" transform={`rotate(-12 ${x + 1} 48)`} />
          <path d={`M${x + 9} 49 L${x + 13} 57`} stroke="#fff" strokeWidth="1.1" opacity=".22" strokeLinecap="round" /></g>)}
        <path d={one ? "M28 43 H72" : "M26 45.2 H48.4 M51.6 45.2 H74"} stroke="#5a5a66" strokeWidth=".7" opacity=".7" />
      </g>)}
    {props.includes("cigar") && (
      <g className="skt-pr skt-cigar">
        <path d="M56.6 71.6 L83.2 64.4 L85 70.6 L58.2 76.8 Q55.6 76.6 55.4 74.4 Z" fill={`url(#${id}g)`} />
        {[62, 67, 72, 77, 81].map((x) => <path key={x} d={`M${x} ${N(70 - (x - 57) * 0.27)} L${x + 2.2} ${N(75.4 - (x - 57) * 0.24)}`} stroke="#2a1408" strokeWidth=".45" opacity=".55" />)}
        <path d="M57 72.2 L83 65.2" stroke="#b07a48" strokeWidth=".7" opacity=".55" />
        <path d="M60.6 70.6 L65.4 69.3 L66.9 75 L62.1 76.1 Z" fill={`url(#${id}b)`} />
        <path d="M61.3 72.6 L66 71.4" stroke="#9a1428" strokeWidth="1.1" />
        <path d="M83.2 64.4 L85.6 63.8 L87.2 69.8 L85 70.6 Z" fill="#a49d94" />
        <path d="M85.6 63.8 L87.2 69.8" stroke="#6e6860" strokeWidth=".6" />
        <ellipse className="skt-ember" cx="86.8" cy="66.8" rx="1.9" ry="3.1" fill={`url(#${id}e)`} transform="rotate(-15 86.8 66.8)" />
        <g className="skt-smoke"><path d="M88 63 C85 56 92 50 88.6 43 C85.6 37 91.6 31 88.4 23" fill="none" stroke="#ece6de" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M88.6 60 C92 54 86 47 90.6 40" fill="none" stroke="#ece6de" strokeWidth="1.4" strokeLinecap="round" opacity=".7" /></g>
      </g>)}
  </>);
}
/* the winners' props, by how much they won (the biggest first): never the same two in a row */
const PROPS: string[][] = [["shades", "cap"], ["cigar"], ["whisky"], ["shades"], ["cigar", "whisky"], ["cap"], ["shades", "cigar"], ["whisky"]];
const propsOf = (r: number, two: boolean) => (r < 0 ? [] : two && r === 0 ? ["shades", "cap", "whisky"] : PROPS[r % PROPS.length]);
/* a seat's mascot (drawn again only when its face or its props change, not on every tick of the scene) */
const SeatMascot = memo(function SeatMascot({ t, kind, color, mood, on, pr, id, left, top, w }: { t: number; kind: number; color: string; mood: Mood; on: boolean; pr: string; id: string; left: number; top: number; w: number }) {
  const props = pr ? pr.split(" ") : [];
  return (<div className={"skt-m" + (on ? " on" : "")} style={{ left: px(left), top: px(top), width: px(w), ["--sd" as string]: S(t * 0.07) } as CSSProperties}>
    <Mascot kind={kind} color={color} mood={mood} size={0} delay={t * 0.37} wear={props.some((p) => p !== "whisky") ? <Wear kind={kind} props={props} id={id} /> : undefined} /></div>);
});

/* the room: dark panelled walls, slot machines and a roulette wheel melting into warm bokeh, out of focus */
function Room({ W, H, horizon, up, id, still }: { W: number; H: number; horizon: number; up: boolean; id: string; still: boolean }) {
  const pw = up ? 64 : 118, sw = up ? 34 : 66, slots: ReactNode[] = [], bok: ReactNode[] = [], lit: ReactNode[] = [];
  const panels = (v: string) => { const out: ReactNode[] = []; for (let x = -pw / 2, i = 0; x < W; x += pw, i++) out.push(<g key={i}><rect x={N(x)} y="0" width={pw - 3} height={N(H)} fill={`url(#${v}pn)`} /><rect x={N(x + pw * 0.12)} y={N(H * 0.06)} width={N(pw * 0.76 - 3)} height={N(horizon * 0.62)} rx="3" fill="none" stroke="#7a5424" strokeOpacity=".28" strokeWidth="1.5" /><rect x={N(x + pw - 3)} y="0" width="1.5" height={N(H)} fill="#9a7432" opacity=".3" /></g>);
    return out; };
  for (let x = up ? 6 : 10, i = 0; x < W; x += sw * 1.3, i++) {
    const h = sw * 1.55, y = horizon - h * 0.7 + (i % 2) * 5, scr = ["#ff9d3c", "#ff4f7b", "#3fd0c9", "#ffd35a", "#a77bff"][i % 5];
    slots.push(<g key={i}><rect x={N(x)} y={N(y)} width={sw} height={N(h)} rx={N(sw * 0.16)} fill="#1d1016" /><rect x={N(x + sw * 0.14)} y={N(y + h * 0.12)} width={N(sw * 0.72)} height={N(h * 0.3)} rx="3" fill={scr} opacity=".6" />
      <rect x={N(x + sw * 0.08)} y={N(y - 6)} width={N(sw * 0.84)} height="9" rx="4" fill={scr} opacity=".75" /><rect x={N(x + sw * 0.2)} y={N(y + h * 0.55)} width={N(sw * 0.6)} height={N(h * 0.08)} rx="2" fill="#c9a24a" opacity=".5" /></g>);
  }
  for (let i = 0; i < (up ? 26 : 56); i++) {
    const x = rnd(i) * W, y = rnd(i + 99) * (horizon + 30), r = (up ? 4 : 7) + rnd(i + 7) * (up ? 10 : 22);
    const c = ["#ffcf7a", "#ffb14a", "#ff7a4a", "#ffe9b0", "#ff5a6e", "#7fe0d4", "#ffd36a"][i % 7];
    lit.push(<circle key={i} cx={N(x)} cy={N(y)} r={N(r)} fill={c} />);
    bok.push(<Bokeh key={i} x={N(x)} y={N(y)} r={N(r)} c={c} blur={up ? 4 : 9} id={id + "k" + i} style={{ ["--o0" as string]: N(0.08 + rnd(i + 3) * 0.12), ["--o1" as string]: N(0.22 + rnd(i + 5) * 0.3), ["--d" as string]: S(1.8 + rnd(i + 11) * 2.6), ["--dl" as string]: S(-rnd(i + 13) * 3) } as CSSProperties} />);
  }
  const wx = up ? W * 0.12 : W * 0.09, wy = horizon - (up ? 20 : 46), wr = up ? 30 : 78, segs: ReactNode[] = [];
  for (let i = 0; i < 18; i++) { const a0 = (i / 18) * Math.PI * 2, a1 = ((i + 1) / 18) * Math.PI * 2;
    segs.push(<path key={i} d={`M0 0 L${N(Math.cos(a0) * wr)} ${N(Math.sin(a0) * wr)} A${wr} ${wr} 0 0 1 ${N(Math.cos(a1) * wr)} ${N(Math.sin(a1) * wr)} Z`} fill={i % 2 ? "#b5172b" : "#141016"} />); }
  /* (drawn so it's light to play, the picture the same: the room itself drawn once and kept, never drawn again; the
     wheel's turning drawn again only in a little window round the wheel (the room in that window drawn over, the same,
     with the wheel turning in it); each light of the bokeh blurred once and kept, only its brightness moving) */
  const b1 = up ? 2.6 : 5;
  const room = (v: string, spin: boolean, at?: { x: number; y: number }) => (
    <svg className="skt-room" width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden style={at ? { left: -at.x, top: -at.y } : undefined}>
      <defs>
        <linearGradient id={v + "pn"} x1="0" x2="1"><stop offset="0" stopColor="#2a1210" /><stop offset=".5" stopColor="#3b1b14" /><stop offset="1" stopColor="#21100c" /></linearGradient>
        <radialGradient id={v + "gl"} cx=".5" cy="0" r=".9"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".3" /><stop offset=".5" stopColor="#7a1f24" stopOpacity=".16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={v + "fl"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a0b0a" /><stop offset="1" stopColor="#070304" /></linearGradient>
        <filter id={v + "b1"} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={b1} /></filter>
      </defs>
      <rect width={N(W)} height={N(H)} fill="#0c0507" />
      <g filter={`url(#${v}b1)`}>{panels(v)}</g>
      <rect y={N(horizon)} width={N(W)} height={N(H - horizon)} fill={`url(#${v}fl)`} />
      <rect width={N(W)} height={N(H)} fill={`url(#${v}gl)`} />
      <g filter={`url(#${v}b1)`} opacity=".9">{slots}<g transform={`translate(${N(wx)} ${N(wy)}) scale(1 .42)`}><circle r={wr + 8} fill="#5a3a1a" /><g className={spin ? "skt-wheel" : undefined}>{segs}</g><circle r={N(wr * 0.35)} fill="#c9a24a" /></g></g>
    </svg>);
  /* (the wheel's window: the wheel and its blur, with room to spare) */
  const pad = Math.ceil(b1 * 4) + 2, rr = wr + 8;
  const wn = { x: Math.max(0, Math.floor(wx - rr - pad)), y: Math.max(0, Math.floor(wy - rr * 0.42 - pad)) };
  const wnW = Math.ceil(wx + rr + pad) - wn.x, wnH = Math.ceil(wy + rr * 0.42 + pad) - wn.y;
  return (<>
    {room(id + "s", false)}
    <div className="skt-roomw" style={{ left: wn.x, top: wn.y, width: wnW, height: wnH }} aria-hidden>{room(id + "w", true, wn)}</div>
    {/* (held still, nothing moves: the lights all at once, blurred together, as before) */}
    {still ? <svg className="skt-bokeh" width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
      <defs><filter id={id + "b2"} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={up ? 4 : 9} /></filter></defs>
      <g filter={`url(#${id}b2)`}>{lit}</g></svg>
      : <div className="skt-bokeh" aria-hidden>{bok}</div>}
  </>);
}
/* one light of the bokeh: a circle, blurred as the room's are (its own little picture, kept; only its brightness moves) */
function Bokeh({ x, y, r, c, blur, id, style }: { x: number; y: number; r: number; c: string; blur: number; id: string; style: CSSProperties }) {
  const pad = Math.ceil(blur * 4) + 2, x0 = Math.floor(x - r - pad), y0 = Math.floor(y - r - pad), w = Math.ceil(x + r + pad) - x0, h = Math.ceil(y + r + pad) - y0;
  return (
    <svg width={w} height={h} viewBox={`${x0} ${y0} ${w} ${h}`} style={{ left: x0, top: y0, ...style }} aria-hidden>
      <defs><filter id={id} filterUnits="userSpaceOnUse" x={x0} y={y0} width={w} height={h}><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <circle cx={N(x)} cy={N(y)} r={N(r)} fill={c} filter={`url(#${id})`} />
    </svg>);
}

/* a high-backed leather chair, brass studs round it, tufted (only its top and sides show round the mascot) */
function Chair({ x, y, s }: { x: number; y: number; s: number }) {
  const mH = (s * 128) / 112, w = s * 1.04, top = y - mH * 0.64, h = y + 8 - top, r = w * 0.42, roll = s * 0.075;
  const studs: ReactNode[] = [], chan: ReactNode[] = [], sr = N(Math.max(0.7, s * 0.011)), e = Math.max(2, s * 0.022);
  /* (nail heads all round its edge, close together) */
  const n = Math.max(12, Math.round((Math.PI * w) / 2 / Math.max(3, s * 0.05)));
  for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n); studs.push(<circle key={"t" + i} cx={N(w / 2 - Math.cos(a) * (w / 2 - e))} cy={N(r - Math.sin(a) * (r - e))} r={sr} fill="#e2bd66" />); }
  for (let yy = r + s * 0.05; yy < h - 4; yy += Math.max(3, s * 0.05)) studs.push(<circle key={"l" + yy} cx={N(e)} cy={N(yy)} r={sr} fill="#e2bd66" />, <circle key={"r" + yy} cx={N(w - e)} cy={N(yy)} r={sr} fill="#e2bd66" />);
  /* (channel-tufted: padded ribs down its back) */
  for (let i = 1; i < 6; i++) { const cx = w * 0.12 + (i * w * 0.76) / 6, top0 = r - Math.sqrt(Math.max(0, 1 - ((cx - w / 2) / (w * 0.38)) ** 2)) * r * 0.78 + roll * 1.4;
    chan.push(<g key={i}><path d={`M${N(cx)} ${N(top0)} V${N(h)}`} stroke="#0a0302" strokeWidth={N(Math.max(0.8, s * 0.012))} /><path d={`M${N(cx + Math.max(0.8, s * 0.012))} ${N(top0)} V${N(h)}`} stroke="#7a3422" strokeWidth={N(Math.max(0.5, s * 0.006))} opacity=".55" /></g>); }
  return (
    <svg className="skt-chair" width={N(w)} height={N(h)} viewBox={`0 0 ${N(w)} ${N(h)}`} style={{ left: px(x - w / 2), top: px(top) }} aria-hidden>
      <path d={`M0 ${N(h)} V${N(r)} A${N(w / 2)} ${N(r)} 0 0 1 ${N(w)} ${N(r)} V${N(h)} Z`} fill="url(#sktLe)" />
      <path d={`M${N(w * 0.12)} ${N(h)} V${N(r * 1.02)} A${N(w * 0.38)} ${N(r * 0.78)} 0 0 1 ${N(w * 0.88)} ${N(r * 1.02)} V${N(h)} Z`} fill="url(#sktLi)" />
      {chan}
      {/* (the padded roll along its top, the lamp on it) */}
      <path d={`M${N(roll * 0.6)} ${N(r + roll)} A${N(w / 2 - roll * 0.6)} ${N(r - roll * 0.6)} 0 0 1 ${N(w - roll * 0.6)} ${N(r + roll)}`} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth={N(roll * 0.5)} />
      <path d={`M${N(roll * 0.6)} ${N(r + roll * 0.4)} A${N(w / 2 - roll * 0.6)} ${N(r - roll * 0.6)} 0 0 1 ${N(w - roll * 0.6)} ${N(r + roll * 0.4)}`} fill="none" stroke="url(#sktLr)" strokeWidth={N(roll)} />
      {studs}
      <path d={`M${N(e * 0.6)} ${N(r * 1.15)} A${N(w / 2 - e * 0.6)} ${N(r - e * 0.6)} 0 0 1 ${N(w * 0.58)} ${N(e * 0.5)}`} fill="none" stroke="#ffd59a" strokeWidth={N(Math.max(1, s * 0.014))} opacity=".45" />
    </svg>);
}

/* the table: the felt (its weave, the lamp's pool, darker to the edges), the rail round it (dark padded leather, a brass
   edge), the dealer's own near edge along the bottom; the seats' circles and a shadow where each mascot meets the rail */
function Table({ g, id }: { g: Geo; id: string }) {
  const { W, H, Z, shapes, seats, apronY } = g;
  /* (each part of the table drawn d in from its outer edge: the rail's outer edge is the line the mascots sit behind) */
  const shp = (sh: Shape, p: Record<string, unknown>, k: string, d: number) => ("e" in sh ? <ellipse key={k} cx={N(sh.e[0])} cy={N(sh.e[1])} rx={N(sh.e[2] - d)} ry={N(sh.e[3] - d)} {...p} />
    : <rect key={k} x={N(sh.r[0] + d)} y={N(sh.r[1])} width={N(sh.r[2] - 2 * d)} height={N(sh.r[3])} {...p} />);
  const R = Z.rail, all = (p: Record<string, unknown>, k: string, d = R) => shapes.map((sh, i) => shp(sh, p, k + i, d));
  const cw = (s: Seat) => Z.chip * s.sc;
  return (
    <svg className="skt-table" width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
      <defs>
        <radialGradient id={id + "f"} cx={N(g.pool.x)} cy={N(g.pool.y)} r={N(Math.max(g.pool.rx, g.pool.ry) * 1.2)} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2f9e5c" /><stop offset=".4" stopColor="#1a7a44" /><stop offset=".78" stopColor="#0d4f2b" /><stop offset="1" stopColor="#06301a" /></radialGradient>
        <radialGradient id={id + "p"} cx={N(g.pool.x)} cy={N(g.pool.y)} r={N(g.pool.rx)} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${N(g.pool.x)} ${N(g.pool.y)}) scale(1 ${N(g.pool.ry / g.pool.rx)}) translate(${N(-g.pool.x)} ${N(-g.pool.y)})`}>
          <stop offset="0" stopColor="#ffe0a0" stopOpacity=".2" /><stop offset=".55" stopColor="#ffd080" stopOpacity=".07" /><stop offset="1" stopColor="#ffd080" stopOpacity="0" /></radialGradient>
        <filter id={id + "n"} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={g.up ? 1.3 : 1.05} numOctaves="2" seed="7" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.12" /></filter>
        <filter id={id + "s"} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={N(R * 0.35)} /></filter>
        <clipPath id={id + "c"}>{all({}, "c")}</clipPath>
        <linearGradient id={id + "a"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4a2414" /><stop offset=".3" stopColor="#2a1009" /><stop offset="1" stopColor="#0d0503" /></linearGradient>
        {/* (what the chips, the chairs and the glasses are made of) */}
        <linearGradient id="sktCg" x1="0" x2="1"><stop offset="0" stopColor="#7a5608" /><stop offset=".35" stopColor="#e4ad2a" /><stop offset=".6" stopColor="#c08e14" /><stop offset="1" stopColor="#5e4206" /></linearGradient>
        <linearGradient id="sktCb" x1="0" x2="1"><stop offset="0" stopColor="#050507" /><stop offset=".35" stopColor="#2c2c34" /><stop offset=".6" stopColor="#18181e" /><stop offset="1" stopColor="#030304" /></linearGradient>
        <linearGradient id="sktCw" x1="0" x2="1"><stop offset="0" stopColor="#8f8775" /><stop offset=".35" stopColor="#efe8d8" /><stop offset=".6" stopColor="#cfc7b4" /><stop offset="1" stopColor="#7a7262" /></linearGradient>
        <radialGradient id="sktSh"><stop offset="0" stopColor="#000" stopOpacity=".6" /><stop offset=".6" stopColor="#000" stopOpacity=".25" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <radialGradient id="sktAm"><stop offset="0" stopColor="#ffb040" stopOpacity=".45" /><stop offset=".6" stopColor="#d07818" stopOpacity=".16" /><stop offset="1" stopColor="#d07818" stopOpacity="0" /></radialGradient>
        <linearGradient id="sktWh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e7a040" stopOpacity=".95" /><stop offset=".6" stopColor="#b8621a" stopOpacity=".95" /><stop offset="1" stopColor="#7a3a0a" stopOpacity=".95" /></linearGradient>
        <linearGradient id="sktLe" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#5a2418" /><stop offset=".4" stopColor="#3a120c" /><stop offset="1" stopColor="#170605" /></linearGradient>
        <radialGradient id="sktLi" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#4a1a12" /><stop offset="1" stopColor="#1c0806" /></radialGradient>
        <linearGradient id="sktLr" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#3a140c" /><stop offset=".35" stopColor="#8a4026" /><stop offset=".6" stopColor="#6a2c18" /><stop offset="1" stopColor="#2a0e08" /></linearGradient>
      </defs>
      {/* the rail: dark padded leather, lighter where the lamp catches its top, a brass edge to the felt (drawn round every
          part of the table at once, so where two parts meet there's no rail between them) */}
      {all({ fill: "#120504" }, "k", 0)}
      {all({ fill: "#7c4022" }, "h", R * 0.1)}
      {all({ fill: "#5a2814" }, "l", R * 0.24)}
      {all({ fill: "#3e1a0c" }, "m", R * 0.5)}
      {all({ fill: "#2a1007" }, "n", R * 0.74)}
      {all({ fill: "#d4ab55" }, "b", R * 0.86)}
      {all({ fill: "#8a6420" }, "b2", R * 0.95)}
      {all({ fill: "#0d4f2b" }, "f")}
      <g clipPath={`url(#${id}c)`}>
        <rect width={N(W)} height={N(H)} fill={`url(#${id}f)`} />
        <rect width={N(W)} height={N(H)} filter={`url(#${id}n)`} opacity=".55" />
        {/* (the rail's shadow on the felt, all round) */}
        {all({ fill: "none", stroke: "#000", strokeOpacity: 0.45, strokeWidth: N(R * 1.6), filter: `url(#${id}s)` }, "o")}
        {/* (the printed line and the seats' circles, in gold) */}
        {!g.shoe && "e" in shapes[0] && <ellipse cx={N(shapes[0].e[0])} cy={N(shapes[0].e[1])} rx={N(shapes[0].e[2] * 0.72)} ry={N(shapes[0].e[3] * 0.6)} fill="none" stroke="#e9c86a" strokeOpacity=".3" strokeWidth={g.up ? 1 : 1.6} strokeDasharray={g.up ? "5 4" : "10 7"} />}
        {seats.map((s) => <ellipse key={s.t} cx={N(s.circle[0])} cy={N(s.circle[1])} rx={N(cw(s) * 0.92)} ry={N(cw(s) * 0.56)} fill="none" stroke="#e9c86a" strokeOpacity=".5" strokeWidth={g.up ? 1.1 : 1.8} />)}
        {!g.up && ["♠", "♥", "♦", "♣"].map((c, i) => <text key={i} x={N(W / 2 + (i - 1.5) * (seats.length === 2 ? 70 : 58))} y={N(apronY - Z.apron * 1.6)} textAnchor="middle" fontSize={seats.length === 2 ? 40 : 32} fill="#e9c86a" fillOpacity=".16">{c}</text>)}
        <rect width={N(W)} height={N(H)} fill={`url(#${id}p)`} />
      </g>
      {/* (where each mascot meets the rail: a soft shadow) */}
      {seats.map((s) => <ellipse key={"cs" + s.t} cx={N(s.x)} cy={N(s.y + R * 0.15)} rx={N(s.s * 0.36)} ry={N(R * 0.55)} fill="#000" opacity=".5" filter={`url(#${id}s)`} />)}
      {/* the dealer's near edge */}
      <rect x="0" y={N(apronY)} width={N(W)} height={N(H - apronY)} fill={`url(#${id}a)`} />
      <rect x="0" y={N(apronY)} width={N(W)} height={g.up ? 1.6 : 2.6} fill="#d4ab55" />
      <rect x="0" y={N(apronY + (g.up ? 3 : 5))} width={N(W)} height={g.up ? 1 : 1.5} fill="#ffcf8a" opacity=".18" />
    </svg>);
}

/* the lamp over the table: a long shade, brass trim, warm light under it; its light falling on the felt, dust in it */
function Lamp({ g, top }: { g: Geo; top: number }) {
  const { x, y, w } = g.lamp, h = w * 0.3, Y = top + y;
  return (<>
    <svg className="skt-lamp" width={N(w)} height={N(Y + 8)} viewBox={`0 0 ${N(w)} ${N(Y + 8)}`} style={{ left: px(x - w / 2) }} aria-hidden>
      <defs><linearGradient id="sktLs" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f3a2a" /><stop offset=".6" stopColor="#0f2016" /><stop offset="1" stopColor="#06100a" /></linearGradient>
        <linearGradient id="sktLb" x1="0" x2="1"><stop offset="0" stopColor="#7a5a1e" /><stop offset=".5" stopColor="#f0cf7a" /><stop offset="1" stopColor="#7a5a1e" /></linearGradient></defs>
      {Y - h > 0 && <rect x={N(w / 2 - 1.5)} y="0" width="3" height={N(Y - h + 2)} fill="url(#sktLb)" />}
      <path d={`M${N(w * 0.04)} ${N(Y)} Q${N(w * 0.1)} ${N(Y - h * 0.9)} ${N(w * 0.5)} ${N(Y - h)} Q${N(w * 0.9)} ${N(Y - h * 0.9)} ${N(w * 0.96)} ${N(Y)} Z`} fill="url(#sktLs)" />
      <path d={`M${N(w * 0.2)} ${N(Y - h * 0.7)} Q${N(w * 0.5)} ${N(Y - h * 1.02)} ${N(w * 0.8)} ${N(Y - h * 0.7)}`} fill="none" stroke="#7fd6a0" strokeOpacity=".22" strokeWidth="2" />
      <path d={`M${N(w * 0.04)} ${N(Y)} L${N(w * 0.96)} ${N(Y)}`} stroke="url(#sktLb)" strokeWidth={g.up ? 2 : 4} />
      <ellipse cx={N(w / 2)} cy={N(Y + 1.5)} rx={N(w * 0.42)} ry={N(Math.max(2, h * 0.12))} fill="#fff3cc" />
    </svg>
    {/* (its light, falling to the felt; dust in it) */}
    <div className="skt-cone" style={{ left: px(x - g.pool.rx * 0.62), top: px(Y), width: px(g.pool.rx * 1.24), height: px(top + g.pool.y - Y),
      clipPath: `polygon(${N(50 - ((w * 0.4) / (g.pool.rx * 1.24)) * 100)}% 0, ${N(50 + ((w * 0.4) / (g.pool.rx * 1.24)) * 100)}% 0, 100% 100%, 0 100%)` }}>
      {Array.from({ length: g.up ? 8 : 16 }, (_, i) => <i key={i} style={{ left: N(30 + rnd(i + 40) * 40) + "%", top: N(15 + rnd(i + 41) * 70) + "%", ["--d" as string]: S(4 + rnd(i + 42) * 4), ["--dl" as string]: S(-rnd(i + 43) * 6),
        ["--mx" as string]: px((rnd(i + 44) - 0.5) * 40), ["--my" as string]: px(-20 - rnd(i + 45) * 40) } as CSSProperties} />)}
    </div>
  </>);
}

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

const PER = 2;   // chips a Medium bet
const units = (lv: string) => (lv === "medium" ? 1 : lv === "hard" ? 2 : lv === "expert" ? 3 : 0);
const bankOf = (run: number, unit: number) => Math.max(1, 6 + Math.round((run / Math.max(1, unit)) * PER));

/* the scene itself, W by H (the band under the header; top: the header's height over it, in the full screen) */
export function StakesTable({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: StakesTableData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "skt" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, P = sktPlan(k), nR = Math.min(3, ...d.rounds.map((r) => r.length));
  const g = useMemo(() => (up ? geoUp(W, H, k) : geoWide(W, H, k)), [W, H, k, up]);
  const { Z, seats } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const ranks = sktRanks(d.net), order = sktFlyOrder(d.net), topNet = Math.max(...d.net);
  const R = (n: number) => P.hand(n);
  /* when things change: each hand's sign, bets, settle and end; the end; the props */
  const times = useMemo(() => { const x: number[] = [];
    for (let n = 0; n < nR; n++) x.push(R(n), R(n) + P.at.push, R(n) + P.at.settle, R(n) + P.at.done);
    x.push(P.fin); ranks.forEach((_, r) => x.push(P.fin + 0.15 + r * 0.16)); return x; }, [k]);   // eslint-disable-line react-hooks/exhaustive-deps
  const now = useNow(times, still);
  const hand = (() => { let h = -1; for (let n = 0; n < nR; n++) if (now >= R(n)) h = n; return h; })();

  /* each team's run so far (the hands settled), its chips, its face */
  const runAt = (t: number) => { let v = 0; for (let n = 0; n < nR; n++) if (now >= R(n) + P.at.settle) v += d.rounds[t][n].delta; return v; };
  const bankAt = (t: number) => {
    if (now >= P.fin) return bankOf(d.net[t], d.unit);
    let v = 0; for (let n = 0; n < nR; n++) if (now >= R(n) + P.at.done) v += d.rounds[t][n].delta;
    const b = bankOf(v, d.unit), h = hand;
    if (h >= 0 && now >= R(h) + P.at.push && now < R(h) + P.at.done) { const r = d.rounds[t][h]; return Math.max(0, b - (r.level === "easy" ? 0 : units(r.level) * PER)); }
    return b;
  };
  const moodAt = (t: number): Mood => {
    if (now >= P.fin) { const v = d.net[t]; return v > 0 ? (v === topNet ? "right" : "yay") : v < 0 ? "wrong" : "none"; }
    const h = hand; if (h < 0) return "idle";
    const r = d.rounds[t][h], x = now - R(h);
    if (x >= P.at.settle && (x < P.at.done || h === nR - 1)) return r.delta > 0 ? "right" : r.delta < 0 ? "wrong" : "none";
    if (x >= P.at.push && x < P.at.settle) return "think";
    return "idle";
  };
  const propsOn = (t: number) => { const r = ranks.indexOf(t); return r >= 0 && now >= P.fin + 0.15 + r * 0.16; };

  /* the sounds, where the game's sounds play: the room, the deal, the chips, the settle, the end, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, f: () => void) => ts.push(window.setTimeout(() => { try { f(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    /* (never too loud, even at full volume with several at once: the coin, the chips, the lighter and the points a little
       quieter than elsewhere, the chips taken back just after the coin, the cheer and the ride under the points landing) */
    const bed = playBed("casino", P.landed + 0.4);
    for (let n = 0; n < nR; n++) {
      for (let j = 0; j < Math.min(k, 3); j++) at(R(n) + P.at.deal + j * Math.max(P.dealGap, 0.09) * (k > 3 ? k / 3 : 1), () => playSound("deal"));
      at(R(n) + P.at.push, () => playSound("chips", 0, 0.7));
      const won = T.some((_, t) => d.rounds[t][n].delta > 0), lost = T.some((_, t) => d.rounds[t][n].delta < 0);
      if (won) at(R(n) + P.at.settle, () => Snd.coin(n * 2, 0.3));
      if (lost) at(R(n) + P.at.settle + (won ? 0.3 : 0), () => playSound("dropaway"));
    }
    if (ranks.length) at(P.fin, () => playSound("happy")); else if (d.net.some((v) => v < 0)) at(P.fin, () => playSound("sad"));
    if (ranks.length && d.net.some((v) => v < 0)) at(P.fin + 0.5, () => playSound("sad"));
    const cig = ranks.findIndex((t) => propsOf(ranks.indexOf(t), d.two).includes("cigar")), wsk = ranks.findIndex((t) => propsOf(ranks.indexOf(t), d.two).includes("whisky"));
    if (cig >= 0) at(P.fin + 0.2 + cig * 0.16, () => playSound("lighter", 0, 0.7));
    if (wsk >= 0) at(P.fin + 0.15 + wsk * 0.16 + 0.55, () => playSound("clink"));
    if (topNet > 0) { at(P.fin + 0.3, () => playSound("win", 0)); at(P.fin + 0.45, () => playSound("cheer", 0, 0.7)); }
    if (order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.land(0), () => Snd.point(true, 0.7)); if (order.length > 2) at(P.land(order.length - 1), () => Snd.point(true, 0.7)); }
    return () => { ts.forEach(clearTimeout); bed?.(); };
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its total over its mascot) and to (its total in the game's own header), measured
     a beat before they go; in px of the layer they fly in (the sky over the whole screen) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const st = root.current; if (!st) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = st.getBoundingClientRect().width / (st.offsetWidth || 1);
      order.forEach((t) => { const a = st.querySelector(`[data-skt-tally="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px((Z.tally / 26) * u * (up ? 1.15 : 1)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* each box in the header lights up as its points land (green won, red lost), then is itself again */
  useEffect(() => {
    if (still || !aim) return;
    const ts = order.map((t, n) => window.setTimeout(() => {
      const el = aim(t) as HTMLElement | null, box = (el?.closest(".hud-team, .hs") ?? el) as HTMLElement | null; if (!box || typeof box.animate !== "function") return;
      const c = d.net[t] > 0 ? "rgba(61,220,132,.95)" : "rgba(255,85,102,.95)";
      box.animate([{ boxShadow: "0 0 0 0 rgba(0,0,0,0)", filter: "none" }, { boxShadow: `0 0 0 3px ${c}, 0 0 28px 8px ${c}`, filter: "brightness(1.35)", offset: 0.18 },
        { boxShadow: `0 0 0 2px ${c}, 0 0 18px 4px ${c}`, filter: "brightness(1.1)", offset: 0.6 }, { boxShadow: "0 0 0 0 rgba(0,0,0,0)", filter: "none" }], { duration: 1500, easing: "ease-out" });
      el?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.25 }, { transform: "scale(1)" }], { duration: 600, easing: "cubic-bezier(.3,1.5,.5,1)" });
    }, P.land(n) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = T.map((x, t) => `${x.name}: ${signedPts(d.net[t])}, ${d.rounds[t].map((r) => `${skLevelWord(r.level)} ${signedPts(r.delta)}`).join(", ")}`).join(". ");
  const signN = Math.max(1, Math.min(nR, hand + 1));
  const cls = "skt" + (up ? " up" : " wide") + (g.shoe ? " shoe" : "") + (k === 2 ? " two" : " many") + (still ? " still" : "");
  const cardW = (s: Seat) => Z.card * s.sc, chipW = (s: Seat) => Z.chip * s.sc;
  /* (a motion's start and end, as the element's own CSS: from a point, to a point) */
  const from = (a: Pt, b: Pt, extra?: Record<string, string>) => ({ ["--fx" as string]: px(a[0] - b[0]), ["--fy" as string]: px(a[1] - b[1]), ...extra }) as CSSProperties;
  const to = (a: Pt, b: Pt, extra?: Record<string, string>) => ({ ["--tx" as string]: px(b[0] - a[0]), ["--ty" as string]: px(b[1] - a[1]), ...extra }) as CSSProperties;

  /* a hand on the table: the first from the start (with the scene, as before), the others from their own start; each until the
     next is under way (by then it's all gone: its card, its chips, its tags); the last until the end. Held still, none (all gone). */
  const handOn = (n: number) => !still && (n === 0 || now >= R(n)) && now < (n + 1 < nR ? R(n + 1) + P.at.push : P.fin);
  /* (a hand put on the table later keeps the scene's own clock: its motions start when the scene started, as if it had been
     there all along, so each comes exactly when it did) */
  const t0 = useRef<number | null>(null), onKey = Array.from({ length: nR }, (_, n) => (handOn(n) ? "1" : "0")).join("");
  useLayoutEffect(() => {
    const el = root.current; if (still || !el || typeof el.getAnimations !== "function") return;
    if (t0.current == null) {
      t0.current = Number(document.timeline?.currentTime ?? 0);
      const a = el.querySelector('[data-skt-r="0"]')?.getAnimations({ subtree: true })[0];
      a?.ready.then(() => { if (a.startTime != null) t0.current = Number(a.startTime); }).catch(() => {});
      return;
    }
    for (let n = 1; n < nR; n++) if (onKey[n] === "1") el.querySelectorAll('[data-skt-r="' + n + '"]').forEach((h) => {
      if ((h as HTMLElement).dataset.sktT0) return; (h as HTMLElement).dataset.sktT0 = "1";
      h.getAnimations({ subtree: true }).forEach((a) => { a.startTime = t0.current; }); });
  }, [onKey, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  const flyIn = useMemo(() => still || !sky ? null : (
    <div className={"skt-sky" + (up ? " up" : "")} aria-hidden>{order.map((t, n) => (
      <div key={t} className={"skt-fly" + (d.net[t] < 0 ? " neg" : "") + (n === 0 && d.net[t] > 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>{signedPts(d.net[t])}</b>{d.net[t] > 0 && <i className="skt-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i>}</div>))}</div>),
  [still, sky, aimAt, up, JSON.stringify(d), picks]);   // eslint-disable-line react-hooks/exhaustive-deps
  const fly = flyIn && sky ? createPortal(flyIn, sky) : null;

  /* (what never changes while it plays, made once: the room, the lamp, the chairs, the table, the plates, the three
     hands, the whisky, the light; their motions are CSS on the scene's clock, so the scene's ticks redraw only what
     changes with them: the mascots' faces, the stacks, the totals, the sign) */
  const dKey = JSON.stringify(d);
  const fixed = useMemo(() => ({
    back: <><Room W={W} H={top + H} horizon={top + g.horizon} up={up} id={id + "r"} still={still} /><Lamp g={g} top={top} /></>,
    chairs: seats.map((s) => <Chair key={"ch" + s.t} x={s.x} y={s.y} s={s.s} />),
    table: <><Table g={g} id={id + "t"} />
      <div className="skt-pool" style={{ left: px(g.pool.x - g.pool.rx), top: px(g.pool.y - g.pool.ry * 1.6), width: px(g.pool.rx * 2), height: px(g.pool.ry * 2.4) }} />
      {/* each seat: its name on its plate */}
      {seats.map((s) => <div key={"pl" + s.t} className="skt-plate" style={{ left: px(s.plate[0]), top: px(s.plate[1]), fontSize: px(Z.plate * (s.sc > 1 ? Math.min(1.08, s.sc) : 1)), maxWidth: px(s.plateW) }}>
        <FitLine min={0.55} style={{ color: T[s.t].color }}><bdi>{T[s.t].name}</bdi></FitLine></div>)}</>,
    /* (by hand: each played only while it's on the table, see below) */
    hands: Array.from({ length: nR }, (_, n) => seats.map((s) => { const t = s.t, cw = chipW(s), r = d.rounds[t][n]; {
          const Rn = R(n), u = units(r.level), won = r.delta > 0, lost = r.delta < 0, easy = r.level === "easy";
          const dealAt = Rn + P.at.deal + s.t * P.dealGap, settle = Rn + P.at.settle, home = Rn + P.at.sweep;
          const nearChips: Pt = [s.deal[0] - Math.sign(s.deal[0] - W / 2 || 1) * 30, H + cw];
          const betAt: Pt = [s.circle[0], s.circle[1] + cw * 0.18];
          return (<div key={"h" + t + ":" + n} className="skt-hand" data-skt-r={n}>
            {/* the card, face down, from the near edge; back to it as the hand ends */}
            <div className="skt-card" style={{ left: px(s.card[0] - cardW(s) / 2), top: px(s.card[1] - (cardW(s) * 0.7) / 2), width: px(cardW(s)), height: px(cardW(s) * 0.7), ["--r" as string]: N(s.rot + (rnd(t * 7 + n) - 0.5) * 10) + "deg",
              ["--a0" as string]: S(dealAt), ["--a1" as string]: S(lost ? settle + 0.1 : home), ...from(s.deal, s.card), ...to(s.card, lost ? nearChips : s.deal) } as CSSProperties} />
            {/* the bet, from its stack into its circle; its level on a tag */}
            <MoveChips n={easy ? 1 : u * PER} w={cw} white={easy} seed={t + n * 5} at={betAt} cls="skt-mv skt-bet"
              style={{ ["--a0" as string]: S(Rn + P.at.push + s.t * 0.02), ["--a1" as string]: S(lost ? settle + 0.1 : home), ...from(s.bank, betAt), ...to(betAt, lost ? nearChips : s.bank), ["--d1" as string]: lost ? ".38s" : ".25s" } as CSSProperties} />
            <div className="skt-tag" style={{ left: px(s.tag[0]), top: px(s.tag[1]), fontSize: px(Z.tag), ["--a0" as string]: S(Rn + P.at.push + 0.25), ["--a1" as string]: S(settle - 0.08) } as CSSProperties}><span>{skLevelWord(r.level)}</span></div>
            {/* won: the dealer pays beside it, then it all goes home to its stack */}
            {won && <MoveChips n={u * PER} w={cw} seed={t + n * 9 + 3} at={[betAt[0] + cw * 1.02, betAt[1]]} cls="skt-mv skt-pay"
              style={{ ["--a0" as string]: S(settle), ["--a1" as string]: S(home), ...from(nearChips, [betAt[0] + cw * 1.02, betAt[1]]), ...to([betAt[0] + cw * 1.02, betAt[1]], s.bank) } as CSSProperties} />}
            {/* "Hard +6" */}
            <div className="skt-pill" style={{ left: px(s.pill[0]), top: px(s.pill[1]), fontSize: px(Z.pill), color: tone(r.delta), ["--a0" as string]: S(settle), ["--a1" as string]: S(Rn + P.at.done) } as CSSProperties}>
              <span>{g.shoe ? signedPts(r.delta) : `${skLevelWord(r.level)} ${signedPts(r.delta)}`}</span></div>
          </div>); } })),
    end: <>
      {/* the end: the whisky slid across to the winners that have one; the biggest winner in the light */}
      {seats.map((s) => { const r = ranks.indexOf(s.t); if (r < 0 || !propsOf(r, d.two).includes("whisky")) return null; const w = chipW(s) * 1.05;
        return <Whisky key={"wh" + s.t} w={w} at={s.glass} style={{ ["--a0" as string]: S(P.fin + 0.15 + r * 0.16), ...from([s.glass[0] * 0.6 + (W / 2) * 0.4, H + w], s.glass) } as CSSProperties} />; })}
      {seats.filter((s) => d.net[s.t] === topNet && topNet > 0).map((s) => <div key={"sp" + s.t} className="skt-spot" style={{ left: px(s.x - s.s * 1.1), top: px(s.y - s.s * 1.3), width: px(s.s * 2.2), height: px(s.s * 2.3), ["--a0" as string]: S(P.fin) } as CSSProperties} />)}</>,
  }), [g, dKey, W, H, top, up, id, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      {fixed.back}
      <div className="skt-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the chairs, the mascots in them, the table over their laps */}
        {fixed.chairs}
        {seats.map((s) => { const t = s.t, mH = (s.s * 128) / 112, r = ranks.indexOf(t);
          return <SeatMascot key={"m" + t} t={t} kind={mascotOf(picks, t)} color={T[t].color} mood={moodAt(t)} on={propsOn(t)} pr={propsOf(r, d.two).join(" ")} id={id + "w" + t}
            left={s.x - s.s / 2} top={s.y - WAIST * mH} w={s.s} />; })}
        {fixed.table}
        {/* each seat's stack */}
        {seats.map((s) => <ChipsM key={"bk" + s.t + ":" + bankAt(s.t)} n={bankAt(s.t)} w={chipW(s)} seed={s.t} at={s.bank} cls={"skt-bank" + (now >= P.fin ? (d.net[s.t] > 0 ? " big" : d.net[s.t] < 0 ? " small" : "") : "")} />)}
        {/* the three hands (each on the table from its start until the next is under way, all of it gone by then; held still, none:
            the same picture as before, less to play) */}
        {fixed.hands.map((h, n) => handOn(n) ? <Fragment key={"r" + n}>{h}</Fragment> : null)}
        {fixed.end}
        {/* over each head, its run so far */}
        {seats.map((s) => { const v = now >= P.fin ? d.net[s.t] : runAt(s.t);
          return <div key={"ty" + s.t} className={"skt-tally" + (now >= P.fin ? " fin" : "")} data-skt-tally={s.t} style={{ left: px(s.tally[0]), top: px(s.tally[1]), fontSize: px(Z.tally), color: hand < 0 ? MID : tone(v) }}>
            <span key={v + ":" + (now >= P.fin)}>{signedPts(v)}</span></div>; })}
      </div>
      <div className="skt-vig" />
      {/* the table's sign at the dealer's place: which round (over the vignette, lit by the lamp) */}
      <div className="skt-sign" style={{ left: px(g.sign.x - g.sign.w / 2), top: px(top + g.sign.y - g.sign.h / 2), width: px(g.sign.w), height: px(g.sign.h), fontSize: px(Z.sign) }}>
        <span key={signN}>Round {signN} of {nR}</span></div>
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
   into), over the rest of the stage, while the result is up; SKT_UNDER false: the whole stage, the header's score
   boxes on top */
export function StakesTableTv({ d, sound, hold, under: under0 }: { d: StakesTableData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? SKT_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("skt-on"); if (!under) stage.classList.add("skt-full"); return () => stage.classList.remove("skt-on", "skt-full"); }, [stage, under]);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), sktSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("stakesTable", busy && !hold);
  useLayoutEffect(() => {
    if (!stage) return;
    const bar = stage.querySelector<HTMLElement>(".hud");
    const m = () => { const s = stage.getBoundingClientRect(), k = s.height / (stage.offsetHeight || s.height) || 1; setTop(bar ? Math.max(0, Math.round((bar.getBoundingClientRect().bottom - s.top) / k)) : 0); };
    m(); if (!bar || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect();
  }, [stage]);
  const SH = stage?.offsetHeight || 720, SW = stage?.offsetWidth || 1280;
  return <span ref={setAnchor} hidden>{stage && top != null && createPortal(
    <div className={"skt-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <StakesTable d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), for its 8 seconds, then
   the phone's result as before (the sound only on the phone running the game: lib/sound.ts) */
export function useStakesTableShow(id: string | null, on: boolean, d: StakesTableData | null) {
  const [show, setShow] = useState(false);
  const secs = d ? sktSecs(d) + 0.3 : 0;
  useLayoutEffect(() => {
    if (!on) { setShow(false); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem("qmb-skt:" + id) === "1"; sessionStorage.setItem("qmb-skt:" + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = window.setTimeout(() => setShow(false), secs * 1000);
    return () => clearTimeout(t);
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("stakesTable", show);   // (never cut short: lib/showHold.ts)
  return show;
}
/* with a TV, the Next on the result waits until the table's points have landed, so a tap can't cut it short */
export function useStakesNextHold(key: string | null, d: StakesTableData | null) {
  return useRevealHold(d ? key : null, d ? sktSecs(d) : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones the
   points fly into); held sideways, beside the header's column, the TV's picture */
export function StakesTablePhone({ d, hold, under: under0 }: { d: StakesTableData; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? SKT_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("skt-full"); return () => document.documentElement.classList.remove("skt-full"); }, [under]);
  /* the scene's own size, and how much it's scaled to fit: upright, 360 wide; sideways, the TV's 1280 */
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = clamp((1280 * (size.h - topPx)) / size.w, 440, 1200), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="skt-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><StakesTable d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = clamp((360 * (size.h - topPx)) / size.w, 480, 840), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="skt-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><StakesTable d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"skt-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="skt-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
