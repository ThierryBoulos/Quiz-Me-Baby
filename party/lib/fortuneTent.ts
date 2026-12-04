/* Don't Say the Same as Me's result, the fortune teller's tent (4 Dec, the owner's pick: option 6, the mind reader
   redrawn, with the owner's last notes: the mascots keep a straight face until the end; no word in the crystal ball,
   only the teams' answers; every piece drawn real; a hum, a yoga "mmm", at the start). Its facts and its timing, the
   same on the TV and on every phone, every setup: components/FortuneTent.tsx draws it.
   - 0 s: the hum and the singing bowl; the tent comes up, the ball lights, each team's mascot sits behind its cards,
     dealt face down from the table;
   - from 1.35 s: one question at a time, the ball glows and every team's card for it turns over: an answer that scored
     turns gold (the count on its coin goes up), one that didn't goes grey and is crossed out;
   - then the ball flares, a beam of light falls on the winner, the mascots' faces change (only now), each team's place
     shows under its coin;
   - then each team's points fly up into its total in the game's own header, the winner's first. 8 s at most. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type FortuneData = {
  teams: { name: string; color: string; total: number }[];
  words: { w: string; ok: boolean }[][];   // each team's answers, in the order of the questions, scored or not
  places: number[];
  award: number[];
  two: boolean;
};

export function fortuneOfMany(pub: PubMany): FortuneData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "say" || pub.screen !== "summary") return null;
  return { teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), words: (S.words ?? pub.teams.map(() => [])).map((L) => L.map((x) => ({ w: x.w, ok: !!x.ok }))),
    places: [...S.places], award: [...S.award], two: pub.teams.length === 2 };
}
export function fortuneOfTwo(pub: Pub): FortuneData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "saysame" || pub.screen !== "saySummary" || S.needsHost) return null;
  const w = S.winner, award = (S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), words: (S.words ?? [[], []]).map((L) => L.map((x) => ({ w: x.w, ok: !!x.ok }))),
    places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award, two: true };
}

/* the clock, in seconds from the start */
export function ftPlan(d: { words: { ok: boolean }[][]; places: number[]; award: number[] }) {
  const k = d.places.length, n = Math.max(1, ...d.words.map((L) => L.length));
  const r0 = 1.35, rd = Math.min(0.62, 3.7 / n);
  const turnAt = (q: number, j = 0) => r0 + q * rd + 0.2 + j;          // question q's cards turn over
  const fin = r0 + n * rd + 0.15;
  const rank = d.places.map((_, t) => t).sort((a, b) => d.places[a] - d.places[b] || a - b);
  const fly = fin + 0.8, fgap = k > 4 ? 0.06 : 0.1, ride = 0.8;
  const order = rank.filter((t) => d.award[t] > 0);
  const flyAt = (i: number) => fly + i * fgap, landN = (i: number) => flyAt(i) + ride;
  const landOf = (t: number) => { const i = order.indexOf(t); return i < 0 ? 0 : landN(i); };
  const first = order.length ? landN(0) : fly, landed = order.length ? landN(order.length - 1) : fly;
  return { k, n, r0, rd, turnAt, fin, rank, fly, ride, order, flyAt, landOf, first, landed, end: Math.max(landed + 0.4, fin + 1.2) };
}
export const ftSecs = (d: { words: { ok: boolean }[][]; places: number[]; award: number[] }) => ftPlan(d).end;
