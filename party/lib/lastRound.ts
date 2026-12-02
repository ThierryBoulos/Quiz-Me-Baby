/* THE LAST ROUND (2 Dec, the owner's pick: option A, the fuse; components/LastRound.tsx): which intro is the night's
   last game, in each engine. The last game is whichever plays last: a round of questions or a mini-game, the losers
   pick's last pick too (once every pick is made). Never the comeback (it comes at the night's middle) or sudden death
   (it comes after the last game); and a night of one game has no last round. */
import type { Pub } from "./game";
import type { PubMany } from "./many/view";

/* 2 teams: an intro, and the night's progress (the pips) says it's the last of them */
export function lastGame2(pub: Pub | null | undefined): boolean {
  if (!pub || pub.intro || pub.paused || !/Intro$/.test(pub.screen) || pub.screen === "comebackIntro") return false;
  const P = pub.pips || [];
  return P.length > 1 && P[P.length - 1].state === "now";
}
/* 3 to 8 teams: a game's intro, the last of the night's games (the losers pick: no picks left) */
export function lastGameM(pub: PubMany | null | undefined): boolean {
  const g = pub?.game;
  if (!pub || !g || pub.intro || pub.paused || pub.screen !== "intro" || g.key === "sudden" || g.key === "comeback") return false;
  if (pub.losers && pub.losers.left.games + pub.losers.left.rounds > 0) return false;
  return g.count > 1 && g.index === g.count - 1;
}
/* which last game this is, for "once a night on each screen": the room, the game, the scores as it opens */
export const lastId = (code: string | null | undefined, game: string, scores: number[]) => `${code || ""}:${game}:${scores.join("-")}`;
