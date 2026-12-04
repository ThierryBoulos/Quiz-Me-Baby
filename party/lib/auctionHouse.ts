/* The Auction's result, the auction house (3 Dec, the owner's pick, option 1: "go with option 1, but focus better on the
   design... dont hide the painting in the beginning"). 2 teams only (the Auction is 2 teams only): with a TV (with a host
   or without) and with no TV (every phone). Its facts and its timing, the same on the TV and on every phone:
   components/AuctionHouse.tsx draws it.
   - from the start: the saleroom, the lots stacked on the easel, the first one in front, in full view (never covered);
   - from 0.55 s, a lot at a time (one a leg played, in the order they were played): it lights up, the team that took the
     leg raises its paddle (its count goes up), the auctioneer's gavel comes down, SOLD, and the painting is carried up
     onto the wall over that team's chair, its picture light coming on; the next lot is already there behind it;
   - after the last, the gavel's last bang: the winner in the spotlight with its paintings, the room applauds;
   - then the winner's points fly up into its total in the game's own header. */
import type { Pub } from "./game";
import { MANY_COLORS } from "./many/logic";

export type AuctionHouseData = {
  teams: { name: string; color: string; total: number }[];
  lots: (0 | 1)[];          // who took each leg, in the order played (1 to 3 lots)
  wins: number[];           // the legs each took
  places: number[];
  award: number[];
  two: true;
};

/* (an older game with no list of the legs: the order made up from the count, the winner's first) */
function lotsOf(wins: number[], winner: 0 | 1): (0 | 1)[] {
  const w = [...wins], out: (0 | 1)[] = [];
  for (let i = 0; i < w[0] + w[1]; i++) { const want = (i % 2 ? 1 - winner : winner) as 0 | 1, t = (w[want] > 0 ? want : 1 - want) as 0 | 1; out.push(t); w[t]--; }
  return out;
}

export function auctionOfTwo(pub: Pub): AuctionHouseData | null {
  const A = pub.auction;
  if (!A || pub.screen !== "auctionResult" || (A.winner !== 0 && A.winner !== 1)) return null;
  const w = A.winner, lots = (A.lots && A.lots.length ? A.lots : lotsOf([...A.wins], w)).slice(0, 5);
  if (!lots.length) return null;
  const award = (A.award ?? [w === 0 ? pub.mini?.pts ?? 0 : 0, w === 1 ? pub.mini?.pts ?? 0 : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), lots, wins: [...A.wins],
    places: w === 0 ? [1, 2] : [2, 1], award: [...award], two: true };
}

/* the clock, in seconds from the start */
export function ahPlan(d: { lots: (0 | 1)[]; places: number[]; award: number[] }) {
  /* (8 s at most, the owner's rule for result scenes: with 4 or 5 lots the lots come quicker, each lighting as the one
     before is carried up; it ran to 8.3 s and 9.8 s, 4 Dec) */
  const n = d.lots.length, t0 = 0.55, gap = Math.min(n > 2 ? 1.45 : 1.6, 3.85 / Math.max(1, n - 1));
  const lotAt = (i: number) => t0 + i * gap;            // the lot lights up
  const paddleAt = (i: number) => lotAt(i) + 0.28;      // its buyer's paddle goes up (the count on it with it)
  const gavelAt = (i: number) => lotAt(i) + 0.62;       // the gavel comes down: SOLD
  const carryAt = (i: number) => lotAt(i) + 0.86;       // carried up to its buyer's wall
  const hungAt = (i: number) => carryAt(i) + 0.55;      // on its hook, its light on
  const last = gavelAt(n - 1), win = hungAt(n - 1) + 0.05;   // the last bang; the winner's spotlight
  const winner = d.places[0] === 1 ? 0 : 1;
  const order = [winner, 1 - winner].filter((t) => d.award[t] > 0);
  const fly = win + 0.75, fgap = 0.1, ride = 0.8;
  const flyAt = (k: number) => fly + k * fgap, landN = (k: number) => flyAt(k) + ride;
  const landOf = (t: number) => { const k = order.indexOf(t); return k < 0 ? 0 : landN(k); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  /* the paddle's count: what it shows at a time (each team's lots bought up to then) */
  const countAt = (t: number, s: number) => d.lots.filter((b, i) => b === t && paddleAt(i) <= s).length;
  return { n, lotAt, paddleAt, gavelAt, carryAt, hungAt, last, win, winner, order, fly, ride, flyAt, landN, landOf, first, landed, end: landed + 0.4, countAt };
}
export const ahSecs = (d: { lots: (0 | 1)[]; places: number[]; award: number[] }) => ahPlan(d).end;
