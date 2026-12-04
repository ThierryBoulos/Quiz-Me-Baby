"use client";
/* BATTLE OF THE CAPTAINS, THE RESULT: THE SWORD FIGHT ON THE PIRATE SHIP (4 Dec, the owner's pick, option 3: "go with
   this option. but need to focus more on a better design of everything.... all assets....").
   A pirate ship at sunset: the sun sinking into a glittering sea, clouds lit pink and gold, gulls, an island with its
   palms and a ship far off. On deck, the mast and its patched sail with the skull and crossbones, the rigging and its rope
   ladders, the rail and its lanterns, the ship's wheel, barrels and a coil of rope. Between the two captains, an iron-bound
   treasure chest. The captains are the teams' mascots in tricorn hats, cutlasses drawn, a row of marks over each (one for
   each of its captain's calls) and its count.
   A clash for each question (both captains' calls, in the order played: lib/pirateShip.ts): the blades ring and spark, a
   right call lights its mark and the count goes up, the one ahead drives the other back a step. Won on a tie-breaker:
   one more clash. Then the winner knocks the other's sword spinning out of its hand and it sticks in the mast (tied and
   called there: they cross swords and share the chest); the chest bursts open in gold light; the points fly up out of it
   into the game's own header.
   2 teams only (the Battle is 2 teams only): the TV, with a host or without; with no TV, on every phone (upright, the
   phone's own picture; held sideways, the TV's). It never draws scores of its own: it sits under the game's real header.
   Nothing in front of a mascot is in its team's colour. The TV keeps the bottom strip clear for the walk-on celebration.
   Motion off: the last picture, still. Only transform and opacity move. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/pirate-ship.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { headerTotal } from "./DishBar";
import { SktWay } from "./StakesTable";
import { useUnderHeader } from "./NoTv";
import { useRevealHold } from "./WatchTv";
import { useShowOn } from "@/lib/showHold";
import { useKeptH, useSceneShow, useTvSceneHeld, type SceneShow } from "@/lib/sceneHold";
import { setDishHold } from "@/lib/dishBar";
import { hush, playSound, Snd } from "@/lib/sound";
import { psPlan, psSecs, type PirateShipData } from "@/lib/pirateShip";
export { battleOfTwo, type PirateShipData } from "@/lib/pirateShip";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const PS_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)
const DEG = Math.PI / 180;
const R0 = -24, R1 = -62, R2 = -30;   // a cutlass at rest, raised to win, crossed (degrees, for Team A's: Team B's mirrored)

/* ---------- where everything stands ---------- */
function geo(W: number, H: number, up: boolean) {
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08), u = up ? 0.62 : f;
  const m = up ? clamp(W * 0.34, 96, 122) : 170 * f, mH = (m * 128) / 112;
  const lab = up ? 11 : 17 * f, plate = lab * 1.85 + 4;
  const floor = up ? Math.min(H - 10 - plate, H * 0.84) : H - WALK_ROOM - 8 - plate;     // the captains' feet
  const tx = up ? [W * 0.21, W * 0.79] : [W * 0.33, W * 0.67];
  const railTop = floor - mH * 0.66, railH = up ? 30 : 50 * f, deckY = railTop + railH;
  const horizon = railTop - (up ? 36 : 58 * f);
  const mastW = up ? 10 : 18 * f, nest = up ? 46 : -9999;           // (the crow's nest: a phone upright only)
  const sailTop = up ? nest + 34 : 12 * f, sailBot = up ? Math.max(sailTop + 120, Math.min(horizon * 0.64, sailTop + 250)) : horizon - 96 * f;
  const sailW = up ? W * 0.62 : 340 * f;
  const stickY = (sailBot + railTop) / 2;                             // where the loser's sword sticks in the mast
  const sl = up ? m * 0.8 : m * 0.94;                                 // the cutlass
  const handY = floor - mH * 0.47, handX = (t: number) => tx[t] + (t ? -1 : 1) * m * 0.36;
  const gap = tx[1] - tx[0], stepMax = gap * 0.06;
  const tally = up ? 36 : 60 * f, hatTop = floor - mH + mH * 0.13;   // (the top of a hat)
  const tallyY = hatTop - tally * 0.56, pip = up ? 6.5 : 11 * f, pipG = up ? 2 : 3.5 * f, pipsY = tallyY - tally * 0.5 - pip - (up ? 4 : 6 * f);
  const CW = up ? 68 : 150 * f, CH = CW * 0.74, chestY = floor - CH + CW * 0.04;   // the chest
  return { f, u, m, mH, lab, plate, floor, tx, railTop, railH, deckY, horizon, mastW, nest, sailTop, sailBot, sailW, stickY, sl, handY, handX, gap, stepMax,
    tally, tallyY, pip, pipG, pipsY, CW, CH, chestY, up };
}
type G = ReturnType<typeof geo>;

/* ---------- the sky, the sea, the mast and its sail (behind the header too, in the full screen) ---------- */
function Sky({ W, H, top, g, id }: { W: number; H: number; top: number; g: G; id: string }) {
  const BH = top + H, u = g.u, hz = top + g.horizon, mx = W / 2;
  const sunR = g.up ? 46 : 86 * u;
  /* the glitter on the water: the sun's path, widening towards us */
  const gl: ReactNode[] = [];
  for (let i = 0; i < (g.up ? 34 : 70); i++) {
    const k = rnd(i + 3), y = hz + 3 + k * (top + g.railTop - hz - 2), spread = (0.08 + k * 0.32) * W, x = mx + (rnd(i + 9) - 0.5) * spread;
    gl.push(<rect key={i} className="ps-gl" x={N(x)} y={N(y)} width={N((4 + rnd(i + 4) * 14) * (g.up ? 0.6 : u) * (0.6 + k))} height={N(1.6 + k * 1.4)} rx="1" fill={rnd(i + 5) > 0.3 ? "#ffd98a" : "#fff4d0"}
      style={{ ["--d" as string]: N(0.6 + rnd(i) * 1.3) + "s", ["--dl" as string]: N(-rnd(i + 2) * 2) + "s" } as CSSProperties} />);
  }
  /* the waves: long dark lines rocking on the water */
  const wv: ReactNode[] = [];
  for (let i = 0; i < (g.up ? 7 : 12); i++) {
    const k = (i + 0.5) / (g.up ? 7 : 12), y = hz + 4 + k * (top + g.railTop - hz - 4), x = rnd(i + 40) * W * 0.9, w = (0.08 + rnd(i + 41) * 0.12) * W;
    wv.push(<path key={i} className="ps-wave" d={`M${N(x)} ${N(y)} q${N(w / 4)} ${N(-2 - k * 3)} ${N(w / 2)} 0 t${N(w / 2)} 0`} stroke="#1a1238" strokeOpacity=".45" strokeWidth={N(1 + k * 1.5)} fill="none"
      style={{ ["--d" as string]: N(2.4 + rnd(i) * 2) + "s", ["--dl" as string]: N(-rnd(i + 1) * 3) + "s", ["--dx" as string]: px((rnd(i + 2) - 0.5) * 24) } as CSSProperties} />);
  }
  /* the clouds, lit from below */
  const cloud = (cx: number, cy: number, w: number, key: string) => (<g key={key}>
    <ellipse cx={N(cx)} cy={N(cy)} rx={N(w / 2)} ry={N(w * 0.07)} fill={`url(#${id}cl)`} />
    <ellipse cx={N(cx - w * 0.16)} cy={N(cy - w * 0.05)} rx={N(w * 0.2)} ry={N(w * 0.075)} fill={`url(#${id}cl)`} />
    <ellipse cx={N(cx + w * 0.12)} cy={N(cy - w * 0.06)} rx={N(w * 0.16)} ry={N(w * 0.065)} fill={`url(#${id}cl)`} />
    <path d={`M${N(cx - w * 0.42)} ${N(cy + w * 0.03)} Q${N(cx)} ${N(cy + w * 0.075)} ${N(cx + w * 0.42)} ${N(cy + w * 0.03)}`} stroke="#ffcf8a" strokeOpacity=".7" strokeWidth={N(2 * u)} fill="none" /></g>);
  const clouds = g.up
    ? [cloud(W * 0.18, top + hz * 0.0 + (hz - top) * 0.2, W * 0.42, "a"), cloud(W * 0.84, top + (hz - top) * 0.36, W * 0.36, "b"), cloud(W * 0.3, top + (hz - top) * 0.7, W * 0.3, "c")]
    : [cloud(W * 0.13, top + (hz - top) * 0.3, 300 * u, "a"), cloud(W * 0.86, top + (hz - top) * 0.22, 340 * u, "b"), cloud(W * 0.27, top + (hz - top) * 0.72, 200 * u, "c"), cloud(W * 0.76, top + (hz - top) * 0.66, 230 * u, "d")];
  /* the gulls, gliding across */
  const gulls = [0, 1, 2].map((i) => { const s = (g.up ? 0.7 : 1.1 * u) * (1 - i * 0.18), y = top + (hz - top) * (0.25 + i * 0.17), x = W * (0.12 + i * 0.3);
    return (<g key={i} className="ps-gull" style={{ ["--d" as string]: N(14 + i * 4) + "s", ["--dl" as string]: N(-i * 5) + "s", ["--dx" as string]: px(W * 0.35) } as CSSProperties}>
      <g transform={`translate(${N(x)} ${N(y)}) scale(${N(s)})`}><path className="ps-wing" style={{ ["--dl" as string]: N(-i * 0.13) + "s" } as CSSProperties} d="M-14 0 Q-7 -8 0 0 Q7 -8 14 0" stroke="#2a1a34" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g></g>); });
  /* the island far off, its palms; a ship on the horizon */
  const ix = g.up ? W * 0.1 : W * 0.13, iw = g.up ? 70 : 170 * u;
  const palm = (x: number, h: number, lean: number, key: string) => (<g key={key} fill="#2a1634" stroke="#2a1634">
    <path d={`M${N(x)} ${N(hz)} Q${N(x + lean * 0.4)} ${N(hz - h * 0.5)} ${N(x + lean)} ${N(hz - h)}`} strokeWidth={N(2.6 * (g.up ? 0.6 : u))} fill="none" />
    {[-150, -110, -60, -20, 20].map((a, i) => <path key={i} d={`M${N(x + lean)} ${N(hz - h)} q${N(Math.cos(a * DEG) * h * 0.3)} ${N(Math.sin(a * DEG) * h * 0.3 - h * 0.08)} ${N(Math.cos(a * DEG) * h * 0.5)} ${N(Math.sin(a * DEG) * h * 0.3 + h * 0.12)}`} strokeWidth={N(2.2 * (g.up ? 0.6 : u))} fill="none" strokeLinecap="round" />)}</g>);
  const sx = g.up ? W * 0.86 : W * 0.88, ss = g.up ? 0.5 : 0.9 * u;
  /* the mast, its yard, the sail with the skull and crossbones, the rigging */
  const sT = top + g.sailTop, sB = top + g.sailBot, sw = g.sailW, mw = g.mastW, rT = top + g.railTop;
  const shroud: ReactNode[] = [];
  [-1, 1].forEach((s) => {
    const base = [0.5, 0.62, 0.74].map((q) => mx + s * sw * q), headY = sT + (sB - sT) * 0.1;
    base.forEach((bx, i) => shroud.push(<line key={s + "l" + i} x1={N(bx)} y1={N(rT + 2)} x2={N(mx + s * mw * 0.6)} y2={N(headY)} stroke="#2a1608" strokeWidth={N(1.6 * u)} opacity=".9" />));
    for (let k = 1; k < 9; k++) { const q = k / 9, y = rT + (headY - rT) * q;
      const x0 = base[0] + (mx + s * mw * 0.6 - base[0]) * q, x1 = base[2] + (mx + s * mw * 0.6 - base[2]) * q;
      shroud.push(<line key={s + "r" + k} x1={N(x0)} y1={N(y)} x2={N(x1)} y2={N(y)} stroke="#3a200c" strokeWidth={N(1.1 * u)} opacity=".8" />); }
    /* the braces, from the yard's ends down to the rail */
    shroud.push(<path key={s + "b"} d={`M${N(mx + s * sw * 0.55)} ${N(sT)} Q${N(mx + s * sw * 0.8)} ${N((sT + rT) / 2)} ${N(mx + s * W * 0.44)} ${N(rT + 2)}`} stroke="#2a1608" strokeWidth={N(1.3 * u)} fill="none" opacity=".8" />);
  });
  const sk = { x: mx, y: sT + (sB - sT) * 0.46, r: (sB - sT) * 0.16 };
  return (
    <svg className="ps-bg" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1e1440" /><stop offset=".38" stopColor="#5a2a6a" /><stop offset=".7" stopColor="#d0566a" /><stop offset=".9" stopColor="#ff9a5a" /><stop offset="1" stopColor="#ffc46a" /></linearGradient>
        <linearGradient id={id + "se"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6a3a6a" /><stop offset=".25" stopColor="#3a2458" /><stop offset="1" stopColor="#141438" /></linearGradient>
        <linearGradient id={id + "cl"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7a4a86" /><stop offset=".6" stopColor="#d27a8a" /><stop offset="1" stopColor="#ffb88a" /></linearGradient>
        <radialGradient id={id + "sn"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff3c0" /><stop offset=".6" stopColor="#ffd070" /><stop offset="1" stopColor="#ff9a4a" /></radialGradient>
        <radialGradient id={id + "ha"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd890" stopOpacity=".55" /><stop offset="1" stopColor="#ff8a5a" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "sl"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#d9b89a" /><stop offset=".35" stopColor="#f6e2c6" /><stop offset=".7" stopColor="#fbe8cc" /><stop offset="1" stopColor="#caa080" /></linearGradient>
        <linearGradient id={id + "ms"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#3a200c" /><stop offset=".4" stopColor="#7a4a22" /><stop offset="1" stopColor="#2a1606" /></linearGradient>
        <clipPath id={id + "up"}><rect width={N(W)} height={N(hz)} /></clipPath>
      </defs>
      <rect width={N(W)} height={N(hz)} fill={`url(#${id}sk)`} />
      {/* the sun, half gone into the sea, its haze */}
      <circle cx={N(mx)} cy={N(hz)} r={N(sunR * 3)} fill={`url(#${id}ha)`} />
      <g clipPath={`url(#${id}up)`}><circle cx={N(mx)} cy={N(hz + sunR * 0.28)} r={N(sunR)} fill={`url(#${id}sn)`} />
        {[0.2, 0.42, 0.62].map((q, i) => <rect key={i} x={N(mx - sunR)} y={N(hz + sunR * 0.28 - sunR * q)} width={N(sunR * 2)} height={N(sunR * 0.05)} fill="#ff9a5a" opacity=".5" />)}</g>
      {clouds}
      {gulls}
      {/* the island, its palms */}
      <path d={`M${N(ix - iw / 2)} ${N(hz)} Q${N(ix - iw * 0.2)} ${N(hz - iw * 0.2)} ${N(ix)} ${N(hz - iw * 0.18)} Q${N(ix + iw * 0.3)} ${N(hz - iw * 0.15)} ${N(ix + iw / 2)} ${N(hz)}Z`} fill="#2a1634" />
      {palm(ix - iw * 0.05, iw * 0.42, iw * 0.08, "p1")}{palm(ix + iw * 0.12, iw * 0.32, -iw * 0.06, "p2")}
      {/* a ship far off */}
      <g transform={`translate(${N(sx)} ${N(hz)}) scale(${N(ss)})`} fill="#2a1634"><path d="M-26 -2 L26 -2 L20 6 L-20 6Z" /><rect x="-1" y="-40" width="2" height="38" /><path d="M-1 -38 Q-18 -22 -1 -6Z M1 -34 Q16 -20 1 -8Z" /></g>
      {/* the sea, the glitter on it, its waves */}
      <rect y={N(hz)} width={N(W)} height={N(BH - hz)} fill={`url(#${id}se)`} />
      <rect y={N(hz)} width={N(W)} height={N(1.4)} fill="#ffcf8a" opacity=".8" />
      {gl}{wv}
      {/* the rigging, behind the sail */}
      {shroud}
      {/* the mast, its iron hoops */}
      <rect x={N(mx - mw / 2)} y={g.up ? N(top + g.nest - 30) : 0} width={N(mw)} height={N(BH)} fill={`url(#${id}ms)`} />
      {[0.15, 0.5, 0.82].map((q) => <rect key={q} x={N(mx - mw * 0.62)} y={N(sB + (rT - sB) * q)} width={N(mw * 1.24)} height={N(3 * u)} rx="1" fill="#2a2420" />)}
      {g.up && (<g>{/* the crow's nest and the flag over it (a phone upright: the sky's tall) */}
        <path className="ps-flag" d={`M${N(mx + mw / 2)} ${N(top + g.nest - 30)} q16 -4 30 2 q-6 8 0 16 q-14 -6 -30 -2z`} fill="#141018" />
        <g transform={`translate(${N(mx + mw / 2 + 13)} ${N(top + g.nest - 22)}) scale(.5)`}><circle r="5" fill="#f4efe2" /><path d="M-7 6 L7 13 M7 6 L-7 13" stroke="#f4efe2" strokeWidth="2.6" strokeLinecap="round" /></g>
        <path d={`M${N(mx - 20)} ${N(top + g.nest)} h40 l-5 14 h-30z`} fill="#5a3418" stroke="#2a1608" strokeWidth="1.5" />
        <path d={`M${N(mx - 20)} ${N(top + g.nest + 4)} h40`} stroke="#8a5a2a" strokeWidth="2" /></g>)}
      {/* the yard and the sail: patched canvas, the seams, the skull and crossbones */}
      <rect x={N(mx - sw * 0.56)} y={N(sT - 5 * u)} width={N(sw * 1.12)} height={N(8 * u)} rx={N(4 * u)} fill="#4a2a12" stroke="#2a1606" strokeWidth={N(1.2 * u)} />
      <g className="ps-sail">
        <path d={`M${N(mx - sw / 2)} ${N(sT)} Q${N(mx)} ${N(sT + (sB - sT) * 0.12)} ${N(mx + sw / 2)} ${N(sT)} Q${N(mx + sw * 0.56)} ${N((sT + sB) / 2)} ${N(mx + sw * 0.47)} ${N(sB)} Q${N(mx)} ${N(sB + (sB - sT) * 0.1)} ${N(mx - sw * 0.47)} ${N(sB)} Q${N(mx - sw * 0.56)} ${N((sT + sB) / 2)} ${N(mx - sw / 2)} ${N(sT)}Z`}
          fill={`url(#${id}sl)`} stroke="#8a6040" strokeWidth={N(1.4 * u)} />
        {[-0.3, -0.1, 0.1, 0.3].map((q) => <path key={q} d={`M${N(mx + sw * q)} ${N(sT + (sB - sT) * 0.04)} Q${N(mx + sw * q * 1.12)} ${N((sT + sB) / 2)} ${N(mx + sw * q * 0.95)} ${N(sB + (sB - sT) * 0.03)}`} stroke="#b08a66" strokeWidth={N(1 * u)} fill="none" opacity=".7" />)}
        <rect x={N(mx + sw * 0.18)} y={N(sT + (sB - sT) * 0.62)} width={N(sw * 0.1)} height={N((sB - sT) * 0.14)} fill="#e0c49e" stroke="#a07a56" strokeWidth={N(0.8 * u)} strokeDasharray={`${N(2 * u)} ${N(2 * u)}`} transform={`rotate(-6 ${N(mx + sw * 0.23)} ${N(sT + (sB - sT) * 0.69)})`} />
        <rect x={N(mx - sw * 0.33)} y={N(sT + (sB - sT) * 0.2)} width={N(sw * 0.08)} height={N((sB - sT) * 0.12)} fill="#ecd2ae" stroke="#a07a56" strokeWidth={N(0.8 * u)} strokeDasharray={`${N(2 * u)} ${N(2 * u)}`} />
        <g fill="#241a2a" opacity=".88">
          <path d={`M${N(sk.x - sk.r)} ${N(sk.y)} a${N(sk.r)} ${N(sk.r * 0.95)} 0 1 1 ${N(sk.r * 2)} 0 q0 ${N(sk.r * 0.5)} ${N(-sk.r * 0.35)} ${N(sk.r * 0.7)} v${N(sk.r * 0.3)} h${N(-sk.r * 1.3)} v${N(-sk.r * 0.3)} q${N(-sk.r * 0.35)} ${N(-sk.r * 0.2)} ${N(-sk.r * 0.35)} ${N(-sk.r * 0.7)}z`} />
          <path d={`M${N(sk.x - sk.r * 1.5)} ${N(sk.y + sk.r * 1.3)} L${N(sk.x + sk.r * 1.5)} ${N(sk.y + sk.r * 2.3)} M${N(sk.x + sk.r * 1.5)} ${N(sk.y + sk.r * 1.3)} L${N(sk.x - sk.r * 1.5)} ${N(sk.y + sk.r * 2.3)}`} stroke="#241a2a" strokeWidth={N(sk.r * 0.32)} strokeLinecap="round" /></g>
        <circle cx={N(sk.x - sk.r * 0.38)} cy={N(sk.y)} r={N(sk.r * 0.24)} fill="#f2dcbc" /><circle cx={N(sk.x + sk.r * 0.38)} cy={N(sk.y)} r={N(sk.r * 0.24)} fill="#f2dcbc" />
        <path d={`M${N(sk.x)} ${N(sk.y + sk.r * 0.25)} l${N(-sk.r * 0.12)} ${N(sk.r * 0.25)} h${N(sk.r * 0.24)}z`} fill="#f2dcbc" />
      </g>
    </svg>);
}

/* ---------- the deck: the rail and its lanterns, the planks, the wheel, the barrels, the rope ---------- */
function Deck({ W, H, g, id }: { W: number; H: number; g: G; id: string }) {
  const u = g.u, rT = g.railTop, dY = g.deckY, cap = g.up ? 6 : 10 * u, mx = W / 2;
  const post: ReactNode[] = [];
  const step = g.up ? 17 : 30 * u;
  for (let x = step / 2, i = 0; x < W; x += step, i++) {
    if (Math.abs(x - mx) < g.mastW) continue;
    const pw = g.up ? 5 : 9 * u;
    post.push(<g key={i}><rect x={N(x - pw / 2)} y={N(rT + cap)} width={N(pw)} height={N(dY - rT - cap - 4 * u)} rx={N(pw * 0.4)} fill={`url(#${id}po)`} />
      <ellipse cx={N(x)} cy={N(rT + cap + (dY - rT) * 0.32)} rx={N(pw * 0.72)} ry={N(pw * 0.42)} fill="#6a3c1a" /></g>);
  }
  const plank: ReactNode[] = [];
  const vy = g.horizon - (g.up ? 10 : 30 * u);   // (the deck's lines run to a point on the horizon)
  for (let i = -16; i <= 16; i++) { const xb = mx + i * (g.up ? 26 : 58 * u) * 1.6, xt = mx + (xb - mx) * ((dY - vy) / (H + 60 - vy));
    plank.push(<line key={"v" + i} x1={N(xt)} y1={N(dY)} x2={N(xb)} y2={N(H + 60)} stroke="#2a1406" strokeWidth={N(1.4 * u)} opacity=".75" />); }
  for (let k = 1; k < 8; k++) { const y = dY + (H + 60 - dY) * Math.pow(k / 8, 1.5);
    plank.push(<line key={"h" + k} x1="0" y1={N(y)} x2={N(W)} y2={N(y)} stroke="#2a1406" strokeWidth={N(0.8 * u)} opacity=".35" />);
    for (let j = 0; j < 7; j++) { const x = rnd(k * 13 + j) * W; plank.push(<circle key={"n" + k + j} cx={N(x)} cy={N(y + 3 * u)} r={N(1.2 * u)} fill="#1a0c04" opacity=".55" />); } }
  /* a lantern hung on a rail post */
  const lamp = (x: number, key: string) => { const s = g.up ? 0.55 : u;
    return (<g key={key} transform={`translate(${N(x)} ${N(rT - 2)}) scale(${N(s)})`}>
      <circle className="ps-lamp" cx="0" cy="-26" r="34" fill="#ffc860" opacity=".22" style={{ ["--dl" as string]: N(-rnd(x) * 1.3) + "s" } as CSSProperties} />
      <path d="M0 -2 V-8" stroke="#2a1a10" strokeWidth="2" /><path d="M-9 -8 h18 l-3 -5 h-12z" fill="#2a1a10" />
      <rect x="-9" y="-40" width="18" height="30" rx="3" fill="#ffd27a" stroke="#2a1a10" strokeWidth="2.4" />
      <path d="M-3 -40 V-10 M3 -40 V-10" stroke="#2a1a10" strokeWidth="1.2" opacity=".7" /><ellipse cx="0" cy="-24" rx="3" ry="5" fill="#fff6d0" />
      <path d="M-11 -40 h22 l-6 -7 h-10z" fill="#2a1a10" /><circle cy="-50" r="3.5" fill="none" stroke="#2a1a10" strokeWidth="2" /></g>); };
  /* the ship's wheel on its post (the TV only: a phone's captains stand where it would be) */
  const wr = 48 * u, wx = W * 0.095, wy = rT + 4 * u;
  const wheel = g.up ? null : (<g>
    <path d={`M${N(wx - 16 * u)} ${N(dY + 46 * u)} L${N(wx - 10 * u)} ${N(wy)} H${N(wx + 10 * u)} L${N(wx + 16 * u)} ${N(dY + 46 * u)}Z`} fill="#5a3418" stroke="#2a1608" strokeWidth={N(1.5 * u)} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + 10) * DEG;
      return <g key={i}><line x1={N(wx)} y1={N(wy)} x2={N(wx + Math.cos(a) * wr * 1.32)} y2={N(wy + Math.sin(a) * wr * 1.32)} stroke="#6a3c1a" strokeWidth={N(5 * u)} strokeLinecap="round" />
        <circle cx={N(wx + Math.cos(a) * wr * 1.32)} cy={N(wy + Math.sin(a) * wr * 1.32)} r={N(5 * u)} fill="#7a4a22" stroke="#2a1608" strokeWidth={N(1 * u)} /></g>; })}
    <circle cx={N(wx)} cy={N(wy)} r={N(wr)} fill="none" stroke="#2a1608" strokeWidth={N(11 * u)} /><circle cx={N(wx)} cy={N(wy)} r={N(wr)} fill="none" stroke="#7a4a22" strokeWidth={N(8 * u)} />
    <circle cx={N(wx)} cy={N(wy)} r={N(wr * 0.72)} fill="none" stroke="#5a3418" strokeWidth={N(3 * u)} />
    <circle cx={N(wx)} cy={N(wy)} r={N(wr * 0.22)} fill="#d9b45a" stroke="#7a5210" strokeWidth={N(1.5 * u)} /><circle cx={N(wx)} cy={N(wy)} r={N(wr * 0.08)} fill="#7a5210" /></g>);
  /* the barrels, a coil of rope (the TV: on the right; a phone: tucked in at the edges) */
  const barrel = (x: number, yb: number, w: number, key: string) => (<g key={key}>
    <ellipse cx={N(x)} cy={N(yb)} rx={N(w * 0.56)} ry={N(w * 0.12)} fill="#000" opacity=".35" />
    <path d={`M${N(x - w / 2)} ${N(yb - w * 1.25)} Q${N(x - w * 0.6)} ${N(yb - w * 0.62)} ${N(x - w / 2)} ${N(yb)} H${N(x + w / 2)} Q${N(x + w * 0.6)} ${N(yb - w * 0.62)} ${N(x + w / 2)} ${N(yb - w * 1.25)}Z`} fill={`url(#${id}br)`} stroke="#2a1406" strokeWidth={N(1.2 * u)} />
    {[0.18, 0.82].map((q) => <path key={q} d={`M${N(x - w * 0.53)} ${N(yb - w * 1.25 * q)} Q${N(x)} ${N(yb - w * 1.25 * q + w * 0.08)} ${N(x + w * 0.53)} ${N(yb - w * 1.25 * q)}`} stroke="#2a2826" strokeWidth={N(w * 0.08)} fill="none" />)}
    {[-0.25, 0, 0.25].map((q) => <path key={q} d={`M${N(x + w * q)} ${N(yb - w * 1.22)} Q${N(x + w * q * 1.2)} ${N(yb - w * 0.62)} ${N(x + w * q)} ${N(yb - w * 0.03)}`} stroke="#3a1e0a" strokeWidth={N(1 * u)} fill="none" opacity=".6" />)}
    <ellipse cx={N(x)} cy={N(yb - w * 1.25)} rx={N(w / 2)} ry={N(w * 0.13)} fill="#8a5a2a" stroke="#2a1406" strokeWidth={N(1.2 * u)} /></g>);
  const bw = g.up ? 30 : 56 * u;
  const rope = (x: number, y: number, r: number) => (<g>{[1, 0.78, 0.56, 0.34].map((q, i) => <ellipse key={i} cx={N(x)} cy={N(y)} rx={N(r * q)} ry={N(r * q * 0.36)} fill="none" stroke={i % 2 ? "#b08a54" : "#c9a266"} strokeWidth={N(r * 0.13)} />)}
    <path d={`M${N(x + r)} ${N(y)} q${N(r * 0.4)} ${N(-r * 0.1)} ${N(r * 0.5)} ${N(r * 0.3)}`} stroke="#c9a266" strokeWidth={N(r * 0.13)} fill="none" strokeLinecap="round" /></g>);
  return (
    <svg className="ps-deck" style={{ left: 0, top: 0, overflow: "visible" }} width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "dk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6a3e1c" /><stop offset=".5" stopColor="#8a5428" /><stop offset="1" stopColor="#5a3214" /></linearGradient>
        <radialGradient id={id + "lt"} cx=".5" cy="0" r=".9"><stop offset="0" stopColor="#ffb060" stopOpacity=".38" /><stop offset="1" stopColor="#ffb060" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "po"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#4a2810" /><stop offset=".45" stopColor="#8a5428" /><stop offset="1" stopColor="#3a1e0a" /></linearGradient>
        <linearGradient id={id + "cp"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b0703a" /><stop offset=".4" stopColor="#7a4420" /><stop offset="1" stopColor="#4a2610" /></linearGradient>
        <linearGradient id={id + "br"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#5a3214" /><stop offset=".4" stopColor="#a8703a" /><stop offset="1" stopColor="#4a280e" /></linearGradient>
      </defs>
      {/* the deck */}
      <rect y={N(dY)} width={N(W)} height={N(H + 60 - dY)} fill={`url(#${id}dk)`} />{plank}
      <ellipse cx={N(mx)} cy={N(dY)} rx={N(W * 0.5)} ry={N((H - dY) * 1.1)} fill={`url(#${id}lt)`} />
      {/* the rail: its posts, the cap rail, the waterway at the foot */}
      {post}
      <rect y={N(dY - 6 * u)} width={N(W)} height={N(7 * u)} fill="#3a1e0a" />
      <rect y={N(rT)} width={N(W)} height={N(cap)} rx={N(cap * 0.3)} fill={`url(#${id}cp)`} stroke="#2a1406" strokeWidth={N(1 * u)} />
      <rect y={N(rT + 1.5 * u)} width={N(W)} height={N(1.6 * u)} fill="#e0a868" opacity=".55" />
      {(g.up ? [W * 0.06, W * 0.94] : [W * 0.2, W * 0.8]).map((x, i) => lamp(x, "lp" + i))}
      {wheel}
      {g.up ? (<>{barrel(W * 0.045, dY + bw * 0.3, bw * 0.8, "b1")}{barrel(W * 0.955, dY + bw * 0.3, bw * 0.8, "b2")}</>)
        : (<>{barrel(W * 0.895, dY + bw * 0.55, bw, "b1")}{barrel(W * 0.95, dY + bw * 0.95, bw, "b2")}{rope(W * 0.86, dY + bw * 1.25, 28 * u)}</>)}
    </svg>);
}

/* ---------- the treasure chest: iron-bound oak, a gold lock; open, its hoard ---------- */
const Chest = ({ w, id }: { w: number; id: string }) => (
  <svg width={N(w)} height={N(w * 0.74)} viewBox="0 0 120 89" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <defs>
      <linearGradient id={id + "w"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8a5226" /><stop offset="1" stopColor="#4a2810" /></linearGradient>
      <linearGradient id={id + "g"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff0a0" /><stop offset=".5" stopColor="#f1c232" /><stop offset="1" stopColor="#a8780a" /></linearGradient>
      <radialGradient id={id + "s"} cx=".5" cy=".6" r=".6"><stop offset="0" stopColor="#fff6c0" stopOpacity=".95" /><stop offset="1" stopColor="#ffd060" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx="60" cy="87" rx="62" ry="5" fill="#000" opacity=".45" />
    <ellipse className="shine" cx="60" cy="36" rx="70" ry="40" fill={`url(#${id}s)`} />
    {/* the box: its planks, the iron bands and rivets, the handles */}
    <rect x="6" y="40" width="108" height="46" rx="4" fill={`url(#${id}w)`} stroke="#2a1406" strokeWidth="2" />
    {[52, 64, 76].map((y) => <line key={y} x1="7" y1={y} x2="113" y2={y} stroke="#2a1406" strokeWidth="1" opacity=".55" />)}
    {[14, 96].map((x) => <g key={x}><rect x={x} y="40" width="10" height="46" fill="#3a3632" stroke="#16120e" strokeWidth="1" />{[46, 58, 70, 80].map((y) => <circle key={y} cx={x + 5} cy={y} r="1.5" fill="#8a847a" />)}</g>)}
    <rect x="6" y="40" width="108" height="6" fill="#3a3632" /><rect x="6" y="80" width="108" height="6" rx="2" fill="#3a3632" />
    <path d="M0 58 q-4 6 0 12 M120 58 q4 6 0 12" stroke="#3a3632" strokeWidth="3" fill="none" />
    {/* the hoard (open): gold coins heaped, gems, a string of pearls over the side */}
    <g className="hoard">
      <path d="M8 42 Q22 22 40 30 Q52 16 66 26 Q82 16 96 30 Q108 26 112 42Z" fill={`url(#${id}g)`} stroke="#8a620a" strokeWidth="1.2" />
      {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx={16 + i * 7.4} cy={34 - (i % 3) * 4 - (i > 3 && i < 10 ? 4 : 0)} rx="5.2" ry="2.6" fill="#ffd84a" stroke="#a07a0c" strokeWidth=".9" />)}
      <path d="M46 24 l4 -6 4 6 -4 4z" fill="#e0304a" stroke="#7a0a1a" strokeWidth=".8" /><path d="M74 22 l3.5 -5 3.5 5 -3.5 3.5z" fill="#2ac070" stroke="#0a5a30" strokeWidth=".8" />
      <circle cx="60" cy="20" r="3.4" fill="#3a8aff" stroke="#0a2a6a" strokeWidth=".8" />
      <path d="M96 40 q10 10 6 24" stroke="#f4f0e8" strokeWidth="3.4" strokeDasharray="0.1 4.4" strokeLinecap="round" fill="none" />
    </g>
    {/* the gold lock plate, its keyhole */}
    <path d="M50 40 h20 v16 q-10 8 -20 0z" fill={`url(#${id}g)`} stroke="#7a5210" strokeWidth="1.2" />
    <circle cx="60" cy="47" r="2.4" fill="#2a1406" /><path d="M59 48 h2 l1 5 h-4z" fill="#2a1406" />
    {/* the lid: rounded, banded, it flies open */}
    <g className="lid">
      <path d="M6 40 Q6 8 60 6 Q114 8 114 40Z" fill={`url(#${id}w)`} stroke="#2a1406" strokeWidth="2" />
      <path d="M12 30 Q60 16 108 30" stroke="#2a1406" strokeWidth="1" fill="none" opacity=".5" />
      <path d="M14 40 Q14 12 19 10 h10 Q24 12 24 40Z M96 40 Q96 12 91 10 h10 Q106 12 106 40Z" fill="#3a3632" stroke="#16120e" strokeWidth="1" />
      <rect x="6" y="36" width="108" height="5" fill="#3a3632" />
      <path d="M52 36 h16 v-8 q-8 -5 -16 0z" fill={`url(#${id}g)`} stroke="#7a5210" strokeWidth="1" />
    </g>
  </svg>);

/* ---------- a cutlass: a gold basket hilt, the leather grip, the curved blade (its handle at the left, the tip at the right) ---------- */
const Cutlass = ({ w, flip, id }: { w: number; flip?: boolean; id: string }) => (
  <svg width={N(w)} height={N(w * 0.36)} viewBox="0 0 100 36" style={{ display: "block", overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }} aria-hidden>
    <defs><linearGradient id={id + "b"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor="#dfe6ee" /><stop offset="1" stopColor="#8a96a4" /></linearGradient></defs>
    <path d="M22 14 L80 11 Q94 11 100 17 Q92 21 80 22 L22 22Z" fill={`url(#${id}b)`} stroke="#5a6674" strokeWidth="1" />
    <path d="M24 16.5 L82 14" stroke="#fff" strokeWidth="1.2" opacity=".8" /><path d="M26 19 L78 18" stroke="#7a8696" strokeWidth=".8" opacity=".7" />
    <rect x="18" y="10" width="5" height="16" rx="2" fill="#d9b45a" stroke="#7a5210" strokeWidth="1" />
    <path d="M20 26 Q8 34 2 22" stroke="#d9b45a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <rect x="4" y="15" width="15" height="6" rx="2.5" fill="#3a1e0a" />{[7, 10, 13, 16].map((x) => <path key={x} d={`M${x} 15 l2 6`} stroke="#6a3c1a" strokeWidth="1" />)}
    <circle cx="3" cy="18" r="3.4" fill="#d9b45a" stroke="#7a5210" strokeWidth="1" />
  </svg>);

/* a tricorn hat, its gold braid, the skull and crossbones; a white plume (drawn in the mascot's own body, so it moves with it) */
const HAT_Y = [26, 22, 30, 26, 14, 28, 26, 28];
const Hat = ({ kind }: { kind: number }) => { const y = HAT_Y[((kind % 8) + 8) % 8];
  return (<g transform={`translate(0 ${y})`}>
    <path d="M58 -14 Q76 -30 84 -18 Q74 -16 66 -6Z" fill="#f4efe2" stroke="#b8b2a2" strokeWidth=".8" />
    <path d="M26 2 Q27 -22 50 -24 Q73 -22 74 2Z" fill="#1e1b28" />
    <path d="M6 8 Q14 -12 30 -4 Q38 -16 50 -14 Q62 -16 70 -4 Q86 -12 94 8 Q72 0 50 4 Q28 0 6 8Z" fill="#2a2634" stroke="#d9b45a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M10 6 Q28 -1 50 2 Q72 -1 90 6" stroke="#141218" strokeWidth="1.2" fill="none" opacity=".7" />
    <circle cx="50" cy="-7" r="4.6" fill="#f4efe2" /><circle cx="48.3" cy="-7.4" r="1.1" fill="#1e1b28" /><circle cx="51.7" cy="-7.4" r="1.1" fill="#1e1b28" />
    <path d="M45 -1 L55 4 M55 -1 L45 4" stroke="#f4efe2" strokeWidth="1.8" strokeLinecap="round" />
  </g>); };

/* the sparks where the blades meet */
const Spark = ({ s }: { s: number }) => (
  <svg width={N(s)} height={N(s)} viewBox="-30 -30 60 60" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <circle r="16" fill="#fff4b0" opacity=".35" />
    {Array.from({ length: 10 }, (_, i) => { const a = i * 36 + (i % 2) * 12, l = i % 2 ? 20 : 28;
      return <line key={i} x1={N(Math.cos(a * DEG) * 5)} y1={N(Math.sin(a * DEG) * 5)} x2={N(Math.cos(a * DEG) * l)} y2={N(Math.sin(a * DEG) * l)} stroke={i % 3 ? "#fff4b0" : "#ffb030"} strokeWidth="2.6" strokeLinecap="round" />; })}
    <circle r="5" fill="#fff" />
  </svg>);

function useNow(times: number[], still: boolean) {
  const [now, setNow] = useState(still ? 1e9 : -1);
  useEffect(() => {
    if (still) { setNow(1e9); return; }
    setNow(-1);
    const ts = [...new Set(times)].map((x) => window.setTimeout(() => setNow((n) => Math.max(n, x)), Math.max(0, x) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps
  return now;
}

/* the scene itself, W by H (the band under the header; top: the header's height over it, in the full screen) */
export function PirateShip({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: PirateShipData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ps" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, W1 = d.winner, L1 = W1 == null ? null : 1 - W1;
  const g = useMemo(() => geo(W, H, up), [W, H, up]);
  const P = useMemo(() => psPlan(d), [d]);
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const clashes = Array.from({ length: P.n }, (_, i) => P.clashAt(i));
  const times = clashes.concat(P.tbAt != null ? [P.tbAt] : [], [P.fin, P.knock, P.open]);
  const now = useNow(times, still);
  const cnt = [P.countAt(0, now), P.countAt(1, now)];
  const lead = cnt[0] - cnt[1];
  const step = now >= P.fin ? 0 : clamp(lead / 3, -1, 1) * g.stepMax;   // (the one ahead drives the other back; after the fight, centre again)
  const out = now >= P.knock && L1 != null;
  const moodOf = (t: number): Mood => {
    if (now >= P.open) return W1 == null || t === W1 ? "yay" : "wrong";
    if (now >= P.knock && L1 != null) return t === L1 ? "wrong" : "right";
    if (now < P.c0) return "idle";
    const me = t ? -lead : lead;
    return me > 0 ? "right" : me < 0 ? "think" : "idle";
  };

  /* the sounds: the fight begins; the blades ring at each clash; the sword knocked away, it thunks into the mast; the
     chest bursts open, the crew cheers; the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("clang"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(0.05, () => playSound("boxing", 0, 0.5));
    clashes.forEach((c) => at(c, () => playSound("clang")));
    if (P.tbAt != null) { at(P.tbAt, () => playSound("clang")); at(P.tbAt + 0.06, () => playSound("clang")); }
    if (L1 != null) { at(P.fin, () => playSound("clang")); at(P.knock, () => playSound("whoosh")); at(P.stuck - 0.05, () => playSound("pin", 0, 0.9)); }
    else at(P.fin, () => playSound("clang"));
    at(P.open, () => Snd.win());
    at(P.open + 0.05, () => playSound("chips", 0, 0.7));
    at(P.open + 0.1, () => playSound("cheer", 0, 0.7));
    if (P.order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.first, () => Snd.point(true, 0.7)); }
    return () => ts.forEach(clearTimeout);
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the header's totals wait while the points are in the air (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (d.award[t] > 0 ? t0 + P.landOf(t) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* each clash: both captains lunge, their blades swing down and back */
  const sw = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)], mw = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  useEffect(() => {
    if (still) return;
    const hits = clashes.concat(P.tbAt != null ? [P.tbAt] : [], L1 != null ? [P.fin] : []);
    const ts = hits.map((c, k) => window.setTimeout(() => [0, 1].forEach((t) => { const s = t ? -1 : 1, last = L1 != null && k === hits.length - 1, big = last && t === W1;
      try {
        if (!last || big) sw[t].current?.animate([{ rotate: "0deg" }, { rotate: `${s * (big ? 60 : 30)}deg`, offset: 0.4 }, { rotate: "0deg" }], { duration: big ? 380 : 300, easing: "cubic-bezier(.3,0,.4,1)", composite: "add" });
        mw[t].current?.animate([{ transform: "none" }, { transform: `translateX(${px(s * g.gap * (big ? 0.07 : 0.035))})`, offset: 0.4 }, { transform: "none" }], { duration: big ? 380 : 300, easing: "cubic-bezier(.3,0,.4,1)" });
      } catch { /* old browser */ } }), Math.max(0, c - 0.12) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where the points fly from (the chest) and to (each total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const o: Record<number, CSSProperties> = {}, k = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ps-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - r.left) / kk, ya = (a.top + a.height / 2 - r.top) / kk, xb = (b.left + b.width / 2 - r.left) / kk, yb = (b.top + b.height / 2 - r.top) / kk;
        o[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : 1.25) * k * (up ? 1 : g.f)) }; });
      setAimAt(o); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.25) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = W1 == null ? `Battle of the Captains: tied, ${d.score[0]} each; they share the chest`
    : `Battle of the Captains: ${T[W1].name} win, ${d.score[W1]} to ${d.score[1 - W1]}${d.tb ? " on the tie-breaker" : ""}, +${d.award[W1]}`;
  const cls = "ps" + (up ? " up" : " wide") + (still ? " still" : "") + (now >= P.open ? " won" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="ps-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ps-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: N(P.flyAt(n)) + "s", ["--dur" as string]: N(P.ride) + "s", ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ps-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  const { m, mH, sl, CW, CH, u } = g, mx = W / 2, slH = sl * 0.36;
  const clashY = g.handY - sl * Math.sin(-R0 * DEG) * 0.9;
  /* the loser's cutlass: from its hand, spinning up, into the mast (its tip in the wood) */
  let thrown: ReactNode = null;
  if (out && L1 != null) { const s = L1 ? -1 : 1, hx = g.handX(L1) + step, hy = g.handY;
    const a0 = s * R0, tipX0 = hx + s * Math.cos(R0 * DEG) * sl, tipY0 = hy + Math.sin(R0 * DEG) * sl;
    const tipX = mx - s * g.mastW * 0.25, tipY = g.stickY;
    const dx = tipX0 - tipX, dy = tipY0 - tipY;
    thrown = (<div className="ps-thrown" style={{ left: px(L1 ? tipX : tipX - sl), top: px(tipY - slH / 2), width: px(sl), transformOrigin: L1 ? "0% 50%" : "100% 50%",
      ["--dx" as string]: px(dx), ["--dy" as string]: px(dy), ["--hy" as string]: px(Math.min(dy, 0) - mH * 0.9), ["--a0" as string]: a0 + "deg", ["--a1" as string]: s * (R0 + 380) + "deg",
      ["--a2" as string]: s * (22 + 720) + "deg", ["--s" as string]: s } as CSSProperties}><Cutlass w={sl} flip={L1 === 1} id={id + "x"} /></div>); }
  const coins = now >= P.open && !still ? Array.from({ length: up ? 12 : 22 }, (_, i) => { const a = (-90 + (rnd(i + 60) - 0.5) * 150) * DEG, r = (up ? 60 : 130 * u) * (0.6 + rnd(i + 61) * 0.6), cs = (up ? 7 : 13 * u) * (0.7 + rnd(i + 62) * 0.5);
    return <i key={"c" + i} className="ps-coin" style={{ left: px(mx - cs / 2), top: px(g.chestY + CH * 0.3), width: px(cs), height: px(cs), ["--dx" as string]: px(Math.cos(a) * r), ["--up" as string]: px(Math.sin(a) * r * 0.9 - CH * 0.4),
      ["--dy" as string]: px(g.floor - g.chestY - CH * 0.3 + rnd(i + 63) * (up ? 6 : 12 * u)), ["--at" as string]: N(rnd(i + 64) * 0.25) + "s", ["--dur" as string]: N(0.8 + rnd(i + 65) * 0.4) + "s" } as CSSProperties} />; }) : null;
  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) } as CSSProperties} role="img" aria-label={label}>
      <Sky W={W} H={H} top={top} g={g} id={id + "s"} />
      <div className="ps-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        <Deck W={W} H={H} g={g} id={id + "d"} />
        {thrown}
        {/* the gold light on the deck when the chest opens; its rays */}
        <i className={"ps-glow" + (now >= P.open ? " on" : "")} style={{ left: px(mx - W * (up ? 0.5 : 0.3)), top: px(g.chestY - CH * 1.6), width: px(W * (up ? 1 : 0.6)), height: px(CH * 3.4) }} />
        <i className={"ps-rays" + (now >= P.open ? " on" : "")} style={{ left: px(mx - CW * 1.3), top: px(g.chestY + CH * 0.35 - CW * 1.3), width: px(CW * 2.6), height: px(CW * 2.6) }} />
        <div className={"ps-chest" + (now >= P.open ? " open" : "")} style={{ left: px(mx - CW / 2), top: px(g.chestY), width: px(CW) }}>
          <Chest w={CW} id={id + "c"} />
          {[0, 1].map((t) => <i key={t} data-ps-num={t} style={{ position: "absolute", left: px(CW * (0.36 + t * 0.28)), top: px(CH * 0.25), width: 2, height: 2 }} />)}
        </div>
        {coins}
        {/* the captains: each its mascot in its hat, its cutlass, its marks and count over its head, its name on its board */}
        {[0, 1].map((t) => { const s = t ? -1 : 1, x = g.tx[t], hx = g.handX(t);
          const swCls = "ps-sw" + (out && t === L1 ? " gone" : "") + (now >= P.open && t === W1 ? " up" : "") + (now >= P.fin && W1 == null ? " cross" : "");
          return (<div key={"t" + t} className="ps-cap" style={{ translate: `${px(step)} 0`, ["--in" as string]: N(0.1 + t * 0.08) + "s" } as CSSProperties}>
            <div ref={mw[t]} className="ps-lunge" style={{ inset: 0 }}>
              <div className={"ps-m" + (t === W1 && now >= P.open ? " win" : "")} style={{ left: px(x - m / 2), top: px(g.floor - mH), width: px(m), ["--from" as string]: px(-s * m * 0.7) } as CSSProperties}>
                <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodOf(t)} size={0} delay={t * 0.37} wear={<Hat kind={mascotOf(picks, t)} />} /></div>
              <div ref={sw[t]} className={swCls} style={{ left: px(t ? hx - sl : hx), top: px(g.handY - slH / 2), width: px(sl), transformOrigin: t ? "100% 50%" : "0% 50%",
                ["--r0" as string]: s * R0 + "deg", ["--r1" as string]: s * R1 + "deg", ["--r2" as string]: s * R2 + "deg", ["--cx" as string]: px(s * g.gap * 0.06) } as CSSProperties}><Cutlass w={sl} flip={t === 1} id={id + "w" + t} /></div>
            </div>
            <div className="ps-pips" style={{ left: px(x), top: px(g.pipsY), gap: px(g.pipG) }}>
              {d.marks[t].map((ok, i) => { const done = P.clashAt(i) <= now; return <i key={i} className={done ? (ok ? "ok" : "no") : ""} style={{ width: px(g.pip), height: px(g.pip) }} />; })}</div>
            <div className="ps-tally" style={{ left: px(x), top: px(g.tallyY), width: px(g.tally), height: px(g.tally), fontSize: px(g.tally * 0.62) }}>
              <svg width="100%" height="100%" viewBox="0 0 60 60" aria-hidden><circle cx="30" cy="30" r="28" fill="#3a1e0a" stroke="#d9b45a" strokeWidth="2.6" />
                <circle cx="30" cy="30" r="23.5" fill="none" stroke="#c9a266" strokeWidth="1.6" strokeDasharray="2.2 2.2" /><circle cx="30" cy="30" r="20" fill="#5a3214" /></svg>
              <span className="n"><b key={cnt[t]} className={cnt[t] > 0 && !still ? "pop" : ""}>{cnt[t]}</b></span></div>
            <span className={"ps-place" + (now >= P.open && (W1 == null || t === W1) ? " on" : "")} style={{ left: px(x), top: px(g.pipsY - (up ? 14 : 24 * u)), fontSize: px(up ? 13 : 22 * u) }}>{W1 == null ? "Tied" : "1st"}</span>
            <span className="ps-plate" style={{ left: px(x), top: px(g.floor + g.plate / 2 + 2), fontSize: px(g.lab), maxWidth: px(up ? Math.min(W / 2 - 8, 2 * Math.min(x, W - x) - 6) : W * 0.3), color: T[t].color }}>
              <FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></span>
          </div>); })}
        {/* the players who called their captain's score: a scroll pinned over the sail, once the chest is open */}
        {d.predict && <div className={"ps-log" + (now >= P.open ? " on" : "")} style={{ left: px(mx), top: px(g.sailTop + (g.sailBot - g.sailTop) * 0.52), maxWidth: px(up ? W * 0.84 : g.sailW * 1.5), fontSize: px(up ? 12 : 20 * u) }}>{d.predict}</div>}
        {/* the clashes' sparks, where the blades meet */}
        {clashes.concat(P.tbAt != null ? [P.tbAt] : [], [P.fin]).map((c, i, a) => { const big = i >= a.length - (P.tbAt != null ? 2 : 1), s = (up ? 40 : 76 * u) * (big ? 1.5 : 1);
          return <i key={"sp" + i} className={"ps-spark" + (big ? " big" : "")} style={{ left: px(mx), top: px(clashY), ["--at" as string]: N(c) + "s" } as CSSProperties}><Spark s={s} /></i>; })}
        {/* the end: gold glitter falling over the winner (tied: over both) */}
        {now >= P.open && Array.from({ length: up ? 16 : 30 }, (_, i) => { const cx = W1 == null ? mx : g.tx[W1];
          return <i key={"gl" + i} className="ps-glit" style={{ left: px(cx + (rnd(i + 90) - 0.5) * (up ? W * 0.5 : W * (W1 == null ? 0.6 : 0.3))), top: px(-10),
            ["--fall" as string]: px(g.floor * (0.55 + rnd(i + 91) * 0.45)), ["--dl" as string]: N(rnd(i + 92) * 0.9) + "s", ["--dur" as string]: N(1.4 + rnd(i + 93)) + "s", ["--r" as string]: N(rnd(i + 94) * 540) + "deg" } as CSSProperties} />; })}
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

export function PirateShipTv({ d, sound, hold, under: under0 }: { d: PirateShipData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? PS_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ps-on"); if (!under) stage.classList.add("ps-full"); return () => stage.classList.remove("ps-on", "ps-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), psSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("pirateShip", busy && !hold);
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
    <div className={"ps-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <PirateShip d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function usePirateShipShow(id: string | null, on: boolean, d: PirateShipData | null): SceneShow {
  const secs = d ? psSecs(d) + 0.3 : 0;
  return useSceneShow("pirateShip", "qmb-ps:", id, on, secs);
}
export function usePirateNextHold(key: string | null, d: PirateShipData | null) {
  return useRevealHold(d ? key : null, d ? psSecs(d) : 0);
}
export function PirateShipPhone({ d, hold, under: under0 }: { d: PirateShipData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? PS_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ps-full"); return () => document.documentElement.classList.remove("ps-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ps-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><PirateShip d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ps-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><PirateShip d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ps-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ps-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
