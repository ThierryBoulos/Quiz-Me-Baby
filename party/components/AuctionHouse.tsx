"use client";
/* THE AUCTION, THE RESULT: THE AUCTION HOUSE (3 Dec, the owner's pick, option 1: "go with option 1, but focus better on
   the design, execution is poor here.... dont hide the painting in the beginning is one issue, of many").
   A grand saleroom by candlelight: crimson damask walls in gilt mouldings, velvet drapes, a crystal chandelier, a
   herringbone floor. In the middle, the lots on a tall easel under a spotlight, stacked: the first in front, in full
   view from the very start (never covered), the next ones behind it. By it, the auctioneer's mahogany rostrum, his arm and
   gavel. The two teams' mascots sit either side on gilt chairs, each with its bidding paddle, its count of lots on it.
   A lot at a time (one a leg, in the order played: lib/auctionHouse.ts): it lights up, the team that took the leg raises
   its paddle (its count goes up), the gavel comes down, a red SOLD dot goes on the frame, and the painting is carried up
   onto the wall over that team's chair, where its picture light comes on; the next lot steps forward. After the last,
   the gavel's last bang: the winner in the spotlight with its collection, gold glitter, the room applauds; then its
   points fly up into its total in the game's own header.
   2 teams only (the Auction is 2 teams only): the TV, with a host or without; with no TV, on every phone (upright, the
   phone's own picture; held sideways, the TV's). It never draws scores of its own: it sits under the game's real header.
   Nothing in front of a mascot is in its team's colour. The TV keeps the bottom strip clear for the walk-on celebration.
   Motion off: the last picture, still. Only transform and opacity move. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/auction-house.css";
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
import { ahPlan, ahSecs, type AuctionHouseData } from "@/lib/auctionHouse";
export { auctionOfTwo, type AuctionHouseData } from "@/lib/auctionHouse";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const AH_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)

/* ---------- where everything stands ---------- */
function geo(W: number, H: number, d: AuctionHouseData, up: boolean) {
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08), n = d.lots.length, slots = Math.max(n, 1);
  const m = up ? clamp(W * 0.27, 84, 100) : 178 * f, mH = (m * 128) / 112;
  const lab = up ? 11 : 17 * f, plate = lab * 1.85 + 4;
  const floor = up ? H - 8 - plate : H - WALK_ROOM - 6 - plate;          // where the chairs' legs stand
  const seat = floor - m * 0.3;                                          // where the mascots sit
  const tx = up ? [W * 0.2, W * 0.8] : [W * 0.155, W * 0.845];
  const wallB = up ? seat - m * 0.62 : H * 0.6;                          // the dado rail
  /* the lot on the easel: in front, in full view; its size */
  /* the wall over each team: its collection, a row of hooks over its chair (a phone upright: just over the heads) */
  const sw = up ? 50 : 118 * f, sh = sw / 1.3, sg = up ? 6 : 16 * f;
  const colY = up ? seat - mH * 0.93 - 26 - sh / 2 : 34 * f + sh / 2;
  const slot = (t: number, k: number) => {
    const order = [1, 0, 2, 3, 4][k] ?? k, c = order - (Math.min(slots, 3) - 1) / 2;
    return { x: (up ? (t === 0 ? W * 0.25 : W * 0.75) : tx[t]) + c * (sw + sg) * (t === 0 ? 1 : -1), y: colY };
  };
  let LW: number, LH: number, lotTop: number, ex: number;
  if (up) { const room = colY - sh / 2 - 24 - 50; LH = clamp(room, 90, 210); LW = Math.min(LH * 1.3, W * 0.74); LH = LW / 1.3; lotTop = 50 + Math.max(0, room - LH) * 0.62; ex = W / 2; }
  else { LW = 300 * f; LH = LW / 1.3; lotTop = 86 * f; ex = W * 0.47; }
  /* the rostrum: on the TV, between the easel and Team B's chair; a phone upright, between the two chairs */
  const RW = up ? 66 : 150 * f, RH = up ? 96 : 176 * f, rx = up ? W / 2 : W * 0.655;
  return { f, n, slots, m, mH, lab, plate, floor, seat, tx, wallB, LW, LH, lotTop, ex, sw, sh, slot, RW, RH, rx, up };
}
type G = ReturnType<typeof geo>;

/* ---------- the saleroom, one still picture (behind the header too) ---------- */
function Room({ W, H, top, g, id }: { W: number; H: number; top: number; g: G; id: string }) {
  const BH = top + H, u = g.up ? 0.55 : g.f, wall = top + g.wallB, cell = g.up ? 22 : 40 * g.f;
  const dam: ReactNode[] = [];
  for (let y = 0, r = 0; y < wall; y += cell * 1.25, r++) for (let x = (r % 2) * (cell / 2), i = 0; x < W + cell; x += cell, i++)
    dam.push(<path key={r + "-" + i} d={`M${N(x)} ${N(y)} c${N(cell * 0.18)} ${N(cell * 0.2)} ${N(cell * 0.18)} ${N(cell * 0.45)} 0 ${N(cell * 0.62)} c${N(-cell * 0.18)} ${N(-cell * 0.17)} ${N(-cell * 0.18)} ${N(-cell * 0.42)} 0 ${N(-cell * 0.62)}z M${N(x - cell * 0.2)} ${N(y + cell * 0.31)} h${N(cell * 0.4)}`} />);
  /* the wall's gilt mouldings: a tall panel behind each team's collection, and one behind the easel */
  const pnl: ReactNode[] = [];
  const panel = (x0: number, x1: number, key: string) => pnl.push(<g key={key}><rect x={N(x0)} y={N(top + 14 * u)} width={N(x1 - x0)} height={N(wall - top - 40 * u)} fill="none" stroke="#d9b45a" strokeWidth={N(2.2 * u)} opacity=".55" rx={N(3 * u)} />
    <rect x={N(x0 + 7 * u)} y={N(top + 21 * u)} width={N(x1 - x0 - 14 * u)} height={N(wall - top - 54 * u)} fill="none" stroke="#d9b45a" strokeWidth={N(1 * u)} opacity=".35" rx={N(2 * u)} /></g>);
  if (g.up) { panel(W * 0.03, W * 0.97, "c"); }
  else { const half = (Math.min(g.slots, 3) * (g.sw + 16 * g.f)) / 2 + 22 * g.f; panel(g.tx[0] - half, g.tx[0] + half, "a"); panel(g.tx[1] - half, g.tx[1] + half, "b"); panel(g.ex - g.LW * 0.75, g.ex + g.LW * 0.75, "c"); }
  /* the herringbone floor */
  const fl: ReactNode[] = [], bw = g.up ? 16 : 34 * g.f, bh = bw * 0.38;
  for (let y = wall + 14 * u, r = 0; y < BH; y += bh * 2, r++) for (let x = -bw + (r % 2) * bw, i = 0; x < W + bw; x += bw * 2, i++)
    fl.push(<g key={r + "f" + i}><path d={`M${N(x)} ${N(y)} l${N(bw)} ${N(bh)} l0 ${N(bh)} l${N(-bw)} ${N(-bh)}z`} fill={rnd(r * 31 + i) > 0.5 ? "#4e2c14" : "#472810"} />
      <path d={`M${N(x + bw)} ${N(y + bh)} l${N(bw)} ${N(-bh)} l0 ${N(bh)} l${N(-bw)} ${N(bh)}z`} fill={rnd(r * 17 + i + 3) > 0.5 ? "#58331a" : "#4a2a12"} /></g>);
  /* the velvet drapes at each side, their gold tie-backs */
  const dw = g.up ? 16 : 46 * g.f;
  const drape = (x: number, s: number, key: string) => (<g key={key}>
    <path d={`M${N(x)} 0 h${N(s * dw)} Q${N(x + s * dw * 0.55)} ${N(wall * 0.55)} ${N(x + s * dw * 0.25)} ${N(wall * 0.62)} Q${N(x + s * dw * 0.6)} ${N(wall * 0.8)} ${N(x + s * dw * 1.1)} ${N(BH)} H${N(x)}z`} fill={`url(#${id}dr)`} />
    {[0.3, 0.6].map((q) => <path key={q} d={`M${N(x + s * dw * q)} 0 Q${N(x + s * dw * (q + 0.1))} ${N(wall * 0.5)} ${N(x + s * dw * q * 0.6)} ${N(wall * 0.62)}`} stroke="#000" strokeOpacity=".3" strokeWidth={N(2 * u)} fill="none" />)}
    <ellipse cx={N(x + s * dw * 0.32)} cy={N(wall * 0.62)} rx={N(dw * 0.4)} ry={N(5 * u)} fill="#d9b45a" /><circle cx={N(x + s * dw * 0.32)} cy={N(wall * 0.62 + 8 * u)} r={N(5 * u)} fill="#b8902e" /></g>);
  return (
    <svg className="ah-room" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "wl"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a070d" /><stop offset=".6" stopColor="#5e1018" /><stop offset="1" stopColor="#47090f" /></linearGradient>
        <linearGradient id={id + "wn"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a1f0e" /><stop offset="1" stopColor="#221208" /></linearGradient>
        <linearGradient id={id + "dr"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#2a0409" /><stop offset=".5" stopColor="#6a0f1a" /><stop offset="1" stopColor="#3a060c" /></linearGradient>
        <linearGradient id={id + "fs"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset=".35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></linearGradient>
        <radialGradient id={id + "sp"} cx=".5" cy="0" r="1"><stop offset="0" stopColor="#ffe6b0" stopOpacity=".42" /><stop offset=".5" stopColor="#ffcf80" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + "vg"} cx="50%" cy="42%" r="78%"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient>
      </defs>
      <rect width={N(W)} height={N(wall)} fill={`url(#${id}wl)`} />
      <g fill="#e2b55a" opacity=".1">{dam}</g>
      <rect width={N(W)} height={N(8 * u)} fill="#b8902e" /><rect y={N(8 * u)} width={N(W)} height={N(3 * u)} fill="#5a3a10" />
      {pnl}
      {/* the wainscot, the dado rail, the skirting */}
      <rect y={N(wall)} width={N(W)} height={N(16 * u)} fill={`url(#${id}wn)`} />
      <rect y={N(wall - 4 * u)} width={N(W)} height={N(6 * u)} fill="#c99a3e" /><rect y={N(wall + 2 * u)} width={N(W)} height={N(2 * u)} fill="#6a4512" />
      <g>{fl}</g>
      <rect y={N(wall + 14 * u)} width={N(W)} height={N(BH - wall - 14 * u)} fill={`url(#${id}fs)`} />
      {/* the easel's spotlight from above, the room's warmth */}
      <ellipse cx={N(g.ex)} cy={N(top)} rx={N(g.LW * 1.25)} ry={N(H * 0.95)} fill={`url(#${id}sp)`} />
      {drape(0, 1, "l")}{drape(W, -1, "r")}
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}vg)`} />
    </svg>);
}

/* the crystal chandelier: two tiers of candles, the drops twinkling */
function Chandelier({ w }: { w: number }) {
  const h = w * 0.52;
  const arm = (y: number, rx: number, k: number, key: string) => (<g key={key}>
    <ellipse cx="50" cy={y} rx={rx} ry={rx * 0.16} fill="none" stroke="#d9b45a" strokeWidth="1.6" />
    {Array.from({ length: k }, (_, i) => { const a = (i / (k - 1)) * Math.PI, x = 50 - Math.cos(a) * rx, yy = y + Math.sin(a) * rx * 0.16;
      return (<g key={i}><rect x={N(x - 1.4)} y={N(yy - 7)} width="2.8" height="7" fill="#fff6e0" /><ellipse className="ah-flame" cx={N(x)} cy={N(yy - 9)} rx="1.6" ry="2.6" fill="#ffd36a" style={{ ["--dl" as string]: N(-rnd(i + y) * 1.2) + "s" } as CSSProperties} />
        <circle cx={N(x)} cy={N(yy - 9)} r="6" fill="#ffd890" opacity=".25" />
        <path className="ah-drop" d={`M${N(x)} ${N(yy + 2)} l2 4 -2 4 -2 -4z`} fill="#eaf4ff" style={{ ["--dl" as string]: N(-rnd(i * 3 + y) * 1.6) + "s" } as CSSProperties} /></g>); })}</g>);
  return (
    <svg width={N(w)} height={N(h)} viewBox="0 0 100 52" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <ellipse cx="50" cy="30" rx="50" ry="22" fill="#ffd890" opacity=".12" />
      <line x1="50" y1="-40" x2="50" y2="12" stroke="#b8902e" strokeWidth="1.6" />
      {arm(24, 22, 5, "t")}{arm(38, 40, 7, "b")}
      <path d="M44 12 h12 l-2 30 q-4 6 -8 0z" fill="#d9b45a" /><circle cx="50" cy="44" r="3" fill="#eaf4ff" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} className="ah-drop" d={`M${N(18 + i * 8)} 41 q1 3 0 6 q-1 -3 0 -6z`} fill="#dff0ff" style={{ ["--dl" as string]: N(-rnd(i + 70) * 1.6) + "s" } as CSSProperties} />)}
    </svg>);
}

/* ---------- the paintings: old masters, each its own palette ---------- */
function Art({ k, id }: { k: number; id: string }) {
  const kind = k % 3;
  if (kind === 0) return (/* a still life: sunflowers in a blue jug on a table */
    <g>
      <defs><radialGradient id={id + "a"} cx=".45" cy=".4" r=".8"><stop offset="0" stopColor="#d8b45a" /><stop offset="1" stopColor="#6e5a22" /></radialGradient></defs>
      <rect width="130" height="100" fill={`url(#${id}a)`} />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${N(rnd(i) * 130)} ${N(rnd(i + 9) * 70)} q4 -2 9 0`} stroke="#f0d68a" strokeWidth="1.4" opacity=".35" fill="none" />)}
      <rect y="72" width="130" height="28" fill="#7a4a1e" /><rect y="72" width="130" height="3" fill="#a8703a" />
      <path d="M52 50 q-8 10 -6 22 h36 q2 -12 -6 -22z" fill="#3a5ea8" /><path d="M54 52 q-5 9 -4 19" stroke="#9cc0f0" strokeWidth="2" fill="none" opacity=".7" />
      <rect x="55" y="45" width="18" height="7" rx="2" fill="#2f4c8a" />
      {[[40, 30, 0], [55, 22, 1], [70, 28, 2], [84, 36, 3], [48, 42, 4], [64, 38, 5], [32, 44, 6]].map(([x, y, s]) => (<g key={s}>
        <path d={`M64 48 Q${N((64 + x) / 2)} ${N(y + 14)} ${x} ${y}`} stroke="#4a6a20" strokeWidth="1.6" fill="none" />
        {Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2 + s; return <ellipse key={j} cx={N(x + Math.cos(a) * 6)} cy={N(y + Math.sin(a) * 6)} rx="4.2" ry="1.8" transform={`rotate(${N((a * 180) / Math.PI)} ${N(x + Math.cos(a) * 6)} ${N(y + Math.sin(a) * 6)})`} fill={j % 2 ? "#f2b81a" : "#ffd23a"} />; })}
        <circle cx={x} cy={y} r="4.4" fill="#5a3410" /><circle cx={x - 1} cy={y - 1} r="1.6" fill="#8a5a22" /></g>))}
      <path d="M44 60 q-8 2 -12 8 q8 0 12 -8z M84 58 q8 2 12 8 q-8 0 -12 -8z" fill="#5a7a26" />
    </g>);
  if (kind === 1) return (/* a seascape at sunset: a tall ship, a lighthouse on the rocks */
    <g>
      <defs><linearGradient id={id + "s"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a2a5a" /><stop offset=".45" stopColor="#d2604a" /><stop offset=".62" stopColor="#f6b45a" /></linearGradient>
        <linearGradient id={id + "w"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2a6a72" /><stop offset="1" stopColor="#0e2a34" /></linearGradient></defs>
      <rect width="130" height="62" fill={`url(#${id}s)`} /><circle cx="78" cy="58" r="11" fill="#ffe08a" opacity=".95" />
      <path d="M0 22 q20 -6 40 0 t44 -2 q20 -4 46 2" stroke="#f6c68a" strokeWidth="2" fill="none" opacity=".4" />
      <rect y="60" width="130" height="40" fill={`url(#${id}w)`} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${N(rnd(i + 30) * 120)} ${N(64 + rnd(i + 40) * 34)} q4 -2.5 8 0`} stroke="#bfe8ea" strokeWidth="1.1" fill="none" opacity=".55" />)}
      <path d="M70 62 h22" stroke="#ffe08a" strokeWidth="2" opacity=".6" />
      <path d="M28 66 h34 l-5 7 h-24z" fill="#2a1a10" /><line x1="38" y1="66" x2="38" y2="30" stroke="#2a1a10" strokeWidth="1.4" /><line x1="50" y1="66" x2="50" y2="26" stroke="#2a1a10" strokeWidth="1.4" />
      <path d="M38 32 q8 6 0 14z M38 47 q9 7 0 17z M50 28 q9 6 0 15z M50 45 q10 8 0 19z" fill="#f4e8cc" /><path d="M28 66 l-6 -6 h8z" fill="#f4e8cc" />
      <path d="M104 100 v-26 l8 -6 l10 8 v24z" fill="#3a2a22" /><rect x="110" y="44" width="7" height="26" fill="#f2ece0" /><rect x="110" y="50" width="7" height="4" fill="#c03a2a" /><rect x="110" y="60" width="7" height="4" fill="#c03a2a" />
      <path d="M108 44 h11 l-5.5 -6z" fill="#3a2a22" /><circle cx="113.5" cy="41" r="2" fill="#fff4b0" />
      <path d="M14 18 q3 -3 6 0 q3 -3 6 0 M88 14 q2 -2 4 0 q2 -2 4 0" stroke="#2a1a2a" strokeWidth="1" fill="none" />
    </g>);
  return (/* an alpine lake: snowy peaks, pines, a chalet by the water */
    <g>
      <defs><linearGradient id={id + "k"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4a86c8" /><stop offset="1" stopColor="#bfe0f4" /></linearGradient>
        <linearGradient id={id + "l"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a7aa8" /><stop offset="1" stopColor="#1a4a6a" /></linearGradient></defs>
      <rect width="130" height="70" fill={`url(#${id}k)`} />
      <ellipse cx="30" cy="16" rx="16" ry="5" fill="#fff" opacity=".8" /><ellipse cx="94" cy="12" rx="20" ry="5" fill="#fff" opacity=".7" />
      <path d="M0 58 L28 22 L44 40 L66 12 L92 44 L106 30 L130 54 V70 H0z" fill="#6a7a9a" />
      <path d="M22 30 L28 22 L34 30 L30 28 L27 31z M60 20 L66 12 L73 21 L68 19 L64 22z M101 36 L106 30 L111 36 L107 35z" fill="#fff" />
      <path d="M0 64 Q30 48 60 60 T130 56 V72 H0z" fill="#3a7a3a" /><path d="M0 70 Q40 60 80 68 T130 66 V74 H0z" fill="#2e6a30" />
      <rect y="70" width="130" height="30" fill={`url(#${id}l)`} />
      <path d="M0 74 Q40 70 80 76 T130 72" stroke="#cfe8f8" strokeWidth="1" opacity=".5" fill="none" />
      <path d="M66 44 L64 70 L68 70z" fill="#6a7a9a" opacity=".35" transform="translate(0 0) scale(1 -1) translate(0 -144)" />
      {[[10, 60], [16, 64], [112, 58], [120, 62], [104, 64]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 14} l5 14 h-10z M${x} ${y - 9} l6 12 h-12z`} fill="#1e4a24" />)}
      <rect x="40" y="58" width="16" height="11" fill="#e8d8b8" /><path d="M37 59 L48 50 L59 59z" fill="#b83a2a" /><rect x="46" y="62" width="4" height="7" fill="#5a3418" /><rect x="41" y="61" width="3" height="3" fill="#7ab8e0" />
      <rect x="40" y="70" width="16" height="6" fill="#e8d8b8" opacity=".25" />
    </g>);
}
/* a lot: its painting in a heavy carved gilt frame, a cream liner; the red SOLD dot goes on its corner */
function Lot({ w, k, id, plate }: { w: number; k: number; id: string; plate?: string }) {
  const h = w / 1.3;
  return (
    <svg width={N(w)} height={N(h)} viewBox="-14 -14 158 128" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs><linearGradient id={id + "g"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#ffe9a0" /><stop offset=".35" stopColor="#d9a93a" /><stop offset=".7" stopColor="#9a6a16" /><stop offset="1" stopColor="#e8c060" /></linearGradient>
        <clipPath id={id + "c"}><rect width="130" height="100" /></clipPath></defs>
      <rect x="-12" y="-10" width="158" height="128" fill="#000" opacity=".4" transform="translate(4 5)" />
      <rect x="-14" y="-14" width="158" height="128" rx="3" fill={`url(#${id}g)`} />
      <rect x="-9" y="-9" width="148" height="118" fill="none" stroke="#7a5210" strokeWidth="1.4" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={N(-1 + (i % 8) * 18.8)} cy={i < 8 ? -11 : 111} r="1.6" fill="#fff2c0" opacity=".7" />)}
      {[[-14, -14], [144, -14], [-14, 114], [144, 114]].map(([x, y], i) => <circle key={"c" + i} cx={x} cy={y} r="6" fill="#e8c060" stroke="#7a5210" strokeWidth="1.2" />)}
      <rect x="-4" y="-4" width="138" height="108" fill="#efe2c0" />
      <g clipPath={`url(#${id}c)`}><Art k={k} id={id} />
        {/* the oil's sheen: varnish catching the light */}
        <rect width="130" height="100" fill="#fff" opacity=".06" /><path d="M-10 0 L40 0 L-10 60z" fill="#fff" opacity=".07" /></g>
      <rect width="130" height="100" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1" />
      {plate && <g><rect x="45" y="118" width="40" height="12" rx="2" fill="#d9b45a" stroke="#7a5210" strokeWidth="1" /><text x="65" y="127.4" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="8.5" letterSpacing=".8" fill="#2a1a06">{plate}</text></g>}
    </svg>);
}

/* the easel: tall, dark wood, its ledge */
const Easel = ({ w, h }: { w: number; h: number }) => (
  <svg width={N(w)} height={N(h)} viewBox={`0 0 100 ${N((100 * h) / w)}`} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} aria-hidden>
    {(() => { const H = (100 * h) / w; return (<g>
      <path d={`M50 0 L18 ${N(H)} L26 ${N(H)} L52 4z`} fill="#4a2a12" /><path d={`M50 0 L82 ${N(H)} L74 ${N(H)} L48 4z`} fill="#3a200c" />
      <path d={`M48 2 L52 2 L60 ${N(H * 0.98)} L56 ${N(H * 0.98)}z`} fill="#2a1608" />
      <rect x="22" y={N(H * 0.62)} width="56" height="3" fill="#5a3418" /></g>); })()}
  </svg>);

/* the bidding paddle: a cream disc in a gold ring on its wooden handle, the team's count of lots on it */
const Paddle = ({ w, n, t }: { w: number; n: number; t: number }) => (
  <svg width={N(w)} height={N(w * 1.7)} viewBox="0 0 60 102" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <rect x="25.5" y="52" width="9" height="48" rx="4" fill="#8a5a2a" stroke="#3a200c" strokeWidth="1.5" /><rect x="27.5" y="56" width="2" height="40" fill="#c08a4a" opacity=".7" />
    <circle cx="30" cy="30" r="28" fill="#2a1a08" opacity=".35" transform="translate(2 3)" />
    <circle cx="30" cy="30" r="28" fill="#d9b45a" stroke="#7a5210" strokeWidth="1.5" /><circle cx="30" cy="30" r="23" fill="#fbf4e2" />
    <circle cx="30" cy="30" r="20" fill="none" stroke="#d9b45a" strokeWidth=".8" />
    <text x="30" y="41" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="31" fill="#1a1408" data-ah-num={t}>{n}</text>
  </svg>);

/* a gilt chair, its back and seat in deep velvet (behind the mascot) */
const Chair = ({ w }: { w: number }) => (
  <svg width={N(w)} height={N(w * 1.36)} viewBox="0 0 100 136" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <path d="M18 92 Q10 40 50 6 Q90 40 82 92z" fill="#d9b45a" stroke="#7a5210" strokeWidth="2" /><path d="M25 88 Q20 44 50 16 Q80 44 75 88z" fill="#4a0a14" />
    {[[40, 40], [60, 40], [50, 56], [38, 70], [62, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#d9b45a" opacity=".8" />)}
    <circle cx="50" cy="6" r="5" fill="#e8c060" stroke="#7a5210" strokeWidth="1.4" />
    <path d="M14 96 Q12 104 20 112 Q14 124 16 134 M86 96 Q88 104 80 112 Q86 124 84 134" stroke="#c99a3e" strokeWidth="5" fill="none" strokeLinecap="round" />
    <rect x="8" y="88" width="84" height="12" rx="6" fill="#d9b45a" stroke="#7a5210" strokeWidth="1.5" />
  </svg>);

/* the auctioneer's mahogany rostrum: its carved front, a brass gavel plate, the lamp */
const Rostrum = ({ w, h, id }: { w: number; h: number; id: string }) => (
  <svg width={N(w)} height={N(h)} viewBox="0 0 150 176" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <defs><linearGradient id={id + "m"} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#3a160a" /><stop offset=".45" stopColor="#7a3214" /><stop offset="1" stopColor="#2a0e06" /></linearGradient></defs>
    <path d="M136 16 Q144 -8 124 -22" stroke="#b8902e" strokeWidth="3" fill="none" /><path d="M114 -28 h20 l-3 10 h-14z" fill="#b8902e" /><ellipse cx="124" cy="-18" rx="11" ry="2.6" fill="#fff2c0" />
    <path d="M110 -16 L92 16 H150 L138 -16z" fill="#ffe6a0" opacity=".14" />
    <rect x="0" y="14" width="150" height="14" rx="3" fill="#5a2410" stroke="#1a0804" strokeWidth="1.5" /><rect x="0" y="14" width="150" height="3" fill="#a85a2a" opacity=".6" />
    <path d="M10 28 H140 L134 176 H16z" fill={`url(#${id}m)`} stroke="#1a0804" strokeWidth="1.5" />
    <rect x="26" y="44" width="98" height="92" rx="4" fill="none" stroke="#d9b45a" strokeWidth="2" opacity=".75" /><rect x="33" y="51" width="84" height="78" rx="3" fill="none" stroke="#d9b45a" strokeWidth="1" opacity=".45" />
    <circle cx="75" cy="90" r="20" fill="#d9b45a" stroke="#7a5210" strokeWidth="1.5" /><circle cx="75" cy="90" r="15" fill="#5a2410" />
    <path d="M65 96 l14 -14 M72 78 l8 -4 4 8 -4 4z" stroke="#d9b45a" strokeWidth="3" strokeLinecap="round" fill="#d9b45a" />
    <path d="M58 106 q17 10 34 0 M58 74 q17 -10 34 0" stroke="#d9b45a" strokeWidth="1.5" fill="none" />
    <rect x="12" y="166" width="126" height="10" fill="#2a0e06" />
  </svg>);
/* the auctioneer's arm from behind the rostrum: a black tailcoat sleeve, the starched cuff and its gold link, his hand round
   the gavel's handle; at rest, the gavel's head on the sound block (it turns about the shoulder, at the bottom right) */
const Arm = ({ w }: { w: number }) => (
  <svg width={N(w)} height={N(w * 100 / 120)} viewBox="0 0 120 100" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <path d="M128 104 L118 82 Q92 62 60 50 L52 66 Q84 80 112 106z" fill="#101018" stroke="#000" strokeWidth="1" />
    <path d="M114 88 Q90 70 60 56" stroke="#3a3a4c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M60 50 L52 66 L44 62 L52 46z" fill="#f6f4ee" stroke="#c8c4b8" strokeWidth="1" /><circle cx="51" cy="57" r="2.2" fill="#e0b84a" stroke="#8a6a1a" strokeWidth=".6" />
    {/* the gavel: a turned walnut head with brass bands, its handle through the fist */}
    <path d="M40 52 L6 40" stroke="#5a2c10" strokeWidth="5" strokeLinecap="round" /><path d="M40 51 L8 39.6" stroke="#9a5a2a" strokeWidth="1.4" strokeLinecap="round" />
    <g transform="rotate(-70 6 40)"><rect x="-8" y="31" width="28" height="18" rx="5" fill="#6a3012" stroke="#2a1006" strokeWidth="1.4" />
      <rect x="-8" y="34" width="28" height="3" fill="#d9b45a" /><rect x="-8" y="43" width="28" height="3" fill="#d9b45a" /><rect x="-6" y="33" width="5" height="14" rx="2" fill="#a85a2a" opacity=".5" /></g>
    <ellipse cx="42" cy="54" rx="9.5" ry="8.5" fill="#eab894" stroke="#b07a58" strokeWidth="1" /><path d="M35 50 q6 -3 13 1 M35 54 q6 -2 12 1" stroke="#b07a58" strokeWidth="1.2" fill="none" />
  </svg>);
/* the sound block the gavel comes down on */
const Block = ({ w }: { w: number }) => (
  <svg width={N(w)} height={N(w * 0.42)} viewBox="0 0 50 21" style={{ display: "block", overflow: "visible" }} aria-hidden>
    <ellipse cx="25" cy="17" rx="24" ry="4" fill="#000" opacity=".35" /><path d="M2 8 v8 q23 6 46 0 v-8z" fill="#5a2810" /><ellipse cx="25" cy="8" rx="23" ry="5" fill="#8a4a22" stroke="#3a1606" strokeWidth="1" />
    <ellipse cx="25" cy="8" rx="15" ry="3" fill="none" stroke="#b06a3a" strokeWidth=".8" /></svg>);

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
export function AuctionHouse({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: AuctionHouseData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ah" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams;
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const P = useMemo(() => ahPlan(d), [d]);
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const times = d.lots.flatMap((_, i) => [P.lotAt(i), P.paddleAt(i), P.gavelAt(i), P.carryAt(i), P.carryAt(i) + 0.4, P.hungAt(i)]).concat([P.win]);
  const now = useNow(times, still);
  const W1 = P.winner;
  const bought = (t: number) => d.lots.map((b, i) => (b === t ? i : -1)).filter((i) => i >= 0);   // its lots, in order
  const slotOf = (i: number) => bought(d.lots[i]).indexOf(i);
  const carried = d.lots.filter((_, i) => P.carryAt(i) <= now).length;
  const active = Math.min(carried, d.lots.length - 1);
  const paddleUp = (t: number) => (now >= P.win ? t === W1 : d.lots.some((b, i) => b === t && now >= P.paddleAt(i) && now < P.carryAt(i) + 0.4));
  const moodOf = (t: number): Mood => {
    if (now >= P.win) return t === W1 ? "yay" : "wrong";
    const i = d.lots.findIndex((_, j) => now >= P.paddleAt(j) && now < P.carryAt(j) + 0.4);
    if (i < 0) return now >= P.lotAt(0) - 0.2 ? "think" : "idle";
    return d.lots[i] === t ? "right" : "think";
  };

  /* the sounds: the paddles, the gavel's bangs, each lot carried off; the last bang, the room's applause, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("gavel"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    d.lots.forEach((_, i) => {
      at(P.lotAt(i), () => playSound("spotlight", 0, 0.45));
      at(P.paddleAt(i), () => playSound("bet", 0, 0.7));
      at(P.gavelAt(i), () => playSound("gavel", 0, i === d.lots.length - 1 ? 1 : 0.8));
      at(P.carryAt(i), () => playSound("curtain", 0, 0.45));
    });
    at(P.win, () => Snd.win());
    at(P.win + 0.1, () => playSound("applause", 0, 0.7));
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
  /* the gavel: raised, then down on the block, at each sale */
  const arm = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    const ts = d.lots.map((_, i) => window.setTimeout(() => { const a = arm.current, big = i === d.lots.length - 1;
      try { a?.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${big ? -34 : -26}deg)`, offset: 0.55 }, { transform: "rotate(9deg)", offset: 0.82 }, { transform: "rotate(0deg)" }],
        { duration: 420, easing: "cubic-bezier(.3,0,.4,1)" }); } catch { /* old browser */ } }, Math.max(0, P.gavelAt(i) - 0.34) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where the points fly from (the number on the winner's paddle) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ah-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - r.left) / kk, ya = (a.top + a.height / 2 - r.top) / kk, xb = (b.left + b.width / 2 - r.left) / kk, yb = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : 1.25) * u * (up ? 1 : g.f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.25) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = `The Auction: ${T[W1].name} take ${d.wins[W1]} of ${d.lots.length} lots, +${d.award[W1]}; ${T[1 - W1].name} ${d.wins[1 - W1]}`;
  const cls = "ah" + (up ? " up" : " wide") + (still ? " still" : "") + (now >= P.win ? " won" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="ah-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ah-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: N(P.flyAt(n)) + "s", ["--dur" as string]: N(P.ride) + "s", ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ah-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  const { m, mH, LW, LH, lotTop, ex, sw, sh, RW, RH, rx, f } = g;
  const u = up ? 1 : f, sdx = up ? 9 : 16 * f, sdy = up ? -7 : -12 * f;   // (how far back each waiting lot stands)
  const easelH = g.floor - lotTop + 6, chW = m * 0.98, padW = up ? 34 : 60 * f;
  const cw = up ? Math.min(170, W * 0.48) : 190 * f;   // the chandelier
  const rosTop = g.floor - RH + RH * 0.08, aw = RW * 1.1, bkX = rx - RW * 0.47 + aw * (6 / 120);   // the arm; where its gavel comes down (the block)
  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) } as CSSProperties} role="img" aria-label={label}>
      <Room W={W} H={H} top={top} g={g} id={id + "r"} />
      <div className="ah-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the chandelier over the easel; the easel and its spotlight */}
        <div className="ah-chand" style={{ left: px(ex - cw / 2), top: px(up ? -cw * 0.08 : -cw * 0.2) }}><Chandelier w={cw} /></div>
        <div className="ah-easel" style={{ left: px(ex - LW * 0.36), top: px(lotTop - 18 * u), width: px(LW * 0.72), height: px(easelH + 18 * u) }}><Easel w={LW * 0.72} h={easelH + 18 * u} /></div>
        {/* each team's wall: a picture light over each hook, lit as a painting is hung under it */}
        {[0, 1].map((t) => Array.from({ length: g.slots }, (_, k) => { const s = g.slot(t, k), lit = bought(t)[k] != null && now >= P.hungAt(bought(t)[k]);
          return (<div key={"pl" + t + k} className={"ah-light" + (lit ? " on" : "")} style={{ left: px(s.x - sw * 0.32), top: px(s.y - sh / 2 - 9 * u), width: px(sw * 0.64) }}>
            <i className="bar" /><i className="beam" style={{ height: px(sh * 1.15) }} /></div>); }))}
        {/* the rostrum, the auctioneer's arm and gavel behind it */}
        {/* (his arm, cut off at the rostrum's top: he stands behind it) */}
        <div className="ah-armw" style={{ left: px(rx - RW * 0.9), top: px(rosTop - RW * 1.3), width: px(RW * 1.7), height: px(RW * 1.3 + 3 * u) }}>
          <div ref={arm} className="ah-arm" style={{ left: px(RW * 0.43), top: px(RW * 1.3 - aw * 0.83 * 0.62), width: px(aw), transformOrigin: "100% 100%" }}><Arm w={aw} /></div></div>
        <div className="ah-ros" style={{ left: px(rx - RW / 2), top: px(g.floor - RH), width: px(RW) }}><Rostrum w={RW} h={RH} id={id + "o"} /></div>
        <div className="ah-block" style={{ left: px(bkX - RW * 0.15), top: px(g.floor - RH + RH * 0.08 - RW * 0.3 * 0.42 + 2 * u), width: px(RW * 0.3) }}><Block w={RW * 0.3} /></div>
        {d.lots.map((_, i) => <i key={"bang" + i} className="ah-bang" style={{ left: px(bkX - RW * 0.25), top: px(g.floor - RH + RH * 0.08 - RW * 0.3), ["--at" as string]: N(P.gavelAt(i)) + "s", width: px(RW * 0.5), height: px(RW * 0.5) } as CSSProperties} />)}
        {/* the teams: a gilt chair each, the mascot on it, its paddle; its name on its plate */}
        {[0, 1].map((t) => { const x = g.tx[t], side = t === 0 ? 1 : -1, headTop = g.seat - mH * 0.93, isUp = paddleUp(t);
          const pX = x + side * (m * 0.44 + padW * 0.12), pY = g.seat - m * 0.56;
          return (<div key={"t" + t} className="ah-team" style={{ ["--in" as string]: N(0.08 + t * 0.06) + "s" } as CSSProperties}>
            <div className="ah-chair" style={{ left: px(x - chW / 2), top: px(g.floor - chW * 1.36), width: px(chW) }}><Chair w={chW} /></div>
            <div className={"ah-m" + (t === W1 && now >= P.win ? " win" : "")} style={{ left: px(x - m / 2), top: px(headTop), width: px(m) }}>
              <Mascot kind={mascotOf(picks, t)} color={T[t].color} mood={moodOf(t)} size={0} delay={t * 0.37} /></div>
            <div className={"ah-pad" + (isUp ? " up" : "")} style={{ left: px(pX - padW / 2), top: px(pY), width: px(padW), ["--s" as string]: side, ["--lift" as string]: px(-(m * (up ? 0.42 : 0.5))) } as CSSProperties}>
              <Paddle w={padW} n={P.countAt(t, now)} t={t} /></div>
            <span className="ah-plate" style={{ left: px(x), top: px(g.floor + g.lab * 0.92 + 4), fontSize: px(g.lab), maxWidth: px(up ? Math.min(W / 2 - 8, 2 * Math.min(x, W - x) - 6) : W * 0.28), color: T[t].color }}>
              <FitLine min={0.5} style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></FitLine></span>
          </div>); })}
        {/* the lots: stacked on the easel, the first in front (in full view from the start); each, sold, carried up onto its buyer's wall */}
        {d.lots.map((b, i) => { const gone = now >= P.carryAt(i), depth = Math.max(0, i - carried), s = g.slot(b, slotOf(i)), sc = sw / LW;
          const x0 = ex - LW / 2, y0 = lotTop;
          const tf = gone ? `translate(${px(s.x - (x0 + LW / 2))}, ${px(s.y - (y0 + LH / 2))}) scale(${N(sc * 1000) / 1000})` : `translate(${px(depth * sdx)}, ${px(depth * sdy)})`;
          const lit = i === active && now >= P.lotAt(i) && !gone;
          return (<div key={"lot" + i} className={"ah-lot" + (gone ? " gone" : "") + (lit ? " lit" : "") + (depth > 0 ? " back" : "")}
            style={{ left: px(x0), top: px(y0), width: px(LW), height: px(LH), transform: tf, zIndex: gone ? 30 + i : 20 - depth } as CSSProperties}>
            <Lot w={LW} k={i} id={id + "l" + i} plate={`LOT ${i + 1}`} />
            <i className={"ah-sold" + (now >= P.gavelAt(i) ? " on" : "")} style={{ width: px(LW * 0.2), height: px(LW * 0.2), fontSize: px(LW * 0.045) }}>SOLD</i>
          </div>); })}
        {/* the end: the winner in the spotlight, its collection with it; gold glitter falling */}
        <div className="ah-spot" style={{ left: px(g.tx[W1] - (up ? W * 0.34 : W * 0.2)), width: px(up ? W * 0.68 : W * 0.4), height: px(g.floor + 10) }} />
        {now >= P.win && Array.from({ length: up ? 16 : 30 }, (_, i) => <i key={"gl" + i} className="ah-glit" style={{ left: px(g.tx[W1] + (rnd(i + 90) - 0.5) * (up ? W * 0.5 : W * 0.32)), top: px(-10),
          ["--fall" as string]: px(g.floor * (0.55 + rnd(i + 91) * 0.45)), ["--dl" as string]: N(rnd(i + 92) * 0.9) + "s", ["--dur" as string]: N(1.4 + rnd(i + 93)) + "s", ["--r" as string]: N(rnd(i + 94) * 540) + "deg" } as CSSProperties} />)}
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

export function AuctionHouseTv({ d, sound, hold, under: under0 }: { d: AuctionHouseData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? AH_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ah-on"); if (!under) stage.classList.add("ah-full"); return () => stage.classList.remove("ah-on", "ah-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), ahSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("auctionHouse", busy && !hold);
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
    <div className={"ah-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <AuctionHouse d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useAuctionHouseShow(id: string | null, on: boolean, d: AuctionHouseData | null): SceneShow {
  const secs = d ? ahSecs(d) + 0.3 : 0;
  return useSceneShow("auctionHouse", "qmb-ah:", id, on, secs);
}
export function useAuctionNextHold(key: string | null, d: AuctionHouseData | null) {
  return useRevealHold(d ? key : null, d ? ahSecs(d) : 0);
}
export function AuctionHousePhone({ d, hold, under: under0 }: { d: AuctionHouseData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? AH_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ah-full"); return () => document.documentElement.classList.remove("ah-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ah-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><AuctionHouse d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ah-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><AuctionHouse d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ah-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ah-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
