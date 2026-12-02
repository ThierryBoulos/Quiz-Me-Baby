"use client";
/* THE LEADERBOARD (30 Nov, the owner's pick: "the stripe leaderboard… for 2-8 teams", with the mascots "properly
   designed… the crown as well"). After every mini-game and every standard round, the moment the next one's intro comes
   up: full screen on the TV for about 7 seconds, then it goes by itself. A band for each team sweeps in where it was
   before the game, they all slide to their new places (an arrow for a team that went up or down), the game's points pop
   up and run into each total, and the crown drops onto the leader's mascot's head; then the bands sweep out. The phones
   say "Look at the TV" meanwhile; with no TV, the same board, smaller, on every phone.
   One piece for every setup: the TV (components/TvGame.tsx, components/many/TvMany.tsx) and the phones
   (components/PhoneGame.tsx, components/many/PhoneMany.tsx) each tell it what screen is up and the totals. */
import { nextMc } from "@/lib/mcLines";
import { mcPlay } from "@/lib/mcVoice";
import { useShowOn } from "@/lib/showHold";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { useNoTv } from "./NoTv";
import { Snd } from "@/lib/sound";
import { LeadTwerk, leadChange, twerkMs, useTwerkNow, useTwerkSound } from "./LeadTwerk";

export type LbTeam = { name: string; score: number; color: string };
export type LbRow = LbTeam & { team: number; before: number };
export const LB_MS = 7600;
/* a game's result, 2 teams (3-8: "summary") */
export const isResult2 = (sc: string) => /Summary$/.test(sc) || sc === "roundScore" || sc === "auctionResult";

/* when it plays: the totals at each intro are kept; a game's result seen since, and the next intro is up, it plays once,
   from the totals at the last intro to these. (Kept for the page, and the tab: a reload mid-night doesn't lose them.) */
export function useLeaderboard(code: string | undefined, screen: string, result: boolean, intro: boolean, teams: LbTeam[]): LbRow[] | null {
  const [rows, setRows] = useState<LbRow[] | null>(null);
  const mem = useRef<{ start: number[] | null; saw: boolean } | null>(null);
  const scores = teams.map((t) => t.score).join(",");
  useEffect(() => {
    /* (the screen check can ask for it: window.__qmbLb, the totals before) */
    if (typeof window === "undefined") return;
    const ask = (window as unknown as { __qmbLb?: number[] }).__qmbLb;
    if (ask) { setRows(teams.map((t, i) => ({ ...t, team: i, before: ask[i] ?? t.score }))); return; }
    const key = "qmb-lb:" + (code || "");
    if (!mem.current) { try { mem.current = JSON.parse(sessionStorage.getItem(key) || "null"); } catch { /* none kept */ } }
    const m = (mem.current ||= { start: null, saw: false });
    const now = teams.map((t) => t.score);
    if (result) m.saw = true;
    else if (intro) {
      if (m.saw && m.start && m.start.length === now.length) {
        const before = m.start;
        const lbRows = teams.map((x, i) => ({ ...x, team: i, before: before[i] }));
        /* (half-time waits for the twerk too, when the lead changed at that board: 2 Dec) */
        lbEnd = Date.now() + LB_MS + (leadChange(lbRows) ? twerkMs() : 0);
        setRows(lbRows);
      }
      m.saw = false; m.start = now;
    } else if (screen === "final") m.saw = false;
    try { sessionStorage.setItem(key, JSON.stringify(m)); } catch { /* fine without */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, screen, result, intro, scores]);
  /* (then it goes by itself) */
  useEffect(() => {
    if (!rows || typeof window === "undefined" || (window as unknown as { __qmbLb?: number[] }).__qmbLb) return;
    /* (a lead change: the twerk after the board, components/LeadTwerk.tsx: 2 Dec, the owner) */
    const t = window.setTimeout(() => setRows(null), LB_MS + (leadChange(rows) ? twerkMs() : 0));
    return () => clearTimeout(t);
  }, [rows]);
  useShowOn("leaderboard", !!rows);   // (and the twerk after it; never cut short: lib/showHold.ts)
  return rows;
}

/* when the board playing now on this screen goes (half-time comes straight after it: components/Halftime.tsx) */
let lbEnd = 0;
export const lbLeft = () => Math.max(0, lbEnd - Date.now());

/* places, tied teams sharing one (1, 1, 3…) */
const placesOf = (v: number[]) => v.map((x) => 1 + v.filter((y) => y > x).length);

/* the total running up, from before to after, a moment in */
function Count({ from, to, at }: { from: number; to: number; at: number }) {
  const [v, setV] = useState(from);
  useEffect(() => {
    if (from === to) { setV(to); return; }
    let raf = 0; const t0 = performance.now() + at;
    const go = (now: number) => { const k = Math.min(1, Math.max(0, (now - t0) / 900)); setV(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [from, to, at]);
  return <>{v}</>;
}

/* the crown, made to sit on a head: a gold band with five points and three stones */
const Crown = () => (<svg className="lb-crown" viewBox="0 0 48 30" aria-hidden><defs><linearGradient id="lbCrownG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe98a" /><stop offset="1" stopColor="#d99a0b" /></linearGradient></defs>
  <path d="M4 26 L2 7 L13 16 L24 2 L35 16 L46 7 L44 26 Z" fill="url(#lbCrownG)" stroke="#8a5a0a" strokeWidth="1.6" strokeLinejoin="round" />
  <rect x="4" y="22" width="40" height="6" rx="2" fill="#f5c518" stroke="#8a5a0a" strokeWidth="1.4" />
  <circle cx="24" cy="15" r="2.6" fill="#ff4d82" /><circle cx="13.5" cy="19" r="2" fill="#31c9f7" /><circle cx="34.5" cy="19" r="2" fill="#3ddc84" />
  <circle cx="2" cy="7" r="2" fill="#ffe98a" /><circle cx="24" cy="2" r="2" fill="#ffe98a" /><circle cx="46" cy="7" r="2" fill="#ffe98a" /></svg>);
const UP = <svg viewBox="0 0 20 20" aria-hidden><path d="M10 2 L19 13 H13 V18 H7 V13 H1 Z" fill="#3ddc84" stroke="#0a3a1c" strokeWidth="1.4" /></svg>;
const DOWN = <svg viewBox="0 0 20 20" aria-hidden><path d="M10 18 L19 7 H13 V2 H7 V7 H1 Z" fill="#ff4d6a" stroke="#4a0a14" strokeWidth="1.4" /></svg>;

/* the board itself: the TV's whole stage, or a phone's card (smaller) */
export function LeaderboardBoard({ rows, phone }: { rows: LbRow[]; phone?: boolean }) {
  const picks = useMascotPicks();
  const after = rows.map((r) => r.score), place = placesOf(after), placeWas = placesOf(rows.map((r) => r.before));
  /* the order now (best first; tied, as they were), and as it was before the game */
  const by = (v: number[]) => rows.map((_, i) => i).sort((a, b) => v[b] - v[a] || rows[b].before - rows[a].before || a - b);
  const now = by(after), was = by(rows.map((r) => r.before));
  const n = rows.length, two = n === 2;
  /* sizes in the board's own width (cqw): the TV's 16:9, the phone's as tall as it needs */
  const top = phone ? 15 : 10.5, h = phone ? 13.5 : two ? 15 : Math.min(9.6, (53 - top) / n), gap = two && !phone ? 3 : 0;
  const y0 = two && !phone ? (56.25 - top - 2 * h - gap) / 2 + top - 2 : top;
  const y = (k: number) => `${y0 + k * (h + gap)}cqw`;
  const height = phone ? top + n * h + 3 : 56.25;
  return (<div className={"lb" + (phone ? " lb-phone" : "") + (two ? " lb-two" : "")} style={{ ["--H" as string]: height + "cqw" } as CSSProperties} aria-label="Leaderboard">
    {!phone && <div className="lb-rays" />}
    <div className="lb-title">Leaderboard</div>
    {now.map((i, k) => {
      const r = rows[i], prev = was.indexOf(i), gain = r.score - r.before, lead = place[i] === 1 && r.score > 0;
      return (<div key={i} className="lb-band" style={{ ["--h" as string]: h + "cqw", ["--y0" as string]: y(prev), ["--y1" as string]: y(k), ["--d" as string]: prev * 0.08 + "s", ["--c" as string]: r.color } as CSSProperties}>
        <div className="lb-bar" />
        {/* (the place it had, then, once they've moved, the place it has) */}
        {placeWas[i] !== place[i] ? <><span className="lb-rk was">{placeWas[i]}</span><span className="lb-rk now">{place[i]}</span></> : <span className="lb-rk">{place[i]}</span>}
        <span className="lb-m"><Mascot kind={mascotOf(picks, r.team)} color={r.color} mood={lead ? "yay" : "idle"} size={0} />{lead && <Crown />}</span>
        <span className="lb-nm"><bdi>{r.name}</bdi></span>
        {gain !== 0 && <span className={"lb-gain" + (gain < 0 ? " neg" : "")}>{gain > 0 ? "+" + gain : "−" + -gain}</span>}
        <span className="lb-tot"><Count from={r.before} to={r.score} at={3200} /></span>
        {prev !== k && <span className="lb-arr">{prev > k ? UP : DOWN}</span>}
      </div>);
    })}
  </div>);
}

/* the MC on the team at the bottom, once the rows have settled (1 Dec: data/voice/mc-lines.json, the leaderboard's lines);
   with 3 teams or more, sometimes the line about the middle of the table */
const lbSaid: string[] = [];
function useLastPlaceLine(playing: boolean, n: number) {
  useEffect(() => { if (!playing) return;
    const id = nextMc(n > 2 && Math.random() < 0.25 ? "lastPlaceMany" : "lastPlace", () => lbSaid, Math.random); if (id) mcPlay([id], 3600); }, [playing]);   // eslint-disable-line react-hooks/exhaustive-deps
}

/* the TV: over the whole stage while it plays */
export function LeaderboardTv({ rows }: { rows: LbRow[] | null }) {
  const anchor = useRef<HTMLSpanElement>(null), [stage, setStage] = useState<HTMLElement | null>(null);
  useEffect(() => { setStage((anchor.current?.closest(".tv-stage") as HTMLElement | null) ?? null); }, []);
  /* ("Shuffle and ding", the owner's pick, 30 Nov: the ticks as the rows swap, at 2.2 s, the bell as the leader settles) */
  const playing = !!rows;
  useEffect(() => { if (playing) { try { Snd.shuffle(2.2); } catch { /* no audio */ } } }, [playing]);
  useLastPlaceLine(playing, rows?.length ?? 0);
  /* (then, when a new team has taken first place, the twerk: components/LeadTwerk.tsx) */
  const tw = useTwerkNow(rows, LB_MS);
  useTwerkSound(tw);
  return <span ref={anchor} hidden>{stage && rows && createPortal(tw
    ? <div className="tw-tv" aria-live="polite" style={{ ["--tw" as string]: twerkMs() + "ms" } as CSSProperties}><LeadTwerk rows={rows} /></div>
    : <div className="lb-tv" aria-live="polite"><LeaderboardBoard rows={rows} /></div>, stage)}</span>;
}

/* a phone: "Look at the TV" while the TV plays it; with no TV, the board itself, smaller */
export function LeaderboardPhone({ rows }: { rows: LbRow[] | null }) {
  const noTv = useNoTv();
  /* (no TV: the TV's "Shuffle and ding" on the phone running the game; lib/sound keeps the others quiet) */
  const playing = noTv && !!rows;
  useEffect(() => { if (playing) { try { Snd.shuffle(2.2); } catch { /* no audio */ } } }, [playing]);
  useLastPlaceLine(playing, rows?.length ?? 0);
  /* (then the twerk on a lead change: with no TV, the whole screen, its sound on the phone running the game; with a TV,
     still "Look at the TV") */
  const tw = useTwerkNow(rows, LB_MS);
  useTwerkSound(noTv && tw);
  if (!rows) return null;
  if (tw && noTv) return <div className="tw-ph" role="status" style={{ ["--tw" as string]: twerkMs() + "ms" } as CSSProperties}><LeadTwerk rows={rows} fit /></div>;
  if (tw) return (<div key="tw" className="lb-ph" role="status" style={{ animationDuration: twerkMs() + "ms" }}><div className="lb-look"><svg viewBox="0 0 48 40" aria-hidden><rect x="3" y="3" width="42" height="27" rx="4" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M16 37 H32 M24 30 V37" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      <span>Look at the TV</span></div></div>);
  return (<div className="lb-ph" role="status">{noTv ? <div className="lb-ph-card"><LeaderboardBoard rows={rows} phone /></div>
    : <div className="lb-look"><svg viewBox="0 0 48 40" aria-hidden><rect x="3" y="3" width="42" height="27" rx="4" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M16 37 H32 M24 30 V37" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      <span>Look at the TV</span></div>}</div>);
}
