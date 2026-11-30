"use client";
/* The TV's team pieces for every game where captains type, one copy for every setup (24 Nov, the merge):
   - SentLine: while a question is up, who has answered ("Lions: locked in", "Owls: thinking…"); five teams or more,
     a row of lettered dots; column: one under the other, beside a board, a map or a picture;
   - TeamCalls: at the reveal, each team's name, the app's call (RIGHT or WRONG), what it earned and what it typed.
   Each setup hands in its teams (only those in this question: sudden death's tied ones, the comeback's) and its words. */
import type { CSSProperties, ReactNode } from "react";
import { Verdict } from "./GameParts";
import { colsFor, Dot, place } from "./many/PartsMany";
import { Mascot, MascotAt, mascotOf, useMascotPicks } from "./Mascot";
import { LETTERS } from "@/lib/many/logic";
import { FitLine } from "./Fit";

export type CallTeam = { i: number; name: string; color: string };
/* 3 teams or more, a mascot wears its team's letter (29 Nov, the owner: "people can't recognise colours, they need
   letters; with 2 teams it's okay") */
const Lettered = ({ on, t, size, children }: { on: boolean; t: CallTeam; size: number; children: ReactNode }) => on
  ? <span className="msc-letter" style={{ width: size }}>{children}<span className="ml" style={{ background: t.color, fontSize: Math.max(10, Math.round(size * 0.3)) }}>{LETTERS[t.i]}</span></span>
  : <>{children}</>;

/* mascots (28 Nov, the owner's pick): each team's mascot stands in its place in the row, thinking, and hops when its
   captain sends (the TV only; switched on game by game) */
/* roomy: a column beside a question's poster, where the mascots can be a size bigger (29 Nov, the owner); beside a map
   or a board they keep their size */
export function SentLine({ teams: T, sent, column, on = "locked in", off = "thinking…", mascots, roomy }: { teams: CallTeam[]; sent: (i: number) => boolean; column?: boolean; on?: string; off?: string; mascots?: boolean; roomy?: boolean }) {
  const dense = T.length > 4, picks = useMascotPicks();
  if (mascots && !column) return (
    <div className="flex flex-wrap justify-center items-end" style={{ gap: dense ? "4px 26px" : "4px 40px", maxWidth: 1168 }} role="status" aria-label={T.map((t) => `${t.name} ${sent(t.i) ? "in" : "not yet"}`).join(", ")}>
      {T.map(({ i, name, color }) => (
        <span key={i} className="flex flex-col items-center gap-1 font-bold" style={{ fontSize: dense ? 18 : 22 }}>
          <Lettered on={T.length > 2 && !dense} t={{ i, name, color }} size={80}><Mascot kind={mascotOf(picks, i)} color={color} mood={sent(i) ? "sent" : "think"} size={dense ? 64 : 80} delay={i * 0.37} key={sent(i) ? "in" : "out"} /></Lettered>
          {dense ? <Dot t={i} color={color} size={22} />
            : <span className="whitespace-nowrap"><bdi style={{ color }}>{name}</bdi>: <span style={{ color: sent(i) ? color : "var(--color-ink-3)" }}>{sent(i) ? on : off}</span></span>}
        </span>))}
    </div>);
  /* five teams or more: one row of lettered dots, lit with a tick when the team is in (two rows of names were too much) */
  if (dense && !column) return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-1" role="status" aria-label={T.map((t) => `${t.name} ${sent(t.i) ? "in" : "not yet"}`).join(", ")}>
      {T.map(({ i, color }) => (
        <span key={i} className="flex items-center gap-1.5 font-bold text-20" style={{ color: sent(i) ? color : "var(--color-ink-3)" }}>
          {/* (28 Nov, the idea from Fibbage: a team's mark pops the moment its captain sends) */}
          <span key={sent(i) ? "in" : "out"} className={"flex items-center gap-1.5" + (sent(i) ? " sent-pop" : "")} style={sent(i) ? { ["--c" as string]: color } : undefined}><Dot t={i} color={color} size={22} />{sent(i) ? "✓" : "…"}</span></span>))}
    </div>);
  /* (a column: every team's line starts at the same place, under the one above; the block itself sits in the middle,
     spilling evenly both ways if a long name needs it: 29 Nov, the owner, "the names of the teams are not aligned on
     the left") */
  const lines = T.map(({ i, ...t }) => (
      /* (the team's name always in its colour; only "thinking…" grey: 24 Nov, the owner, "why is it in grey?") */
      <span key={i} className={"font-bold whitespace-nowrap" + (mascots ? " inline-flex items-center " + (roomy ? "gap-3" : "gap-2") : "")} style={{ fontSize: column && dense ? 20 : 22 }}>
        {mascots && <Lettered on={T.length > 2} t={{ i, ...t }} size={column && dense ? 30 : roomy ? 48 : 36}><Mascot kind={mascotOf(picks, i)} color={t.color} mood={sent(i) ? "sent" : "think"} size={column && dense ? 30 : roomy ? 48 : 36} delay={i * 0.37} key={sent(i) ? "in" : "out"} /></Lettered>}
        <bdi style={{ color: t.color }}>{t.name}</bdi>: <span key={sent(i) ? "in" : "out"} className={sent(i) ? "sent-pop" : undefined} style={{ color: sent(i) ? t.color : "var(--color-ink-3)", ["--c" as string]: t.color }}>{sent(i) ? on : off}</span></span>));
  if (column) return (
    <div className="flex flex-col items-center" role="status" style={{ maxWidth: 1168 }}>
      <div className={"flex flex-col items-start " + (mascots ? "gap-1.5" : "gap-0.5")}>{lines}</div>
    </div>);
  return (
    <div className={"flex flex-wrap justify-center gap-y-0.5 " + (dense ? "gap-x-5" : "gap-x-10")} role="status" style={{ maxWidth: 1168 }}>{lines}</div>);
}

/* ok: the app's call (null: no call yet); typed: what the team sent; pts and places: what a right answer earned and in
   which order it came (3 to 8 teams; none with 2); word: the call's word where it isn't RIGHT or WRONG ("No answer",
   Don't Say the Same's); column: one team under the other, in a side column beside a board or a picture */
/* THE ANSWER AFTER THE TEAMS' (28 Nov, the owner's yes to the ideas from Fibbage, motion only: Don't Say the Same, Guess
   the Flag, Guess the Map): each team's answer comes in first, one after another; then the answer slams down; then the
   stamps land; then who takes it. The screens are unchanged; only the order. k: how many teams are shown */
/* wrong first, right last (idea 4, option B: the owner, 30 Nov), 3 to 8 teams' trivia rounds: the wrong calls land together, then the
   right ones one at a time, the fastest first, each with a little bounce; nr: how many teams are right, so who takes it
   comes after the last of them */
export const RIGHT_GAP = 0.55;
export const answerLast = (k: number, nr = 0) => { const step = k <= 2 ? 0.12 : 0.08, rows = 0.4 + Math.max(0, k - 1) * step + 0.5;
  return { board: rows, calls: rows + 0.25, head: Math.max(rows + 0.9 + k * step, k > 2 ? rows + 0.25 + nr * RIGHT_GAP + 0.6 : 0) }; };

/* callsAt (seconds, the TV): the teams' answers come in first and the calls (the stamps, the points) only that much later,
   once the answer has been shown (Don't Say the Same, 28 Nov: the answers, then the secret answer, then who said it) */
export function TeamCalls({ teams: T, ok, typed, pts, places, word, size = "tv", delay, column, empty = "No answer", callsAt, mascots, rightLast }: {
  teams: CallTeam[]; ok: (i: number) => boolean | null | undefined; typed: (i: number) => string | null | undefined;
  pts?: (i: number) => number | undefined; places?: (i: number) => number | null | undefined; word?: (i: number) => string | undefined;
  size?: "tv" | "phone"; delay?: (n: number) => CSSProperties; column?: boolean; empty?: string; callsAt?: number; mascots?: boolean;
  rightLast?: boolean;   // (the trivia rounds, 3 to 8 teams: the right ones one at a time, after the wrong ones: 30 Nov)
}) {
  const picks = useMascotPicks();
  const k = T.length, tv = size === "tv", n = column ? 1 : tv ? colsFor(k) : k > 4 ? 2 : 1, dense = k > 4;
  const long = T.some((t) => t.name.length > 10);
  /* (3 to 8 teams on the TV, the trivia rounds only: wrong first, right last, the right ones in the order they came in;
     the other games' answers land together, as before: 30 Nov, the owner) */
  const late = tv && callsAt != null && k > 2 && !!rightLast;
  const rights = T.filter((t) => ok(t.i)).map((t) => t.i).sort((a, b) => (places?.(a) ?? 99) - (places?.(b) ?? 99) || a - b);
  const callAt = (i: number) => (callsAt ?? 0) + (late && rights.includes(i) ? (rights.indexOf(i) + 1) * RIGHT_GAP : 0);
  return (
    <div className="grid w-full" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: tv ? "12px 24px" : "12px 10px", maxWidth: tv ? Math.min(1168, n * (dense ? 300 : 390)) : undefined, ["--beat" as string]: ".4s", ...(tv && callsAt != null ? { ["--calls" as string]: callsAt + "s" } : null) }}>
      {T.map((t) => { const v = ok(t.i), x = typed(t.i), p = pts?.(t.i) ?? 0, pl = places?.(t.i), at = callAt(t.i); return (
        <div key={t.i} className={"flex flex-col items-center gap-1 min-w-0 " + (tv ? "beat" : "") + (late && v ? " call-pop" : "")} style={{ ...delay?.(t.i), ...(late ? { ["--calls" as string]: at + "s" } : null) }}>
          {/* (the TV: RIGHT or WRONG, "+3" and "1st right" on one middle line, the word in the middle of its box: 24 Nov,
              the owner) */}
          {/* (the TV: the name on a line of its own, whole, over two lines if it must: the 4 Nov audit, 3.6; a phone with
              five teams or more: the name on a line of its own too, so it's never "THE …") */}
          <div className={"flex justify-center gap-2 whitespace-nowrap min-w-0 max-w-full" + (tv ? " items-center flex-wrap gap-y-1.5" : dense ? " items-baseline flex-wrap gap-y-0" : " items-baseline")} style={{ fontSize: tv ? (dense ? 20 : long ? 26 : 30) : 14 }}>
            {/* (the team's mascot on the left of its name: it takes its mood as the stamp lands, 28 Nov, the owner) */}
            {tv && mascots ? (
              <span className="basis-full flex items-center justify-center gap-2 min-w-0">
                <Lettered on={T.length > 2} t={t} size={dense ? 36 : 48}><MascotAt kind={mascotOf(picks, t.i)} color={t.color} size={dense ? 36 : 48} delay={t.i * 0.37}
                  mood={v == null ? "think" : v ? "right" : !x ? "none" : "wrong"} at={(callsAt != null ? at : 0.4 + t.i * 0.08) + 0.35} /></Lettered>
                {/* (on one line beside its mascot, a little smaller if it must: a long name broke with one letter alone
                    on the line below, 29 Nov) */}
                <FitLine className="display leading-tight min-w-0 max-w-full" min={0.6} style={{ color: t.color }}><bdi>{t.name}</bdi></FitLine>
              </span>)
            : <span className={tv ? "display basis-full text-center whitespace-normal leading-tight clamp2" : "eyebrow truncate" + (dense ? " basis-full text-center" : "")} style={{ color: t.color, ...(!tv && dense ? { letterSpacing: ".1em", fontSize: 12 } : {}) }}><bdi>{t.name}</bdi></span>}
            {v != null && <Verdict v={v} stamp={tv} size={tv ? undefined : 14} word={word?.(t.i) ?? (v ? undefined : !x ? "No answer" : undefined)} />}
            {v && p > 0 && <b data-gain-src={tv ? t.i : undefined} className={"display" + (tv && callsAt != null ? " calls-late" : "")} style={{ color: "var(--color-ok)", fontSize: tv ? (dense ? 20 : 26) : 14 }}>+{p}</b>}
            {/* why that many: the order the right answers came in (the 4 Nov audit, 3.8: +4, +3, +2 said nothing) */}
            {v && p > 0 && pl && <span className={"shrink-0" + (tv && callsAt != null ? " calls-late" : "")} style={{ color: "var(--color-ink-3)", fontSize: tv ? (dense ? 18 : 20) : 12 }}>{place(pl)} right</span>}
          </div>
          {/* (beside a map or a picture the column is narrow: a long answer gets a third line, and a size down, so it's
              never cut: "McDonald's — gold has one today, red had one and lost it") */}
          {(x || v == null) && <div className={"font-bold max-w-full text-center leading-tight " + (tv && dense ? "truncate" : column ? "clamp3" : "clamp2")} style={{ fontSize: tv ? (dense ? 18 : column ? 20 : 24) : 16, color: x ? undefined : "var(--color-ink-3)" }}><bdi>{x ?? empty}</bdi></div>}
        </div>); })}
    </div>);
}
