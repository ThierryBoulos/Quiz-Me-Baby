"use client";
/* Guess the Cocktail or Dish's TV, one copy for every setup (24 Nov, the owner's answers): the ingredients as they come,
   "Which dish?", how many so far, the clock, and under it each setup's own line (2 teams: who buzzed or is out, and the
   buzzer's clock to type; 3 to 8: who has answered); at the reveal the 3-to-8 design, the ingredients on one line, the
   answer on its tile, each team's call with its points, who takes it. dense: five teams or more. */
import { answerLast } from "./TeamCalls";
import type { CSSProperties, ReactNode } from "react";

const QUICK = { ["--beat" as string]: ".15s" } as CSSProperties;
type DishPub = { kind: string; ings: string[]; n: number };
/* "60 ml — gin": the amount and the ingredient */
export const splitIng = (t: string) => { const i = t.indexOf(" — "); return i < 0 ? ["", t] : [t.slice(0, i), t.slice(i + 3)]; };
/* an ingredient's row, on the TV and the phones alike: the name wrapping in its own column, the amount in a column of its
   own beside it, so every amount lines up (2 Dec, the owner) */
export const ING_ROW: CSSProperties = { display: "grid", gridTemplateColumns: "minmax(0, 1fr) 8.4em", columnGap: "0.75em", alignItems: "baseline" };
/* (on a phone the amounts' column a little narrower, so a name keeps its room on the narrowest one) */
export const ING_ROW_PH: CSSProperties = { ...ING_ROW, gridTemplateColumns: "minmax(0, 1fr) 6.4em", columnGap: "0.6em" };

/* the ingredients, in their column on the left: the same place on the question, a buzz and the reveal (2 Dec, the owner:
   "these should follow the same placement across the entire game"). data-peek: the buzzer's peek comes up from behind it */
/* (dense: five teams or more, a size down, question and reveal alike, so their calls fit under it at the reveal) */
/* (2 Dec, the owner: the 8th of the falafel's long ingredients moved the whole list and wrapped badly, the amounts
   drifting. Now the list is one width and one height from its first ingredient to its last: the room for all n of them
   kept from the start, the size set by how many there are (never by what has come so far), each name wrapping in its
   own column with its amount beside it in a column of its own, so the amounts line up) */
/* (each ingredient's room kept from the start: a third of a line more than one each, as long names take two lines; the words from the top) */
const ROOM = 1.35;   // (and never less than 360 high, 300 with five teams or more: a short list with one very long name fits too)
const ingSize = (n: number, dense?: boolean) => (dense ? (n > 8 ? 20 : 22) : n > 7 ? 22 : n > 6 ? 24 : 28);
function Ings({ dish, dense }: { dish: DishPub; dense?: boolean }) {
  const fs = ingSize(dish.n, dense), gap = dense ? 4 : 8, lh = 1.2;
  return (
    <ol data-peek className="text-left flex flex-col min-w-0" style={{ flex: "0 1 700px", fontSize: fs, lineHeight: lh, gap, minHeight: Math.max(dish.n * fs * lh * ROOM + (dish.n - 1) * gap, dense ? 300 : 360) }}>
      {dish.ings.map((t, i) => { const [qty, name] = splitIng(t); return (
        <li key={i} className="enter" style={ING_ROW}>
          <span className="font-bold text-pretty break-words">{name}</span>
          <span className="text-[var(--color-ink-2)] break-words" style={{ fontSize: "0.8em" }}>{qty}</span></li>); })}
    </ol>);
}

/* the question, a buzz, and (rev) the reveal, all in one layout (2 Dec, the owner: the ingredients where they were, the
   title and the count over the right-hand column, the answer coming in where the clock was; 2 teams' calls under it, 3
   to 8 teams' across the bottom). One component for all three, so the TV keeps what's on screen and only the answer
   comes in (the ingredients still to come join the list). The reveal's motion (28 Nov, the owner's yes to the ideas from
   Fibbage): each team's answer first, then the dish slams down, then the stamps and who takes it (components/TeamCalls
   answerLast; k: how many teams) */
export type DishRev = { answer: string; rows?: ReactNode; head?: { text: string; color: string }; headStyle?: CSSProperties; k?: number; dense?: boolean };
export function DishTv({ dish, clock, under, rev, dense: dn }: { dish: DishPub; clock?: ReactNode; under?: ReactNode; rev?: DishRev; dense?: boolean }) {
  const k = rev?.k ?? 2, side = k <= 2, at = answerLast(k), n = rev?.answer.length ?? 0, dense = !!(dn ?? rev?.dense);
  const who = rev?.head && <div className="display text-40 beat max-w-full text-balance break-words" style={{ ...QUICK, ...rev.headStyle, ["--d" as string]: at.head + "s", color: rev.head.color }}>{rev.head.text}</div>;
  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex gap-12 items-center w-full justify-center">
        <Ings dish={dish} dense={dense} />
        <div className="w-[380px] shrink-0 flex flex-col items-center gap-4">
          <div className="display text-44" style={{ color: "var(--color-gold)" }}>Which {dish.kind.toLowerCase()}?</div>
          <div className="text-22 text-[var(--color-ink-2)]"><b>{dish.ings.length}</b> of {dish.n} ingredients</div>
          {rev ? <div className="ans-board display beat slam leading-none max-w-full text-balance" style={{ ["--beat" as string]: 0.15 + at.board + "s", fontSize: n > 24 ? 36 : n > 14 ? (dense ? 40 : 46) : dense ? 52 : 60, color: "var(--color-gold)" }}>{rev.answer}</div> : clock}
          {rev ? side && <>{rev.rows}{who}</> : under}
        </div>
      </div>
      {rev && !side && <>{rev.rows}{who}</>}
    </div>);
}
