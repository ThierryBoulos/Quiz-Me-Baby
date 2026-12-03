"use client";
/* THE ROOM'S REACTIONS (29 Nov, the owner: lib/react.ts). On a game's result, every phone on a team has a small pad of
   ten (two rows at most, under everything else): five drawn our way (faces, the fire, the clap, the confetti), and five
   of its own team's mascot: "Noob!", "Yay!", "Go back to school!", the twerk (its back to the room), "Chapeau!" (the
   bow, the hat lifted and put back). Four taps each, never said: a fifth still clicks, but nothing goes up (30 Nov). What's tapped rises up the TV with the player's name; with no TV, up every phone, gone
   before the next question. Motion off: they still come up, still. */
import { useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { MANY_COLORS } from "@/lib/many/logic";
import { REACTIONS, REACT_MAX, REACT_MS, type ReactId, type Reaction } from "@/lib/react";
import { newTap, sendAction } from "@/lib/supabase";
import { hearReacts, sayReact } from "@/lib/liveCount";
import { MyTeam } from "./PhoneMascot";
import { useNoTv } from "./NoTv";

/* the five drawn ones, flat and round like the mascots' world (never the phone's own emoji). 30 Nov, the owner: a new
   surprised face and a new clap; the confetti on its own. 3 Dec: the clap is "Encore" (below) */
const SKIN = "#ffcf6b", SKIN_D = "#b8862a", FACE_D = "#8a6a0a", INKF = "#3a2a06";
function Face({ id, size }: { id: ReactId; size: number }) {
  const s = { width: size, height: size, display: "block", overflow: "visible" } as const, g = "rxg" + id;
  const ball = <><defs><radialGradient id={g} cx="38%" cy="30%" r="75%"><stop offset="0" stopColor="#ffe98a" /><stop offset=".6" stopColor="#f8c623" /><stop offset="1" stopColor="#e09a12" /></radialGradient></defs>
    <circle cx="20" cy="20" r="18" fill={`url(#${g})`} stroke={FACE_D} strokeWidth="1.2" /></>;
  if (id === "fire") return (<svg viewBox="0 0 40 40" style={s} aria-hidden><path d="M20 2 Q30 12 28 20 Q33 16 32 10 Q40 20 36 29 Q32 38 20 38 Q8 38 5 29 Q2 20 10 12 Q11 19 15 21 Q12 10 20 2 Z" fill="#ff7a1a" />
    <path d="M20 16 Q27 23 25 29 Q24 35 20 35 Q15 35 15 29 Q15 24 19 22 Q18 19 20 16 Z" fill="#f5c518" /></svg>);
  if (id === "clap") return <Clap size={size} />;
  if (id === "boom") return (<svg viewBox="0 0 40 40" style={s} aria-hidden>
    {/* the confetti: ribbons, squares and dots, the room's colours */}
    {[[8, 9, -30, "#ff4d82"], [30, 7, 25, "#31c9f7"], [20, 4, 0, "#f5c518"], [6, 24, 40, "#3ddc84"], [33, 22, -20, "#b18cff"], [19, 31, 15, "#ff9f43"], [13, 16, 60, "#f5c518"], [27, 15, -45, "#ff4d82"], [26, 32, 70, "#31c9f7"]].map(([x, y, r, c], i) => (
      i % 3 === 0 ? <path key={i} d={`M${x as number - 4} ${y} q2 -3 4 0 t4 0`} stroke={c as string} strokeWidth="2.4" fill="none" strokeLinecap="round" transform={`rotate(${r} ${x} ${y})`} />
        : i % 3 === 1 ? <rect key={i} x={x as number - 2.2} y={y as number - 2.2} width="4.4" height="4.4" rx=".6" fill={c as string} transform={`rotate(${r} ${x} ${y})`} />
          : <circle key={i} cx={x} cy={y} r="2.3" fill={c as string} />))}
  </svg>);
  if (id === "wow") return (<svg viewBox="0 0 40 40" style={s} aria-hidden>{ball}
    {/* shocked: eyebrows right up, wide eyes, the jaw dropped, hands to the cheeks */}
    <path d="M8.5 9.5 Q12.5 5.5 16.5 8.5 M23.5 8.5 Q27.5 5.5 31.5 9.5" stroke={INKF} strokeWidth="1.9" fill="none" strokeLinecap="round" />
    <ellipse cx="13.5" cy="16" rx="4.2" ry="5" fill="#fff" stroke={FACE_D} strokeWidth=".6" /><ellipse cx="26.5" cy="16" rx="4.2" ry="5" fill="#fff" stroke={FACE_D} strokeWidth=".6" />
    <circle cx="13.5" cy="16.8" r="2.1" fill={INKF} /><circle cx="26.5" cy="16.8" r="2.1" fill={INKF} /><circle cx="14.3" cy="15.9" r=".7" fill="#fff" /><circle cx="27.3" cy="15.9" r=".7" fill="#fff" />
    <ellipse cx="20" cy="29" rx="4.6" ry="6.2" fill="#5a1414" /><ellipse cx="20" cy="32.6" rx="3" ry="1.9" fill="#ff6b8a" />
    <ellipse cx="7.5" cy="24" rx="3" ry="2" fill="#ff9aa8" opacity=".7" /><ellipse cx="32.5" cy="24" rx="3" ry="2" fill="#ff9aa8" opacity=".7" />
    <path d="M2 30 Q1 22 6 21 Q9 21 9 25 L8.5 33 Q5 36 2 30 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="1" /><path d="M38 30 Q39 22 34 21 Q31 21 31 25 L31.5 33 Q35 36 38 30 Z" fill={SKIN} stroke={SKIN_D} strokeWidth="1" />
  </svg>);
  /* crying laughing */
  return (<svg viewBox="0 0 40 40" style={s} aria-hidden>{ball}
    <path d="M10 15 Q13 12 16 15 M24 15 Q27 12 30 15" stroke={INKF} strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M10 22 Q20 34 30 22 Z" fill={INKF} /><path d="M13 24 Q20 30 27 24" fill="#ff4d82" />
    <path d="M7 17 Q3 24 6 27 Q9 26 9 20 Z M33 17 Q37 24 34 27 Q31 26 31 20 Z" fill="#31c9f7" /></svg>);
}
/* the clap: "Encore" (3 Dec, the owner's pick). The emoji's two yellow hands, each one smooth shape; rising, they go
   clap, clap, CLAP (the CSS, .rx-clap): the small claps flash the burst marks, the big one throws a ring of four-pointed
   stars in the room's colours. Still (the pad, motion off): the hands and the marks, no stars */
const CL_HAND = "M-7 1.5 C-7.6 -4 -7.9 -9 -7.4 -14 L-7.4 -19.2 A1.85 1.85 0 0 1 -3.7 -19.6 L-3.7 -24.2 A1.85 1.85 0 0 1 0 -24.5" +
  " L0 -26.2 A1.8 1.8 0 0 1 3.6 -26.2 L3.6 -23.4 A1.8 1.8 0 0 1 7.2 -23.2 L7.3 -14.6 Q7.5 -12.6 8.7 -14.9" +
  " A1.95 1.95 0 0 1 12.2 -13.4 C12.1 -9 10.8 -4.6 8.4 -0.6 L7.6 1.5 Q0 3.4 -7 1.5 Z";
const CL_CREASE = "M-3.7 -19.4 L-3.6 -11.5 M0 -24.4 L0.1 -12.2 M3.6 -23.3 L3.6 -12.4 M8.6 -14.6 Q9.6 -9.5 8.4 -6.5";
const CL_SHEEN = "M-5.6 -18.8 L-5.6 -9 Q-5.4 -5 -4 -2.5 Q-6.2 -6 -6.1 -12 Z M-1.9 -24 L-1.9 -15 Q-1.8 -13.5 -1.2 -13 L-1.2 -23.6 Z M1.7 -26 L1.7 -15 L2.3 -14.6 L2.3 -25.8 Z";
const CL_SHADE = "M10.9 -12 C10.8 -8.6 9.7 -4.8 7.6 -1 L6.6 1.2 Q8.4 -3 8.8 -7 Z";
const CL_BURST: [number, number, number, number][] = [[6, 7.5, -40, 1], [12, 2.8, -12, .85], [3, 14.5, -72, .8], [29.5, 9, 40, 1], [35.5, 16.5, 72, .85], [24.5, 4.5, 18, .75]];
const CL_STARS: [string, number, number][] = [["#f5c518", 14, 2.6], ["#ff4d82", 4, 8.5], ["#31c9f7", 27.5, 5.5], ["#3ddc84", 35.5, 14.5], ["#b18cff", 37, 25]];
const clSpark = (x: number, y: number, r: number) => { const q = r * .22;
  return `M${x} ${y - r} Q${x + q} ${y - q} ${x + r} ${y} Q${x + q} ${y + q} ${x} ${y + r} Q${x - q} ${y + q} ${x - r} ${y} Q${x - q} ${y - q} ${x} ${y - r} Z`; };
function ClapHand({ fill, sheen, shade }: { fill: string; sheen: string; shade: string }) {
  return (<><path d={CL_HAND} fill={fill} stroke="#b9730c" strokeWidth="1" strokeLinejoin="round" />
    <path d={CL_SHADE} fill={shade} opacity=".55" /><path d={CL_SHEEN} fill={sheen} opacity=".4" />
    <path d={CL_CREASE} fill="none" stroke="#a8650a" strokeWidth=".75" strokeLinecap="round" opacity=".6" /></>);
}
function Clap({ size }: { size: number }) {
  const g = "rxcl" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (<svg viewBox="0 0 40 40" style={{ width: size, height: size, display: "block", overflow: "visible" }} aria-hidden>
    <defs><linearGradient id={g + "f"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe680" /><stop offset=".5" stopColor="#ffcc33" /><stop offset="1" stopColor="#f4a91a" /></linearGradient>
      <linearGradient id={g + "b"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd95a" /><stop offset=".55" stopColor="#f6b726" /><stop offset="1" stopColor="#e09412" /></linearGradient></defs>
    <g className="cl-st">{CL_STARS.map(([c, x, y]) => <path key={c} d={clSpark(x, y, 2.9)} fill={c} />)}</g>
    <g className="cl-bu" fill="#fff6df">{CL_BURST.map(([x, y, a, k], i) => <path key={i} d="M0 -3.4 L2.3 2.3 L-2.3 2.3 Z" transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} />)}</g>
    <g className="cl-pk">
      <g className="cl-hb"><g transform="translate(24.5 34.5) rotate(-34) scale(1.02)"><ClapHand fill={`url(#${g}b)`} sheen="#fff1b0" shade="#d98a0c" /></g></g>
      <g className="cl-hf"><g transform="translate(29 36.8) rotate(-34) scale(1.02)"><ClapHand fill={`url(#${g}f)`} sheen="#fff6c9" shade="#e39a14" /></g></g>
    </g></svg>);
}
/* the top hat, for "Chapeau!" */
const Hat = () => (<svg viewBox="0 0 40 30" aria-hidden className="rx-hat"><rect x="9" y="2" width="22" height="20" rx="2" fill="#15172a" /><rect x="9" y="15" width="22" height="4" fill="#c0392b" /><rect x="2" y="21" width="36" height="5" rx="2.5" fill="#15172a" /></svg>);
const Cap = () => (<svg viewBox="0 0 60 40" aria-hidden className="rx-cap"><path d="M30 2 L58 13 L30 24 L2 13 Z" fill="#15172a" /><path d="M14 18 V28 Q30 36 46 28 V18 L30 24 Z" fill="#23264a" /><path d="M30 13 L48 19 V30" fill="none" stroke="#f5c518" strokeWidth="1.6" /></svg>);

/* one reaction: a face, or the team's mascot doing it (its line in a bubble) */
export function ReactIcon({ id, team, size, still }: { id: ReactId; team: number; size: number; still?: boolean }) {
  const picks = useMascotPicks(), R = REACTIONS.find((x) => x.id === id);
  if (!R?.mascot) return (<span className={"rx-ic rx-" + id + (still ? " still" : "")}><Face id={id} size={size} />
    {/* (the confetti, rising: a burst of it as well) */}
    {id === "boom" && !still && <span className="rx-conf">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * 30}deg`, ["--c" as string]: ["#f5c518", "#ff4d82", "#31c9f7", "#3ddc84", "#b18cff", "#ff9f43"][i % 6] }} />)}</span>}</span>);
  return (<span className={"rx-ic rx-m rx-" + id + (still ? " still" : "")} style={{ width: size }}>
    <Mascot kind={mascotOf(picks, team)} color={MANY_COLORS[team] ?? "#31c9f7"} mood={id === "noob" ? "think" : id === "yay" ? "yay" : "idle"} size={size} />
    {id === "chapeau" && <Hat />}{id === "school" && <Cap />}
    {R.say && !still && <span className="rx-say">{R.say}</span>}
  </span>);
}

/* the pad, on a player's or a captain's phone (the host has no team): ten, five a row. A fifth tap still clicks, but
   isn't sent (30 Nov, the owner: "let them click, but don't make it go up… no need to mention the limit") */
export function ReactPad({ code, k, name }: { code: string; k: string; name: string }) {
  const team = useContext(MyTeam);
  const [used, setUsed] = useState<{ k: string; n: number }>({ k, n: 0 });
  const n = used.k === k ? used.n : 0;
  if (team == null) return null;
  const tap = (r: ReactId) => {
    setUsed({ k, n: n + 1 });
    if (n >= REACT_MAX) return;
    /* (said on the quick line at once, and sent to the game as before: the same tag on both, 2 Dec) */
    const tap = newTap();
    sayReact({ tap, r, k, team, name: name.slice(0, 18) });
    void sendAction(code, "react", { r, k, tap }).catch(() => { /* a reaction lost is nothing: no message */ });
  };
  return (<div className="rx-pad" role="group" aria-label="React">
    <div className="rx-pad-head"><span>React</span></div>
    <div className="rx-pad-grid">{REACTIONS.map((x) => (
      <button key={x.id} type="button" className="rx-btn" aria-label={x.label} onClick={() => tap(x.id)}>
        <ReactIcon id={x.id} team={team} size={x.mascot ? 26 : 30} still />{x.mascot && <span className="rx-btn-l">{x.short}</span>}</button>))}</div>
  </div>);
}

/* the reactions rising: on the TV's stage (stage), or over a phone's whole screen with no TV (phone). Each comes the
   quick way (the tapping phone's own word, for this result: k) or in the game's next screen, whichever is first; the
   second is nothing (2 Dec) */
type Up = Reaction & { x: number; key: string };
const upKey = (r: Reaction) => r.tap ? "t" + r.tap : "n" + r.id;
const lane = (team: number, n: number) => 8 + ((team * 23 + n % 17) % 84);
export function ReactLayer({ reacts, phone, k, on }: { reacts?: Reaction[]; phone?: boolean; k?: string; on?: boolean }) {
  const [up, setUp] = useState<Up[]>([]);
  const seen = useRef(new Set<string>()), anchor = useRef<HTMLSpanElement>(null), per = useRef<{ k: string; n: Record<string, number> }>({ k: "", n: {} });
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const show = (list: Up[]) => {
    setUp((cur) => [...cur, ...list]);
    const keys = list.map((r) => r.key);
    timers.current.push(window.setTimeout(() => setUp((cur) => cur.filter((x) => !keys.includes(x.key))), REACT_MS));
  };
  /* the quick way: on this result only, four a player at most (as the game counts them) */
  const live = useRef({ k, on }); live.current = { k, on };
  useEffect(() => hearReacts((x) => {
    const L = live.current;
    if (!L.on || !L.k || x.k !== L.k) return;
    const key = "t" + x.tap;
    if (seen.current.has(key)) return;
    if (per.current.k !== x.k) per.current = { k: x.k, n: {} };
    const who = x.team + "|" + x.name;
    if ((per.current.n[who] ?? 0) >= REACT_MAX) return;
    per.current.n[who] = (per.current.n[who] ?? 0) + 1;
    seen.current.add(key);
    let h = 0; for (const c of x.tap) h = (h * 31 + c.charCodeAt(0)) % 9973;
    show([{ id: 0, r: x.r, team: x.team, name: x.name, at: Date.now(), tap: x.tap, key, x: lane(x.team, h) }]);
  }), []);
  const [stage, setStage] = useState<HTMLElement | null>(null);
  useEffect(() => { setStage(phone ? document.body : (anchor.current?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [phone]);
  useEffect(() => {
    const fresh = (reacts || []).filter((r) => !seen.current.has(upKey(r)));
    if (!fresh.length) return;
    fresh.forEach((r) => seen.current.add(upKey(r)));
    /* (each team its own lane across the screen, a little either way) */
    show(fresh.map((r) => ({ ...r, key: upKey(r), x: lane(r.team, r.id * 37) })));
  }, [reacts]);
  /* (a new screen: whatever's up goes) */
  useEffect(() => { if (!reacts?.length && seen.current.size > 200) seen.current.clear(); }, [reacts]);
  return (<span ref={anchor} hidden>{stage && up.length > 0 && createPortal(
    <div className={"rx-layer" + (phone ? " phone" : "")} aria-hidden>
      {up.map((r) => (<span key={r.key} className="rx-up" style={{ left: r.x + "%" }}>
        <ReactIcon id={r.r} team={r.team} size={phone ? 54 : 78} />
        <span className="rx-name" style={{ color: MANY_COLORS[r.team] }}>{r.name}</span>
      </span>))}
    </div>, stage)}</span>);
}

/* on a phone: the pad on a game's result (a player's or a captain's: the host has no team), and with no TV what the
   room taps, rising over the screen. A step behind (k): the TV and this phone agree which result it's for */
export function GameEndReact({ on, k, code, reacts, name }: { on: boolean; k: string; code: string; reacts?: Reaction[]; name: string }) {
  const noTv = useNoTv();
  return <>{on && <ReactPad code={code} k={k} name={name} />}{noTv && on && <ReactLayer reacts={reacts} phone k={k} on={on} />}</>;
}
