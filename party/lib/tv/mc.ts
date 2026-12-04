/* The MC, two teams (1 Dec: the voice in place of Imad's bubble, at the moments Imad spoke): one line per moment, never
   the same twice in a night (until a moment's lines run out); lines from the same instant ("Correct!" then a lead
   change) are said one after the other. Which lines go with which moment: lib/mcLines.ts. The TV (or, with no TV, the
   phone running the game) says them: components/McVoice.tsx. */
import { getSettings } from "../settings";
import { nextMc, roundLine } from "../mcLines";
import { miniOf, miniState, other, type G } from "./rules";
import { closestW, fireOf, okWin, pinW, sayWin } from "./reads";
import { QMB } from "../engine";
import type { TvState } from "./state";

/* the MC's own dice, so his lines never touch Math.random (the simulator seeds that one for the bots) */
let dice = (Date.now() ^ 0x9e3779b9) >>> 0;
const rnd = () => { dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0; return dice / 4294967296; };
const seen = (g: G) => () => (g.mcUsed = g.mcUsed || []);
/* a moment's line (or a line already picked: "mc-..."), queued to be said */
export function mcSay(s: TvState, moments: string[] | string) {
  const g = s.g;
  if (!g || !getSettings().mc) return;
  const ms = ([] as string[]).concat(moments);
  /* (a wrong answer that opens a steal: only "Steal time!", the wrong answer's line left out; the steal's outcome comes
     later, on its own: the owner, 2 Dec night, "at most one line, or two well apart") */
  const steal = ms.includes("steal");
  for (const m of ms) {
    if (steal && m === "wrong") continue;
    /* a wrong answer: now and then a roast in its place (one line, not two: 2 Dec night) */
    const id = m.startsWith("mc-") ? m : m === "wrong" && rnd() < 0.25 ? nextMc("roast", seen(g), rnd) ?? nextMc(m, seen(g), rnd) : nextMc(m, seen(g), rnd);
    if (id) s.mcQ.push(id);
  }
}
/* the leader as the scores stand now, without a word (the host or the captains set the scores, a game skipped: not a
   lead change anyone won, 2 Dec night) */
export function mcLeaderSync(s: TvState) {
  const g = s.g; if (!g) return;
  const d = g.teams[0].score - g.teams[1].score;
  if (d) g.hostLeader = d > 0 ? 0 : 1;
}
/* once per game, keyed: a screen shown again stays quiet */
export function mcOnce(s: TvState, key: string, moments: string[] | string) {
  const g = s.g; g.hostOnce = g.hostOnce || {};
  if (g.hostOnce[key]) return false;
  g.hostOnce[key] = true; mcSay(s, moments); return true;
}
/* this round of questions the night's last game: nothing after it (no mini-game, the Battle or Secret Stakes; the
   losers pick: every pick made). Its "The last round!" is the last round's moment's (components/LastRound.tsx) */
const lastRound2 = (g: G) => {
  if (g.losers) { const O = QMB.losersOffer(g); return O.left.games + O.left.rounds === 0 && g.losers.log.length > 1; }
  return g.r === g.rounds.length - 1 && !(g.plan || []).some((pl: G) => pl.after === g.r) && !g.hasBattle && !g.hasStakes && g.rounds.length + (g.plan || []).length > 1;
};
/* A MASSACRE (2 Dec, the owner's sound map: "which MC line goes when there's a massacre versus not"): a won game always
   pays 2 and 0, so the points can't tell; the game's own score does (its legs, or its points in the games scored by
   points: Fool Me Twice, Russian Roulette; the Battle's answers). A massacre: the losing team got nothing at all
   (2-0, 3-0, 5-0...), or lost by 3 or more (4-1, 5-2). Anything closer (3-2, 3-1, 2-1) is a game won:
   "Game over. Did that hurt? It looked like it hurt." */
export function massacre(score: number[] | null | undefined) {
  if (!score || score.length !== 2) return false;
  const hi = Math.max(score[0], score[1]), lo = Math.min(score[0], score[1]);
  return (lo === 0 && hi >= 2) || hi - lo >= 3;
}
const scoreOf = (m: G) => (m?.pts as number[] | undefined) ?? (m?.score as number[] | undefined) ?? (m?.wins as number[] | undefined);
/* a mini-game's reveal, 2 teams: nobody right, or both (the games with a call per leg; not Majority Rules, Fool Me Twice,
   the Cocktail or Dish's buzzer, the Comeback, Secret Stakes) */
function revealW(s: TvState) {
  const sc = s.screen;
  if (!/Reveal$/.test(sc) || /^(majority|fool|dish|comeback|stakes|roulette)Reveal$/.test(sc)) return null;
  return sc === "closestReveal" ? closestW(s) : sc === "sayReveal" ? sayWin(s) : sc === "pinReveal" ? pinW(s) : okWin(s);
}
/* after every move: the screen's own moment, a change of leader, then it's said */
export function mcNarrate(s: TvState) {
  const g = s.g;
  if (!g || g.nightIntro) return;
  const sc = s.screen, rd = g.rounds[g.r];
  const opener = () => (g.hostHello ? [] : ((g.hostHello = true), ["start"]));
  if (sc === "roundIntro" && rd && !g.hostOnce?.["r" + g.r]) { const line = roundLine(g.r + 1, lastRound2(g)); mcOnce(s, "r" + g.r, [...opener(), ...(line ? [line] : [])]); }
  if (/Intro$/.test(sc) && sc !== "roundIntro" && !g.hostOnce?.["mi:" + sc]) mcOnce(s, "mi:" + sc, [...opener(), ...(sc === "comebackIntro" ? ["comeback"] : [])]);
  if (/Summary$|^auctionResult$/.test(sc)) {
    const m = sc === "auctionResult" ? g.auction : sc === "battleSummary" ? g.battle : miniState(g, miniOf(sc));
    if (m?.award) { const [a, b] = m.award, w = a > b ? 0 : b > a ? 1 : null;
      mcOnce(s, "mw:" + sc, w == null ? "minitie" : massacre(scoreOf(m)) ? "massacre" : "miniwin"); }
  }
  /* (a leg's reveal: nobody, or both, now and then, as the reveal comes up: it used to wait for Next and land on the next
     question, 2 Dec) */
  { const w = revealW(s), mi = miniOf(sc), k = "rv:" + sc + ":" + (mi ? miniState(g, mi)?.i ?? "" : "");
    if (w === "none" || w === "tie") { if (!g.hostOnce?.[k]) { g.hostOnce = g.hostOnce || {}; g.hostOnce[k] = true; if (rnd() < 0.4) mcSay(s, w === "none" ? "nobody" : "everybody"); } } }
  if (sc === "roundScore") { const d = Math.abs(g.teams[0].score - g.teams[1].score); if (d >= 5) mcOnce(s, "rs" + g.r, "big"); else if (d === 1) mcOnce(s, "rs" + g.r, "close"); else if (d === 0) mcOnce(s, "rs" + g.r, "level"); }
  /* (the opening line on the first question only; after it, "Still tied! Another question.": 4 Dec, the owner) */
  if (sc === "sudden") mcOnce(s, "sd" + (g.sdRounds || 1), (g.sdRounds || 1) > 1 ? "suddenAgain" : "sudden");
  if (sc === "final") mcOnce(s, "final", g.winner == null ? ["finaltie", "goodnight"] : ["final", "losers", "goodnight"]);
  const d = g.teams[0].score - g.teams[1].score, lead = d > 0 ? 0 : d < 0 ? 1 : null;
  /* (a new leader, as points are won: never on a game's opening, its leaderboard or the final, where a change of leader
     would be old news or a score set by hand; the leaderboard's twerk says it there: 2 Dec night) */
  const quiet = !!g.mcQuiet; delete g.mcQuiet;
  if (lead != null) { if (g.hostLeader != null && g.hostLeader !== lead && !quiet && !/Intro$/.test(sc) && sc !== "final" && sc !== "") mcSay(s, "lead"); g.hostLeader = lead; }
  /* on fire: three in a row (its lines, with the team's name, come later) */
  if (/Intro$/.test(sc)) s.streak = [0, 0];
  s.fireWas = fireOf(s);
  mcFlush(s);
}
export function mcFlush(s: TvState) {
  if (s.mcQ.length) { s.mc = { id: ++s.mcN, lines: s.mcQ.slice(0, 3), at: Date.now() }; s.mcQ = []; }
}
/* the legs taken in a row, from the engine's own words; a new mini-game starts cold (29 Oct) */
export function fireLeg(s: TvState, text: string) {
  const g = s.g; if (!g) return;
  const m = /^(.+?) takes? (?:leg|map|flag|landmark|board|number|picture) \d+\.$/.exec(text);
  if (m) { const t = g.teams.findIndex((x: G) => x.name === m[1]); if (t === 0 || t === 1) { s.streak[t]++; s.streak[other(t)] = 0; } }
  else if (/^Nobody got it/.test(text)) s.streak = [0, 0];
}
/* a leg's outcome, as the engine says it in a toast. Not every time: he'd never shut up. (29 Oct) */
/* (2 Dec: "Both got it" and "Nobody got it" are said at the reveal now, mcNarrate, not with this toast at Next, where
   they landed on the next question) */
export function mcOnToast(s: TvState, text: string) {
  const g = s.g; if (!g || !text) return;
  mcFlush(s);
}
