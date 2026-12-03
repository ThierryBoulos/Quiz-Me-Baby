/* Closest To Wins' result, the darts pub (3 Dec, the owner's pick: "Use this for closest to wins", with the team's letter
   in the middle of each dart, real beers for the top 3 only, arriving as their darts land, and each number in green
   with a "+"). Its facts and its timing, the same on the TV and on every phone, every setup: components/DartsPub.tsx
   draws it.
   - 0.1 s: the teams walk up to the oche;
   - from 0.75 s: they throw, the last place first, the winner last; the closer the team was (2 teams: the more questions
     it took; 3 to 8, the more points), the nearer the bull its dart lands; as each dart thunks in, its slate gets its
     number (+N, green) and its place in chalk, and the top 3 get their pints;
   - the winner's dart: BULLSEYE, the board shakes, the bull lights up, the pub cheers;
   - then each team's points fly up into its total in the game's own header, the winner's first. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type DartsPubData = {
  teams: { name: string; color: string; total: number }[];
  num: number[];          // on its slate: 2 teams, the questions it took; 3 to 8, its points this game
  places: number[];
  award: number[];
  two: boolean;
};

export function closestOfMany(pub: PubMany): DartsPubData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "closest" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), num: [...(pub.teams.length === 2 ? S.wins : S.pts)], places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2 };
}
export function closestOfTwo(pub: Pub): DartsPubData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "closest" || pub.screen !== "miniSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), num: [...S.wins], places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function dpPlan(d: { places: number[]; award: number[] }) {
  const k = d.places.length, two = k === 2;
  const rank = d.places.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const throws = rank.slice().reverse();                // the last place first, the winner last
  const t0 = 0.75, gap = two ? 1.1 : 0.34, air = 0.43;
  const throwOf = (t: number) => t0 + throws.indexOf(t) * gap;
  const landOf0 = (t: number) => throwOf(t) + air;
  const firsts = rank.filter((t) => d.places[t] === 1), bull = Math.max(...firsts.map(landOf0));
  const fly = Math.max(two ? 4.4 : 4.8, bull + 1.3), fgap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const order = rank.filter((t) => d.award[t] > 0);
  const flyAt = (n: number) => fly + n * fgap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, rank, throws, gap, air, throwOf, hit: landOf0, firsts, bull, fly, gapF: fgap, ride, order, flyAt, landN, landOf, first, landed, end: landed + 0.4 };
}
export const dpSecs = (d: { places: number[]; award: number[] }) => dpPlan(d).end;
