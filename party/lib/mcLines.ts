/* THE MC (1 Dec, the owner: Imad retires; the MC speaks, in one voice, Sadachbia). Which of the MC's lines go with each
   moment of the game (data/voice/mc-lines.json says when each plays and how it's voiced; docs/VOICE.md). Only lines
   with a sound file are used (lib/mcMade.ts), so a moment whose lines aren't made yet stays quiet, and a new batch of
   lines joins by itself once `node scripts/mc-made.mjs` has run. Never the same line twice in a night until a
   moment's lines run out. */
import { MC_MADE } from "./mcMade";

const P = (...ids: string[]) => ids.map((x) => "mc-" + x);
export const MC_POOLS: Record<string, string[]> = {
  /* ("Are you ready to Quiz Me, Baby?!" is the kick-off show's, components/Kickoff.tsx: not one of the welcomes) */
  start: P("welcome-to-quiz-me-baby", "welcome-welcome-welcome-phones-up-brains", "ladies-and-gentlemen-phones-charged-drin",
    "friendships-may-end-tonight-that-s-fine", "i-ve-seen-the-questions-some-of-you-are"),
  lobby: P("choose-your-team-wisely-sit-next-to-some", "find-yourself-a-nerd-trust-me-you-ll-nee", "get-on-the-team-with-the-geek-looks-don",
    "still-picking-teams-the-questions-aren-t", "grab-your-phone-and-join-a-team", "pick-your-mascot-it-might-be-the-only-th"),
  lobbyName: P("don-t-forget-to-choose-your-team-name-ma"),
  lobbyCaptains: P("captains-be-ready-your-team-is-counting"),
  lastRound: P("the-last-round"),
  correct: P("yes-take-a-bow", "correct-somebody-s-been-reading", "nailed-it-frame-that-answer", "ding-ding-ding", "correct-mama-would-be-proud", "that-s-the-one-smooth-very-smooth"),
  wrong: P("oh-no-no-no-no", "wrong-but-said-with-such-confidence", "that-s-a-choice", "incorrect-somebody-s-teacher-is-crying-s",
    "wrong-you-need-to-go-back-to-school", "hmm-no-hard-no"),
  /* now and then after a wrong answer, any game */
  roast: P("oh-that-s-embarrassing", "somebody-call-their-parents", "i-m-not-angry-i-m-just-disappointed", "who-taught-you-that-get-a-refund", "that-answer-should-be-illegal"),
  ten: P("ten-seconds"),
  timeup: P("time-the-clock-waits-for-no-one-especial", "too-slow", "time-s-up-somewhere-a-snail-is-laughing"),
  nobody: P("nobody-not-one-the-question-wins", "nobody-got-it-everybody-loses-wonderful", "wow-total-silence-beautiful"),
  everybody: P("everybody-got-it-look-at-you-all-geniuse", "too-easy-the-next-one-s-going-to-hurt"),
  steal: P("steal-time", "the-door-is-open-walk-right-in"),
  stolen: P("stolen-daylight-robbery", "thief-brilliant-brilliant-thief"),
  nosteal: P("missed-the-steal-the-point-floats-away-i"),
  lead: P("plot-twist-new-leaders", "oh-the-tables-have-turned"),
  close: P("it-s-tight-nobody-breathe", "neck-and-neck-my-heart-can-t-take-this"),
  level: P("tied-it-s-anybody-s-night"),
  big: P("that-s-not-a-gap-that-s-a-canyon"),
  miniwin: P("game-over-did-that-hurt-it-looked-like-i"),
  massacre: P("that-s-a-massacre"),
  /* the comeback's announcement opens with it (it left the screen: the owner, 2 Dec) */
  comeback: P("okay-we-can-now-call-this-a-massacre-som"),
  minitie: P("tied-points-for-everyone-glory-for-nobod"),
  lastPlace: P("last-place-somebody-bring-them-a-tissue", "at-the-bottom-of-the-table-enjoying-the", "don-t-look-at-the-scores-seriously-don-t", "last-place-but-first-place-in-our-hearts"),
  lastPlaceMany: P("some-teams-are-climbing-some-teams-are-j"),
  sudden: P("sudden-death-one-question-one-winner-one", "tied-first-right-answer-wins-it-all-no-p"),
  /* (sudden death's next questions: the opening line only on the first, 4 Dec, the owner) */
  suddenAgain: P("still-tied-another-question"),
  final: P("champions-unbearable-champions", "congratulations-you-proud-geek", "victory-somebody-tell-the-neighbours"),
  finaltie: P("a-draw-everybody-wins-nobody-wins"),
  losers: P("you-were-great-not-good-enough-but-great"),
  goodnight: P("thank-you-for-playing-quiz-me-baby-good"),
  go: P("let-s-go"),
};
const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three", "twenty-four"];
/* "Round three!", when that round's line is made. The night's last game: nothing here, the last round's moment says
   "The last round!" (components/LastRound.tsx, 2 Dec, the owner's pick); a last round of questions with a mini-game
   still to come after it is just its number */
export const roundLine = (n: number, lastGame: boolean) => (lastGame ? null : MC_MADE["mc-round-" + WORDS[n - 1]] ? "mc-round-" + WORDS[n - 1] : null);
export const mcText = (id: string) => MC_MADE[id] ?? "";
/* the next line for a moment: one not said yet tonight (all said, they start again), at random; seen() keeps the ones said */
export function nextMc(m: string, seen: () => string[], rnd: () => number): string | null {
  const pool = (MC_POOLS[m] || []).filter((x) => MC_MADE[x]);
  if (!pool.length) return null;
  const said = seen();
  let free = pool.filter((x) => !said.includes(x));
  if (!free.length) { said.splice(0, said.length, ...said.filter((x) => !pool.includes(x))); free = pool; }
  const x = free[Math.floor(rnd() * free.length)];
  said.push(x);
  return x;
}
