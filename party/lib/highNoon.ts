/* Russian Roulette's result, High Noon (3 Dec, the owner's pick: option A, "go option A, but the sad face is weird why
   did you add a black thing over his eyes…?": no soot, a losing mascot has the game's own sad face; and 8 seconds at
   most, from the start to the points landing in the header). Its facts and its timing, the same on the TV and on every
   phone, every setup: components/HighNoon.tsx draws it.
   - 0.1 s: each team walks on to its spot on the street, its cans on the fence beside it;
   - 1.0 s: the first shot, every team at once; a shot a spin (1.12 s apart with three; a tie-breaker's spins quicker, so
     it never runs longer): a can knocked flying is its points, a miss kicks up dust (0), the bullet BANG (the gold can
     blown to bits, +5, or the gun backfires, −3); its total over its head;
   - 4.7 s: the places: the winner gets the sheriff's star, a tumbleweed rolls through, each team's place and what it
     adds;
   - 5.8 s: each team's points fly up into its total in the game's own header, the most first, and its box lights up as
     they land (the totals wait until then); all in by 7.4 s. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type HighNoonData = {
  teams: { name: string; color: string; total: number }[];
  spins: number[][];      // per team, its points spin by spin
  pts: number[];          // per team, its points this game
  places: number[];       // per team, its place (tied teams share it)
  award: number[];        // per team, what its place adds to the night
  two: boolean;
};

/* the facts, from the 3 to 8 team game, and from 2 teams' own */
export function highNoonOfMany(pub: PubMany): HighNoonData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "roulette" || pub.screen !== "summary" || !S.spins) return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), spins: S.spins.map((r) => [...r]), pts: [...S.pts], places: [...S.places],
    award: pub.teams.map((_, t) => S.award[t] || 0), two: pub.teams.length === 2 };
}
export function highNoonOfTwo(pub: Pub): HighNoonData | null {
  const S = pub.summary;
  if (!S || pub.screen !== "rouletteSummary" || pub.mini?.key !== "roulette" || !S.spins || S.needsHost) return null;
  const w = S.winner, award = S.award ?? [w === 0 ? pub.mini?.pts ?? 0 : 0, w === 1 ? pub.mini?.pts ?? 0 : 0];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), spins: S.spins.map((r) => [...r]), pts: [...S.wins],
    places: [0, 1].map((t) => (w == null ? 1 : w === t ? 1 : 2)), award: [award[0] || 0, award[1] || 0], two: true };
}

/* the shots: three, a spin each; two tied teams' tie-breaker spins too, up to five (more, and the fifth holds what the
   rest added up to, so it still adds up) */
export const HN_MAX = 5;
export function hnShots(spins: number[]) { return spins.length > HN_MAX ? [...spins.slice(0, HN_MAX - 1), spins.slice(HN_MAX - 1).reduce((a, b) => a + b, 0)] : spins; }
/* whether a spin's points are the bullet's (+5 right, −3 wrong: lib engine roulettePts) */
export const hnBullet = (v: number) => v === 5 || v === -3;

/* the clock, in seconds from the start (n: the most shots any team has) */
export function hnPlan(k: number, n = 3) {
  const R0 = 1.0, RD = Math.min(1.12, 3.36 / Math.max(3, n));
  const shot = (i: number) => R0 + i * RD;           // each team takes aim
  const fire = (i: number) => shot(i) + 0.3, hit = (i: number) => shot(i) + 0.42;
  const fin = R0 + Math.max(3, n) * RD + 0.3;         // 4.66: the places, the star, the tumbleweed
  const fly = fin + 1.15, gap = k > 4 ? 0.1 : 0.12, ride = 0.86;
  /* i: its place in the order they fly (the most first) */
  const flyAt = (i: number) => fly + i * gap, land = (i: number) => flyAt(i) + ride;
  const landed = land(k - 1);                          // the last in (6.8 s with 2 teams, 7.4 with 8)
  return { R0, RD, n, shot, fire, hit, fin, fly, gap, ride, flyAt, land, landed, end: landed + 0.35 };
}
export type HnPlan = ReturnType<typeof hnPlan>;
export const hnShotsOf = (d: { spins: number[][] }) => Math.max(1, ...d.spins.map((s) => hnShots(s).length));
/* how long it plays (with the beat after the last points land) */
export const hnSecs = (d: HighNoonData) => hnPlan(d.teams.length, hnShotsOf(d)).end;
/* the order the points fly in: every team its place pays, the most first (tied: the earlier team) */
export const hnFlyOrder = (award: number[]) => award.map((_, t) => t).filter((t) => award[t] > 0).sort((a, b) => award[b] - award[a] || a - b);
