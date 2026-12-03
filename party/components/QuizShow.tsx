"use client";
/* STANDARD TRIVIA, THE RESULT: THE GAME-SHOW STUDIO (3 Dec, the owner's pick: option A, "The game-show finale"; 8 seconds
   at most, from the start to the points landing). It replaces the round's lecterns (2 teams, the end of a round) and the
   game's lecterns (3 to 8 teams, the end of a Standard Trivia game).
   A TV quiz studio at its big moment: an LED wall framed in chaser bulbs, a lighting truss with its lamps, beams sweeping
   the stage, a glossy black floor. The teams' mascots (the game's own drawings, never changed) stand behind real contestant
   podiums: brushed steel and navy, a row of bulbs along the top, a white buzzer, its name plate and an amber display.
   The lights come up; the round goes up on the wall ("Round 1", "Rounds 1 and 2"); the displays roll up to each team's
   points (2 teams: the round's; 3 to 8: the game's). Then the result: the winner slams its buzzer, its podium's bulbs
   chase gold, a spotlight finds it, the confetti cannons at the sides fire; each team's place and what it adds pop up over
   its head ("1st +10"), and the result goes up on the wall in the game's own words ("Alexandrinaa win the round", "A tied
   round", "Know It Alls +10"). Then each team's points fly up into its total in the game's own header, the most first,
   the winner's mascot riding them, and the box lights up (lib/quizShow.ts has the clock).
   Nothing in front of a mascot is in its team's colour: the podiums steel and navy, the bulbs warm white and gold, the
   confetti gold, white and silver; the team's colour only in the writing on its name plate (as the casino's).
   It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the
   phone's own) and its points fly into that header's totals.
   With a TV: on the TV while the result is up (the phones as before). With no TV: on every phone once, then the phone's
   result as before. Every setup, 2 to 8 teams; a phone upright: 2 or 3 side by side, 4 to 8 on two tiers; held sideways,
   the TV's picture. Never skipped. Motion off: the last picture, still.
   Light to play (3 Dec, the owner: "the right balance between realistic and how heavy it is"): the studio is one still
   picture; the LED wall a pattern, the bulbs dashed lines; what moves moves by transform and opacity only, no filters or
   blending; the confetti one canvas. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/quiz-show.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { useUnderHeader } from "./NoTv";
import { useRevealHold } from "./WatchTv";
import { SktWay } from "./StakesTable";
import { paid, place } from "./many/PartsMany";
import { useShowOn } from "@/lib/showHold";
import { setDishHold } from "@/lib/dishBar";
import { hush, playBed, playSound, Snd } from "@/lib/sound";
import { MANY_COLORS } from "@/lib/many/logic";
import { qzsFlyOrder, qzsPlan, qzsSecs, type QuizShowData } from "@/lib/quizShow";
import type { Pub } from "@/lib/game";
import type { PubMany } from "@/lib/many/view";
export type { QuizShowData } from "@/lib/quizShow";

/* THE ONE SWITCH (3 Dec, the owner: one scene, both ways). true: the scene sits under the game's header, which stays as
   it is (the default). false: the studio fills the whole screen, running up behind the header, of which only the score
   boxes stay, on top; the podiums and everything on them stay under the header's band either way. (The screen check's
   page turns it the other way for one screen with Secret Stakes' own switch, SktWay.) */
export const QZS_UNDER = true;

/* ---------- the facts ---------- */
/* 2 teams: the end of a round (its points, "Alexandrinaa win the round") */
export function quizOfTwo(pub: Pub): QuizShowData | null {
  if (pub.screen !== "roundScore") return null;
  const p = [...(pub.roundPts ?? [0, 0])], w = p[0] === p[1] ? null : p[0] > p[1] ? 0 : 1;
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), pts: p, places: p.map((_, t) => (w == null || w === t ? 1 : 2)), add: p,
    title: `Round ${pub.r + 1}`, line: { text: w == null ? (p[0] ? "A tied round" : "No points this round") : `${pub.teams[w].name} win the round`, color: w == null ? "#ffe27a" : MANY_COLORS[w] }, two: true };
}
/* 3 to 8 teams: the end of a Standard Trivia game (its points, its places, what each place pays: "Know It Alls +10") */
export function quizOfMany(pub: PubMany): QuizShowData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "quiz" || pub.screen !== "summary") return null;
  const ln = paid(pub);
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), pts: [...S.pts], places: [...S.places], add: pub.teams.map((_, t) => S.award[t] || 0),
    title: g.title, line: { text: ln.text, color: ln.color.startsWith("var(") ? "#ffe27a" : ln.color }, two: pub.teams.length === 2 };
}

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const mh = (ms: number) => (ms * 128) / 112;   // a mascot's box, its width to its height

/* ---------- the stage's geometry, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Seat = { t: number; x: number; base: number; pw: number; ph: number; ms: number; row: number };
type Z = { tag: number; plate: number; wall: number };
type Geo = { W: number; H: number; up: boolean; seats: Seat[]; horizon: number; wallY: number; Z: Z; riser: { y: number; h: number } | null; cannon: { y: number; s: number; x: number } };
const MS_WIDE: Record<number, [number, number, number]> = { 3: [150, 204, 158], 4: [138, 184, 148], 5: [124, 166, 138], 6: [114, 152, 130], 7: [104, 140, 124], 8: [98, 130, 120] };

/* the TV, and a phone held sideways: one row of podiums across the stage, the floor in front of them clear (the winners'
   walk-on mascots walk along it) */
function geoWide(W: number, H: number, k: number): Geo {
  const f = clamp(H / 590, 0.72, 1.12), two = k === 2;
  const [ms0, pw0, ph0] = two ? [160, 236, 156] : MS_WIDE[k] ?? MS_WIDE[8];
  const ms = ms0 * f, pw = Math.min(pw0 * f, (W - 40) / k - 10), ph = ph0 * f, base = H - 128 * f;
  const span = two ? W * 0.38 : Math.min(W - 40 - pw, (pw + (k > 6 ? 18 : 34)) * (k - 1));
  const seats = Array.from({ length: k }, (_, t) => ({ t, x: W / 2 + (k === 1 ? 0 : (t / (k - 1) - 0.5) * span), base, pw, ph, ms, row: 0 }));
  const Z: Z = two ? { tag: 26 * f, plate: 19 * f, wall: 46 * f } : { tag: (k <= 5 ? 20 : 17) * f, plate: (k <= 4 ? 14 : 12) * f, wall: 40 * f };
  const tagTop = base - ph - mh(ms) * 0.8 - Z.tag * 1.6;
  /* (the wall's line clear of the lamps on the truss above it, and of the place tags below it) */
  return { W, H, up: false, seats, horizon: base - ph * 0.55, wallY: Math.min(tagTop - Z.wall * 0.7, Math.max(22 + 46 * f + Z.wall * 0.55, tagTop * 0.46)), Z, riser: null, cannon: { x: 30 * f, y: H - 58 * f, s: f } };
}
/* a phone held upright (360 wide): 2 or 3 side by side; 4 to 8 on two tiers, the back row on a riser */
function geoUp(W: number, H: number, k: number): Geo {
  const fb = H - 30;
  if (k <= 3) {
    const two = k === 2, [ms, pw, ph] = two ? [118, 158, 124] : [86, 110, 98], xs = two ? [92, 268] : [62, 180, 298];
    const Z: Z = two ? { tag: 18, plate: 13, wall: 28 } : { tag: 14, plate: 10, wall: 25 };
    const seats = xs.map((x, t) => ({ t, x, base: fb, pw, ph, ms, row: 0 }));
    const tagTop = fb - ph - mh(ms) * 0.8 - Z.tag * 1.6;
    return { W, H, up: true, seats, horizon: fb - ph * 0.55, wallY: clamp(tagTop * 0.45, Z.wall * 0.8, tagTop - Z.wall * 0.7), Z, riser: null, cannon: { x: 12, y: H - 16, s: 0.42 } };
  }
  const cols = Math.ceil(k / 2), [ms, pw, ph] = cols === 2 ? [96, 132, 106] : cols === 3 ? [76, 104, 92] : [62, 84, 82];
  const Z: Z = cols === 2 ? { tag: 15, plate: 11.5, wall: 25 } : cols === 3 ? { tag: 13, plate: 10, wall: 24 } : { tag: 11.5, plate: 9, wall: 24 };
  const bb = fb - (ph + mh(ms) * 0.8 + Z.tag * 1.7 + 10), sp = W / cols;
  const seats: Seat[] = [];
  for (let t = 0; t < k; t++) { const row = t < cols ? 0 : 1, n = row ? k - cols : cols, j = row ? t - cols : t;
    seats.push({ t, x: W / 2 + (j - (n - 1) / 2) * sp, base: row ? fb : bb, pw, ph, ms, row }); }
  const tagTop = bb - ph - mh(ms) * 0.8 - Z.tag * 1.6;
  return { W, H, up: true, seats, horizon: bb - ph * 0.55, wallY: clamp(tagTop * 0.45, Z.wall * 0.8, tagTop - Z.wall * 0.7), Z, riser: { y: bb - 3, h: fb - ph * 0.6 - bb }, cannon: { x: 12, y: H - 16, s: 0.42 } };
}

/* ---------- drawings ---------- */
/* a row of bulbs: round dots along a line (a dashed line, one element however many) */
const bulbs = (x0: number, x1: number, y: number, gap: number, r: number, off = 0) =>
  <path d={`M${N(x0)} ${N(y)} H${N(x1)}`} stroke="currentColor" strokeWidth={N(r * 2)} strokeLinecap="round" strokeDasharray={`0 ${N(gap * 2)}`} strokeDashoffset={N(-off)} fill="none" />;

/* the studio: the LED wall (a pattern of cells, some brighter, a glow at its middle), its bulbs, the truss and its lamps
   along the top, the glossy floor and its reflections; one still picture (the bulbs blink on their own layers) */
function Studio({ g, top, id }: { g: Geo; top: number; id: string }) {
  const { W, H, up } = g, HT = top + H, wb = top + g.horizon, wt = top + (up ? 14 : 22), cell = up ? 12 : 20, bs = up ? 11 : 18, br = up ? 2 : 3.2;
  const lamps = up ? 4 : 8, ty = top + (up ? 0 : 2), th = up ? 9 : 14;
  /* (full screen, the scene under the header's score boxes: the LED wall goes up behind them, a little dimmer there) */
  const w0 = top > 0 ? 0 : wt;
  /* the truss: a lattice girder across the top */
  let truss = `M0 ${N(ty)} H${N(W)} M0 ${N(ty + th)} H${N(W)}`;
  for (let x = 0; x < W; x += th) truss += ` M${N(x)} ${N(ty)} L${N(x + th)} ${N(ty + th)} M${N(x + th)} ${N(ty)} L${N(x)} ${N(ty + th)}`;
  return (<>
    <svg className="qzs-room" width={N(W)} height={N(HT)} viewBox={`0 0 ${N(W)} ${N(HT)}`} aria-hidden>
      <defs>
        <pattern id={id + "c"} width={cell} height={cell} patternUnits="userSpaceOnUse" x="0" y={N(wt)}><rect x="1" y="1" width={cell - 2} height={cell - 2} rx="1.5" fill="#1a1142" /></pattern>
        <pattern id={id + "d"} width={cell * 5} height={cell * 3} patternUnits="userSpaceOnUse" x="0" y={N(wt)}>
          <rect x="1" y="1" width={cell - 2} height={cell - 2} rx="1.5" fill="#3b2a86" /><rect x={cell * 3 + 1} y={cell + 1} width={cell - 2} height={cell - 2} rx="1.5" fill="#2c1f6a" />
          <rect x={cell * 2 + 1} y={cell * 2 + 1} width={cell - 2} height={cell - 2} rx="1.5" fill="#4a35a8" /></pattern>
        <radialGradient id={id + "g"} cx=".5" cy=".55" r=".65"><stop offset="0" stopColor="#7b55ff" stopOpacity=".5" /><stop offset=".6" stopColor="#3a20a0" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "f"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#191538" /><stop offset=".35" stopColor="#0b0a1c" /><stop offset="1" stopColor="#030208" /></linearGradient>
        <linearGradient id={id + "r"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6a52ff" stopOpacity=".35" /><stop offset="1" stopColor="#6a52ff" stopOpacity="0" /></linearGradient>
        <linearGradient id={id + "h"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#05040d" stopOpacity=".75" /><stop offset="1" stopColor="#05040d" stopOpacity=".35" /></linearGradient>
        <linearGradient id={id + "t"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9aa1b8" /><stop offset="1" stopColor="#4d5266" /></linearGradient>
      </defs>
      <rect width={N(W)} height={N(HT)} fill="#05040d" />
      {/* the LED wall */}
      <rect x="0" y={N(w0)} width={N(W)} height={N(wb - w0)} fill="#0b0720" />
      <rect x="0" y={N(w0)} width={N(W)} height={N(wb - w0)} fill={`url(#${id}c)`} />
      <rect x="0" y={N(w0)} width={N(W)} height={N(wb - w0)} fill={`url(#${id}d)`} opacity=".8" />
      <rect x="0" y={N(w0)} width={N(W)} height={N(wb - w0)} fill={`url(#${id}g)`} />
      {top > 0 && <rect x="0" y="0" width={N(W)} height={N(wt)} fill={`url(#${id}h)`} />}
      {/* its frame, steel, top and bottom */}
      <rect x="0" y={N(wt - (up ? 4 : 6))} width={N(W)} height={up ? 4 : 6} fill="#2b2f3f" />
      <rect x="0" y={N(wb)} width={N(W)} height={up ? 4 : 6} fill="#2b2f3f" />
      {/* the floor: glossy black, the wall's light in it */}
      <rect x="0" y={N(wb + (up ? 4 : 6))} width={N(W)} height={N(HT - wb)} fill={`url(#${id}f)`} />
      <rect x="0" y={N(wb + (up ? 4 : 6))} width={N(W)} height={N((HT - wb) * 0.45)} fill={`url(#${id}r)`} />
      <rect x="0" y={N(wb + (up ? 4 : 6))} width={N(W)} height="1.5" fill="#8c7cff" opacity=".5" />
      {Array.from({ length: up ? 6 : 12 }, (_, i) => <ellipse key={i} cx={N(rnd(i + 3) * W)} cy={N(wb + 14 + rnd(i + 8) * (HT - wb - 20))} rx={N((up ? 8 : 14) + rnd(i) * (up ? 18 : 36))} ry={N(2 + rnd(i + 1) * 3)} fill="#9a82ff" opacity={N(0.06 + rnd(i + 2) * 0.1)} />)}
      {/* a riser for the back row (a phone upright, 4 to 8 teams): its top edge lit */}
      {g.riser && <><rect x="0" y={N(top + g.riser.y)} width={N(W)} height={N(g.riser.h)} fill="#0c0b1e" /><rect x="0" y={N(top + g.riser.y)} width={N(W)} height="2" fill="#c9cfdf" opacity=".55" />
        <rect x="0" y={N(top + g.riser.y + 2)} width={N(W)} height={N(g.riser.h - 2)} fill={`url(#${id}r)`} opacity=".6" /></>}
      {/* the truss and its lamps */}
      <path d={truss} stroke={`url(#${id}t)`} strokeWidth={up ? 1.2 : 1.8} fill="none" opacity=".85" />
      {Array.from({ length: lamps }, (_, i) => { const x = (W * (i + 0.5)) / lamps, s = up ? 0.6 : 1;
        return <g key={i} transform={`translate(${N(x)} ${N(ty + th)}) scale(${s})`}><rect x="-2" y="0" width="4" height="8" fill="#2a2d38" /><rect x="-12" y="6" width="24" height="18" rx="3" fill="#1b1d26" stroke="#4d5263" />
          <ellipse cx="0" cy="24.5" rx="9.5" ry="3.4" fill="#fff4d6" /></g>; })}
    </svg>
    {/* the wall's chaser bulbs, top and bottom: two sets taking turns */}
    {[0, 1].map((n) => <svg key={n} className={"qzs-bulbs " + (n ? "b" : "a")} width={N(W)} height={N(wb - wt + 12)} viewBox={`0 ${N(wt - 6)} ${N(W)} ${N(wb - wt + 12)}`} style={{ top: px(wt - 6) }} aria-hidden>
      <g color="#ffe9b0">{bulbs(bs / 2 + n * bs, W, wt - (up ? 2 : 3), bs, br)}{bulbs(bs / 2 + n * bs, W, wb + (up ? 2 : 3), bs, br)}</g></svg>)}
  </>);
}

/* a contestant's podium: a steel top with its white buzzer, a row of bulbs, the navy front with the display; its
   reflection on the floor */
function Podium({ s, win, id }: { s: Seat; win: boolean; id: string }) {
  const { pw, ph } = s, h = ph * 1.32, y0 = ph * 0.08, nb = Math.max(5, Math.round(pw / 15)), gap = (pw - 16) / (nb - 1), r = N(Math.max(1.6, pw * 0.016));
  return (
    <svg className={"qzs-pod" + (win ? " win" : "")} width={N(pw)} height={N(h)} viewBox={`0 ${N(-y0)} ${N(pw)} ${N(h)}`} style={{ left: px(s.x - pw / 2), top: px(s.base - ph - y0) }} aria-hidden>
      <defs>
        <linearGradient id={id + "s"} x1="0" x2="1"><stop offset="0" stopColor="#6f7690" /><stop offset=".45" stopColor="#e9edf6" /><stop offset=".6" stopColor="#b5bccd" /><stop offset="1" stopColor="#5b6178" /></linearGradient>
        <linearGradient id={id + "n"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#222a5c" /><stop offset="1" stopColor="#0a0d24" /></linearGradient>
        <linearGradient id={id + "r"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1d2350" stopOpacity=".55" /><stop offset="1" stopColor="#1d2350" stopOpacity="0" /></linearGradient>
        <linearGradient id={id + "k"} x1="0" x2="1"><stop offset="0" stopColor="#c9cfdf" stopOpacity="0" /><stop offset=".5" stopColor="#c9cfdf" stopOpacity=".18" /><stop offset="1" stopColor="#c9cfdf" stopOpacity="0" /></linearGradient>
      </defs>
      {/* (its reflection, and its shadow on the floor) */}
      <path d={`M${N(pw * 0.08)} ${N(ph * 1.04)} L${N(pw * 0.92)} ${N(ph * 1.04)} L${N(pw * 0.96)} ${N(ph * 1.3)} L${N(pw * 0.04)} ${N(ph * 1.3)} Z`} fill={`url(#${id}r)`} />
      <ellipse cx={N(pw / 2)} cy={N(ph * 1.045)} rx={N(pw * 0.56)} ry={N(ph * 0.035)} fill="#000" opacity=".6" />
      {/* the buzzer */}
      <ellipse cx={N(pw * 0.74)} cy={N(ph * 0.09)} rx={N(pw * 0.11)} ry={N(pw * 0.034)} fill="#9aa1b8" />
      <path className="qzs-btn" d={`M${N(pw * 0.64)} ${N(ph * 0.085)} q${N(pw * 0.1)} ${N(-ph * 0.1)} ${N(pw * 0.2)} 0 z`} fill="#f4f6fb" />
      {/* the steel top, the bulbs on its front edge */}
      <path d={`M0 ${N(ph * 0.1)} L${N(pw)} ${N(ph * 0.1)} L${N(pw * 0.96)} ${N(ph * 0.24)} L${N(pw * 0.04)} ${N(ph * 0.24)} Z`} fill={`url(#${id}s)`} />
      <g className="qzs-pb" color="#fff1c8">
        <g className="a">{bulbs(8, pw - 7, ph * 0.17, gap / 2 > 0 ? gap / 2 : 6, Number(r))}</g>
      </g>
      {/* the front: navy, a steel rim, the display's black glass */}
      <path d={`M${N(pw * 0.04)} ${N(ph * 0.24)} L${N(pw * 0.96)} ${N(ph * 0.24)} L${N(pw * 0.92)} ${N(ph * 1.04)} L${N(pw * 0.08)} ${N(ph * 1.04)} Z`} fill={`url(#${id}n)`} stroke="#8e97ad" strokeWidth="1.2" />
      <path d={`M${N(pw * 0.06)} ${N(ph * 0.27)} L${N(pw * 0.94)} ${N(ph * 0.27)} L${N(pw * 0.9)} ${N(ph * 1.0)} L${N(pw * 0.5)} ${N(ph * 1.0)} Z`} fill={`url(#${id}k)`} />
      <rect x={N(pw * 0.16)} y={N(ph * 0.48)} width={N(pw * 0.68)} height={N(ph * 0.42)} rx={N(pw * 0.03)} fill="#050403" stroke="#3a3f52" strokeWidth="2" />
      <path d={`M${N(pw * 0.08)} ${N(ph * 1.04)} L${N(pw * 0.92)} ${N(ph * 1.04)}`} stroke="#c9cfdf" strokeWidth="2.5" />
    </svg>);
}

/* the confetti cannons at the sides of the stage: steel tubes on a stand, angled in */
function Cannon({ x, y, s, dir }: { x: number; y: number; s: number; dir: 1 | -1 }) {
  const w = 34 * s, h = 60 * s;
  return (
    <svg className={"qzs-can" + (dir < 0 ? " r" : "")} width={N(w)} height={N(h)} viewBox="0 0 34 60" style={{ left: px(x - w / 2), top: px(y - h), ["--dir" as string]: dir } as CSSProperties} aria-hidden>
      <defs><linearGradient id={"qzsCan" + (dir < 0 ? "r" : "l")} x1="0" x2="1"><stop offset="0" stopColor="#2c3142" /><stop offset=".5" stopColor="#c3cadb" /><stop offset="1" stopColor="#2c3142" /></linearGradient></defs>
      <rect x="9" y="48" width="16" height="12" rx="2" fill="#1b1d26" />
      <g transform={`rotate(${dir * 24} 17 50)`} className="qzs-tube"><rect x="10" y="6" width="14" height="44" rx="3" fill={`url(#qzsCan${dir < 0 ? "r" : "l"})`} />
        <rect x="8.5" y="4" width="17" height="6" rx="2" fill="#e2e6f0" /><rect x="10" y="30" width="14" height="3" fill="#ffd447" opacity=".8" /></g>
    </svg>);
}

/* the confetti: one canvas, gold, white and silver paper fired from the two cannons, fluttering down */
function Confetti({ W, H, at, from, n, u }: { W: number; H: number; at: number; from: { x: number; y: number; dir: number }[]; n: number; u: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext("2d"); if (!cv || !c) return;
    const COL = ["#ffd447", "#fff6d6", "#e7c25a", "#d9dee9", "#ffffff", "#f2b93b", "#b9c1d4"];
    type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; w: number; h: number; c: string; f: number; vf: number };
    let raf = 0, t0 = 0, tl = 0; const ps: P[] = [];
    const start = window.setTimeout(() => {
      from.forEach((o, j) => { for (let i = 0; i < n; i++) { const s = rnd(i * 3 + j * 101), a = (-62 - s * 22) * (Math.PI / 180), v = (9 + rnd(i * 7 + j) * 9) * u;
        ps.push({ x: o.x, y: o.y, vx: Math.cos(a) * v * o.dir, vy: Math.sin(a) * v, r: rnd(i + j) * 6, vr: (rnd(i * 5 + j) - 0.5) * 0.4, w: (5 + rnd(i * 11) * 5) * u, h: (8 + rnd(i * 13) * 6) * u, c: COL[(i + j) % COL.length], f: rnd(i * 17) * 6, vf: 0.12 + rnd(i * 19) * 0.18 }); } });
      const step = (ts: number) => {
        if (!t0) { t0 = ts; tl = ts; } const el = (ts - t0) / 1000, k = Math.min(3, (ts - tl) / 16.7); tl = ts;
        c.clearRect(0, 0, W, H);
        if (el > 3) return;
        const fade = el > 2.4 ? 1 - (el - 2.4) / 0.6 : 1; c.globalAlpha = fade;
        for (const p of ps) {
          const dr = Math.pow(0.975, k); p.vy += 0.32 * u * k; p.vx *= dr; p.vy *= dr; if (p.vy > 2.6 * u) p.vy = 2.6 * u; p.x += (p.vx + Math.sin(p.f) * 0.8 * u) * k; p.y += p.vy * k; p.r += p.vr * k; p.f += p.vf * k;
          c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.f)); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, at * 1000);
    return () => { clearTimeout(start); cancelAnimationFrame(raf); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="qzs-cf" width={Math.round(W)} height={Math.round(H)} style={{ width: px(W), height: px(H) }} aria-hidden />;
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

/* the scene itself, W by H (the band under the header; top: the header's height over it, in the full screen) */
export function QuizShow({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: QuizShowData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "qzs" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, P = qzsPlan(k);
  const g = useMemo(() => (up ? geoUp(W, H, k) : geoWide(W, H, k)), [W, H, k, up]);
  const { Z, seats } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const order = qzsFlyOrder(d), last = Math.max(...d.places);
  /* the winners: 1st, and something to show for it */
  const win = (t: number) => d.places[t] === 1 && d.add[t] > 0;
  const R = P.R, now = useNow([R, R + 0.45], still), res = now >= R;
  const moodAt = (t: number): Mood => {
    if (!res) return "idle";
    if (win(t)) return "right";
    if (!d.add.some((x) => x > 0)) return "none";
    if (d.two) return "wrong";
    return d.places[t] === last && last > 1 ? "wrong" : d.places[t] <= 3 ? "yay" : "idle";
  };
  const showTag = (t: number) => (d.two ? d.add[t] > 0 : true);

  /* the displays roll up together (the most last), written straight into them */
  const digs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const top0 = Math.max(1, ...d.pts);
    if (still) { digs.current.forEach((e, t) => { if (e) e.textContent = String(d.pts[t]); }); return; }
    let raf = 0; const t0 = performance.now();
    const step = () => {
      const s = (performance.now() - t0) / 1000 - P.C0;
      digs.current.forEach((e, t) => { if (!e) return; const dur = P.CD * (d.pts[t] === top0 ? 1 : 0.75 + 0.25 * (d.pts[t] / top0)), q = clamp(s / dur, 0, 1), v = Math.round(d.pts[t] * (1 - Math.pow(1 - q, 2.2)));
        if (e.textContent !== String(v)) e.textContent = String(v); });
      if (s < P.CD + 0.1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the sounds: the studio audience under it all, the lights, the counters, the drumroll to the buzzer, the cannons, the
     fanfare and the applause, the others' sigh, the ride and the points landing (a little quieter than elsewhere, so
     several at once stay under full scale) */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, f: () => void) => ts.push(window.setTimeout(() => { try { f(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    const bed = playBed("studio", P.landed + 0.4);
    at(0.05, () => playSound("open", 0, 0.55));
    at(P.C0 + 0.15, () => playSound("counter", 0, 0.8));
    at(R - 0.82, () => playSound("drumroll"));
    const won = T.some((_, t) => win(t));
    if (won) { at(R, () => playSound("buzzer", 0, 0.7)); at(R + 0.1, () => playSound("cannon", 0, 0.75)); at(R + 0.3, () => playSound("win")); at(R + 0.45, () => playSound("applause", 0, 0.55)); }
    if (T.some((_, t) => moodAt(t) === "wrong")) at(R + 0.6, () => playSound("sad", 0, 0.8));
    if (order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.land(0), () => Snd.point(true, 0.7)); if (order.length > 2) at(P.land(order.length - 1), () => Snd.point(true, 0.7)); }
    return () => { ts.forEach(clearTimeout); bed?.(); };
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* 3 to 8 teams: the header's totals wait at what they were until each team's points land, then roll up (lib/dishBar.ts:
     the game's own header, as the cocktail bar's) */
  useEffect(() => {
    if (still || !aim || d.two) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.add], until: T.map((_, t) => (order.includes(t) ? t0 + P.land(order.indexOf(t)) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its place over its head) and to (its total in the game's own header), measured a
     beat before they go; in px of the layer they fly in (the sky over the whole screen) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const st = root.current; if (!st) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = st.getBoundingClientRect().width / (st.offsetWidth || 1);
      order.forEach((t) => { const a = st.querySelector(`[data-qzs-tag="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px((Z.tag / 20) * u * (up ? 1.25 : 1)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* each box in the header lights up as its points land, then is itself again */
  useEffect(() => {
    if (still || !aim) return;
    const ts = order.map((t, n) => window.setTimeout(() => {
      const el = aim(t) as HTMLElement | null, box = (el?.closest(".hud-team, .hs") ?? el) as HTMLElement | null; if (!box || typeof box.animate !== "function") return;
      const c = "rgba(61,220,132,.95)";
      box.animate([{ boxShadow: "0 0 0 0 rgba(0,0,0,0)" }, { boxShadow: `0 0 0 3px ${c}, 0 0 28px 8px ${c}`, offset: 0.18 },
        { boxShadow: `0 0 0 2px ${c}, 0 0 18px 4px ${c}`, offset: 0.6 }, { boxShadow: "0 0 0 0 rgba(0,0,0,0)" }], { duration: 1500, easing: "ease-out" });
      el?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.25 }, { transform: "scale(1)" }], { duration: 600, easing: "cubic-bezier(.3,1.5,.5,1)" });
    }, P.land(n) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = `${d.title}. ${T.map((x, t) => `${x.name}: ${d.pts[t]}${d.add[t] ? `, ${place(d.places[t])}, +${d.add[t]}` : ""}`).join(". ")}. ${d.line.text}`;
  const cls = "qzs" + (up ? " up" : " wide") + (k === 2 ? " two" : " many") + (still ? " still" : "");
  const z = (s: Seat, n: number) => n + s.row * 4;
  const wallText = now >= R + 0.45 ? d.line : { text: d.title, color: "#ffe27a" };

  const fly = still || !sky ? null : createPortal(
    <div className={"qzs-sky" + (up ? " up" : "")} aria-hidden>{order.map((t, n) => (
      <div key={t} className={"qzs-fly qzs-x" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.add[t]}</b>{win(t) && <i className="qzs-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i>}</div>))}</div>, sky);

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      <Studio g={g} top={top} id={id + "s"} />
      {/* (a sheen across the wall, the beams from the truss: moving by transform only) */}
      <div className="qzs-sheen qzs-x" style={{ top: px(top), height: px(g.horizon) }}><i /></div>
      {Array.from({ length: up ? 4 : 6 }, (_, i) => { const n = up ? 4 : 6, x = (W * (i + 0.5)) / n, L = H * 0.9, wd = up ? 70 : 150, col = ["169,139,255", "255,210,122", "127,215,255"][i % 3];
        return <div key={i} className="qzs-beam qzs-x" style={{ left: px(x - wd / 2), top: px(top + (up ? 16 : 26)), width: px(wd), height: px(L),
          ["--a0" as string]: (i % 2 ? -20 : 14) + "deg", ["--a1" as string]: (i % 2 ? 16 : -18) + "deg", ["--d" as string]: S(2.4 + rnd(i) * 1.4), ["--dl" as string]: S(-rnd(i + 4) * 2) } as CSSProperties}>
          {/* (the cone drawn once, a still picture the sweep turns: no clip to redo as it moves) */}
          <svg width={N(wd)} height={N(L)} viewBox={`0 0 ${N(wd)} ${N(L)}`} aria-hidden><defs><linearGradient id={id + "b" + i} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={`rgb(${col})`} stopOpacity=".2" /><stop offset=".7" stopColor={`rgb(${col})`} stopOpacity=".05" /><stop offset="1" stopColor={`rgb(${col})`} stopOpacity="0" /></linearGradient></defs>
            <path d={`M${N(wd * 0.44)} 0 H${N(wd * 0.56)} L${N(wd)} ${N(L)} H0 Z`} fill={`url(#${id}b${i})`} /></svg></div>; })}
      <div className="qzs-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the round, then the result, on the LED wall */}
        <div className="qzs-wall" style={{ left: px(W / 2), top: px(g.wallY), fontSize: px(Z.wall), maxWidth: px(W - 24), color: wallText.color }}>
          <FitLine key={wallText.text} min={0.5} className={"qzs-wt" + (now >= R + 0.45 ? " res" : "")}><bdi>{wallText.text}</bdi></FitLine></div>
        {/* the winner's spotlight, from the truss, and its pool on the floor */}
        {seats.filter((s) => win(s.t)).map((s) => <div key={"sp" + s.t} className="qzs-spot qzs-x" style={{ left: px(s.x - s.pw * 0.95), top: px(-top), width: px(s.pw * 1.9), height: px(top + s.base + 8), zIndex: z(s, 4), ["--a0" as string]: S(R) } as CSSProperties} />)}
        {seats.filter((s) => win(s.t)).map((s) => <div key={"pl" + s.t} className="qzs-pool qzs-x" style={{ left: px(s.x - s.pw * 0.9), top: px(s.base - s.ph * 0.12), width: px(s.pw * 1.8), height: px(s.ph * 0.24), zIndex: z(s, 4), ["--a0" as string]: S(R) } as CSSProperties} />)}
        {/* the mascots behind their podiums */}
        {seats.map((s) => { const t = s.t, H0 = mh(s.ms);
          return (<div key={"m" + t} className={"qzs-m" + (res && win(t) ? " slam" : "")} style={{ left: px(s.x - s.ms / 2), top: px(s.base - s.ph - H0 * 0.78), width: px(s.ms), zIndex: z(s, 5), ["--sd" as string]: S(0.45 + t * 0.06) } as CSSProperties}>
            <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodAt(t)} size={0} delay={t * 0.37} /></div>); })}
        {seats.map((s) => <div key={"p" + s.t} className="qzs-podw" style={{ zIndex: z(s, 6), ["--sd" as string]: S(0.3 + s.t * 0.04) } as CSSProperties}><Podium s={s} win={res && win(s.t)} id={id + "p" + s.t} /></div>)}
        {/* its name on its plate, its display */}
        {seats.map((s) => <div key={"n" + s.t} className="qzs-plate" style={{ left: px(s.x), top: px(s.base - s.ph + s.ph * 0.355), fontSize: px(Z.plate), maxWidth: px(s.pw * 0.92), zIndex: z(s, 7), ["--sd" as string]: S(0.3 + s.t * 0.04) } as CSSProperties}>
          <FitLine min={0.55} style={{ color: T[s.t].color }}><bdi>{T[s.t].name}</bdi></FitLine></div>)}
        {seats.map((s) => <div key={"d" + s.t} ref={(e) => { digs.current[s.t] = e; }} className={"qzs-dig" + (res && win(s.t) ? " win" : "")} style={{ left: px(s.x), top: px(s.base - s.ph + s.ph * 0.69), fontSize: px(s.ph * 0.34), zIndex: z(s, 7), ["--sd" as string]: S(0.3 + s.t * 0.04) } as CSSProperties}>{still ? d.pts[s.t] : 0}</div>)}
        {/* its place and what it adds, over its head */}
        {seats.map((s) => showTag(s.t) && <div key={"t" + s.t} data-qzs-tag={s.t} className="qzs-tag" style={{ left: px(s.x), top: px(s.base - s.ph - mh(s.ms) * 0.8 - Z.tag * 0.55), fontSize: px(Z.tag), zIndex: 20, ["--a0" as string]: S(R + 0.3 + (win(s.t) ? 0 : 0.25)) } as CSSProperties}>
          <b>{place(d.places[s.t])}</b>{d.add[s.t] > 0 && <i>+{d.add[s.t]}</i>}</div>)}
        {/* the cannons, and their confetti */}
        <Cannon x={g.cannon.x} y={g.cannon.y} s={g.cannon.s} dir={1} />
        <Cannon x={W - g.cannon.x} y={g.cannon.y} s={g.cannon.s} dir={-1} />
        {!still && T.some((_, t) => win(t)) && <Confetti W={W} H={H} at={R + 0.1} n={up ? 34 : k > 4 ? 60 : 52} u={up ? 0.55 : W / 1280}
          from={[{ x: g.cannon.x + 14 * g.cannon.s, y: g.cannon.y - 56 * g.cannon.s, dir: 1 }, { x: W - g.cannon.x - 14 * g.cannon.s, y: g.cannon.y - 56 * g.cannon.s, dir: -1 }]} />}
      </div>
      <div className="qzs-vig" />
      {/* the lights come up */}
      {!still && <div className="qzs-dark" />}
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
   into), over the rest of the stage, while the result is up; QZS_UNDER false: the whole stage, the header's score boxes
   on top */
export function QuizShowTv({ d, sound, hold, under: under0 }: { d: QuizShowData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? QZS_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("qzs-on"); if (!under) stage.classList.add("qzs-full"); return () => stage.classList.remove("qzs-on", "qzs-full"); }, [stage, under]);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), qzsSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("quizShow", busy && !hold);
  useLayoutEffect(() => {
    if (!stage) return;
    const bar = stage.querySelector<HTMLElement>(".hud");
    const m = () => { const s = stage.getBoundingClientRect(), k = s.height / (stage.offsetHeight || s.height) || 1; setTop(bar ? Math.max(0, Math.round((bar.getBoundingClientRect().bottom - s.top) / k)) : 0); };
    m(); if (!bar || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect();
  }, [stage]);
  const SH = stage?.offsetHeight || 720, SW = stage?.offsetWidth || 1280;
  return <span ref={setAnchor} hidden>{stage && top != null && createPortal(
    <div className={"qzs-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <QuizShow d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), then the phone's result as
   before (the sound only on the phone running the game: lib/sound.ts) */
export function useQuizShow(id: string | null, on: boolean, d: QuizShowData | null) {
  const [show, setShow] = useState(false);
  const secs = d ? qzsSecs(d) + 0.3 : 0;
  useLayoutEffect(() => {
    if (!on) { setShow(false); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem("qmb-qzs:" + id) === "1"; sessionStorage.setItem("qmb-qzs:" + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = window.setTimeout(() => setShow(false), secs * 1000);
    return () => clearTimeout(t);
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("quizShow", show);   // (never cut short: lib/showHold.ts)
  return show;
}
/* with a TV, the Next on the result waits until the studio's points have landed, so a tap can't cut it short */
export function useQuizNextHold(key: string | null, d: QuizShowData | null) {
  return useRevealHold(d ? key : null, d ? qzsSecs(d) : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones the
   points fly into); held sideways, beside the header's column, the TV's picture */
export function QuizShowPhone({ d, hold, under: under0 }: { d: QuizShowData; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? QZS_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("qzs-full"); return () => document.documentElement.classList.remove("qzs-full"); }, [under]);
  /* the scene's own size, and how much it's scaled to fit: upright, 360 wide; sideways, the TV's 1280 */
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = clamp((1280 * (size.h - topPx)) / size.w, 440, 1200), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="qzs-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><QuizShow d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = clamp((360 * (size.h - topPx)) / size.w, 440, 840), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="qzs-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><QuizShow d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"qzs-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="qzs-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
