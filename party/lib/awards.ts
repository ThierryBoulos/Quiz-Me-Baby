/* THE NIGHT'S AWARDS, every setup (30 Nov, the owner's list): each one only when it's true. At most 8: up to 4 good
   ones and up to 4 cheeky ones (the participation ribbons), the rest of the room filled with whichever are left (good
   first); the good ones by their priority, then the cheeky ones. One copy of the list and its words; each setup works
   out its own numbers (lib/tv/recap.ts with 2 teams, lib/many/logic.ts recapMany with 3 to 8) and hands them in here.
   The order (lower first):
     good:   Back from the dead (won from far behind, not by The Comeback) 10 · Down to the wire 20 · Bullseye 30 ·
             Best aim 40 · Bulletproof 50 · High roller 60 · Best liars 70 · Sharpest in Majority Rules 80 · Best thief 90 ·
             Biggest win / Whitewash 100 · Auction hero 110 · Captain Fantastic 120 · Flag master / Fastest fingers 130 ·
             Map reader 140 · Frequent flyer 150 · Original thinker 160 · Master chef 170 · Eagle eye 180 ·
             Lie detector 190 · Most questions won 200 · Always the bridesmaid 210 · Hot streak 220 · Best bets 230
     cheeky: Least right in Majority Rules 10 · Fooled the most 20 · Furthest pin 30 · Wildest guess 40 ·
             Go Back to School 50 */
import { showNum } from "./game";

export type Award = { t: string; who: string; team: number | null; note?: string; spoon?: boolean };
export type Cand = Award & { p: number };
export const AWARDS_MAX = 8, AWARDS_SIDE = 4;

export function pickAwards(c: Cand[]): Award[] {
  const by = (a: Cand, b: Cand) => a.p - b.p, good = c.filter((x) => !x.spoon).sort(by), bad = c.filter((x) => x.spoon).sort(by);
  const g = good.slice(0, AWARDS_SIDE), b = bad.slice(0, AWARDS_SIDE);
  g.push(...good.slice(AWARDS_SIDE, AWARDS_SIDE + Math.max(0, AWARDS_MAX - g.length - b.length)));
  b.push(...bad.slice(AWARDS_SIDE, AWARDS_SIDE + Math.max(0, AWARDS_MAX - g.length - b.length)));
  return [...g, ...b].map(({ p: _p, ...a }) => a);   // eslint-disable-line @typescript-eslint/no-unused-vars
}

/* the one team with the most (or the fewest) of something; tied, nobody */
export const topOf = (v: number[], min = 1): number | null => { const best = Math.max(...v); return best >= min && v.filter((x) => x === best).length === 1 ? v.indexOf(best) : null; };
export const lowOf = (v: number[]): number | null => { const lo = Math.min(...v); return v.length > 1 && v.filter((x) => x === lo).length === 1 ? v.indexOf(lo) : null; };
const s_ = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const cut = (q: string) => (q.length > 80 ? q.slice(0, 79) + "…" : q || undefined);

/* Closest To Wins: every guess of the night (how far off for its size). Bullseye: the closest (a tenth of the answer off
   or less); Wildest guess: the furthest (half the answer off or more) */
export type Guess = { team: number; g: number; ans: number; q?: string };
export function closestAwards(G: Guess[], nm: (t: number) => string): Cand[] {
  const r = (x: Guess) => Math.abs(x.g - x.ans) / Math.max(Math.abs(x.ans), 1e-9), out: Cand[] = [];
  if (!G.length) return out;
  const lo = Math.min(...G.map(r)), best = G.filter((x) => r(x) === lo);
  if (lo <= 0.1 && new Set(best.map((x) => x.team)).size === 1) { const x = best[0];
    out.push({ p: 30, t: "Bullseye, Closest To Wins", who: x.g === x.ans ? `${nm(x.team)}, spot on: ${showNum(x.ans)}` : `${nm(x.team)} said ${showNum(x.g)}, it was ${showNum(x.ans)}`, team: x.team, note: cut(x.q || "") }); }
  const hi = Math.max(...G.map(r)), w = G.find((x) => r(x) === hi)!;
  if (hi >= 0.5) out.push({ p: 40, spoon: true, t: "Wildest guess, Closest To Wins", who: `${nm(w.team)} said ${showNum(w.g)}, it was ${showNum(w.ans)}`, team: w.team, note: cut(w.q || "") });
  return out;
}
/* Closest To Wins' lowest score (the owner, 30 Nov): "Go Back to School" */
export function schoolAward(score: number[], nm: (t: number) => string, unit: (n: number) => string): Cand[] {
  const t = lowOf(score); return t == null ? [] : [{ p: 50, spoon: true, t: "Go Back to School, Closest To Wins", who: `${nm(t)}, ${unit(score[t])}`, team: t }];
}
/* Russian Roulette: drew the bullet and still got it right */
export function bulletAward(laps: { hit: number; ok: boolean[] }[], k: number, nm: (t: number) => string): Cand[] {
  const n = Array(k).fill(0); for (const l of laps) if (l.hit >= 0 && l.ok[l.hit]) n[l.hit]++;
  const t = topOf(n); return t == null ? [] : [{ p: 50, t: "Bulletproof, Russian Roulette", who: `${nm(t)}, got the bullet and still got it right${n[t] > 1 ? ` (${n[t]} times)` : ""}`, team: t }];
}
/* Secret Stakes: an Expert bet won (High roller); the most won from the bets (Best bets) */
export function stakesAwards(lines: { picks: { level?: string }[]; ok: boolean[]; delta: number[] }[], k: number, nm: (t: number) => string): Cand[] {
  const ex = Array(k).fill(0), net = Array(k).fill(0), out: Cand[] = [];
  for (const L of lines) for (let t = 0; t < k; t++) { if (L.picks[t]?.level === "expert" && L.ok[t]) ex[t]++; net[t] += L.delta[t] || 0; }
  let t = topOf(ex); if (t != null) out.push({ p: 60, t: "High roller, Secret Stakes", who: `${nm(t)}, won ${ex[t] > 1 ? s_(ex[t], "Expert bet") : "an Expert bet"}`, team: t });
  t = topOf(net); if (t != null && net[t] > 0) out.push({ p: 230, t: "Best bets, Secret Stakes", who: `${nm(t)}, +${net[t]} from their bets`, team: t });
  return out;
}
/* Fool Me Twice: fooled the most (Best liars), found the truth the most (Lie detector), fell for the most lies (Fooled the most) */
export function foolAwards(sum: { fooled: number[]; truths: number[]; falls: number[] }, nm: (t: number) => string): Cand[] {
  const out: Cand[] = []; let t: number | null;
  if ((t = topOf(sum.fooled, 2)) != null) out.push({ p: 70, t: "Best liars, Fool Me Twice", who: `${nm(t)}, fooled ${s_(sum.fooled[t], "team")}`, team: t });
  if ((t = topOf(sum.truths, 2)) != null) out.push({ p: 190, t: "Lie detector, Fool Me Twice", who: `${nm(t)}, found the truth ${s_(sum.truths[t], "time")}`, team: t });
  if ((t = topOf(sum.falls, 2)) != null) out.push({ p: 20, spoon: true, t: "Fooled the most, Fool Me Twice", who: `${nm(t)}, fell for ${s_(sum.falls[t], "lie")}`, team: t });
  return out;
}
/* one for each game, if there's room: the most legs won (two or more) */
const PER_GAME: Record<string, { p: number; t: string; unit: [string, string?] }> = {
  flag: { p: 130, t: "Flag master, Guess the Flag", unit: ["flag"] },
  map: { p: 140, t: "Map reader, Guess the Map", unit: ["map"] },
  airport: { p: 150, t: "Frequent flyer, Guess the Airport", unit: ["board"] },
  say: { p: 160, t: "Original thinker, Don't Say the Same", unit: ["answer that scored", "answers that scored"] },
  dish: { p: 170, t: "Master chef, Cocktail or Dish", unit: ["dish", "dishes"] },
  see: { p: 180, t: "Eagle eye, What Do You See?", unit: ["picture"] },
};
export function gameAward(key: string, wins: number[], nm: (t: number) => string): Cand[] {
  const d = PER_GAME[key], t = d ? topOf(wins, 2) : null;
  return d && t != null ? [{ p: d.p, t: d.t, who: `${nm(t)}, ${s_(wins[t], d.unit[0], d.unit[1])}`, team: t }] : [];
}
