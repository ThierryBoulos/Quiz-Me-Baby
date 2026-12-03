/* Majority Rules' result, election night (3 Dec, the owner's pick: option A, "Election night"; the owner's rule the same
   day: 8 seconds at most, from the moment it starts to the points landing in the header). Its facts and its timing, the
   same on the TV and on every phone, every setup: components/ElectionNight.tsx draws it.
   - 0.7 s: the count: a bundle of ballots lands on every team's counting table at once, a bundle a tenth of its answers
     that were right (a half one for the last odd 5%), 0.2 s a bundle, its share counting up on its card ("63%");
   - once the tallest stack is in (3.1 s at most): the declaration: the winner in the spotlight, the nets open and the
     balloons pour down; each team's place and what it adds ("1st", "+10"); the game's line along the bottom;
   - 1.45 s on: each team's points fly up into its total in the game's own header, the winner's first (4.6 s at most),
     and its box lights up as they land; all in by 6.1 s with 8 teams.
   2 teams still tied with no questions left (the host decides): the count, and the line says so; the declaration and
   the points come once the host has called it (the scene plays again then). */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";
import { MANY_COLORS } from "./many/logic";

export type ElectionData = {
  title: string;
  teams: { name: string; color: string; total: number }[];   // total: the night's, with this game's points in
  shares: number[];      // each team's share right, 0 to 1
  places: number[];      // its place (tied teams share it)
  award: number[];       // what the place adds to the night
  line: string | null;   // the game's own line under it ("Most right: Lea & Rita, 8 of 10. ...")
  two: boolean;
  pending?: boolean;     // 2 teams still tied: the host decides (no declaration yet)
};

/* the facts, from the 3 to 8 team game, and from 2 teams' own */
export function electionOfMany(pub: PubMany): ElectionData | null {
  const S = pub.summary, g = pub.game;
  if (!S || !g || g.key !== "majority" || pub.screen !== "summary") return null;
  return { title: g.title, teams: pub.teams.map((t) => ({ name: t.name, color: t.color, total: t.score })), shares: pub.teams.map((_, t) => S.shares?.[t] ?? (S.wins[t] ?? 0) / 100),
    places: [...S.places], award: [...S.award], line: S.line || null, two: pub.teams.length === 2 };
}
export function electionOfTwo(pub: Pub): ElectionData | null {
  const S = pub.summary, m = pub.mini;
  if (!S || !m || m.key !== "majority" || pub.screen !== "majoritySummary") return null;
  const w = S.winner, award = (S.needsHost ? [0, 0] : S.award ?? [w === 0 ? m.pts : 0, w === 1 ? m.pts : 0]) as number[];
  return { title: m.title || "Majority Rules", teams: pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], total: t.score })), shares: [S.wins[0] / 100, S.wins[1] / 100],
    places: w == null ? [1, 1] : w === 0 ? [1, 2] : [2, 1], award,
    /* (the line as the game says it today: who got the most right; still tied, what the TV says: components/TvGame.tsx) */
    line: S.needsHost ? "Still tied: the host decides" : S.who || null, two: true, pending: !!S.needsHost };
}

/* a team's bundles of ballots: a tenth of its answers right each, a half for the last odd 5% */
export const elBundles = (share: number) => Math.max(0, Math.min(10, Math.round(share * 20) / 2));
/* the clock, in seconds from the start */
export function elPlan(d: Pick<ElectionData, "shares" | "award" | "places" | "pending">) {
  const k = d.shares.length, C0 = 0.7, STEP = 0.2;
  const most = Math.max(1, ...d.shares.map((s) => Math.ceil(elBundles(s))));
  const counted = C0 + most * STEP;              // the tallest stack is in
  const R = Math.max(counted, C0 + 1) + 0.4;     // the declaration (3.1 s at most)
  const tags = R + 0.15, line = R + 0.6;
  const fly = R + 1.45, gap = k > 4 ? 0.08 : 0.12, ride = 0.9;
  /* the order the points fly in: every team that scores, the best place first (tied teams in team order) */
  const order = d.pending ? [] : d.award.map((_, t) => t).filter((t) => d.award[t] > 0).sort((a, b) => d.places[a] - d.places[b] || d.award[b] - d.award[a] || a - b);
  const flyAt = (n: number) => fly + n * gap, land = (n: number) => flyAt(n) + ride;
  const landed = order.length ? land(order.length - 1) : line + 0.6;
  return { k, C0, STEP, counted, R, tags, line, fly, gap, ride, order, flyAt, land, landed, end: landed + 0.35 };
}
export type ElPlan = ReturnType<typeof elPlan>;
/* how long it plays (with the beat after the last points land) */
export const elSecs = (d: ElectionData) => elPlan(d).end;
