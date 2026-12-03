"use client";
/* GUESS THE AIRPORT, THE RESULT: THE DEPARTURES HALL (3 Dec, the owner's pick: option A, "The departures board", with
   the owner's fixes the same day: "have the score in green with a + before it. And with more than 5-6 teams… make the
   board wider… the team name, the score and the boarding, are hard to distinguish, because they are very near each
   other, we need more spacing"; and 8 seconds at most, from the start to the points landing).
   An airport terminal at dusk: the big glass wall with the sky, the apron and its runway lights outside, a parked
   airliner; a split-flap departures board hanging from the ceiling in front of it; the mascots (the game's own
   drawings) sitting below on a row of grey airport seats, their suitcases beside them. The board clatters into life, a
   line a team, best at the top: each letter flips until it lands: its name, its number (green, with a "+": 2 teams, the
   boards it got; 3 to 8, its points) and its status, as the game's result has said it since 13 Nov: Boarding for the
   winner (both, when tied), On time, Delayed for the last, Cancelled where the game pays nothing. Each column apart,
   with a rule between (with 5 to 8 teams, the board as wide as the screen allows). Boarding blinks, its mascot jumps up
   with its suitcase, the Delayed one gets its rain cloud, a plane takes off outside; then each team's points fly up
   into its total in the game's own header, the winner's first, its mascot riding them (lib/airportNight.ts: the clock).
   Nothing in front of a mascot is in its team's colour: the seats grey and chrome, the suitcases black, grey, brown,
   navy; a team's colour only on the board, up above. It never draws scores of its own: it sits under the game's real
   header (the TV's, 2 teams or 3 to 8; with no TV, the phone's own). The game's walk-on celebration still comes on at
   the bottom of the TV: the TV keeps that strip clear for it. With a TV: on the TV while the result is up. With no TV:
   on every phone, then the phone's result. Every setup, 2 to 8 teams; a phone upright: the seats in two rows from 3
   teams; held sideways, the TV's picture. Never skipped. Motion off: the last picture, still. Only transform and
   opacity move (the board's letters are text, changed in place). */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/airport-night.css";
import { Mascot, mascotOf, useMascotPicks, type Mood } from "./Mascot";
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
import { AP_DC, AP_NC, AP_SC, apPlan, apSecs, apStatus, type AirportNightData } from "@/lib/airportNight";
export { airportOfMany, airportOfTwo, type AirportNightData } from "@/lib/airportNight";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen, the hall running
   up behind the header, of which only the score boxes stay on top (the screen check's page can play it either way) */
export const AP_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const GREEN = "#4be38a", INK = "#f4f1e2";
const FLAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
/* (the bottom strip of the TV kept clear for the game's walk-on celebration, components/Mascot.tsx MascotParade) */
const WALK_ROOM = 96;

/* ---------- where everything is, in the scene's own px (the TV's 1280 wide, a phone's 360) ---------- */
type Bz = { cw: number; ch: number; fs: number; cg: number; rg: number; px: number; py: number };
type Geo = { W: number; H: number; up: boolean; f: number; B: Bz; bTop: number; bW: number; bH: number; bScale: number; hz: number;
  floor: number; rowsN: number; perRow: number; msc: number; mH: number; seatY: (r: number) => number; seatX: (t: number) => number; sx0: number; sWd: number; nSeats: number };

function geo(W: number, H: number, k: number, up: boolean): Geo {
  const two = k === 2, dense = k > 4;
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08);
  /* the board's cells: with 5 to 8 teams, wider cells and wide gaps between the name, the number and the status */
  const B: Bz = up ? (two ? { cw: 11.5, ch: 21, fs: 13.5, cg: 10, rg: 5, px: 6, py: 6 } : { cw: 11, ch: dense ? 17 : 19, fs: dense ? 11.5 : 12.5, cg: 10, rg: dense ? 4 : 5, px: 6, py: 6 })
    : two ? { cw: 30 * f, ch: 46 * f, fs: 34 * f, cg: 30 * f, rg: 10 * f, px: 18 * f, py: 14 * f }
      : dense ? { cw: 26 * f, ch: 30 * f, fs: 23 * f, cg: 56 * f, rg: 6 * f, px: 24 * f, py: 11 * f }
        : { cw: 25 * f, ch: 36 * f, fs: 27 * f, cg: 36 * f, rg: 8 * f, px: 20 * f, py: 12 * f };
  const cell = B.cw + 1, chip = B.cw * 0.45 + B.cw * 0.45;
  const bW = B.px * 2 + chip + (AP_NC + AP_DC + AP_SC) * cell + B.cg * 2 + 6, bH = B.py * 2 + k * B.ch + (k - 1) * B.rg + 6;
  const bScale = Math.min(1, (W - 8) / bW), bTop = up ? 8 : 14 * f;
  /* the seats: one row (a phone upright from 3 teams: two rows, the back one higher) */
  const rowsN = up && !two ? 2 : 1, perRow = Math.ceil(k / rowsN);
  const msc = up ? (two ? 112 : k <= 4 ? 80 : 66) : two ? 128 * f : k <= 4 ? 100 * f : 74 * f, mH = (msc * 128) / 112;
  const floor = up ? H - 6 : H - WALK_ROOM;
  const seatY = (r: number) => floor - (rowsN - 1 - r) * mH * 0.92;
  const bBot = bTop + bH * bScale;
  const hz = Math.max(bBot + (floor - bBot) * 0.42, seatY(0) - mH * 1.3);
  const nSeats = two ? 6 : perRow, sWd = two ? (up ? W / 6.4 : (W / 2) * 0.32) : W / perRow, sx0 = two ? W / 2 - (nSeats * sWd) / 2 : 0;
  const seatX = (t: number) => (two ? sx0 + (t === 0 ? 1.5 : 4.5) * sWd : ((t % perRow) + 0.5) * sWd);
  return { W, H, up, f, B, bTop, bW, bH, bScale, hz, floor, rowsN, perRow, msc, mH, seatY, seatX, sx0, sWd, nSeats };
}

/* ---------- drawings ---------- */
/* the hall, one still picture: the sky at dusk through the glass, far hills, the apron and its lights, a parked
   airliner, the glass wall's frames, the terminal floor */
function Hall({ W, H, top, g, id }: { W: number; H: number; top: number; g: Geo; id: string }) {
  const { up } = g, BH = top + H, hz = top + g.hz, ap = (BH - hz) * 0.5, fl = hz + ap;
  const mull: ReactNode[] = [], lights: ReactNode[] = [], stars: ReactNode[] = [];
  const mw = up ? 60 : 140 * g.f;
  for (let x = 0, i = 0; x <= W + mw; x += mw, i++) mull.push(<rect key={i} x={N(x - (up ? 2 : 3))} y="0" width={up ? 4 : 6} height={N(fl)} fill="#14161c" />);
  for (let i = 0; i < (up ? 14 : 30); i++) { const x = (i / (up ? 14 : 30)) * W + 6;
    lights.push(<circle key={i} className="ap-lt" cx={N(x)} cy={N(hz + 6 + (i % 2) * 3)} r={up ? 1.4 : 2.2} fill={i % 5 === 0 ? "#ff5a4a" : "#9ad7ff"} style={{ ["--dl" as string]: S(-rnd(i) * 1.4) } as CSSProperties} />); }
  for (let i = 0; i < (up ? 10 : 24); i++) stars.push(<circle key={i} cx={N(rnd(i + 3) * W)} cy={N(rnd(i + 40) * hz * 0.4)} r={N(0.6 + rnd(i + 9) * 0.9)} fill="#fff" opacity={N(0.3 + rnd(i + 5) * 0.4)} />);
  const pw = up ? 130 : 320 * g.f, ppx = W * 0.64, ppy = hz + (up ? 14 : 30 * g.f);
  return (
    <svg className="ap-hall" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "sk"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#141c44" /><stop offset=".5" stopColor="#5a3c72" /><stop offset=".82" stopColor="#e07a58" /><stop offset="1" stopColor="#ffc27a" /></linearGradient>
        <linearGradient id={id + "ap"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2c2e3a" /><stop offset="1" stopColor="#1a1b22" /></linearGradient>
        <linearGradient id={id + "fl"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a3c46" /><stop offset="1" stopColor="#1e1f26" /></linearGradient>
        <linearGradient id={id + "gl"} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={N(W)} height={N(hz)} fill={`url(#${id}sk)`} />{stars}
      <path d={`M0 ${N(hz)} L${N(W)} ${N(hz)} L${N(W)} ${N(hz - (up ? 10 : 22))} Q${N(W * 0.7)} ${N(hz - (up ? 6 : 12))} ${N(W * 0.4)} ${N(hz - (up ? 12 : 26))} T0 ${N(hz - (up ? 8 : 16))} Z`} fill="#2a2440" opacity=".85" />
      {/* (the control tower, far off) */}
      <g transform={`translate(${N(W * 0.16)} ${N(hz)}) scale(${N(up ? 0.5 : g.f)})`} fill="#231e38"><rect x="-5" y="-70" width="10" height="70" /><path d="M-16 -70 L16 -70 L12 -86 L-12 -86 Z" /><rect x="-12" y="-84" width="24" height="7" fill="#ffd98a" opacity=".55" /><rect x="-1" y="-96" width="2" height="10" /></g>
      <rect x="0" y={N(hz)} width={N(W)} height={N(ap)} fill={`url(#${id}ap)`} />
      <rect x="0" y={N(hz + ap * 0.55)} width={N(W)} height={up ? 1.5 : 2.5} fill="#e8d36a" opacity=".35" />
      {lights}
      {/* the airliner parked at the gate */}
      <g transform={`translate(${N(ppx)} ${N(ppy)}) scale(${N(pw / 300)})`} opacity=".95">
        <path d="M0 0 Q10 -22 40 -24 L250 -24 Q285 -24 300 -6 L300 0 Z" fill="#dfe3ea" /><path d="M240 -24 L270 -70 L290 -70 L282 -24 Z" fill="#c9ced8" />
        <path d="M110 -10 L60 18 L90 18 L170 -10 Z" fill="#b9bfca" />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={50 + i * 13} y="-18" width="6" height="6" rx="2" fill="#3a4a66" />)}
        <path d="M16 -16 L30 -16 L30 -8 L10 -8 Z" fill="#2a3a56" /><rect x="0" y="-3" width="300" height="3" fill="#000" opacity=".18" />
      </g>
      {mull}
      <rect x="0" y="0" width={N(W)} height={N(fl)} fill={`url(#${id}gl)`} />
      <rect x="0" y={N(fl)} width={N(W)} height={N(BH - fl)} fill={`url(#${id}fl)`} />
      <rect x="0" y={N(fl)} width={N(W)} height={up ? 2 : 3} fill="#565a66" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={N((i * W) / 6 - W / 24)} y={N(fl + 3)} width={N(W / 12)} height={N(BH - fl - 3)} fill="#fff" opacity=".025" />)}
    </svg>);
}

/* a suitcase on wheels (its colour never a team's) */
const Case = ({ col }: { col: string }) => (
  <svg viewBox="0 0 36 50" preserveAspectRatio="none" aria-hidden><path d="M12 8 L12 0 L24 0 L24 8" stroke="#9aa0ab" strokeWidth="2.4" fill="none" /><rect x="1" y="7" width="34" height="38" rx="5" fill={col} />
    <path d="M8 10 L8 42 M18 10 L18 42 M28 10 L28 42" stroke="#000" strokeOpacity=".25" strokeWidth="2" /><circle cx="8" cy="47" r="3" fill="#111" /><circle cx="28" cy="47" r="3" fill="#111" /><rect x="22" y="14" width="8" height="10" rx="1" fill="#f4f1e2" /></svg>);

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
export function AirportNight({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: AirportNightData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "ap" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2, P = apPlan(d);
  const g = useMemo(() => geo(W, H, k, up), [W, H, k, up]);
  const { B, f } = g;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([P.land], still);
  const order = useMemo(() => T.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b), [d]);   // eslint-disable-line react-hooks/exhaustive-deps
  const st = (t: number) => apStatus(d, t);
  const moodOf = (t: number): Mood => (now < P.land ? "idle" : st(t)[0] === "Boarding" ? "right" : st(t)[0] === "On time" ? "idle" : "wrong");

  /* what each cell lands on, and when it starts flipping and how many flips */
  const rows = useMemo(() => order.map((t, ri) => {
    const name = T[t].name.toUpperCase().slice(0, AP_NC).padEnd(AP_NC, " ");
    const n = d.num[t], num = (n > 0 ? "+" + n : String(n)).slice(-AP_DC).padStart(AP_DC, " "), [sw, sc] = st(t), stx = sw.toUpperCase().padEnd(AP_SC, " ");
    const cells = [
      ...[...name].map((ch, i) => ({ ch, s: P.rowAt(ri) + i * 0.03, n: 6 + Math.floor(rnd(i + ri * 13) * 6), kind: "nm" as const })),
      ...[...num].map((ch, i) => ({ ch, s: P.numAt(ri) + i * 0.05, n: 10 + i * 3, kind: "dg" as const })),
      ...[...stx].map((ch, i) => ({ ch, s: P.stAt(ri) + i * 0.03, n: 8 + Math.floor(rnd(i + ri * 5) * 5), kind: "st" as const }))];
    return { t, ri, cells, sc, sw, up: n > 0 };
  }), [d, order]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the flaps: one loop writes each letter in place as it flips (no re-render a flip) */
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    const el = board.current; if (!el) return;
    const spans = el.querySelectorAll<HTMLSpanElement>(".ap-c > i"), flat = rows.flatMap((r) => r.cells), last = flat.map(() => "\u0000");
    const t0 = performance.now(); let raf = 0;
    const tick = () => {
      const tau = (performance.now() - t0) / 1000; let busy = false;
      flat.forEach((c, j) => {
        let ch = "";
        if (tau >= c.s) { const i = Math.floor((tau - c.s) / P.step); ch = i >= c.n ? (c.ch === " " ? "" : c.ch) : FLAPS[Math.floor(rnd(i * 7 + j * 13 + c.s * 100) * FLAPS.length)]; if (i < c.n) busy = true; }
        else busy = true;
        if (ch !== last[j]) { last[j] = ch; const sp = spans[j]; if (sp) { sp.textContent = ch; sp.classList.remove("fl"); void sp.offsetWidth; if (ch) sp.classList.add("fl"); } }
      });
      if (busy) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, rows]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the sounds: the board clattering, twice; the plane taking off; Boarding (the win and the cheer); the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    at(P.r0, () => playSound("flaps", 0, 0.8));
    at(P.r0 + 1.2, () => playSound("flaps", 0, 0.6));
    at(P.climb + 0.4, () => playSound("climb", 0, 0.7));
    at(P.land, () => Snd.win());
    at(P.land + 0.1, () => playSound("cheer", 0, 0.7));
    if (P.order.length) { at(P.fly, () => playSound("ride", 0, 0.7)); at(P.first, () => Snd.point(true, 0.7)); if (P.order.length > 2) at(P.landed, () => Snd.point(true, 0.6)); }
    return () => ts.forEach(clearTimeout);
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the header's totals wait while the points are in the air, each rolling up as its own land (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (d.award[t] > 0 ? t0 + P.landOf(t) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* where each team's points fly from (its number on the board) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-ap-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * u * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = order.map((t) => `${place(d.places[t])} ${T[t].name}, ${d.num[t] > 0 ? "+" : ""}${d.num[t]}, ${st(t)[0]}, +${d.award[t]}`).join("; ");
  const cls = "ap" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "") + (now >= P.land ? " landed" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="ap-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"ap-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="ap-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  /* the board's cables up to the ceiling */
  const bw = g.bW * g.bScale, cables = [W / 2 - bw * 0.4, W / 2 + bw * 0.4];
  /* the plane that takes off outside: along the apron, then up and away */
  const tw = up ? 70 : 170 * f, tkY = top + g.hz - tw * 0.22;
  const cell = (c: { ch: string; kind: string }, j: number, r: (typeof rows)[number], last: boolean) => (
    <span key={j} className={"ap-c " + c.kind} style={{ width: px(B.cw), height: px(B.ch), fontSize: px(B.fs), color: c.kind === "st" ? r.sc : c.kind === "dg" && r.up ? GREEN : INK }} data-ap-num={last ? r.t : undefined}>
      <i>{still ? (c.ch === " " ? "" : c.ch) : ""}</i></span>);

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H) }} role="img" aria-label={label}>
      <Hall W={W} H={H} top={top} g={g} id={id + "h"} />
      <div className="ap-back">
        <div className="ap-plane" style={{ left: px(-tw), top: px(tkY), width: px(tw), ["--at" as string]: S(P.climb), ["--tx1" as string]: px(W * 0.45 + tw), ["--tx2" as string]: px(W + tw * 2), ["--ty" as string]: px(-tkY * 0.9) } as CSSProperties}>
          <svg viewBox="0 -30 120 36" aria-hidden><path d="M0 0 Q4 -9 16 -10 L100 -10 Q114 -10 120 -3 L120 0 Z" fill="#eef1f6" /><path d="M4 -10 L0 -28 L10 -28 L20 -10 Z" fill="#cfd5df" /><path d="M50 -5 L30 6 L44 6 L76 -5 Z" fill="#b9bfca" /><circle cx="2" cy="-8" r="1.5" fill="#ff5a4a" /></svg></div>
      </div>
      <div className="ap-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {cables.map((x, i) => <div key={"cb" + i} className="ap-cable" style={{ left: px(x), top: px(-top), height: px(top + g.bTop) }} />)}
        {/* the departures board: a line a team, best at the top; the name, the number, the status, each its own column */}
        <div ref={board} className="ap-board" style={{ left: px(W / 2), top: px(g.bTop), padding: `${px(B.py)} ${px(B.px)}`, transform: `translateX(-50%) scale(${N(g.bScale * 1000) / 1000})` }}>
          {rows.map((r) => { const nm = r.cells.slice(0, AP_NC), dg = r.cells.slice(AP_NC, AP_NC + AP_DC), sts = r.cells.slice(AP_NC + AP_DC);
            return (
              <div key={r.t} className={"ap-row" + (r.sw === "Boarding" ? " boarding" : "")} style={{ marginTop: r.ri ? px(B.rg) : 0 }}>
                <span className="ap-chip" style={{ width: px(B.cw * 0.45), height: px(B.ch * 0.86), marginRight: px(B.cw * 0.45), background: T[r.t].color }} />
                <span className="ap-col">{nm.map((c, j) => cell(c, j, r, false))}</span>
                <span className="ap-rule" style={{ width: px(B.cg) }} />
                <span className="ap-col">{dg.map((c, j) => cell(c, j, r, j === AP_DC - 1))}</span>
                <span className="ap-rule" style={{ width: px(B.cg) }} />
                <span className="ap-col st">{sts.map((c, j) => cell(c, j, r, false))}</span>
              </div>); })}
        </div>
        {/* the seats: their backs behind the mascots, their fronts, the rail and the legs in front */}
        {Array.from({ length: g.rowsN }, (_, r) => { const sy = g.seatY(r), mH = g.mH, back = [sy - mH * 0.78, sy - mH * 0.3], band = [sy - mH * 0.34, sy - mH * 0.22];
          const xs = Array.from({ length: g.nSeats }, (_, i) => g.sx0 + i * g.sWd + g.sWd * 0.08), w2 = g.sWd * 0.84;
          return [
            <svg key={"sb" + r} className="ap-seats" style={{ zIndex: 10 + r * 10 }} width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
              {xs.map((x, i) => <g key={i}><rect x={N(x)} y={N(back[0])} width={N(w2)} height={N(back[1] - back[0])} rx={N(w2 * 0.14)} fill="#4a4e5a" />
                <rect x={N(x + w2 * 0.06)} y={N(back[0] + 3)} width={N(w2 * 0.88)} height={N((back[1] - back[0]) * 0.3)} rx={N(w2 * 0.1)} fill="#fff" opacity=".06" /></g>)}</svg>,
            <svg key={"sf" + r} className="ap-seats" style={{ zIndex: 12 + r * 10 }} width={N(W)} height={N(H)} viewBox={`0 0 ${N(W)} ${N(H)}`} aria-hidden>
              {xs.map((x, i) => <rect key={i} x={N(x)} y={N(band[0])} width={N(w2)} height={N(band[1] - band[0])} rx="3" fill="#3a3d48" />)}
              <rect x={N(g.sx0)} y={N(band[1])} width={N(g.nSeats * g.sWd)} height={g.up ? 3 : 5} fill="#9aa0ab" />
              {Array.from({ length: g.nSeats + 1 }, (_, i) => <rect key={"l" + i} x={N(g.sx0 + i * g.sWd - 2)} y={N(band[1])} width="4" height={N(sy - band[1])} fill="#7a808c" />)}</svg>];
        })}
        {/* the mascots, in team order, each with its suitcase */}
        {T.map((tm, t) => { const r = Math.floor(t / g.perRow), sy = g.seatY(r), x = g.seatX(t), s = g.msc, mH = g.mH, sw = st(t)[0];
          const bwd = s * 0.34, bhh = s * 0.48, col = ["#26272c", "#5a5f6a", "#6a4a32", "#1f2d52"][t % 4];
          return [
            <div key={"m" + t} className={"ap-m" + (sw === "Boarding" ? " win" : "")} style={{ left: px(x - s / 2), top: px(sy - mH * 0.2 - mH * 0.94), width: px(s), zIndex: 11 + r * 10, ["--at" as string]: S(0.1 + t * 0.05), ["--hop" as string]: S(P.land) } as CSSProperties}>
              <Mascot kind={mascotOf(picks, t)} color={tm.color} mood={moodOf(t)} size={0} delay={t * 0.37} /></div>,
            <div key={"c" + t} className={"ap-case" + (sw === "Boarding" ? " win" : "")} style={{ left: px(Math.min(x + s * 0.48, W - bwd - 4)), top: px(sy - bhh), width: px(bwd), height: px(bhh), zIndex: 13 + r * 10, ["--at" as string]: S(P.land) } as CSSProperties}>
              <Case col={col} /></div>];
        })}
      </div>
      {fly}
    </div>);
}

/* ---------- where it goes ---------- */
/* a phone held sideways (wider than tall) gets the TV's picture */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const fn = () => setW(window.innerWidth > window.innerHeight * 1.15); fn(); window.addEventListener("resize", fn); return () => window.removeEventListener("resize", fn); }, []);
  return w;
}

/* on the TV: under its own header (never covered: its totals are the ones the points fly into), over the rest of the
   stage, while the result is up; AP_UNDER false: the whole stage, the header's score boxes on top */
export function AirportNightTv({ d, sound, hold, under: under0 }: { d: AirportNightData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? AP_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("ap-on"); if (!under) stage.classList.add("ap-full"); return () => stage.classList.remove("ap-on", "ap-full"); }, [stage, under]);
  /* (until its points are in the header, nothing moves the TV on: lib/showHold.ts) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), apSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("airportNight", busy && !hold);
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
    <div className={"ap-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <AirportNight d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone: once per result on each phone (a reload doesn't play it again), for its 8 seconds, then
   held until Next (lib/sceneHold.ts) */
export function useAirportNightShow(id: string | null, on: boolean, d: AirportNightData | null): SceneShow {
  const secs = d ? apSecs(d) + 0.3 : 0;
  return useSceneShow("airportNight", "qmb-ap:", id, on, secs);
}
/* with a TV, the Next on the result waits until the scene's points have landed, so a tap can't cut it short */
export function useAirportNextHold(key: string | null, d: AirportNightData | null) {
  return useRevealHold(d ? key : null, d ? apSecs(d) : 0);
}
/* with no TV: under the phone's own header; held sideways, beside the header's column, the TV's picture */
export function AirportNightPhone({ d, hold, under: under0 }: { d: AirportNightData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? AP_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("ap-full"); return () => document.documentElement.classList.remove("ap-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ap-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><AirportNight d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="ap-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><AirportNight d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"ap-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="ap-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
