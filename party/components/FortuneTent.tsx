"use client";
/* DON'T SAY THE SAME AS ME, THE RESULT: THE FORTUNE TELLER'S TENT (4 Dec, the owner's pick: option 6, with the owner's
   last notes: "don't change the facial expression of the mascot at each card turn. Only at the end"; "make every design
   realistic"; "I don't think we need to add the name of or the answer inside the crystal ball. Just the answers of the
   teams"; "add a hummmmmm (yoga sound) sound at the beginning").
   Inside a fortune teller's tent at night: emerald canvas in folds gathered up above, gold piping down its seams, a
   scalloped valance with tassels, crimson velvet drapes tied back at the sides, brass lanterns swinging on their chains,
   a midnight banner with the sun, the moon and an eye, an old rug on the floor. In the middle, the crystal ball on its
   brass claw stand, mist turning inside it, on a round table in a plum velvet cloth with a fringe, two candles burning.
   Each team's mascot sits behind its tarot cards, dealt face down from the table. One question at a time the ball
   glows and every team's card for that question turns over, its answer on it: one that scored turns gold and the
   count on the team's coin goes up; one that didn't goes grey and is crossed out. The mascots keep a straight face all
   through. Then the ball flares and sends a beam of light down on the winner, the faces change (only now), each
   team's place goes under its coin, and each team's points fly up into its total in the game's own header.
   Nothing in front of a mascot is in its team's colour (its name plaque is under it). It never draws scores of its
   own: it sits under the game's real header (the TV's, 2 teams or 3 to 8; with no TV, the phone's own). The TV keeps
   the bottom strip clear for the game's walk-on celebration. With a TV: on the TV while the result is up. With no TV:
   on every phone, then the phone's result. Every setup, 2 to 8 teams (a phone upright with 3 or more: two rows, the
   cards with no words when they're too small; with 5 or more, each team's letter for its name, as the phone's header
   shows them); held sideways, the TV's picture. Never skipped. Motion off: the last picture, still. Only transform and
   opacity move. 8 s at most (lib/fortuneTent.ts). */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/fortune-tent.css";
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
import { ftPlan, ftSecs, type FortuneData } from "@/lib/fortuneTent";
export { fortuneOfMany, fortuneOfTwo, type FortuneData } from "@/lib/fortuneTent";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const FT_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";
const WALK_ROOM = 96;   // (the TV's bottom strip, kept clear for the game's walk-on celebration)
const GOLD = "#d9b35a";

type Z = { ms: number; cw: number; ch: number; cc: number; word: number; gap: number; tally: number; name: number; r: number };
type U = { cx: number; ny: number; gTop: number; feet: number; mTop: number; cellW: number; tx: number; ty: number; tz: number; col: number };

function geo(W: number, H: number, d: FortuneData, up: boolean) {
  const k = d.teams.length, two = k === 2, side = two && !up, mini = up && !two;
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08), n = Math.max(1, ...d.words.map((L) => L.length));
  const z0: Z = up ? (two ? { ms: 100, cw: 80, ch: 40, cc: 2, word: 13, gap: 5, tally: 28, name: 13, r: 54 }
      : k <= 4 ? { ms: 56, cw: 52, ch: 18, cc: 2, word: 8, gap: 3, tally: 18, name: 10, r: 40 } : { ms: 44, cw: 28, ch: 13, cc: 2, word: 0, gap: 3, tally: 15, name: 9, r: 38 })
    : two ? { ms: 128, cw: 134, ch: 58, cc: 3, word: 22, gap: 10, tally: 42, name: 22, r: 100 }
    : k <= 4 ? { ms: 92, cw: 108, ch: 36, cc: 2, word: 15, gap: 7, tally: 30, name: 15, r: 82 }
    /* (5 to 8 teams: one column of cards as wide as the team's place, so the answers can be read across the room) */
    : { ms: 72, cw: Math.min(150, (W - 60) / k - 12), ch: 21, cc: 1, word: 13.5, gap: 4, tally: 24, name: 11.5, r: 82 };
  const Z: Z = up ? { ...z0 } : { ...z0, ms: z0.ms * f, cw: k > 4 ? z0.cw : z0.cw * f, ch: z0.ch * f, word: z0.word * f, gap: z0.gap * f, tally: z0.tally * f, name: z0.name * f, r: z0.r * f };
  /* more cards than six (a tie-break): the rows get thinner, the grid stays the size it has for six */
  const rows = Math.ceil(n / Z.cc), r6 = Math.ceil(6 / Z.cc), room = r6 * Z.ch + (r6 - 1) * Z.gap;
  const ch = Math.min(Z.ch, (room - (rows - 1) * Z.gap) / rows), word = Z.word * Math.min(1, ch / Z.ch);
  const gridW = Z.cc * Z.cw + (Z.cc - 1) * Z.gap, gridH = rows * ch + (rows - 1) * Z.gap;
  const r = Z.r, cx0 = W / 2, mH = (Z.ms * 128) / 112, floor = up ? H - 6 : H - WALK_ROOM;
  const ballY = side ? H * 0.37 : mini ? r + 12 : r + (up ? 20 : 26 * f), tableTop = ballY + r * 1.28;
  const rowsTop = side ? 0 : tableTop - (mini ? 6 : 18 * f), nRows = mini ? 2 : 1, rowH = (floor - rowsTop) / nRows;
  const perRow = Math.ceil(k / nRows), cK = up ? 8 : 30;
  const us: U[] = d.teams.map((_, t) => {
    const row = nRows === 2 && t >= perRow ? 1 : 0, inRow = nRows === 2 ? (row ? k - perRow : perRow) : k, col = row ? t - perRow : t;
    const cellW = side ? W * 0.36 : (W - 2 * cK) / inRow, cx = side ? (t ? W * 0.79 : W * 0.21) : cK + cellW * (col + 0.5);
    const bot = side ? floor : rowsTop + rowH * (row + 1), ny = bot - Z.name * (up ? 1.0 : 1.2);
    const gTop = ny - Z.name * 1.1 - gridH, feet = gTop - (up ? 3 : 6), mTop = feet - mH * 0.93;
    const tz = Z.tally * 1.25, tx = side ? cx + (t ? 1 : -1) * Z.ms * 0.78 : cx, ty = side ? mTop + mH * 0.28 : mTop + mH * 0.06 - tz * 0.5;
    return { cx, ny, gTop, feet, mTop, cellW, tx, ty, tz, col };
  });
  return { k, two, side, mini, f, n, Z, ch, word, gridW, gridH, r, cx0, mH, floor, ballY, tableTop, us, letters: up && k > 4 };
}
type G = ReturnType<typeof geo>;

/* ---------- the tent: one still picture (only the lanterns, the flames and the ball's mist move, each on its own) ---------- */
function Room({ W, BH, top, g, id, up }: { W: number; BH: number; top: number; g: G; id: string; up: boolean }) {
  const u = up ? 0.5 : g.f, r = g.r, cx = g.cx0, H = BH - top;
  /* the canvas: panels in folds, gathered to a point high above, gold piping down each seam */
  const ax = W / 2, ay = -BH * 0.42, ns = up ? 10 : 18, panels: ReactNode[] = [];
  for (let i = 0; i < ns; i++) { const x0 = -W * 0.45 + ((W * 1.9) / ns) * i, x1 = x0 + (W * 1.9) / ns;
    panels.push(<path key={"p" + i} d={`M${N(ax)} ${N(ay)} L${N(x0)} ${N(BH)} L${N(x1)} ${N(BH)}Z`} fill={`url(#${id}${i % 2 ? "sa" : "sb"})`} />,
      <path key={"s" + i} d={`M${N(ax)} ${N(ay)} L${N(x1)} ${N(BH)}`} stroke="#c9a24a" strokeWidth={up ? 0.9 : 1.6} opacity=".55" />,
      <path key={"h" + i} d={`M${N(ax)} ${N(ay)} L${N(x1 + (up ? 1.2 : 2.2))} ${N(BH)}`} stroke="#fff0b8" strokeWidth={up ? 0.4 : 0.7} opacity=".25" />); }
  /* the valance: scallops in wine and emerald, gold trim, a tassel at each point */
  const vy = top + (up ? 3 : 8 * u), vn = up ? 8 : 14, vh = up ? 12 : 26 * u, val: ReactNode[] = [];
  for (let i = 0; i < vn; i++) { const x0 = (W / vn) * i, x1 = (W / vn) * (i + 1), mx = (x0 + x1) / 2;
    val.push(<path key={"v" + i} d={`M${N(x0)} ${N(vy)} Q${N(mx)} ${N(vy + vh * 1.6)} ${N(x1)} ${N(vy)}Z`} fill={`url(#${id}${i % 2 ? "vg" : "vw"})`} />,
      <path key={"t" + i} d={`M${N(x0 + 2)} ${N(vy + 1)} Q${N(mx)} ${N(vy + vh * 1.45)} ${N(x1 - 2)} ${N(vy + 1)}`} stroke={GOLD} strokeWidth={up ? 0.8 : 1.6} fill="none" opacity=".8" />);
    if (i) val.push(<g key={"q" + i}><path d={`M${N(x0)} ${N(vy)} v${N(vh * 0.55)}`} stroke="#b8862a" strokeWidth={up ? 0.7 : 1.2} />
      <path d={`M${N(x0)} ${N(vy + vh * 0.5)} c${N(-vh * 0.16)} ${N(vh * 0.1)} ${N(-vh * 0.2)} ${N(vh * 0.55)} 0 ${N(vh * 0.62)} c${N(vh * 0.2)} ${N(-vh * 0.07)} ${N(vh * 0.16)} ${N(-vh * 0.52)} 0 ${N(-vh * 0.62)}Z`} fill={`url(#${id}br)`} /></g>); }
  /* the drapes, crimson velvet tied back at each side */
  const dw = up ? 18 : 56 * u, tieY = top + H * 0.52, drape = (sd: 1 | -1) => { const X = (x: number) => (sd > 0 ? x : W - x);
    return (<g key={"d" + sd}>
      <path d={`M${N(X(0))} ${N(vy)} H${N(X(dw * 1.25))} C${N(X(dw * 1.1))} ${N(tieY - H * 0.2)} ${N(X(dw * 0.55))} ${N(tieY - 6)} ${N(X(dw * 0.5))} ${N(tieY)} C${N(X(dw * 0.62))} ${N(tieY + H * 0.12)} ${N(X(dw * 1.15))} ${N(BH - H * 0.1)} ${N(X(dw * 1.3))} ${N(BH)} H${N(X(0))}Z`}
        fill={`url(#${id}${sd > 0 ? "dl" : "dr"})`} />
      {[0.3, 0.55, 0.8].map((q) => <path key={q} d={`M${N(X(dw * q * 1.2))} ${N(vy)} Q${N(X(dw * q * 0.75))} ${N(tieY - H * 0.1)} ${N(X(dw * q * 0.55))} ${N(tieY)} Q${N(X(dw * q * 0.8))} ${N(tieY + H * 0.2)} ${N(X(dw * q * 1.25))} ${N(BH)}`} stroke="#2a0410" strokeWidth={up ? 1.2 : 2.4} fill="none" opacity=".55" />)}
      <ellipse cx={N(X(dw * 0.55))} cy={N(tieY)} rx={N(dw * 0.45)} ry={N(up ? 2.2 : 5 * u)} fill={`url(#${id}br)`} stroke="#5a3a0a" strokeWidth=".6" />
      <path d={`M${N(X(dw * 0.95))} ${N(tieY)} q${N(sd * dw * 0.1)} ${N(dw * 0.4)} 0 ${N(dw * 0.8)}`} stroke="#c9a24a" strokeWidth={up ? 1 : 2} fill="none" />
      <path d={`M${N(X(dw * 0.95))} ${N(tieY + dw * 0.78)} l${N(-dw * 0.1)} ${N(dw * 0.3)} h${N(dw * 0.2)}Z`} fill={`url(#${id}br)`} />
    </g>); };
  /* the midnight banner behind the ball: the sun, the moon, the eye, the stars, a gold fringe on its point */
  const bY = top + g.ballY + r * 0.6, bw = r * (g.side ? 3.4 : 3.1), bh = Math.max(r, Math.min(bY - vy - vh * 0.9, r * 3.6)), bx = ax - bw / 2, by = bY - bh, my = by + bh * 0.3;
  const stars: ReactNode[] = [];
  for (let i = 0; i < (up ? 10 : 22); i++) { const sx = bx + 6 + rnd(i) * (bw - 12), sy = by + 6 + rnd(i + 30) * (bh - 24), sr = (up ? 0.9 : 1.6) * u * 2 * (0.5 + rnd(i + 3));
    stars.push(<path key={i} d={`M${N(sx)} ${N(sy - sr * 1.6)} L${N(sx + sr * 0.4)} ${N(sy - sr * 0.4)} L${N(sx + sr * 1.6)} ${N(sy)} L${N(sx + sr * 0.4)} ${N(sy + sr * 0.4)} L${N(sx)} ${N(sy + sr * 1.6)} L${N(sx - sr * 0.4)} ${N(sy + sr * 0.4)} L${N(sx - sr * 1.6)} ${N(sy)} L${N(sx - sr * 0.4)} ${N(sy - sr * 0.4)}Z`} fill="#e9c86a" opacity={N(0.5 + rnd(i + 9) * 0.5)} />); }
  const sunX = ax - bw * 0.27, moonX = ax + bw * 0.27, sr = r * 0.2;
  const fr: ReactNode[] = [], fn = up ? 9 : 18;
  for (let i = 0; i <= fn; i++) { const q = i / fn, x = bx + bw * q, y = by + bh + (q < 0.5 ? q : 1 - q) * 2 * r * 0.35;
    fr.push(<path key={i} d={`M${N(x)} ${N(y)} v${N(up ? 4 : 9 * u)}`} stroke="#c9a24a" strokeWidth={up ? 0.8 : 1.4} />); }
  /* the floor, the rug on it */
  const fy = top + g.tableTop + r * (g.side ? 1.3 : 0.85), ry = top + H * (g.side ? 0.9 : 0.94), rrx = W * 0.6, rry = Math.max(H * 0.17, BH - ry + 10) * 0.9;
  const rugPat: ReactNode[] = [];
  for (let i = 0; i < (up ? 12 : 24); i++) { const a = (i / (up ? 12 : 24)) * Math.PI * 2, x = ax + Math.cos(a) * rrx * 0.78, y = ry + Math.sin(a) * rry * 0.78, s = (up ? 4 : 9) * u;
    rugPat.push(<path key={i} d={`M${N(x)} ${N(y - s)} L${N(x + s * 1.4)} ${N(y)} L${N(x)} ${N(y + s)} L${N(x - s * 1.4)} ${N(y)}Z`} fill={i % 2 ? "#d9a54a" : "#1f6a5a"} opacity=".75" />); }
  /* the table: a round table in plum velvet down to the floor, gold braid, a fringe at the hem */
  const tw = r * (g.side ? 3.0 : 2.7), tx = cx - tw / 2, tt = top + g.tableTop, th = BH - tt + 4, rimY = tt + r * 0.02;
  const folds: ReactNode[] = [];
  for (let i = 0; i < 7; i++) { const q = 0.08 + i * 0.14, x = tx + tw * q;
    folds.push(<path key={"f" + i} d={`M${N(x)} ${N(rimY + r * 0.2)} Q${N(x - tw * 0.02)} ${N(tt + th * 0.5)} ${N(x + tw * 0.01 - (q - 0.5) * tw * 0.06)} ${N(BH)}`} stroke="#22040f" strokeWidth={N((up ? 2 : 4) * u * 2)} fill="none" opacity=".45" />,
      <path key={"l" + i} d={`M${N(x + tw * 0.05)} ${N(rimY + r * 0.24)} Q${N(x + tw * 0.04)} ${N(tt + th * 0.5)} ${N(x + tw * 0.06 - (q - 0.5) * tw * 0.06)} ${N(BH)}`} stroke="#c0487a" strokeWidth={N((up ? 1 : 2) * u * 2)} fill="none" opacity=".22" />); }
  const hem: ReactNode[] = [], hn = Math.round(tw / (up ? 4 : 7 * u)), hy = BH - (up ? 5 : 12 * u);
  for (let i = 0; i <= hn; i++) hem.push(<path key={i} d={`M${N(tx - tw * 0.03 + ((tw * 1.06) / hn) * i)} ${N(hy)} v${N(up ? 5 : 12 * u)}`} stroke="#e9c86a" strokeWidth={up ? 0.8 : 1.4} />);
  /* the candles: brass holders, the wax run down their sides, the flames */
  const candle = (sd: number) => { const ch = r * 0.6, cw = r * 0.15, x = cx + sd * r * 1.05, y = rimY + r * 0.06, wy = y - ch;
    return (<g key={"c" + sd}>
      <circle cx={N(x)} cy={N(wy - cw * 1.2)} r={N(cw * 4.2)} fill={`url(#${id}gl)`} />
      <ellipse cx={N(x)} cy={N(y + cw * 0.2)} rx={N(cw * 1.9)} ry={N(cw * 0.5)} fill={`url(#${id}br)`} stroke="#5a3a0a" strokeWidth=".6" />
      <path d={`M${N(x - cw * 0.8)} ${N(y)} L${N(x - cw * 0.65)} ${N(y - cw * 0.7)} H${N(x + cw * 0.65)} L${N(x + cw * 0.8)} ${N(y)}Z`} fill={`url(#${id}br)`} />
      <path d={`M${N(x - cw * 0.55)} ${N(y - cw * 0.6)} V${N(wy + cw * 0.2)} Q${N(x)} ${N(wy - cw * 0.25)} ${N(x + cw * 0.55)} ${N(wy + cw * 0.2)} V${N(y - cw * 0.6)}Z`} fill={`url(#${id}wx)`} />
      <path d={`M${N(x - cw * 0.55)} ${N(wy + cw * 0.2)} q${N(cw * 0.08)} ${N(cw * 1.6)} ${N(cw * 0.22)} ${N(cw * 1.4)} q${N(cw * 0.1)} ${N(-cw * 0.2)} ${N(cw * 0.1)} ${N(-cw * 1.2)} M${N(x + cw * 0.2)} ${N(wy + cw * 0.1)} q${N(cw * 0.06)} ${N(cw * 2.4)} ${N(cw * 0.2)} ${N(cw * 2.2)} q${N(cw * 0.12)} ${N(-cw * 0.3)} ${N(cw * 0.12)} ${N(-cw * 2.1)}`} fill="#fbf4e2" opacity=".9" />
      <path d={`M${N(x)} ${N(wy - cw * 0.05)} v${N(-cw * 0.5)}`} stroke="#2a1a0a" strokeWidth={N(Math.max(0.6, cw * 0.12))} />
      <path className={"ft-flame" + (sd > 0 ? " b" : "")} d={`M${N(x)} ${N(wy - cw * 2.7)} C${N(x + cw * 0.75)} ${N(wy - cw * 1.6)} ${N(x + cw * 0.55)} ${N(wy - cw * 0.35)} ${N(x)} ${N(wy - cw * 0.3)} C${N(x - cw * 0.55)} ${N(wy - cw * 0.35)} ${N(x - cw * 0.75)} ${N(wy - cw * 1.6)} ${N(x)} ${N(wy - cw * 2.7)}Z`} fill={`url(#${id}fl)`} />
      <ellipse cx={N(x)} cy={N(wy - cw * 0.8)} rx={N(cw * 0.22)} ry={N(cw * 0.42)} fill="#fffbe8" opacity=".95" />
    </g>); };
  /* the incense: a thin wisp of smoke from a burner on the table */
  const ix = cx - r * (g.side ? 1.3 : 1.18), iy = rimY + r * 0.12;
  return (
    <svg className="ft-room" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sa"} x1="0" x2="1"><stop offset="0" stopColor="#06231e" /><stop offset=".35" stopColor="#1b5f50" /><stop offset=".55" stopColor="#226e5d" /><stop offset="1" stopColor="#06231e" /></linearGradient>
        <linearGradient id={id + "sb"} x1="0" x2="1"><stop offset="0" stopColor="#041a16" /><stop offset=".4" stopColor="#12463b" /><stop offset=".6" stopColor="#164f43" /><stop offset="1" stopColor="#041a16" /></linearGradient>
        <linearGradient id={id + "vw"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a0712" /><stop offset=".7" stopColor="#7a1628" /><stop offset="1" stopColor="#4a0a18" /></linearGradient>
        <linearGradient id={id + "vg"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#05201b" /><stop offset=".7" stopColor="#1a5a4c" /><stop offset="1" stopColor="#0c3028" /></linearGradient>
        <linearGradient id={id + "br"} x1="0" x2="1"><stop offset="0" stopColor="#6a4a14" /><stop offset=".45" stopColor="#f3d488" /><stop offset=".6" stopColor="#c9a24a" /><stop offset="1" stopColor="#5a3c0e" /></linearGradient>
        <linearGradient id={id + "dl"} x1="0" x2="1"><stop offset="0" stopColor="#2a030c" /><stop offset=".35" stopColor="#7a1226" /><stop offset=".6" stopColor="#9a2236" /><stop offset="1" stopColor="#3a0612" /></linearGradient>
        <linearGradient id={id + "dr"} x1="1" x2="0"><stop offset="0" stopColor="#2a030c" /><stop offset=".35" stopColor="#7a1226" /><stop offset=".6" stopColor="#9a2236" /><stop offset="1" stopColor="#3a0612" /></linearGradient>
        <linearGradient id={id + "bn"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a2458" /><stop offset="1" stopColor="#0a0f2e" /></linearGradient>
        <radialGradient id={id + "rg"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#8a1e2c" /><stop offset=".55" stopColor="#6a1424" /><stop offset=".85" stopColor="#4a0c1a" /><stop offset="1" stopColor="#2a0610" /></radialGradient>
        <linearGradient id={id + "fo"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#140b06" stopOpacity=".4" /><stop offset=".2" stopColor="#1e1209" /><stop offset="1" stopColor="#0e0804" /></linearGradient>
        <linearGradient id={id + "cl"} x1="0" x2="1"><stop offset="0" stopColor="#2a0619" /><stop offset=".3" stopColor="#5e1236" /><stop offset=".55" stopColor="#7e1e4a" /><stop offset="1" stopColor="#240414" /></linearGradient>
        <radialGradient id={id + "ct"} cx=".45" cy=".4" r=".6"><stop offset="0" stopColor="#a33a6a" /><stop offset=".7" stopColor="#6e1a42" /><stop offset="1" stopColor="#4a0c2c" /></radialGradient>
        <linearGradient id={id + "wx"} x1="0" x2="1"><stop offset="0" stopColor="#cfc2a2" /><stop offset=".4" stopColor="#fbf3de" /><stop offset="1" stopColor="#b8aa88" /></linearGradient>
        <radialGradient id={id + "fl"} cx=".5" cy=".75" r=".7"><stop offset="0" stopColor="#fffbe0" /><stop offset=".35" stopColor="#ffd86a" /><stop offset=".75" stopColor="#ff9a2a" /><stop offset="1" stopColor="#d8501a" stopOpacity=".8" /></radialGradient>
        <radialGradient id={id + "gl"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".5" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + "wm"} cx=".5" cy=".55" r=".55"><stop offset="0" stopColor="#ffb85a" stopOpacity=".22" /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + "vi"} cx=".5" cy=".45" r=".75"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".72" /></radialGradient>
        <radialGradient id={id + "ap"} cx=".5" cy="0" r=".6"><stop offset="0" stopColor="#000" stopOpacity=".75" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={N(W)} height={N(BH)} fill="#061612" />
      {panels}
      <rect width={N(W)} height={N(BH * 0.6)} fill={`url(#${id}ap)`} />
      {/* the floor and the rug on it */}
      <rect x="0" y={N(fy)} width={N(W)} height={N(BH - fy)} fill={`url(#${id}fo)`} />
      <ellipse cx={N(ax)} cy={N(ry)} rx={N(rrx)} ry={N(rry)} fill={`url(#${id}rg)`} />
      <ellipse cx={N(ax)} cy={N(ry)} rx={N(rrx * 0.94)} ry={N(rry * 0.92)} fill="none" stroke="#e0a84a" strokeWidth={up ? 1.4 : 3 * u} strokeDasharray={up ? "3 3" : `${N(9 * u)} ${N(6 * u)}`} opacity=".8" />
      <ellipse cx={N(ax)} cy={N(ry)} rx={N(rrx * 0.86)} ry={N(rry * 0.84)} fill="none" stroke="#1f5a4e" strokeWidth={up ? 2 : 5 * u} opacity=".9" />
      {rugPat}
      <ellipse cx={N(ax)} cy={N(ry)} rx={N(rrx * 0.62)} ry={N(rry * 0.6)} fill="none" stroke="#e0a84a" strokeWidth={up ? 0.8 : 1.6 * u} opacity=".6" />
      {/* the drapes, the banner */}
      {drape(1)}{drape(-1)}
      <path d={`M${N(bx)} ${N(by)} H${N(bx + bw)} V${N(by + bh)} L${N(ax)} ${N(by + bh + r * 0.35)} L${N(bx)} ${N(by + bh)}Z`} fill={`url(#${id}bn)`} stroke="#c9a24a" strokeWidth={up ? 1.2 : 2.6 * u} />
      <path d={`M${N(bx + bw * 0.04)} ${N(by + bh * 0.04)} H${N(bx + bw * 0.96)} V${N(by + bh * 0.97)} L${N(ax)} ${N(by + bh + r * 0.27)} L${N(bx + bw * 0.04)} ${N(by + bh * 0.97)}Z`} fill="none" stroke="#c9a24a" strokeWidth={up ? 0.5 : 1} opacity=".6" />
      {fr}{stars}
      <rect x={N(bx - bw * 0.04)} y={N(by - (up ? 3 : 6 * u))} width={N(bw * 1.08)} height={N(up ? 3 : 6 * u)} rx={N(up ? 1.5 : 3 * u)} fill={`url(#${id}br)`} />
      <g opacity=".95">
        <circle cx={N(sunX)} cy={N(my)} r={N(sr)} fill="#e9c86a" />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, l = i % 2 ? 1.5 : 1.85;
          return <path key={i} d={`M${N(sunX + Math.cos(a) * sr * 1.2)} ${N(my + Math.sin(a) * sr * 1.2)} L${N(sunX + Math.cos(a) * sr * l)} ${N(my + Math.sin(a) * sr * l)}`} stroke="#e9c86a" strokeWidth={up ? 1 : 2 * u} strokeLinecap="round" />; })}
        <circle cx={N(moonX)} cy={N(my)} r={N(sr)} fill="#e9c86a" /><circle cx={N(moonX + sr * 0.42)} cy={N(my - sr * 0.2)} r={N(sr * 0.86)} fill="#172153" />
        <path d={`M${N(ax - r * 0.42)} ${N(my)} Q${N(ax)} ${N(my - r * 0.32)} ${N(ax + r * 0.42)} ${N(my)} Q${N(ax)} ${N(my + r * 0.32)} ${N(ax - r * 0.42)} ${N(my)}Z`} fill="#0e1538" stroke="#e9c86a" strokeWidth={up ? 1.1 : 2.4 * u} />
        <circle cx={N(ax)} cy={N(my)} r={N(r * 0.12)} fill="#3ab8a6" /><circle cx={N(ax)} cy={N(my)} r={N(r * 0.055)} fill="#06101e" /><circle cx={N(ax + r * 0.04)} cy={N(my - r * 0.04)} r={N(r * 0.025)} fill="#fff" />
        {[-0.3, 0, 0.3].map((q) => <path key={q} d={`M${N(ax + q * r)} ${N(my - r * 0.26)} l${N(q * r * 0.25)} ${N(-r * 0.12)}`} stroke="#e9c86a" strokeWidth={up ? 0.8 : 1.6 * u} strokeLinecap="round" />)}
      </g>
      {/* the warm light of the candles on everything near the table */}
      <ellipse cx={N(cx)} cy={N(tt)} rx={N(W * 0.42)} ry={N(H * 0.5)} fill={`url(#${id}wm)`} />
      {/* the table */}
      <path d={`M${N(tx)} ${N(rimY)} L${N(tx - tw * 0.04)} ${N(BH)} H${N(tx + tw * 1.04)} L${N(tx + tw)} ${N(rimY)}Z`} fill={`url(#${id}cl)`} />
      {folds}
      <ellipse cx={N(cx)} cy={N(rimY)} rx={N(tw / 2)} ry={N(r * 0.22)} fill={`url(#${id}ct)`} />
      <path d={`M${N(tx)} ${N(rimY)} A${N(tw / 2)} ${N(r * 0.22)} 0 0 0 ${N(tx + tw)} ${N(rimY)}`} stroke="#e9c86a" strokeWidth={up ? 1.4 : 3 * u} fill="none" />
      <path d={`M${N(tx + 1)} ${N(rimY + (up ? 3 : 7 * u))} A${N(tw / 2)} ${N(r * 0.22)} 0 0 0 ${N(tx + tw - 1)} ${N(rimY + (up ? 3 : 7 * u))}`} stroke="#b8862a" strokeWidth={up ? 0.7 : 1.4 * u} fill="none" strokeDasharray={up ? "2 2" : "4 3"} />
      <path d={`M${N(tx - tw * 0.03)} ${N(hy)} H${N(tx + tw * 1.03)}`} stroke="#e9c86a" strokeWidth={up ? 1.2 : 2.4 * u} />
      {hem}
      {/* the incense burner, its smoke */}
      <ellipse cx={N(ix)} cy={N(iy)} rx={N(r * 0.13)} ry={N(r * 0.05)} fill={`url(#${id}br)`} />
      <path d={`M${N(ix - r * 0.09)} ${N(iy)} Q${N(ix)} ${N(iy - r * 0.16)} ${N(ix + r * 0.09)} ${N(iy)}`} fill={`url(#${id}br)`} />
      <path className="ft-smoke" style={{ ["--dl" as string]: "0s" } as CSSProperties} d={`M${N(ix)} ${N(iy - r * 0.1)} c${N(r * 0.12)} ${N(-r * 0.25)} ${N(-r * 0.14)} ${N(-r * 0.45)} ${N(r * 0.02)} ${N(-r * 0.7)} s${N(-r * 0.1)} ${N(-r * 0.4)} ${N(r * 0.06)} ${N(-r * 0.62)}`} stroke="#d8d2e6" strokeWidth={N(Math.max(1, r * 0.035))} fill="none" strokeLinecap="round" />
      <path className="ft-smoke" style={{ ["--dl" as string]: "-2.3s" } as CSSProperties} d={`M${N(ix)} ${N(iy - r * 0.1)} c${N(-r * 0.1)} ${N(-r * 0.2)} ${N(r * 0.14)} ${N(-r * 0.4)} ${N(-r * 0.02)} ${N(-r * 0.66)} s${N(r * 0.12)} ${N(-r * 0.36)} ${N(-r * 0.04)} ${N(-r * 0.58)}`} stroke="#d8d2e6" strokeWidth={N(Math.max(1, r * 0.03))} fill="none" strokeLinecap="round" />
      {candle(-1)}{candle(1)}
      {/* the valance over it all, the vignette */}
      <rect x="0" y="0" width={N(W)} height={N(vy)} fill="#06231e" />
      {val}
      <path d={`M0 ${N(vy)} H${N(W)}`} stroke={`url(#${id}br)`} strokeWidth={up ? 2 : 4 * u} />
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}vi)`} />
    </svg>);
}

/* a brass lantern, pierced, its glass glowing, on a chain from the valance */
const Lantern = ({ z, chain, id }: { z: number; chain: number; id: string }) => {
  const c = chain, w = z * 2;
  return (
    <svg width={N(w)} height={N(c + z * 2.1)} viewBox={`0 0 ${N(w)} ${N(c + z * 2.1)}`} style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs><linearGradient id={id + "g"} x1="0" x2="1"><stop offset="0" stopColor="#ff9a3a" /><stop offset=".5" stopColor="#ffe6a0" /><stop offset="1" stopColor="#ff8a2a" /></linearGradient>
        <linearGradient id={id + "b"} x1="0" x2="1"><stop offset="0" stopColor="#5a3c0e" /><stop offset=".45" stopColor="#f3d488" /><stop offset="1" stopColor="#5a3c0e" /></linearGradient>
        <radialGradient id={id + "h"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".5" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <circle cx={N(z)} cy={N(c + z * 1.1)} r={N(z * 2.8)} fill={`url(#${id}h)`} />
      <path d={`M${N(z)} 0 V${N(c)}`} stroke="#8a6a2a" strokeWidth={N(Math.max(1, z * 0.07))} strokeDasharray={`${N(z * 0.14)} ${N(z * 0.08)}`} />
      {/* the dome, the ring */}
      <circle cx={N(z)} cy={N(c + z * 0.04)} r={N(z * 0.09)} fill="none" stroke="#b8862a" strokeWidth={N(z * 0.05)} />
      <path d={`M${N(z * 0.48)} ${N(c + z * 0.5)} Q${N(z * 0.5)} ${N(c + z * 0.12)} ${N(z)} ${N(c + z * 0.1)} Q${N(z * 1.5)} ${N(c + z * 0.12)} ${N(z * 1.52)} ${N(c + z * 0.5)}Z`} fill={`url(#${id}b)`} />
      {/* the glass, glowing, in its brass frame, pierced with little stars */}
      <path d={`M${N(z * 0.45)} ${N(c + z * 0.5)} H${N(z * 1.55)} L${N(z * 1.72)} ${N(c + z * 1.25)} L${N(z * 1.5)} ${N(c + z * 1.75)} H${N(z * 0.5)} L${N(z * 0.28)} ${N(c + z * 1.25)}Z`} fill={`url(#${id}g)`} />
      <path d={`M${N(z * 0.45)} ${N(c + z * 0.5)} H${N(z * 1.55)} L${N(z * 1.72)} ${N(c + z * 1.25)} L${N(z * 1.5)} ${N(c + z * 1.75)} H${N(z * 0.5)} L${N(z * 0.28)} ${N(c + z * 1.25)}Z M${N(z * 0.8)} ${N(c + z * 0.5)} L${N(z * 0.72)} ${N(c + z * 1.75)} M${N(z * 1.2)} ${N(c + z * 0.5)} L${N(z * 1.28)} ${N(c + z * 1.75)} M${N(z * 0.28)} ${N(c + z * 1.25)} H${N(z * 1.72)}`}
        fill="none" stroke="#6a4512" strokeWidth={N(Math.max(0.8, z * 0.08))} strokeLinejoin="round" />
      {[[0.6, 0.85], [1.0, 0.8], [1.4, 0.85], [0.55, 1.5], [1.0, 1.55], [1.45, 1.5]].map(([x, y], i) => <circle key={i} cx={N(z * x)} cy={N(c + z * y)} r={N(z * 0.05)} fill="#fff6d0" />)}
      <path d={`M${N(z * 0.5)} ${N(c + z * 1.75)} H${N(z * 1.5)} L${N(z * 1.2)} ${N(c + z * 1.95)} H${N(z * 0.8)}Z`} fill={`url(#${id}b)`} />
      <path d={`M${N(z)} ${N(c + z * 1.95)} v${N(z * 0.15)}`} stroke="#b8862a" strokeWidth={N(z * 0.09)} strokeLinecap="round" />
    </svg>);
};

/* the crystal ball on its brass claw stand: glass with the room in it, mist turning inside */
const Ball = ({ r, id }: { r: number; id: string }) => (
  <svg width={N(r * 2.4)} height={N(r * 2.6)} viewBox={`${N(-r * 1.2)} ${N(-r * 1.2)} ${N(r * 2.4)} ${N(r * 2.6)}`} style={{ display: "block", overflow: "visible" }} aria-hidden>
    <defs>
      <radialGradient id={id + "g"} cx=".42" cy=".36" r=".72"><stop offset="0" stopColor="#eafffb" stopOpacity=".95" /><stop offset=".25" stopColor="#8fe6d8" stopOpacity=".7" /><stop offset=".62" stopColor="#2a7f86" stopOpacity=".85" /><stop offset=".9" stopColor="#0c3044" /><stop offset="1" stopColor="#061826" /></radialGradient>
      <radialGradient id={id + "h"} cx=".5" cy=".5" r=".5"><stop offset=".6" stopColor="#7affe6" stopOpacity=".35" /><stop offset="1" stopColor="#7affe6" stopOpacity="0" /></radialGradient>
      <radialGradient id={id + "m"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#d8fff6" stopOpacity=".6" /><stop offset="1" stopColor="#d8fff6" stopOpacity="0" /></radialGradient>
      <radialGradient id={id + "v"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#d6a6ff" stopOpacity=".5" /><stop offset="1" stopColor="#d6a6ff" stopOpacity="0" /></radialGradient>
      <radialGradient id={id + "c"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff6c0" stopOpacity=".9" /><stop offset="1" stopColor="#fff6c0" stopOpacity="0" /></radialGradient>
      <linearGradient id={id + "b"} x1="0" x2="1"><stop offset="0" stopColor="#4a3008" /><stop offset=".3" stopColor="#b8862a" /><stop offset=".48" stopColor="#f8e2a0" /><stop offset=".62" stopColor="#c9a24a" /><stop offset="1" stopColor="#3a2406" /></linearGradient>
      <clipPath id={id + "k"}><circle r={N(r)} /></clipPath>
    </defs>
    <circle r={N(r * 1.25)} fill={`url(#${id}h)`} />
    {/* the stand: three brass claws holding the ball, a round foot with stars round its rim */}
    <ellipse cy={N(r * 1.28)} rx={N(r * 0.82)} ry={N(r * 0.13)} fill="#3a2406" />
    <path d={`M${N(-r * 0.8)} ${N(r * 1.26)} Q${N(-r * 0.8)} ${N(r * 1.06)} ${N(-r * 0.5)} ${N(r * 1.02)} H${N(r * 0.5)} Q${N(r * 0.8)} ${N(r * 1.06)} ${N(r * 0.8)} ${N(r * 1.26)}Z`} fill={`url(#${id}b)`} />
    {[-0.5, -0.25, 0, 0.25, 0.5].map((q) => <circle key={q} cx={N(q * r)} cy={N(r * 1.15)} r={N(r * 0.03)} fill="#fff0b8" opacity=".8" />)}
    <path d={`M${N(-r * 0.36)} ${N(r * 1.02)} Q${N(-r * 0.3)} ${N(r * 0.86)} ${N(-r * 0.42)} ${N(r * 0.8)} H${N(r * 0.42)} Q${N(r * 0.3)} ${N(r * 0.86)} ${N(r * 0.36)} ${N(r * 1.02)}Z`} fill={`url(#${id}b)`} />
    {/* the glass */}
    <circle r={N(r)} fill={`url(#${id}g)`} />
    <g clipPath={`url(#${id}k)`}>
      <g className="ft-mist"><ellipse cx={N(-r * 0.25)} cy={N(r * 0.1)} rx={N(r * 0.75)} ry={N(r * 0.32)} fill={`url(#${id}m)`} transform={`rotate(-20 ${N(-r * 0.25)} ${N(r * 0.1)})`} />
        <ellipse cx={N(r * 0.35)} cy={N(-r * 0.2)} rx={N(r * 0.5)} ry={N(r * 0.22)} fill={`url(#${id}m)`} /></g>
      <g className="ft-mist b"><ellipse cx={N(r * 0.1)} cy={N(r * 0.35)} rx={N(r * 0.7)} ry={N(r * 0.28)} fill={`url(#${id}v)`} transform={`rotate(15 ${N(r * 0.1)} ${N(r * 0.35)})`} />
        <ellipse cx={N(-r * 0.4)} cy={N(-r * 0.35)} rx={N(r * 0.4)} ry={N(r * 0.2)} fill={`url(#${id}v)`} /></g>
      {/* the room upside down in the glass: the candles' light, low down */}
      <ellipse cx={N(r * 0.05)} cy={N(r * 0.68)} rx={N(r * 0.5)} ry={N(r * 0.18)} fill={`url(#${id}c)`} opacity=".55" />
    </g>
    {/* the window's reflection, the rim of light, the shine */}
    <path d={`M${N(-r * 0.62)} ${N(-r * 0.3)} Q${N(-r * 0.58)} ${N(-r * 0.66)} ${N(-r * 0.22)} ${N(-r * 0.74)} L${N(-r * 0.18)} ${N(-r * 0.56)} Q${N(-r * 0.44)} ${N(-r * 0.5)} ${N(-r * 0.46)} ${N(-r * 0.22)}Z`} fill="#fff" opacity=".55" />
    <circle cx={N(r * 0.38)} cy={N(-r * 0.5)} r={N(r * 0.06)} fill="#fff" opacity=".8" />
    <path d={`M${N(r * 0.62)} ${N(r * 0.48)} A${N(r * 0.8)} ${N(r * 0.8)} 0 0 1 ${N(-r * 0.1)} ${N(r * 0.8)}`} stroke="#c8fff4" strokeWidth={N(Math.max(0.8, r * 0.035))} fill="none" opacity=".55" strokeLinecap="round" />
    <circle r={N(r * 0.995)} fill="none" stroke="#0a2030" strokeWidth={N(Math.max(0.6, r * 0.02))} opacity=".6" />
    {/* the claws over the glass */}
    {[-1, 1].map((s) => <path key={s} d={`M${N(s * r * 0.3)} ${N(r * 0.82)} Q${N(s * r * 0.62)} ${N(r * 0.78)} ${N(s * r * 0.68)} ${N(r * 0.6)} l${N(-s * r * 0.07)} ${N(-r * 0.02)} Q${N(s * r * 0.5)} ${N(r * 0.7)} ${N(s * r * 0.22)} ${N(r * 0.77)}Z`} fill={`url(#${id}b)`} />)}
  </svg>);

/* a tarot card's back: midnight blue, a gold border and its inner line, a crescent moon and star, stars at its corners */
function CardBack({ w, h, cr, id }: { w: number; h: number; cr: number; id: string }) {
  const tiny = w < 36, i1 = Math.max(1.5, Math.min(w, h) * 0.08), e = Math.min(w, h) * 0.24, cx = w / 2, cy = h / 2;
  return (
    <svg width={N(w)} height={N(h)} viewBox={`0 0 ${N(w)} ${N(h)}`} aria-hidden>
      <rect x=".5" y=".5" width={N(w - 1)} height={N(h - 1)} rx={N(cr)} fill={`url(#${id}cb)`} stroke={GOLD} strokeWidth={tiny ? 0.8 : 1.4} />
      <rect x={N(i1)} y={N(i1)} width={N(w - 2 * i1)} height={N(h - 2 * i1)} rx={N(Math.max(0, cr - i1 / 2))} fill="none" stroke={GOLD} strokeWidth={tiny ? 0.4 : 0.7} opacity=".75" />
      {!tiny && <rect x={N(i1 + 2)} y={N(i1 + 2)} width={N(w - 2 * i1 - 4)} height={N(h - 2 * i1 - 4)} fill={`url(#${id}cp)`} opacity=".55" />}
      <circle cx={N(cx - e * 0.15)} cy={N(cy)} r={N(e)} fill="#e9c86a" /><circle cx={N(cx + e * 0.25)} cy={N(cy - e * 0.12)} r={N(e * 0.88)} fill="#18205a" />
      {!tiny && <path d={`M${N(cx + e * 0.9)} ${N(cy - e * 0.6)} l${N(e * 0.13)} ${N(e * 0.34)} ${N(e * 0.34)} ${N(e * 0.13)} ${N(-e * 0.34)} ${N(e * 0.13)} ${N(-e * 0.13)} ${N(e * 0.34)} ${N(-e * 0.13)} ${N(-e * 0.34)} ${N(-e * 0.34)} ${N(-e * 0.13)} ${N(e * 0.34)} ${N(-e * 0.13)}Z`} fill="#e9c86a" />}
      {!tiny && [[i1 * 2.2, i1 * 2.2], [w - i1 * 2.2, i1 * 2.2], [i1 * 2.2, h - i1 * 2.2], [w - i1 * 2.2, h - i1 * 2.2]].map(([x, y], n) => <circle key={n} cx={N(x)} cy={N(y)} r={N(Math.max(0.8, i1 * 0.35))} fill="#e9c86a" />)}
    </svg>);
}
/* its face: old cream card in a brown double line, little diamonds at the corners */
function CardFace({ w, h, cr, id, ok }: { w: number; h: number; cr: number; id: string; ok?: boolean }) {
  const tiny = w < 36, i1 = Math.max(1.5, Math.min(w, h) * 0.08), ds = Math.max(1, i1 * 0.45);
  const line = ok ? "#fff2b0" : "#9a7a44";
  return (
    <svg width={N(w)} height={N(h)} viewBox={`0 0 ${N(w)} ${N(h)}`} aria-hidden>
      <rect x=".5" y=".5" width={N(w - 1)} height={N(h - 1)} rx={N(cr)} fill={`url(#${id}${ok ? "cg" : "cf"})`} stroke={ok ? "#fff6cc" : "#8a6a3a"} strokeWidth={tiny ? 0.8 : 1.4} />
      <rect x={N(i1)} y={N(i1)} width={N(w - 2 * i1)} height={N(h - 2 * i1)} rx={N(Math.max(0, cr - i1 / 2))} fill="none" stroke={line} strokeWidth={tiny ? 0.4 : 0.7} opacity=".8" />
      {!tiny && [[i1 * 2.2, i1 * 2.2], [w - i1 * 2.2, i1 * 2.2], [i1 * 2.2, h - i1 * 2.2], [w - i1 * 2.2, h - i1 * 2.2]].map(([x, y], n) =>
        <path key={n} d={`M${N(x)} ${N(y - ds)} L${N(x + ds)} ${N(y)} L${N(x)} ${N(y + ds)} L${N(x - ds)} ${N(y)}Z`} fill={line} opacity=".85" />)}
      {ok && <path d={`M${N(w * 0.08)} ${N(h)} L${N(w * 0.42)} 0 H${N(w * 0.56)} L${N(w * 0.22)} ${N(h)}Z`} fill="#fff" opacity=".22" />}
    </svg>);
}
/* the grey over a card that didn't score: dull, crossed out */
const CardDead = ({ w, h, cr, words }: { w: number; h: number; cr: number; words: boolean }) => (
  <svg width={N(w)} height={N(h)} viewBox={`0 0 ${N(w)} ${N(h)}`} aria-hidden>
    <rect x=".5" y=".5" width={N(w - 1)} height={N(h - 1)} rx={N(cr)} fill="#4c4856" stroke="#8a8496" strokeWidth={w < 36 ? 0.8 : 1.4} />
    <rect x=".5" y=".5" width={N(w - 1)} height={N(h * 0.5)} rx={N(cr)} fill="#fff" opacity=".06" />
    {!words && <path d={`M${N(w * 0.18)} ${N(h * 0.22)} L${N(w * 0.82)} ${N(h * 0.78)} M${N(w * 0.82)} ${N(h * 0.22)} L${N(w * 0.18)} ${N(h * 0.78)}`} stroke="#d6d0e0" strokeWidth={N(Math.max(0.8, h * 0.08))} strokeLinecap="round" />}
  </svg>);

/* a card's answer, as big as fits its card (worked out from its length: the card turns in 3D, where a measure isn't
   reliable): a bold serif letter is about .56 of its size wide */
const wordPx = (w: string, cw: number, max: number) => Math.max(5, Math.min(max, (cw * 0.86) / (Math.max(1, [...w].length) * 0.56)));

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
export function FortuneTent({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: FortuneData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ft" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2, P = ftPlan(d);
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const { Z, mH, f, r, cx0, ballY, tableTop } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([P.fin], still);
  const wins = d.words.map((L) => L.filter((x) => x.ok).length);
  const champs = T.map((_, t) => t).filter((t) => d.places[t] === 1 && wins[t] > 0);
  /* a straight face all through; only at the end does it change (the owner, 4 Dec) */
  const moodOf = (t: number): Mood => (now < P.fin ? "idle" : champs.includes(t) ? "yay" : d.award[t] > 0 ? "right" : "wrong");
  const stag = (t: number) => (two ? t * 0.04 : g.us[t].col * 0.015);

  /* the sounds: the hum and the bowl, the magic, the deal, a card turning for each question, the winner's, the room, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(0, () => playSound("om", 0, 0.9));
    at(0.3, () => playSound("magic", 0, 0.5));
    at(0.45, () => playSound("ballots", 0, 0.55));
    for (let q = 0; q < P.n; q++) at(P.turnAt(q), () => playSound("cardflip", 0, 0.8));
    at(P.fin, () => Snd.win());
    at(P.fin + 0.1, () => playSound("applause", 0, 0.6));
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

  /* where each team's points fly from (its coin) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const rc = sky.getBoundingClientRect(), kk = rc.width / (sky.offsetWidth || rc.width) || 1; if (!rc.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ft-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const xa = (a.left + a.width / 2 - rc.left) / kk, ya = (a.top + a.height / 2 - rc.top) / kk, xb = (b.left + b.width / 2 - rc.left) / kk, yb = (b.top + b.height / 2 - rc.top) / kk;
        out[t] = { ["--x0" as string]: px(xa), ["--y0" as string]: px(ya), ["--x1" as string]: px(xb), ["--y1" as string]: px(yb), ["--mx" as string]: px(xa + (xb - xa) * 0.3), ["--my" as string]: px(ya + (yb - ya) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * u * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${wins[t]} of ${d.words[t].length}, +${d.award[t]}`).join("; ");
  const cls = "ft" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="ft-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ft-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ft-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  const cr = up ? 3 : 6 * f, lz = up ? 15 : 28 * f, nl = up ? 2 : 4, lampX = up ? [0.1, 0.9] : [0.07, 0.3, 0.7, 0.93];
  const tied = two && d.places[0] === d.places[1];
  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      {/* the card patterns, shared by every card */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><defs>
        <linearGradient id={id + "cb"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#22306e" /><stop offset=".5" stopColor="#18205a" /><stop offset="1" stopColor="#0e1440" /></linearGradient>
        <pattern id={id + "cp"} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 3 H6 M3 0 V6" stroke="#d9b35a" strokeWidth=".5" opacity=".45" /></pattern>
        <linearGradient id={id + "cf"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fbf3dc" /><stop offset="1" stopColor="#e6d3a4" /></linearGradient>
        <linearGradient id={id + "cg"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff3b8" /><stop offset=".5" stopColor="#f0c43a" /><stop offset="1" stopColor="#c08a14" /></linearGradient>
      </defs></svg>
      <Room W={W} BH={top + H} top={top} g={g} id={id + "r"} up={up} />
      <div className="ft-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the lanterns, swinging on their chains */}
        {lampX.slice(0, nl).map((x, i) => { const chain = (up ? 12 : 22 * f) + (i % 2 ? (up ? 6 : 12 * f) : 0);
          return <div key={"l" + i} className="ft-lamp" style={{ left: px(W * x - lz), top: 0, ["--d" as string]: S(2.4 + rnd(i) * 1.4), ["--dl" as string]: S(-rnd(i + 4) * 2) } as CSSProperties}><Lantern z={lz} chain={chain} id={id + "l" + i} /></div>; })}
        {/* the crystal ball: it glows as it reads each question; at the end it flares and its beam falls on the winner */}
        <div className="ft-ball" style={{ left: px(cx0 - r * 1.2), top: px(ballY - r * 1.2) }}><Ball r={r} id={id + "b"} /></div>
        {Array.from({ length: P.n }, (_, q) => <span key={"rd" + q} className="ft-read" style={{ left: px(cx0 - r * 1.25), top: px(ballY - r * 1.25), width: px(r * 2.5), height: px(r * 2.5), ["--at" as string]: S(P.r0 + q * P.rd) } as CSSProperties} />)}
        <span className="ft-flare" style={{ left: px(cx0 - r * 1.6), top: px(ballY - r * 1.6), width: px(r * 3.2), height: px(r * 3.2), ["--at" as string]: S(P.fin) } as CSSProperties} />
        {champs.map((t) => { const u = g.us[t], dx = u.cx - cx0, dy = u.feet - ballY, len = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90, bw = Z.ms * 1.6;
          return <span key={"bm" + t} className="ft-beam" style={{ left: px(cx0 - bw / 2), top: px(ballY), width: px(bw), height: px(len), transform: `rotate(${N(ang)}deg)`, ["--at" as string]: S(P.fin + 0.1) } as CSSProperties} />; })}
        {/* each team: its mascot (a straight face till the end), its cards, its coin, its name */}
        {T.map((tm, t) => { const u = g.us[t], champ = champs.includes(t);
          return (<div key={"m" + t} className="ft-m" style={{ left: px(u.cx - Z.ms / 2), top: px(u.mTop), width: px(Z.ms), ["--at" as string]: S(0.2 + t * 0.05) } as CSSProperties}>
            <div className={"ft-joy" + (champ ? " on" : "")} style={{ ["--fin" as string]: S(P.fin), ["--j" as string]: px(-Z.ms * 0.18) } as CSSProperties}>
              <Mascot kind={mascotOf(picks, t)} color={tm.color} mood={moodOf(t)} size={0} delay={t * 0.37} /></div></div>); })}
        {T.map((_, t) => { const u = g.us[t], x0 = u.cx - g.gridW / 2, champ = champs.includes(t);
          return d.words[t].map((w, q) => { const col = q % Z.cc, row = Math.floor(q / Z.cc), x = x0 + col * (Z.cw + Z.gap), y = u.gTop + row * (g.ch + Z.gap);
            const turn = P.turnAt(q, stag(t)), shown = turn + 0.14, dx = cx0 - (x + Z.cw / 2), dy = tableTop - (y + g.ch / 2), dl = 0.45 + q * Math.min(0.07, 0.42 / P.n) + stag(t) * 0.5;
            return (<div key={"c" + t + "-" + q} className="ft-card" style={{ left: px(x), top: px(y), width: px(Z.cw), height: px(g.ch), ["--deal" as string]: S(dl), ["--dx" as string]: px(dx), ["--dy" as string]: px(dy), ["--rot" as string]: N((rnd(t * 9 + q) - 0.5) * 60) + "deg" } as CSSProperties}>
              <div className={"ft-wr" + (w.ok && two ? " ft-pop" : "")} style={{ ["--at" as string]: S(shown) } as CSSProperties}>
                <div className={"ft-wr" + (w.ok && champ ? " ft-rise" : "")} style={{ ["--at" as string]: S(P.fin + 0.15 + q * 0.05), ["--lift" as string]: px(up ? -3 : -8 * f), perspective: "700px" } as CSSProperties}>
                  <div className="ft-in" style={{ ["--at" as string]: S(turn), ["--cr" as string]: px(cr) } as CSSProperties}>
                    <div className="ft-back"><CardBack w={Z.cw} h={g.ch} cr={cr} id={id} /></div>
                    <div className="ft-face"><CardFace w={Z.cw} h={g.ch} cr={cr} id={id} />
                      {w.ok ? <span className={"ft-ok" + (up ? "" : " lift")} style={{ ["--at" as string]: S(shown), ["--glow" as string]: px(up ? 5 : 14 * f) } as CSSProperties}><CardFace w={Z.cw} h={g.ch} cr={cr} id={id} ok /></span>
                        : <span className="ft-no" style={{ ["--at" as string]: S(shown) } as CSSProperties}><CardDead w={Z.cw} h={g.ch} cr={cr} words={g.word > 0} /></span>}
                      {g.word > 0 && <span className={"ft-ans" + (w.ok ? "" : " no")} style={{ fontSize: px(wordPx(w.w, Z.cw, g.word)), ["--at" as string]: S(shown) } as CSSProperties}><bdi>{w.w}</bdi></span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>); }); })}
        {T.map((tm, t) => { const u = g.us[t], ok = d.words[t].map((w, q) => (w.ok ? P.turnAt(q, stag(t)) + 0.2 : -1)).filter((x) => x >= 0), times = [0, ...ok];
          const p1 = d.places[t] === 1 && wins[t] > 0, lab = two ? (tied ? "Tied" : d.places[t] === 1 ? "1st" : "") : place(d.places[t]);
          return (<div key={"n" + t} className="ft-lay">
            <span className="ft-coin won" data-ft-num={t} style={{ left: px(u.tx), top: px(u.ty), width: px(u.tz), height: px(u.tz), fontSize: px(Z.tally * 0.78), ["--in" as string]: S(0.7 + t * 0.04), ["--at" as string]: S(P.fin) } as CSSProperties}>
              {times.map((at, i) => <b key={i} className={i < times.length - 1 ? "was" : undefined} style={{ ["--at" as string]: S(at), ["--off" as string]: S(times[i + 1] ?? 0) } as CSSProperties}>{i}</b>)}</span>
            {lab && <span className={"ft-place" + (p1 || tied ? "" : " dim")} style={{ left: px(g.side ? u.tx : u.tx + u.tz * 0.5 + Math.max(8, Z.tally * 0.42) * 1.55), top: px(g.side ? u.ty + u.tz * 0.8 : u.ty), fontSize: px(Math.max(8, Z.tally * 0.42)), ["--at" as string]: S(P.fin + 0.15 + t * 0.03) } as CSSProperties}>{lab}</span>}
            <span className="ft-name" style={{ left: px(u.cx), top: px(u.ny), fontSize: px(Z.name), maxWidth: px(u.cellW - 6), color: tm.color, ["--at" as string]: S(0.3 + t * 0.04) } as CSSProperties}>
              {g.letters ? LETTERS[t] : <FitLine min={0.5} style={{ color: tm.color }}><bdi>{tm.name}</bdi></FitLine>}</span>
            {champs.includes(t) && Array.from({ length: up ? 6 : 12 }, (_, i) => { const s = up ? 5 : 9 * f;
              return <span key={"sp" + i} className="ft-spark" style={{ left: px(u.cx + (rnd(i + t * 20) - 0.5) * Z.ms * 1.5 - s / 2), top: px(u.mTop + rnd(i + 40) * mH), width: px(s), height: px(s), ["--at" as string]: S(P.fin + 0.2 + rnd(i) * 0.6) } as CSSProperties} />; })}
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

export function FortuneTentTv({ d, sound, hold, under: under0 }: { d: FortuneData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? FT_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ft-on"); if (!under) stage.classList.add("ft-full"); return () => stage.classList.remove("ft-on", "ft-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), ftSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("fortuneTent", busy && !hold);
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
    <div className={"ft-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <FortuneTent d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useFortuneShow(id: string | null, on: boolean, d: FortuneData | null): SceneShow {
  const secs = d ? ftSecs(d) + 0.3 : 0;
  return useSceneShow("fortuneTent", "qmb-ft:", id, on, secs);
}
export function useFortuneNextHold(key: string | null, d: FortuneData | null) {
  return useRevealHold(d ? key : null, d ? ftSecs(d) : 0);
}
export function FortuneTentPhone({ d, hold, under: under0 }: { d: FortuneData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? FT_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ft-full"); return () => document.documentElement.classList.remove("ft-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ft-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><FortuneTent d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ft-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><FortuneTent d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ft-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ft-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
