import { QMB } from "../engine";
import { MINI_TITLES, showNum, type MiniKey, type Pub, type Two } from "../game";
import { other, type G } from "./rules";
import type { TvState } from "./state";
import { MAJ } from "../minis/majority";
import { bulletAward, closestAwards, foolAwards, gameAward, pickAwards, schoolAward, stakesAwards, topOf, type Cand, type Guess } from "../awards";
import { foolFact, foolSum } from "../fool";

/* the night in a few lines: how close it was, lead changes, steals, mini-games won, the most one-sided mini-game */
export function recap(s: TvState): NonNullable<Pub["recap"]> {
  const g = s.g, steals: Two<number> = [0, 0], minis: Two<number> = [0, 0], seatOpts = () => ({ alternateFirst: !!g.alternateFirst });
  g.rounds.forEach((rd: G) => (rd.res || []).forEach((r: G, seat: number) => { if (r?.stolen) steals[other(QMB.seatTeam(g, rd, seat, seatOpts()))]++; }));
  let best: NonNullable<Pub["recap"]>["best"];
  const won = (title: string, award: G, legs?: Two<number>) => {
    if (!award) return;
    const w = award[0] > award[1] ? 0 : award[1] > award[0] ? 1 : null;
    if (w == null) return;
    minis[w]++;
    /* "most one-sided" only for a clear win (2+ legs apart): a 3-2 is a close one */
    if (legs && Math.abs(legs[0] - legs[1]) >= 2 && (!best || Math.abs(legs[0] - legs[1]) > Math.abs(best.legs[0] - best.legs[1]))) best = { title, team: w, legs };
  };
  /* (Fool Me Twice, What Do You See? and Russian Roulette count too: 25 Nov; Majority Rules, Fool Me Twice and the
     Roulette score points or shares, not legs won, so never "one-sided" by legs) */
  ([["closest", g.mini], ["saysame", g.saySame], ["flag", g.flagGame], ["map", g.mapGame], ["pin", g.pinGame], ["airport", g.airportGame], ["majority", g.majorityGame], ["dish", g.dishGame], ["see", g.seeGame], ["fool", g.foolGame], ["roulette", g.rouletteGame]] as [MiniKey, G][])
    .forEach(([k, m]) => won(MINI_TITLES[k], m?.award, m && k !== "majority" && k !== "fool" && k !== "roulette" && Array.isArray(m.wins) ? [m.wins[0], m.wins[1]] : undefined));
  if (g.auction) won(MINI_TITLES.auction, g.auction.award, [g.auction.wins[0], g.auction.wins[1]]);
  if (g.battle) won(MINI_TITLES.battle, g.battle.award);
  let changes = 0, lead = 0;
  s.scoreLog.forEach(([a, b]) => { const now = Math.sign(a - b); if (now && lead && now !== lead) changes++; if (now) lead = now; });
  const segs = segsOf(s);
  return { margin: Math.abs(g.teams[0].score - g.teams[1].score), sudden: !!g.sdRounds, leadChanges: changes, steals, minis, best, chart: chartOf(s.scoreLog), segs, awards: awardsOf(s, steals, best) };
}

/* the night by its parts, each with its scores (at most 8, the last always in) */
function segsOf(s: TvState): { label: string; pts: Two<number>[] }[] {
  const L = s.scoreLog, S = s.segLog || [];
  return S.map((seg, k) => {
    const pts = L.slice(seg.at, k + 1 < S.length ? S[k + 1].at : L.length);
    if (pts.length <= 8) return { label: seg.label, pts };
    const step = (pts.length - 1) / 7;
    return { label: seg.label, pts: Array.from({ length: 8 }, (_, i) => pts[Math.round(i * step)]) };
  });
}

/* the scores through the night, at most 48 points (the first and the last always in) */
function chartOf(L: Two<number>[]): Two<number>[] {
  const pts: Two<number>[] = [[0, 0], ...L];
  if (pts.length <= 48) return pts;
  const out: Two<number>[] = []; const step = (pts.length - 1) / 47;
  for (let i = 0; i < 48; i++) out.push(pts[Math.round(i * step)]);
  return out;
}
/* where in the night: "R2" says "Round 2" */
const where = (label: string) => (/^R\d+$/.test(label) ? "Round " + label.slice(1) : label === "Sudden death" ? "sudden death" : /^Battle/.test(label) ? "the " + label : label);
type Award = NonNullable<NonNullable<Pub["recap"]>["awards"]>[number];
/* the awards: fun to read, each only when it's true; which and in what order: lib/awards.ts (one list for every
   setup, the owner's, 30 Nov): up to 4 good ones and up to 4 cheeky ones, 8 at most */
function awardsOf(s: TvState, steals: Two<number>, best: NonNullable<Pub["recap"]>["best"]): Award[] {
  const g = s.g, nm = (t: number) => g.teams[t].name, w: 0 | 1 | null = g.winner ?? null, L = s.scoreLog, S = s.segLog || [];
  const segAt = (i: number) => { let k = 0; while (k + 1 < S.length && S[k + 1].at <= i) k++; return S[k]?.label ?? ""; };
  const C: Cand[] = [];
  /* back from the dead: the winner, the furthest behind they were (on their own: not by making The Comeback) */
  if (w != null && !(g.comeback?.made === true && (g.comeback.teams || []).includes(w))) {
    let d = 0, at = -1; L.forEach((p, i) => { const x = p[other(w)] - p[w]; if (x > d) { d = x; at = i; } });
    if (d >= 3 && S.length) C.push({ p: 10, t: "Back from the dead", who: `${nm(w)}, ${d} points down in ${where(segAt(at))}`, team: w });
  }
  /* down to the wire: sudden death, a single point, or the lead taken for good in the night's last part */
  if (w != null) {
    const margin = Math.abs(g.teams[0].score - g.teams[1].score);
    let last = -1; L.forEach((p, i) => { if (p[w] <= p[other(w)]) last = i; });
    const took = last + 1 < L.length && S.length > 1 && segAt(last + 1) === S[S.length - 1].label ? segAt(last + 1) : null;
    const how = g.sdRounds ? "Settled in sudden death" : margin === 1 ? "Won by a single point" : took ? `${nm(w)} took the lead for good in ${where(took)}` : null;
    if (how) C.push({ p: 20, t: "Down to the wire", who: how, team: w });
  }
  /* the most one-sided game, once, when it really was (the other side on a third of the legs or fewer): a whitewash when they got none */
  if (best && Math.max(...best.legs) >= 3 && Math.min(...best.legs) * 3 <= Math.max(...best.legs)) { const hi = Math.max(...best.legs), lo = Math.min(...best.legs);
    C.push({ p: 100, t: lo === 0 ? "Whitewash" : "Biggest win", who: `${best.title}, ${nm(best.team)} ${hi}–${lo}`, team: best.team }); }
  if (steals[0] !== steals[1]) { const t = steals[0] > steals[1] ? 0 : 1; C.push({ p: 90, t: "Best thief", who: `${nm(t)}, ${steals[t]} steal${steals[t] === 1 ? "" : "s"}`, team: t }); }
  const b = g.battle;
  if (b?.done && b.winner != null) C.push({ p: 120, t: "Captain Fantastic", who: `${g.teams[b.winner].captain || nm(b.winner)}, ${b.score[b.winner]} of ${b.n} in the Battle of the Captains`, team: b.winner });
  { const t = g.auction?.wins ? topOf([g.auction.wins[0], g.auction.wins[1]], 2) : null; if (t != null) C.push({ p: 110, t: "Auction hero", who: `${nm(t)}, ${g.auction.wins[t]} lots`, team: t }); }
  const pg = g.pinGame;
  /* the closest on average, among teams that pinned at least half the landmarks (23 Nov, the owner: as with 3 to 8) */
  if (pg?.done && pg.subs?.length) {
    const subs = pg.subs as G[], half = Math.ceil(subs.length / 2);
    const avg = ([0, 1] as const).map((t) => { const L = subs.map((x) => x.km?.[t]).filter((k): k is number => k != null); return L.length >= half ? L.reduce((a, b) => a + b, 0) / L.length : Infinity; });
    const lo = Math.min(...avg);
    if (Number.isFinite(lo) && avg[0] !== avg[1]) { const t = avg[0] < avg[1] ? 0 : 1; C.push({ p: 40, t: "Best aim, Drop the Pin", who: `${nm(t)}, ${lo < 1 ? "under 1 km" : Math.round(lo).toLocaleString("en") + " km"} off on average`, team: t }); }
  }
  /* the furthest pin of the night (500 km off or more) */
  { let far = 0, ft: 0 | 1 = 0, fq: G = null;
    for (const sub of (pg?.subs || []) as G[]) ([0, 1] as const).forEach((t) => { const km = sub.km?.[t]; if (km != null && km > far) { far = km; ft = t; fq = sub.q; } });
    if (far >= 500 && fq) C.push({ p: 30, spoon: true, t: "Furthest pin", who: `${nm(ft)}, ${Math.round(far).toLocaleString("en")} km off`, team: ft }); }   // (the team only, not the landmark: 30 Nov, the owner)
  /* Closest To Wins: Bullseye, the wildest guess, and Go Back to School (its lowest score) */
  { const cs = (g.mini?.subs || []) as G[], G2: Guess[] = [];
    for (const sub of cs) { const ans = Number(sub.q?.answer); if (!Number.isFinite(ans)) continue;
      ([sub.gA, sub.gB] as (number | null)[]).forEach((x, t) => { if (x != null && Number.isFinite(Number(x))) G2.push({ team: t, g: Number(x), ans, q: String(sub.q?.question || "") }); }); }
    C.push(...closestAwards(G2, nm));
    if (g.mini?.done && cs.length) { const wins = [0, 1].map((t) => cs.filter((x) => x.winner === t).length); C.push(...schoolAward(wins, nm, (n) => `${n} of ${cs.length}`)); } }
  /* Russian Roulette, Secret Stakes, Fool Me Twice */
  C.push(...bulletAward(((g.rouletteGame?.subs || []) as G[]).map((x) => ({ hit: x.hit ?? -1, ok: x.ok || [] })), 2, nm));
  C.push(...stakesAwards((g.stakesGame?.log || []) as G[], 2, nm));
  if (g.foolGame?.subs?.length) C.push(...foolAwards(foolSum((g.foolGame.subs as G[]).filter((x) => x.opts && x.picks).map((x) => foolFact(x.opts, x.picks, x.hits || [], x.pts || [0, 0])), 2), nm));
  /* one for each game played */
  ([["flag", g.flagGame], ["map", g.mapGame], ["airport", g.airportGame], ["say", g.saySame], ["dish", g.dishGame], ["see", g.seeGame]] as [string, G][])
    .forEach(([k, m]) => { if (m?.done && Array.isArray(m.wins)) C.push(...gameAward(k, [m.wins[0], m.wins[1]], nm)); });
  /* Majority Rules: the sharpest player, and the least right said plainly (every setup: lib/minis/majority.ts, 25 Nov) */
  { const M = MAJ.awards((g.majorityGame?.who || {}) as Record<string, { r: number; of: number; team: 0 | 1 }>);
    if (M) C.push({ p: 80, ...M.sharp, team: M.sharp.team as 0 | 1 | null }, { p: 10, ...M.spoon, team: M.spoon.team as 0 | 1 | null }); }
  return pickAwards(C).map((a) => ({ ...a, team: a.team as 0 | 1 | null }));
}
