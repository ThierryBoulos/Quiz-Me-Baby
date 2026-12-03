/* What Do You See?'s result, opening night at the gallery (3 Dec, the owner's pick: option 2, with the owner's fixes the
   same day: the spotlights' light "too much like a triangle… not very natural", so soft-edged cones that fade; "the
   places for all, 1st 2nd etc"; "the score in green with a +"; 8 seconds at most). Its facts and its timing, the same
   on the TV and on every phone, every setup: components/GalleryNight.tsx draws it.
   - 0.1 s: the mascots walk in under their walls, a glass of champagne in hand;
   - 0.7 s: the spotlights clunk on, one a picture, each team's number counting up as they do (+N in green: 2 teams,
     the pictures it got; 3 to 8, its points);
   - fin: the press: camera flashes, each team's place on its wall (1st, 2nd…), the 1st rosette on the winner's, the
     winner raising its glass, the applause;
   - fin + 0.95 s: each team's points fly up into its total in the game's own header, the winner's first. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type GalleryNightData = {
  teams: { name: string; color: string; total: number }[];
  num: number[];          // on its wall: 2 teams, the pictures it got; 3 to 8, its points this game
  got: string[][];        // the pictures it got (a picture the result can't name hangs as a dark canvas)
  frames: number[];       // how many frames on its wall
  places: number[];
  award: number[];
  two: boolean;
};

export function galleryOfMany(pub: PubMany): GalleryNightData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "see" || pub.screen !== "summary") return null;
  const got = pub.teams.map((_, t) => [...(S.got?.[t] ?? [])]);
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), num: [...(pub.teams.length === 2 ? S.wins : S.pts)], got,
    frames: got.map((x, t) => Math.max(x.length, S.wins[t] ?? 0)), places: [...S.places], award: [...S.award], two: pub.teams.length === 2 };
}
export function galleryOfTwo(pub: Pub): GalleryNightData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "see" || pub.screen !== "seeSummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  const got = [0, 1].map((t) => [...(S.got?.[t] ?? [])]);
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), num: [...S.wins], got, frames: got.map((x, t) => Math.max(x.length, S.wins[t] ?? 0)),
    places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function glPlan(d: { places: number[]; award: number[]; frames?: number[] }) {
  const k = d.places.length;
  const s0 = 0.7, span = 2.6;
  /* each picture's spotlight: the team's own pace across the span (a team a touch after the one before) */
  const lightAt = (t: number, i: number) => { const n = d.frames?.[t] ?? 1, g = n > 1 ? Math.min(0.42, span / n) : 0; return s0 + i * g + t * 0.035; };
  const fin = s0 + span + 0.55, fly = fin + 0.95, gap = k > 4 ? 0.08 : 0.1, ride = 0.8;
  const order = d.places.map((_, t) => t).filter((t) => d.award[t] > 0).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const flyAt = (n: number) => fly + n * gap, landN = (n: number) => flyAt(n) + ride;
  const landOf = (t: number) => { const n = order.indexOf(t); return n < 0 ? 0 : landN(n); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, s0, span, lightAt, fin, fly, gap, ride, order, flyAt, landN, landOf, first, landed, end: landed + 0.4 };
}
export const glSecs = (d: { places: number[]; award: number[] }) => glPlan(d).end;
