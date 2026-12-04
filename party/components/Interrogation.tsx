"use client";
/* FOOL ME TWICE, THE RESULT: THE INTERROGATION ROOM (3 Dec, the owner's pick, option 1: "focus MUCH more on the design ...
   background and light is good, but the machine is bad, the awards should be the same size and better designed... graph
   is good").
   A police interrogation room: concrete blocks, the one-way mirror, the clock, one lamp swinging over a long steel table.
   The teams sit behind it, each wired up to the lie detector on the table: a gunmetal console, its two gauges twitching,
   its brass plate, a lamp a team. Its paper rolls out over the table and its pens draw the game, fact by fact (each
   team's points), the teams reacting as their line climbs or stays; each line gets its number. Then the case files are
   slapped down on the table one by one, all the same size: Most correct, Best liars, Best prediction (3 to 8 teams),
   Fooled the most; each a manila folder, its team's mugshot clipped on, the award stamped in red, the team on label
   tape, the line typed. The lamp swings onto the winner, the places; then each team's points fly up into its total in
   the game's own header (lib/interrogation.ts: the clock). It never draws scores of its own. Nothing in front of a
   mascot is in its team's colour. With a TV: on the TV while the result is up. With no TV: on every phone, then the
   phone's result. Every setup, 2 to 8 teams (a phone upright with 5 or more: two rows, each team's letter on its chest,
   as the phone's header shows them); held sideways, the TV's picture. Never skipped. Motion off: the last picture,
   still. Only transform and opacity move. */
import { Fragment, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/interrogation.css";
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
import { foolAwardWhat } from "@/lib/fool";
import { irFiles, irPlan, irSecs, type InterrogationData } from "@/lib/interrogation";
export { foolOfMany, foolOfTwo, type InterrogationData } from "@/lib/interrogation";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const IR_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";

type Seat = { x: number; y: number; ms: number; mH: number; top: number; cw: number; back: boolean };
type Box = { x: number; y: number; w: number; h: number };
type FileBox = Box & { fx: number; fy: number; r0: number; r: number };

function geo(W: number, H: number, d: InterrogationData, up: boolean) {
  const k = d.teams.length, two = k === 2, P = irPlan(d), A = irFiles(d), nA = A.length;
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08), rows = up && k >= 5, u = up ? 1 : f;
  const seats: Seat[] = [];
  let tableY: number, band: number;   // the table's far edge; the strip along it where the name cards stand
  const seat = (x: number, y: number, ms: number, cw: number, back = false) => { const mH = (ms * 128) / 112; return { x, y, ms, mH, top: y - mH * 0.9, cw, back }; };
  if (!up) {
    const slot = (W - 40) / k, ms = two ? Math.min(140 * f, H * 0.27) : Math.min(96 * f, slot * 0.7, H * 0.19), mH = (ms * 128) / 112;
    tableY = Math.max(H * 0.33, mH * 0.9 + 26 * f); band = (two ? 46 : k <= 4 ? 36 : 30) * f;
    d.teams.forEach((_, t) => (seats[t] = seat(two ? W * (t ? 0.79 : 0.21) : 20 + slot * (t + 0.5), tableY, ms, two ? W * 0.3 : slot - 8)));
  } else if (two) {
    const ms = 88, mH = (ms * 128) / 112;
    tableY = Math.max(H * 0.19, mH * 0.9 + 16); band = 30;
    d.teams.forEach((_, t) => (seats[t] = seat(W * (t ? 0.8 : 0.2), tableY, ms, W * 0.38)));
  } else if (!rows) {
    const slot = (W - 16) / k, ms = Math.min(70, slot * 0.8), mH = (ms * 128) / 112;
    tableY = Math.max(H * 0.18, mH * 0.9 + 16); band = 24;
    d.teams.forEach((_, t) => (seats[t] = seat(8 + slot * (t + 0.5), tableY, ms, slot - 4)));
  } else {
    /* a phone upright, 5 to 8 teams: two rows, the first teams at the back (raised), the rest in front, between them */
    const per = Math.ceil(k / 2), slot = (W - 16) / per, ms = Math.min(56, slot * 0.72), mH = (ms * 128) / 112, raise = mH * 0.5;
    tableY = Math.max(H * 0.2, raise + mH * 0.9 + 14); band = 18;   // (the front row's places on the table's edge)
    d.teams.forEach((_, t) => { const back = t < per, j = back ? t : t - per, n = back ? per : k - per, x0 = 8 + slot * (j + 0.5) + ((per - n) * slot) / 2 + (back ? slot : -slot) * 0.22;
      seats[t] = seat(x0, back ? tableY - raise : tableY, ms, slot - 4, back); });
  }
  /* the lie detector, on the table: between the two teams (2), or forward of the name cards (3 to 8) */
  const mw = up ? (two ? 124 : 112) : (two ? 260 : 230) * f, mh = mw * 0.42;
  const machY = two ? tableY + band * 0.72 - mh : tableY + band + 4 * u;
  const rh = up ? 9 : 13 * f, rollY = machY + mh - rh * 0.45;
  /* its paper, rolled out towards us; on a phone, the case files under it (2 a row) */
  const pw = up ? W - 36 : W * (two ? 0.5 : 0.54), papY = rollY + rh * 0.5;
  const fRows = up ? Math.ceil(nA / 2) : 0, fhP = up ? clamp(58 + ((H - 480) / 360) * 22, 58, 80) : 0, fgap = 16;
  const papB = up ? H - 8 - fRows * fhP - Math.max(0, fRows - 1) * fgap - 14 : H - 40 * f;
  const pap: Box = { x: W / 2 - pw / 2, y: papY, w: pw, h: Math.max(40, papB - papY) };
  /* the case files, all the same size: on the TV, either side of the paper; on a phone, under it */
  const files: FileBox[] = [];
  if (!up) {
    const fw = Math.min(pap.x - 28 * f, 300 * f), fh = Math.min((pap.h - 14 * f) / 2, 120 * f), half = Math.ceil(nA / 2), mid = pap.y + pap.h / 2;
    A.forEach((_, i) => { const side = i < half ? 0 : 1, j = side ? i - half : i, n = side ? nA - half : half, y0 = mid - (n * fh + (n - 1) * 14 * f) / 2 + 6 * f;
      files.push({ x: side ? W - pap.x / 2 - fw / 2 : pap.x / 2 - fw / 2, y: y0 + j * (fh + 14 * f), w: fw, h: fh, fx: (side ? 1 : -1) * W * 0.28, fy: 0, r0: side ? 9 : -9, r: (rnd(i + 3) - 0.5) * 4 }); });
  } else {
    const fw = (W - 24 - 10) / 2;
    A.forEach((_, i) => { const row = Math.floor(i / 2), col = i % 2, alone = nA % 2 === 1 && i === nA - 1;
      files.push({ x: alone ? W / 2 - fw / 2 : 12 + col * (fw + 10), y: H - 8 - (fRows - row) * fhP - (fRows - 1 - row) * fgap, w: fw, h: fhP, fx: 0, fy: 70, r0: col ? 6 : -6, r: (rnd(i + 3) - 0.5) * 3 }); });
  }
  return { k, two, f, u, rows, seats, tableY, band, mach: { x: W / 2 - mw / 2, y: machY, w: mw, h: mh }, roll: { y: rollY, h: rh }, pap, files, A, P };
}

/* ---------- the room, one still picture (behind the header too) ---------- */
function Room({ W, H, top, g, id }: { W: number; H: number; top: number; g: ReturnType<typeof geo>; id: string }) {
  const BH = top + H, ty = top + g.tableY, u = g.u, up = W < 600;
  const bw = up ? 46 : 92 * u, bh = bw * 0.45, blocks: ReactNode[] = [];
  for (let y = 0, r = 0; y < ty + bh; y += bh, r++) for (let x = (r % 2) * (-bw / 2), i = 0; x < W; x += bw, i++)
    blocks.push(<rect key={r + "-" + i} x={N(x + 1)} y={N(y + 1)} width={N(bw - 2)} height={N(bh - 2)} rx={N(1.5 * u)} fill="#3d4440" opacity={N(0.5 + rnd(r * 31 + i) * 0.32)} />);
  /* the one-way mirror on the back wall, its steel frame, the glints; the clock; the vent */
  const mw = up ? W * 0.6 : W * 0.44, mh = Math.max(30, (ty - top) * (up ? 0.46 : 0.6)), mx = W / 2 - mw / 2, my = top + (ty - top) * (up ? 0.1 : 0.12);
  const ckx = up ? W * 0.1 : W * 0.1, cky = top + (up ? 20 : 44 * u), cr = up ? 13 : 28 * u;
  const vx = up ? W * 0.86 : W * 0.88, vy = top + (up ? 14 : 30 * u), vw = up ? 34 : 74 * u, vh = vw * 0.55;
  return (
    <svg className="ir-room" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "w"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f2422" /><stop offset="1" stopColor="#2c322f" /></linearGradient>
        <linearGradient id={id + "m"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#1c262a" /><stop offset=".5" stopColor="#0b1013" /><stop offset="1" stopColor="#192125" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8b9190" /><stop offset=".5" stopColor="#5b6160" /><stop offset="1" stopColor="#3c4140" /></linearGradient>
        <radialGradient id={id + "v"} cx=".5" cy=".5" r=".72"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".78" /></radialGradient>
        <radialGradient id={id + "l"} cx=".5" cy="0" r=".9"><stop offset="0" stopColor="#fff1c4" stopOpacity=".2" /><stop offset=".6" stopColor="#fff1c4" stopOpacity=".04" /><stop offset="1" stopColor="#fff1c4" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}w)`} />
      <g>{blocks}</g>
      {/* the mirror */}
      <rect x={N(mx - 9 * u)} y={N(my - 9 * u)} width={N(mw + 18 * u)} height={N(mh + 18 * u)} rx={N(3 * u)} fill={`url(#${id}f)`} />
      <rect x={N(mx - 2 * u)} y={N(my - 2 * u)} width={N(mw + 4 * u)} height={N(mh + 4 * u)} fill="#1a1d1d" />
      <rect x={N(mx)} y={N(my)} width={N(mw)} height={N(mh)} fill={`url(#${id}m)`} />
      <path d={`M${N(mx + mw * 0.08)} ${N(my + mh)} L${N(mx + mw * 0.3)} ${N(my)} L${N(mx + mw * 0.39)} ${N(my)} L${N(mx + mw * 0.17)} ${N(my + mh)}Z`} fill="#fff" opacity=".06" />
      <path d={`M${N(mx + mw * 0.52)} ${N(my + mh)} L${N(mx + mw * 0.63)} ${N(my)} L${N(mx + mw * 0.67)} ${N(my)} L${N(mx + mw * 0.56)} ${N(my + mh)}Z`} fill="#fff" opacity=".045" />
      <ellipse cx={N(W / 2)} cy={N(my + mh * 0.2)} rx={N(mw * 0.05)} ry={N(mw * 0.015)} fill="#fff4cc" opacity=".22" />
      {[0.25, 0.75].map((q) => <circle key={q} cx={N(mx + mw * q)} cy={N(my - 5 * u)} r={N(1.8 * u)} fill="#2a2e2e" />)}
      {/* the clock: its face, the hours, the hands; the second hand ticks round */}
      <g transform={`translate(${N(ckx)} ${N(cky)})`}>
        <circle r={N(cr + 3 * u)} fill="#1b1d1d" /><circle r={N(cr)} fill="#ece8dc" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={N(-0.9 * u)} y={N(-cr * 0.9)} width={N(1.8 * u)} height={N(cr * (i % 3 ? 0.12 : 0.2))} fill="#2a2a2a" transform={`rotate(${i * 30})`} />)}
        <rect x={N(-1.6 * u)} y={N(-cr * 0.5)} width={N(3.2 * u)} height={N(cr * 0.5)} rx={N(1 * u)} fill="#1a1a1a" transform="rotate(-62)" />
        <rect x={N(-1.2 * u)} y={N(-cr * 0.74)} width={N(2.4 * u)} height={N(cr * 0.74)} rx={N(1 * u)} fill="#1a1a1a" transform="rotate(64)" />
        <rect className="ir-hand" x={N(-0.6 * u)} y={N(-cr * 0.82)} width={N(1.2 * u)} height={N(cr * 0.82)} fill="#b01818" />
        <circle r={N(2.2 * u)} fill="#b01818" />
        <path d={`M${N(-cr * 0.7)} ${N(-cr * 0.55)} A${N(cr)} ${N(cr)} 0 0 1 ${N(cr * 0.2)} ${N(-cr * 0.95)}`} stroke="#fff" strokeWidth={N(2 * u)} fill="none" opacity=".5" />
      </g>
      {/* the air vent */}
      <rect x={N(vx - vw / 2)} y={N(vy)} width={N(vw)} height={N(vh)} rx={N(2 * u)} fill="#4d5352" stroke="#262a29" strokeWidth={N(1.5 * u)} />
      {Array.from({ length: 5 }, (_, i) => <rect key={"v" + i} x={N(vx - vw * 0.42)} y={N(vy + vh * (0.14 + i * 0.16))} width={N(vw * 0.84)} height={N(vh * 0.08)} fill="#191c1c" />)}
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}l)`} />
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}v)`} />
    </svg>);
}

/* the long steel table, seen from the front: its brushed top in the lamp's pool of light, its rim, a coffee ring */
function Table({ W, H, g, id }: { W: number; H: number; g: ReturnType<typeof geo>; id: string }) {
  const ty = g.tableY, u = g.u, inset = W * 0.035, rim = 5 * u;
  return (
    <svg className="ir-table" width={N(W)} height={N(H - ty + 2)} viewBox={`0 ${N(ty - 2)} ${N(W)} ${N(H - ty + 2)}`} style={{ left: 0, top: px(ty - 2) }} aria-hidden>
      <defs>
        <linearGradient id={id + "t"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7d8786" /><stop offset=".35" stopColor="#5f6968" /><stop offset="1" stopColor="#353c3c" /></linearGradient>
        <radialGradient id={id + "p"} cx=".5" cy=".18" r=".55"><stop offset="0" stopColor="#fff3cc" stopOpacity=".34" /><stop offset=".6" stopColor="#fff3cc" stopOpacity=".07" /><stop offset="1" stopColor="#fff3cc" stopOpacity="0" /></radialGradient>
        <pattern id={id + "b"} width="6" height={N(3 * u)} patternUnits="userSpaceOnUse"><rect width="6" height={N(0.6 * u)} fill="#fff" opacity=".05" /></pattern>
      </defs>
      <path d={`M${N(inset)} ${N(ty)} L${N(W - inset)} ${N(ty)} L${N(W * 1.12)} ${N(H + 2)} L${N(-W * 0.12)} ${N(H + 2)}Z`} fill={`url(#${id}t)`} />
      <path d={`M${N(inset)} ${N(ty)} L${N(W - inset)} ${N(ty)} L${N(W * 1.12)} ${N(H + 2)} L${N(-W * 0.12)} ${N(H + 2)}Z`} fill={`url(#${id}b)`} />
      <rect x={N(inset - 2)} y={N(ty - 1)} width={N(W - inset * 2 + 4)} height={N(rim)} rx={N(rim / 2)} fill="#b9c3c1" />
      <rect x={N(inset)} y={N(ty + rim - 1)} width={N(W - inset * 2)} height={N(2 * u)} fill="#000" opacity=".25" />
      <ellipse cx={N(W / 2)} cy={N(ty + (H - ty) * 0.3)} rx={N(W * 0.46)} ry={N((H - ty) * 0.62)} fill={`url(#${id}p)`} />
      {/* a coffee ring, a scratch or two */}
      <circle cx={N(W * (g.two ? 0.88 : 0.93))} cy={N(H - 18 * u)} r={N(15 * u)} fill="none" stroke="#3a2a18" strokeWidth={N(2.2 * u)} opacity=".35" />
      <path d={`M${N(W * 0.07)} ${N(H - 30 * u)} l${N(40 * u)} ${N(-6 * u)} M${N(W * 0.11)} ${N(H - 22 * u)} l${N(26 * u)} ${N(-3 * u)}`} stroke="#d8e0de" strokeWidth={N(0.8 * u)} opacity=".25" />
    </svg>);
}

/* the lamp: its cord from the ceiling, the green enamel shade, the bulb, its cone of light onto the table */
function Lamp({ W, top, g, id }: { W: number; top: number; g: ReturnType<typeof geo>; id: string }) {
  const u = g.u, up = W < 600, lw = up ? 58 : (g.two ? 120 : 104) * u, sy = top + (up ? 8 : 18 * u), sh = lw * 0.42, L = top + g.tableY + (up ? 30 : 70 * u);
  const BW = W * 1.1, cx = BW / 2, spread = up ? W * 0.5 : W * 0.34;
  return (
    <div className="ir-lamp" style={{ left: px(W / 2 - BW / 2), top: px(-top), width: px(BW), height: px(L) }}>
      <div><svg width={N(BW)} height={N(L)} viewBox={`0 0 ${N(BW)} ${N(L)}`} style={{ display: "block", overflow: "visible" }} aria-hidden>
        <defs>
          <linearGradient id={id + "c"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff2c0" stopOpacity=".34" /><stop offset="1" stopColor="#fff2c0" stopOpacity=".03" /></linearGradient>
          <linearGradient id={id + "s"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#1d3a2c" /><stop offset=".45" stopColor="#3f7a5c" /><stop offset="1" stopColor="#163024" /></linearGradient>
        </defs>
        <path d={`M${N(cx - lw * 0.4)} ${N(sy + sh)} L${N(cx + lw * 0.4)} ${N(sy + sh)} L${N(cx + spread)} ${N(L)} L${N(cx - spread)} ${N(L)}Z`} fill={`url(#${id}c)`} />
        <rect x={N(cx - 1 * u)} y="0" width={N(2 * u)} height={N(sy)} fill="#0b0b0b" />
        <rect x={N(cx - lw * 0.08)} y={N(sy - 4 * u)} width={N(lw * 0.16)} height={N(8 * u)} rx={N(2 * u)} fill="#5c6462" />
        <path d={`M${N(cx - lw / 2)} ${N(sy + sh)} Q${N(cx - lw * 0.42)} ${N(sy + sh * 0.3)} ${N(cx - lw * 0.14)} ${N(sy)} L${N(cx + lw * 0.14)} ${N(sy)} Q${N(cx + lw * 0.42)} ${N(sy + sh * 0.3)} ${N(cx + lw / 2)} ${N(sy + sh)}Z`} fill={`url(#${id}s)`} stroke="#0f1f17" strokeWidth={N(1.5 * u)} />
        <path d={`M${N(cx - lw * 0.3)} ${N(sy + sh * 0.7)} Q${N(cx - lw * 0.22)} ${N(sy + sh * 0.25)} ${N(cx - lw * 0.06)} ${N(sy + sh * 0.08)}`} stroke="#9fd8b8" strokeWidth={N(2 * u)} fill="none" opacity=".5" />
        <ellipse cx={N(cx)} cy={N(sy + sh)} rx={N(lw / 2)} ry={N(lw * 0.07)} fill="#e9dcb0" />
        <ellipse className="ir-bulb" cx={N(cx)} cy={N(sy + sh + lw * 0.02)} rx={N(lw * 0.2)} ry={N(lw * 0.07)} fill="#fffbe6" />
      </svg></div>
    </div>);
}

/* the lie detector: a gunmetal console, chrome trim, two cream gauges (their red needles twitch), the brass plate, a lamp a
   team (each in its team's colour), bakelite knobs; under it, the chrome roller its paper comes out from */
function Machine({ w, h, colors, id }: { w: number; h: number; colors: string[]; id: string }) {
  const k = colors.length, lx = (i: number) => 100 + (i - (k - 1) / 2) * Math.min(11, 64 / k);
  const gauge = (cx: number, n: number) => (
    <g key={"g" + n}>
      <circle cx={cx} cy="37" r="21" fill="#1a1c1e" /><circle cx={cx} cy="37" r="18.5" fill="#c9ced2" /><circle cx={cx} cy="37" r="17" fill={`url(#${id}d)`} />
      <path d={`M${cx - 13} 40 A14 14 0 0 1 ${cx + 13} 40`} fill="none" stroke="#2a2a2a" strokeWidth=".8" />
      <path d={`M${cx + 7} 25.5 A14 14 0 0 1 ${cx + 13} 40`} fill="none" stroke="#c0161c" strokeWidth="2.4" />
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.08 + (i / 8) * 0.84); return <path key={i} d={`M${N(cx + Math.cos(a) * 14)} ${N(40 + Math.sin(a) * 14)} L${N(cx + Math.cos(a) * (i % 2 ? 12 : 10.5))} ${N(40 + Math.sin(a) * (i % 2 ? 12 : 10.5))}`} stroke="#222" strokeWidth=".8" />; })}
      <g className="ir-needle" style={{ transformOrigin: `${cx}px 40px`, animationDelay: S(n * -0.11) }}><path d={`M${cx} 41 L${cx - 0.9} 40 L${cx} 27 L${cx + 0.9} 40Z`} fill="#b3141a" /></g>
      <circle cx={cx} cy="40" r="1.8" fill="#222" />
      <text x={cx} y="50" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="4" fill="#444" letterSpacing=".5">{n ? "PULSE" : "GSR"}</text>
      <path d={`M${cx - 12} 26 A16 16 0 0 1 ${cx + 4} 21.5`} stroke="#fff" strokeWidth="1.6" fill="none" opacity=".6" />
    </g>);
  return (
    <svg width={N(w)} height={N(h)} viewBox="0 0 200 84" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <linearGradient id={id + "g"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6b757c" /><stop offset=".12" stopColor="#4a535a" /><stop offset=".8" stopColor="#2c3338" /><stop offset="1" stopColor="#1d2226" /></linearGradient>
        <linearGradient id={id + "c"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f4f6f7" /><stop offset=".5" stopColor="#9aa3a8" /><stop offset="1" stopColor="#e1e5e8" /></linearGradient>
        <radialGradient id={id + "d"} cx=".45" cy=".35" r=".75"><stop offset="0" stopColor="#fbf6e6" /><stop offset="1" stopColor="#ddd2b2" /></radialGradient>
        <linearGradient id={id + "b"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f3d98a" /><stop offset=".5" stopColor="#c9a040" /><stop offset="1" stopColor="#8f6c1e" /></linearGradient>
      </defs>
      {/* the feet, the body, its chrome trim and its bevel */}
      <rect x="14" y="76" width="16" height="6" rx="2" fill="#111" /><rect x="170" y="76" width="16" height="6" rx="2" fill="#111" />
      <rect x="2" y="6" width="196" height="72" rx="7" fill={`url(#${id}g)`} stroke="#121619" strokeWidth="1.5" />
      <rect x="2" y="6" width="196" height="5" rx="3" fill={`url(#${id}c)`} />
      <rect x="6" y="14" width="188" height="58" rx="4" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1" />
      <rect x="7" y="15" width="186" height="1" fill="#fff" opacity=".15" />
      {[10, 190].map((x) => [18, 66].map((y) => <circle key={x + "-" + y} cx={x} cy={y} r="1.5" fill="#8c969c" stroke="#222" strokeWidth=".4" />))}
      {gauge(36, 0)}{gauge(164, 1)}
      {/* the brass plate */}
      <rect x="66" y="16" width="68" height="15" rx="2" fill={`url(#${id}b)`} stroke="#5a4210" strokeWidth=".8" />
      <text x="100" y="27.3" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="9.4" fill="#3a2706" letterSpacing="1.2">LIE DETECTOR</text>
      <circle cx="69.5" cy="23.5" r="1" fill="#6a4f14" /><circle cx="130.5" cy="23.5" r="1" fill="#6a4f14" />
      {/* a lamp a team: they blink while the pens draw */}
      <rect x="64" y="35" width="72" height="12" rx="6" fill="#121518" stroke="#000" strokeWidth=".6" />
      {colors.map((c, i) => <g key={"l" + i}><circle className="ir-led" cx={N(lx(i))} cy="41" r={k > 6 ? 3.2 : 3.8} fill={c} style={{ ["--dl" as string]: S(-i * 0.13) } as CSSProperties} />
        <circle cx={N(lx(i) - 1)} cy="39.8" r="1" fill="#fff" opacity=".7" /></g>)}
      {/* the knobs, the switch */}
      {[80, 100, 120].map((x, i) => <g key={"k" + x}><circle cx={x} cy="58" r="6.2" fill="#0d0e10" /><circle cx={x} cy="58" r="4.6" fill="#24272b" /><rect x={x - 0.7} y="52.6" width="1.4" height="4.4" fill="#d8dde0" transform={`rotate(${[-40, 20, 70][i]} ${x} 58)`} /></g>)}
      <rect x="60" y="54" width="6" height="9" rx="1.2" fill="#0d0e10" /><rect x="61.4" y="54.6" width="3.2" height="4" rx=".8" fill="#c7ccd0" />
      <circle cx="139" cy="58" r="2.4" fill="#3bd16f" /><circle cx="138.4" cy="57.4" r=".8" fill="#fff" opacity=".8" />
      {/* the wire sockets on each side */}
      <rect x="0" y="40" width="5" height="10" rx="1" fill="#0d0e10" /><rect x="195" y="40" width="5" height="10" rx="1" fill="#0d0e10" />
    </svg>);
}

/* the paper's pens: each team's points, fact by fact, with a pen's little wobble between the facts */
function chart(d: InterrogationData, w: number, h: number, up: boolean, two: boolean, f: number) {
  const tal = d.sum.tally, nF = Math.max(1, tal.length), last = tal[tal.length - 1] ?? d.teams.map(() => 0);
  const lo = Math.min(0, ...tal.flat()), hi = Math.max(1, ...tal.flat());
  const pad = { l: up ? 16 : 30 * f, r: up ? (two ? 44 : 34) : (two ? 76 : 58) * f, t: up ? 12 : 22 * f, b: up ? 12 : 22 * f };
  const gx = (i: number) => pad.l + ((w - pad.l - pad.r) * i) / nF, gy = (v: number) => h - pad.b - ((h - pad.t - pad.b) * (v - lo)) / (hi - lo);
  const wob = up ? 2.6 : 5 * f;
  const lines = d.teams.map((_, t) => {
    const pts: [number, number][] = [[gx(0), gy(0)], ...tal.map((r, i) => [gx(i + 1), gy(r[t])] as [number, number])];
    let p = `M${N(pts[0][0])} ${N(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      for (let z = 1; z <= 6; z++) { const q = z / 6; p += ` L${N(x0 + (x1 - x0) * q)} ${N(y0 + (y1 - y0) * q + (z < 6 ? (rnd(t * 31 + i * 7 + z) - 0.5) * wob : 0))}`; } }
    return { t, p, end: [gx(nF), gy(last[t])] as [number, number] };
  });
  return { nF, gx, gy, pad, lines, last };
}

/* a case file: the manila folder, its tab, the mugshot clipped on, the award stamped, the team on label tape, the line typed */
function CaseFile({ b, i, aw, d, picks, two, at }: { b: FileBox; i: number; aw: ReturnType<typeof irFiles>[number]; d: InterrogationData; picks: ReturnType<typeof useMascotPicks>; two: boolean; at: number }) {
  const fs = b.h * (b.w < 200 ? 0.17 : 0.145), ph = b.h * 0.62, pl = b.h * 0.1, T = d.teams, ts = aw.teams.slice(0, 2);
  return (
    <div className="ir-file" style={{ left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h), fontSize: px(fs), ["--fx" as string]: px(b.fx), ["--fy" as string]: px(b.fy), ["--r0" as string]: b.r0 + "deg", ["--r" as string]: N(b.r) + "deg", ["--at" as string]: S(at) } as CSSProperties}>
      <div className="tab">CASE 0{i + 1}</div>
      <div className="fold" />
      <div className="photo" style={{ left: px(pl), top: px(b.h * 0.1), width: px(ph), height: px(ph * 1.16) }}>
        <div className="ir-bk" style={{ left: px(ph * 0.07), top: px(ph * 0.07), width: px(ph * 0.86), height: px(ph * 0.86) }}>
          {ts.length === 1 ? <Mascot kind={mascotOf(picks, ts[0])} color={T[ts[0]].color} mood={aw.spoon ? "wrong" : "none"} size={0} />
            : ts.map((t, j) => <div key={t} className="two" style={{ left: j ? "40%" : "-2%" }}><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={aw.spoon ? "wrong" : "none"} size={0} /></div>)}
        </div>
      </div>
      <div className="clip" style={{ left: px(pl + ph * 0.62), top: px(b.h * 0.02), fontSize: px(b.h * 0.15) }} />
      <div className="body" style={{ left: px(pl + ph + b.h * 0.12), right: px(b.h * 0.09), top: px(b.h * 0.08), bottom: px(b.h * 0.08) }}>
        <div className="stamp"><FitLine min={0.5}>{aw.t}</FitLine></div>
        <div className="dymo"><FitLine min={0.5}>{aw.teams.map((t, j) => <i key={t} style={{ color: T[t].color }}>{j ? " & " : ""}<bdi>{T[t].name}</bdi></i>)}</FitLine></div>
        <div className="typed"><FitLine min={0.55}>{foolAwardWhat(aw, two)}</FitLine></div>
      </div>
    </div>);
}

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
export function Interrogation({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: InterrogationData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ir" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2;
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const { P, A, f, u, seats, pap, mach } = g;
  const C = useMemo(() => chart(d, pap.w, pap.h, up, two, f), [d, pap.w, pap.h, up, two, f]);
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const mids = Array.from({ length: C.nF }, (_, i) => P.pen0 + (P.pen * (i + 0.5)) / C.nF);
  const now = useNow([P.pen0, P.penEnd, P.win, ...mids, ...A.map((_, i) => P.fileAt(i) + 0.3)], still);
  const tal = d.sum.tally;
  const moodOf = (t: number): Mood => {
    if (now >= P.win) return d.places[t] === 1 ? "right" : d.places[t] === k || (two && d.places[t] === 2) ? "wrong" : "none";
    if (now >= P.penEnd) { let m: Mood = "idle"; A.forEach((aw, i) => { if (now >= P.fileAt(i) + 0.3 && aw.teams.includes(t)) m = aw.spoon ? "wrong" : "yay"; }); return m; }
    if (now >= P.pen0) { const i = clamp(Math.floor(((now - P.pen0) / P.pen) * C.nF), 0, C.nF - 1), a = i ? tal[i - 1]?.[t] ?? 0 : 0, b = tal[i]?.[t] ?? 0; return b > a ? "right" : "think"; }
    return "idle";
  };

  /* the sounds: the lamp clicks on, the pens tick fact by fact, each case file thuds down, the winner, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(0.15, () => playSound("click", 0, 0.7));
    for (let i = 0; i < C.nF; i++) if (C.nF <= 8 || i % 2 === 1) at(P.pen0 + (P.pen * (i + 1)) / C.nF - 0.05, () => playSound("click", 0, 0.45));
    A.forEach((_, i) => at(P.fileAt(i) + 0.22, () => playSound("thud", 0, 0.75)));
    at(P.win, () => playSound("lie", 0, 0.7));
    at(P.win + 0.15, () => Snd.win());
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
  /* each case file's teams jump in their seats as it lands */
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    const ts = A.map((aw, i) => window.setTimeout(() => aw.teams.forEach((t) => { const m = root.current?.querySelector(`[data-ir-m="${t}"] > .msc`);
      try { m?.animate([{ transform: "none" }, { transform: "translateY(-12%)" }, { transform: "none" }], { duration: 320, easing: "ease-out" }); } catch { /* old browser */ } }), (P.fileAt(i) + 0.3) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its line's number) and to (its total in the game's own header) */
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, sc = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ir-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - r.left) / kk, ya = (a.top + a.height / 2 - r.top) / kk, xb = (b.left + b.width / 2 - r.left) / kk, yb = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * sc * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the lamp turns onto the winner (one winner only) */
  const firsts = T.map((_, t) => t).filter((t) => d.places[t] === 1);
  const L = top + g.tableY;
  const aimDeg = firsts.length === 1 ? clamp((-Math.atan2(seats[firsts[0]].x - W / 2, L) * 180) / Math.PI, -26, 26) : 0;
  const drawing = now >= P.pen0 && now < P.penEnd, done = now >= P.penEnd, won = now >= P.win;
  const cls = "ir" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "") + (drawing ? " drawing" : "") + (done ? " done" : "") + (won ? " won" : "");
  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${C.last[t]}, +${d.award[t]}`).join("; ");
  const fly = still || !sky ? null : createPortal(
    <div className="ir-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ir-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ir-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  /* sizes */
  const card = up ? (two ? 13 : k <= 3 ? 11 : 9) : (two ? 24 : k <= 4 ? 16 : 13) * f;
  const lab = up ? (two ? 18 : 13) : (two ? 32 : 22) * f, plc = up ? (two ? 13 : 10) : (two ? 22 : 15) * f;
  /* each line's number at its end, kept apart */
  const labY: number[] = [];
  { const ys = C.lines.map((l) => ({ t: l.t, y: l.end[1] })).sort((a, b) => a.y - b.y), gap = lab * 1.05;
    for (let i = 1; i < ys.length; i++) if (ys[i].y - ys[i - 1].y < gap) ys[i].y = ys[i - 1].y + gap;
    const over = ys.length ? ys[ys.length - 1].y - (pap.h - lab * 0.6) : 0; if (over > 0) ys.forEach((x) => (x.y -= over));
    ys.forEach((x) => (labY[x.t] = Math.max(lab * (two ? 0.95 : 0.6), x.y))); }
  const order = [...T.keys()].sort((a, b) => C.last[a] - C.last[b] || b - a);
  const penW = up ? (two ? 3.2 : 2.2) : (two ? 5 : 3.4) * f, holes = up ? 12 : 20 * f;

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H), ["--aim" as string]: N(aimDeg) + "deg" } as CSSProperties} role="img" aria-label={label}>
      <Room W={W} H={H} top={top} g={g} id={id + "r"} />
      <div className="ir-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        <Lamp W={W} top={top} g={g} id={id + "l"} />
        {/* the teams, sat behind the table; the winner's glow under the lamp */}
        {seats.map((s, t) => (<Fragment key={"m" + t}>
          {d.places[t] === 1 && <div className="ir-glow" style={{ left: px(s.x - s.ms), top: px(s.top - s.mH * 0.35), width: px(s.ms * 2), height: px(s.mH * 1.4) }} />}
          <div className={"ir-m" + (s.back ? " back" : "") + (won && d.places[t] === 1 ? " win" : "")} data-ir-m={t} style={{ left: px(s.x - s.ms / 2), top: px(s.top), width: px(s.ms), ["--in" as string]: S(0.1 + t * 0.05) } as CSSProperties}>
            <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodOf(t)} size={0} delay={t * 0.37} />
          </div></Fragment>))}
        <Table W={W} H={H} g={g} id={id + "t"} />
        {/* the wires: from the machine's sockets across the table to a cuff on each team's arm */}
        <svg className="ir-wires" width={N(W)} height={N(H)} style={{ left: 0, top: 0, overflow: "visible" }} aria-hidden>
          {seats.map((s, t) => { const left = s.x < W / 2, ax = s.x + (left ? 1 : -1) * s.ms * (two ? 0.4 : 0.34), ay = s.y - s.mH * 0.14, bx = left ? mach.x + mach.w * 0.012 : mach.x + mach.w * 0.988, by = mach.y + mach.h * 0.53;
            const sag = Math.max(ay, g.tableY) + (up ? 10 : 26 * u);
            return (<g key={"w" + t}>
              <path d={`M${N(bx)} ${N(by)} C${N(bx + (ax - bx) * 0.3)} ${N(by + (up ? 12 : 30 * u))} ${N(ax - (ax - bx) * 0.25)} ${N(sag)} ${N(ax)} ${N(ay)}`} stroke="#0a0b0c" strokeWidth={N(up ? 1.6 : 2.6 * u)} fill="none" />
              <path d={`M${N(bx)} ${N(by)} C${N(bx + (ax - bx) * 0.3)} ${N(by + (up ? 12 : 30 * u))} ${N(ax - (ax - bx) * 0.25)} ${N(sag)} ${N(ax)} ${N(ay)}`} stroke="#fff" strokeWidth={N(up ? 0.4 : 0.7 * u)} fill="none" opacity=".18" transform={`translate(0 ${N(-0.8 * u)})`} />
              <rect x={N(ax - (up ? 5 : 10 * u))} y={N(ay - (up ? 3.5 : 7 * u))} width={N(up ? 10 : 20 * u)} height={N(up ? 7 : 14 * u)} rx={N(2 * u)} fill="#2b2e33" stroke="#8a9196" strokeWidth={N(0.8 * u)} />
            </g>); })}
        </svg>
        {/* the paper, rolled out over the table: its red grid, its tractor holes; the pens draw the game */}
        <div className="ir-paper" style={{ left: px(pap.x), top: px(pap.y), width: px(pap.w), height: px(pap.h), ["--p0" as string]: S(P.paper),
          backgroundImage: "linear-gradient(rgba(176,40,40,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(176,40,40,.13) 1px, transparent 1px)", backgroundSize: `${px(up ? 10 : 18 * f)} ${px(up ? 10 : 18 * f)}` } as CSSProperties}>
          <svg width={N(pap.w)} height={N(pap.h)} style={{ display: "block" }} aria-hidden>
            {Array.from({ length: Math.floor(pap.h / holes) }, (_, i) => [holes * 0.32, pap.w - holes * 0.32].map((x) => <circle key={i + "-" + x} cx={N(x)} cy={N(holes * (i + 0.5))} r={N(holes * 0.16)} fill="#2a2f2f" opacity=".8" />))}
            {[C.pad.l * 0.82, pap.w - holes * 0.64].map((x) => <line key={"e" + x} x1={N(x)} x2={N(x)} y1="0" y2={N(pap.h)} stroke="rgba(120,30,30,.25)" strokeDasharray="2 3" />)}
            {Array.from({ length: C.nF }, (_, i) => <line key={"c" + i} x1={N(C.gx(i + 1))} x2={N(C.gx(i + 1))} y1={N(C.pad.t)} y2={N(pap.h - C.pad.b)} stroke="rgba(140,30,30,.3)" strokeDasharray="3 3" />)}
            <line x1={N(C.gx(0))} x2={N(C.gx(C.nF))} y1={N(C.gy(0))} y2={N(C.gy(0))} stroke="rgba(60,30,30,.35)" />
            {order.map((t) => { const l = C.lines[t];
              return <path key={"p" + t} className="ir-pen" d={l.p} pathLength={1} stroke={T[t].color} strokeWidth={N(penW)} style={{ ["--pen" as string]: S(P.pen), ["--pd" as string]: S(P.pen0), filter: "drop-shadow(0 1px 0 rgba(0,0,0,.35))" } as CSSProperties} />; })}
          </svg>
          {!still && order.map((t) => <i key={"h" + t} className="ir-head" style={{ position: "absolute", left: 0, top: 0, width: px(penW * 2.4), height: px(penW * 2.4), borderRadius: "50%", background: "#1b1d20", border: `${px(Math.max(1, penW * 0.35))} solid ${T[t].color}`,
            offsetPath: `path("${C.lines[t].p}")`, ["--pen" as string]: S(P.pen), ["--pd" as string]: S(P.pen0) } as CSSProperties} />)}
        </div>
        {/* each line's number, at its end */}
        {T.map((tm, t) => <b key={"n" + t} className="ir-lab" data-ir-num={t} style={{ left: px(pap.x + C.gx(C.nF) + (up ? 5 : 10 * f)), top: px(pap.y + labY[t]), fontSize: px(lab), color: tm.color, ["--at" as string]: S(P.labs) } as CSSProperties}>{C.last[t]}</b>)}
        {/* the machine on the table, its roller */}
        <div className="ir-roll" style={{ left: px(pap.x - 8 * u), top: px(g.roll.y), width: px(pap.w + 16 * u), height: px(g.roll.h) }} />
        <div className="ir-mach" style={{ left: px(mach.x), top: px(mach.y), width: px(mach.w), height: px(mach.h) }}><Machine w={mach.w} h={mach.h} colors={T.map((x) => x.color)} id={id + "x"} /></div>
        {/* the name cards on the table (a phone with 5 or more: each team's letter on its chest) */}
        {seats.map((s, t) => g.rows
          ? <span key={"c" + t} className="ir-card ir-badge" style={{ left: px(s.x), top: px(s.y - s.mH * 0.3), fontSize: px(card), width: px(card * 1.9), height: px(card * 1.9), color: "#1b1d20", textShadow: "none" }}>{LETTERS[t]}</span>
          : <span key={"c" + t} className="ir-card" style={{ left: px(s.x), top: px(g.tableY + g.band * 0.5 + 2 * u), fontSize: px(card), maxWidth: px(s.cw), color: T[t].color }}>
            <FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></span>)}
        {/* the places, over each head */}
        {seats.map((s, t) => { const p = d.places[t], txt = two ? (d.places[0] === d.places[1] ? "Tied" : p === 1 ? "1st" : "") : place(p);
          return txt ? <span key={"p" + t} className={"ir-place" + (p === 1 ? "" : " low")} style={{ left: px(s.x), top: px(g.rows && !s.back ? g.tableY + 9 : s.top - (up ? 2 : 4 * f)), fontSize: px(plc), ["--dl" as string]: S(0.05 + (k - p) * 0.04) } as CSSProperties}>{txt}</span> : null; })}
        {/* the case files, slapped down one by one */}
        {A.map((aw, i) => <CaseFile key={"f" + i} b={g.files[i]} i={i} aw={aw} d={d} picks={picks} two={two} at={P.fileAt(i)} />)}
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

export function InterrogationTv({ d, sound, hold, under: under0 }: { d: InterrogationData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? IR_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ir-on"); if (!under) stage.classList.add("ir-full"); return () => stage.classList.remove("ir-on", "ir-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), irSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("interrogation", busy && !hold);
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
    <div className={"ir-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <Interrogation d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useInterrogationShow(id: string | null, on: boolean, d: InterrogationData | null): SceneShow {
  const secs = d ? irSecs(d) + 0.3 : 0;
  return useSceneShow("interrogation", "qmb-ir:", id, on, secs);
}
export function useInterrogationNextHold(key: string | null, d: InterrogationData | null) {
  return useRevealHold(d ? key : null, d ? irSecs(d) : 0);
}
export function InterrogationPhone({ d, hold, under: under0 }: { d: InterrogationData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? IR_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ir-full"); return () => document.documentElement.classList.remove("ir-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ir-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><Interrogation d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ir-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><Interrogation d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ir-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ir-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
