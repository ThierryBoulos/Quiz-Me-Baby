/* MANY TEAMS (3 to 8), phase 1: the night's rules, pure. No React, no network: the TV's hook
   (lib/many/useTvMany.ts) feeds it taps and the clock, the simulator (sim/many.mjs) feeds it bots.
   Nothing here is shared with the two-team game but the matcher and the distance (engine/core.js).
   Always with a host. Every game simultaneous, judged by the app (the host can flip a typed answer's call):
   Majority Rules, Guess the Flag, Closest To Wins, Drop the Pin; and (phase 2, 30 Oct) question rounds, Guess
   the Airport, Guess the Map, Don't Say the Same as Me (an answer scores only if no other team said it too) and
   Guess the Cocktail or Dish (one guess a team, the ingredients one by one; every team can get it, the faster the more).
   Points by place (the owner's pick, 30 Oct: one winner taking 2 left 2nd and 8th level). Every question ranks
   the teams and pays this game's tally by place: with 8 teams the nearest (Closest, Pin) or the first right
   (Flags: the fastest typist) takes 8, the next 7, down to 1; wrong or no answer, nothing. Majority Rules ranks
   by the share of answers right. At the end of a game its places pay the night: 10, 8, 6, 5, 4, 3, 3, 3
   (3 teams: 10, 8, 6; 9 Nov: nobody pays 1 or 2, so with 8 teams one bad game costs 7, not 9). tied teams share the better place. */
import { QMB, acceptFor, sayOnList, mapRight } from "../engine";
import { matchQ } from "../tv/reads";
import { BUZZ_UP_TO, buzzGame, outOf, seeAnswerErr, seeBuzzErr, seeBuzzMs } from "../see";
import { poss } from "../game";
import { SPIN_MS, rrGot, rrQ, type RrLap } from "../roulette";
import { SK_BET_BAD, SK_BET_IN, type SkPick } from "../stakes";
import { CB_NOT_YOURS, CB_OUT } from "../comeback";
import { FOOL_MAX, foolFact, foolSum, type FoolFactSum, type FoolOpt } from "../fool";
import { MAJ, mrEntry, type MrEntry } from "../minis/majority";
import { bulletAward, closestAwards, foolAwards, gameAward, pickAwards, schoolAward, stakesAwards, topOf, type Cand, type Guess } from "../awards";
import { FOOL } from "../minis/fool";
import type { Reaction } from "../react";

export const MANY_MINIS = ["quiz", "majority", "flag", "airport", "map", "closest", "pin", "say", "dish", "see", "fool", "roulette", "stakes"] as const;
/* sudden death isn't picked: it comes when the night ends with teams tied at the top. Nor is the comeback: it comes
   once, at the night's middle, when a team is too far behind to catch up (17 Nov, the owner: lib/comeback.ts) */
export type ManyKey = (typeof MANY_MINIS)[number] | "sudden" | "comeback";
/* (the games that aren't part of the night's count: "Game 3 of 9", the pips, the plan) */
export const extraGame = (k: ManyKey | undefined) => k === "sudden" || k === "comeback";
export const MANY_TITLES: Record<ManyKey, string> = { sudden: "Sudden death", comeback: "The Comeback", quiz: "Standard rounds", majority: "Majority Rules", flag: "Guess the Flag", airport: "Guess the Airport", map: "Guess the Map",
  closest: "Closest To Wins", pin: "Drop the Pin", say: "Don't Say the Same as Me", dish: "Guess the Cocktail or Dish", see: "What Do You See?", fool: "Fool Me Twice", roulette: "Russian Roulette", stakes: "Secret Stakes" };
export const MANY_LEGS: Record<ManyKey, number> = { sudden: 6, comeback: 3, quiz: 4, majority: 10, flag: 10, airport: 5, map: 3, closest: 5, pin: 7, say: 6, dish: 5, see: 12, fool: 6, roulette: 3, stakes: 3 };
/* the games where each captain types one answer (the app calls it, the host can flip the call) */
export const TYPED: readonly ManyKey[] = ["quiz", "flag", "airport", "map", "say", "dish", "see", "sudden", "comeback", "roulette", "stakes"];
export const typedKey = (k: ManyKey | undefined) => !!k && TYPED.includes(k);
/* this question a buzzer? What Do You See?, the Cocktail or Dish and the Airport, with up to 4 teams (29 Nov, the owner:
   lib/see.ts); 5 to 8, typed */
/* (sudden death too, by how many teams are tied in it: up to 4 a buzzer, 5 to 8 typed, as those games: 2 Dec, the owner) */
export const buzzOn = (s: StateM) => { const m = miniOf(s); return m?.key === "sudden" ? (m.only?.length ?? s.teams.length) <= BUZZ_UP_TO : buzzGame(m?.key, s.teams.length); };
/* a game's name on screen. The question rounds by their numbers: a round is one theme, and they play two at a time
   ("Rounds 3 and 4": 11 Nov, the owner). A round is never left to play alone: with an odd number of rounds the
   last one joins the pair before it, a game of three ("Rounds 5, 6 and 7", six questions, paid once: 17 Nov, the
   owner: one round alone paid as much as a whole game). A night of one round is that round */
export const quizGames = (rounds: number) => (rounds <= 0 ? 0 : Math.max(1, Math.floor(rounds / 2)));
/* ...and how many questions each of those games plays: two a round */
export const quizSizes = (rounds: number) => Array.from({ length: quizGames(rounds) }, (_, j) => (rounds === 1 ? 2 : MANY_LEGS.quiz + (rounds % 2 && j === quizGames(rounds) - 1 ? 2 : 0)));
const roundsIn = (m: { qs?: unknown[] }) => Math.max(1, Math.ceil((m.qs?.length ?? MANY_LEGS.quiz) / 2));
export const titleOf = (minis: { key: ManyKey; qs?: unknown[] }[], i: number) => {
  const key = minis[i]?.key; if (!key) return "";
  if (key !== "quiz") return MANY_TITLES[key];
  const first = minis.slice(0, i).filter((m) => m.key === "quiz").reduce((a, m) => a + roundsIn(m), 0) + 1, nums = Array.from({ length: roundsIn(minis[i]) }, (_, j) => first + j);
  return nums.length > 1 ? `Rounds ${nums.slice(0, -1).join(", ")} and ${nums[nums.length - 1]}` : `Round ${first}`;
};
/* the rounds a question-round game plays (for the night's plan) */
export const roundNumbers = (minis: { key: ManyKey; qs?: unknown[] }[], i: number) => {
  const first = minis.slice(0, i).filter((m) => m.key === "quiz").reduce((a, m) => a + roundsIn(m), 0) + 1;
  return Array.from({ length: roundsIn(minis[i]) }, (_, j) => first + j);
};
export const MANY_MIN = 3, MANY_MAX = 8, MANY_PLAYERS = 60;
/* standard rounds (11 Nov, the owner): 1 to 14, one theme each, as with two teams; one theme per round */
export const MANY_ROUNDS = 14, MANY_THEMES = 14;
/* what a game's places pay the night (1st, 2nd, ...); fewer teams take the top of the same table */
export const PLACE_PTS = [10, 8, 6, 5, 4, 3, 3, 3];
/* team colours: Team A's cyan and Team B's pink exactly (--color-a, --color-b), then six more that sit apart
   from each other and from the show's gold, the green of RIGHT and the red of WRONG; a letter in every dot too
   (colour-blind). A canvas can't read CSS variables, so they're hex. */
export const MANY_COLORS = ["#31c9f7", "#ff4d82", "#7ce35b", "#ff9a3c", "#a97cff", "#5b8cff", "#2dd4bf", "#e879f9"];
export const LETTERS = "ABCDEFGH";
export const defaultName = (t: number) => "Team " + LETTERS[t];

/* eslint-disable @typescript-eslint/no-explicit-any */
type Q = any;
export type LatLon = { lat: number; lon: number };
export type TeamM = { name: string; captain: string; score: number };
/* wins: legs taken (flag: legs right); pts: this game's place points so far; places: its final places */
export type MiniM = { key: ManyKey; qs: Q[]; i: number; wins: number[]; right: number[]; of: number[]; pts: number[]; award?: number[]; places?: number[];
  only?: number[];                                // sudden death: the teams tied at the top, the only ones who answer
  skipped?: boolean;                              // Skip game (1 Dec): stopped by the host, its points taken back
  fast?: number[];                                // What Do You See?: each team's right buzzes, their times added up (ms): tied teams, the faster first
  got?: string[][];                               // What Do You See?: the pictures each team took (their photo files), for its pile at the result
  foolLog?: FoolFactSum[];                        // Fool Me Twice: each fact's part in the result (the pens, the awards)
  /* the comeback: what each team in it (only) can reach, every team's score as it began, who has missed one (out),
     and at its end who made it and the scores after */
  cb?: { target: (number | null)[]; room?: number; before: number[]; out: boolean[]; made?: boolean[]; after?: number[] };
  words?: { w: string; ok: boolean }[][];         // Don't Say the Same: each team's word every time, and whether it scored, for its pile of word cards at the result
  mrLog?: MrEntry[];                              // Majority Rules: who said what, question by question (the host's table)
  fired?: number; had?: string[][];               // Russian Roulette: bullets that hit a team so far; each team's themes so far
  /* Secret Stakes: one bet (fixed at its start), what each team has won or lost, and every round's bets */
  unit?: number; net?: number[]; log?: { i: number; themes: string[]; picks: SkPick[]; ok: boolean[]; bet: number[]; delta: number[]; before: number[] }[] };
/* the night's numbers for the awards: legs placed 1st and 2nd, the fastest right flags, Drop the Pin's km
   (and how many pins), the run of 1st places now (on fire at 3; a new game starts cold) and the best run */
export type Stats = { firsts: number[]; seconds: number[]; fastest: number[]; km: number[]; kmN: number[]; run: number[]; best: number[]; far?: { km: number; team: number; note?: string };
  guesses?: Guess[] };   // (Closest To Wins: every guess, for Bullseye and the wildest guess: lib/awards.ts, 30 Nov)
export type Screen = "intro" | "pick" | "q" | "reveal" | "summary" | "final" | "losersPick" | "losersPicked";   // (the losers pick: 30 Nov)   // pick: Secret Stakes' bets; Fool Me Twice's picks (after "q", the lies)
/* THE LOSERS PICK (30 Nov, the owner): how many games and trivia picks (a trivia pick plays two rounds of its theme,
   as one game); what can still be picked; who picks, how many each team has had, and every pick so far. cfg: the deal's
   settings, so a pick is dealt the same way as the night was (lib/many/useTvMany.ts) */
export type LosersM = { games: number; rounds: number; offer: ManyKey[]; themes: string[]; team: number; picks: number[];
  log: { key?: ManyKey; theme?: string; level: string | null; team: number; auto?: boolean }[]; picked?: boolean; cfg?: Record<string, unknown> };
export type StateM = {
  losers?: LosersM;
  /* the room's reactions on a game's result (lib/react.ts): not kept, they're over in seconds */
  rx?: { key: string; n: Record<string, number>; list: Reaction[]; seq: number };
  v: 2; teams: TeamM[]; minis: MiniM[]; mi: number; screen: Screen; step: number;
  deadline: number | null; left: number; total: number;
  spinAt?: number | null;                       // Russian Roulette: when this lap's barrel started spinning (the question is up SPIN_MS later)
  picks?: (SkPick | null)[];                    // Secret Stakes: each team's bet this round (a theme of the three, a level)
  /* Fool Me Twice: the answers to pick from (the lies in typed), each team's pick and the team it says will fall for its lie */
  fool?: { opts: FoolOpt[]; lost: number[]; picks: (number | null)[]; pred: (number | null)[] } | null;
  typed: (string | null)[]; nums: (number | null)[]; pins: (LatLon | null)[];
  why: (string | null)[];                       // Don't Say the Same: why an answer doesn't score ("said", "off", "same")
  shown: number;                                // the Cocktail or Dish: the ingredients up so far
  at: (number | null)[]; seq: number;           // the order this leg's answers came in (Flags: the fastest right first)
  ms?: (number | null)[];                       // What Do You See?: how far into the picture's clock each team buzzed (ms)
  /* What Do You See? (12 Nov, the owner: a buzzer): the team that buzzed, while it answers (the clock stopped, in
     left); when it buzzed (10 seconds to say it out loud and type it); and the teams out of this picture (a wrong
     answer, or none in time) */
  buzz?: number | null; buzzAt?: number; out?: boolean[];
  buzzBy?: string | null;                       // ...and who on that team hit BUZZ (any player can; the captain types the answer)
  /* the buzzer (2 Dec, the owner): the host's call on what the team that buzzed said out loud, nothing typed (true: agreed,
     the right answer went in as theirs; false: disagreed, "Wrong answer" where the typed one would be) */
  heard?: (boolean | null)[];
  ok: (boolean | null)[];                       // this leg's call per team (the app's, then the host's)
  roster: { name: string; team: number; off?: boolean }[];     // Majority Rules: who plays (fixed at its start; off: not counted on the question up)
  mrOff?: string[]; mrAway?: string[];          // ...after Start: taken off by the host, and gone from the room (both count from the next question)
  votes: Record<string, string>;
  who: Record<string, { r: number; of: number; team: number; run?: number }>;
  toast: { id: number; text: string } | null; toastN: number;
  exit?: boolean; log: number[][];            // the scores after each game, for the final chart
  spare: Q[];                                   // questions held back for sudden death
  cbQs?: Q[];                                   // the comeback's three easy questions (none: it's switched off); its spares are extra.comeback
  cbDone?: boolean;                             // the night's middle has passed: the comeback was played, or it wasn't a massacre
  stats: Stats;
  intro?: boolean;                              // the night's intro is up (before the first game), until the host's Let's go
  away?: number;                                // when the game phone's screen went to sleep (0 or none: it's on); the clock waits meanwhile
  paused?: boolean;                             // the host paused the clock (the question hides on the phones)
  showing?: boolean;                            // one of the night's moments is playing on the TV: Next waits (lib/showHold.ts; never saved)
  awayPaused?: boolean;                         // ...or the game's screen did, going out of sight: it resumes when it's back (as with 2 teams: 27 Nov, the owner)
  extra?: Partial<Record<ManyKey, Q[]>>;         // a few questions per game left in its deck: the host's "Change question"
  night?: number; qn?: number;                   // this night's number and its questions asked so far: the question's key
  /* a captain's contest of a call on the reveal (8 Nov, the owner: as with two teams, the host decides): whose call (t),
     who asked (by), the call then (ok), what was typed; and the calls already looked at on this reveal */
  contest?: { t: number; by: number; ok: boolean; text: string } | null;
  contested?: number[];
  /* the host gone quiet mid-game (8 Nov, the owner): who (null: no host at all), last heard, and when anyone may take over */
  hostGone?: { name: string | null; since: number; openAt: number } | null;
  /* phones that left the game screen during a question, or pasted an answer (8 Nov: as with two teams) */
  flags?: FlagM[]; flagN?: number;
  mrOut?: string[];                             // Majority Rules: players the host took off the list (they've left), before Start
  mrHere?: string[];                            // ...and who is on the game screen meanwhile (user ids): someone taken off who's back is put back (25 Nov)
  mrGone?: string[];                            // ...those taken off who were then seen away: back on the game screen, back on the list
  mrList?: { name: string; team: number; here: boolean; out?: boolean }[];   // ...every team's list as it stands, for the screens (the TV fills it)
  mapHint?: boolean;                            // Guess the Map: the host showed this map's hint (8 Nov: as with two teams)
  /* the MC (lib/many/mc.ts): his latest lines (to be said), what he's said tonight, what's been said once */
  mc?: { id: number; lines: string[]; at?: number }; mcN?: number; mcUsed?: string[]; mcOnce?: Record<string, boolean>; mcLeader?: number | null;
};
export type FlagM = { id: number; name: string; team: number | null; label: string; qid?: string; ms: number | null; kind: "away" | "paste" };
/* seconds to answer (the Cocktail or Dish: each ingredient's, and the last one's) */
export type Timers = { sudden: number; quiz: number; flag: number; airport: number; map: number; closest: number; pin: number; majority: number; say: number; dish: number; dishLast: number; roulette: number;
  stakes: number; stakesPick: number;   // Secret Stakes: to answer, and to bet
  see: number;                         // What Do You See?: a picture
  fool: number; foolPick: number };     // Fool Me Twice: to write a lie, and to pick the truth

const n = (k: number, v = 0) => Array.from({ length: k }, () => v);
export const miniOf = (s: StateM) => s.minis[s.mi] as MiniM | undefined;
/* the comeback: is team t answering this question (in it, and not out)? Any other game: yes */
const cbIn = (m: MiniM | undefined, t: number) => m?.key !== "comeback" || (!!m.only?.includes(t) && !m.cb?.out[t]);
export const qOf = (s: StateM) => { const m = miniOf(s); return m ? m.qs[m.i] : null; };

/* the question on screen, as the phones and the TV name it: new each question asked, a changed one too, and each night
   (so last night's suggestions, or an answer for the question just changed, are never taken for this one; 5 Nov review) */
export const qidOf = (s: StateM) => `${s.night ?? 0}.${s.qn ?? `${s.mi}${miniOf(s)?.i ?? 0}`}`;
export function newNight(teams: { name: string; captain: string }[], decks: Partial<Record<ManyKey, Q[]>>, order: ManyKey[], sizes: Partial<Record<ManyKey, number[]>> = {}): StateM {
  const k = teams.length;
  /* a game that comes more than once (the question rounds) takes the next questions of its deck each time */
  const used: Partial<Record<ManyKey, number>> = {};
  /* (sizes: a game's own length each time it comes, else its usual one: the question rounds' last game can be one round) */
  const seen: Partial<Record<ManyKey, number>> = {};
  const minis: MiniM[] = order.map((key) => { const at = used[key] ?? 0, j = seen[key] ?? 0, len = sizes[key]?.[j] ?? MANY_LEGS[key];
    seen[key] = j + 1; used[key] = at + len;
    return { key, qs: (decks[key] || []).slice(at, at + len), i: 0, wins: n(k), right: n(k), of: n(k), pts: n(k) }; }).filter((m) => m.qs.length);
  const extra: Partial<Record<ManyKey, Q[]>> = {};
  /* (Guess the Flag and What Do You See? keep 40 of the spares dealt past the game, every level mixed, so Change flag
     or picture finds one at the same level, as with 2 teams: 23 Nov. The TV holds the bank anyway; the phones never get the answers) */
  for (const key of Object.keys(used) as ManyKey[]) if (key !== "sudden") extra[key] = (decks[key] || []).slice(used[key] ?? 0, (used[key] ?? 0) + (key === "flag" || key === "see" || key === "pin" || key === "airport" || key === "map" || key === "dish" ? 40 : key === "majority" || key === "fool" ? Infinity : 4));
  extra.comeback = (decks.comeback || []).slice(MANY_LEGS.comeback);
  /* (a question round's Change question stays in the question's theme: the rounds' spares, then the questions held
     back past sudden death's, one pair per theme in turn: 19 Nov review, a Science question became Geography) */
  if (extra.quiz) extra.quiz = [...extra.quiz, ...(decks.sudden || []).slice(MANY_LEGS.sudden)];
  return { v: 2, teams: teams.map((t) => ({ ...t, score: 0 })), minis, mi: 0, screen: minis.length ? "intro" : "final", step: 1,
    deadline: null, left: 0, total: 0, typed: Array(k).fill(null), nums: Array(k).fill(null), pins: Array(k).fill(null), ok: Array(k).fill(null), why: Array(k).fill(null), shown: 0,
    at: Array(k).fill(null), seq: 0, roster: [], votes: {}, who: {}, toast: null, toastN: 0, log: [n(k)], spare: (decks.sudden || []).slice(0, MANY_LEGS.sudden),
    ...((decks.comeback || []).length >= MANY_LEGS.comeback ? { cbQs: decks.comeback!.slice(0, MANY_LEGS.comeback) } : {}),
    stats: { firsts: n(k), seconds: n(k), fastest: n(k), km: n(k), kmN: n(k), run: n(k), best: n(k) }, extra,
    night: Math.floor(Math.random() * 1e6), qn: 0 };
}
/* the host's Pause (the clock stops, the question hides) and Change question (before anyone has answered: another from
   the game's deck, with a fresh clock). The same controls as with two teams (the 4 Nov audit, 3.11) */
export function pause(s: StateM, now: number): boolean {
  if (s.screen !== "q" && s.screen !== "pick") return false;
  if (s.buzz != null) return false;               // (a team that buzzed is answering: the clock is stopped for it already)
  if (!s.paused) { if (!s.deadline) return false; s.left = Math.max(0, (s.deadline - now) / 1000); s.deadline = null; s.paused = true; return true; }
  s.deadline = now + s.left * 1000; s.left = 0; s.paused = false; delete s.awayPaused; return true;
}
export function swapQ(s: StateM, now: number, t: Timers): boolean | string {
  const m = miniOf(s);
  /* Secret Stakes: three new themes, the bets cleared (on the bets, or before anyone has answered) */
  if (m?.key === "stakes" && (s.screen === "pick" || s.screen === "q")) {
    /* (the words: the engine's, every setup) */
    const R = s.extra?.stakes?.shift(), W = QMB.SWAP_WORDS.stakes as { done: string; none: string }; if (!R) return W.none;
    m.qs[m.i] = R; s.paused = false; betPhase(s, now, t); toast(s, W.done); return true;
  }
  if (!m || s.screen !== "q" || m.key === "sudden") return false;
  if (s.buzz != null) return false;               // (a team that buzzed is answering: not now)
  /* Fool Me Twice: another fact, as hard as this one if there's one left, while lies are written (a lie already in is cleared: every game, 23 Nov) */
  if (m.key === "fool") {
    /* (the words: the engine's, every setup; "New fact." on the TV too, as with 2 teams: 25 Nov) */
    const L = s.extra?.fool || [], lv = qOf(s)?.level, j = Math.max(0, L.findIndex((x) => x?.level === lv)), W = QMB.SWAP_WORDS.fool as { done: string; none: string };
    if (!L.length) return W.none;
    m.qs[m.i] = L.splice(j, 1)[0]; s.paused = false; ask(s, now, t); toast(s, W.done); return true;
  }
  /* (an answer already in no longer stops it: the new question clears what was sent, every game, every setup: 23 Nov,
     the owner, "if the host decides, why not") */
  if (s.contest) return "Wait: a contest is open.";
  if (m.key === "quiz") {
    const th = qOf(s)?.theme, pick = (L: Q[] | undefined) => { const j = (L || []).findIndex((q) => q?.theme === th); return j < 0 ? null : L!.splice(j, 1)[0]; };
    const next = pick(s.extra?.quiz) ?? pick(s.spare);
    if (!next) return "No other question left in this theme.";
    m.qs[m.i] = next; s.paused = false; ask(s, now, t); return true;
  }
  /* Russian Roulette: each team's chamber its spare question, the same theme and level, and a fresh clock; the barrel
     and the spin stay, as with 2 teams (22 Nov, the owner: till then a new barrel, spun again) */
  if (m.key === "roulette") {
    if (!QMB.rouletteSwapQs(m.qs[m.i])) return QMB.RR_NONE_LEFT as string;
    clear(s); s.paused = false; s.deadline = Math.max(now, (s.spinAt ?? 0) + SPIN_MS) + s.total * 1000; s.left = 0; s.step++; toast(s, QMB.RR_SWAPPED as string); return true;
  }
  /* Guess the Flag and What Do You See?: a spare at the same level, else another level, as with 2 teams (23 Nov, the
     owner; Majority Rules too, from every question its deck has left: 25 Nov) */
  if (m.key === "flag" || m.key === "see" || m.key === "pin" || m.key === "airport" || m.key === "map" || m.key === "say" || m.key === "dish" || m.key === "majority") {
    const L = s.extra?.[m.key] || [], j = QMB.spareAt(L, qOf(s)?.level) as number;
    /* (the words: the engine's, one copy for every setup) */
    const W = QMB.SWAP_WORDS[m.key] as { done: string; none: string };
    if (j < 0) return W.none;
    m.qs[m.i] = L.splice(j, 1)[0]; s.paused = false; ask(s, now, t); toast(s, W.done); return true;
  }
  /* (the Comeback: the engine's words, as with 2 teams: 25 Nov, the owner) */
  const CB = m.key === "comeback" ? QMB.SWAP_WORDS.comeback as { done: string; none: string } : null;
  const next = s.extra?.[m.key]?.shift(); if (!next) return CB ? CB.none : "No other question left for this game.";
  m.qs[m.i] = next; s.paused = false; ask(s, now, t);
  if (m.key === "closest") toast(s, "New question.");   // (as with 2 teams: 23 Nov)
  if (CB) toast(s, CB.done);
  return true;
}

/* the host skips the comeback, on its intro: it's gone for the night, and the next game's intro comes up */
export function skipComeback(s: StateM): boolean {
  if (miniOf(s)?.key !== "comeback" || s.screen !== "intro") return false;
  s.minis.splice(s.mi, 1); s.toast = null;
  s.screen = s.mi < s.minis.length ? "intro" : "final"; s.step++; return true;
}
/* Skip game (1 Dec, the owner: "if the night is too long"): the game on now stops, its points are taken back (the
   scores after the game before it: the night's log), and the night goes straight on, as after a game's result: the
   comeback's look, the losers pick, sudden death if the top is tied at the end. Not on the night's intro, a pick, a
   game's own result (it's over: Next goes on), sudden death or the end */
export function canSkip(s: StateM): boolean {
  const m = miniOf(s);
  return !!m && !s.intro && m.key !== "sudden" && (s.screen === "intro" || s.screen === "q" || s.screen === "reveal" || s.screen === "pick");
}
export function skipGame(s: StateM, now: number, t: Timers): boolean {
  if (!canSkip(s)) return false;
  const m = miniOf(s)!, title = titleOf(s.minis, s.mi), was = s.log[s.log.length - 1];
  /* (the comeback not started yet: it goes, as its own Skip does) */
  if (m.key === "comeback" && s.screen === "intro") { skipComeback(s); toast(s, `The host: ${title} skipped.`); return true; }
  if (was) s.teams.forEach((x, i) => { x.score = was[i] ?? x.score; });
  s.contest = null; s.deadline = null; s.left = 0; s.paused = false; delete s.awayPaused;
  m.skipped = true; m.award = s.teams.map(() => 0);
  s.screen = "summary";
  next(s, now, t);
  /* (the one small line on the TV, on the next game's opening: 1 Dec, the owner) */
  toast(s, `The host: ${title} skipped, no points.`);
  return true;
}
/* the night's order: the question rounds spread through it, one leading each run of the other games */
export function lineup(rounds: number, games: ManyKey[]): ManyKey[] {
  if (rounds <= 0) return games;
  const out: ManyKey[] = [], per = Math.ceil(games.length / rounds);
  for (let r = 0; r < rounds; r++) out.push("quiz", ...games.slice(r * per, (r + 1) * per));
  return out;
}
/* the night as it plays: the question-round games (`games` of them) spread through it, Secret Stakes always last
   (11 Nov, the owner). One function for Start and for the Setup's "plays 3rd" (19 Nov review: Setup counted Stakes
   in the spread, and showed Roulette 3rd when it played 4th) */
export function nightOrder(games: number, picked: ManyKey[]): ManyKey[] {
  return [...lineup(games, picked.filter((x) => x !== "quiz" && x !== "stakes")), ...(picked.includes("stakes") ? ["stakes" as ManyKey] : [])];
}
const clear = (s: StateM) => { const k = s.teams.length; s.typed = Array(k).fill(null); s.nums = Array(k).fill(null); s.pins = Array(k).fill(null); s.ok = Array(k).fill(null); s.why = Array(k).fill(null); s.at = Array(k).fill(null); s.ms = Array(k).fill(null); s.buzz = null; s.buzzAt = 0; s.buzzBy = null; s.out = Array(k).fill(false); s.heard = Array(k).fill(null); s.votes = {}; s.shown = 1; s.contest = null; s.contested = []; s.mapHint = false; s.fool = null; };
const toast = (s: StateM, text: string) => { s.toast = { id: ++s.toastN, text }; };

/* the host taps Start on a game's intro: its first question */
export function startMini(s: StateM, now: number, t: Timers, roster: { name: string; team: number }[]): boolean | string {
  const m = miniOf(s); if (!m || s.screen !== "intro") return false;
  if (m.key === "majority") {
    const list = roster.filter((r) => r.team >= 0 && r.team < s.teams.length).slice(0, MANY_PLAYERS);
    /* (nobody on the list: ten questions nobody could answer, 14 Nov) */
    if (!list.length) return "Nobody's on the list yet.";
    s.roster = list.map((r) => ({ name: r.name, team: r.team })); s.mrOff = []; s.mrAway = [];
  }
  s.stats.run = n(s.teams.length);                 // a new game starts cold
  /* Secret Stakes: one bet, from the scoreboard now (a thirtieth of the leader's total, since 12 Nov), then the first round's bets */
  if (m.key === "stakes") { m.unit = QMB.stakesUnit(Math.max(0, ...s.teams.map((x) => x.score))); m.net = n(s.teams.length); m.log = []; betPhase(s, now, t); return true; }
  ask(s, now, t); return true;
}
/* ---- Secret Stakes (11 Nov, the owner), with 3 to 8 teams: the night's last game. A round: each captain bets in
   secret (screen "pick": one of the three themes, one level), then answers the question it bet on ("q"), then the
   reveal; at Next each team wins or loses its bet straight on the night's total (never below 0). No places, no
   award: the bets are the points. ---- */
function betPhase(s: StateM, now: number, t: Timers) {
  clear(s); s.picks = Array(s.teams.length).fill(null);
  s.screen = "pick"; s.total = t.stakesPick; s.deadline = now + t.stakesPick * 1000; s.left = 0; s.paused = false; s.step++;
  s.qn = (s.qn ?? 0) + 1;
}
/* the question a team bet on (null: no bet yet) */
export const skQm = (s: StateM, team: number): Q => {
  const m = miniOf(s), R = m?.key === "stakes" ? m.qs[Math.min(m.i, m.qs.length - 1)] : null;
  return QMB.stakesQuestion(R, s.picks?.[team]);
};
/* a captain's bet: once, locked in. Every bet in, and the questions go up */
export function stakesBet(s: StateM, team: number, k: unknown, level: unknown, now: number, t: Timers): true | string {
  const m = miniOf(s); if (!m || m.key !== "stakes" || s.screen !== "pick" || team < 0 || team >= s.teams.length) return "Not now.";
  if (s.paused && !s.awayPaused) return "The game is paused.";    // (the game's screen asleep pauses itself: a bet meanwhile still counts, as with 2 teams)
  if (s.picks?.[team]) return SK_BET_IN;
  const R = m.qs[m.i], i = Number.isInteger(k) ? Number(k) : -1;
  if (typeof level !== "string" || !QMB.stakesBetOk(R?.themes?.length || 0, i, level)) return SK_BET_BAD;
  s.picks![team] = { k: i, level };
  if (s.picks!.every(Boolean)) lockStakes(s, now, t);
  return true;
}
/* time's up on the bets: a team that didn't bet takes the safe one (Easy, the first theme) */
export function lockStakes(s: StateM, now: number, t: Timers) {
  const m = miniOf(s); if (!m || m.key !== "stakes" || s.screen !== "pick") return false;
  s.picks = QMB.stakesLock(s.picks || []);
  ask(s, now, t); return true;
}
/* Majority Rules after Start (25 Nov, the owner): as each question goes up, who counts on it. Not those the host took
   off during the game, nor anyone out of the room as it's asked; back in the room with the same name, they count again
   from the next question. As with 2 teams (lib/tvGame.ts mrFreeze) */
const mrFreeze = (s: StateM) => QMB.majorityFreeze(s.roster, s.mrOff, s.mrAway);
export const mrOn = (s: StateM) => s.roster.filter((r) => !r.off);
function ask(s: StateM, now: number, t: Timers) {
  const m = miniOf(s)!; clear(s);
  if (m.key === "majority") mrFreeze(s);
  /* the Cocktail or Dish: an ingredient every few seconds, the last one with longer to think */
  s.total = m.key === "dish" ? Math.max(0, ((qOf(s)?.ings || []).length - 1)) * t.dish + t.dishLast : m.key === "comeback" ? QMB.COMEBACK_SECS as number : t[m.key];   // (the comeback: 15 seconds, whatever the timers say)
  /* Russian Roulette: the barrel spins, every team lands on a chamber of its own (the engine's spin: two chambers
     never the same, the bullet where it falls, but it hits someone in the last lap if it hasn't yet); the clock
     starts once it stops */
  s.spinAt = null;
  if (m.key === "roulette") {
    const lap = m.qs[m.i] as RrLap, k = s.teams.length;
    lap.draw = QMB.rouletteSpin(lap, k, QMB.rouletteHit({ i: m.i, base: m.qs.length, fired: m.fired || 0 }, k), m.had || []);
    s.spinAt = now;
  }
  s.screen = "q"; s.deadline = now + s.total * 1000 + (s.spinAt != null ? SPIN_MS : 0); s.left = 0; s.paused = false; delete s.awayPaused; s.step++;   // (a pause never carries over)
  s.qn = (s.qn ?? 0) + 1;
}
/* the Cocktail or Dish: how many ingredients are up at this moment (the clock's tick moves it on) */
export function dishShown(s: StateM, now: number, t: Timers): number {
  const q = qOf(s), n = (q?.ings || []).length; if (!n || !s.deadline) return n;
  return QMB.dishShownAt(n, s.total, t.dish, (s.deadline - now) / 1000) as number;   // (the same as with 2 teams: 27 Nov, the merge)
}
/* is a typed answer right? The question rounds, flags, airports and dishes as the two-team game checks them
   (lib/tv/reads.ts); a map by its title and its short forms */
export function rightOf(key: ManyKey, text: string, q: Q): boolean {
  if (key === "map") return mapRight(text, q);
  return !!matchQ([text], q);
}
/* Don't Say the Same: the word on the prompt's list an answer is (typos allowed), or null if it isn't on it */
const listWord = (text: string, q: Q): string | null => sayOnList([text], q);   // (the same as with 2 teams: 27 Nov, the merge)

/* a captain's answer (one each, the first stands). order: when it reached the server (the action's id), so the
   fastest is the first to arrive there, however the network hands the answers to the TV; none, the order they come */
export function captainAnswer(s: StateM, team: number, p: { text?: unknown; n?: unknown; pin?: unknown; pick?: unknown; pred?: unknown; late?: boolean }, order?: number, now = Date.now()): true | string {
  const m = miniOf(s);
  if (m?.key === "fool") return foolAnswer(s, team, p, order);
  if (!m || s.screen !== "q" || team < 0 || team >= s.teams.length) return "Not now.";
  /* (an answer that lands while paused is kept, and the reveal waits for Resume, as with 2 teams: 22 Nov, the owner;
     till then it was refused, 19 Nov review. What Do You See? buzzes first, and there's no buzzing while paused) */
  if (s.paused && buzzOn(s)) return "The game is paused.";
  if (m.only && !m.only.includes(team)) return m.key === "comeback" ? CB_NOT_YOURS : "Only the teams tied at the top answer this one.";
  if (m.key === "comeback" && m.cb?.out[team]) return CB_OUT;
  if (typedKey(m.key)) {
    /* the buzzer games, up to 4 teams: only the team that buzzed answers */
    const bz = buzzOn(s);
    if (bz) {
      /* (the buzzer as with 2 teams: lib/see.ts, 27 Nov, the merge) */
      const err = seeAnswerErr(s.out, s.buzz, team);
      if (err === "out") return `Your team is ${outOf(m.key)}.`;
      if (err != null) return err === "first" ? "Buzz first, then say it and type it." : `${s.teams[err].name} buzzed first.`;
    }
    if (s.typed[team] != null) return m.key === "dish" || m.key === "see" || bz ? "Your team has had its guess at this one." : "Your answer is in.";
    const text = String(p.text ?? "").trim().slice(0, 80); if (!text) return "Type an answer first.";
    s.typed[team] = text; s.at[team] = order ?? ++s.seq;
    /* (What Do You See? typed, 5 to 8 teams: how far into the picture the guess came, for tied teams at the end) */
    if (m.key === "see" && !bz && s.deadline) (s.ms ||= Array(s.teams.length).fill(null))[team] = seeBuzzMs(s.total, s.deadline, now);
    /* (the buzzer: the app checks it at once: right, and it ends, the reveal; wrong, and the team is out) */
    if (bz) { const q = qOf(s); if (q && rightOf(m.key, text, q)) reveal(s); else seeMiss(s, team, now); }
    return true;
  }
  if (m.key === "closest") {
    if (s.nums[team] != null) return "Your number is in.";
    const v = QMB.parseNumber(String(p.n ?? ""), qOf(s)?.question); if (v == null || !Number.isFinite(v)) return "That isn't a number.";
    s.nums[team] = v; s.at[team] = order ?? ++s.seq; return true;
  }
  if (m.key === "pin") {
    if (s.pins[team]) return "Your pin is in.";
    const q = p.pin as LatLon | undefined;
    if (!q || !Number.isFinite(Number(q.lat)) || !Number.isFinite(Number(q.lon)) || Math.abs(q.lat) > 90 || Math.abs(q.lon) > 180) return "That isn't a pin.";
    s.pins[team] = { lat: Number(q.lat), lon: Number(q.lon) }; s.at[team] = order ?? ++s.seq; return true;
  }
  return "Everyone answers this one on their own phone.";
}
/* What Do You See? (12 Nov, the owner: a buzzer): anyone on a team buzzes for it (by: who). The first team in stops
   the picture where it is, and has 10 seconds to say it out loud, and its captain to type it */
export function buzzSee(s: StateM, team: number, now = Date.now(), by: string | null = null): true | string {
  const m = miniOf(s); if (!m || !buzzOn(s) || s.screen !== "q" || team < 0 || team >= s.teams.length) return "Not now.";
  if (s.paused) return "The game is paused.";
  if (m.only && !m.only.includes(team)) return "Only the teams tied at the top answer this one.";
  const err = seeBuzzErr(s.out, s.buzz, team);
  if (err === "out") return `Your team is ${outOf(m.key)}.`;
  if (err != null) return err === "again" ? true : `${s.teams[err].name} buzzed first.`;
  if (!s.deadline) return s.away ? "The screen running the game was asleep. Tap again." : "Not now.";
  (s.ms ||= Array(s.teams.length).fill(null))[team] = seeBuzzMs(s.total, s.deadline, now);
  s.left = Math.max(0.05, (s.deadline - now) / 1000); s.deadline = null;
  s.buzz = team; s.buzzAt = now; s.buzzBy = by || s.teams[team].captain || null;
  return true;
}
/* ...and got it wrong, or said nothing in its 10 seconds (late): the team is out of this picture. Every team out, it's
   the reveal; else the clock goes on from where the buzz stopped it, and the others can buzz */
export function seeMiss(s: StateM, team: number, now: number, late = false) {
  (s.out ||= Array(s.teams.length).fill(false))[team] = true; s.buzz = null; s.buzzAt = 0; s.buzzBy = null;
  /* (sudden death: only the teams tied in it can be out of it) */
  const only = miniOf(s)?.only;
  if (only ? only.every((t) => s.out![t]) : s.out.every(Boolean)) { reveal(s); return; }
  /* (as with 2 teams, who can still buzz: 23 Nov, the owner) */
  const o = outOf(miniOf(s)?.key ?? "see");
  toast(s, (late ? `Time's up. ${s.teams[team].name} are ${o}.` : `${s.teams[team].name} guessed wrong: ${o}.`) + " The others can still buzz.");
  if (!s.away) { s.deadline = now + s.left * 1000; s.left = 0; }   // (the game phone asleep: the clock starts when it's back)
}
/* SAID OUT LOUD (2 Dec, the owner: "they can type it OR shout and the host press agree. Once the host agrees, just move
   on… no need to type"): the team that buzzed can type its answer as before, or say it out loud and the host taps Right
   or Wrong. Right: the right answer goes in as theirs, and it's the reveal, as a typed right answer is; Wrong: that team
   is out of this one, as a typed wrong answer puts it ("Wrong answer" where its typed answer would be). A tap for a buzz
   that's over (a typed answer landed first, its seconds ran out) does nothing */
export function heardIt(s: StateM, team: number, v: boolean, now = Date.now()): boolean {
  const m = miniOf(s); if (!m || !buzzOn(s) || s.screen !== "q" || s.buzz == null || s.buzz !== team || s.typed[team] != null) return false;
  (s.heard ||= Array(s.teams.length).fill(null))[team] = v;
  if (v) { s.typed[team] = String(qOf(s)?.answer ?? ""); s.at[team] = ++s.seq; reveal(s); }
  else seeMiss(s, team, now);
  return true;
}
/* ---- Fool Me Twice (16 Nov, the owner), with 3 to 8 teams: each captain writes a lie for the fact's blank (screen
   "q"), then picks the truth among the lies, a few of ours and the truth, and says which team will fall for its own
   lie ("pick"); then the reveal. At Next the points (the engine's foolScore): +2 for the truth, +1 for each team a
   lie fools, and a team that falls for a lie whose writer named it loses 1 (and the writer gets 1 more: 19 Nov). The game's tally pays the night by place,
   as every game does. A lie that is the truth, however it's typed, isn't taken ("That's the truth, write a lie!");
   no lie by the time it's up, and one of ours takes its place. A team's own lie isn't its pick. ---- */
function foolAnswer(s: StateM, team: number, p: { text?: unknown; pick?: unknown; pred?: unknown; late?: boolean }, order?: number): true | string {
  const q = qOf(s); if (!q || (s.screen !== "q" && s.screen !== "pick") || team < 0 || team >= s.teams.length) return "Not now.";
  if (s.screen === "q") {
    if (s.typed[team] != null) return FOOL.lieIn;
    /* (the engine's check, the same as with 2 teams: 27 Nov, the merge) */
    const r = QMB.foolLie(String(p.text ?? "").slice(0, FOOL_MAX * 2), q, acceptFor(q)) as { lie?: string; err?: "noLie" | "truth" };
    if (r.err) return FOOL[r.err];
    s.typed[team] = r.lie!; s.at[team] = order ?? ++s.seq; return true;
  }
  const F = s.fool; if (!F) return "Not now.";
  const k = Number.isInteger(p.pick) ? Number(p.pick) : -1, err = QMB.foolPickErr(F.opts, F.picks[team], team, k) as "pickIn" | "pickOne" | "ownLie" | null;
  if (err) return FOOL[err];
  /* (the team it says will fall for its lie: only if its lie is up there, and never itself) */
  const mine = F.opts.some((x) => x.by.includes(team)), w = Number.isInteger(p.pred) ? Number(p.pred) : -1;
  const named = w >= 0 && w < s.teams.length && w !== team;
  /* (late: the pick chosen when time ran out, never locked in: it counts, with no team named if none was) */
  if (mine && !named && !p.late) return "Say which team will fall for your lie.";
  F.picks[team] = k; F.pred[team] = mine && named ? w : null; s.at[team] = order ?? ++s.seq;
  return true;
}
/* every lie in (or time's up): the answers to pick from, and the clock for the picks */
export function foolOpen(s: StateM, now: number, t: Timers): boolean {
  const m = miniOf(s), q = qOf(s); if (m?.key !== "fool" || !q || s.screen !== "q") return false;
  const { opts, lost } = QMB.foolOptions(q, s.typed, acceptFor(q), Math.random) as { opts: FoolOpt[]; lost: number[] };
  s.fool = { opts, lost, picks: s.teams.map(() => null), pred: s.teams.map(() => null) };
  s.at = s.teams.map(() => null); s.seq = 0;
  s.screen = "pick"; s.total = t.foolPick; s.deadline = now + t.foolPick * 1000; s.left = 0; s.paused = false; s.step++;
  return true;
}
/* every pick in (or time's up): the reveal */
export function foolReveal(s: StateM): boolean {
  if (miniOf(s)?.key !== "fool" || s.screen !== "pick" || !s.fool) return false;
  s.contest = null; s.contested = [];
  s.screen = "reveal"; s.deadline = null; s.left = 0; s.paused = false; s.step++; return true;
}
export const foolAllIn = (s: StateM) => miniOf(s)?.key === "fool" && (s.screen === "q" || s.screen === "pick") && answered(s).every(Boolean);
/* this fact's points as the picks stand */
export const foolRes = (s: StateM) => (s.fool ? QMB.foolScore(s.fool.opts, s.fool.picks, s.fool.pred) as { pts: number[]; fooled: number[][]; hits: { by: number; on: number }[] } : null);

/* Majority Rules: every player on the list taps one of the four (one each) */
export function vote(s: StateM, name: string, pick: unknown): true | string {
  const m = miniOf(s); if (!m || m.key !== "majority" || s.screen !== "q") return "Not now.";
  const r = s.roster.find((x) => x.name === name);
  if (!r) return MAJ.late;
  if (r.off) return (s.mrOff || []).includes(name) ? MAJ.offList : MAJ.backNext;
  if (s.votes[name] != null) return "Your answer is in.";
  const q = qOf(s), opts: string[] = q?.options || [];
  if (typeof pick !== "string" || !opts.includes(pick)) return "Pick one of the four.";
  s.votes[name] = pick; return true;
}
export const answered = (s: StateM): boolean[] => {
  const m = miniOf(s); if (!m) return [];
  if (m.key === "fool") return s.teams.map((_, t) => (s.screen === "pick" ? s.fool?.picks[t] != null : s.typed[t] != null));
  return s.teams.map((_, t) => (m.only && !m.only.includes(t) ? true : m.key === "comeback" && m.cb?.out[t] ? true : typedKey(m.key) ? s.typed[t] != null : m.key === "closest" ? s.nums[t] != null : m.key === "pin" ? !!s.pins[t]
    : mrOn(s).filter((r) => r.team === t).every((r) => s.votes[r.name] != null)));
};
export const allIn = (s: StateM) => s.screen === "q" && (miniOf(s)?.key === "majority" ? mrOn(s).length > 0 && mrOn(s).every((r) => s.votes[r.name] != null) : answered(s).every(Boolean));

/* the app's own calls on what was typed (Don't Say the Same has its own, sayCalls): the reveal's, and what the host's
   phone compares a flipped call with ("You changed it", as with 2 teams: 22 Nov, the owner) */
export function appCalls(s: StateM): (boolean | null)[] | null {
  const m = miniOf(s), q = qOf(s); if (!m || !q) return null;
  if (m.key === "roulette") return s.typed.map((x, t) => (x == null ? false : !!matchQ([x], rrQ(q, t))));   // (each team its own chamber's question)
  if (m.key === "stakes") return s.typed.map((x, t) => (x == null ? false : !!matchQ([x], skQm(s, t))));     // (each team the question it bet on)
  if (typedKey(m.key) && m.key !== "say") return s.typed.map((x, t) => s.heard?.[t] === true || (x == null ? false : rightOf(m.key, x, q)));
  return null;
}
/* the reveal: the app's calls (the host can flip any typed answer's) */
export function reveal(s: StateM) {
  const m = miniOf(s), q = qOf(s); if (!m || !q || s.screen !== "q") return false;
  if (m.key === "fool") return false;              // (its lies go to the picks first: foolOpen, then foolReveal)
  if (m.key === "say") sayCalls(s, q);
  else { const a = appCalls(s); if (a) s.ok = a; }
  if (m.key === "dish") s.shown = (q.ings || []).length;
  s.contest = null; s.contested = []; s.buzz = null; s.buzzAt = 0; s.buzzBy = null;
  s.screen = "reveal"; s.deadline = null; s.left = 0; s.paused = false; s.step++; return true;
}
/* Don't Say the Same, with many teams (the plan's idea 5): an answer scores if it's on the prompt's list, isn't the
   word the app picked, and no other team said it too. Two teams on the same word both lose it */
function sayCalls(s: StateM, q: Q) {
  const word = s.typed.map((x) => (x == null ? null : listWord(x, q)));
  s.why = s.typed.map((x, t) => x == null ? null : !word[t] ? "off" : rightOf("say", x, q) ? "said"
    : word.some((w, u) => u !== t && w === word[t] && !rightOf("say", s.typed[u]!, q)) ? "same" : null);
  s.ok = s.typed.map((x, t) => x != null && s.why[t] == null);
}
/* the Cocktail or Dish: a team's guess is in. Right ends the leg (the caller shows the reveal); wrong, that team is out */
export const dishRight = (s: StateM, team: number) => { const q = qOf(s), x = s.typed[team]; return !!q && x != null && rightOf("dish", x, q); };
/* this leg: who takes it (closest and pin: the nearest, ties all take it; a typed answer: everyone right) */
export function legWinners(s: StateM): number[] {
  const m = miniOf(s), q = qOf(s); if (!m || !q) return [];
  /* (Fool Me Twice: the teams that found the truth) */
  if (m.key === "fool") { const F = s.fool; return F ? s.teams.map((_, t) => t).filter((t) => F.picks[t] != null && !!F.opts[F.picks[t]!]?.truth) : []; }
  if (typedKey(m.key)) return s.ok.map((v, t) => (v ? t : -1)).filter((t) => t >= 0);
  if (m.key === "majority") return [];
  /* (the engine's nearest, the same as with 2 teams: 27 Nov, the merge) */
  return QMB.nearest(distances(s)) as number[];
}
export const distances = (s: StateM): (number | null)[] => {
  const m = miniOf(s), q = qOf(s); if (!m || !q) return [];
  return m.key === "closest" ? QMB.closestOffs(s.nums, q.answer) : m.key === "pin" ? QMB.pinOffs(q, s.pins) : [];
};
/* on fire: 1st three legs in a row in this game */
export const fireOfMany = (s: StateM): boolean[] => s.teams.map((_, i) => (s.stats?.run?.[i] ?? 0) >= 3);
/* places by a key, lower better (null: no place); level keys share the better place (1, 1, 3) */
export function placesBy(keys: (number | null)[]): (number | null)[] {
  return keys.map((x) => (x == null ? null : 1 + keys.filter((y) => y != null && y < x - 1e-9).length));
}
/* this leg's places: Closest and Drop the Pin by how far off; a typed answer, the right ones in the order they came
   in (the fastest right first; a call the host turned RIGHT for a team that sent nothing goes last of them); Don't
   Say the Same, every answer that scores shares 1st; wrong or none, no place */
export function legPlaces(s: StateM): (number | null)[] {
  const m = miniOf(s), q = qOf(s); if (!m || !q || m.key === "majority") return s.teams.map(() => null);
  if (m.key === "say") return placesBy(s.ok.map((v) => (v ? 0 : null)));
  if (m.key === "fool") return placesBy((foolRes(s)?.pts || []).map((p) => (p > 0 ? -p : null)));   // (the most points on this fact first)
  if (m.key === "roulette") return placesBy(rrGot(q, m.pts, s.ok).map((g) => (g > 0 ? -g : null)));   // (the most this lap: the bullet right first)
  if (typedKey(m.key)) return placesBy(s.ok.map((v, t) => (v ? s.at[t] ?? Number.MAX_SAFE_INTEGER : null)));
  return placesBy(distances(s));
}
/* ...and what they pay this game's tally: 1st as many points as there are teams, one less a place, down to 1 */
export const legPoints = (s: StateM): number[] => { const m = miniOf(s), q = qOf(s);
  /* Russian Roulette pays by the chamber, not the place: Medium 2, Hard 3, the bullet +5 or -3 (whatever the total: it can go below 0, 9 Nov) */
  if (m?.key === "roulette" && q) return rrGot(q, m.pts, s.ok);
  /* Fool Me Twice pays its own points: the truth, the teams fooled, the predictions */
  if (m?.key === "fool") return foolRes(s)?.pts || s.teams.map(() => 0);
  return legPlaces(s).map((p) => (p == null ? 0 : s.teams.length - p + 1)); };

/* Majority Rules, this question: right answers per team, and how many play */
export function mrCount(s: StateM) {
  /* (the engine's count, the same as with 2 teams: 27 Nov, the merge) */
  const { right, of, counts, byTeam } = QMB.majorityTally(s.roster, s.votes, qOf(s), s.teams.length) as { right: number[]; of: number[]; counts: number[]; byTeam: number[][] };
  return { right, of, counts, byTeam };
}
export const share = (m: MiniM, t: number) => QMB.majorityShare(m, t) as number;

/* the host flips one typed answer's call on the reveal */
/* (v: the call the host tapped, set rather than turned over, so a lost tap can't make the next one do the opposite:
   25 Nov; none, and it turns over) */
export function flip(s: StateM, t: number, v?: boolean) {
  if (s.screen !== "reveal" || !typedKey(miniOf(s)?.key) || t < 0 || t >= s.teams.length) return false;
  if (!cbIn(miniOf(s), t)) return false;          // (the comeback: only a team still in it has a call)
  if (typeof v === "boolean" && !!s.ok[t] === v) return true;
  s.ok[t] = !s.ok[t];
  /* (the host changed the very call a captain is contesting: that's the contest decided) */
  if (s.contest?.t === t) { s.contest = null; s.contested = [...(s.contested || []), t]; }
  return true;
}
/* Majority Rules: before Start, the host takes a player who has left off their team's list, or puts them back (8 Nov:
   as with two teams) */
export function toggleMrOut(s: StateM, name: unknown): boolean {
  const m = miniOf(s); if (!m || m.key !== "majority" || typeof name !== "string" || !name) return false;
  if (s.screen === "q" || s.screen === "reveal") {
    if (!s.roster.some((r) => r.name === name)) return false;
    const off = s.mrOff || [], now = !off.includes(name);
    s.mrOff = now ? [...off, name] : off.filter((x) => x !== name);
    toast(s, now ? MAJ.offNext(name) : MAJ.onNext(name)); return true;
  }
  if (s.screen !== "intro") return false;
  const out = s.mrOut || [];
  s.mrOut = out.includes(name) ? out.filter((x) => x !== name) : [...out, name];
  toast(s, out.includes(name) ? `${name} is back on the list.` : `${name} is off the list for this one.`);
  return true;
}
/* Guess the Map: the host shows the map's hint, once a map, while it's up (8 Nov: as with two teams) */
export function showMapHint(s: StateM): boolean {
  const m = miniOf(s); if (!m || m.key !== "map" || s.screen !== "q" || s.mapHint) return false;
  s.mapHint = true; return true;
}
export const SCORE_MAX = 999;
/* the host sets the night's totals by hand, when something went wrong (8 Nov, the owner: as with two teams) */
export function setScores(s: StateM, scores: unknown): boolean {
  if (!Array.isArray(scores) || scores.length !== s.teams.length) return false;
  /* (0 to 999, as with 2 teams: 26 Nov, the owner) */
  const v = scores.map((x) => Math.round(Number(x)));
  if (v.some((x) => !Number.isFinite(x) || x < 0 || x > SCORE_MAX) || v.every((x, t) => x === s.teams[t].score)) return false;
  v.forEach((x, t) => { s.teams[t].score = x; });
  toast(s, `The host set the scores: ${s.teams.map((t) => `${t.name} ${t.score}`).join(", ")}.`);
  /* at the night's end the ending follows the new scores (19 Nov review): sudden death on its intro is for the teams tied
     at the top now (none: it goes, and the final comes up); on the final, a tie at the top brings sudden death, and the
     chart's last point is the new scores */
  const top = Math.max(...v), tied = v.map((x, i) => (x === top ? i : -1)).filter((i) => i >= 0), m = miniOf(s);
  if (m?.key === "sudden" && s.screen === "intro") {
    if (tied.length > 1 && top > 0) m.only = tied;
    else { s.spare = [...m.qs, ...(s.spare || [])]; s.minis.splice(s.mi, 1); s.screen = s.mi < s.minis.length ? "intro" : "final"; s.step++; if (s.log.length) s.log[s.log.length - 1] = [...v]; }
  } else if (s.screen === "final") {
    if (s.log.length) s.log[s.log.length - 1] = [...v];
    if (tied.length > 1 && top > 0 && (s.spare || []).length) {
      const k = s.teams.length;
      s.minis.push({ key: "sudden", qs: s.spare!, i: 0, wins: n(k), right: n(k), of: n(k), pts: n(k), only: tied }); s.spare = [];
      s.mi = s.minis.length - 1; s.screen = "intro"; s.step++;
    }
  }
  return true;
}
/* how a call reads: Don't Say the Same's "scores" or not, else RIGHT or WRONG */
const callWord = (s: StateM, ok: boolean) => (miniOf(s)?.key === "say" ? (ok ? "scores" : "doesn't score") : ok ? "RIGHT" : "WRONG");
/* A captain contests a call on the reveal (8 Nov, the owner: the same as with two teams, the host decides): their own
   team's WRONG, or another team's RIGHT; one at a time, each call once. Next with one open: the call stands */
export function contestCall(s: StateM, by: number, t: number): true | string {
  const m = miniOf(s), k = s.teams.length;
  if (!m || s.screen !== "reveal" || !typedKey(m.key)) return "There's no call to contest here.";
  if (by < 0 || by >= k || !Number.isInteger(t) || t < 0 || t >= k) return "Not now.";
  if (!cbIn(m, t)) return "There's no call to contest there.";
  if (s.contest) return `One at a time: ${poss(s.teams[s.contest.by].name)} contest is open.`;
  if ((s.contested || []).includes(t)) return "That call has already been looked at.";
  const text = s.typed[t]; if (text == null) return "Nothing was typed there.";
  const ok = !!s.ok[t];
  if (t === by ? ok : !ok) return "Contest your own team's WRONG, or another team's RIGHT.";
  s.contest = { t, by, ok, text };
  return true;
}
/* the host's ruling on it: agree, the call changes (the points with it); no, it stands */
export function decideContest(s: StateM, agree: boolean): boolean {
  const C = s.contest; if (!C || s.screen !== "reveal") return false;
  s.contest = null; s.contested = [...(s.contested || []), C.t];
  if (agree) s.ok[C.t] = !C.ok;
  /* ("Call changed: Lions RIGHT.", the 2-team words: 22 Nov, the owner) */
  toast(s, agree ? `Call changed: ${s.teams[C.t].name} ${callWord(s, !C.ok)}.` : "The host keeps the call.");
  return true;
}

/* Next: the leg counts, then the next question, or the game's summary (its points paid), then the next game */
export function next(s: StateM, now: number, t: Timers) {
  const m = miniOf(s); if (!m) return false;
  /* a contest still open when the host moves on: the call stands */
  if (s.contest) { s.contest = null; }
  /* What Do You See?: the RIGHT that ended the picture early was turned down (the host, or a contest), and other teams
     never had their go: a new picture for everyone, as with two teams (14 Nov) */
  if (s.screen === "reveal" && buzzOn(s) && !s.ok.some(Boolean)) {
    const q = qOf(s), ender = q ? s.teams.findIndex((_, t) => s.typed[t] != null && rightOf(m.key, String(s.typed[t]), q)) : -1;
    if (ender >= 0 && s.teams.some((_, u) => u !== ender && !s.out?.[u])) {
      const fresh = s.extra?.[m.key]?.shift();
      if (fresh) { m.qs[m.i] = fresh; ask(s, now, t); toast(s, `The call changed: a new ${m.key === "see" ? "picture" : m.key === "airport" ? "board" : "recipe"} for everyone.`); return true; }
    }
  }
  /* sudden death: the fastest right answer wins the night (+1, so the standings say so); nobody right, another
     question; none left, the win stays shared */
  if (s.screen === "reveal" && m.key === "sudden") {
    const pl = legPlaces(s), w = pl.findIndex((p) => p === 1);
    if (w >= 0) { s.teams[w].score += 1; toast(s, `${s.teams[w].name} win it in sudden death.`); }
    else toast(s, "Nobody got it.");
    m.i++;
    if (w < 0 && m.i < m.qs.length) { ask(s, now, t); return true; }
    s.log.push(s.teams.map((x) => x.score)); s.screen = "final"; s.step++; return true;
  }
  /* the comeback: a team needs all three. Right, it's still in; wrong (or nothing sent), it's out. After the third
     question, or once every team is out, the result: the teams that made it move up (the engine's comebackSettle:
     85% of the leader at most, a game's worth of room under the teams that weren't playing for it) */
  if (s.screen === "reveal" && m.key === "comeback" && m.cb && m.only) {
    const cb = m.cb, only = m.only;
    only.forEach((tm) => { if (!cb.out[tm]) { if (s.ok[tm]) m.right[tm]++; else cb.out[tm] = true; } });
    m.i++;
    if (m.i < m.qs.length && only.some((tm) => !cb.out[tm])) { ask(s, now, t); return true; }
    const made: Record<number, boolean> = {}; only.forEach((tm) => { made[tm] = !cb.out[tm]; });
    const before = s.teams.map((x) => x.score), after = QMB.comebackSettle(before, only, made, cb.room) as number[];
    /* (the scores as they are now: the host may have set them by hand since the comeback began) */
    cb.before = before; cb.made = s.teams.map((_, tm) => !!made[tm]); cb.after = after;
    s.teams.forEach((x, tm) => { x.score = after[tm]; });
    m.award = after.map((v, tm) => v - before[tm]); m.places = s.teams.map(() => s.teams.length);
    s.screen = "summary"; s.step++; s.toast = null; return true;
  }
  if (s.screen === "reveal") {
    if (m.key === "majority") {
      const c = mrCount(s);
      c.right.forEach((v, i) => { m.right[i] += v; m.of[i] += c.of[i]; });
      const q = qOf(s);
      /* (run: right in a row, for the flame on the reveal: as with 2 teams, 25 Nov) */
      QMB.majorityWho(s.who, s.roster, s.votes, q);
      if (q) m.mrLog = [...(m.mrLog || []), mrEntry(s.roster, s.votes, q as { question?: string; answer: string; options?: string[] })];   // (who said what: the host's table)
    } else if (m.key === "roulette") {
      /* the lap's points (as the calls stand), the bullet, and the themes each team has had (the next spin avoids them) */
      /* (the engine's settle, the same as with 2 teams: 27 Nov, the merge) */
      const lap = qOf(s) as RrLap, r = lap.draw ? QMB.rouletteSettle(lap, s.ok, s.teams.length) as { got: number[]; hit: number; themes: string[] } : null;
      const got = r ? r.got : rrGot(lap, m.pts, s.ok), hit = r ? r.hit : -1;
      got.forEach((g, i) => { m.pts[i] += g; if (s.ok[i]) m.wins[i]++; });
      if (!r) { lap.ok = s.ok.map(Boolean); lap.got = got; }
      if (hit >= 0) m.fired = (m.fired || 0) + 1;
      m.had = s.teams.map((_, i) => [...(m.had?.[i] || []), ...(r ? [r.themes[i]] : [])]);
      s.stats.run = n(s.teams.length);
      /* (no note on top: who drew the bullet is the line under the barrel once it stops; a note said it at once, before the
         barrel had stopped, and said it twice: 15 Nov, from a live game) */
    } else if (m.key === "stakes") {
      /* each team wins or loses its bet, straight on the night's total (never below 0) */
      const { res, line } = QMB.stakesSettle(s.teams.map((x) => x.score), m.qs[m.i], m.i, s.picks || [], s.ok.map(Boolean), m.unit || 1);
      m.net = m.net || n(s.teams.length); m.log = m.log || [];
      s.teams.forEach((x, i) => { x.score = res.after[i]; m.net![i] += res.delta[i]; if (s.ok[i]) m.wins[i]++; });
      m.log.push(line);
      m.pts = [...m.net];
      s.stats.run = n(s.teams.length);
    } else {
      const w = legWinners(s); w.forEach((i) => m.wins[i]++);
      /* Fool Me Twice: this fact's numbers, for the result's lie detector and its awards */
      if (m.key === "fool" && s.fool) { const r = foolRes(s); if (r) (m.foolLog ||= []).push(foolFact(s.fool.opts, s.fool.picks, r.hits, r.pts)); }
      const pl = legPlaces(s), pts = legPoints(s), S = s.stats, q = qOf(s);
      pts.forEach((p, i) => { m.pts[i] += p; });
      pl.forEach((p, i) => {
        if (p === 1) { S.firsts[i]++; S.run[i]++; S.best[i] = Math.max(S.best[i], S.run[i]); } else S.run[i] = 0;
        if (p === 2) S.seconds[i]++;
        if (p === 1 && m.key === "flag") S.fastest[i]++;
        if (m.key === "closest" && q && s.nums[i] != null && Number.isFinite(Number(q.answer))) (S.guesses ||= []).push({ team: i, g: Number(s.nums[i]), ans: Number(q.answer), q: String(q.question || "") });
        if (m.key === "pin" && s.pins[i] && q) { const km = QMB.kmBetween(s.pins[i]!, q) as number; S.km[i] += km; S.kmN[i]++;
          /* the furthest pin of the night, as with 2 teams (23 Nov, the owner) */
          if (km > (S.far?.km ?? 0)) S.far = { km, team: i, note: q.answer ? (q.place ? `${q.answer} (${q.place})` : String(q.answer)) : undefined }; }
      });
      /* What Do You See?: how fast each team's right buzzes came, all told (teams tied on pictures: the faster first) */
      if (m.key === "see") { m.fast = m.fast || n(s.teams.length); m.got = m.got || s.teams.map(() => []);
        pl.forEach((p, i) => { if (p === 1) { m.fast![i] += (s.ms || [])[i] ?? 20000; if (q?.photo) m.got![i].push(String(q.photo)); } }); }
      /* Don't Say the Same: each team's word (the list's spelling, if it's on the list), and whether it scored */
      if (m.key === "say" && q) { m.words = m.words || s.teams.map(() => []);
        s.typed.forEach((x, i) => { if (x != null && String(x).trim()) m.words![i].push({ w: String(listWord(x, q) ?? x).trim().slice(0, 40), ok: !!s.ok[i] }); }); }
      const first = pl.map((p, i) => (p === 1 ? i : -1)).filter((i) => i >= 0);
      /* (Guess the Flag and Closest To Wins: no line on the next one, as with 2 teams: the reveal's headline said it, 23 Nov, the owner; Guess the Map too, 24 Nov) */
      if (m.key !== "flag" && m.key !== "closest" && m.key !== "see" && m.key !== "pin" && m.key !== "airport" && m.key !== "map" && m.key !== "say" && m.key !== "dish" && m.key !== "fool") toast(s, !first.length ? "Nobody got it."
        : first.length === 1 ? (typedKey(m.key) ? `${s.teams[first[0]].name}, first right: +${pts[first[0]]}.` : `${s.teams[first[0]].name} take it: +${pts[first[0]]}.`) : `${first.length} teams share it: +${pts[first[0]]} each.`);
    }
    m.i++;
    if (m.i < m.qs.length) { if (m.key === "stakes") betPhase(s, now, t); else ask(s, now, t); return true; }
    /* Secret Stakes pays nothing more: its bets were the points (the summary shows what each team won or lost) */
    if (m.key === "stakes") { m.award = [...(m.net || [])]; m.places = placesBy((m.net || []).map((v) => -v)).map((p) => p ?? s.teams.length); s.screen = "summary"; s.step++; s.toast = null; return true; }
    /* the last go's message ("first right: +8") goes: next to the game's +10 it read as a contradiction (the reviewers, 31 Oct) */
    award(s, m); s.screen = "summary"; s.step++; s.toast = null; return true;
  }
  if (s.screen === "summary") {
    s.log.push(s.teams.map((x) => x.score));
    s.mi++; s.toast = null;
    /* the comeback: looked at once, when half the night's games are played and at least two are left. A team is in it
       when it's too far behind to catch up: its gap to the leader is more than COMEBACK_GAP of what it could still
       win back (a game can win back 1st place's points less last place's). Its three questions go in right here */
    if (s.cbQs && !s.cbDone) { const k = s.teams.length, G = s.losers ? s.losers.games + s.losers.rounds : s.minis.filter((x) => !extraGame(x.key)).length, left = G - s.mi;
      if (s.mi >= Math.ceil(G / 2)) { s.cbDone = true;
        const spread = PLACE_PTS[0] - PLACE_PTS[k - 1];   // (what one game can win back on the leader; the gap is never under two of them)
        /* (the room a team that makes it keeps under the teams that weren't playing for it: a game's worth, 4 points at least: 26 Nov) */
        const plan = left >= 2 ? QMB.comebackPlan(s.teams.map((x) => x.score), spread * left, QMB.COMEBACK_MIN_GAMES * spread, QMB.comebackRoom(spread)) as { teams: number[]; target: (number | null)[]; room: number } | null : null;
        if (plan) s.minis.splice(s.mi, 0, { key: "comeback", qs: s.cbQs, i: 0, wins: n(k), right: n(k), of: n(k), pts: n(k), only: [...plan.teams].sort((a, b) => s.teams[b].score - s.teams[a].score || a - b),
          cb: { target: plan.target, room: plan.room, before: s.teams.map((x) => x.score), out: s.teams.map(() => false) } }); } }
    /* the losers pick: no game queued, and picks still to make: the losing team picks the next one */
    if (s.losers && s.mi >= s.minis.length && losersOpen(s)) { losersAsk(s, now); return true; }
    /* the last game played and teams tied at the top: sudden death between them, with the questions held back */
    if (s.mi >= s.minis.length) { const top = Math.max(...s.teams.map((x) => x.score)), tied = s.teams.map((x, i) => (x.score === top ? i : -1)).filter((i) => i >= 0);
      if (tied.length > 1 && top > 0 && (s.spare || []).length) { const k = s.teams.length;
        s.minis.push({ key: "sudden", qs: s.spare, i: 0, wins: n(k), right: n(k), of: n(k), pts: n(k), only: tied }); s.spare = []; } }
    s.screen = s.mi < s.minis.length ? "intro" : "final"; s.step++; return true;
  }
  return false;
}
/* ---- THE LOSERS PICK, 3 to 8 teams (the 2-team rules: engine/core.js losersOffer and losersWho) ---- */
export const LOSERS_LAST_M: ManyKey[] = ["stakes"];
export function losersOfferM(s: StateM) {
  const L = s.losers!, games = L.log.filter((p) => p.key).length, rounds = L.log.filter((p) => p.theme).length;
  const left = { games: L.games - games, rounds: L.rounds - rounds }, last = left.games + left.rounds === 1;
  const had = new Set(L.log.map((p) => p.key || p.theme));
  let G = left.games > 0 ? L.offer.filter((k) => !had.has(k)) : [];
  const T = left.rounds > 0 ? L.themes.filter((t) => !had.has(t)) : [];
  const rest = G.filter((k) => !LOSERS_LAST_M.includes(k));
  if (!last && (rest.length || T.length)) G = rest;
  return { games: G, themes: T, left, last };
}
const losersOpen = (s: StateM) => { const O = losersOfferM(s); return O.games.length > 0 || O.themes.length > 0; };
/* last on the night's scores; tied, the team that has picked least; then one that didn't pick last; then the first */
export function losersWhoM(s: StateM) {
  const L = s.losers!, prev = L.log.length ? L.log[L.log.length - 1].team : -1;
  return s.teams.map((_, i) => i).sort((a, b) => (s.teams[a].score - s.teams[b].score) || (L.picks[a] - L.picks[b]) || (Number(a === prev) - Number(b === prev)) || (a - b))[0];
}
/* the pick screen: who picks, and their 30 seconds (none under the night's intro: they start at Let's go) */
export function losersAsk(s: StateM, now: number) {
  const L = s.losers!; L.team = L.log.length ? losersWhoM(s) : 0; L.picked = false;
  s.screen = "losersPick"; s.toast = null; s.step++;
  s.deadline = s.intro ? null : now + QMB.LOSERS_SECS * 1000; s.total = QMB.LOSERS_SECS; s.left = 0;
}
/* picked (the game is dealt and queued by the TV): the pick shown for a moment, then its intro */
export function losersShow(s: StateM, now: number, p: LosersM["log"][number]) {
  const L = s.losers!; L.log.push(p); L.picks[p.team]++; L.picked = true;
  s.screen = "losersPicked"; s.deadline = now + QMB.LOSERS_SHOW * 1000; s.total = QMB.LOSERS_SHOW; s.step++;
}

/* a game's result: its places (the tally, or Majority Rules' share right), paid by PLACE_PTS. A team that scored
   nothing in the game (no answer that placed, no right answer; Roulette's bullet can take it below 0) is last and
   gets the last place's points: 3 with 8 teams, 4 with 5, 6 with 3 (17 Nov, the owner: it used to get nothing, which
   made Roulette and What Do You See? pay less than the other games) */
export const gameVal = (m: MiniM, t: number) => (m.key === "majority" ? share(m, t) : m.pts[t]);
export function award(s: StateM, m: MiniM) {
  const val = s.teams.map((_, t) => gameVal(m, t));
  /* (What Do You See?: teams tied on points, the one whose right buzzes were faster all told goes first: the first
     to buzz wins, the owner, 12 Nov) */
  const pl = placesBy(val.map((v, t) => (v > 0 ? -v * 1e7 + (m.key === "see" ? m.fast?.[t] ?? 0 : 0) : null)));
  m.places = pl.map((p) => p ?? s.teams.length);
  m.award = pl.map((p) => PLACE_PTS[(p ?? s.teams.length) - 1] ?? 0);
  m.award.forEach((p, t) => { s.teams[t].score += p; });
}
/* the final order: score, then games won; places shared on a tie */
export function ranking(s: StateM): { team: number; place: number }[] {
  const order = s.teams.map((_, t) => t).sort((a, b) => s.teams[b].score - s.teams[a].score || a - b);
  let place = 0, last = -1;
  return order.map((t, i) => { if (s.teams[t].score !== last) { place = i + 1; last = s.teams[t].score; } return { team: t, place }; });
}
/* names in a sentence: "Lea", "Lea & Omar", "Lea, Dana & Omar" */
/* Majority Rules: who had the most right and who the least, over the game (said plainly here, the owner, 31 Oct:
   the wooden spoon is the end of the night's card) */
export const mrLine = (s: StateM): string => MAJ.whoLine(s.who);

/* ---- the end of the night (the two-team night's recap, for N teams): the award cards ---- */
export type AwardM = { t: string; who: string; team: number | null; note?: string; spoon?: boolean };
export function recapMany(s: StateM): AwardM[] {
  /* which and in what order: lib/awards.ts (one list for every setup, the owner's, 30 Nov): up to 4 good ones and up to 4
     cheeky ones, 8 at most */
  const S = s.stats, T = s.teams, k = T.length, nm = (t: number) => T[t].name, C: Cand[] = [], mi = (key: ManyKey) => s.minis.find((m) => m.key === key);
  let t: number | null;
  /* the winner: back from the dead (the furthest behind the leader after a game, on their own: not by making the
     comeback), and down to the wire (by a point, or in sudden death) */
  const sc = T.map((x) => x.score), w = topOf(sc);
  if (w != null) {
    const cb = mi("comeback");
    if (!cb?.cb?.made?.[w]) { let d = 0; for (const L of s.log.slice(1)) { const x = Math.max(...L) - L[w]; if (x > d && L[w] === Math.min(...L)) d = x; }
      if (d >= 5) C.push({ p: 10, t: "Back from the dead", who: `${nm(w)}, last and ${d} points behind`, team: w }); }
    const second = Math.max(...sc.filter((_, i) => i !== w));
    if (mi("sudden")) C.push({ p: 20, t: "Down to the wire", who: "Settled in sudden death", team: w });
    else if (sc[w] - second === 1) C.push({ p: 20, t: "Down to the wire", who: "Won by a single point", team: w });
  }
  if ((t = topOf(S.firsts, 2)) != null) C.push({ p: 200, t: "Most questions won", who: `${nm(t)}, ${S.firsts[t]}`, team: t });
  if ((t = topOf(S.seconds, 2)) != null && t !== topOf(S.firsts, 2)) C.push({ p: 210, t: "Always the bridesmaid", who: `${nm(t)}, 2nd on ${S.seconds[t]} question${S.seconds[t] === 1 ? "" : "s"}`, team: t });
  if ((t = topOf(S.best, 3)) != null) C.push({ p: 220, t: "Hot streak", who: `${nm(t)}, ${S.best[t]} in a row`, team: t });
  if (mi("flag") && (t = topOf(S.fastest, 2)) != null) C.push({ p: 130, t: "Fastest fingers, Guess the Flag", who: `${nm(t)}, first right ${S.fastest[t]} times`, team: t });
  const pin = mi("pin");
  if (pin) {
    const legs = pin.qs.length, avg = T.map((_, i) => (S.kmN[i] >= Math.ceil(legs / 2) ? S.km[i] / S.kmN[i] : Infinity));
    const lo = Math.min(...avg); if (Number.isFinite(lo) && avg.filter((x) => x === lo).length === 1) { t = avg.indexOf(lo); C.push({ p: 40, t: "Best aim, Drop the Pin", who: `${nm(t)}, ${lo < 1 ? "under 1 km" : Math.round(lo).toLocaleString("en") + " km"} off on average`, team: t }); }
    const f = S.far; if (f && f.km >= 500) C.push({ p: 30, spoon: true, t: "Furthest pin", who: `${nm(f.team)}, ${Math.round(f.km).toLocaleString("en")} km off`, team: f.team });   // (the team only, not the landmark: 30 Nov, the owner)
  }
  /* Closest To Wins: Bullseye, the wildest guess, Go Back to School (its lowest score) */
  const cl = mi("closest");
  if (cl) { C.push(...closestAwards(S.guesses || [], nm)); if (cl.i >= cl.qs.length) C.push(...schoolAward(cl.pts, nm, (n) => `${n} point${n === 1 ? "" : "s"}`)); }
  /* Russian Roulette (the laps played), Secret Stakes, Fool Me Twice */
  const rr = mi("roulette");
  if (rr) C.push(...bulletAward((rr.qs.slice(0, rr.i) as unknown as { draw?: number[]; bullet?: number; ok?: boolean[] }[]).filter((l) => l.draw && l.ok).map((l) => ({ hit: l.draw!.indexOf(l.bullet ?? -1), ok: l.ok! })), k, nm));
  const sk = mi("stakes"); if (sk?.log) C.push(...stakesAwards(sk.log, k, nm));
  const fo = mi("fool"); if (fo?.foolLog?.length) C.push(...foolAwards(foolSum(fo.foolLog, k), nm));
  /* one for each game played */
  for (const key of ["map", "airport", "say", "dish", "see"] as ManyKey[]) { const m = mi(key); if (m) C.push(...gameAward(key, m.wins, nm)); }
  /* Majority Rules' players, one by one: the sharpest and the least right (the words: lib/minis/majority.ts, every setup) */
  const M = MAJ.awards(s.who);
  if (M) C.push({ p: 80, ...M.sharp }, { p: 10, ...M.spoon });
  return pickAwards(C);
}
