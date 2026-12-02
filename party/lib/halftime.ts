/* HALF-TIME (2 Dec, the owner's pick AB): once a night, at its halfway point, straight after that game's leaderboard,
   about ten seconds of a holiday advert (components/Halftime.tsx). When it comes, the same in every setup:
   - The night's halfway point is where The Comeback looks (engine/core.js comebackOpen, two teams; lib/many/logic.ts,
     3 to 8): once half the night's games are played, rounded up (5 games: after the 3rd; 6: after the 3rd). Two teams
     count every round and every mini-game, the Battle and Secret Stakes too (the tracker's pips); 3 to 8 teams every
     game but sudden death and the comeback; a losers-pick night, the games and rounds it was set to.
   - It plays as the next game's intro comes up (the comeback's, when there is one), after the leaderboard there.
   - Not on a night of fewer than 4 games: no halfway worth a breather.
   Only what's on the screen decides it (the pub), so the TV and, with no TV, every phone get it at the same moment. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";

export const HT_MS = 9500;
export const HT_MIN_GAMES = 4;
/* the games played, of the night's; at the halfway point when it's half of them, rounded up */
export const atHalf = (done: number, total: number) => total >= HT_MIN_GAMES && done === Math.ceil(total / 2);
export type HtWhen = { at: string; intro: boolean; half: boolean; final: boolean; hold: boolean; teams: { name: string; score: number; color: string }[] };

/* two teams: the pips (every round and mini-game, in order) */
export function halftime2(pub: Pub | null | undefined, colors: readonly string[]): HtWhen | null {
  if (!pub) return null;
  const pips = pub.pips || [], done = pips.filter((p) => p.state === "done").length;
  return { at: `${pub.screen}:${pub.r}:${done}`, intro: /Intro$/.test(pub.screen), half: atHalf(done, pips.length), final: pub.screen === "final", hold: !!pub.intro,
    teams: pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: colors[i] })) };
}
/* 3 to 8 teams: the games before this one, of the night's (a losers-pick night: the picks it was set to) */
export function halftimeMany(pub: PubMany | null | undefined): HtWhen | null {
  if (!pub) return null;
  const g = pub.game, done = g?.index ?? -1, total = pub.losers?.of ?? g?.count ?? 0;
  return { at: `${pub.screen}:${done}:${g?.key ?? ""}`, intro: pub.screen === "intro" && !!g, half: atHalf(done, total), final: pub.screen === "final", hold: !!pub.intro,
    teams: pub.teams.map((t) => ({ name: t.name, score: t.score, color: t.color })) };
}
