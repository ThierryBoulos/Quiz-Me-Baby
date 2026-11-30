"use client";
/* TONIGHT'S GAMES (30 Nov, the owner: "remove the difference between standard rounds and mini games… just have different
   types of game. Standard Trivia is one of them"). One list for every setup, in the 2-team Setup's design: each game a
   row with its switch and its line, Standard Trivia first, its settings opening under it (rounds, level, themes, and
   with 2 teams the lifelines). With 2 teams each game says what it's worth; with 3 to 8 teams, only what it is. Under the
   list, the extras: the Comeback, a random night, and the host's (or the captain's) options. The 2-team Setup
   (components/Setup.tsx) and the 3-8 one (components/many/LineupMany.tsx) each keep their own choices and Start; what
   they send at Start is as it was, so the game itself plays as before. */
import { useState, type ReactNode } from "react";
import { ComebackSwitch } from "./Comeback";
import { chipLabel, useFitRow } from "./LevelChips";
import { levelLine } from "./Setup";
import { LOSERS_INTRO } from "@/lib/intro";

/* the switch: the same one on every row */
export const Toggle = ({ on }: { on: boolean }) => (
  <span className="relative shrink-0 block w-[48px] h-[28px] rounded-full transition-colors" style={{ background: on ? "var(--color-gold)" : "rgba(255,255,255,.14)" }}>
    <span className="absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white transition-all" style={{ left: on ? 23 : 3, boxShadow: "0 2px 6px rgba(0,0,0,.4)" }} />
  </span>);

/* one game: its name, its line (and with 2 teams, what it's worth), its switch; its settings under it when on */
export function GameRow({ id, name, line, worth, on, toggle, children }: { id: string; name: string; line: ReactNode; worth?: string; on: boolean; toggle: () => void; children?: ReactNode }) {
  return (
    <div>
      <button type="button" role="switch" aria-checked={on} data-mini={id} className="flex items-center justify-between gap-3 w-full text-left min-h-[56px] py-1.5" onClick={toggle}>
        <span className="min-w-0"><span className="block font-bold text-15 leading-tight">{name}</span>
          <span className="block text-13 text-[var(--color-ink-2)] leading-snug mt-0.5">{line}{on && worth && <b style={{ color: "var(--color-gold)" }}> {worth}</b>}</span></span>
        <Toggle on={on} />
      </button>
      {on && children}
    </div>);
}

/* the list's card */
export function GamesCard({ badge, line, children }: { badge: string; line?: string; children: ReactNode }) {
  return (
    <div className="card flex flex-col gap-2" style={{ borderColor: "color-mix(in srgb, var(--color-a) 35%, transparent)" }}>
      <div className="mb-1">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="display text-24">Games</div>
          <span className={"badge shrink-0 " + (badge !== "None" ? "gold" : "line")}>{badge}</span>
        </div>
        {line && <div className="text-13 text-[var(--color-ink-2)]">{line}</div>}
      </div>
      {children}
    </div>);
}

const LEVELS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"], ["expert", "Expert"]] as const;
const ORDER = LEVELS.map(([k]) => k as string);
/* Standard Trivia's settings (the 2-team Setup's): how many rounds, the level (any mix, or Mixed: all four), the
   themes, one per round; with 2 teams the lifelines. levels: the levels on; all four is Mixed */
export function TriviaPanel({ rounds, setRounds, maxRounds, levels, setLevels, defaults, themes, themesHint, chips, note, lifelines, extra }: {
  rounds: number; setRounds: (n: number) => void; maxRounds: number; levels: string[]; setLevels: (v: string[]) => void; defaults: string[];
  themes: string; themesHint?: string; chips: ReactNode; note?: string | null; lifelines?: { on: boolean; set: (v: boolean) => void }; extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false), lvlRow = useFitRow<HTMLDivElement>();
  const all = ORDER.every((k) => levels.includes(k));
  const toggle = (k: string) => { const next = levels.includes(k) ? levels.filter((x) => x !== k) : [...levels, k]; if (next.length) setLevels(ORDER.filter((x) => next.includes(x))); };
  return (
    <div className="flex flex-col gap-4 pt-1 pb-3">
      {/* (a size smaller, on one line with its label: 30 Nov, the owner) */}
      <label className="flex items-center justify-between gap-3" htmlFor="rounds">
        <span className="field-label !mb-0">How many rounds?</span>
        <select id="rounds" className="select" value={rounds} onChange={(e) => setRounds(Number(e.target.value))}>
          {Array.from({ length: maxRounds }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} round{n === 1 ? "" : "s"}</option>)}
        </select>
      </label>
      <div className="flex flex-col gap-2" role="group" aria-label="Difficulty">
        <div className="field-label !mb-0">Difficulty</div>
        <div ref={lvlRow} className="lvl-wrap">
          {LEVELS.map(([k, l]) => <button key={k} type="button" className={"btn btn-sm lvl-chip " + (levels.includes(k) ? "btn-gold" : "") + (k === "expert" ? " lvl-expert" : "")} aria-pressed={levels.includes(k)} onClick={() => toggle(k)}>{chipLabel(k, l)}</button>)}
          <button type="button" className={"btn btn-sm lvl-chip " + (all ? "btn-gold" : "")} aria-pressed={all} onClick={() => setLevels(all ? defaults : [...ORDER])}>Mixed</button>
        </div>
        <p className="text-12 text-[var(--color-ink-3)] px-1">{levelLine(levels, all)}</p>
      </div>
      {extra}
      <div className="flex flex-col gap-2">
        <button type="button" className="flex items-center justify-between gap-3 min-h-[44px] -mx-1 px-1 rounded-[12px] text-left" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="min-w-0"><span className="field-label !mb-0">Themes · one per round</span><span className="block text-14 text-[var(--color-ink-2)] mt-0.5">{themes}</span>
            {themesHint && <span className="block text-12 text-[var(--color-ink-3)] mt-0.5">{themesHint}</span>}</span>
          <span className="text-13 font-bold shrink-0" style={{ color: "var(--color-gold)" }}>{open ? "Done" : "Change"}</span>
        </button>
        {open && <div className="flex flex-wrap gap-2 enter" role="group" aria-label="Themes">{chips}</div>}
        {note && <p className="text-13 text-[var(--color-no)]" role="alert">{note}</p>}
      </div>
      {lifelines && (
        <button type="button" role="switch" aria-checked={lifelines.on} className="flex items-center justify-between gap-3 w-full text-left min-h-[56px] py-1.5" onClick={() => lifelines.set(!lifelines.on)}>
          <span className="min-w-0"><span className="block font-bold text-15 leading-tight">Lifelines</span>
            <span className="block text-13 text-[var(--color-ink-2)] leading-snug mt-0.5">Call a Friend, Double Dip and Double Points.</span></span>
          <Toggle on={lifelines.on} />
        </button>)}
    </div>);
}

/* Advanced settings (30 Nov, the owner: "bring that back… put under it the comeback"; the buttons "take too much space…
   they seem like they're under the comeback"): the Comeback's switch, then, across a line, the options as small tiles in
   one row, an icon over a word each */
export type Opt = { key: string; label: string; icon: ReactNode; onClick: () => void; disabled?: boolean; on?: boolean };
const I = (d: ReactNode) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>;
export const ICONS = {
  dice: I(<><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" /><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" /><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" /><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" /></>),
  pick: I(<><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" /></>),
  repeat: I(<><path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></>),
  gear: I(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>),
  clock: I(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>),
  clear: I(<><path d="M18 6L6 18M6 6l12 12" /></>),
};
export function AdvancedCard({ comeback, setComeback, opts, note, losers }: { comeback: boolean; setComeback: (v: boolean) => void; opts: Opt[]; note?: ReactNode;
  losers?: { on: boolean; set: (v: boolean) => void } }) {
  return (
    <div className="card flex flex-col gap-2">
      <div className="display text-24">Advanced settings</div>
      <ComebackSwitch on={comeback} set={setComeback} />
      {losers && <LosersSwitch on={losers.on} set={losers.set} />}
      <div className="adv-opts" role="group" aria-label="Options">
        {opts.map((o) => (
          <button key={o.key} type="button" className="adv-opt" data-opt={o.key} disabled={o.disabled} onClick={o.onClick}>{o.icon}<span>{o.label}</span></button>))}
      </div>
      {note && <p className="text-12 text-[var(--color-ink-3)] px-1">{note}</p>}
    </div>);
}

/* a random night (30 Nov, the owner: "a random customize button… never select Know the Host or Sexy Time"): a few games
   (Standard Trivia most nights), some rounds, themes at random. What's switched on otherwise (levels, the Comeback,
   the lifelines) stays as it is */
const NEVER_RANDOM = ["Know the Host", "Sexy Time"];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export function randomNight({ games, trivia, themes }: { games: string[]; trivia: boolean; themes: string[] }) {
  const n = 4 + Math.floor(Math.random() * 5);   // 4 to 8 games besides Standard Trivia (30 Nov, the owner)
  const picked = shuffle(games).slice(0, Math.min(n, games.length));
  const withTrivia = trivia && Math.random() < 0.8;
  const rounds = withTrivia ? 2 + Math.floor(Math.random() * 5) : 0;   // 2 to 6 rounds
  const pool = shuffle(themes.filter((t) => !NEVER_RANDOM.includes(t)));
  return { games: picked, trivia: withTrivia, rounds: rounds || 0, themes: pool.slice(0, rounds) };
}

/* THE LOSERS PICK (30 Nov, the owner), every setup: a switch in Advanced settings, under the Comeback; on, the Games list
   goes and only two counts are left (the games and the trivia rounds); there's no plan, the losing team picks each game */
export function LosersSwitch({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} data-switch="losers" className="flex items-center justify-between gap-3 w-full text-left min-h-[56px] py-1.5" onClick={() => set(!on)}>
      <span className="min-w-0"><span className="block font-bold text-15 leading-tight">The losers pick</span>
        <span className="block text-13 text-[var(--color-ink-2)] leading-snug mt-0.5">{LOSERS_INTRO}</span></span>
      <span className="relative shrink-0 block w-[48px] h-[28px] rounded-full transition-colors" style={{ background: on ? "var(--color-gold)" : "rgba(255,255,255,.14)" }}>
        <span className="absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white transition-all" style={{ left: on ? 23 : 3, boxShadow: "0 2px 6px rgba(0,0,0,.4)" }} />
      </span>
    </button>);
}
/* (step: 3 to 8 teams play the trivia rounds two at a time, a pick is two rounds of its theme: 2, 4, 6…) */
export function LosersCard({ games, setGames, maxGames, rounds, setRounds, maxRounds, step = 1 }: { games: number; setGames: (n: number) => void; maxGames: number;
  rounds: number; setRounds: (n: number) => void; maxRounds: number; step?: number }) {
  const row = (id: string, label: string, v: number, set: (n: number) => void, lo: number, hi: number, unit: [string, string], by = 1) => (
    <label className="flex items-center justify-between gap-3" htmlFor={id}>
      <span className="field-label !mb-0">{label}</span>
      <select id={id} className="select" value={v} onChange={(e) => set(Number(e.target.value))}>
        {Array.from({ length: Math.floor((hi - lo) / by) + 1 }, (_, i) => i * by + lo).map((n) => <option key={n} value={n}>{n} {n === 1 ? unit[0] : unit[1]}</option>)}
      </select>
    </label>);
  return (
    <div className="card flex flex-col gap-3" data-card="losers">
      <div><div className="display text-24">The losers pick</div>
        <p className="text-13 text-[var(--color-ink-2)] mt-0.5">{LOSERS_INTRO}</p></div>
      {row("lgames", "Games", Math.min(games, maxGames), setGames, 0, maxGames, ["game", "games"])}
      {row("lrounds", "Trivia rounds", Math.min(Math.round(rounds / step) * step, maxRounds), setRounds, 0, maxRounds, ["round", "rounds"], step)}
    </div>);
}
