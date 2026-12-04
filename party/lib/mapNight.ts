/* Guess the Map's result, the expedition map (4 Dec, the owner's pick: option 4, "make sure it's looking like an old
   map... make it really realistic"). Its facts and its timing, the same on the TV and on every phone, every setup:
   components/MapNight.tsx draws it.
   - 0.15 s: each team's mascot at its camp at the foot of the old map, its name on an ink banner;
   - from 0.9 s: they set off, all at once: for every map the team got right the mascot hops on to the next stop, a
     dotted trail inking itself behind it, a pin in its colour going in at each stop, its count on a tag over its head;
     no maps right, it stays at camp;
   - the compass needle spins and points at the winner; the winner's last stop is circled in red ink, gold light on it;
     each team's place goes on a wax seal;
   - then each team's points fly up into its total in the game's own header, the winner's first. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS, MANY_LEGS } from "./many/logic";

export type MapNightData = {
  teams: { name: string; color: string; total: number }[];
  got: number[];          // the maps each team got right: one stop each
  of: number;             // the maps in the game (how far up the map a stop is)
  places: number[];
  award: number[];
  two: boolean;
};

export function mapOfMany(pub: PubMany): MapNightData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "map" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), got: [...S.wins], of: g.of || MANY_LEGS.map, places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2 };
}
export function mapOfTwo(pub: Pub): MapNightData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "map" || pub.screen !== "mapSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), got: [...S.wins], of: m.of || 3, places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function mxPlan(d: { got: number[]; of: number; places: number[]; award: number[] }) {
  const k = d.places.length;
  const best = Math.max(0, ...d.got), scale = Math.max(d.of || 1, best, 1);
  const s0 = 0.9, step = Math.min(0.72, 3.0 / scale), hop = step * 0.85;
  const stopAt = (i: number) => s0 + (i - 1) * step + hop;          // the i-th stop's landing (1 on)
  const done = s0 + step * Math.max(1, best);
  const flare = Math.max(done + 0.3, 3.7);
  const rank = d.places.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const fly = flare + 1.35, fgap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const order = rank.filter((t) => d.award[t] > 0);
  const flyAt = (n: number) => fly + n * fgap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, best, scale, s0, step, hop, stopAt, done, flare, rank, fly, ride, order, flyAt, landOf, first, landed, end: landed + 0.4 };
}
export const mxSecs = (d: { got: number[]; of: number; places: number[]; award: number[] }) => mxPlan(d).end;
