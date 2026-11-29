"use client";
/* THE ROOM'S REACTIONS (29 Nov, the owner: lib/react.ts). On a game's result, every phone on a team has a small pad of
   ten (two rows at most, under everything else): four faces drawn our way, and six of its own team's mascot: "Noob!",
   "Yay!", "Go back to school!", the twerk, "Chapeau!" (the bow, the hat lifted and put back) and "Boom!" (a jump, the
   confetti). Four taps each. What's tapped rises up the TV with the player's name; with no TV, up every phone, gone
   before the next question. Motion off: they still come up, still. */
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { MANY_COLORS } from "@/lib/many/logic";
import { REACTIONS, REACT_MAX, REACT_MS, type ReactId, type Reaction } from "@/lib/react";
import { sendAction } from "@/lib/supabase";
import { MyTeam } from "./PhoneMascot";
import { useNoTv } from "./NoTv";

/* the four faces, flat and round like the mascots' world (never the phone's own emoji) */
function Face({ id, size }: { id: ReactId; size: number }) {
  const s = { width: size, height: size, display: "block" } as const;
  if (id === "fire") return (<svg viewBox="0 0 40 40" style={s} aria-hidden><path d="M20 2 Q30 12 28 20 Q33 16 32 10 Q40 20 36 29 Q32 38 20 38 Q8 38 5 29 Q2 20 10 12 Q11 19 15 21 Q12 10 20 2 Z" fill="#ff7a1a" />
    <path d="M20 16 Q27 23 25 29 Q24 35 20 35 Q15 35 15 29 Q15 24 19 22 Q18 19 20 16 Z" fill="#f5c518" /></svg>);
  if (id === "clap") return (<svg viewBox="0 0 40 40" style={s} aria-hidden>
    <path d="M12 34 Q4 28 6 18 L9 8 Q10 5 13 6 L14 15 L18 4 Q19 1 22 2 Q24 3 23 6 L20 16 L26 6 Q28 4 30 6 Q31 8 29 11 L23 21 Q28 18 30 21 Q31 24 27 26 Q22 32 12 34 Z" fill="#f5c518" stroke="#8a6a0a" strokeWidth="1.2" />
    <path d="M30 2 l1 4 M36 6 l-3 2 M37 13 l-4 0" stroke="#fff6df" strokeWidth="2" strokeLinecap="round" /></svg>);
  /* a face: crying laughing, or shocked */
  return (<svg viewBox="0 0 40 40" style={s} aria-hidden><circle cx="20" cy="20" r="18" fill="#f5c518" stroke="#8a6a0a" strokeWidth="1.2" />
    {id === "lol" ? <><path d="M10 15 Q13 12 16 15 M24 15 Q27 12 30 15" stroke="#3a2a06" strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M10 22 Q20 34 30 22 Z" fill="#3a2a06" /><path d="M13 24 Q20 30 27 24" fill="#ff4d82" />
      <path d="M7 17 Q3 24 6 27 Q9 26 9 20 Z M33 17 Q37 24 34 27 Q31 26 31 20 Z" fill="#31c9f7" /></>
      : <><ellipse cx="14" cy="15" rx="3.2" ry="4.2" fill="#fff" /><ellipse cx="26" cy="15" rx="3.2" ry="4.2" fill="#fff" /><circle cx="14" cy="15.5" r="1.8" fill="#3a2a06" /><circle cx="26" cy="15.5" r="1.8" fill="#3a2a06" />
        <ellipse cx="20" cy="28" rx="4.5" ry="6" fill="#3a2a06" /><path d="M9 8 Q13 5 17 8 M23 8 Q27 5 31 8" stroke="#3a2a06" strokeWidth="1.8" fill="none" /></>}</svg>);
}
/* the top hat, for "Chapeau!" */
const Hat = () => (<svg viewBox="0 0 40 30" aria-hidden className="rx-hat"><rect x="9" y="2" width="22" height="20" rx="2" fill="#15172a" /><rect x="9" y="15" width="22" height="4" fill="#c0392b" /><rect x="2" y="21" width="36" height="5" rx="2.5" fill="#15172a" /></svg>);
const Cap = () => (<svg viewBox="0 0 60 40" aria-hidden className="rx-cap"><path d="M30 2 L58 13 L30 24 L2 13 Z" fill="#15172a" /><path d="M14 18 V28 Q30 36 46 28 V18 L30 24 Z" fill="#23264a" /><path d="M30 13 L48 19 V30" fill="none" stroke="#f5c518" strokeWidth="1.6" /></svg>);

/* one reaction: a face, or the team's mascot doing it (its line in a bubble) */
export function ReactIcon({ id, team, size, still }: { id: ReactId; team: number; size: number; still?: boolean }) {
  const picks = useMascotPicks(), R = REACTIONS.find((x) => x.id === id);
  if (!R?.mascot) return <span className={"rx-ic rx-" + id}><Face id={id} size={size} /></span>;
  return (<span className={"rx-ic rx-m rx-" + id + (still ? " still" : "")} style={{ width: size }}>
    <Mascot kind={mascotOf(picks, team)} color={MANY_COLORS[team] ?? "#31c9f7"} mood={id === "noob" ? "think" : id === "yay" || id === "boom" ? "yay" : "idle"} size={size} />
    {id === "chapeau" && <Hat />}{id === "school" && <Cap />}
    {id === "boom" && !still && <span className="rx-conf">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ ["--a" as string]: `${i * 45}deg`, ["--c" as string]: ["#f5c518", "#ff4d82", "#31c9f7", "#3ddc84"][i % 4] }} />)}</span>}
    {R.say && !still && <span className="rx-say">{R.say}</span>}
  </span>);
}

/* the pad, on a player's or a captain's phone (the host has no team): ten, five a row, and how many taps are left */
export function ReactPad({ code, k }: { code: string; k: string }) {
  const team = useContext(MyTeam);
  const [used, setUsed] = useState<{ k: string; n: number }>({ k, n: 0 });
  const n = used.k === k ? used.n : 0, left = REACT_MAX - n;
  if (team == null) return null;
  const tap = (r: ReactId) => {
    if (left <= 0) return;
    setUsed({ k, n: n + 1 });
    void sendAction(code, "react", { r, k }).catch(() => { /* a reaction lost is nothing: no message */ });
  };
  return (<div className="rx-pad" role="group" aria-label="React">
    <div className="rx-pad-head"><span>React</span><span>{left > 0 ? `${left} left` : "That's your four"}</span></div>
    <div className="rx-pad-grid">{REACTIONS.map((x) => (
      <button key={x.id} type="button" className="rx-btn" disabled={left <= 0} aria-label={x.label} onClick={() => tap(x.id)}>
        <ReactIcon id={x.id} team={team} size={x.mascot ? 26 : 30} still />{x.mascot && <span className="rx-btn-l">{x.short}</span>}</button>))}</div>
  </div>);
}

/* the reactions rising: on the TV's stage (stage), or over a phone's whole screen with no TV (phone) */
export function ReactLayer({ reacts, phone }: { reacts?: Reaction[]; phone?: boolean }) {
  const [up, setUp] = useState<(Reaction & { x: number })[]>([]);
  const seen = useRef(new Set<number>()), anchor = useRef<HTMLSpanElement>(null);
  const [stage, setStage] = useState<HTMLElement | null>(null);
  useEffect(() => { setStage(phone ? document.body : (anchor.current?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [phone]);
  useEffect(() => {
    const fresh = (reacts || []).filter((r) => !seen.current.has(r.id));
    if (!fresh.length) return;
    fresh.forEach((r) => seen.current.add(r.id));
    /* (each team its own lane across the screen, a little either way) */
    setUp((cur) => [...cur, ...fresh.map((r) => ({ ...r, x: 8 + ((r.team * 23 + (r.id * 37) % 17) % 84) }))]);
    const ids = fresh.map((r) => r.id), t = window.setTimeout(() => setUp((cur) => cur.filter((x) => !ids.includes(x.id))), REACT_MS);
    return () => clearTimeout(t);
  }, [reacts]);
  /* (a new screen: whatever's up goes) */
  useEffect(() => { if (!reacts?.length && seen.current.size > 200) seen.current.clear(); }, [reacts]);
  return (<span ref={anchor} hidden>{stage && up.length > 0 && createPortal(
    <div className={"rx-layer" + (phone ? " phone" : "")} aria-hidden>
      {up.map((r) => (<span key={r.id} className="rx-up" style={{ left: r.x + "%" }}>
        <ReactIcon id={r.r} team={r.team} size={phone ? 54 : 78} />
        <span className="rx-name" style={{ color: MANY_COLORS[r.team] }}>{r.name}</span>
      </span>))}
    </div>, stage)}</span>);
}

/* on a phone: the pad on a game's result (a player's or a captain's: the host has no team), and with no TV what the
   room taps, rising over the screen. A step behind (k): the TV and this phone agree which result it's for */
export function GameEndReact({ on, k, code, reacts }: { on: boolean; k: string; code: string; reacts?: Reaction[] }) {
  const noTv = useNoTv();
  return <>{on && <ReactPad code={code} k={k} />}{noTv && on && <ReactLayer reacts={reacts} phone />}</>;
}
