"use client";
/* THE LOSERS PICK (30 Nov, the owner), one piece for every setup: 2 teams with a host or none, 3 to 8 teams, with a TV
   and with none.
   - the picking captain's phone: the menu (option C): the games as small tiles, every theme four to a row (the played
     ones crossed out), all on one screen; tap one and its level slides up with the Pick button; 30 seconds.
   - the TV meanwhile (and, with no TV, every other phone): "The losing team, Lions, are picking their next game", their
     mascot thinking, the clock, what's still on the menu.
   - once picked, about 4 seconds: "The losing team, Lions, picked", the game and its level on a card, and their mascot,
     big and sad, kicking a pebble (option 3). */
import { musicPlay, musicStop } from "@/lib/mcVoice";
import { afterShows } from "@/lib/showHold";
import { useEffect, useState } from "react";
import { Clock } from "./Clock";
import { GameIcon } from "./NightIntro";
import { Mascot, useMascot } from "./Mascot";
import { useNoTv } from "./NoTv";
import { MANY_COLORS } from "@/lib/many/logic";
import { LEVEL_NAMES, LOSERS_GAMES, LOSERS_RANDOM, losersPickedLine, losersPicking, losersTitle, type LosersPub } from "@/lib/losers";

export const LOSERS_SCREENS = ["losersPick", "losersPicked"];
type Team = { name: string };
const levelsFor = (p: { key?: string; theme?: string }, L: LosersPub) => (p.theme ? ["easy", "medium", "hard", "expert"] : L.games.find((g) => g.key === p.key)?.lv ? ["easy", "medium", "hard"] : []);

/* what's still on the menu, in a line of chips (the TV, and the waiting phones with no TV) */
function MenuLeft({ L, small }: { L: LosersPub; small?: boolean }) {
  return (
    <div className={"lp-left" + (small ? " sm" : "")} aria-label="Still on the menu">
      {L.games.map((g) => <b key={g.key}><GameIcon k={g.key} />{LOSERS_GAMES[g.key]?.[0]}</b>)}
      {L.left.rounds > 0 && <b className="tr">Trivia: {L.left.rounds} {L.left.rounds === 1 ? "round" : "rounds"} left</b>}
    </div>);
}

function Who({ name, color, line }: { name: string; color: string; line: { pre: string; post: string } }) {
  return <>{line.pre}<em style={{ color }}>{name}</em>{line.post}</>;
}

/* the picked game on its card, with its level */
function PickCard({ p, big }: { p: NonNullable<LosersPub["picked"]>; big?: boolean }) {
  return (
    <div className={"lp-card" + (big ? " big" : "")}>
      <span className="ic">{p.theme ? <GameIcon k="closest" /> : <GameIcon k={p.key || ""} />}</span>
      <span className="nm">{losersTitle(p)}</span>
      {p.level && <small>{LEVEL_NAMES[p.level] || p.level}</small>}
    </div>);
}

/* the big sad mascot kicking a pebble (option 3): sulking, hands behind its back */
function Sulk({ t, size }: { t: number; size: number }) {
  const kind = useMascot(t);
  return (
    <div className="lp-sulk" style={{ width: size * 1.9, height: size * 1.12 }} aria-hidden>
      <Mascot kind={kind} color={MANY_COLORS[t]} mood="idle" className="sulk" size={size} />
      <span className="peb" style={{ width: size * 0.09, height: size * 0.07 }} />
    </div>);
}

/* THE TV: picking, then picked */
export function LosersTv({ L, teams, deadline, left, timeUp }: { L: LosersPub; teams: Team[]; deadline?: number | null; left?: number; timeUp?: boolean }) {
  const kind = useMascot(L.team), color = MANY_COLORS[L.team], name = teams[L.team]?.name || "";
  /* ("Lounge", the owner's pick, 30 Nov: round and round while they pick; it fades out once they've picked) */
  const picking = !L.picked;
  /* (once the leaderboard has gone: its own music and sounds aren't played over, 2 Dec, the sound map) */
  useEffect(() => { if (!picking) return; let live = true; afterShows(() => { if (live) musicPlay("losers"); }); return () => { live = false; musicStop("losers"); }; }, [picking]);
  if (L.picked) return (
    <div className="lp-tv picked">
      <div className="lp-big"><Who name={name} color={color} line={losersPickedLine(L.n)} /></div>
      <Sulk t={L.team} size={230} />
      <PickCard p={L.picked} big />
      {L.picked.auto && <div className="lp-auto">{LOSERS_RANDOM}</div>}
    </div>);
  return (
    <div className="lp-tv">
      <div className="eyebrow lp-eb">Pick {L.n} of {L.of}{L.last ? " · the last one" : ""}</div>
      <div className="lp-row">
        <Mascot kind={kind} color={color} mood="think" size={170} />
        <div className="lp-big"><Who name={name} color={color} line={losersPicking(L.n)} /></div>
        <Clock deadline={deadline} left={left} timeUp={timeUp} size={130} />
      </div>
      <MenuLeft L={L} />
    </div>);
}

/* A PHONE: the picking captain gets the menu; everyone else the same line as the TV (with no TV, the mascot, the clock
   and what's left too) */
export function LosersPhone({ L, teams, mine, captain, deadline, left, timeUp, held, send }: { L: LosersPub; teams: Team[]; mine: number | null; captain: boolean;
  deadline?: number | null; left?: number; timeUp?: boolean; held?: boolean; send: (move: Record<string, unknown>) => Promise<unknown> | void }) {
  const noTv = useNoTv(), color = MANY_COLORS[L.team], name = teams[L.team]?.name || "", kind = useMascot(L.team);
  /* (no TV: the TV's Lounge while they pick, on the phone running the game only: lib/sound) */
  const lounge = noTv && !L.picked;
  /* (once the leaderboard has gone: its own music and sounds aren't played over, 2 Dec, the sound map) */
  useEffect(() => { if (!lounge) return; let live = true; afterShows(() => { if (live) musicPlay("losers"); }); return () => { live = false; musicStop("losers"); }; }, [lounge]);
  if (L.picked) return (
    <section className="lp-ph picked enter">
      <h1 className="display lp-pl"><Who name={name} color={color} line={losersPickedLine(L.n)} /></h1>
      {noTv && <Sulk t={L.team} size={130} />}
      <PickCard p={L.picked} />
      {L.picked.auto && <p className="lp-auto">{LOSERS_RANDOM}</p>}
    </section>);
  /* (the menu once the leaderboard has been seen: its clock starts then, 4 Dec, the owner; until then, look at the TV) */
  if (captain && mine === L.team && !held) return <LosersMenu L={L} deadline={deadline} left={left} timeUp={timeUp} send={send} />;
  return (
    <section className="lp-ph enter">
      {noTv && <div className="lp-wait"><Mascot kind={kind} color={color} mood="think" size={96} /><Clock deadline={deadline} left={left} timeUp={timeUp} size={84} /></div>}
      <h1 className="display lp-pl"><Who name={name} color={color} line={losersPicking(L.n)} /></h1>
      {noTv ? <MenuLeft L={L} small /> : <p className="text-14 text-center text-[var(--color-ink-2)]">Look at the TV.</p>}
    </section>);
}

/* the captain's menu (option C) */
function LosersMenu({ L, deadline, left, timeUp, send }: { L: LosersPub; deadline?: number | null; left?: number; timeUp?: boolean; send: (move: Record<string, unknown>) => Promise<unknown> | void }) {
  const [sel, setSel] = useState<{ key?: string; theme?: string } | null>(null), [lv, setLv] = useState("medium"), [busy, setBusy] = useState(false);
  useEffect(() => { setSel(null); setLv("medium"); }, [L.n]);
  const lvls = sel ? levelsFor(sel, L) : [];
  const go = async () => { if (!sel || busy) return; setBusy(true); try { await send({ type: "losers/pick", ...sel, level: lvls.length ? lv : null }); } finally { setBusy(false); } };
  const tap = (p: { key?: string; theme?: string }) => { setSel(p); if (!levelsFor(p, L).includes(lv)) setLv("medium"); };
  return (
    <section className="lp-menu enter">
      <div className="lp-top">
        <div><div className="display lp-ttl">Your pick</div><div className="lp-sub">{L.n <= 1 ? "Choose the first game" : "You lost: choose the next game"}</div></div>
        <Clock deadline={deadline} left={left} timeUp={timeUp} size={54} />
      </div>
      {L.games.length > 0 && <>
        <div className="lp-lab">Games{L.left.games > 1 ? ` · ${L.left.games} left` : ""}</div>
        <div className="lp-tiles">
          {L.games.map((g) => (
            <button key={g.key} type="button" className={"lp-tile" + (sel?.key === g.key ? " on" : "")} aria-pressed={sel?.key === g.key} onClick={() => tap({ key: g.key })}>
              <GameIcon k={g.key} /><span>{LOSERS_GAMES[g.key]?.[1]}</span></button>))}
        </div></>}
      {L.left.rounds > 0 && <>
        <div className="lp-lab">Trivia · {L.left.rounds} {L.left.rounds === 1 ? "round" : "rounds"} left</div>
        <div className="lp-themes">
          {L.all.map((t) => { const on = L.themes.includes(t); return (
            <button key={t} type="button" disabled={!on} className={"lp-th" + (on ? "" : " gone") + (sel?.theme === t ? " on" : "")} aria-pressed={sel?.theme === t} onClick={() => tap({ theme: t })}>{t}</button>); })}
        </div></>}
      {sel && (
        <div className="lp-sheet" role="dialog" aria-label="Pick">
          {lvls.length > 0 && <>
            <div className="lp-lab">{sel.theme || LOSERS_GAMES[sel.key || ""]?.[0]} · how hard?</div>
            <div className="lp-lv">{lvls.map((l) => <button key={l} type="button" className={"chip" + (lv === l ? " chip-on" : "") + (l === "expert" ? " lvl-expert" : "")} aria-pressed={lv === l} onClick={() => setLv(l)}>{LEVEL_NAMES[l]}</button>)}</div></>}
          <button type="button" className="btn btn-gold btn-lg btn-block" disabled={busy} onClick={go}>Pick {sel.theme ? sel.theme : LOSERS_GAMES[sel.key || ""]?.[0]}</button>
        </div>)}
    </section>);
}
