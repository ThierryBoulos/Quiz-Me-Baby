"use client";
/* Majority Rules' screens, one copy for every setup (25 Nov, the owner's answers 1 to 18): who plays before Start (the
   TV's lists, names in a line with commas so four teams of eight fit; a phone's list), the question up and its
   reveal on the TV, and every player's four buttons. Each setup hands in its teams, its counts and its clock.
   Up to four teams each team has its own count (who has answered; who picked each answer); from five, the room's. */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Dot } from "./many/PartsMany";
import { MAJ, type MrLog } from "@/lib/minis/majority";
import { sendAction, newTap } from "@/lib/supabase";
import { buzzHand } from "./PhoneBits";
import { d } from "./TvBits";
import { FitLine } from "./Fit";
import { motionOff } from "./Marquee";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { WaitMascot } from "./PhoneMascot";

export type MrTeam = { name: string; color: string };
export type MrEntry = { name: string; team: number; here?: boolean; out?: boolean };
const bare = (n: string) => n.replace(/[⁨⁩]/g, "");

/* ---- before Start: who plays ---- */
/* the TV: how to join, the QR code and the room's code side by side (one copy for every setup, the 3-to-8 one: 25 Nov,
   the owner) */
export function MajorityJoin({ join, dense }: { join: { url: string; code: string }; dense?: boolean }) {
  return (
    <div className="flex items-center gap-5">
      <div className="rounded-[16px] p-2.5 bg-[#f4f6ff] shrink-0"><QRCodeSVG value={join.url} size={dense ? 112 : 132} bgColor="#f4f6ff" fgColor="#04050e" title="Scan to join this game" /></div>
      <div className="min-w-0">
        <div className="eyebrow text-18 whitespace-nowrap">Not in yet? Join with</div>
        <div className="display leading-none mt-1" style={{ fontSize: dense ? 60 : 72, color: "var(--color-gold)", letterSpacing: "0.08em" }}>{join.code}</div>
      </div>
    </div>);
}
/* the TV: each team's name and count (taken off doesn't count), then its names in a line: grey, not on the game
   screen; crossed out, taken off */
export function WhoPlaysTv({ teams, list }: { teams: MrTeam[]; list: MrEntry[] }) {
  const k = teams.length, fs = k <= 2 ? 22 : k <= 4 ? 19 : 16;
  return (
    <div className="card !py-3 !px-4 flex flex-col gap-2 text-left" role="list" aria-label="Who plays, team by team">
      <div className="eyebrow text-18">{MAJ.listHead}</div>
      {teams.map((t, i) => { const L = list.filter((x) => x.team === i), n = L.filter((x) => !x.out).length; return (
        <div key={i} role="listitem" className="leading-snug break-words" style={{ fontSize: fs }}>
          <span className="font-bold whitespace-nowrap inline-flex items-center gap-1.5 align-middle mr-1.5" style={{ color: t.color }}>
            {k > 2 && <Dot t={i} color={t.color} size={fs - 2} />}<bdi>{t.name}</bdi> · {n}</span>
          {L.length ? L.map((x, j) => (
            <span key={x.name} style={{ color: x.out || !x.here ? "var(--color-ink-3)" : undefined, textDecoration: x.out ? "line-through" : undefined }}>
              <bdi>{x.name}</bdi>{j < L.length - 1 ? ", " : ""}</span>))
            : <span className="text-[var(--color-ink-3)]">{MAJ.nobody}</span>}
        </div>); })}
      <div className="text-14 text-[var(--color-ink-3)]">{MAJ.key}</div>
    </div>);
}

/* a phone: its own team's list (the host: every team's, with Take off and Put back); with 2 teams and no host, a
   captain can ask to take an absent teammate off (ask) */
export function WhoPlaysPhone({ teams, list, me, host, busy, onToggle, ask, during }: {
  teams: MrTeam[]; list: MrEntry[]; me: { name: string; team: number | null }; host?: boolean; busy?: boolean;
  onToggle?: (name: string) => void; ask?: (x: MrEntry) => ((() => void) | null);
  during?: boolean;   // after Start: the fixed list; a change counts from the next question
}) {
  const mine = list.find((x) => bare(x.name) === me.name), k = teams.length;
  const show = host ? teams.map((_, i) => i) : me.team != null ? [me.team] : [];
  return (
    <div className="card flex flex-col gap-2 !p-3">
      <div className="eyebrow">{host || during ? MAJ.hostHead : MAJ.listHead}</div>
      {!host && !during && !(mine && !mine.out) && <p className="text-center font-bold text-16" role="status">{MAJ.notOn}</p>}
      <div className={"grid gap-3 " + (host && k === 2 ? "grid-cols-2" : "grid-cols-1")}>{show.map((t) => { const L = list.filter((x) => x.team === t); return (
        <div key={t} className="flex flex-col gap-1 min-w-0">
          <div className="eyebrow flex items-center gap-1.5 min-w-0" style={{ color: teams[t]?.color }}>{k > 2 && <Dot t={t} color={teams[t]?.color} size={14} />}<FitLine><bdi>{teams[t]?.name}</bdi></FitLine><span className="shrink-0 whitespace-nowrap">· {L.filter((x) => !x.out).length}</span></div>
          {L.map((x) => { const a = ask?.(x); return (
            <div key={x.name} className="flex items-center gap-1.5 text-14 min-h-[32px]" style={{ opacity: x.out ? 0.45 : 1 }}>
              <span aria-hidden style={{ color: x.here ? "var(--color-ok)" : "var(--color-ink-3)" }}>{x.here ? "●" : "○"}</span>
              <span className="flex-1 min-w-0 truncate" style={{ textDecoration: x.out ? "line-through" : undefined }}><bdi>{x.name}</bdi></span>
              {host && onToggle && <button className="btn btn-sm !min-h-[32px] !px-2 !text-12 shrink-0" disabled={busy} aria-label={`${x.out ? "Put back" : "Take off"}: ${bare(x.name)}`} onClick={() => onToggle(x.name)}>{x.out ? "Put back" : "Take off"}</button>}
              {a && <button className="btn btn-sm !min-h-[32px] !px-2 !text-12 shrink-0" disabled={busy} aria-label={`Not here: ask to take ${bare(x.name)} off`} onClick={a}>Not here</button>}
            </div>); })}
          {!L.length && <div className="text-14 text-[var(--color-ink-3)]">{MAJ.nobody}</div>}
        </div>); })}</div>
      <p className="text-12 text-[var(--color-ink-3)] text-center">{during ? MAJ.duringNote : MAJ.phoneKey}</p>
    </div>);
}

/* the host's list during the game, folded away under the buttons (25 Nov, the owner: for the one who walked off with
   their phone); no host, a captain's own team's, with Not here */
export function WhoPlaysDuring(p: Parameters<typeof WhoPlaysPhone>[0]) {
  const [open, setOpen] = useState(false), off = p.list.filter((x) => x.out).length;
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <button type="button" className="btn btn-sm btn-host btn-ghost" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? "Hide the list" : `Who plays${off ? ` (${off} off)` : ""}`}</button>
      {open && <div className="w-full"><WhoPlaysPhone {...p} during /></div>}
    </div>);
}

/* the host's Start (25 Nov, the owner): anyone on a list who isn't on the game screen, said first, with Start anyway
   or Take them off and start; with no host, a captain can't take the other team's players off, so Start anyway only */
export function MajorityStart({ list, busy, start, solo, dock = true }: {
  list: MrEntry[]; busy?: boolean; start: (drop: boolean) => void; solo?: boolean; dock?: boolean;
}) {
  const [ask, setAsk] = useState(false), away = list.filter((x) => !x.here && !x.out).map((x) => bare(x.name));
  if (!ask || !away.length) return <button className={"btn btn-gold btn-lg btn-block mt-auto" + (dock ? " dock" : "")} disabled={busy} onClick={() => (away.length ? setAsk(true) : start(false))}>{MAJ.start}</button>;
  return (
    <div className={"card flex flex-col gap-2 mt-auto" + (dock ? " dock" : "")} role="alert" style={{ borderColor: "var(--color-gold)" }}>
      <p className="text-15 font-bold">{MAJ.notHere(away)}</p>
      <div className={"grid gap-2 " + (solo ? "grid-cols-1" : "grid-cols-2")}>
        <button className="btn" disabled={busy} onClick={() => start(false)}>{MAJ.startAnyway}</button>
        {!solo && <button className="btn btn-gold" disabled={busy} onClick={() => start(true)}>{MAJ.dropStart}</button>}
      </div>
    </div>);
}

/* ---- the TV, a question up: the question, the four answers, the clock and who has answered ---- */
export function MajorityTv({ question, options, teams, answered, clock, sent }: {
  question?: string | null; options: string[]; teams: MrTeam[]; answered: [number, number][]; clock?: ReactNode; sent?: ReactNode;
}) {
  const k = teams.length, n = (question || "").length, many = k > 4;
  const v = answered.reduce((a, x) => a + x[0], 0), of = answered.reduce((a, x) => a + x[1], 0);
  return (<>
    <div className="font-bold max-w-[1400px]" style={{ fontSize: many ? (n > 90 ? 36 : 44) : n > 90 ? 40 : 50, lineHeight: 1.12 }}>{question}</div>
    <div className={"grid grid-cols-2 w-full max-w-[1400px] " + (many ? "gap-4" : "gap-5")}>{options.map((o) => <div key={o} className={"mr-tv-opt" + (many ? " rev" : "")}><span className="flex-1 min-w-0"><bdi>{o}</bdi></span></div>)}</div>
    <div className="flex items-center gap-12">
      {clock}
      {/* up to four teams, each team's count; from five, the room's, and each team's dot under it */}
      {many ? <span className="font-bold text-26 text-left" style={{ color: v >= of && of > 0 ? "var(--color-ok)" : "var(--color-ink-2)" }}><span key={v} className={v > 0 ? "sent-pop" : undefined} style={{ ["--c" as string]: "var(--color-ok)" }}>{MAJ.count(v, of)}</span><br />answered</span>
        : <div className="flex flex-col gap-1 text-left">{teams.map((t, i) => (
          <span key={i} className="font-bold whitespace-nowrap" style={{ color: t.color, fontSize: k > 2 ? 24 : 26 }}><bdi>{t.name}</bdi>: {/* (the count pops as each player answers, as every game's "who has answered": 28 Nov) */}<span key={answered[i]?.[0] ?? 0} className={(answered[i]?.[0] ?? 0) > 0 ? "sent-pop" : undefined} style={{ ["--c" as string]: t.color }}>{MAJ.count(answered[i]?.[0] ?? 0, answered[i]?.[1] ?? 0)}</span> answered</span>))}</div>}
    </div>
    {many && sent}
  </>);
}

/* ---- the TV's reveal: the wrong answers drop away, the right one lights up; who picked each (each team's up to
   four, the room's from five); the fact; a player right every time; how each team did on this one ---- */
/* (28 Nov, the owner's yes to the ideas from Fibbage, motion only: the picks climb from 0 first, then the wrong answers
   dim one by one and the right one lights up, then the fact and how each team did) */
const CLIMB = 0.9, MR_STEP = 0.7;
function Climb({ n }: { n: number }) {
  const [v, setV] = useState(() => (motionOff() ? n : 0));
  useEffect(() => {
    if (motionOff()) { setV(n); return; }
    let raf = 0; const t0 = performance.now();
    const go = (now: number) => { const k = Math.min(1, (now - t0) / (CLIMB * 1000)); setV(Math.round(n * (1 - Math.pow(1 - k, 2)))); if (k < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{v}</>;
}
export function MajorityRevealTv({ question, options, answer, notes, teams, byTeam, counts, right, of, fire }: {
  question?: string | null; options: string[]; answer: string; notes?: string | null; teams: MrTeam[];
  byTeam?: number[][]; counts?: number[]; right: number[]; of: number[]; fire?: { name: string; n: number }[];
}) {
  const k = teams.length, many = k > 4, n = (question || "").length, picks = useMascotPicks();
  /* wrong first, right last (idea 4, option B: the owner, 30 Nov): once the counts are in, the wrong answers drop away one
     at a time, the fewest picks first, then the right one lights up; the rest of the screen after it */
  const tot = (i: number) => counts?.[i] ?? (byTeam?.[i] || []).reduce((a, x) => a + x, 0);
  const wrong = options.map((_, i) => i).filter((i) => options[i] !== answer).sort((a, b) => tot(a) - tot(b) || a - b);
  const outAt = (i: number) => CLIMB + 0.35 + wrong.indexOf(i) * MR_STEP, winAt = CLIMB + 0.35 + wrong.length * MR_STEP + 0.1, after = winAt + 0.8;
  return (<>
    <div className="font-bold max-w-[1400px]" style={{ fontSize: many ? (n > 90 ? 36 : 44) : n > 90 ? 40 : 50, lineHeight: 1.12 }}>{question}</div>
    <div className={"grid grid-cols-2 w-full max-w-[1400px] " + (many ? "gap-4" : "gap-5")}>{options.map((o, i) => { const ok = answer === o;
      const total = tot(i);
      return (
        <div key={o} className={"mr-tv-opt rev " + (ok ? "ok mr-win" : "dim mr-out")} style={d(ok ? winAt : outAt(i))}>
          <span className="flex-1 min-w-0"><bdi>{o}</bdi></span>
          {many || !byTeam ? <span className="shrink-0 text-26 mr-counts flex items-baseline gap-2" style={{ animationDelay: "0s" }} aria-label={`${total} picked it`}><b><Climb n={total} /></b><span className="text-18 text-[var(--color-ink-2)]">{total === 1 ? "pick" : "picks"}</span></span>
            : <span className={"flex shrink-0 mr-counts " + (k > 2 ? "gap-3 text-22" : "gap-5 text-26")} style={{ animationDelay: "0s" }} aria-label={teams.map((t, m) => `${bare(t.name)} ${byTeam[i]?.[m] ?? 0}`).join(", ")}>{teams.map((t, m) => (
              /* (2 teams: each one's mascot; 3 or 4: each one's letter, people can't tell the colours apart: 29 Nov, the owner) */
              <span key={m} className="flex items-center gap-1.5">{k > 2 ? <Dot t={m} color={t.color} size={24} /> : <Mascot kind={mascotOf(picks, m)} color={t.color} size={28} delay={m * 0.37} />}<b className="tabular-nums"><Climb n={byTeam[i]?.[m] ?? 0} /></b></span>))}</span>}
        </div>); })}</div>
    {notes && <div className="max-w-[1300px] leading-snug -mt-1 beat" style={{ ["--beat" as string]: after + "s", color: "var(--color-gold)", fontSize: many ? 24 : 26 }}>{notes}</div>}
    {fire && fire.length > 0 && <div className="text-26 font-bold beat" style={{ ["--beat" as string]: after + 0.2 + "s" }}>{fire.map((f) => <span key={f.name} className="mx-3"><span className="flame">🔥</span><bdi>{f.name}</bdi> · {f.n} in a row</span>)}</div>}
    {/* this question, team by team; the game so far is in the bar at the top */}
    {/* ("This one:" on the left, the teams lined up in columns beside it; 3 teams or more, each with its letter: 29 Nov,
        the owner, "align the teams and move 'this one' on the left", "keep the letters") */}
    <div className="flex items-start gap-x-5 max-w-[1200px] beat" style={{ ["--beat" as string]: after + 0.2 + "s", fontSize: many ? 20 : k > 2 ? 24 : 26 }}>
      <span className="text-[var(--color-ink-2)] whitespace-nowrap">This one:</span>
      <span className={"grid gap-y-1 " + (k > 2 ? "grid-cols-2 gap-x-8" : "grid-cols-2 gap-x-10")}>
        {teams.map((t, i) => <span key={i} className="whitespace-nowrap inline-flex items-center gap-2 justify-self-start">{k > 2 && <Dot t={i} color={t.color} size={many ? 20 : 24} />}<span><b style={{ color: t.color }}><bdi>{t.name}</bdi></b> {right[i] ?? 0} of {of[i] ?? 0} right</span></span>)}
      </span>
    </div>
  </>);
}

/* ---- NO TV, the phones: the same reveal, small (30 Nov, the owner: "Yes, do that"): the question, the four answers with how
   many picked each, the wrong ones dropping away one at a time, the fewest first, then the right one lighting up, then
   the fact. counts: each answer's picks (one number, or one a team) ---- */
export function MajorityRevealPhone({ question, options, answer, notes, counts }: { question?: string | null; options: string[]; answer: string; notes?: string | null; counts: (number | number[])[] }) {
  const tot = (i: number) => { const c = counts[i]; return Array.isArray(c) ? c.reduce((a, x) => a + x, 0) : c ?? 0; };
  const wrong = options.map((_, i) => i).filter((i) => options[i] !== answer).sort((a, b) => tot(a) - tot(b) || a - b);
  const outAt = (i: number) => CLIMB + 0.35 + wrong.indexOf(i) * MR_STEP, winAt = CLIMB + 0.35 + wrong.length * MR_STEP + 0.1;
  return (
    <div className="flex flex-col items-center gap-2 text-center w-full">
      {question && <p className="text-15 text-[var(--color-ink-2)] leading-snug">{question}</p>}
      <div className="grid gap-1.5 w-full" role="list">{options.map((o, i) => { const ok = o === answer, n = tot(i);
        return <div key={o} role="listitem" className={"mr-ph-opt " + (ok ? "ok mr-win" : "dim mr-out")} style={d(ok ? winAt : outAt(i))}>
          <span className="flex-1 min-w-0 text-left"><bdi>{o}</bdi></span><b className="tabular-nums shrink-0"><Climb n={n} /></b></div>; })}</div>
      {notes && <p className="text-14 leading-snug beat" style={{ ["--beat" as string]: winAt + 0.8 + "s", color: "var(--color-gold)" }}>{notes}</p>}
    </div>);
}

/* ---- every player's phone (captains too): four buttons, one tap, locked. After it, nothing says which: a neighbour
   can't read it off this screen. A tap the TV turns down says why and lets go of it. At the reveal, this phone's own
   line. Each phone has the answers in its own order ---- */
function phoneOrder(opts: string[], seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const a = opts.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function MajorityPad({ code, me, qid, k, options, onList, why, up, answer, paused, disabled, ack, noTv }: {
  code: string; me: { user_id: string }; qid: string; k: string; options: string[]; onList: boolean;
  why?: "off" | "back" | null;   // not counted now: taken off (off), or back in the room, counted from the next question (back)
  up: "q" | "reveal" | null; answer?: string | null; paused?: boolean; disabled?: boolean;
  ack?: Record<string, Record<string, string>>; noTv?: boolean;
}) {
  const [mine, setMine] = useState<{ key: string; pick: string; tap: string } | null>(null);
  const [no, setNo] = useState<string | null>(null);
  /* this phone's pick, kept for the question, so a reload doesn't turn it into "You didn't answer" (the 4 Nov audit, 3.14) */
  const store = "qmb.mr." + code;
  useEffect(() => { try { const x = JSON.parse(sessionStorage.getItem(store) || "null"); if (x?.key === k && !mine) setMine({ ...x, tap: "" }); } catch { /* none */ } }, [k]);   // eslint-disable-line react-hooks/exhaustive-deps
  const order = useMemo(() => phoneOrder(options, `${me.user_id}|${qid}`), [options, me.user_id, qid]);
  const got = mine ? ack?.[me.user_id]?.[mine.tap] : undefined;
  useEffect(() => { if (mine && got && got !== "+" && up === "q") { setNo(got === "-" ? (noTv ? "That didn't go through. Tap again." : "The TV didn't take that. Tap again.") : got); setMine(null);
    try { sessionStorage.removeItem(store); } catch { /* none */ } } }, [got]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!no) return; const t = setTimeout(() => setNo(null), 5000); return () => clearTimeout(t); }, [no]);
  if (!onList) return up === "q" ? <p className="text-center text-15 text-[var(--color-ink-2)]">{why === "off" ? MAJ.offList : why === "back" ? MAJ.backNext : MAJ.watching}</p> : null;
  const picked = mine?.key === k ? mine.pick : null;
  if (up === "reveal") {
    const right = !!picked && picked === answer;
    return <p className="text-center font-bold text-18" role="status" style={{ color: right ? "var(--color-ok)" : "var(--color-no)" }}>{MAJ.mine(picked, right)}</p>;
  }
  if (up !== "q" || paused) return null;
  if (picked) return <><WaitMascot seed={picked} /><p className="text-center font-bold text-16" role="status">Locked in. The answer comes up when the time&rsquo;s up.</p></>;
  const tap = (pick: string) => {
    const t = newTap();
    setMine({ key: k, pick, tap: t }); setNo(null); buzzHand(15);
    try { sessionStorage.setItem(store, JSON.stringify({ key: k, pick })); } catch { /* in memory only */ }
    void sendAction(code, "answer", { pick, k, tap: t }).catch(() => setMine(null));
  };
  return (
    <div className="flex flex-col gap-2">
      {no && <p className="text-center text-14 font-bold" role="alert" style={{ color: "var(--color-gold)" }}>{no}</p>}
      <div className="grid gap-2.5" role="group" aria-label="The four answers">
        {order.map((o) => <button key={o} type="button" className="btn btn-lg btn-block mr-opt" disabled={disabled} onClick={() => tap(o)}><bdi>{o}</bdi></button>)}
      </div>
      <p className="text-center text-12 text-[var(--color-ink-3)]">One tap, and it&rsquo;s locked.</p>
    </div>);
}

/* ---- who said what (30 Nov, the owner: "a very small button… a table… with colored names so that we know who's on which
   team. This will help with hosting real sessions"): the host's phone (with no host, the captains'), at each reveal and
   at the result. A small button; open, a table of every player (in their team's colour) and each question so far: ✓
   right, ✗ wrong, – no answer, blank not counted on it. Tap a question's number for who picked which answer ---- */
export function WhoSaidWhat({ log, teams }: { log?: MrLog; teams: MrTeam[] }) {
  const [open, setOpen] = useState(false), [qi, setQi] = useState<number | null>(null);
  if (!log || !log.qs.length) return null;
  const n = log.qs.length, sel = qi != null && qi < n ? qi : n - 1, Q = log.qs[sel], qw = Math.min(8, 57 / n);
  const right = (p: (number | null)[]) => p.filter((x, i) => x != null && x === log.qs[i].a).length, of = (p: (number | null)[]) => p.filter((x) => x != null).length;
  const by = (k: number) => log.who.filter((w) => w.p[sel] === k);
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <button type="button" className="btn btn-sm btn-ghost wsw-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? "Hide who said what" : "Who said what"}</button>
      {open && (
        <div className="wsw card w-full">
          <table className="wsw-t">
            {/* (each question's column the same narrow width however many so far; the names get the rest) */}
            <colgroup><col style={{ width: `${100 - 13 - n * qw}%` }} />{log.qs.map((_, i) => <col key={i} style={{ width: `${qw}%` }} />)}<col style={{ width: "13%" }} /></colgroup>
            <thead><tr><th className="wsw-n" scope="col">Player</th>
              {log.qs.map((_, i) => <th key={i} scope="col"><button type="button" className={i === sel ? "on" : ""} aria-pressed={i === sel} aria-label={`Question ${i + 1}`} onClick={() => setQi(i)}>{i + 1}</button></th>)}
              <th scope="col" className="wsw-r">Right</th></tr></thead>
            {/* (3 teams or more: each team's letter too, the colours alone are hard to tell apart; a line between teams) */}
            <tbody>{log.who.map((w, j) => (
              <tr key={w.n} className={j > 0 && log.who[j - 1].t !== w.t ? "wsw-team" : ""}><th scope="row" className="wsw-n" style={{ color: teams[w.t]?.color }}>{teams.length > 2 && <Dot t={w.t} color={teams[w.t]?.color || ""} size={13} />}<bdi>{w.n}</bdi></th>
                {w.p.map((p, i) => <td key={i} className={(i === sel ? "sel " : "") + (p == null ? "" : p === log.qs[i].a ? "ok" : p < 0 ? "none" : "no")}>{p == null ? "" : p === log.qs[i].a ? "✓" : p < 0 ? "–" : "✗"}</td>)}
                <td className="wsw-r">{right(w.p)}/{of(w.p)}</td></tr>))}</tbody>
          </table>
          {/* the question picked above: what each answer got, and from whom */}
          <div className="wsw-q">
            <p className="text-13 text-[var(--color-ink-2)] leading-snug"><b>{sel + 1}.</b> {Q.q}</p>
            {Q.o.map((o, k) => { const L = by(k); return (
              <p key={k} className={"wsw-o" + (k === Q.a ? " ok" : "")}><b>{k === Q.a ? "✓ " : ""}<bdi>{o}</bdi>:</b>{" "}
                {L.length ? L.map((w, j) => <span key={w.n} style={{ color: teams[w.t]?.color }}><bdi>{w.n}</bdi>{j < L.length - 1 ? ", " : ""}</span>) : <span className="text-[var(--color-ink-3)]">nobody</span>}</p>); })}
            {by(-1).length > 0 && <p className="wsw-o"><b>No answer:</b> {by(-1).map((w, j, L) => <span key={w.n} style={{ color: teams[w.t]?.color }}><bdi>{w.n}</bdi>{j < L.length - 1 ? ", " : ""}</span>)}</p>}
          </div>
        </div>)}
    </div>);
}
