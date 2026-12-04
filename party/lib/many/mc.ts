/* The MC with 3-8 teams (1 Dec: the voice in place of Imad's bubble, at the moments Imad spoke, as with two teams):
   the night's opening, each round's number, a mini-game won, a new leader, nobody or everybody right at a reveal,
   sudden death, the final. Which lines go with which moment: lib/mcLines.ts; the TV (or, with no TV, the phone running
   the game) says them: components/McVoice.tsx. */
import { getSettings } from "../settings";
import { nextMc, roundLine } from "../mcLines";
import { extraGame, losersOfferM, miniOf, type StateM } from "./logic";

let dice = (Date.now() ^ 0x5bd1e995) >>> 0;
const rnd = () => { dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0; return dice / 4294967296; };
function say(s: StateM, moments: string[]) {
  if (!getSettings().mc || !moments.length) return;
  const used = (s.mcUsed = s.mcUsed || []), out: string[] = [];
  for (const m of moments) { const id = m.startsWith("mc-") ? m : nextMc(m, () => used, rnd); if (id) out.push(id); }
  if (out.length) s.mc = { id: (s.mcN = (s.mcN || 0) + 1), lines: out.slice(0, 3), at: Date.now() };
}
/* the leader as the scores stand now, without a word (scores set by hand, a game skipped: 2 Dec night) */
const leaderOf = (s: StateM) => { const T = s.teams, top = Math.max(...T.map((x) => x.score)); return T.filter((x) => x.score === top).length === 1 && top > 0 ? T.findIndex((x) => x.score === top) : null; };
export function mcLeaderSyncM(s: StateM) { const l = leaderOf(s); if (l != null) s.mcLeader = l; }

/* A MASSACRE with 3 to 8 teams (2 Dec, as with 2 teams, lib/tv/mc.ts massacre): the winner's points this game against the
   next best: every other team got nothing (the winner 2 or more), or the winner got twice the next best and 3 or more
   ahead. Anything closer is a game won ("Game over. Did that hurt?") */
export function massacreMany(pts: number[] | undefined) {
  if (!pts || pts.length < 2) return false;
  const [hi, next] = [...pts].sort((a, b) => b - a);
  return (next === 0 && hi >= 2) || (hi >= 2 * next && hi - next >= 3);
}
/* after every move: the screen's own moment (once each), and a change of leader */
export function mcMany(s: StateM) {
  if (!getSettings().mc || s.intro) return;
  const once = (s.mcOnce = s.mcOnce || {}), m = miniOf(s), moments: string[] = [];
  if (s.screen === "intro" && m && !once["i" + s.mi]) {
    once["i" + s.mi] = true;
    if (!once.hello) { once.hello = true; moments.push("start"); }
    if (m.key === "quiz") {
      const n = s.minis.slice(0, s.mi + 1).filter((x) => x.key === "quiz").length;
      /* (the night's last game: its "The last round!" is the last round's moment's, components/LastRound.tsx) */
      const games = s.minis.filter((x) => !extraGame(x.key)), last = games.length > 1 && games[games.length - 1] === m && (!s.losers || (() => { const O = losersOfferM(s); return O.left.games + O.left.rounds === 0; })());
      const line = roundLine(n, last); if (line) moments.push(line);
    } else if (m.key === "sudden") moments.push("sudden");
    else if (m.key === "comeback") moments.push("comeback");
  }
  /* sudden death's next questions: "Still tied! Another question." (its opening line on the first only: 4 Dec, the owner) */
  if (s.screen === "q" && m && m.key === "sudden" && m.i > 0 && !once["sd" + s.mi + ":" + m.i]) { once["sd" + s.mi + ":" + m.i] = true; moments.push("suddenAgain"); }
  /* a reveal: nobody right, or every team right (not the games scored by points or bets) */
  if (s.screen === "reveal" && m && !["majority", "fool", "stakes", "comeback", "closest", "pin"].includes(m.key) && !once["r" + s.mi + ":" + m.i]) {
    once["r" + s.mi + ":" + m.i] = true;
    const right = (s.ok || []).filter((x) => x === true).length, playing = (m.only || s.teams.map((_, i) => i)).length;
    if (right === 0) { if (rnd() < 0.5) moments.push("nobody"); }
    else if (playing > 1 && right === playing) moments.push("everybody");
  }
  /* a mini-game won (a question round has no "mini-game" to win) */
  if (s.screen === "summary" && m && m.award && m.key !== "quiz" && m.key !== "sudden" && m.key !== "comeback" && !once["s" + s.mi]) {
    once["s" + s.mi] = true;
    const firsts = (m.places || []).filter((p) => p === 1).length;
    moments.push(firsts === 1 ? (massacreMany(m.pts) ? "massacre" : "miniwin") : "minitie");
  }
  const T = s.teams, top = Math.max(...T.map((x) => x.score)), lead = T.filter((x) => x.score === top).length === 1 ? T.findIndex((x) => x.score === top) : null;
  if (s.screen === "final" && !once.final) { once.final = true; moments.push(...(lead == null ? ["finaltie", "goodnight"] : ["final", "losers", "goodnight"])); }
  /* (a new leader, as points are won: never on a game's opening, under its leaderboard, where the twerk says it; nor for
     scores set by hand or a game skipped, mcLeaderSyncM: 2 Dec night) */
  else if (lead != null && top > 0) { if (s.mcLeader != null && s.mcLeader !== lead && s.screen !== "intro") moments.push("lead"); s.mcLeader = lead; }
  say(s, moments);
}
