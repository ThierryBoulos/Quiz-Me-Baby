/* Guess the Airport's result, the departures hall (3 Dec, the owner's pick: option A, "The departures board", with the
   owner's fixes the same day: "have the score in green with a + before it", and with 5 to 8 teams "make the board
   wider… the team name, the score and the boarding… we need more spacing"; 8 seconds at most). Its facts and its
   timing, the same on the TV and on every phone, every setup: components/AirportNight.tsx draws it.
   - 0.1 s: the mascots sit down on the row of airport seats, their suitcases beside them;
   - 0.55 s: the split-flap board clatters into life, a line a team, best at the top: each letter flips until it lands
     on its name, then its number (+N in green: 2 teams, the boards it got; 3 to 8, its points), then its status;
   - LAND: Boarding blinks for the winner (both, when tied), its mascot jumps up with its suitcase; On time; Delayed
     for the last (a rain cloud); Cancelled where the game pays nothing; a plane takes off outside;
   - LAND + 0.8 s: each team's points fly up into its total in the game's own header, the winner's first. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type AirportNightData = {
  teams: { name: string; color: string; total: number }[];
  num: number[];          // on the board: 2 teams, the boards it got; 3 to 8, its points this game
  places: number[];       // 1st, 2nd... (tied teams share a place)
  award: number[];        // what its place adds to the night
  two: boolean;
};

export function airportOfMany(pub: PubMany): AirportNightData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "airport" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), num: [...(pub.teams.length === 2 ? S.wins : S.pts)], places: [...S.places], award: [...S.award],
    two: pub.teams.length === 2 };
}
export function airportOfTwo(pub: Pub): AirportNightData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "airport" || pub.screen !== "airportSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), num: [...S.wins], places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* a team's status, as the game's result has said it since 13 Nov (components/many/PartsMany.tsx FlapsMany) */
export const apStatus = (d: { places: number[]; award: number[] }, t: number): [string, string] => {
  const k = d.places.length;
  return d.award[t] <= 0 ? ["Cancelled", "#ff5566"] : d.places[t] === 1 ? ["Boarding", "#3ddc97"] : d.places[t] === k && k > 1 && d.places.some((p) => p !== d.places[t]) ? ["Delayed", "#ffb020"] : ["On time", "#ffd25a"];
};

/* the board's cells: the name's, the number's (with its "+"), the status's */
export const AP_NC = 12, AP_DC = 3, AP_SC = 9;
/* the clock, in seconds from the start */
export function apPlan(d: { places: number[]; award: number[] }) {
  const k = d.places.length;
  const seat = 0.1, r0 = 0.55, rowGap = k === 2 ? 0.3 : 0.12, step = 0.055;
  /* each row's name, number and status start, and when its last letter lands (the status's last flip) */
  const rowAt = (ri: number) => r0 + ri * rowGap;
  const numAt = (ri: number) => rowAt(ri) + 0.35, stAt = (ri: number) => rowAt(ri) + 0.9;
  const landAt = (ri: number) => stAt(ri) + AP_SC * 0.03 + 13 * step;
  const land = landAt(k - 1) + 0.1, climb = land - 0.6;
  const fly = land + 0.8, gap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const order = d.places.map((_, t) => t).filter((t) => d.award[t] > 0).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const flyAt = (n: number) => fly + n * gap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, seat, r0, rowGap, step, rowAt, numAt, stAt, landAt, land, climb, fly, gap, ride, order, flyAt, landN, landOf, first, landed, end: landed + 0.4 };
}
export const apSecs = (d: { places: number[]; award: number[] }) => apPlan(d).end;
