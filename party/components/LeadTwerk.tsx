"use client";
/* THE LEAD CHANGE TWERK (2 Dec, the owner's pick on the ideas page: option B, the crown juggle, with A's lettering, a new
   bottom that's part of the body, a bright moving background, every mascot working). Right after the leaderboard,
   when a new team has taken first place: about 4.3 seconds, then the next game's intro, as before.
   - The old leader stands on the number 1 podium, crown on, waving; a shadow grows; it looks up.
   - 0.6 s: the new leader drops out of the sky, bottom first, and sits on it. The crown shoots up off the screen.
   - 0.85 s: it twerks on the podium, back to the room (its bottom is its own body: one outline that changes shape
     every frame, each cheek a half beat after the other). The others' jaws drop, hands over eyes, one faints.
   - 1 s: NEW LEADER, then its name, a letter at a time, each letter rattling.
   - 1.2 to 2 s: the old leader, flat, slides out from under, falls off the podium and pops back into shape, rain cloud.
   - 1.35 to 2.55 s: the crown falls back onto its bottom and bounces, three times; 3.25 s the last bounce flips it
     onto its own head: ding.
   When: the team ahead alone at the last game's intro is not the team ahead alone now (tied at the top, or nobody
   ahead before: no twerk). Every setup: 2 teams (the old leader the only other one) and 3 to 8 (the others along the
   bottom). With a TV: on the TV, the phones still saying "Look at the TV". With no TV: on every phone, the whole
   screen (held sideways: the TV's picture). The sound where the game's sound plays: the music (mu-twerk, B), and the
   MC's lead change line unless he has just said one. Motion off: its last picture, still, for 2 seconds.
   Played by components/Leaderboard.tsx, after its board. */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Mascot, mascotOf, mascotShape, shade, useMascotPicks } from "./Mascot";
import { CROWN_VB, Crown, CrownArt, crownBox, crownFit } from "./Crown";
import { motionOff } from "./Marquee";
import { cuePlay, mcPlay, mcSaidLately } from "@/lib/mcVoice";
import { MC_POOLS, nextMc } from "@/lib/mcLines";
import "./LeadTwerk.css";

export type TwRow = { name: string; score: number; color: string; team: number; before: number };
export const TW_MS = 4300, TW_STILL = 2000;
export const twerkMs = () => (motionOff() ? TW_STILL : TW_MS);

/* the one team ahead (a score above 0, nobody level with it), or none */
const aheadOf = (v: number[]) => { const m = Math.max(...v); return m > 0 && v.filter((x) => x === m).length === 1 ? v.indexOf(m) : null; };
/* the new leader (L) and the old one (O), when one team alone has taken first place from another */
export function leadChange(rows: TwRow[] | null): { L: number; O: number } | null {
  if (!rows || rows.length < 2) return null;
  const O = aheadOf(rows.map((r) => r.before)), L = aheadOf(rows.map((r) => r.score));
  return O != null && L != null && O !== L ? { L, O } : null;
}
/* true from `after` ms into the leaderboard, when it's a lead change (until the leaderboard's rows go) */
export function useTwerkNow(rows: TwRow[] | null, after: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false);
    if (!leadChange(rows) || (window as unknown as { __qmbLb?: number[] }).__qmbLb) return;
    const t = window.setTimeout(() => setOn(true), after);
    return () => clearTimeout(t);
  }, [rows, after]);
  return on && !!rows;
}

/* its sound, once (lib/mcVoice checks the switches and that this is the screen the sound plays on) */
const twSaid: string[] = [];
export function useTwerkSound(on: boolean) {
  useEffect(() => {
    if (!on) return;
    cuePlay("twerk");
    /* (one of the two lead change lines as it lands, 0.6 s; quiet if the MC said one in the last minute) */
    if (!mcSaidLately(MC_POOLS.lead || [], 60000)) { const id = nextMc("lead", () => twSaid, Math.random); if (id) mcPlay([id], 600); }
  }, [on]);
}

/* ---- the twerker: the mascot from behind; its lower body one outline that bulges into two cheeks ---- */
type Geo = { x0: number; x1: number; y0: number; ys: number; ws: number; xc: number };
const GEO = new Map<string, Geo>();
/* the body's outline, x 0 to 100: its box, and where it is widest */
function geo(body: string): Geo {
  const had = GEO.get(body); if (had) return had;
  const tk = body.match(/[MLCQZ]|-?\d*\.?\d+/g) || [], P: number[][] = [];
  let cmd = "M", cur = [0, 0], st = [0, 0], k = 0;
  const num = () => +tk[k++], seg = (f: (u: number) => number[]) => { for (let j = 1; j <= 60; j++) P.push(f(j / 60)); };
  const line = (a: number[], b: number[]) => (u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  while (k < tk.length) {
    if (/[A-Z]/.test(tk[k])) { cmd = tk[k++]; if (cmd === "Z") { seg(line(cur, st)); cur = st; continue; } }
    if (cmd === "M") { cur = st = [num(), num()]; P.push(cur); cmd = "L"; }
    else if (cmd === "L") { const a = cur, b = [num(), num()]; seg(line(a, b)); cur = b; }
    else if (cmd === "Q") { const a = cur, c = [num(), num()], b = [num(), num()]; seg((u) => [0, 1].map((d) => (1 - u) ** 2 * a[d] + 2 * u * (1 - u) * c[d] + u * u * b[d])); cur = b; }
    else if (cmd === "C") { const a = cur, c1 = [num(), num()], c2 = [num(), num()], b = [num(), num()];
      seg((u) => [0, 1].map((d) => (1 - u) ** 3 * a[d] + 3 * u * (1 - u) ** 2 * c1[d] + 3 * u * u * (1 - u) * c2[d] + u ** 3 * b[d])); cur = b; }
    else k++;
  }
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  let best = { w: 0, y: 66, c: 50 };
  for (let y = 44; y <= 86; y += 0.5) { const r = P.filter((p) => Math.abs(p[1] - y) < 0.9); if (r.length < 2) continue;
    const a = Math.min(...r.map((p) => p[0])), b = Math.max(...r.map((p) => p[0])); if (b - a >= best.w - 0.3) best = { w: b - a, y, c: (a + b) / 2 }; }
  const g = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), ys: best.y, ws: best.w / 2, xc: best.c };
  GEO.set(body, g); return g;
}
const YB = 124;   /* the bottom of the bottom, at rest (the body ends at 100) */
type Ell = { cx: number; cy: number; rx: number; ry: number; rot?: number };
/* the pose tt seconds in (the twerk from t0: 12 shakes of .25 s): the outline and its shading */
function pose(g: Geo, tt: number, t0 = 0.85) {
  const f = (v: number) => v.toFixed(2), p = (tt - t0) / 0.25, on = p > 0 && p < 12;
  const amp = on ? Math.min(1, p / 0.6, (12 - p) / 0.6) : 0, cyc = (q: number) => (1 - Math.cos(2 * Math.PI * q)) / 2;
  const pop = amp * cyc(p), sway = amp * -Math.cos(Math.PI * p);   /* up and down every .25 s; side to side every .5 s */
  const c = g.xc, H0 = Math.min(48, g.ws * 1.17), ys = g.ys, ws = g.ws;
  const ch = (m: number) => { const q = m < 0 ? p : p + 0.5, b = amp * cyc(q);   /* each cheek a half beat after the other */
    const lift = 7 * pop + 5 * b + 2.6 * sway * m;
    const yb = YB - lift, yh = ys + 0.56 * (yb - ys), H = H0 * (1 + 0.05 * (amp - b) - 0.03 * pop);
    return { yb, yh, H, dx: 4 * sway }; };
  const L = ch(-1), R = ch(1), yc = Math.max(L.yb, R.yb) - 13 - 2 * pop, dc = (L.dx + R.dx) / 2;
  type Q = ReturnType<typeof ch>;
  const side = (m: number, q: Q) => { const x = (k: number, dx: number) => f(c + m * k * q.H + dx);
    return [`${f(c + m * ws)} ${f(ys)}`, `${f(c + m * ws)} ${f(ys + 0.38 * (q.yh - ys))} ${x(1, 0.6 * q.dx)} ${f(q.yh - 0.38 * (q.yh - ys))} ${x(1, 0.6 * q.dx)} ${f(q.yh)}`,
      `${x(1, 0.6 * q.dx)} ${f(q.yh + 0.52 * (q.yb - q.yh))} ${x(0.8, q.dx)} ${f(q.yb)} ${x(0.47, q.dx)} ${f(q.yb)}`,
      `${x(0.17, q.dx)} ${f(q.yb)} ${x(0.03, q.dx)} ${f(q.yb - 5)} ${f(c + dc)} ${f(yc)}`]; };
  const l = side(-1, L), r = side(1, R);
  /* (the right side drawn back up: its curves reversed) */
  const R2 = r.map((s) => s.split(" ").map(Number));
  const d = `M${l[0]} C${l[1]} C${l[2]} C${l[3]} C${f(R2[3][2])} ${f(R2[3][3])} ${f(R2[3][0])} ${f(R2[3][1])} ${f(R2[2][4])} ${f(R2[2][5])} C${f(R2[2][2])} ${f(R2[2][3])} ${f(R2[2][0])} ${f(R2[2][1])} ${f(R2[1][4])} ${f(R2[1][5])} C${f(R2[1][2])} ${f(R2[1][3])} ${f(R2[1][0])} ${f(R2[1][1])} ${r[0]} Z`;
  const sh = (m: number, q: Q): Ell => ({ cx: c + m * 0.5 * q.H + q.dx, cy: q.yb + 1, rx: 0.7 * q.H, ry: 17 });
  const hl = (m: number, q: Q): Ell => ({ cx: c + m * 0.5 * q.H + 0.7 * q.dx, cy: q.yh - 3, rx: 0.3 * q.H, ry: 0.19 * q.H, rot: m * 28 });
  return { d, sl: sh(-1, L), sr: sh(1, R), hl: hl(-1, L), hr: hl(1, R), cf: { cx: c + dc, cy: yc - 2, rx: 6, ry: 13 + 2 * pop } as Ell };
}
const ell = (e: Ell) => ({ cx: e.cx.toFixed(2), cy: e.cy.toFixed(2), rx: e.rx.toFixed(2), ry: e.ry.toFixed(2), transform: e.rot ? `rotate(${e.rot} ${e.cx.toFixed(2)} ${e.cy.toFixed(2)})` : undefined });
function setPose(svg: SVGSVGElement, g: Geo, tt: number) {
  const P = pose(g, tt), q = (c: string) => svg.querySelector(c);
  q(".lb")?.setAttribute("d", P.d);
  for (const [c, e] of [[".sl", P.sl], [".sr", P.sr], [".hl", P.hl], [".hr", P.hr], [".cf", P.cf]] as [string, Ell][]) {
    const el = q(c); if (!el) continue;
    const a = ell(e); el.setAttribute("cx", a.cx); el.setAttribute("cy", a.cy); el.setAttribute("rx", a.rx); el.setAttribute("ry", a.ry);
    if (a.transform) el.setAttribute("transform", a.transform);
  }
}

function Twerker({ kind, color, style, still, children }: { kind: number; color: string; style: CSSProperties; still: boolean; children?: ReactNode }) {
  const id = "tw" + useId().replace(/[^a-zA-Z0-9]/g, ""), s = mascotShape(kind), g = geo(s.body);
  const dark = shade(color, -0.35), light = shade(color, 0.45), F = `url(#${id})`;
  const svg = useRef<SVGSVGElement>(null);
  /* (frame by frame from the start, for 4.3 s; still: at rest) */
  useEffect(() => {
    const el = svg.current; if (!el || still) return;
    const t0 = performance.now(); let raf = 0;
    const loop = () => { const tt = (performance.now() - t0) / 1000; setPose(el, g, tt); if (tt < 4.3) raf = requestAnimationFrame(loop); };
    loop(); return () => cancelAnimationFrame(raf);
  }, [g, still]);
  const w = g.x1 - g.x0, h = YB - g.y0, cx = g.x0 + 0.38 * w, cy = g.y0 + 0.32 * h, P = pose(g, 0);
  return (
    <div className="twk twb" style={style} aria-hidden="true">{children}
      <svg ref={svg} viewBox="0 0 200 215">
        <defs>
          <radialGradient id={id} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor={light} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={dark} /></radialGradient>
          {/* (the body and its bottom share one shading, in the drawing's own units, so there's no edge between them) */}
          <radialGradient id={id + "u"} gradientUnits="userSpaceOnUse" cx={cx.toFixed(2)} cy={cy.toFixed(2)} r={(0.75 * w).toFixed(2)}
            gradientTransform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(1 ${(h / w).toFixed(3)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`}>
            <stop offset="0" stopColor={light} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={dark} /></radialGradient>
          <radialGradient id={id + "d"}><stop offset="0" stopColor={dark} stopOpacity=".9" /><stop offset=".55" stopColor={dark} stopOpacity=".5" /><stop offset="1" stopColor={dark} stopOpacity="0" /></radialGradient>
          <radialGradient id={id + "c"}><stop offset="0" stopColor="#15172a" stopOpacity=".4" /><stop offset="1" stopColor="#15172a" stopOpacity="0" /></radialGradient>
          <radialGradient id={id + "h"}><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <clipPath id={id + "k"}><use href={`#${id}p`} /></clipPath>
        </defs>
        <ellipse className="tw-sh" cx="100" cy="207" rx="66" ry="7" fill="rgba(0,0,0,.38)" />
        <g className="tw-legs"><g fill="none" stroke={dark} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round"><path d="M89 132 L86 158 L61 184 L66 199" /><path d="M111 132 L114 158 L139 184 L134 199" /></g>
          <g fill={dark}><ellipse cx="62" cy="203" rx="16" ry="7.5" /><ellipse cx="138" cy="203" rx="16" ry="7.5" /></g></g>
        <g className="tw-top"><g className="tw-arm l"><ellipse cx="46" cy="121" rx="8.5" ry="16.5" fill={dark} transform="rotate(16 46 121)" /></g><g className="tw-arm r"><ellipse cx="154" cy="121" rx="8.5" ry="16.5" fill={dark} transform="rotate(-16 154 121)" /></g>
          <g transform="translate(37 6) scale(1.26)">
            {s.top && <path d={s.top} fill={s.cream ? "#fff1d6" : F} />}
            <path d={s.body} fill={`url(#${id}u)`} />
            <path className="lb" id={id + "p"} d={P.d} fill={`url(#${id}u)`} />
            <g clipPath={`url(#${id}k)`}><ellipse className="sl" {...ell(P.sl)} fill={`url(#${id}d)`} /><ellipse className="sr" {...ell(P.sr)} fill={`url(#${id}d)`} />
              <ellipse className="cf" {...ell(P.cf)} fill={`url(#${id}c)`} /><ellipse className="hl" {...ell(P.hl)} fill={`url(#${id}h)`} /><ellipse className="hr" {...ell(P.hr)} fill={`url(#${id}h)`} /></g>
            {/* (the crown, once it has landed: worn, on its own head, moving with it: 2 Dec) */}
            <Crown kind={kind} className="tw-wc2" />
          </g></g>
        <g className="tw-ml" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"><path d="M29 120 Q19 143 29 166" /><path d="M16 129 Q9 143 16 157" /><path d="M171 120 Q181 143 171 166" /><path d="M184 129 Q191 143 184 157" /></g>
      </svg>
    </div>);
}

/* the crown in flight (the one worn, components/Crown.tsx): the old leader's, from where it sat on its head, launched
   off it (its worn one goes at that moment); the new leader's, juggled, landing where the worn one comes on its head */
function FlyCrown({ c, style }: { c: string; style: CSSProperties }) {
  const id = "twc" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <i className={"tw-crn " + c} style={style} aria-hidden="true"><svg viewBox={CROWN_VB}><CrownArt id={id} /></svg></i>;
}
/* (the old leader's: where the worn one sits, in its box) */
const flyOld = (kind: number): CSSProperties => { const b = crownBox(kind); return { left: b.left, top: b.top, width: b.width, transformOrigin: b.origin, rotate: b.rotate }; };
/* (the new leader's: it lands where the worn one sits in the twerker's drawing, x 37 + 1.26x of 200, y 6 + 1.26y of 215) */
const flyNew = (kind: number): CSSProperties => {
  const f = crownFit(kind), s = f.w / 48, w = (1.26 * 48 * s) / 200, pc = (v: number) => +(v * 100).toFixed(2) + "%";
  return { width: pc(w), transformOrigin: "50% " + pc(27 / 31), ["--cl0" as string]: pc(0.5 - w / 2), ["--cl" as string]: pc((37 + 1.26 * (f.x - 24 * s)) / 200),
    ["--ct" as string]: pc((6 + 1.26 * (f.y - 27 * s)) / 215), ["--cr" as string]: f.r + "deg" } as CSSProperties;
};

/* how the others react, in turn */
const RX = ["rx-jaw", "rx-eyes", "rx-jaw", "rx-faint", "rx-eyes", "rx-jaw"];
/* the bright background's floating shapes: colour, left %, top %, size (cqw), seconds */
const BL: [string, number, number, number, number][] = [["#ffd23f", 12, 8, 22, 7], ["#2dd4bf", 78, 12, 18, 9], ["#a97cff", 66, 58, 26, 8], ["#ff9a3c", 4, 62, 20, 10], ["#ffffff", 44, 4, 12, 6], ["#ff4d82", 88, 70, 16, 7.5]];
const cq = (v: number) => v + "cqw";

/* the name, a letter at a time (each word kept whole), as big as fits its box in two lines */
function Name({ name, ph }: { name: string; ph: boolean }) {
  const box = useRef<HTMLDivElement>(null), [k, setK] = useState(1);
  useLayoutEffect(() => {
    const fit = () => { const el = box.current; if (!el) return;
      el.style.setProperty("--k", "1");
      const base = parseFloat(getComputedStyle(el).fontSize) || 1, W = el.clientWidth;
      const words = [...el.querySelectorAll<HTMLElement>(".w")], widest = Math.max(1, ...words.map((w) => w.offsetWidth));
      let s = Math.min(1, (W - 2) / widest);
      for (let i = 0; i < 12 && s > 0.3; i++) { el.style.setProperty("--k", String(s)); if (el.scrollHeight <= base * s * 2.25) break; s *= 0.92; }
      setK(s); };
    fit(); void document.fonts?.ready.then(fit);
  }, [name, ph]);
  let j = 0;
  return (<div className="nm">
    <b className="tag">New leader</b>
    <div ref={box} className="big" style={{ ["--k" as string]: k } as CSSProperties}>{name.split(" ").map((w, wi) => (
      <span key={wi}>{wi ? " " : ""}<span className="w">{[...w].map((ch, ci) => { const n = j++;
        return <span key={ci} className="l" style={{ ["--j" as string]: n } as CSSProperties}>{ch}</span>; })}</span></span>))}</div>
  </div>);
}

/* the moment: rows (the leaderboard's, with the totals before and now); fit: the whole of a phone's screen (tall: the
   phone's picture; held sideways: the TV's); hold: its last picture, still (the screen check) */
export function LeadTwerk({ rows, fit, hold }: { rows: TwRow[]; fit?: boolean; hold?: boolean }) {
  const picks = useMascotPicks(), ch = leadChange(rows);
  const [tall, setTall] = useState(false), [still, setStill] = useState(!!hold);
  useEffect(() => { setStill(!!hold || motionOff()); }, [hold]);
  useLayoutEffect(() => {
    if (!fit) return; const m = () => setTall(innerHeight >= innerWidth); m();
    addEventListener("resize", m); return () => removeEventListener("resize", m);
  }, [fit]);
  if (!ch) return null;
  const { L, O } = ch, n = rows.length, ph = !!fit && tall;
  const team = (t: number) => rows.find((r) => r.team === t) ?? rows[t];
  const kind = (t: number) => mascotOf(picks, team(t).team);
  /* where everything stands (cqw of the picture's width: the TV's 16:9, the phone's 100 by 216.67) */
  const P = ph ? { x: 19, w: 62, h: 15, b: 27 } : { x: 23, w: 34, h: 8, b: 0 };
  const pc = P.x + P.w / 2, top = P.b + P.h;
  const T = ph ? { w: 128, b: top - 1.6 } : { w: 39, b: top - 0.5 }, Tx = pc - T.w / 2;
  const ow = ph ? 19 : n <= 2 ? 15 : 12.5;
  const F = ph ? { x: 80, b: 1.5 } : n <= 2 ? { x: 76, b: 1 } : { x: 59.5, b: 1 };
  const dx = pc - ow / 2 - F.x, dy = -(top - F.b);
  const others = rows.map((r) => r.team).filter((t) => t !== L && t !== O);
  const slot = (j: number) => (ph ? { x: 0.5 + j * 13.2, y: 1.5, w: 13, fr: 88 } : (() => { const x = [72.5, 81.5, 90.5, 1, 8, 15][j]; return { x, y: 1, w: 7.6, fr: x < 40 ? 88 : -88 }; })());
  const other = (t: number, x: number, y: number, w: number, cls: string, vars: Record<string, string | number>, inner?: ReactNode) => (
    <div key={t} className={"tw-o " + cls} aria-hidden="true" style={{ left: cq(x), bottom: cq(y), width: cq(w), ["--c2" as string]: shade(team(t).color, -0.35), ...vars } as CSSProperties}>
      <Mascot kind={kind(t)} color={team(t).color} size={0} crown={t === O && "tw-wc"} /><i className="hd l" /><i className="hd r" />{inner}</div>);
  const pic = (
    <div className="qk">
      <div className="floor" />
      <div className="pod" style={{ left: cq(P.x), width: cq(P.w), height: cq(P.h), bottom: cq(P.b) }}><span>1</span></div>
      <i className="shad" style={{ left: cq(pc), bottom: cq(top - 0.8) }} />
      {other(O, F.x, F.b, ow, "old rx-sad", { ["--dx"]: cq(+dx.toFixed(2)), ["--dy"]: cq(dy), ["--st"]: "2s", zIndex: 6 }, <FlyCrown c="c1" style={flyOld(kind(O))} />)}
      {others.slice(0, 6).map((t, j) => { const s = slot(j); return other(t, s.x, s.y, s.w, RX[j % 6], { ["--rt"]: (0.75 + j * 0.14).toFixed(2) + "s", ["--fr"]: s.fr + "deg" }); })}
      <Twerker kind={kind(L)} color={team(L).color} still={still} style={{ left: cq(Tx), bottom: cq(T.b), width: cq(T.w), ["--t0" as string]: ".85s", ["--n" as string]: 12, ["--n2" as string]: 6 } as CSSProperties}>
        <FlyCrown c="c2" style={flyNew(kind(L))} /><i className="ding" /><i className="bnc" /></Twerker>
      <div className="boof" style={{ left: cq(pc), bottom: cq(top) }} />
      <Name name={team(L).name} ph={ph} />
    </div>);
  return (
    <div className={"twerk twerk-B go" + (ph ? " phone" : "") + (fit ? " tw-fit" : "") + (still ? " hold" : "")} role="img" aria-label={`New leader: ${team(L).name}`}>
      {/* the background: bright and always moving: the colours turning, light rays, a drifting pattern, shapes changing shape */}
      <div className="bgx" aria-hidden="true"><i className="hue" /><i className="rays" /><i className="dots" />
        {BL.map(([c, x, y, w, d], k) => <i key={k} className="blob" style={{ ["--bc" as string]: c, left: x + "%", top: y + "%", ["--s" as string]: cq(ph ? w * 1.6 : w), ["--d" as string]: d + "s", ["--dl" as string]: -k * 1.3 + "s" } as CSSProperties} />)}</div>
      <div className="tw-box">{pic}</div>
    </div>);
}
