/* Secret Stakes' result, the casino table (3 Dec, the owner's pick: the poker table, "Casino Royale vibe"; the owner's
   rule the same day: 8 seconds at most, from the moment it starts to the points landing in the header). Its facts and
   its timing, the same on the TV and on every phone, every setup: components/StakesTable.tsx draws it.
   - 0.5 s: the first hand. Three hands, one a question, 1.65 s each: the table's sign turns to "Round 1 of 3"; the
     dealer deals every team a card, face down, from the near edge; each team pushes its bet into its circle from its
     stack, its level on a tag; the hand settles, every team at once (won: the dealer pays from the near edge, "Hard +6";
     lost: the dealer takes the chips and the card back; Easy: its chip comes home); the cards are collected;
   - 5.5 s: the end: the winners happy with big stacks, the losers glum with small ones, the winners' props come out,
     the biggest winner in the lamp's light;
   - 6.5 s: each team's points fly up into its total in the game's own header, the biggest winner's first, and its box
     lights up as they land (the totals stay as they are: the bets went on them at each reveal); all in by 7.9 s. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type SktRound = { theme: string; level: string; ok: boolean; delta: number };
export type StakesTableData = {
  teams: { name: string; color: string; total: number }[];
  rounds: SktRound[][];   // per team, its three bets
  net: number[];          // per team, what it won or lost on them
  unit: number;           // a Medium bet
  two: boolean;
};

/* the facts, from the 3 to 8 team game, and from 2 teams' own */
export function stakesOfMany(pub: PubMany): StakesTableData | null {
  const S = pub.stakes?.sum, g = pub.game;
  if (!S || !g || g.key !== "stakes" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), rounds: S.rounds.map((r) => r.map((x) => ({ ...x }))), net: [...S.net],
    unit: pub.stakes!.unit || 1, two: pub.teams.length === 2 };
}
export function stakesOfTwo(pub: Pub): StakesTableData | null {
  const S = pub.stakes?.sum;
  if (!S || pub.screen !== "stakesSummary") return null;
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), rounds: S.rounds.map((r) => r.map((x) => ({ ...x }))), net: [...S.net],
    unit: pub.stakes!.unit || 1, two: true };
}

/* the clock, in seconds from the start */
export function sktPlan(k: number) {
  const R0 = 0.5, RD = 1.65;
  const hand = (n: number) => R0 + n * RD;
  /* within a hand: the deal (a card a team, one after the other), the bets, the settle, the sweep, the next */
  const dealGap = k === 2 ? 0.12 : k <= 4 ? 0.07 : 0.04;
  const at = { deal: 0.08, push: 0.55, settle: 1.0, sweep: 1.35, done: 1.55 };
  const fin = hand(3) + 0.05;          // 5.5: big stacks and small, the props, the light on the biggest winner
  /* (with 5 to 8 teams the points leave a touch sooner and closer: it ran to 8.2 s, over the owner's 8, 4 Dec) */
  const fly = fin + (k > 4 ? 0.9 : 1.0), gap = k > 4 ? 0.06 : 0.1, ride = 0.8;
  /* n: its place in the order they fly (the biggest winner first) */
  const flyAt = (n: number) => fly + n * gap, land = (n: number) => flyAt(n) + ride;
  const landed = land(k - 1);          // the last in (7.4 s with 2 teams, 7.6 with 8)
  return { R0, RD, hand, dealGap, at, fin, fly, gap, ride, flyAt, land, landed, end: landed + 0.35 };
}
export type SktPlan = ReturnType<typeof sktPlan>;
/* how long it plays (with the beat after the last points land) */
export const sktSecs = (d: StakesTableData) => sktPlan(d.teams.length).end;

/* the winners, the biggest first (ties: the earlier team) */
export const sktRanks = (net: number[]) => net.map((_, t) => t).filter((t) => net[t] > 0).sort((a, b) => net[b] - net[a] || a - b);
/* the order the points fly in: every team with something won or lost, the biggest winner first, the biggest loser last */
export const sktFlyOrder = (net: number[]) => net.map((_, t) => t).filter((t) => net[t] !== 0).sort((a, b) => net[b] - net[a] || a - b);
