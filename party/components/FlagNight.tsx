"use client";
/* GUESS THE FLAG, THE RESULT: MEDAL NIGHT (3 Dec, the owner's pick: option A, "Medal night", with the owner's fixes the
   same day: "make sure the flag poles are planted in the grass. And that medals are embeded in the mascots assets…
   podium are too tall also… all of these are issues in the 2-player … 8 teams is better…"; and 8 seconds at most,
   from the start to the points landing).
   A stadium at night: the stands full, the floodlights on the roof, the green field, the red running track along the
   bottom. The teams' mascots (the game's own drawings) march out along the track from their sides; the top three hop
   up onto the podium (white blocks, 1 2 3 in gold, silver and bronze, low: a step up, not a tower; 2 teams: both of
   them, each on its own side, tied teams on blocks of the same height), the others stand on the track either side,
   each holding up its own little flag. The number over each head counts up (2 teams: the flags it got; 3 to 8: its
   points). The anthem: the podium teams' flags go up their masts, 1st's the highest; each mast stands in the grass
   beside its team's block, its foot in the ground, a little earth round it. The medals go on, worn round the mascots'
   own necks (drawn in the mascot, so they move with it); the flashbulbs all round the stands, the cheer, the winner in
   the spotlight, the fireworks over the roof. Then each team's points fly up into its total in the game's own header,
   the winner's first, its mascot riding them, and the totals roll up as they land (lib/flagNight.ts has the clock).
   Nothing in front of a mascot is in its team's colour: the blocks white, the medals gold, silver and bronze on navy
   ribbons; a team's colour only in its flags (on its mast behind it, or held up beside it) and in the writing on its
   plate. It never draws scores of its own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no
   TV, the phone's own) and its points fly into that header's totals. The game's own walk-on celebration (the winners
   waving their flags, along the bottom of the TV) still comes on at the bottom: the TV keeps that strip clear for it.
   With a TV: on the TV while the result is up (the phones as before). With no TV: on every phone for its 8 seconds,
   then the phone's result as before. Every setup, 2 to 8 teams; a phone upright: the podium on top, the others in rows
   under it; held sideways, the TV's picture. Never skipped. Motion off: the last picture, still.
   Light to draw (the owner: "the right balance between realistic and how heavy it is to load"): the stadium is one
   still picture; the crowd one drawing; the flashbulbs a few groups and the fireworks one drawing a burst; no filters
   or blending on anything that moves; only transform and opacity move. */
import { Fragment, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/flag-night.css";
import { Mascot, mascotBody, mascotOf, useMascotPicks, type Mood } from "./Mascot";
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
import { hush, playBed, playSound, Snd } from "@/lib/sound";
import { fgsPlan, fgsSecs, type FlagNightData } from "@/lib/flagNight";
export { flagOfMany, flagOfTwo, type FlagNightData } from "@/lib/flagNight";

/* THE ONE SWITCH (as Secret Stakes' casino table: one scene, both ways). true: the scene sits under the game's header,
   which stays as it is in every game (the default). false: the scene fills the whole screen, the stadium running up
   behind the header, and of the header only its score boxes stay, on top; the podium and everything on it stay under
   the header's band either way. (The screen check's page can play one screen the other way: StakesTable's SktWay.) */
export const FGS_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const GOLD = "#f5c518", SILVER = "#d9dee8", BRONZE = "#d08a4a";
const medalOf = (p: number) => (p === 1 ? GOLD : p === 2 ? SILVER : BRONZE);
const digitOf = (p: number) => (p === 1 ? "#c99a06" : p === 2 ? "#8e96a6" : "#b06a2a");

/* ---------- where everything stands, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Spot = { t: number; x: number; y: number; blk: boolean; h: number; size: number; mH: number; cw: number; from: number };
type Mast = { t: number; x: number; base: number; top: number; dir: 1 | -1; fw: number; place: number };
type Z = { msc: number; blk: number; h1: number; num: number; plate: number; rest: number; small: number; flag: number; mast: number; gap: number; f: number };
type Geo = { W: number; H: number; up: boolean; Z: Z; ground: number; trackTop: number; hz: number; bw: number; spots: Spot[]; masts: Mast[]; pod: number[]; rest: number[] };

/* (the bottom strip of the TV kept clear for the game's walk-on celebration, components/Mascot.tsx MascotParade) */
const WALK_ROOM = 96;

function geo(W: number, H: number, d: FlagNightData, up: boolean): Geo {
  const T = d.teams, k = T.length, two = k === 2, P = d.places;
  const f = up ? 1 : clamp(H / (two ? 577 : 520), 0.72, 1.08);
  const Z: Z = up ? (two ? { msc: 116, blk: 148, h1: 56, num: 34, plate: 11.5, rest: 0, small: 0, flag: 58, mast: 3.2, gap: 18, f }
    : { msc: 60, blk: 84, h1: 44, num: 21, plate: 8.6, rest: 50, small: 8.2, flag: 38, mast: 2.4, gap: 2, f })
    : two ? { msc: 160 * f, blk: 214 * f, h1: 80 * f, num: 52 * f, plate: 17 * f, rest: 0, small: 0, flag: 104 * f, mast: 6 * f, gap: 40 * f, f }
      : { msc: 100 * f, blk: 150 * f, h1: 72 * f, num: 30 * f, plate: 11.5 * f, rest: 84 * f, small: 10.5 * f, flag: 66 * f, mast: 4.6 * f, gap: 2, f };
  const all = T.map((_, t) => t);
  const pod0 = all.filter((t) => P[t] <= 3), rest = all.filter((t) => P[t] > 3).sort((a, b) => P[a] - P[b] || a - b);
  /* the podium: 2 teams each on its own side; 3 to 8: the 2nds, then the 1sts in the middle, then the 3rds */
  const pod = two ? [0, 1] : [...pod0.filter((t) => P[t] === 2), ...pod0.filter((t) => P[t] === 1), ...pod0.filter((t) => P[t] === 3)];
  /* (the rest on a phone upright: a row of three, or two rows) */
  const rows = up && !two ? (rest.length === 0 ? 0 : rest.length <= 3 ? 1 : 2) : 0;
  const restMH = (Z.rest * 128) / 112, rowH = Z.small * 1.25 + Z.num * 0.8 + 6 + restMH + 34;
  const ground = up ? (two ? H - 66 : H - 62 - rows * rowH) : H - WALK_ROOM - (two ? 44 : 58) * f;
  const trackTop = ground - (up ? (two ? 40 : 28) : 52 * f);
  const hz = up ? trackTop - (two ? 76 : 54) : Math.min(H * 0.46, trackTop - 64 * f);
  const bw = two ? Z.blk : Math.min(Z.blk, ((up ? W - 16 : W * 0.5)) / Math.max(1, pod.length));
  const hOf = (p: number) => Z.h1 * (p === 1 ? 1 : p === 2 ? 0.7 : 0.46);
  const spots: Spot[] = [];
  pod.forEach((t, j) => {
    const x = W / 2 + (j - (pod.length - 1) / 2) * (bw + Z.gap), h = hOf(P[t]), size = Z.msc;
    spots[t] = { t, x, y: ground - h, blk: true, h, size, mH: (size * 128) / 112, cw: bw, from: x < W / 2 ? -size : W + size };
  });
  if (rest.length) {
    const size = Z.rest, mH = restMH;
    if (up) {
      const r1 = rows === 1 ? rest.length : Math.ceil(rest.length / 2);
      rest.forEach((t, j) => { const row = j < r1 ? 0 : 1, n = row ? rest.length - r1 : r1, q = row ? j - r1 : j, cw = (W - 12) / Math.max(n, 2);
        const x = W / 2 + (q - (n - 1) / 2) * cw, y = ground + 24 + Z.num * 0.8 + 6 + mH * 0.93 + row * rowH;
        spots[t] = { t, x, y, blk: false, h: 0, size, mH, cw, from: x < W / 2 ? -size : W + size }; });
    } else {
      const half = (pod.length * (bw + Z.gap)) / 2, L = W / 2 - half - 22 * f, R = W / 2 + half + 22 * f, nl = Math.ceil(rest.length / 2), nr = rest.length - nl;
      rest.forEach((t, j) => { const left = j % 2 === 0, q = Math.floor(j / 2), n = left ? nl : nr, span = left ? L - 16 : W - 16 - R, cw = span / Math.max(1, n);
        const x = left ? L - cw * (q + 0.5) : R + cw * (q + 0.5);
        spots[t] = { t, x, y: ground + 4 * f, blk: false, h: 0, size, mH, cw, from: left ? -size : W + size }; });
    }
  }
  /* the masts: each in the grass beside its team's block (the outer side: the left half's on the left, the right half's on
     the right), its foot just behind the blocks in front of it, so it shows, planted; its flag flying in over its team,
     the cloth clear of the number over its head */
  const masts: Mast[] = pod.map((t) => {
    const s = spots[t], dir: 1 | -1 = s.x <= W / 2 + 0.5 ? 1 : -1, x = s.x - dir * (bw / 2 + Z.mast * 0.9 + (up ? 1 : 2) * f);
    let base = trackTop - (up ? 7 : 12 * f);
    pod.forEach((u) => { const b = spots[u]; if (Math.abs(x - b.x) < bw / 2 + Z.mast) base = Math.min(base, b.y - (up ? 5 : 8 * f)); });
    base = Math.max(base, hz + (up ? 6 : 10 * f));
    const fw = Z.flag, fh = fw * 0.66, numTop = numAt(s, Z) - Z.num * 0.62;
    return { t, x, base, top: Math.max(up ? 4 : 6, numTop - 8 * (up ? 1 : f) - fh), dir, fw, place: P[t] };
  });
  return { W, H, up, Z, ground, trackTop, hz, bw, spots, masts, pod, rest };
}
/* the number over a head: its middle, just over the top of a jump */
const numAt = (s: Spot, Z: Z) => s.y - s.mH * 0.95 - (s.blk ? Z.num : Z.num * 0.8) * 0.52;

/* ---------- drawings ---------- */
/* the stadium, one still picture: the night sky, the roof's ring, the stands full of people (rows of heads in all
   colours), the wall round the field and its gold line, the field mown in stripes, the red track and its lanes, the
   floodlight banks (unlit: they come on over it) */
function Stadium({ W, H, top, g, id }: { W: number; H: number; top: number; g: Geo; id: string }) {
  const { up, hz, trackTop, Z } = g, f = Z.f, Y = (v: number) => top + v, BH = top + H;
  const sTop = Math.max(top * 0.4, 0) + (up ? 30 : 34 * f), rows = up ? 12 : 16, rh = (Y(hz) - sTop) / rows;
  const stars: ReactNode[] = [], crowd: ReactNode[] = [], pats: ReactNode[] = [], lanes: ReactNode[] = [], stripes: ReactNode[] = [];
  for (let i = 0; i < (up ? 18 : 40); i++) stars.push(<circle key={i} cx={N(rnd(i) * W)} cy={N(rnd(i + 50) * (sTop - 20) + 2)} r={N(0.6 + rnd(i + 9) * 1.1)} fill="#fff" opacity={N(0.25 + rnd(i + 3) * 0.5)} />);
  const cols = ["#e8d5c4", "#c58c6a", "#8a5a3c", "#f1c27d", "#3a2a22", "#ff5a6e", "#4fa3ff", "#ffd35a", "#ffffff", "#7ce35b", "#b98cff"];
  for (let r = 0; r < rows; r++) {
    const y = sTop + r * rh, sp = up ? 6 + r * 0.25 : 8 + r * 0.42, rr = N(sp * 0.36);
    crowd.push(<rect key={"r" + r} x="0" y={N(y)} width={N(W)} height={N(rh + 0.5)} fill={r % 2 ? "#141a33" : "#10152b"} />);
    /* (a row of heads: a stretch of 17, its pattern repeated along the row: one picture, not a piece a head) */
    const n = 17, pw = sp * n;
    pats.push(<pattern key={r} id={id + "c" + r} patternUnits="userSpaceOnUse" x={N((r % 2) * sp * 0.5 - sp / 2)} y={N(y)} width={N(pw)} height={N(rh + 0.5)}>
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={N(sp / 2 + i * sp)} cy={N(rh * 0.55)} r={rr} fill={cols[Math.floor(rnd(r * 131 + i * 7) * cols.length)]} opacity=".5" />)}</pattern>);
    crowd.push(<rect key={"h" + r} x="0" y={N(y)} width={N(W)} height={N(rh + 0.5)} fill={`url(#${id}c${r})`} />);
  }
  for (let i = 0; i < 9; i++) stripes.push(<rect key={i} x={N((i * W) / 8 - W / 16)} y={N(Y(hz))} width={N(W / 16)} height={N(Y(trackTop) - Y(hz))} fill="#fff" opacity=".04" />);
  const lg = up ? 34 : 40 * f;
  for (let y = Y(trackTop) + (up ? 2 : 3); y < BH; y += lg) lanes.push(<rect key={y} x="0" y={N(y)} width={N(W)} height={up ? 1.4 : 2.4 * f} fill="#fff" opacity=".62" />);
  const nb = up ? 3 : 5, lw = up ? 40 : 90 * f, banks: ReactNode[] = [];
  for (let i = 0; i < nb; i++) { const x = (W * (i + 0.5)) / nb, y = sTop - (up ? 16 : 22 * f);
    banks.push(<g key={i}><rect x={N(x - lw / 2)} y={N(y)} width={N(lw)} height={up ? 10 : 14 * f} rx="2" fill="#20263c" /><rect x={N(x - 1.5)} y={N(y + (up ? 10 : 14 * f))} width="3" height={up ? 8 : 12} fill="#20263c" /></g>); }
  return (
    <svg className="fgs-std" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#02030a" /><stop offset="1" stopColor="#101a44" /></linearGradient>
        <linearGradient id={id + "fd"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1c6b34" /><stop offset="1" stopColor="#11502a" /></linearGradient>
        <linearGradient id={id + "tr"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9a3a24" /><stop offset="1" stopColor="#4e190e" /></linearGradient>
        {pats}
        <linearGradient id={id + "hz"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9fb4ff" stopOpacity="0" /><stop offset="1" stopColor="#9fb4ff" stopOpacity=".16" /></linearGradient>
      </defs>
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}sk)`} />{stars}
      <path d={`M0 ${N(sTop - (up ? 26 : 34 * f))} Q${N(W / 2)} ${N(sTop - (up ? 44 : 66 * f))} ${N(W)} ${N(sTop - (up ? 26 : 34 * f))} V${N(sTop)} H0 Z`} fill="#0b0f20" />
      {crowd}
      <rect x="0" y={N(sTop)} width={N(W)} height={N(Y(hz) - sTop)} fill={`url(#${id}hz)`} />
      <rect x="0" y={N(Y(hz) - (up ? 6 : 10 * f))} width={N(W)} height={up ? 6 : 10 * f} fill="#1b2138" />
      <rect x="0" y={N(Y(hz) - (up ? 6 : 10 * f))} width={N(W)} height="2" fill={GOLD} opacity=".5" />
      <rect x="0" y={N(Y(hz))} width={N(W)} height={N(Y(trackTop) - Y(hz) + 1)} fill={`url(#${id}fd)`} />{stripes}
      <rect x="0" y={N(Y(trackTop))} width={N(W)} height={N(BH - Y(trackTop))} fill={`url(#${id}tr)`} />
      <rect x="0" y={N(Y(trackTop))} width={N(W)} height={up ? 3 : 5 * f} fill="#0e3d1f" opacity=".7" />
      {lanes}{banks}
    </svg>);
}

/* the floodlights, coming on a bank at a time (each its lamps and its glare) */
function Floods({ W, top, g }: { W: number; top: number; g: Geo }) {
  const { up, Z } = g, f = Z.f, sTop = Math.max(top * 0.4, 0) + (up ? 30 : 34 * f), nb = up ? 3 : 5, lw = up ? 40 : 90 * f, lh = up ? 10 : 14 * f;
  return (<>{Array.from({ length: nb }, (_, i) => { const x = (W * (i + 0.5)) / nb, y = sTop - (up ? 16 : 22 * f), gw = lw * 2.2, gh = up ? 34 : 56 * f;
    return (
      <svg key={i} className="fgs-fl" width={N(gw)} height={N(gh)} viewBox={`0 0 ${N(gw)} ${N(gh)}`} aria-hidden style={{ left: px(x - gw / 2), top: px(y + lh / 2 - gh / 2), ["--at" as string]: S(0.15 + i * 0.12) } as CSSProperties}>
        <defs><radialGradient id={"fgsGl" + i}><stop offset="0" stopColor="#fffbe8" stopOpacity=".7" /><stop offset=".4" stopColor="#fff2c0" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={N(gw / 2)} cy={N(gh / 2)} rx={N(gw / 2)} ry={N(gh / 2)} fill={`url(#fgsGl${i})`} />
        {Array.from({ length: 6 }, (_, q) => <rect key={q} x={N(gw / 2 - lw / 2 + 3 + (q * (lw - 6)) / 6)} y={N(gh / 2 - lh / 2 + 2)} width={N((lw - 6) / 6 - 2)} height={N(lh - 4)} rx="1" fill="#fffbe8" />)}
      </svg>); })}</>);
}

/* the flashbulbs in the stands: a few groups, each a handful of flashes at once; a few now and then, a storm as the
   medals go on */
function Flashes({ W, top, g, P }: { W: number; top: number; g: Geo; P: ReturnType<typeof fgsPlan> }) {
  const { up, hz, Z } = g, sTop = Math.max(top * 0.4, 0) + (up ? 30 : 34 * Z.f), y0 = sTop + 4, y1 = top + hz - 12;
  const groups = up ? 7 : 11, per = up ? 5 : 7;
  return (<>{Array.from({ length: groups }, (_, i) => {
    const storm = i >= (up ? 2 : 3), at = storm ? P.medals + (i * 0.11) % 0.6 : 0.9 + i * 1.1, r = up ? 6 : 9;
    return (
      <svg key={i} className={"fgs-flash" + (storm ? " storm" : "")} width={N(W)} height={N(y1 - y0)} viewBox={`0 0 ${N(W)} ${N(y1 - y0)}`} aria-hidden style={{ left: 0, top: px(y0), ["--at" as string]: S(at) } as CSSProperties}>
        {Array.from({ length: per }, (_, q) => { const x = rnd(i * 31 + q * 7 + 300) * W, y = rnd(i * 17 + q * 11 + 301) * (y1 - y0);
          return <g key={q}><circle cx={N(x)} cy={N(y)} r={r} fill="url(#fgsFb)" /><circle cx={N(x)} cy={N(y)} r={N(r * 0.28)} fill="#fff" /></g>; })}
      </svg>); })}</>);
}

/* a burst of fireworks over the roof: one drawing, its sparks round it and their trails, opening out and falling */
function Burst({ x, y, R, c, at, up }: { x: number; y: number; R: number; c: string; at: number; up: boolean }) {
  const n = up ? 16 : 22, d = R * 2 + 8, sp: ReactNode[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cx = R + 4 + Math.cos(a) * R, cy = R + 4 + Math.sin(a) * R, tx = R + 4 + Math.cos(a) * R * 0.62, ty = R + 4 + Math.sin(a) * R * 0.62;
    sp.push(<g key={i}><path d={`M${N(tx)} ${N(ty)} L${N(cx)} ${N(cy)}`} stroke={c} strokeWidth={up ? 1.2 : 2} strokeLinecap="round" opacity=".55" />
      <circle cx={N(cx)} cy={N(cy)} r={up ? 2.8 : 4.4} fill={c} opacity=".35" /><circle cx={N(cx)} cy={N(cy)} r={up ? 1.4 : 2.2} fill="#fff" /></g>); }
  return <svg className="fgs-fw" width={N(d)} height={N(d)} viewBox={`0 0 ${N(d)} ${N(d)}`} aria-hidden style={{ left: px(x - d / 2), top: px(y - d / 2), ["--at" as string]: S(at) } as CSSProperties}>{sp}</svg>;
}

/* a team's own flag: its colour, a white band and a star, the cloth waving (dir: which way it flies from the pole) */
function Cloth({ color, w, dir = 1, cls }: { color: string; w: number; dir?: 1 | -1; cls?: string }) {
  const h = w * 0.66;
  return (
    <svg className={"fgs-cl" + (cls ? " " + cls : "")} width={N(w)} height={N(h)} viewBox="0 0 60 40" aria-hidden style={dir < 0 ? { transform: "scaleX(-1)" } : undefined}>
      <g className="fgs-wave"><path d="M0 0 Q15 -3 30 0 T60 0 V40 Q45 43 30 40 T0 40 Z" fill={color} />
        <path d="M0 26 Q15 23 30 26 T60 26 V32 Q45 35 30 32 T0 32 Z" fill="#fff" opacity=".92" />
        <path d="M14 7 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8z" fill="#fff" />
        <path d="M0 0 Q15 -3 30 0 T60 0 V40 Q45 43 30 40 T0 40 Z" fill="url(#fgsCs)" /></g>
    </svg>);
}

/* a mast in the grass: its foot in the ground, a little earth round it and its shadow; the pole, the gold ball on top;
   its flag goes up it */
function MastPole({ m, Z, team }: { m: Mast; Z: Z; team: string }) {
  const w = Z.mast, h = m.base - m.top, ew = w * 5.2, eh = w * 1.6, fh = m.fw * 0.66;
  return (<>
    <svg className="fgs-mast" width={N(ew + 4)} height={N(h + w * 2 + eh)} viewBox={`0 0 ${N(ew + 4)} ${N(h + w * 2 + eh)}`} aria-hidden style={{ left: px(m.x - ew / 2 - 2), top: px(m.top - w * 2) }}>
      {/* (its shadow on the grass, the earth round its foot, a few blades of grass over it) */}
      <ellipse cx={N(ew / 2 + 2 + w * 1.6)} cy={N(h + w * 2)} rx={N(ew * 0.48)} ry={N(eh * 0.42)} fill="#000" opacity=".3" />
      <ellipse cx={N(ew / 2 + 2)} cy={N(h + w * 2)} rx={N(ew * 0.36)} ry={N(eh * 0.48)} fill="#5a3a1c" />
      <ellipse cx={N(ew / 2 + 2)} cy={N(h + w * 2 - eh * 0.12)} rx={N(ew * 0.26)} ry={N(eh * 0.3)} fill="#7a5028" />
      <rect x={N(ew / 2 + 2 - w / 2)} y={N(w * 2)} width={N(w)} height={N(h)} rx={N(w / 2)} fill="url(#fgsPl)" />
      <ellipse cx={N(ew / 2 + 2)} cy={N(h + w * 2)} rx={N(w * 0.8)} ry={N(w * 0.32)} fill="#3a2410" />
      {[-1.6, -0.9, 0.7, 1.5].map((q, i) => <path key={i} d={`M${N(ew / 2 + 2 + q * w)} ${N(h + w * 2 + eh * 0.2)} q${N(q * 0.4)} ${N(-w * 1.4)} ${N(q * 0.9)} ${N(-w * 2.1)}`} stroke="#2f8f4a" strokeWidth={N(Math.max(0.8, w * 0.32))} fill="none" strokeLinecap="round" />)}
      <circle cx={N(ew / 2 + 2)} cy={N(w * 1.6)} r={N(w * 1.15)} fill="url(#fgsBall)" />
    </svg>
    {/* (its flag, at the top once raised; it comes up from the foot) */}
    <div className="fgs-flag" style={{ left: px(m.dir > 0 ? m.x + w * 0.4 : m.x - w * 0.4 - m.fw), top: px(m.top + w * 0.4), ["--rise" as string]: px(Math.max(0, m.base - m.top - fh - w * 4)) } as CSSProperties}>
      <Cloth color={team} w={m.fw} dir={m.dir} />
    </div>
  </>);
}

/* the medal, worn (3 Dec, the owner: "not properly fitting the entire body/neck... too short, and don't curve
   naturally"): a wide navy ribbon with a white stripe from the mascot's sides, curving down round its front to the medal
   on its chest; cut to the mascot's own shape, so it wraps round every body and goes behind at the sides. Drawn in its
   body, so it moves with it */
const Medal = ({ p, at, kind }: { p: number; at: number; kind: number }) => {
  const id = useId().replace(/:/g, ""), band = "M0 42 C6 70 28 80 44.5 80.5 M100 42 C94 70 72 80 55.5 80.5";
  return (
  <g className="fgs-medal" style={{ ["--at" as string]: S(at) } as CSSProperties}>
    <defs><clipPath id={id + "c"}><path d={mascotBody(kind)} /></clipPath></defs>
    <g clipPath={`url(#${id}c)`}>
      <path d={band} stroke="rgba(0,0,0,.28)" strokeWidth="9" strokeLinecap="round" fill="none" transform="translate(0 1.6)" />
      <path d={band} stroke="#1d2a6e" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d={band} stroke="#c21a34" strokeWidth="4.2" strokeLinecap="round" fill="none" opacity=".9" />
      <path d={band} stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M1 40 C7 66 28 76 44.5 77" stroke="rgba(255,255,255,.28)" strokeWidth="1" fill="none" />
    </g>
    <path d="M44 78 L50 83 L56 78" stroke="#1d2a6e" strokeWidth="6" strokeLinejoin="round" fill="none" />
    <rect x="44.5" y="77.5" width="11" height="5.4" rx="1.5" fill="#d8bf6a" stroke="rgba(0,0,0,.35)" strokeWidth=".8" />
    <circle cx="50" cy="89.5" r="10.5" fill={medalOf(p)} stroke="rgba(0,0,0,.5)" strokeWidth="1.6" />
    <circle cx="50" cy="89.5" r="7.2" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1" />
    <text x="50" y="93.5" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="11" fill="rgba(0,0,0,.5)">{p}</text>
    <path d="M43.5 84.5 Q46 81 50 80.6" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".75" strokeLinecap="round" />
  </g>); };
/* a little flag of its own, held up in its right hand (its arm raised to hold it: flag-night.css) */
const HandFlag = ({ color }: { color: string }) => (
  <g className="fgs-hf">
    <path d="M101 82 V3" stroke="#d9dee8" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="101" cy="2.2" r="2.4" fill={GOLD} />
    <g className="fgs-wave"><path d="M102.2 4 Q109 2 116 4 T130 4 V23 Q123 25 116 23 T102.2 23 Z" fill={color} />
      <path d="M102.2 16.5 Q109 14.5 116 16.5 T130 16.5 V19.5 Q123 21.5 116 19.5 T102.2 19.5 Z" fill="#fff" opacity=".92" />
      <path d="M108.6 7.4 l1.3 2.7 3 .4 -2.2 2 .5 3 -2.6 -1.4 -2.6 1.4 .5 -3 -2.2 -2 3 -.4z" fill="#fff" /></g>
  </g>);

/* a number counting up from 0 (its own little clock) */
function Count({ to, at, dur, still }: { to: number; at: number; dur: number; still: boolean }) {
  const [v, setV] = useState(still ? to : 0);
  useEffect(() => {
    if (still) { setV(to); return; }
    setV(0); const n = Math.max(1, Math.min(to, Math.round(dur * 18))), ts: number[] = [];
    for (let i = 1; i <= n; i++) ts.push(window.setTimeout(() => setV(Math.round((to * i) / n)), (at + (dur * i) / n) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [to, at, dur, still]);
  return <>{v}</>;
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
export function FlagNight({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: FlagNightData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "fgs" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, P = fgsPlan(d);
  const g = useMemo(() => geo(W, H, d, up), [W, H, up, d]);
  const { Z, spots, masts, pod, rest } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const medalled = (t: number) => d.places[t] <= 3 && d.num[t] > 0;
  const best = Math.min(...d.places.filter((_, t) => d.award[t] > 0), 99);
  const champs = T.map((_, t) => t).filter((t) => d.award[t] > 0 && d.places[t] === best);
  const podMedals = pod.filter(medalled);
  const medalAt = (t: number) => P.medals + Math.max(0, podMedals.indexOf(t)) * P.medalGap;
  const times = useMemo(() => [...podMedals.map(medalAt), P.medals + 0.2], [k]);   // eslint-disable-line react-hooks/exhaustive-deps
  const now = useNow(times, still);
  const moodOf = (t: number): Mood => {
    if (spots[t]?.blk && medalled(t)) return now >= medalAt(t) + 0.1 ? (champs.includes(t) ? "right" : "yay") : "idle";
    return now >= P.medals + 0.2 ? "yay" : "idle";
  };

  /* the sounds, where the game's sounds play: the stadium under it all, the floodlights, the march, the hop, the anthem,
     the medals, the flashbulbs and the cheer, the fireworks, the points (never too loud: the loud ones a little
     quieter here, several at once) */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, f: () => void) => ts.push(window.setTimeout(() => { try { f(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    const bed = playBed("stadium", P.landed + 0.5);
    at(P.lights, () => playSound("spotlight", 0, 0.8));
    at(P.march + 0.05, () => playSound("march", 0, 0.8));
    if (pod.length) at(P.hop, () => playSound("jump", 0, 0.8));
    at(P.anthem - 0.1, () => Snd.trumpet());
    if (podMedals.length) at(P.medals, () => playSound("crown", 0, 0.8));
    at(P.cheer, () => playSound("flashbulbs", 0, 0.8));
    at(P.cheer + 0.05, () => playSound("cheer", 0, 0.7));
    at(P.fireworks, () => playSound("firework", 0, 0.45));
    at(P.fireworks + 0.55, () => playSound("firework", 0, 0.35));
    if (P.order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.first, () => Snd.point(true, 0.7)); if (P.order.length > 2) at(P.landed, () => Snd.point(true, 0.6)); }
    return () => { ts.forEach(clearTimeout); bed?.(); };
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the header's totals wait while the points are in the air, each rolling up as its own land (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (d.award[t] > 0 ? t0 + P.landOf(t) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its number over its head) and to (its total in the game's own header), measured
     a beat before they go; in px of the layer they fly in (the sky over the whole screen) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const st = root.current; if (!st) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = st.getBoundingClientRect().width / (st.offsetWidth || 1);
      P.order.forEach((t) => { const a = st.querySelector(`[data-fgs-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px(((up ? 1.15 : d.two ? 1.25 : 1) * u * Z.num) / (up ? 21 : 30)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${d.num[t]}, +${d.award[t]}`).join("; ");
  const cls = "fgs" + (up ? " up" : " wide") + (d.two ? " two" : " many") + (still ? " still" : "");
  const f = Z.f, gy = (v: number) => px(v);

  const fly = still || !sky ? null : createPortal(
    <div className={"fgs-sky" + (up ? " up" : "")} aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"fgs-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="fgs-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  /* the fireworks: over the roof, gold and white, and the winner's colour */
  const fwc = [GOLD, "#ffffff", ...(champs.length ? [T[champs[0]].color] : []), "#ff7a4a"];
  const sTop = Math.max(top * 0.4, 0) + (up ? 30 : 34 * f);
  const bursts = Array.from({ length: up ? 4 : 7 }, (_, b) => {
    const x = W * (0.1 + 0.8 * rnd(b + 70)), y = sTop * 0.35 + (top + g.hz * 0.55 - sTop * 0.35) * (0.15 + rnd(b + 71) * 0.55), R = (up ? 38 : 100 * f) * (0.7 + rnd(b + 72) * 0.5);
    return <Burst key={b} x={x} y={y} R={R} c={fwc[b % fwc.length]} at={P.fireworks + b * P.fwGap} up={up} />; });

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H), ["--an" as string]: S(P.anthem), ["--ad" as string]: S(P.anthemDur) } as CSSProperties} role="img" aria-label={label}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><defs>
        <linearGradient id="fgsCs" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset=".25" stopColor="#000" stopOpacity=".22" /><stop offset=".5" stopColor="#fff" stopOpacity=".18" /><stop offset=".75" stopColor="#000" stopOpacity=".2" /><stop offset="1" stopColor="#fff" stopOpacity=".1" /></linearGradient>
        <linearGradient id="fgsPl" x1="0" x2="1"><stop offset="0" stopColor="#7d8597" /><stop offset=".45" stopColor="#f4f6fa" /><stop offset="1" stopColor="#8b93a5" /></linearGradient>
        <radialGradient id="fgsBall" cx=".35" cy=".3"><stop offset="0" stopColor="#fff7c2" /><stop offset=".5" stopColor={GOLD} /><stop offset="1" stopColor="#9b7406" /></radialGradient>
        <radialGradient id="fgsFb"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".35" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs></svg>
      <Stadium W={W} H={H} top={top} g={g} id={id + "s"} />
      <div className="fgs-back">
        <Floods W={W} top={top} g={g} />
        <Flashes W={W} top={top} g={g} P={P} />
        {bursts}
      </div>
      <div className="fgs-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the masts in the grass, their flags going up */}
        {masts.map((m) => <MastPole key={"ms" + m.t} m={m} Z={Z} team={T[m.t].color} />)}
        {/* the winner in the spotlight (behind it, from the roof down to its block) */}
        {champs.filter((t) => spots[t]).map((t) => { const s = spots[t], w = s.size * 1.6;
          return <div key={"sp" + t} className="fgs-beam" style={{ left: px(s.x - w), width: px(w * 2), top: px(-top), height: px(top + s.y + 4), ["--at" as string]: S(P.medals + 0.1) } as CSSProperties} />; })}
        {/* the mascots: they march out, the podium's hop up; the medals go on; the others hold up their flags */}
        {T.map((_, t) => { const s = spots[t]; if (!s) return null; const kind = mascotOf(picks, t), gx = s.from - s.x, walk = s.blk ? P.hop - P.march : 1.25 + rnd(t) * 0.25, dl = s.blk ? P.march : P.march + 0.1 + rnd(t + 5) * 0.25;
          return (
            <div key={"m" + t} className={"fgs-m" + (s.blk ? " pod" : " rest")} style={{ left: px(s.x - s.size / 2), top: px(s.y - s.mH * 0.93), width: px(s.size),
              ["--gx" as string]: px(gx), ["--wd" as string]: S(walk), ["--wdl" as string]: S(dl), ["--gy" as string]: px(s.blk ? s.h : 0), ["--hh" as string]: px(s.blk ? s.size * 0.28 : s.size * 0.12),
              ["--hp" as string]: S(dl + walk), ["--n" as string]: Math.max(2, Math.round(walk / 0.16) * 2) } as CSSProperties}>
              <div className="fgs-mi"><div className="fgs-st">
                <Mascot kind={kind} color={T[t].color} mood={moodOf(t)} size={0} delay={t * 0.37}
                  wear={s.blk ? (medalled(t) ? <Medal p={d.places[t]} at={medalAt(t)} kind={kind} /> : undefined) : <HandFlag color={T[t].color} />} />
              </div></div>
            </div>); })}
        {/* the blocks, in front of the podium's feet (white, the place in gold, silver, bronze) */}
        {pod.map((t) => { const s = spots[t], p = d.places[t], bh = g.ground - s.y + (up ? 6 : 10 * f);
          return (
            <div key={"b" + t} className="fgs-blk" style={{ left: px(s.x - g.bw / 2), top: px(s.y), width: px(g.bw), height: px(bh), ["--at" as string]: S(0.1) } as CSSProperties}>
              <b style={{ fontSize: px(Math.min(s.h * 0.66, g.bw * 0.5)), color: digitOf(p) }}>{p}</b></div>); })}
        {/* the names, on plates at the foot of the blocks; the others' on the track under them, their place under that */}
        {pod.map((t) => <div key={"pl" + t} className="fgs-plate" style={{ left: px(spots[t].x), top: px(g.ground + (up ? 6 : 10 * f) + Z.plate * 0.95), fontSize: px(Z.plate), maxWidth: px(g.bw - 6) }}>
          <FitLine min={0.55} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></div>)}
        {rest.map((t) => { const s = spots[t], fs = Z.small;
          return (<Fragment key={"rp" + t}>
            <div className="fgs-plate sm" style={{ left: px(s.x), top: px(s.y + fs * 1.25), fontSize: px(fs), maxWidth: px(s.cw - 6) }}>
              <FitLine min={0.55} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></div>
            <div className="fgs-plc" style={{ left: px(s.x), top: px(s.y + fs * 3.05), fontSize: px(fs * 1.35), ["--at" as string]: S(P.count) } as CSSProperties}>{place(d.places[t])}</div>
          </Fragment>); })}
        {/* over each head, its number counting up */}
        {T.map((_, t) => { const s = spots[t]; if (!s) return null;
          return <div key={"n" + t} className={"fgs-num" + (d.num[t] > 0 ? " up" : "")} data-fgs-num={t} style={{ left: px(s.x), top: gy(numAt(s, Z)), fontSize: px(s.blk ? Z.num : Z.num * 0.8), ["--at" as string]: S(P.count) } as CSSProperties}>
            {d.num[t] > 0 && "+"}<Count to={d.num[t]} at={P.count} dur={P.countDur} still={still} /></div>; })}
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
   into), over the rest of the stage, while the result is up; FGS_UNDER false: the whole stage, the header's score boxes
   on top */
export function FlagNightTv({ d, sound, hold, under: under0 }: { d: FlagNightData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? FGS_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("fgs-on"); if (!under) stage.classList.add("fgs-full"); return () => stage.classList.remove("fgs-on", "fgs-full"); }, [stage, under]);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), fgsSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("flagNight", busy && !hold);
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
    <div className={"fgs-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <FlagNight d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), for its 8 seconds, then
   the phone's result as before (the sound only on the phone running the game: lib/sound.ts) */
export function useFlagNightShow(id: string | null, on: boolean, d: FlagNightData | null): SceneShow {
  const secs = d ? fgsSecs(d) + 0.3 : 0;
  return useSceneShow("flagNight", "qmb-fgs:", id, on, secs);   // (then held until Next: lib/sceneHold.ts)
}
/* with a TV, the Next on the result waits until the scene's points have landed, so a tap can't cut it short */
export function useFlagNextHold(key: string | null, d: FlagNightData | null) {
  return useRevealHold(d ? key : null, d ? fgsSecs(d) : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones the
   points fly into); held sideways, beside the header's column, the TV's picture */
export function FlagNightPhone({ d, hold, under: under0 }: { d: FlagNightData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? FGS_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("fgs-full"); return () => document.documentElement.classList.remove("fgs-full"); }, [under]);
  /* the scene's own size, and how much it's scaled to fit: upright, 360 wide; sideways, the TV's 1280 */
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="fgs-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><FlagNight d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="fgs-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><FlagNight d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"fgs-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="fgs-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
