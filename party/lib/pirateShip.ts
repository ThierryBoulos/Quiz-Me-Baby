/* Battle of the Captains' result, the sword fight on the pirate ship (4 Dec, the owner's pick, option 3: "go with this
   option. but need to focus more on a better design of everything.... all assets...."). 2 teams only (the Battle is 2
   teams only): with a TV (with a host or without) and with no TV (every phone). Its facts and its timing, the same on the
   TV and on every phone: components/PirateShip.tsx draws it.
   - from the start: the ship at sunset, the two captains in pirate hats, cutlasses drawn, the treasure chest between them;
   - from 0.7 s, a clash for each question (both captains' calls, in the order played): the blades ring and spark, a right
     call puts a mark on its captain's row and its count goes up, the one ahead drives the other back a step;
   - won on a tie-breaker: one more clash, the sudden-death one;
   - then the winner knocks the other's sword spinning out of its hand, and it sticks in the mast (tied, called there:
     they cross swords and share the chest); the treasure chest bursts open in gold light;
   - then the points fly up out of the chest into the game's own header. */
import type { Pub } from "./game";
import { MANY_COLORS } from "./many/logic";

export type PirateShipData = {
  teams: { name: string; color: string; total: number }[];
  marks: boolean[][];       // each captain's calls, in order (n each)
  n: number;
  score: number[];
  winner: 0 | 1 | null;
  tb: boolean;              // won on the tie-breaker (the counts tied)
  places: number[];
  award: number[];
  predict?: string;         // the players who called their captain's score (shown on the sail, once the chest is open)
  two: true;
};

/* (a game with no list of the calls: made up from the count, the right ones spread out) */
const spread = (k: number, n: number, off: number) => Array.from({ length: n }, (_, i) => Math.floor(((i + 1) * k) / n + off) > Math.floor((i * k) / n + off));

export function battleOfTwo(pub: Pub): PirateShipData | null {
  const B = pub.battle, m = pub.mini;
  if (!B || pub.screen !== "battleSummary" || !B.n) return null;
  const n = Math.min(B.n, 15), score = [B.score[0], B.score[1]];
  const marks = [0, 1].map((t) => { const got = B.marks?.[t];
    const row = got && got.length ? got.slice(0, n).map((x) => !!x) : spread(Math.min(score[t], n), n, t ? 0.37 : 0.11);
    while (row.length < n) row.push(false);
    return row; });
  const w = B.winner === 0 || B.winner === 1 ? B.winner : null, pts = m?.pts ?? 0;
  const award = (B.award ?? (w == null ? [0, 0] : [w === 0 ? pts : 0, w === 1 ? pts : 0])) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), marks, n, score,
    winner: w, tb: w != null && score[0] === score[1], places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award: [...award], predict: B.predict || undefined, two: true };
}

/* the clock, in seconds from the start */
export function psPlan(d: { n: number; marks: boolean[][]; winner: 0 | 1 | null; tb: boolean; award: number[] }) {
  const n = Math.max(1, d.n), c0 = 0.7, gap = Math.min(0.4, 3.1 / Math.max(1, n - 1));
  const clashAt = (i: number) => c0 + i * gap;                    // the blades meet (each captain's call i)
  const lastClash = clashAt(n - 1);
  const tbAt = d.tb ? lastClash + gap + 0.15 : null;              // the sudden-death clash
  const fin = (tbAt ?? lastClash) + 0.5;                          // disarmed (tied: they cross swords)
  const knock = fin + 0.15, stuck = knock + 0.72;                 // the sword spins up and sticks in the mast
  const open = fin + 0.9;                                         // the chest bursts open
  const order = (d.winner == null ? [0, 1] : [d.winner, 1 - d.winner]).filter((t) => d.award[t] > 0);
  const fly = open + 0.55, fgap = 0.12, ride = 0.8;
  const flyAt = (k: number) => fly + k * fgap, landN = (k: number) => flyAt(k) + ride;
  const landOf = (t: number) => { const k = order.indexOf(t); return k < 0 ? 0 : landN(k); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  /* what each count shows at a time */
  const countAt = (t: number, s: number) => d.marks[t].filter((ok, i) => ok && clashAt(i) <= s).length;
  return { n, c0, gap, clashAt, lastClash, tbAt, fin, knock, stuck, open, order, fly, ride, flyAt, landN, landOf, first, landed, end: landed + 0.4, countAt };
}
export const psSecs = (d: { n: number; marks: boolean[][]; winner: 0 | 1 | null; tb: boolean; award: number[] }) => psPlan(d).end;
