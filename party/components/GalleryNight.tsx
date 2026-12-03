"use client";
/* WHAT DO YOU SEE?, THE RESULT: OPENING NIGHT AT THE GALLERY (3 Dec, the owner's pick: option 2, with the owner's fixes
   the same day: the spotlights' light "too much like a triangle. like a perfect shape and not very natural", so each
   is a soft cone, its edges and its top fading, its pool of light round on the wall; "the places for all like 1st 2nd
   etc"; "the score in green with a +"; 8 seconds at most, from the start to the points landing).
   A dark art gallery on its opening night: charcoal walls in panels, a lighting track along the ceiling, a parquet
   floor with a shine. Each team has its own wall, its name lettered on it, the pictures it got hanging there in gold
   frames (the real pictures; one the result can't name hangs as a dark canvas). The mascots (the game's own drawings)
   stand under their walls, a glass of champagne in hand. One by one the spotlights clunk on, one a picture, and the
   number on each wall counts up (green, with a "+": 2 teams, the pictures it got; 3 to 8, its points). Then the press
   arrive: camera flashes, each team's place goes up on its wall (1st, 2nd…), the 1st rosette is pinned on the
   winner's, the winner raises its glass, and each team's points fly into its total in the game's own header
   (lib/galleryNight.ts: the clock).
   Nothing in front of a mascot is in its team's colour: the glass clear with gold champagne, the floor wood; a team's
   colour only in its name, up on its wall. It never draws scores of its own: it sits under the game's real header
   (the TV's, 2 teams or 3 to 8; with no TV, the phone's own). The TV keeps the bottom strip clear for the game's
   walk-on celebration. With a TV: on the TV while the result is up. With no TV: on every phone, then the phone's
   result. Every setup, 2 to 8 teams (a phone upright with 5 or more: the walls narrow, each team's letter for its
   name, as the phone's header shows them); held sideways, the TV's picture. Never skipped. Motion off: the last
   picture, still. Only transform and opacity move. */
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/gallery-night.css";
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
import { glPlan, glSecs, type GalleryNightData } from "@/lib/galleryNight";
export { galleryOfMany, galleryOfTwo, type GalleryNightData } from "@/lib/galleryNight";

/* THE ONE SWITCH (as the other result scenes): true, under the game's header; false, the whole screen */
export const GL_UNDER = true;

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const px = (v: number) => N(v) + "px";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LETTERS = "ABCDEFGH";
/* (the bottom strip of the TV kept clear for the game's walk-on celebration, components/Mascot.tsx MascotParade) */
const WALK_ROOM = 96;

type Z = { m: number; name: number; v: number; plc: number; f: number };
type Fr = { x: number; y: number; i: number };
type Geo = { cw: number; trackY: number; floorY: number; Z: Z; mH: number; F: number; areaTop: number; areaBot: number; labTop: number; walls: Fr[][]; cols: number; letters: boolean };

function geo(W: number, H: number, d: GalleryNightData, up: boolean): Geo {
  const k = d.teams.length, two = k === 2, cw = W / k;
  const f = up ? 1 : clamp(H / 577, 0.72, 1.08);
  const letters = up && k > 4;
  const Z: Z = up ? (two ? { m: 92, name: 13, v: 28, plc: 12, f } : k <= 4 ? { m: 60, name: 10.5, v: 21, plc: 10, f } : { m: 40, name: 12, v: 15, plc: 8.5, f })
    : two ? { m: 116 * f, name: 20 * f, v: 40 * f, plc: 17 * f, f } : k <= 4 ? { m: 92 * f, name: 15 * f, v: 32 * f, plc: 14 * f, f } : { m: 70 * f, name: 11 * f, v: 25 * f, plc: 12 * f, f };
  const trackY = up ? 8 : 12 * f, floorY = up ? H * 0.88 : H - WALK_ROOM - 6 * f;
  const mH = (Z.m * 128) / 112, labH = Z.name * 1.35 + Z.v * 1.05 + Z.plc * 1.5;
  const cols = two ? (up ? 2 : 4) : up ? 1 : 2;
  const maxN = Math.max(1, ...d.frames), rowsMax = Math.ceil(maxN / cols);
  const areaTop = trackY + (up ? 24 : 40 * f), labTop = floorY - mH * 0.92 - labH - (up ? 6 : 12 * f), areaBot = labTop - (up ? 6 : 10 * f);
  const gap = up ? 5 : two ? 14 * f : 8 * f;
  const F = Math.max(14, Math.min((cw * 0.9 - gap * (cols - 1)) / cols, (areaBot - areaTop - gap * (rowsMax - 1)) / rowsMax, two ? 150 * f : 96 * f));
  const walls = d.frames.map((n, t) => {
    const cx = cw * (t + 0.5), rows = Math.ceil(n / cols), gh = rows * F + (rows - 1) * gap, gy = areaTop + (areaBot - areaTop - gh) / 2, out: Fr[] = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
      out.push({ x: cx - (inRow * F + (inRow - 1) * gap) / 2 + c * (F + gap) + F / 2, y: gy + r * (F + gap) + F / 2, i }); }
    return out; });
  return { cw, trackY, floorY, Z, mH, F, areaTop, areaBot, labTop, walls, cols, letters };
}

/* the room, one still picture: the charcoal walls and a panel for each team, the skirting, the parquet floor in
   perspective with its shine, the lighting track and its lamps along the ceiling */
function Room({ W, H, top, g, k, id }: { W: number; H: number; top: number; g: Geo; k: number; id: string }) {
  const BH = top + H, fy = top + g.floorY, up = g.Z.f === 1 && W < 500, f = g.Z.f;
  const panels: ReactNode[] = [], parq: ReactNode[] = [];
  for (let t = 0; t < k; t++) panels.push(<rect key={t} x={N(g.cw * t + g.cw * 0.04)} y={N(top + g.trackY + 14)} width={N(g.cw * 0.92)} height={N(g.floorY - g.trackY - 30)} fill="#2c2b31" stroke="#38363e" strokeWidth="2" />);
  const nl = up ? 18 : 40;
  for (let i = 0; i < nl; i++) { const x0 = (i / nl) * W * 1.6 - W * 0.3; parq.push(<path key={"v" + i} d={`M${N(W / 2 + (x0 - W / 2) * 0.55)} ${N(fy)} L${N(x0)} ${N(BH)}`} stroke="#3a2412" strokeWidth="1.2" opacity=".55" />); }
  for (let r = 1; r < 6; r++) { const y = fy + (BH - fy) * (r / 6) ** 1.3; parq.push(<path key={"h" + r} d={`M0 ${N(y)} L${N(W)} ${N(y)}`} stroke="#3a2412" strokeWidth="1" opacity=".4" />); }
  return (
    <svg className="gl-room" width={N(W)} height={N(BH)} viewBox={`0 0 ${N(W)} ${N(BH)}`} aria-hidden>
      <defs>
        <linearGradient id={id + "w"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a191e" /><stop offset="1" stopColor="#2a2930" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5a3a1e" /><stop offset="1" stopColor="#8a5a2e" /></linearGradient>
        <linearGradient id={id + "s"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={N(W)} height={N(BH)} fill={`url(#${id}w)`} />{panels}
      <rect x="0" y={N(fy - (up ? 6 : 10 * f))} width={N(W)} height={up ? 6 : 10 * f} fill="#121115" />
      <rect x="0" y={N(fy)} width={N(W)} height={N(BH - fy)} fill={`url(#${id}f)`} />{parq}
      <rect x="0" y={N(fy)} width={N(W)} height={N((BH - fy) * 0.6)} fill={`url(#${id}s)`} />
    </svg>);
}

/* a champagne flute in the mascot's hand (clear glass, gold champagne, its bubbles), drawn in the mascot */
const Glass = () => (
  <g className="gl-glass"><path d="M92 40 L102 40 L100 58 Q97 64 97 66 L97 80 L92 82 L102 82 L97 80" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.85)" strokeWidth="1.4" />
    <path d="M92.8 46 L101.2 46 L100 58 Q97 63 94 58 Z" fill="#f0c95a" />
    <circle className="gl-bub" cx="96" cy="54" r="1" fill="#fff" style={{ ["--dl" as string]: "-.3s" } as CSSProperties} /><circle className="gl-bub" cx="98" cy="56" r=".8" fill="#fff" style={{ ["--dl" as string]: "-.8s" } as CSSProperties} /></g>);

/* the 1st rosette: navy and gold, its tails, "1st" in the middle */
const Rosette = ({ s }: { s: number }) => (
  <svg width={N(s)} height={N(s * 1.4)} viewBox="0 0 60 84" style={{ overflow: "visible" }} aria-hidden>
    <path d="M22 40 L12 82 L22 74 L28 84 L32 42 Z M38 40 L48 82 L38 74 L32 84 L28 42 Z" fill="#1f3a8a" />
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={N(30 + Math.cos(a) * 22)} cy={N(30 + Math.sin(a) * 22)} r="8" fill="#2a4fb8" />; })}
    <circle cx="30" cy="30" r="21" fill="#1f3a8a" stroke="#e9c86a" strokeWidth="2.5" />
    <text x="30" y="36.5" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="17" fill="#fff">1st</text>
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
export function GalleryNight({ d, W, H, top = 0, up = false, sound, hold, sky, aim }: { d: GalleryNightData; W: number; H: number; top?: number; up?: boolean;
  sound?: boolean; hold?: boolean; sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const id = "gl" + useId().replace(/[^a-zA-Z0-9]/g, ""), picks = useMascotPicks();
  const T = d.teams, k = T.length, two = k === 2, P = glPlan(d);
  const g = useMemo(() => geo(W, H, d, up), [W, H, d, up]);
  const { Z, F, cw } = g, f = Z.f;
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  const now = useNow([P.fin], still);
  const best = Math.min(...d.places.filter((_, t) => d.award[t] > 0), 99);
  const champs = T.map((_, t) => t).filter((t) => d.award[t] > 0 && d.places[t] === best);
  const moodOf = (t: number): Mood => (now < P.fin ? "idle" : champs.includes(t) ? "yay" : d.award[t] > 0 ? "idle" : "wrong");
  const fmt = (n: number) => (n > 0 ? "+" + n : String(n));

  /* each wall's number, counting up as its spotlights come on (written in place) */
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    if (still) return;
    const ts: number[] = [];
    T.forEach((_, t) => {
      const n = d.frames[t], el = () => nums.current[t];
      const set = (v: number) => { const e = el(); if (!e) return; e.textContent = fmt(v); e.classList.toggle("up", v > 0); e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); };
      if (!n) { ts.push(window.setTimeout(() => set(d.num[t]), (P.s0 + 0.4) * 1000)); return; }
      for (let i = 0; i < n; i++) ts.push(window.setTimeout(() => set(two ? Math.min(d.num[t], i + 1) : Math.round((d.num[t] * (i + 1)) / n)), P.lightAt(t, i) * 1000));
      ts.push(window.setTimeout(() => set(d.num[t]), P.fin * 1000));
    });
    return () => ts.forEach(clearTimeout);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* the sounds: a spotlight clunking on (a few), the camera flashes, the 1st rosette, the applause, the points */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const ts: number[] = [], at = (s: number, fn: () => void) => ts.push(window.setTimeout(() => { try { fn(); } catch { /* no audio */ } }, s * 1000));
    hush(["s-point"], P.end * 1000);
    const clicks = new Set<number>(); T.forEach((_, t) => g.walls[t].forEach((_, i) => { if (t === 0 || i === 0) clicks.add(N(P.lightAt(t, i))); }));
    [...clicks].sort((a, b) => a - b).filter((x, i, a) => i === 0 || x - a[i - 1] > 0.12).forEach((x) => at(x, () => Snd.click()));
    at(P.fin - 0.1, () => playSound("flashbulbs", 0, 0.8));
    at(P.fin, () => Snd.win());
    at(P.fin + 0.1, () => playSound("applause", 0, 0.7));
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

  /* where each team's points fly from (its number on its wall) and to (its total in the game's own header) */
  const root = useRef<HTMLDivElement>(null);
  const [aimAt, setAimAt] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    if (still || !sky) return;
    const measure = () => { const stg = root.current; if (!stg) return; const r = sky.getBoundingClientRect(), kk = r.width / (sky.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {}, u = stg.getBoundingClientRect().width / (stg.offsetWidth || 1);
      P.order.forEach((t) => { const a = stg.querySelector(`[data-gl-num="${t}"]`)?.getBoundingClientRect(), b = aim?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / kk, y0 = (a.top + a.height / 2 - r.top) / kk, x1 = (b.left + b.width / 2 - r.left) / kk, y1 = (b.top + b.height / 2 - r.top) / kk;
        out[t] = { ["--x0" as string]: px(x0), ["--y0" as string]: px(y0), ["--x1" as string]: px(x1), ["--y1" as string]: px(y1), ["--mx" as string]: px(x0 + (x1 - x0) * 0.3), ["--my" as string]: px(y0 + (y1 - y0) * 0.72),
          ["--fu" as string]: px((up ? 1.1 : two ? 1.25 : 1) * u * (up ? 1 : f)) }; });
      setAimAt(out); };
    const t = window.setTimeout(measure, Math.max(0, P.fly - 0.2) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [still, sky, W, H]);   // eslint-disable-line react-hooks/exhaustive-deps

  const label = [...T.keys()].sort((a, b) => d.places[a] - d.places[b] || a - b).map((t) => `${place(d.places[t])} ${T[t].name}, ${fmt(d.num[t])}, +${d.award[t]}`).join("; ");
  const cls = "gl" + (up ? " up" : " wide") + (two ? " two" : " many") + (still ? " still" : "");
  const fly = still || !sky ? null : createPortal(
    <div className="gl-sky" aria-hidden>{P.order.map((t, n) => (
      <div key={t} className={"gl-fly" + (n === 0 ? " big" : "") + (aimAt[t] ? "" : " wait")} style={{ ["--at" as string]: S(P.flyAt(n)), ["--dur" as string]: S(P.ride), ...aimAt[t] } as CSSProperties}>
        <b>+{d.award[t]}</b><i className="gl-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>))}</div>, sky);

  /* the lamps on the track: one over each picture, the rest spaced along it */
  const lampW = up ? 8 : 14 * f, lampH = up ? 9 : 15 * f;
  const lampXs = g.walls.flat().map((fr) => fr.x);
  const spare = Array.from({ length: k * (two ? 2 : 1) }, (_, i) => ((i + 0.5) / (k * (two ? 2 : 1))) * W).filter((x) => lampXs.every((y) => Math.abs(x - y) > lampW * 2));
  /* a beam: a soft cone from its lamp down to its picture, its sides curving out, fading at its edges and at its top */
  const beam = (fr: Fr, t: number) => {
    const x0 = fr.x, y0 = g.trackY + lampH * 0.9, y1 = fr.y + F * 0.62, h = y1 - y0, wb = F * 1.75, wt = lampW * 0.7, w = wb + 4;
    const c = w / 2, path = `M${N(c - wt / 2)} 0 L${N(c + wt / 2)} 0 Q${N(c + wb * 0.32)} ${N(h * 0.55)} ${N(c + wb / 2)} ${N(h)} Q${N(c)} ${N(h + F * 0.16)} ${N(c - wb / 2)} ${N(h)} Q${N(c - wb * 0.32)} ${N(h * 0.55)} ${N(c - wt / 2)} 0 Z`;
    return (
      <svg key={"b" + t + "-" + fr.i} className="gl-beam" width={N(w)} height={N(h + F * 0.2)} viewBox={`0 0 ${N(w)} ${N(h + F * 0.2)}`} aria-hidden
        style={{ left: px(x0 - c), top: px(y0), ["--at" as string]: S(P.lightAt(t, fr.i)) } as CSSProperties}>
        <path d={path} fill={`url(#${id}bx)`} mask={`url(#${id}bm)`} />
      </svg>);
  };

  return (
    <div ref={root} className={cls} style={{ width: px(W), height: px(top + H), ["--fin" as string]: S(P.fin) } as CSSProperties} role="img" aria-label={label}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><defs>
        {/* (the beam's light: brightest down its middle, gone at its edges; and faint at the lamp, fuller on the wall) */}
        <linearGradient id={id + "bx"} x1="0" x2="1"><stop offset="0" stopColor="#ffe9bf" stopOpacity="0" /><stop offset=".22" stopColor="#ffe9bf" stopOpacity=".2" />
          <stop offset=".5" stopColor="#fff1d0" stopOpacity=".42" /><stop offset=".78" stopColor="#ffe9bf" stopOpacity=".2" /><stop offset="1" stopColor="#ffe9bf" stopOpacity="0" /></linearGradient>
        <linearGradient id={id + "by"} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".15" /><stop offset=".35" stopColor="#fff" stopOpacity=".55" /><stop offset=".9" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity=".4" /></linearGradient>
        <mask id={id + "bm"} maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill={`url(#${id}by)`} /></mask>
      </defs></svg>
      <Room W={W} H={H} top={top} g={g} k={k} id={id + "r"} />
      <div className="gl-act" style={{ top: px(top), width: px(W), height: px(H) }}>
        {/* the pools of light on the wall behind each picture, round and soft */}
        {g.walls.map((w, t) => w.map((fr) => <div key={"p" + t + "-" + fr.i} className="gl-pool" style={{ left: px(fr.x - F * 0.95), top: px(fr.y - F * 0.9), width: px(F * 1.9), height: px(F * 1.9), ["--at" as string]: S(P.lightAt(t, fr.i)) } as CSSProperties} />))}
        {/* the frames: gold, a cream mat, the picture (dark until its light comes on) */}
        {g.walls.map((w, t) => w.map((fr) => { const b = Math.max(2, F * 0.07), mat = F * 0.09, pic = d.got[t]?.[fr.i], inner = F - 2 * (b + mat);
          return (
            <div key={"f" + t + "-" + fr.i} className="gl-fr" style={{ left: px(fr.x - F / 2), top: px(fr.y - F / 2), width: px(F), height: px(F), ["--at" as string]: S(P.lightAt(t, fr.i)) } as CSSProperties}>
              <i style={{ inset: px(b) }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {pic ? <img src={`/see/${pic}-s.jpg`} alt="" decoding="async" style={{ left: px(b + mat), top: px(b + mat), width: px(inner), height: px(inner) }} />
                : <span className="bl" style={{ left: px(b + mat), top: px(b + mat), width: px(inner), height: px(inner) }} />}
              <span className="gl-dim" /></div>); }))}
        {/* each wall's name, its number counting up, and its place once the press are in */}
        {T.map((tm, t) => { const cx = cw * (t + 0.5);
          return (
            <div key={"l" + t} className="gl-lab" style={{ left: px(cx), top: px(g.labTop), width: px(cw - 8) } as CSSProperties}>
              <div className="n" style={{ fontSize: px(Z.name), color: tm.color }}>{g.letters ? <span>{LETTERS[t]}</span> : <FitLine min={0.5} style={{ color: tm.color }}><bdi>{tm.name}</bdi></FitLine>}</div>
              <span ref={(e) => { nums.current[t] = e; }} className={"v" + (still && d.num[t] > 0 ? " up" : "")} data-gl-num={t} style={{ fontSize: px(Z.v) }}>{still ? fmt(d.num[t]) : "0"}</span>
              <span className={"p" + (d.places[t] === best && d.award[t] > 0 ? " first" : "")} style={{ fontSize: px(Z.plc) }}>{place(d.places[t])}</span>
            </div>); })}
        {/* the lighting track and its lamps */}
        <svg className="gl-track" width={N(W)} height={N(g.trackY + lampH + 12)} viewBox={`0 0 ${N(W)} ${N(g.trackY + lampH + 12)}`} aria-hidden>
          <rect x="0" y={N(g.trackY - 2)} width={N(W)} height="4" fill="#0c0c10" />
          {[...lampXs, ...spare].map((x, i) => <g key={i}><path d={`M${N(x)} ${N(g.trackY)} l0 ${N(lampH * 0.4)}`} stroke="#111" strokeWidth="2" />
            <rect x={N(x - lampW / 2)} y={N(g.trackY + lampH * 0.35)} width={N(lampW)} height={N(lampH)} rx="3" fill="#101014" /></g>)}
        </svg>
        {/* the beams, one a picture, clunking on */}
        {g.walls.map((w, t) => w.map((fr) => beam(fr, t)))}
        {/* the winner's wall glows as the press arrive */}
        {champs.map((t) => <div key={"g" + t} className="gl-glow" style={{ left: px(cw * t), width: px(cw), top: 0, height: px(H) }} />)}
        {/* the mascots under their walls, a glass of champagne in hand; the winner's raised */}
        {T.map((tm, t) => { const cx = cw * (t + 0.5);
          return (<div key={"m" + t} className={"gl-m" + (champs.includes(t) ? " win" : "")} style={{ left: px(cx - Z.m / 2), top: px(g.floorY - g.mH * 0.92), width: px(Z.m), ["--at" as string]: S(0.1 + t * 0.05), ["--gx" as string]: px((t % 2 ? 1 : -1) * Z.m * 0.4) } as CSSProperties}>
            <Mascot kind={mascotOf(picks, t)} color={tm.color} mood={moodOf(t)} size={0} delay={t * 0.37} wear={<Glass />} /></div>); })}
        {/* the 1st rosette on the winner's wall, by its pictures */}
        {/* (beside its number; on a phone upright with 5 or more teams, where the walls are narrow, over its pictures) */}
        {champs.map((t) => { const w = g.walls[t], rs = up ? (two ? 40 : k > 4 ? 22 : 30) : two ? 66 * f : 44 * f, cx = cw * (t + 0.5);
          const topY = w.length ? Math.min(...w.map((fr) => fr.y)) - F / 2 : g.areaBot, numY = g.labTop + Z.name * 1.35 + Z.v * 0.55;
          const side = !(up && k > 4);
          const rx = side ? Math.min(W - rs * 0.55, cx + Z.v * 0.75 + rs * 0.5) : cx, ry = side ? numY - rs * 0.5 : Math.max(g.areaTop - 14, topY - rs * 1.5);
          return <div key={"r" + t} className="gl-rose" style={{ left: px(rx), top: px(ry) }}><Rosette s={rs} /></div>; })}
      </div>
      {/* the press: camera flashes */}
      <div className="gl-press" aria-hidden>{Array.from({ length: up ? 5 : 9 }, (_, i) => (
        <i key={i} style={{ left: px(rnd(i + 80) * W - 60), top: px(top + H * (0.55 + rnd(i + 81) * 0.4) - 60), ["--at" as string]: S(P.fin - 0.15 + i * 0.13) } as CSSProperties} />))}</div>
      {fly}
    </div>);
}

/* ---------- where it goes (as the other result scenes) ---------- */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const fn = () => setW(window.innerWidth > window.innerHeight * 1.15); fn(); window.addEventListener("resize", fn); return () => window.removeEventListener("resize", fn); }, []);
  return w;
}

export function GalleryNightTv({ d, sound, hold, under: under0 }: { d: GalleryNightData; sound?: boolean; hold?: boolean; under?: boolean }) {
  const way = useContext(SktWay), under = under0 ?? way ?? GL_UNDER;
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => { if (!stage) return; stage.classList.add("gl-on"); if (!under) stage.classList.add("gl-full"); return () => stage.classList.remove("gl-on", "gl-full"); }, [stage, under]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), glSecs(d) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("galleryNight", busy && !hold);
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
    <div className={"gl-tvw" + (under ? "" : " full")} style={{ top: under ? top : 0 }}>
      <GalleryNight d={d} W={SW} H={SH - top} top={under ? 0 : top} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

export function useGalleryNightShow(id: string | null, on: boolean, d: GalleryNightData | null): SceneShow {
  const secs = d ? glSecs(d) + 0.3 : 0;
  return useSceneShow("galleryNight", "qmb-gl:", id, on, secs);
}
export function useGalleryNextHold(key: string | null, d: GalleryNightData | null) {
  return useRevealHold(d ? key : null, d ? glSecs(d) : 0);
}
export function GalleryNightPhone({ d, hold, under: under0 }: { d: GalleryNightData; hold?: boolean; under?: boolean }) {
  const kh = useKeptH();
  const way = useContext(SktWay), under = under0 ?? way ?? GL_UNDER;
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => setSize({ w: el.clientWidth, h: el.clientHeight }); m();
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [box?.top, box?.left, wide]);
  useEffect(() => { if (under) return; document.documentElement.classList.add("gl-full"); return () => document.documentElement.classList.remove("gl-full"); }, [under]);
  let inner: ReactNode = null;
  if (size && size.w > 0 && size.h > 0) {
    const topPx = under ? 0 : box?.top ?? 0;
    if (wide) { const H = kh(wide, clamp((1280 * (size.h - topPx)) / size.w, 440, 1200)), s = Math.min(size.w / 1280, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="gl-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><GalleryNight d={d} W={1280} H={H} top={tp} sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
    else { const H = kh(wide, clamp((360 * (size.h - topPx)) / size.w, 480, 840)), s = Math.min(size.w / 360, (size.h - topPx) / H), tp = topPx / s;
      inner = <div className="gl-sc" style={{ transform: `translate(-50%, 0) scale(${N(s * 1000) / 1000})`, top: 0 }}><GalleryNight d={d} W={360} H={H} top={tp} up sound={!hold} hold={hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>; }
  }
  return (<>
    {box && <div ref={ref} className={"gl-ph" + (wide ? " wide" : "") + (under ? "" : " full")} style={{ top: under ? box.top : 0, left: box.left }}>{inner}</div>}
    {typeof document !== "undefined" && createPortal(<div className="gl-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
