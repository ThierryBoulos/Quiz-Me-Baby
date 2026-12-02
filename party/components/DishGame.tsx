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

/* the ingredients, in their column on the left: the same place on the question, a buzz and the reveal (2 Dec, the owner:
   "these should follow the same placement across the entire game"). data-peek: the buzzer's peek comes up from behind it */
/* (dense: five teams or more, a size down, question and reveal alike, so their calls fit under it at the reveal) */
function Ings({ dish, dense }: { dish: DishPub; dense?: boolean }) {
  return (
    <ol data-peek className={"text-left grid flex-1 min-w-0 max-w-[620px] " + (dense ? "gap-1" : "gap-2")} style={{ fontSize: dense || dish.n > 8 ? 22 : 28 }}>
      {dish.ings.map((t, i) => { const [qty, name] = splitIng(t); return (
        <li key={i} className="enter flex gap-4 items-baseline"><span className="font-bold">{name}</span>{qty && <span className="text-[var(--color-ink-2)]" style={{ fontSize: "0.8em" }}>{qty}</span>}</li>); })}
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
