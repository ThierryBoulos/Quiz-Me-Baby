"use client";
/* THE LAST ROUND (2 Dec, the owner's pick: option A, the fuse, "ok good go for that"). As the night's last game is
   about to open (a round of questions or a mini-game; with the losers pick, whichever plays last: lib/lastRound.ts),
   after the leaderboard and before the game's own opening, about 4.6 seconds:
   - a cartoon bomb, its long fuse lit at the far end; the spark runs along it (0.1 to 3.3 s) while every team's mascot
     (the game's own, the leaders with the crown) bites its nails, eyes on the spark; from 2.2 s the bomb trembles and
     they clap their hands over their ears, eyes screwed shut, teeth gritted;
   - 3.3 s, BOOM: a flash, a fiery burst, smoke, and THE LAST ROUND slams out of it; everyone jumps;
   - over a background that never stops moving (deep shifting colours, rays turning round the bomb, a drifting pattern,
     floating shapes that change shape, a red heat pulsing faster as the spark gets close);
   - the game's own header at the top all the way through, never covered (the owner, 2 Dec: "Use the headers we
     currently have during the games"): on the TV its scores bar (the moment starts under it), on a phone with no TV the
     phone's own header (the moment under it; held sideways, beside its column);
   - the sound, where the game's sound plays: the bang at the boom; the MC (MC lines switch): "The last round!" at 3.4 s
     (said here now, not as the last round's intro comes up: lib/mcLines.ts roundLine).
   Then the game's own opening, curtains or spotlights, as today (it waits: OpeningHold).
   With a TV: on the TV. With no TV: on every phone, under its header. Every setup, 2 to 8 teams. Once a night on each
   screen (a reload doesn't play it again). Motion off: THE LAST ROUND and the scores, still, for 2 seconds. */
import { useShowOn } from "@/lib/showHold";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { motionOff } from "./Marquee";
import { cuePlay, mcPlay } from "@/lib/mcVoice";
import { Snd } from "@/lib/sound";
import { useUnderHeader } from "./NoTv";
import { lbLeft } from "./Leaderboard";

export const LR_MS = 4600, LR_STILL_MS = 2000, LR_BOOM = 3300;
export type LrTeam = { name: string; score: number; color: string };

/* ---- when it plays ----
   on: this intro is the night's last game (and this screen shows the moment); blocked: something covers the screen
   (the leaderboard, the night's plan, the kick-off): it waits for it to go. hold: the game's opening waits meanwhile
   (true from the intro's first frame, so the curtains never start underneath) */
const KEY = "qmb-lr:";
const seenOf = (id: string) => { try { return sessionStorage.getItem(KEY + id) === "1"; } catch { return false; } };
/* (it starts this long before the leaderboard there goes, over it: the last round first, then the game's title, never
   the title first: the owner, 2 Dec night) */
export const LR_LEAD = 1000;
export function useLastRound(id: string | null, on: boolean, blocked: boolean, board = false) {
  const [st, setSt] = useState<{ id: string; p: "show" | "done" } | null>(null);
  const live = on && !!id;
  const p = !live ? null : st?.id === id ? st.p : seenOf(id!) ? "done" : "wait";
  useEffect(() => {
    if (p !== "wait" || blocked || !id) return;
    /* (a beat first: the leaderboard comes up in the same moment as the intro; under the board, a second before it goes) */
    const left = board ? lbLeft() : 0;
    if (board && !left) return;
    const t = window.setTimeout(() => { try { sessionStorage.setItem(KEY + id, "1"); } catch { /* fine: it plays */ } setSt({ id, p: "show" }); }, Math.max(80, left - LR_LEAD));
    return () => clearTimeout(t);
  }, [p, blocked, board, id]);
  useEffect(() => {
    if (p !== "show" || !id) return;
    const t = window.setTimeout(() => setSt({ id, p: "done" }), motionOff() ? LR_STILL_MS : LR_MS);
    return () => clearTimeout(t);
  }, [p, id]);
  useShowOn("lastRound", p === "wait" || p === "show");   // (never cut short: lib/showHold.ts)
  return { show: p === "show", hold: p === "wait" || p === "show" };
}

/* its sound, once, where the game's sound plays (lib/sound.ts and lib/mcVoice.ts check the switches and this screen) */
function useLastRoundSound(on = true) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !on) return; done.current = true;
    const still = motionOff();
    /* (2 Dec: its music, the owner's pick C, from the start, under the fuse; the bang as it blows, 3.3 s; "The last
       round!" a beat after the bang, not under it) */
    cuePlay("lastround");
    mcPlay(["mc-the-last-round"], still ? 300 : LR_BOOM + 600);
    if (!still) window.setTimeout(() => { try { Snd.bang(); } catch { /* no audio */ } }, LR_BOOM);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---- the drawing (the owner's, option A: sizes in cqw, the stage 100 wide) ---- */
const FUSE = { tv: "M 3 24 C 8 14, 15 14, 18 21 S 25 31, 31 24 S 38 13, 44 19 S 51 29, 56 22 S 61 15, 64.4 18.4",
  ph: "M 95 104 C 84 94, 74 112, 62 102 S 42 92, 32 102 S 10 110, 7 94 S 10 66, 22 60 S 38 57, 49 53.5" };
/* how far the spark has burnt along the fuse at t seconds (0 to 1), speeding up a little */
const burn = (t: number) => { const p = Math.max(0, Math.min(1, (t - 0.1) / 3.2)); return p * 0.8 + p * p * 0.2; };
/* how far in the hands go to reach the head, by the mascot's kind (the purple one is narrow) */
const EX = [4, 4, 3, 4, 11, 2, 3, 5];
/* where each team stands: x its middle, y its bottom, w its width */
function spots(n: number, ph: boolean) {
  if (!ph) { const w = n <= 2 ? 19 : n <= 4 ? 12.5 : 11.4; return Array.from({ length: n }, (_, i) => ({ x: n <= 2 ? [22, 47][i] : ((i + 0.5) / n) * 100, y: 3, w })); }
  const per = n <= 2 ? 2 : 4, w = n <= 2 ? 34 : 21;
  return Array.from({ length: n }, (_, i) => { const r = i < per ? 0 : 1, c = r ? n - per : Math.min(n, per), j = r ? i - per : i;
    return { x: ((j + 0.5 + (per - c) / 2) / per) * 100, y: r ? 78 : 18, w }; });
}
const SHAPES: [string, number, number, number, string, string, number, number][] = [["b", 6, 30, 13, "#ff4d82", "#ff9a3c", 9, 0], ["s", 88, 62, 6, "#ffe58a", "#ff9a3c", 5, 0.6], ["b", 40, 8, 10, "#31c9f7", "#a97cff", 11, 1.4],
  ["z", 22, 58, 5, "#ffe58a", "#ffb02e", 4, 0.3], ["b", 70, 78, 12, "#a97cff", "#e879f9", 10, 2.2], ["s", 52, 42, 4.5, "#7ce35b", "#2dd4bf", 6, 1.1],
  ["b", 95, 12, 9, "#ff9a3c", "#ff4d82", 8, 0.8], ["s", 12, 86, 5, "#31c9f7", "#5b8cff", 7, 1.8], ["z", 82, 36, 4.5, "#ff4d82", "#e879f9", 5, 2.6]];
/* a team's colour, darker (its mascot's own shade: components/Mascot.tsx) */
function darker(hex: string) {
  const h = hex.replace("#", ""), v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (!Number.isFinite(v)) return hex;
  return `rgb(${Math.round((v >> 16) * 0.65)},${Math.round(((v >> 8) & 255) * 0.65)},${Math.round((v & 255) * 0.65)})`;
}
const PUFFS = [[-1, -0.4], [1, -0.5], [-0.6, 0.6], [0.7, 0.5], [0, -1], [0, 0.8], [-1.2, 0.2], [1.2, 0.1]];

/* a team's mascot, its reactions drawn in its own body (so they move with it): front paws at the mouth (biting its
   nails), a teeth-gritted grimace, eyes screwed shut and a drop of sweat for when the bomb trembles */
function Biter({ i, kind, color, x, y, w, crown }: { i: number; kind: number; color: string; x: number; y: number; w: number; crown: boolean }) {
  const u = useId().replace(/:/g, ""), D = darker(color), k = ((kind % 8) + 8) % 8;
  const paw = (sx: number) => (<g transform={`translate(50 0) scale(${sx} 1) translate(-50 0)`}><path d="M41.5 81 Q37.5 88 30 91" fill="none" stroke={D} strokeWidth="7.5" strokeLinecap="round" />
    <ellipse cx="42.6" cy="76.5" rx="6.4" ry="7.6" fill={`url(#lrPaw${u})`} stroke="#15172a" strokeOpacity=".35" strokeWidth="1" />
    <g className="a-tips"><circle cx="38.6" cy="69.6" r="2.5" fill={D} /><circle cx="42.4" cy="68.4" r="2.6" fill={D} /><circle cx="46.2" cy="69.4" r="2.4" fill={D} />
      <path d="M40.5 71 V74 M44.4 70.5 V73.5" stroke="#15172a" strokeOpacity=".35" strokeWidth=".9" strokeLinecap="round" /></g>
    <ellipse cx="40.6" cy="78" rx="2" ry="3" fill="#fff" opacity=".22" /></g>);
  const wear = (<g className="lr-wear">
    <defs><radialGradient id={`lrPaw${u}`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor={color} /><stop offset="1" stopColor={D} /></radialGradient></defs>
    <g className="a-paws">{paw(1)}{paw(-1)}</g>
    <g className="a-gri"><rect x="40" y="66" width="20" height="10.5" rx="4.5" fill="#fff" stroke="#15172a" strokeWidth="2.4" /><path d="M41 71.2 H59 M45 66.6 V76 M50 66.6 V76 M55 66.6 V76" stroke="#15172a" strokeWidth="1.3" /></g>
    <path className="a-shut" d={k === 6 ? "M35 51 L42.5 56 L50 51 L57.5 56 L65 51" : "M31 46 L43 52.5 L31 59 M69 46 L57 52.5 L69 59"} fill="none" stroke="#15172a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <path className="a-swt" d="M81 26 C84 31 86 34 86 36.5 A5 5 0 0 1 76 36.5 C76 34 78 31 81 26 Z" fill="#a8e8ff" stroke="#15172a" strokeWidth="1.2" /></g>);
  return (
    <div className="lr-m" data-x={x} data-y={y} data-w={w} style={{ left: (x - w / 2).toFixed(2) + "cqw", bottom: y + "cqw", width: w + "cqw", ["--c" as string]: color, ["--c2" as string]: D, ["--bd" as string]: ((i * 7) % 5) * 0.04 + "s", ["--ex" as string]: EX[k] + "px" } as CSSProperties}>
      {/* (the leaders' crown, worn: fitted to the head, it moves with it, components/Crown.tsx: 2 Dec) */}
      <Mascot kind={kind} color={color} size={0} delay={i * 0.15} wear={wear} crown={crown} />
    </div>);
}

/* hold: the last picture, still (the screen check pictures it) */
/* dy: the fuse and the bomb lowered this much (cqw), to clear a tall scores bar (the TV with 3 to 8 teams) */
export function LastRound({ teams, phone, hold, dy = 0 }: { teams: LrTeam[]; phone?: boolean; hold?: boolean; dy?: number }) {
  const picks = useMascotPicks(), n = teams.length, ph = !!phone, u = useId().replace(/:/g, "");
  const [still] = useState(() => !!hold || motionOff());
  const H = ph ? 216.67 : 56.25, B = ph ? { x: 66, y: 70, r: 20 } : { x: 73, y: 27, r: 10 }, F = ph ? FUSE.ph : FUSE.tv, k = ph ? 2 : 1;
  const top = Math.max(...teams.map((t) => t.score));
  const S = spots(n, ph);
  const root = useRef<HTMLDivElement>(null);
  /* the spark, frame by frame: the fuse burning down, the smoke it leaves, the eyes following it */
  useLayoutEffect(() => {
    const st = root.current; if (!st || still) return;
    const path = st.querySelector<SVGPathElement>(".burn"), spk = st.querySelector<SVGGElement>(".spk");
    if (!path || !spk || !path.getTotalLength) return;
    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L} ${L}`;
    const ms = [...st.querySelectorAll<HTMLElement>(".lr-m")].map((m) => ({ pu: m.querySelector<SVGGElement>(".pu"), x: Number(m.dataset.x), y: H - Number(m.dataset.y) - Number(m.dataset.w) * 0.6 }));
    ms.forEach((m) => { if (m.pu) m.pu.style.transition = "none"; });
    const tr = [...st.querySelectorAll<SVGCircleElement>(".trail circle")].map((c, j) => { const tb = 0.15 + j * 0.21, q = path.getPointAtLength(Math.min(L * burn(tb), L - 0.01)); return { c, tb, x: q.x, y: q.y }; });
    const draw = (ms0: number) => {
      const t = ms0 / 1000, s = L * burn(t), on = t < LR_BOOM / 1000;
      path.style.strokeDashoffset = String(-s); const pt = path.getPointAtLength(Math.min(s, L - 0.01));
      spk.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`); spk.style.opacity = on ? "1" : "0";
      tr.forEach((q, j) => { const age = t - q.tb, life = 1.3;
        if (!on || age < 0 || age > life) { q.c.setAttribute("opacity", "0"); return; }
        q.c.setAttribute("cx", (q.x + age * (j % 2 ? 1.4 : -0.8) * k).toFixed(2)); q.c.setAttribute("cy", (q.y - age * 4.2 * k).toFixed(2));
        q.c.setAttribute("r", ((0.8 + age * 2) * k).toFixed(2)); q.c.setAttribute("opacity", (0.8 * (1 - age / life)).toFixed(3)); });
      ms.forEach((m) => { if (!m.pu) return; const ex = pt.x - m.x, ey = pt.y + dy - m.y, d = Math.hypot(ex, ey) || 1;
        m.pu.style.transform = on ? `translate(${(ex / d * 3.2).toFixed(2)}px, ${(ey / d * 3).toFixed(2)}px)` : "none"; });
    };
    draw(0);
    let raf = 0; const t0 = performance.now();
    const frame = (now: number) => { draw(now - t0); if (now - t0 < 3600) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [still, H, k, dy]);
  const emb = Array.from({ length: 12 }, (_, j) => { const a = j * 2.4 + 0.4, d = (2.4 + (j % 4) * 0.9) * k;
    return <circle key={j} r={((0.26 + (j % 3) * 0.1) * k).toFixed(2)} fill={["#fff6c8", "#ffd34d", "#ff8a2a"][j % 3]} style={{ ["--x" as string]: (Math.cos(a) * d).toFixed(2) + "px", ["--y" as string]: (Math.sin(a) * d + 1.2 * k).toFixed(2) + "px", ["--du" as string]: (0.45 + (j % 5) * 0.08).toFixed(2) + "s", ["--dl" as string]: (-(j * 0.07)).toFixed(2) + "s" } as CSSProperties} />; });
  return (
    <div ref={root} className={"lr n" + n + (ph ? " ph" : "") + (still ? " still" : "")} role="img" aria-label={`The last round. ${teams.map((t) => `${t.name} ${t.score}`).join(", ")}`}>
      {/* the background: always moving */}
      <div className="bgA" style={{ ["--bx" as string]: B.x + "cqw", ["--by" as string]: B.y + "cqw" } as CSSProperties} aria-hidden>
        <i className="sky" /><i className="dim" /><i className="ray" /><i className="pat" />
        {SHAPES.map(([t, x, y, w, c1, c2, d, dl], j) => <i key={j} className={"sh " + t} style={{ left: x + "%", top: y + "%", width: w * k + "cqw", ["--g1" as string]: c1, ["--g2" as string]: c2, ["--du" as string]: d + "s", ["--dl" as string]: -dl * 2 + "s" } as CSSProperties} />)}
        <i className="heat" /><i className="burst" />
      </div>
      {/* (the fuse and the bomb, lowered under a tall scores bar) */}
      <div className="lr-up" style={dy ? { transform: `translateY(${dy.toFixed(2)}cqw)` } : undefined}>
      <svg className="fz" viewBox={`0 0 100 ${H}`} style={{ height: H + "cqw" }} aria-hidden>
        <defs>
          <mask id={"lrBurn" + u} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height={H + 20}><path className="burn" d={F} fill="none" stroke="#fff" strokeWidth={4 * k} strokeLinecap="butt" /></mask>
          <radialGradient id={"lrSmk" + u}><stop offset="0" stopColor="#e4def0" stopOpacity=".9" /><stop offset=".6" stopColor="#b9b2cc" stopOpacity=".5" /><stop offset="1" stopColor="#b9b2cc" stopOpacity="0" /></radialGradient>
          <radialGradient id={"lrGlow" + u}><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#fff3a0" /><stop offset=".55" stopColor="#ffb02e" stopOpacity=".7" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient>
        </defs>
        <path className="ash" d={F} />
        <g mask={`url(#lrBurn${u})`}><path className="cord" d={F} /><path className="twist" d={F} /></g>
        <g className="trail" fill={`url(#lrSmk${u})`}>{Array.from({ length: 15 }, (_, j) => <circle key={j} r="0" opacity="0" />)}</g>
        <g className="spk" transform="translate(-20 -20)"><g className="emb">{emb}</g><circle r={5.6 * k} className="glow" fill={`url(#lrGlow${u})`} />
          <g className="rays">{Array.from({ length: 10 }, (_, j) => <path key={j} d={`M0 0 L${((j % 2 ? 2.6 : 4.2) * k).toFixed(1)} 0`} transform={`rotate(${j * 36})`} />)}</g><circle r={0.75 * k} fill="#fff" /></g>
      </svg>
      <i className="halo" style={{ left: B.x + "cqw", top: B.y + "cqw", width: B.r * 3.4 + "cqw" }} aria-hidden />
      <div className="bomb" style={{ left: B.x - B.r + "cqw", top: B.y - B.r + "cqw", width: 2 * B.r + "cqw" }} aria-hidden><svg viewBox="-50 -50 100 100"><defs>
        <radialGradient id={"lrBomb" + u} cx="34%" cy="30%" r="78%"><stop offset="0" stopColor="#8790b4" /><stop offset=".22" stopColor="#4a5175" /><stop offset=".55" stopColor="#22263d" /><stop offset=".85" stopColor="#0d0f1a" /><stop offset="1" stopColor="#05060b" /></radialGradient>
        <radialGradient id={"lrSpec" + u} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={"lrSteel" + u} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#2b2f40" /><stop offset=".3" stopColor="#9aa2bc" /><stop offset=".45" stopColor="#e6eaf5" /><stop offset=".65" stopColor="#6b728c" /><stop offset="1" stopColor="#22252f" /></linearGradient></defs>
        <g transform="rotate(-45)"><rect x="-17" y="-49" width="34" height="8" rx="2.5" fill={`url(#lrSteel${u})`} stroke="#0a0b14" strokeWidth="2" />
          <rect x="-13" y="-61" width="26" height="14" rx="2" fill={`url(#lrSteel${u})`} stroke="#0a0b14" strokeWidth="2" />
          <ellipse cx="0" cy="-61" rx="13" ry="3.6" fill="#c9cfdf" stroke="#0a0b14" strokeWidth="2" /><ellipse cx="0" cy="-61" rx="4.5" ry="1.6" fill="#15172a" />
          <circle cx="-9" cy="-45" r="1.5" fill="#eef1f8" /><circle cx="9" cy="-45" r="1.5" fill="#eef1f8" /><circle cx="0" cy="-45" r="1.5" fill="#eef1f8" /></g>
        <circle r="46" fill={`url(#lrBomb${u})`} stroke="#05060b" strokeWidth="2.6" />
        <path d="M40.2 -22.4 A46 46 0 0 1 -22.4 40.2 A58 58 0 0 0 40.2 -22.4 Z" fill="#ff8f6b" opacity=".36" />
        <path d="M44 -10 A46 46 0 0 1 10 44" fill="none" stroke="#ffd0a0" strokeWidth="1.6" strokeLinecap="round" opacity=".45" />
        <ellipse cx="-16" cy="-19" rx="20" ry="13" transform="rotate(-38 -16 -19)" fill={`url(#lrSpec${u})`} />
        <ellipse cx="-20" cy="-23" rx="7.5" ry="4" transform="rotate(-38 -20 -23)" fill="#fff" opacity=".9" /><circle cx="-7" cy="-31" r="2" fill="#fff" opacity=".7" /></svg></div>
      <i className="kab" style={{ left: B.x + "cqw", top: B.y + "cqw", width: B.r * 4.4 + "cqw" }} aria-hidden />
      <div className="smoke" style={{ left: B.x + "cqw", top: B.y + "cqw" }} aria-hidden>{PUFFS.map(([dx, dy], j) => <i key={j} style={{ ["--x" as string]: dx * B.r * 1.4 + "cqw", ["--y" as string]: dy * B.r * 1.2 + "cqw", ["--s" as string]: (1 + (j % 3) * 0.25).toFixed(2) } as CSSProperties} />)}</div>
      </div>
      {teams.map((t, i) => <Biter key={i} i={i} kind={mascotOf(picks, i)} color={t.color} x={S[i].x} y={S[i].y} w={S[i].w} crown={t.score === top && top > 0} />)}
      <div className="ttl" aria-hidden><span>The last</span> <span>round</span></div>
      <div className="flash" aria-hidden />
    </div>);
}

/* on the TV: over the stage from under its scores bar (the bar stays, as in every game) */
/* (hold: the last picture, still, and no sound: the screen check) */
export function LastRoundTv({ teams, hold }: { teams: LrTeam[]; hold?: boolean }) {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const [at, setAt] = useState<{ el: HTMLElement; top: number } | null>(null);
  useLayoutEffect(() => {
    const st = anchor?.closest(".tv-stage") as HTMLElement | null; if (!st) return;
    const bar = st.querySelector<HTMLElement>(".hud"), s = st.getBoundingClientRect(), k = s.height / 720 || 1;
    setAt({ el: st, top: bar ? Math.round((bar.getBoundingClientRect().bottom - s.top) / k) + 4 : 0 });
  }, [anchor]);
  useLastRoundSound(!hold);
  return <span ref={setAnchor} hidden>{at && createPortal(<div className="lr-tv" style={{ top: at.top }}><div className="lr-box" style={{ top: -at.top }}><LastRound teams={teams} hold={hold} dy={Math.max(0, at.top / 12.8 + 1.2 - 15.5)} /></div></div>, at.el)}</span>;
}

/* the phone's shape: held sideways, the TV's drawing */
function useSideways() {
  const [s, setS] = useState(false);
  useLayoutEffect(() => { const f = () => setS(window.innerWidth > window.innerHeight); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return s;
}
/* on a phone with no TV: under the phone's own header (held sideways, beside its column); upright, the top of the
   drawing, where nothing stands, goes under the header (the sound only on the phone running the game) */
export function LastRoundPhone({ teams, hold }: { teams: LrTeam[]; hold?: boolean }) {
  const side = useSideways(), box = useUnderHeader(side);
  return box && <div className={"lr-ph" + (side ? " side" : "")} style={{ top: box.top, left: box.left }}><div className="lr-box"><div className="lr-pic"><LastRound teams={teams} phone={!side} hold={hold} /></div></div></div>;
}
export function LastRoundPhoneShow({ teams }: { teams: LrTeam[] }) { useLastRoundSound(); return <LastRoundPhone teams={teams} />; }
