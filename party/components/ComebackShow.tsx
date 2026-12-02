"use client";
/* THE COMEBACK'S MONTAGE (2 Dec, the owner's pick: option C, the training montage). About 5 seconds before the
   Comeback's announcement, once a night, every setup:
   - 0.15 s, 1.05 s, 1.95 s: three comic panels slam in, one after the other: lifting a barbell with question marks on
     the weights, skipping rope, punching a bag, a sweatband on the head. Each team in it gets its own panel (one team:
     all three are that team's; more than three: they share them, side by side).
   - 2.9 s: the panels fly off; the sun comes up behind a flight of steps; the team(s) in it crouch and bound up them (a
     real jump, under gravity; the side ones hop straight up onto their own step), arms in the air on top, hopping for
     joy. 3.3 s: THE COMEBACK. 3.4 s: the leaders peek up from the bottom corners, sweating.
   - 4.8 s: it fades, and today's announcement comes up as it is (components/Comeback.tsx).
   The sound, where the game's sound plays (the TV; with no TV, the phone running the game): the MC's "It's comeback
   time!" as the title lands; the announcement's own line (lib/mcLines.ts, pool comeback) waits until the montage is
   done (lib/mcVoice.ts, mcHold).
   With a TV: on the TV, under its score bar (the bar is never covered). With no TV: on every phone, the whole screen.
   Once a night on each screen (a reload doesn't play it again). Motion off: the last picture, still. */
import "./ComebackShow.css";
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Mascot, MascotPicks, mascotBody, mascotOf, useMascotPicks } from "./Mascot";
import { motionOff } from "./Marquee";
import { OpeningHold } from "./Opening";
import { COMEBACK_TITLE } from "@/lib/comeback";
import { cuePlay, mcHold, mcPlay } from "@/lib/mcVoice";
import { afterShowsNow, useShowOn } from "@/lib/showHold";

export const CB_SHOW_MS = 5200;
const TITLE_AT = 3300;
export type CbsTeam = { name: string; color: string };

/* true while the montage is on: from the Comeback's announcement first coming up, once a night on this screen (and not
   while something else covers the screen) */
export function useComebackShow(id: string | null | undefined, on: boolean) {
  const [show, setShow] = useState(false), hold = useContext(OpeningHold);
  useLayoutEffect(() => {
    if (!on || !id || hold) return;
    let seen = false;
    try { seen = sessionStorage.getItem("qmb-cb:" + id) === "1"; } catch { /* fine: it plays */ }
    if (seen) return;
    /* (once the leaderboard at this intro, and the twerk after it, have gone: where half-time was, the night's halfway
       point, without it: the owner, 2 Dec night) */
    let t = 0, live = true;
    afterShowsNow(() => { if (!live) return; try { sessionStorage.setItem("qmb-cb:" + id, "1"); } catch { /* fine */ } setShow(true); mcHold(CB_SHOW_MS); t = window.setTimeout(() => setShow(false), CB_SHOW_MS); });
    return () => { live = false; clearTimeout(t); };
  }, [on, id, hold]);
  useShowOn("comeback", show);   // (never cut short: lib/showHold.ts)
  return show;
}

/* ---- the drawing (all sizes in cqw of its frame: the TV's frame is 100 by 48.75, under the score bar; a phone's 100
   by 204.67; tops are measured from the frame's top, everything else from its bottom) ---- */
type Kind = "tv2" | "tvm" | "phone";
const TOP: Record<Kind, number> = { tv2: 7.5, tvm: 7.5, phone: 12 };
const hgt = (w: number) => (w * 128) / 112;
const r2 = (v: number) => +v.toFixed(2);
const FEET = 0.055;
/* the sweatband's height and the knot's place, for each of the eight bodies */
const BY = [30, 30, 32, 30, 30, 31, 26, 31], TX = [80, 80, 82, 78, 76, 88, 74, 80];

function Band({ kind, uid }: { kind: number; uid: string }) {
  const k = ((kind % 8) + 8) % 8, y = BY[k], x = TX[k], id = "cbsBand" + uid;
  return (<>
    <clipPath id={id}><path d={mascotBody(kind)} /></clipPath>
    <g className="band"><g clipPath={`url(#${id})`}><rect x="0" y={y} width="100" height="7" fill="#fbf3dc" /><rect x="0" y={y + 2.6} width="100" height="1.8" fill="#f5c518" /></g>
      <path d={`M${x} ${y + 2.5} L${x + 14} ${y - 4} L${x + 12} ${y + 2.5} Z M${x} ${y + 4.5} L${x + 13} ${y + 11} L${x + 9} ${y + 4.5} Z`} fill="#fbf3dc" /></g>
  </>);
}
/* the props, in the mascot's own coordinates */
const BARBELL = <g className="bb"><rect x="-20" y="80" width="140" height="5" rx="2" fill="#c9ced8" />
  {[-10, 110].map((x) => <g key={x}><rect x={x - 7} y="64" width="14" height="37" rx="3" fill="#2a2d44" stroke="#f5c518" strokeWidth="2" /><text x={x} y="88" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="15" fill="#f5c518">?</text></g>)}</g>;
const ROPE = <><path className="jr" d="M11 82 C-4 -30 104 -30 89 82" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" /><rect x="6" y="76" width="9" height="13" rx="3" fill="#ff3b4e" /><rect x="85" y="76" width="9" height="13" rx="3" fill="#ff3b4e" /></>;
const GLOVE = (dark: string) => <><g className="garm"><ellipse cx="89" cy="70" rx="6" ry="11" fill={dark} /><circle cx="90" cy="84" r="9" fill="#e8343f" stroke="#8a1424" strokeWidth="1.5" /><path d="M84 80 q3 -3 7 -1" fill="none" stroke="#ff8a92" strokeWidth="2" strokeLinecap="round" /></g>
  <circle cx="13" cy="80" r="8" fill="#e8343f" stroke="#8a1424" strokeWidth="1.5" /></>;
const ARMS_UP = (dark: string) => <g className="vup" fill={dark}><ellipse cx="5" cy="42" rx="6.5" ry="12.5" transform="rotate(-28 5 42)" /><ellipse cx="95" cy="42" rx="6.5" ry="12.5" transform="rotate(28 95 42)" /></g>;
const STRAIN = <g className="strain" fill="none" stroke="#15172a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M31 46 L43 52.5 L31 59" /><path d="M69 46 L57 52.5 L69 59" />
  <rect x="39" y="67" width="22" height="10" rx="3.5" fill="#fff" strokeWidth="2.6" /><path d="M39.5 72 H60.5 M46.3 67.5 V76.5 M53.7 67.5 V76.5" strokeWidth="1.6" /></g>;
const SWEAT = <g className="swt"><path className="sw1" d="M18 28 q4 7 0 10 q-4 -3 0 -10z" fill="#9fdcff" /><path className="sw2" d="M84 24 q4 7 0 10 q-4 -3 0 -10z" fill="#9fdcff" /></g>;
/* the team's colour, darker (as the mascot's arms) */
function dark(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16); if (!Number.isFinite(n)) return hex;
  const m = (c: number) => Math.round(c * 0.65); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

/* the steps, and where each team in it ends up: [x, step (-1: the floor in front), width] */
type Steps = { y: number; h: number; w: number[]; front: number };
const STEPS: Record<Kind, Steps> = { phone: { y: 7, h: 10.5, w: [96, 78, 60, 44], front: 3 }, tv2: { y: 2.6, h: 3.2, w: [46, 38, 30, 22], front: 1.3 }, tvm: { y: 2.6, h: 3.4, w: [48, 40, 32, 22], front: 1.3 } };
function slots(kind: Kind, m: number): [number, number, number][] {
  if (kind === "tv2") return [[50, 3, 18], [36.5, 1, 14], [63.5, 1, 14]].slice(0, m) as [number, number, number][];
  if (kind === "tvm") return (m <= 3 ? [[50, 3, 14], [36.5, 1, 12], [63.5, 1, 12]]
    : [[50, 3, 12], [38, 1, 10], [62, 1, 10], [27, 0, 10], [73, 0, 10], [16, -1, 10], [84, -1, 10]]).slice(0, m) as [number, number, number][];
  return (m <= 3 ? [[50, 3, 36], [17, 0, 28], [83, 0, 28]]
    : [[50, 3, 26], [27, 2, 22], [73, 2, 22], [12, 1, 22], [88, 1, 22], [38, -1, 22], [62, -1, 22]]).slice(0, m) as [number, number, number][];
}
/* the leaders peeking up from the bottom: [x, y, width] */
function peekSlots(kind: Kind, L: number): [number, number, number][] {
  if (kind === "phone") return L <= 5 ? [9, 91, 27, 73, 50].slice(0, L).sort((a, b) => a - b).map((x) => [x, -6, 17] as [number, number, number])
    : [8, 22, 36, 50, 64, 78, 92].slice(0, L).map((x) => [x, -6, 14] as [number, number, number]);
  if (kind === "tv2") return Array.from({ length: L }, (_, j) => [j % 2 ? 90 : 10, -4, 14] as [number, number, number]);
  /* half from each corner, from the edge in */
  const left = Math.ceil(L / 2), out: [number, number, number][] = [];
  for (let j = 0; j < left; j++) out.push([5 + 7.5 * j, -3, 8]);
  for (let j = 0; j < L - left; j++) out.push([95 - 7.5 * j, -3, 8]);
  return out.sort((a, b) => a[0] - b[0]);
}

type Hop = { x0: number; y0: number; s0: number; x1: number; y1: number; s1: number; g: number; vy: number; k: number; T: number; cr: number; joy?: boolean };
type Champ = { t: number; w: number; h: number; x: number; y: number; pts: [number, number, number][]; t0: number; H: Hop[]; land: number };
/* real jumps: gravity in body heights a second, a crouch before the first take-off, a stretch going up, a squash on
   landing and a springy settle; on top, small hops for joy, with the same gravity */
const GRAV = 30, CROUCH = 0.13, BOUND = 0.08;
function hops(c: Omit<Champ, "H" | "land">): { H: Hop[]; land: number } {
  const bh = c.h, out: Hop[] = []; let t = c.t0;
  for (let j = 1; j < c.pts.length; j++) {
    const [x0, y0, s0] = c.pts[j - 1], [x1, y1, s1] = c.pts[j], last = j === c.pts.length - 1;
    const ya = Math.max(y0, y1) + bh * (last ? 0.1 : 0.14), g = GRAV * bh;
    const tu = Math.sqrt((2 * (ya - y0)) / g), td = Math.sqrt((2 * (ya - y1)) / g);
    out.push({ x0, y0, s0, x1, y1, s1, g, vy: g * tu, k: t, T: tu + td, cr: j === 1 ? CROUCH : 0 });
    t += tu + td + (last ? 0 : BOUND);
  }
  const land = t;
  for (let k = land + 0.55; k < land + 9; k += 0.78) {
    const g = GRAV * bh, ya = c.y + bh * 0.08, tu = Math.sqrt((2 * (ya - c.y)) / g);
    out.push({ x0: c.x, y0: c.y, s0: 1, x1: c.x, y1: c.y, s1: 1, g, vy: g * tu, k, T: 2 * tu, cr: 0.1, joy: true });
  }
  return { H: out, land };
}
function geo(kind: Kind, inIt: number[]) {
  /* (a phone with four or more in it: taller steps, so the rows stand clear of each other) */
  const S = kind === "phone" && inIt.length > 3 ? { ...STEPS.phone, h: 15 } : STEPS[kind], top = (k: number) => r2(S.y + S.h * (k + 1)), lvl = (k: number) => (k < 0 ? S.front : top(k));
  const champs: Champ[] = slots(kind, inIt.length).map(([x, k, w], j) => {
    const pts: [number, number, number][] = k < 0 ? [[x, S.front, 1]] : k >= 2 ? [[x, S.front, 1.04], [x, top(k - 2), 1.02], [x, top(k), 1]] : [[x, S.front, 1.04], [x, top(k), 1]];
    const c = { t: inIt[j], w, h: hgt(w), x, y: lvl(k), pts, t0: 3.1 + 0.1 * j };
    return { ...c, ...hops(c) };
  });
  return { S, champs };
}
/* where a champ is at time t: feet x, y, depth scale, squash, whether it has made it, the surface under it */
function poseAt(c: Champ, t: number) {
  const H = c.H, last = H[H.length - 1];
  if (!H.length || t >= last.k + last.T) return { x: c.x, y: c.y, s: 1, sy: 1, surf: c.y, won: true };
  const i = H.findIndex((h) => t < h.k + h.T), h = H[i];
  let x: number, y: number, s: number, sy = 1, surf: number;
  if (t < h.k) {
    const prev = H[i - 1], at = prev ? [prev.x1, prev.y1, prev.s1] : [H[0].x0, H[0].y0, H[0].s0];
    [x, y, s] = at; surf = y;
    if (t >= h.k - h.cr && h.cr) { const u = (t - (h.k - h.cr)) / h.cr; sy = 1 - (h.joy ? 0.12 : 0.2) * (u * u * (3 - 2 * u)); }
    if (prev) { const d = t - (prev.k + prev.T);
      if (!h.cr || t < h.k - h.cr) sy = h.cr ? 1 - (prev.joy ? 0.14 : 0.24) * Math.exp(-d / 0.08) * Math.cos((d * 2 * Math.PI) / 0.3) : 1 - 0.22 * Math.min(1, d / 0.035); }
  } else {
    const d = t - h.k, u = d / h.T, amp = h.joy ? 0.5 : 1;
    x = h.x0 + (h.x1 - h.x0) * u; y = h.y0 + h.vy * d - (h.g * d * d) / 2; s = h.s0 + (h.s1 - h.s0) * u;
    sy = 1 + amp * (0.12 * Math.exp(-(((u - 0.14) / 0.14) ** 2)) + 0.05 * Math.exp(-(((u - 0.93) / 0.08) ** 2))) - (h.joy ? 0.12 : 0.2) * Math.max(0, 1 - u / 0.07);
    /* (straight up: the surface under it is the step it left, then the one it lands on) */
    surf = Math.min(u < 0.5 ? h.y0 : h.y1, y);
  }
  return { x, y, s, sy, surf, won: t >= c.land };
}

/* a mascot in the drawing: the team's own, in its colour, with what it wears */
function Msc({ t, color, wear, mood = "idle" }: { t: number; color: string; wear?: ReactNode; mood?: "idle" }) {
  const picks = useMascotPicks();
  return <Mascot kind={mascotOf(picks, t)} color={color} mood={mood} size={0} style={{ width: "100%" }} wear={wear} />;
}
function Banded({ t, color, extra }: { t: number; color: string; extra?: ReactNode }) {
  const uid = useId().replace(/:/g, ""), picks = useMascotPicks();
  return <Msc t={t} color={color} wear={<><Band kind={mascotOf(picks, t)} uid={uid} />{extra}</>} />;
}
const fgStyle = (x: number, y: number, w: number, more?: Record<string, string | number>) => ({ left: `${r2(x - w / 2)}cqw`, bottom: `${r2(y)}cqw`, width: `${r2(w)}cqw`, ...more } as CSSProperties);

/* the montage itself. still: the last picture (Motion off, and the screen check) */
export function ComebackShow({ teams, inIt, kind, still }: { teams: CbsTeam[]; inIt: number[]; kind: Kind; still?: boolean }) {
  const phone = kind === "phone", off = TOP[kind];
  const lead = teams.map((_, i) => i).filter((i) => !inIt.includes(i));
  const G = useRef(geo(kind, inIt)).current;
  const jmp = useRef<(HTMLDivElement | null)[]>([]), sh = useRef<(HTMLElement | null)[]>([]), box = useRef<(HTMLDivElement | null)[]>([]);
  /* the jumps: posed every frame (the last picture when still) */
  useLayoutEffect(() => {
    let raf = 0; const t0 = performance.now();
    const pose = (t: number) => G.champs.forEach((c, j) => {
      const p = poseAt(c, t), el = jmp.current[j], s = sh.current[j]; if (!el || !s) return;
      const sx = 1 + (1 - p.sy) * 0.75;
      el.style.transform = `translate(${r2(p.x - c.x)}cqw, ${r2(c.y - p.y)}cqw) scale(${(p.s * sx).toFixed(3)}, ${(p.s * p.sy).toFixed(3)})`;
      box.current[j]?.classList.toggle("won", p.won);
      const f = Math.max(0.3, 1 - (p.y - p.surf) / (c.h * 0.8));
      s.style.left = `${r2(p.x - c.w * 0.31)}cqw`; s.style.bottom = `${r2(p.surf - c.w * 0.065)}cqw`;
      s.style.transform = `scale(${(f * p.s * sx).toFixed(3)})`; s.style.opacity = (0.25 + 0.75 * f).toFixed(3);
    });
    if (still) { pose(99); return; }
    const tick = () => { const t = (performance.now() - t0) / 1000; pose(t); if (t < 6) raf = requestAnimationFrame(tick); };
    tick(); return () => cancelAnimationFrame(raf);
  }, [still, G]);
  /* the three panels: each team in it gets one (one team: all three; more than three: side by side) */
  const P = phone ? { x: [4, 4, 4], y: [23, 86, 149], w: 92, h: 58, mw: 36 } : { x: [2, 34.75, 67.5], y: [9, 9, 9], w: 30.5, h: 45, mw: 20 };
  const groups = [0, 1, 2].map((j) => { const g = inIt.filter((_, n) => n % 3 === j); return g.length ? g : [inIt[Math.min(j, inIt.length - 1)]]; });
  const acts = ["lift", "skip", "box"] as const;
  const draw = (a: (typeof acts)[number], t: number) => { const c = teams[t]?.color ?? "#888";
    return a === "lift" ? <Banded t={t} color={c} extra={<>{BARBELL}{STRAIN}</>} /> : a === "skip" ? <Banded t={t} color={c} extra={ROPE} /> : <Banded t={t} color={c} extra={GLOVE(dark(c))} />; };
  const S = G.S;
  const peeks = peekSlots(kind, lead.length);
  return (
    <div className={"cbs " + kind + (still ? " still" : " go")} style={{ ["--off" as string]: off + "cqw" }} role="img" aria-label={`${COMEBACK_TITLE}: ${inIt.map((t) => teams[t]?.name).join(", ")}`}>
      {acts.map((a, j) => { const g = groups[j], c = teams[g[0]]?.color ?? "#888", mw = (P.mw / P.w) * 100, room = a === "box" ? 64 : 84;
        const each = Math.min(mw, room / (g.length * 1.28)), cx = a === "box" ? 40 : 50;
        return (
          <div key={a} className={`pan pan${j} ${a}`} style={{ left: `${P.x[j]}cqw`, top: `${P.y[j] - off}cqw`, width: `${P.w}cqw`, height: `${P.h}cqw`, ["--c" as string]: c, ["--rot" as string]: [-1.6, 1.2, -1][j] + "deg", ["--pd" as string]: r2(0.15 + j * 0.9) + "s" } as CSSProperties}>
            <div className="in" style={{ left: `${r2(cx - (each * (g.length * 1.28 - 0.28)) / 2)}%`, gap: `${r2(each * 0.28 * P.w / 100)}cqw` }}>
              {g.map((t) => <div key={t} style={{ width: `${r2((each * P.w) / 100)}cqw` }}>{draw(a, t)}</div>)}
            </div>
            {a === "box" && <div className="hang"><i className="chain" /><i className="sack" /></div>}
            <i className="lines" />
          </div>); })}
      {/* the last shot: the steps at sunrise; the ones in it bound up them and end on top, arms up; the leaders peek up from the bottom */}
      <div className="fin">
        <div className="sun" />
        {S.w.map((w, k) => <i key={k} className="step" style={{ left: `${50 - w / 2}cqw`, width: `${w}cqw`, bottom: `${r2(S.y + S.h * k)}cqw`, height: `${S.h}cqw` }} />)}
        <i className="floor" style={{ height: `${S.y}cqw` }} />
        {G.champs.map((c, j) => <i key={"s" + j} ref={(el) => { sh.current[j] = el; }} className="csh" style={{ width: `${r2(c.w * 0.62)}cqw`, height: `${r2(c.w * 0.13)}cqw` }} />)}
        {G.champs.map((c, j) => { const col = teams[c.t]?.color ?? "#888";
          return <div key={"c" + j} ref={(el) => { box.current[j] = el; }} className="fg champ" style={fgStyle(c.x, c.y - c.h * FEET, c.w)}>
            <div className="jmp" ref={(el) => { jmp.current[j] = el; }}><Banded t={c.t} color={col} extra={ARMS_UP(dark(col))} /></div></div>; })}
        {lead.map((t, j) => { const [x, y, w] = peeks[j];
          return <div key={"p" + t} className="fg cbs-pk" style={fgStyle(x, y, w, { ["--dir"]: x < 50 ? 1 : -1, ["--dl"]: r2(3.4 + j * 0.06) + "s" })}>
            <div className="nerv"><Msc t={t} color={teams[t]?.color ?? "#888"} wear={SWEAT} /></div></div>; })}
      </div>
      <div className="ttl"><b>{phone ? <>The<br />Comeback</> : COMEBACK_TITLE}</b></div>
      <div className="flash" />
    </div>);
}

/* its sound, once, where the game's sound plays (lib/mcVoice.ts checks the switches and this screen) */
function useShowSound() {
  const done = useRef(false);
  /* (its music, the owner's pick A, 2 Dec: from the start; it has died away by 3.2 s, before "It's comeback time!") */
  useEffect(() => { if (done.current) return; done.current = true; cuePlay("comeback"); mcPlay(["mc-it-s-comeback-time"], TITLE_AT); }, []);
}

/* on the TV: over the stage, under its score bar */
/* (hold: the last picture, no fade: the screen check's) */
export function ComebackShowTv({ teams, inIt, hold }: { teams: CbsTeam[]; inIt: number[]; hold?: boolean }) {
  const [at, setAt] = useState<{ el: HTMLElement; top: number } | null>(null), anchor = useRef<HTMLSpanElement>(null);
  const [still] = useState(() => !!hold || motionOff());
  useLayoutEffect(() => {
    const st = anchor.current?.closest(".tv-stage") as HTMLElement | null; if (!st) return;
    const bar = st.querySelector<HTMLElement>(".hud"), s = st.getBoundingClientRect(), k = s.height / 720 || 1;
    setAt({ el: st, top: bar ? Math.floor((bar.getBoundingClientRect().bottom - s.top) / k) : 0 });
  }, []);
  useShowSound();
  return <span ref={anchor} hidden>{at && createPortal(
    <div className={"cbs-tv" + (hold ? " hold" : "")} style={{ top: at.top }}><div className="cbs-fr tv"><ComebackShow teams={teams} inIt={inIt} kind={teams.length === 2 ? "tv2" : "tvm"} still={still} /></div></div>, at.el)}</span>;
}
/* on a phone with no TV: the whole screen (held sideways: the TV's drawing); the sound only on the phone running the
   game. (picks: the room's mascots, as the TV gets them from its page) */
export function ComebackShowPhone({ id, on, teams, inIt, picks }: { id: string | null; on: boolean; teams: CbsTeam[]; inIt: number[] | null | undefined; picks?: Parameters<typeof MascotPicks>[0]["value"] }) {
  const show = useComebackShow(id, on && !!inIt?.length);
  return show && inIt ? <MascotPicks value={picks}><ComebackShowPhoneOn teams={teams} inIt={inIt} /></MascotPicks> : null;
}
function ComebackShowPhoneOn({ teams, inIt }: { teams: CbsTeam[]; inIt: number[] }) {
  useShowSound();
  return <ComebackShowScreen teams={teams} inIt={inIt} />;
}
/* (the phone's whole screen; also the screen check's) */
export function ComebackShowScreen({ teams, inIt, hold }: { teams: CbsTeam[]; inIt: number[]; hold?: boolean }) {
  const [wide, setWide] = useState<boolean | null>(null), [still] = useState(() => !!hold || motionOff());
  useLayoutEffect(() => { const f = () => setWide(window.innerWidth > window.innerHeight); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  if (wide == null) return null;
  return <div className={"cbs-ph" + (hold ? " hold" : "")}><div className={"cbs-fr " + (wide ? "tv" : "phone")}>
    <ComebackShow key={wide ? "w" : "t"} teams={teams} inIt={inIt} kind={wide ? (teams.length === 2 ? "tv2" : "tvm") : "phone"} still={still} /></div></div>;
}
