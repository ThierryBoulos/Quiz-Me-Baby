/* Drop the Pin's result, the skydive (3 Dec, the owner's pick: option 2, "the idea is perfect", with the art redone:
   "the plane doesn't look nice at all, the background is good but not great"). Its facts and its timing, the same on the
   TV and on every phone, every setup: components/PinNight.tsx draws it.
   - 0.1 s: the jump plane comes over the airfield;
   - from 0.55 s: the teams jump, the last place first, the winner last; their canopies open and they glide down onto
     the target, the closer the team was the nearer the middle; each lands with its number over its head (+N in green:
     2 teams, the landmarks it took; 3 to 8, its points), its place at its feet;
   - the winner lands dead in the middle: the bull lights up, a giant map pin drops in beside it, the crowd cheers;
   - then each team's points fly up into its total in the game's own header, the winner's first. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type PinNightData = {
  teams: { name: string; color: string; total: number }[];
  num: number[];          // over its head: 2 teams, the landmarks it took; 3 to 8, its points this game
  places: number[];
  award: number[];
  two: boolean;
};

export function pinOfMany(pub: PubMany): PinNightData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "pin" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), num: [...(pub.teams.length === 2 ? S.wins : S.pts)], places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2 };
}
export function pinOfTwo(pub: Pub): PinNightData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "pin" || pub.screen !== "pinSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), num: [...S.wins], places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function pnPlan(d: { places: number[]; award: number[] }) {
  const k = d.places.length, two = k === 2;
  const rank = d.places.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const jumps = rank.slice().reverse();                 // the last place first, the winner last
  const plane = 0.1, cross = 3.1, gap = two ? 0.85 : 0.21, fall = two ? 2.3 : 2.2;
  const jumpOf = (t: number) => 0.55 + jumps.indexOf(t) * gap;
  const landOf0 = (t: number) => jumpOf(t) + fall;
  const firsts = rank.filter((t) => d.places[t] === 1), wAt = Math.max(...firsts.map(landOf0));
  const fly = wAt + 1.15, fgap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const order = rank.filter((t) => d.award[t] > 0);
  const flyAt = (n: number) => fly + n * fgap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, rank, jumps, plane, cross, gap, fall, jumpOf, touch: landOf0, firsts, wAt, fly, gapF: fgap, ride, order, flyAt, landN, landOf, first, landed, end: landed + 0.4 };
}
export const pnSecs = (d: { places: number[]; award: number[] }) => pnPlan(d).end;
