"use client";
/* GUESS THE COCKTAIL OR DISH, THE RESULT: THE COCKTAIL BAR, FULL SCREEN (2 Dec, the owner's pick: option A2, in place
   of the glasses filled to the points). A bar at night, shelves of bottles behind; each team's mascot a bartender in a
   bow tie behind the counter, shaking its shaker: a glass a recipe the team got, an empty coaster for each it missed,
   the chalkboard counting up the recipes it got, "3 of 5" (every setup: the owner, 2 Dec; the game's points are in the
   line under it). Its place and points come up under it as it finishes, the last place first; the winner last: the
   spotlight, the cherry on its last glass, the confetti, "Brainiac Beast +10". Then each team's points fly up into its
   total in the game's own header on top, its mascot riding them (the winner's first and biggest), and the totals roll
   up there as they land (lib/dishBar.ts useDishHold). The owner's changes (2 Dec): no rows of little mascots along the
   top and the bottom; only the winner's mascot comes in at the bottom, shakes its cocktail shaker for a few seconds,
   and leaves. No scores bar of its own: it sits under the game's real header ("Use the headers we currently have
   during the games"), the TV's (2 teams, or 3 to 8), or with no TV the phone's own. The lowest on the left, the winner
   on the right; on a phone with no TV a shelf a team, the winner on top (held sideways, the TV's picture, beside the
   phone's header column). Timing: lib/dishBar.ts.
   With a TV: on the TV, under its header, while the result is up (the phones as before). With no TV: on every phone,
   under its header, for its 6 or 7 seconds, then the phone's result as before. Every setup, 2 to 8 teams. Motion off:
   the last picture, still. */
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "@/app/dish-bar.css";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { motionOff } from "./Marquee";
import { paid, place } from "./many/PartsMany";
import { dishPlan, setDishHold, type DishPlan } from "@/lib/dishBar";
import { MANY_COLORS } from "@/lib/many/logic";
import type { PubMany } from "@/lib/many/view";
import type { Pub } from "@/lib/game";
import { hush, playSound, Snd } from "@/lib/sound";
import { useRevealHold } from "./WatchTv";
import { useShowOn } from "@/lib/showHold";
import { useUnderHeader } from "./NoTv";

export type DishBarData = {
  teams: { name: string; color: string; total: number }[];   // total: the night's, with this game's points in
  got: number[]; of: number; places: number[]; award: number[];   // got of of: the recipes each team got (its chalkboard)
  two: boolean;
  line: { text: string; color: string };
};

/* the facts, from the 3 to 8 team game (and 2 teams' own engine, below): the recipes each team got, this game's points,
   its place, what it adds to the night, and the line the game says today */
export function dishOfMany(pub: PubMany): DishBarData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "dish" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), got: [...S.wins], of: g.of, places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2, line: paid(pub) };
}
export function dishOfTwo(pub: Pub): DishBarData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "dish" || pub.screen !== "dishSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[], names = pub.teams.map((t) => t.name);
  /* (the line as the game says it today: components/TvGame.tsx) */
  const text = w == null ? (award[0] > 0 ? `${award[0]} point${award[0] === 1 ? "" : "s"} each` : "Nobody scores") : `${names[w]} +${award[w]}`;
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), got: [...S.wins], of: m.of,
    places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true, line: { text, color: w == null ? "var(--color-gold)" : MANY_COLORS[w] } };
}

const N = (v: number) => Math.round(v * 100) / 100;
const S = (v: number) => N(v) + "s";
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };

/* a number that counts from one to the other, a step at a time, from at for dur seconds (still: at once) */
function Count({ from, to, at, dur, still }: { from: number; to: number; at: number; dur: number; still: boolean }) {
  const [v, setV] = useState(still ? to : from);
  useEffect(() => {
    if (still) { setV(to); return; }
    setV(from);
    const n = Math.min(Math.abs(to - from), 12), ts: number[] = [];
    for (let i = 1; i <= n; i++) ts.push(window.setTimeout(() => setV(Math.round(from + ((to - from) * i) / n)), (at + (dur * i) / Math.max(1, n)) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [from, to, at, dur, still]);
  return <>{v}</>;
}

/* the back bar: shelves of bottles, lit from under (a phone upright: the dark wall only, its shelves are the rows) */
function BackBar({ upright }: { upright: boolean }) {
  const id = useId().replace(/:/g, ""), W = upright ? 600 : 1600, H = upright ? 1300 : 900, shelves = upright ? [] : [300, 520];
  const cols = ["#7fd6c9", "#ffb347", "#f25c54", "#ffe066", "#9b6bd6", "#5aa9ff", "#ff8fc7", "#c9e265"];
  return (
    <svg className="db-bb" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={"w" + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1424" /><stop offset="1" stopColor="#140a16" /></linearGradient>
        <radialGradient id={"g" + id} cx=".5" cy="0" r=".7"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#w${id})`} />
      {shelves.map((y, j) => {
        const b: ReactNode[] = [];
        for (let x = 20, k = 0; x < W - 20; k++) {
          const w = 22 + rnd(k + j * 40) * 18, h = 60 + rnd(k + 9 + j * 40) * 60, c = cols[(k + j * 3) % 8];
          b.push(<Fragment key={k}><rect x={N(x)} y={N(y - h)} width={N(w)} height={N(h)} rx={N(w * 0.35)} fill={c} opacity=".55" />
            <rect x={N(x + w * 0.35)} y={N(y - h - 18)} width={N(w * 0.3)} height="22" rx="3" fill={c} opacity=".5" />
            <rect x={N(x + w * 0.18)} y={N(y - h + 8)} width={N(w * 0.14)} height={N(h * 0.7)} rx="2" fill="#fff" opacity=".25" /></Fragment>);
          x += w + 10 + rnd(k + 3) * 16;
        }
        return (<g key={y}><rect x="0" y={y} width={W} height="140" fill={`url(#g${id})`} opacity=".9" />{b}
          <rect x="0" y={y} width={W} height="10" fill="#5a3422" /><rect x="0" y={y + 10} width={W} height="4" fill="#ffcf7a" opacity=".7" /></g>);
      })}
    </svg>);
}
/* a cocktail glass, filling with a lemon-yellow drink with a dark edge, never the team's colour (2 Dec, the owner: blue on the
   blue mascot behind it, red on red, the filling couldn't be seen; no team colour is yellow); the winner's last one with a cherry */
const DRINK = "#FFE14A", DRINK_EDGE = "#3a2410";
const Coupe = ({ cherry }: { cherry: boolean }) => (
  <svg viewBox="0 0 40 54" aria-hidden>
    <path className="db-lq" d="M7 9 L33 9 L21.6 23 L18.4 23 Z" fill={DRINK} stroke={DRINK_EDGE} strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M3 6 L37 6 L22 24 L18 24 Z" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.9)" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M20 24 L20 46 M12 47 L28 47" stroke="rgba(255,255,255,.9)" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8 8.5 L14 8.5" stroke="#fff" strokeWidth="1.4" opacity=".7" />
    {cherry && <g className="db-chy"><path d="M28 7 Q30 -2 35 -5" stroke="#3ddc97" strokeWidth="1.6" fill="none" /><circle cx="27" cy="7" r="4.4" fill="#ff3b5c" /><circle cx="25.6" cy="5.6" r="1.2" fill="#fff" opacity=".8" /></g>}
  </svg>);
const Shaker = () => (
  <svg viewBox="0 0 20 44" aria-hidden><rect x="3" y="12" width="14" height="30" rx="3" fill="#cfd5e2" /><rect x="5" y="4" width="10" height="10" rx="2" fill="#e8ecf4" />
    <rect x="7" y="0" width="6" height="5" rx="2" fill="#b9c0d4" /><rect x="5" y="14" width="3" height="26" rx="1.5" fill="#fff" opacity=".7" /></svg>);
/* the bow tie, worn (drawn in the mascot's body, so it moves with it) */
const BOW = <g><path d="M50 90 L38 84 L38 96 Z M50 90 L62 84 L62 96 Z" fill="#c2185b" /><circle cx="50" cy="90" r="3.4" fill="#8e1046" /></g>;

/* the game's own header's total for team t, on this screen: the TV's (2 teams or 3 to 8), or the phone's ("[data-score]"
   with 2 teams, "[data-pscore]" in the 3-8 night's strip) */
export const headerTotal = (scope: ParentNode, t: number) => scope.querySelector(`.hud [data-score="${t}"], .hud [data-pscore="${t}"]`);

/* the moment itself. upright: a phone held upright (the rows); me: this phone's team (its pill under the rows); sky: the
   layer over the whole screen the points fly in (so they reach the header above the moment), aim: where each lands */
export function DishBar({ d, upright, me, hold, sound, sky, aim: aimAt }: { d: DishBarData; upright?: boolean; me?: number | null; hold?: boolean; sound?: boolean;
  sky?: HTMLElement | null; aim?: (t: number) => Element | null }) {
  const picks = useMascotPicks(), T = d.teams, k = T.length, P: DishPlan = dishPlan(d);
  const [still, setStill] = useState(!!hold);
  useEffect(() => { if (motionOff()) setStill(true); }, []);
  /* the winner's mascot, once it has left: gone from the page */
  const [gone, setGone] = useState(!!hold);
  useEffect(() => { if (still) { setGone(true); return; } const t = window.setTimeout(() => setGone(true), (dishPlan(d).out + 0.65) * 1000); return () => clearTimeout(t); }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps
  const root = useRef<HTMLDivElement>(null);
  const lit = (t: number) => d.places[t] === 1 && d.award[t] > 0;
  const champs = T.map((_, t) => t).filter(lit);
  const slots = Math.max(d.of, ...d.got, 1);
  /* the TV: the last place on the left, the winner on the right; upright: the winner on top */
  const order = T.map((_, t) => t).sort((a, b) => (upright ? d.places[a] - d.places[b] : d.places[b] - d.places[a]) || (upright ? a - b : b - a));
  /* the pours' sound, where the game's sounds play: one long pour while the glasses fill */
  /* (2 Dec, the sound map: the result's "game won" as the winner comes up in the spotlight, not under the pours; the
     points' chime as the winner's points land in the header, not 2 s before: the game's own are left out meanwhile) */
  useEffect(() => {
    if (!sound) return;
    if (still) { playSound("win"); return; }
    const top = Math.max(1, ...d.got), long = top * P.beat, ts: number[] = [];
    for (let s = 0; s < long; s += 1.2) ts.push(window.setTimeout(() => playSound("pour"), (P.start + s) * 1000));
    hush(["s-point"], P.end * 1000);
    ts.push(window.setTimeout(() => playSound("win"), P.win * 1000));
    if (d.award.some((a) => a > 0)) ts.push(window.setTimeout(() => { try { Snd.point(true); } catch { /* no audio */ } }, P.winLand * 1000));
    return () => ts.forEach(clearTimeout);
  }, [sound, still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* the header's totals wait while the points are in the air, each rolling up as its own land (lib/dishBar.ts) */
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    setDishHold({ award: [...d.award], until: T.map((_, t) => (d.award[t] > 0 ? t0 + P.land(t) * 1000 : 0)) });
    return () => setDishHold(null);
  }, [still]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* where each "+N" flies from (its points under the team) and to (its total in the game's header on top), measured as
     it goes: in px of the layer it flies in (the sky over the whole screen; else the bar itself); --fu, a hundredth of
     the bar's width, keeps the "+N" the bar's size */
  const [aim, setAim] = useState<Record<number, CSSProperties>>({});
  useLayoutEffect(() => {
    const measure = () => { const st = root.current, L = sky ?? st; if (!st || !L) return; const r = L.getBoundingClientRect(), k = r.width / (L.offsetWidth || r.width) || 1; if (!r.width) return;
      const out: Record<number, CSSProperties> = {};
      T.forEach((_, t) => { const a = st.querySelector(`[data-aw="${t}"]`)?.getBoundingClientRect(), b = aimAt?.(t)?.getBoundingClientRect();
        if (!a || !b || !b.width) return;
        const x0 = (a.left + a.width / 2 - r.left) / k, y0 = (a.top + a.height / 2 - r.top) / k, x1 = (b.left + b.width / 2 - r.left) / k, y1 = (b.top + b.height / 2 - r.top) / k;
        out[t] = { ["--x0" as string]: N(x0) + "px", ["--y0" as string]: N(y0) + "px", ["--x1" as string]: N(x1) + "px", ["--y1" as string]: N(y1) + "px",
          ["--mx" as string]: N(x0 + (x1 - x0) * 0.3) + "px", ["--my" as string]: N(y0 + (y1 - y0) * 0.75) + "px", ["--fu" as string]: N(st.offsetWidth / 100) + "px" }; });
      setAim(out); };
    /* (once the places are up and settled, a beat before they fly; again if the screen changes size) */
    const t = window.setTimeout(measure, still ? 0 : Math.max(0, P.fly - 0.15) * 1000);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [upright, still, sky]);   // eslint-disable-line react-hooks/exhaustive-deps

  const plc = (t: number) => (d.award[t] > 0 ? place(d.places[t]) : "—");
  const aw = (t: number) => <b className={"db-aw" + (d.award[t] > 0 ? "" : " zero")} data-aw={t}>{d.award[t] > 0 ? "+" + d.award[t] : "0"}</b>;
  /* (the recipes it got, "3 of 5", in every setup: the owner, 2 Dec) */
  const chalkNum = (t: number) => <b className="db-num"><Count from={0} to={d.got[t]} at={P.start} dur={Math.max(1, d.got[t]) * P.beat} still={still} /><small> of {d.of}</small></b>;
  const glasses = (t: number) => Array.from({ length: slots }, (_, j) => j < d.got[t]
    ? <i key={j} className="db-g on" style={{ ["--d" as string]: S(P.start + j * P.beat) }}><Coupe cherry={lit(t) && j === d.got[t] - 1} /></i>
    : <i key={j} className="db-g off"><b /></i>);
  const bartender = (t: number, shaker: boolean) => (
    <div className="db-bt"><Mascot kind={mascotOf(picks, t)} color={T[t].color} size={0} delay={t * 0.3} wear={BOW} />{shaker && <div className="db-shk"><Shaker /></div>}</div>);
  const line = <div className="db-line" style={{ ["--c" as string]: d.line.color, ["--at" as string]: S(P.line) } as CSSProperties}><bdi>{d.line.text}</bdi></div>;
  /* each team's points fly up into its total, its mascot riding them, the winner's first and the biggest (drawn from
     the start, so they keep the scene's clock; where from and to is filled in once measured) */
  const fly = still ? null : T.map((_, t) => t).filter((t) => d.award[t] > 0).map((t) => (
    <div key={t} className={"db-fly" + (d.places[t] === 1 ? "" : " sm") + (aim[t] ? "" : " wait")} style={{ ["--c" as string]: T[t].color, ["--at" as string]: S(P.flyOf(t)), ...aim[t] } as CSSProperties} aria-hidden>
      +{d.award[t]}<i className="db-rd"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="yay" size={0} /></i></div>));
  /* (in the sky over the whole screen, header and all; with none, in the bar) */
  const flies = fly && sky ? createPortal(<div className={"db-sky" + (upright ? " up" : "")} aria-hidden>{fly}</div>, sky) : fly;
  /* the winner's mascot (both, tied): in at the bottom, shaking its shaker, then off again */
  const champ = champs.length > 0 && !gone && (
    <div className="db-champw" aria-hidden><div className="db-champ" style={{ ["--at" as string]: S(P.win), ["--out" as string]: S(P.out) } as CSSProperties}>
      {champs.map((t) => <div key={t} className="db-ch"><Mascot kind={mascotOf(picks, t)} color={T[t].color} mood="right" size={0} wear={BOW} /><div className="db-shk"><Shaker /></div></div>)}
    </div></div>);
  const confetti = (
    <div className="db-conf" aria-hidden>{Array.from({ length: upright ? 30 : 40 }, (_, i) => (
      <i key={i} style={{ left: `${(i * 37) % 100}%`, background: [...champs.map((t) => T[t].color), "#f5c518", "#ffe58a", "#ff4d82"][i % (champs.length + 3)],
        ["--d" as string]: S(1.8 + (i % 5) * 0.35), ["--w" as string]: S(P.win + (i % 9) * 0.12) } as CSSProperties} />))}</div>);
  const label = `${d.line.text}. ` + [...order].sort((a, b) => d.places[a] - d.places[b]).map((t) => `${plc(t)} ${T[t].name}, ${d.got[t]} of ${d.of}, ${d.award[t] > 0 ? "+" + d.award[t] : "0"}`).join("; ");
  const cls = "db" + (upright ? " up" : " tv") + (d.two ? " two" : " many") + (still ? " still" : "");

  if (upright) {
    const mine = me != null && me >= 0 && me < k ? me : null, mAw = mine != null ? d.award[mine] : 0;
    return (
      <div ref={root} className={cls} role="img" aria-label={label}>
        <BackBar upright />
        <div className="db-rows">
          {order.map((t) => (
            <div key={t} className={"db-row" + (lit(t) ? " win" : "") + (t === mine ? " me" : "")} style={{ ["--c" as string]: T[t].color, ["--at" as string]: S(P.done(t)), ["--win" as string]: S(P.win), ["--gn" as string]: slots } as CSSProperties}>
              {bartender(t, false)}
              <div className="db-gls">{glasses(t)}</div>
              <div className="db-rt">{chalkNum(t)}<span className="db-nm"><bdi>{T[t].name}</bdi></span>
                <span className="db-pa"><b className="db-plc">{plc(t)}</b> {aw(t)}</span></div>
            </div>))}
        </div>
        <div className="db-foot">{line}
          {mine != null && <div className="db-you" style={{ ["--at" as string]: S(P.done(mine)) } as CSSProperties}>{mAw > 0 ? `Your team: ${place(d.places[mine])} · +${mAw} to the night` : "Your team: no points this game"}</div>}</div>
        {flies}{champ}{confetti}
      </div>);
  }
  /* the TV (and a phone held sideways): a station a team across the bar */
  const sw = 100 / k, u = d.two ? 1 : Math.min(1.3, sw / 12.5), mw = d.two ? 13 : 7.2 * u, gw = (d.two ? 4.6 : 2.05 * u) * Math.min(1, 5 / slots);
  const vars = { ["--u" as string]: N(u), ["--mw" as string]: N(mw) + "cqw", ["--gw" as string]: N(gw) + "cqw", ["--ch" as string]: N(d.two ? 9 : 5.2 * u) + "cqw" } as CSSProperties;
  return (
    <div ref={root} className={cls} style={vars} role="img" aria-label={label}>
      <BackBar upright={false} />
      <div className="db-scn">
        <div className="db-counter" />
        {order.map((t, j) => (
          <div key={t} className={"db-stn" + (lit(t) ? " win" : "")} style={{ ["--x" as string]: N(sw * (j + 0.5)) + "cqw", ["--w" as string]: N(sw) + "cqw", ["--c" as string]: T[t].color,
            ["--at" as string]: S(P.done(t)), ["--win" as string]: S(P.win), ["--b" as string]: S(P.beat), ["--s0" as string]: S(P.start), ["--n" as string]: Math.max(1, d.got[t]) } as CSSProperties}>
            <div className="db-spot" />
            <div className="db-chalk">{chalkNum(t)}</div>
            {bartender(t, true)}
            <div className="db-gls">{glasses(t)}</div>
            <div className="db-cap"><b className={"db-plc" + (lit(t) ? " gold" : "")}>{plc(t)}</b><span className="db-nm"><bdi>{T[t].name}</bdi></span>{aw(t)}</div>
          </div>))}
        {line}
      </div>
      {flies}{champ}{confetti}
    </div>);
}

/* a phone held sideways (wider than tall) gets the TV's picture */
function useWide() {
  const [w, setW] = useState(false);
  useEffect(() => { const f = () => setW(window.innerWidth > window.innerHeight * 1.15); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return w;
}

/* on the TV: under its own header (the game's, 2 teams or 3 to 8: never covered, its totals the ones the points fly into),
   over the rest of the stage, while the result is up */
export function DishBarTv({ d, sound, hold }: { d: DishBarData; sound?: boolean; hold?: boolean }) {
  const [stage, setStage] = useState<HTMLElement | null>(null), [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  /* (what's under it is out of sight meanwhile, the header, the room's reactions and the leaderboard apart) */
  useEffect(() => { if (!stage) return; stage.classList.add("db-on"); return () => stage.classList.remove("db-on"); }, [stage]);
  /* (until its points are in the totals, nothing moves the TV on: lib/showHold.ts, as useDishNextHold on the phones) */
  const [busy, setBusy] = useState(true);
  useEffect(() => { const t = window.setTimeout(() => setBusy(false), (dishPlan(d).counted + 0.3) * 1000); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("dishBar", busy);
  /* where the header ends, in the stage's own pixels (again if it changes height) */
  useLayoutEffect(() => {
    if (!stage) return;
    const bar = stage.querySelector<HTMLElement>(".hud");
    const m = () => { const s = stage.getBoundingClientRect(), k = s.height / (stage.offsetHeight || s.height) || 1; setTop(bar ? Math.max(0, Math.round((bar.getBoundingClientRect().bottom - s.top) / k)) : 0); };
    m(); if (!bar || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(m); ro.observe(bar); return () => ro.disconnect();
  }, [stage]);
  return <span ref={setAnchor} hidden>{stage && top != null && createPortal(<div className="db-tvw" style={{ top }}><DishBar d={d} sound={sound} hold={hold} sky={stage} aim={(t) => headerTotal(stage, t)} /></div>, stage)}</span>;
}

/* with no TV, on every phone, the whole screen: once per result on each phone (a reload doesn't play it again), for
   its length, then the phone's result as before (the sound only on the phone running the game: lib/sound.ts) */
export function useDishBarShow(id: string | null, on: boolean, d: DishBarData | null) {
  const [show, setShow] = useState(false);
  const secs = d ? dishPlan(d).end + 0.4 : 0;   // (about 7 s)
  useLayoutEffect(() => {
    if (!on) { setShow(false); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem("qmb-db:" + id) === "1"; sessionStorage.setItem("qmb-db:" + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = window.setTimeout(() => setShow(false), secs * 1000);
    return () => clearTimeout(t);
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn("dishBar", show);   // (never cut short: lib/showHold.ts)
  return show;
}
/* with a TV, the Next on the result (the host's; with no host, the captain's) waits until the bar's points have landed
   in the totals, so a tap can't cut the winner's moment short (2 Dec: a Next 2 s in had the TV move on with the
   glasses still pouring). With no TV nothing waits here: the bar covers every phone, Next and all, for its length.
   key: this result (a new key, a new wait); d null: nothing to wait for */
export function useDishNextHold(key: string | null, d: DishBarData | null) {
  return useRevealHold(d ? key : null, d ? dishPlan(d).counted + 0.3 : 0);
}
/* with no TV: under the phone's own header (your name, the room, the scores bar: never covered, its totals the ones
   the points fly into); held sideways, beside the header's column, the TV's picture */
export function DishBarPhone({ d, me, hold }: { d: DishBarData; me?: number | null; hold?: boolean }) {
  const wide = useWide(), box = useUnderHeader(wide), [sky, setSky] = useState<HTMLDivElement | null>(null);
  /* (upright: as tall as the screen under the header allows, the rows the bar needs) */
  const k = d.teams.length, rat = Math.max(1.3, (k * (d.two ? 24 : 16.6) + (k - 1) * (d.two ? 1.4 : 1.2) + 4.8 + 50) / 100);
  return (<>
    {box && <div className={"db-ph" + (wide ? " wide" : "")} style={{ top: box.top, left: box.left, ["--rat" as string]: rat } as CSSProperties}>
      {wide ? <div className="db-fr"><DishBar d={d} me={me} hold={hold} sound={!hold} sky={sky} aim={(t) => headerTotal(document, t)} /></div>
        : <DishBar d={d} upright me={me} hold={hold} sound={!hold} sky={sky} aim={(t) => headerTotal(document, t)} />}</div>}
    {typeof document !== "undefined" && createPortal(<div className="db-skyl" ref={setSky} aria-hidden />, document.body)}
  </>);
}
