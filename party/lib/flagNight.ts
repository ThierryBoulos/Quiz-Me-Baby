/* Guess the Flag's result, medal night (3 Dec, the owner's pick: option A, with the owner's fixes the same day: the
   flag poles planted in the grass, the medals worn on the mascots' own chests, the podium lower, the 2-team one as good
   as the 8-team one; and 8 seconds at most, from the start to the points landing). Its facts and its timing, the same
   on the TV and on every phone, every setup: components/FlagNight.tsx draws it.
   - 0.15 s: the floodlights come on, a bank at a time; the teams' mascots march out along the track from their sides;
   - 1.45 s: the top three hop up onto the podium (2 teams: both of them; tied teams on blocks of the same height);
   - 1.8 s: the number over each head counts up (2 teams: the flags it got; 3 to 8: its points);
   - 2.3 s: the anthem: the podium teams' flags go up their masts, 1st's the highest;
   - 4.4 s: the medals go on, round the mascots' necks; the flashbulbs all round the stands, the cheer; the winner in
     the spotlight; then the fireworks over the roof;
   - 5.7 s: each team's points fly up into its total in the game's own header, the winner's first, its mascot riding
     them, and the total rolls up as they land (lib/dishBar.ts setDishHold); all in by 7.3 s. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type FlagNightData = {
  teams: { name: string; color: string; total: number }[];   // total: the night's, with this game's points in
  num: number[];          // over each head: 2 teams, the flags it got; 3 to 8, its points this game
  places: number[];       // 1st, 2nd... (tied teams share a place)
  award: number[];        // what its place adds to the night
  two: boolean;
};

/* the facts, from the 3 to 8 team game, and from 2 teams' own */
export function flagOfMany(pub: PubMany): FlagNightData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "flag" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), num: [...(pub.teams.length === 2 ? S.wins : S.pts)], places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2 };
}
export function flagOfTwo(pub: Pub): FlagNightData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "flag" || pub.screen !== "flagSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), num: [...S.wins], places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function fgsPlan(d: { places: number[]; award: number[] }) {
  const k = d.places.length;
  const lights = 0.15, march = 0.25, hop = 1.45, count = 1.8, countDur = 0.7, anthem = 2.3, anthemDur = 2.0;
  const medals = 4.4, medalGap = 0.12, cheer = 4.5, fireworks = 4.9, fwGap = 0.28;
  const fly = 5.7, gap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  /* the order the points fly in: the best place first (ties: the earlier team); only teams the game pays */
  const order = d.places.map((_, t) => t).filter((t) => d.award[t] > 0).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const flyAt = (n: number) => fly + n * gap, land = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : land(n); };
  /* the first points in (for the other screens' waits, as the Cocktail or Dish's winLand), and the last */
  const first = order.length ? land(0) : fly, landed = order.length ? land(order.length - 1) : fly;
  return { k, lights, march, hop, count, countDur, anthem, anthemDur, medals, medalGap, cheer, fireworks, fwGap, fly, gap, ride, order, flyAt, land, landOf, first, landed, end: landed + 0.4 };
}
export type FgsPlan = ReturnType<typeof fgsPlan>;
/* how long it plays (with the beat after the last points land) */
export const fgsSecs = (d: { places: number[]; award: number[] }) => fgsPlan(d).end;
/* the same, from a game's result as published (3 to 8 teams, or 2 teams' places) */
export const fgsSecsOf = (places: number[], award: number[]) => fgsPlan({ places, award }).end;
