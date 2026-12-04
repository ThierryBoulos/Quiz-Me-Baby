/* Fool Me Twice's result, the interrogation room (3 Dec, the owner's pick, option 1: "focus MUCH more on the design ...
   background and light is good, but the machine is bad, the awards should be the same size and better designed... graph
   is good"). Its facts and its timing, the same on the TV and on every phone, every setup: components/Interrogation.tsx
   draws it.
   - from the start: the room (concrete, the one-way mirror, the clock), the lamp swinging over the steel table, the teams
     sitting behind it, each wired up to the lie detector;
   - 0.35 s: its paper rolls out over the table's edge; 0.8 s: its pens draw the game, fact by fact (each team's points),
     the mascots reacting as their line climbs or stays;
   - then each line's number; the case files slapped down one by one (Most correct, Best liars, Best prediction with 3
     to 8 teams, Fooled the most), all the same size, each with its team's mugshot clipped on;
   - the lamp swings onto the winner, the places; the points fly up into the game's own header. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";
import { foolAwards, type FoolAward, type FoolSum } from "./fool";

export type InterrogationData = {
  teams: { name: string; color: string; total: number }[];
  sum: FoolSum;
  places: number[];
  award: number[];
  two: boolean;
};

export function foolOfMany(pub: PubMany): InterrogationData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "fool" || pub.screen !== "summary" || !S.fool || !S.fool.tally.length) return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), sum: S.fool, places: [...S.places], award: [...S.award], two: pub.teams.length === 2 };
}
export function foolOfTwo(pub: Pub): InterrogationData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "fool" || pub.screen !== "foolSummary" || S.needsHost || !S.fool || !S.fool.tally.length) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), sum: S.fool, places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award: [...award], two: true };
}

/* the case files: the game's awards (lib/fool.ts), in their order */
export const irFiles = (d: { sum: FoolSum; two: boolean }): FoolAward[] => foolAwards(d.sum, d.two);

/* the clock, in seconds from the start */
export function irPlan(d: { sum: FoolSum; places: number[]; award: number[]; two: boolean }) {
  const k = d.places.length, nF = Math.max(1, d.sum.tally.length);
  const paper = 0.35, pen0 = 0.8, pen = 2.6, penEnd = pen0 + pen;
  const factAt = (i: number) => pen0 + (pen * (i + 1)) / nF;     // fact i's points drawn
  const labs = penEnd + 0.05;                                    // each line's number
  const nFiles = irFiles(d).length, files0 = penEnd + 0.3, fgap = 0.3;
  const fileAt = (i: number) => files0 + i * fgap;               // slapped down
  const win = files0 + Math.max(0, nFiles - 1) * fgap + 0.55;    // the lamp swings onto the winner
  const rank = d.places.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const order = rank.filter((t) => d.award[t] > 0);
  const fly = win + 0.55, gap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const flyAt = (n: number) => fly + n * gap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, nF, paper, pen0, pen, penEnd, factAt, labs, nFiles, fileAt, win, rank, order, fly, ride, flyAt, landN, landOf, first, landed, end: landed + 0.4 };
}
export const irSecs = (d: { sum: FoolSum; places: number[]; award: number[]; two: boolean }) => irPlan(d).end;
