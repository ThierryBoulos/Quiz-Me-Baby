/* What the TV publishes for the phones. The TV holds the whole game; the
   phones only ever get this view of it — and the answer goes in a separate
   row only the host can read (Supabase row-level security). */
export type Team = { name: string; score: number; ll: { friend: boolean; dip: boolean; dbl: boolean } };
export type Two<T> = [T, T];
/* the four sound switches (Settings, Sound), as the screen playing the game's sound has them */
export type SoundSwitches = { mc: boolean; sound: boolean; tick: boolean; music: boolean };
/* as the TV has them, for the phones' Sound tab: the four switches and the sounds-and-music slider (fx, 0 to 1) */
export type SoundNow = SoundSwitches & { fx?: number };
export const SOUND_KEYS = ["mc", "sound", "tick", "music"] as const;
export type MiniKey = "closest" | "flag" | "dish" | "map" | "auction" | "saysame" | "pin" | "airport" | "majority" | "roulette" | "battle" | "stakes" | "see" | "fool";
/* a spot on the earth (Drop the Pin), in degrees */
export type LatLon = { lat: number; lon: number };
import type { MrLog } from "./minis/majority";
import { QMB } from "./engine";
import type { RrPub } from "./roulette";
import type { FoolPub, FoolSum } from "./fool";
import type { SkPub } from "./stakes";
import type { SePub } from "./see";
import type { Reaction } from "./react";
export type Pub = {
  clk?: number;                   // the TV's clock against the server's, ms (16 Nov): phones count down to the same second
  noLl?: boolean;                 // lifelines off for the night (Setup, the owner, 15 Nov): none shown, Double Points too
  step: number;                   // bumps on every host move and screen change; host taps carry it so stale ones are refused
  screen: string;                 // roundIntro | ask | steal | answer | roundScore | sudden | final | miniIntro | miniQ | closestReveal | miniSummary | flag… | dish…
  qid?: string;                   // the question on screen now — suggestions are filed under it
  r: number; N: number; theme?: string;
  level?: string;                 // the question's level, its poster's rating on the TV (easy | medium | hard | expert: 28 Nov)
  turn?: 0 | 1;                   // the team answering (or stealing) now
  first?: 0 | 1;                  // who answers first this round
  question?: string;              // never set for flags or dishes: there the question IS the answer
  deadline?: number | null;       // ms since epoch when the clock runs out; null = paused/none
  left?: number;                  // seconds left when paused
  timeUp?: boolean;
  dbl?: Two<boolean>;
  llUsed?: Two<string[]>;
  teams: Two<Team>;
  sent?: Two<boolean>;            // which captains have sent an answer for this question
  buzz?: 0 | 1 | null;            // who buzzed (dish, sudden death)
  reacts?: Reaction[];            // the room's reactions on a game's result, while they're up (lib/react.ts)
  by?: string | null;             // ...and who on that team hit BUZZ (the Cocktail or Dish, the Airport: any player can, 29 Nov)
  out?: Two<boolean>;             // who is out of this one (dish, sudden death)
  result?: { answer: string; notes?: string; correct: boolean; stolen: boolean; by: 0 | 1 | null; pts: number; typed?: Two<string[] | null>; owner?: 0 | 1 };
  roundPts?: Two<number>;
  lifeline?: { key: string; team: 0 | 1; deadline: number | null; left?: number; wait?: boolean } | null;   // left: Call a Friend paused with this many seconds to go; wait: the call not started yet
  /* (buzz: with a host, the buzzer, as the Cocktail or Dish: 2 Dec, the owner; typeBy: when the team that buzzed runs
     out of time to type it) */
  sudden?: { ready: boolean; shown: boolean; n: number; answer?: string; buzz?: boolean; typeBy?: number | null } | null;
  mini?: { key: MiniKey; title: string; leg: number; of: number; wins: Two<number>; pts: number; kinds?: string; tie?: boolean; fun?: boolean;
    pct?: boolean };   // pct: the wins are each team's share of right answers, in percent (Majority Rules)
  /* a mini-game won with legs to spare: keep playing for fun, or stop here (screen "decided") */
  decided?: { key: MiniKey; title: string; winner: 0 | 1; spare: number; pts: number };
  /* the app's calls on this screen (answer card, reveals, Battle review), and one being contested:
     with no host the other captain agrees or not before `until` (then the call stands); with a host, the host decides */
  calls?: { id: string; team: 0 | 1; text: string; ok: boolean; done?: boolean; note?: string; answer?: string; changed?: boolean; skipped?: boolean; aloud?: boolean }[];
  contest?: { id: string; by: 0 | 1; team: 0 | 1; text: string; ok: boolean; until: number } | null;
  /* no host: a captain's request (new total scores a–b, or a new question: what = "flag", "landmark"…) the other
     captain agrees to before `until`, or nothing changes */
  agree?: { id: number; kind: "score" | "swap" | "skip"; team: 0 | 1; until: number; a?: number; b?: number; what?: string } | null;
  /* (1 Dec, the owner) the game on now can be skipped (its name: "Guess the Flag", "Round 3"); the TV's four sound
     switches as they are, for the host's and Team A's captain's phones */
  skip?: string;
  snd?: SoundNow;
  /* with a host: what the captain typed (never the answer), so the host's phone shows it the moment it lands */
  said?: Two<string[] | null>;
  /* the buzzer with a host (2 Dec, the owner): the host's call on what a team said out loud with nothing typed (false:
     "Wrong answer" where its typed answer would be; true: the right answer went in as theirs) */
  heard?: Two<boolean | null>;
  missed?: { said: string[] | null };   // the steal: what the first team said (null: no answer in time), every setup (30 Nov, option A)
  /* pictures coming up next (flags under their public/fx names, map ids, landmark photos), fetched ahead so they show at once */
  preload?: { flags?: string[]; maps?: string[]; pins?: string[]; sees?: string[]; world?: boolean };
  /* the end of the night: a short story of it, shown after the confetti */
  recap?: { margin: number; sudden: boolean; leadChanges: number; steals: Two<number>; minis: Two<number>; best?: { title: string; team: 0 | 1; legs: Two<number> };
    chart?: Two<number>[]; awards?: { t: string; who: string; team?: 0 | 1 | null; note?: string; spoon?: boolean }[];   // the scores through the night; the awards (29 Oct)
    /* the night by its parts (R1, R2…, each mini-game by name, sudden death) and the scores in each, for the end chart's X axis (30 Oct) */
    segs?: { label: string; pts: Two<number>[] }[] };
  flag?: string;                  // the flag's file name (flags/<flag>.svg)
  /* Drop the Pin: the landmark's photo (pins/<photo>.jpg, a name that says nothing) and its credit, never its name.
     At the reveal: where it is, both pins, how far off */
  pin?: { photo: string; credit: string; licence: string;
    reveal?: { at: LatLon; name: string; place: string; pins: Two<LatLon | null>; km: Two<number | null> } };
  /* Guess the Airport: its departures board (time, status, destination, flight, gate); at the reveal, its code and city */
  airport?: { title: string; board: string[][]; code?: string; city?: string; typeBy?: number | null };   // (typeBy: the buzzer's seconds to type, 29 Nov)
  roulette?: RrPub;                     // Russian Roulette: the barrel, each team's chamber and question (what's behind them at the reveal)
  fool?: FoolPub;                       // Fool Me Twice: the fact, who has written and picked, the answers, the reveal
  see?: SePub;                          // What Do You See?: the picture and how it clears; at the reveal, what it was and who got it
  losers?: import("./losers").LosersPub;   // the losers pick (30 Nov): who picks, what's left on the menu, the pick
  comeback?: import("./comeback").ComebackPub;   // The Comeback (17 Nov): who plays for it, the question on, the result
  stakes?: SkPub;                       // Secret Stakes: the round's themes, what a bet is worth, who has bet; each team's question; the reveal
  /* Majority Rules: every player answers. The join screen: each team's list (who's on the game screen, who's been
     taken off), and with no host a captain asking to take an absent teammate off (the other captain agrees).
     Then, the list fixed: the names on it, the four answers, how many have answered, and at the reveal how
     each team answered; the running totals. */
  mrLog?: MrLog;                                  // Majority Rules: who said what, the questions so far (the host's table, 30 Nov)
  majority?: {
    list?: { name: string; team: 0 | 1; here: boolean; out?: boolean }[];
    ask?: { name: string; team: 0 | 1; until: number } | null;
    on?: string[]; options?: string[]; n?: Two<number>; answered?: Two<number>;
    off?: { name: string; why: "off" | "back" }[];    // after Start: on the list, not counted on this question, and why
    reveal?: { answer: string; counts: Two<number>[]; right: Two<number>; notes?: string };
    totals?: { right: Two<number>; of: Two<number> };
  };
  dish?: { kind: string; ings: string[]; n: number; late?: 0 | 1 | null;   // late: the team whose 10 s to type ran out
    typeBy?: number | null };   // the buzzer's own clock to type it (the TV's time), while they haven't
  /* ok: the verdict that stands now; app: what the app said first (the "App suggests" tag) */
  reveal?: { answer: string; typed?: Two<string[] | null>; guesses?: Two<number | null>; ok?: Two<boolean | null>; app?: Two<boolean | null>; w: 0 | 1 | "tie" | "none" | null;
    offList?: Two<boolean>; notes?: string };   // notes: Closest To Wins' word on the answer. offList: Say the Same: an answer that isn't a real answer to the prompt (it counts as SAID IT)
  summary?: { wins: Two<number>; winner: 0 | 1 | null; needsHost: boolean; note: string; award?: Two<number>;
    who?: string;   // Majority Rules: the players with the most and the fewest right (29 Oct)
    spins?: number[][];   // Russian Roulette: each team's points spin by spin (its barrel at the result)
    got?: string[][];   // What Do You See?: the pictures each team took (its pile at the result)
    words?: { w: string; ok: boolean }[][];   // Don't Say the Same: each team's words, scored or not (its pile of word cards at the result)
    fool?: FoolSum;   // Fool Me Twice: the pens' points fact by fact, and the awards' numbers
  };
  winner?: 0 | 1 | null;
  toast?: { id: number; text: string } | null;
  /* no host: what a captain sent, the app's verdict, and how long the other captain has to change the call */
  pending?: { team: 0 | 1; text: string; v: boolean; until: number } | null;
  map?: { id: string; reveal: boolean; hint?: string; title?: string; rev?: string };   // rev: the reveal drawing's file, at the reveal
  auction?: { cat: string; notes?: string; bid: number; by: 0 | 1 | null; turn: 0 | 1; count: number; leg: number; n: number; wins: Two<number>; bids?: Two<number | null>;
    last?: { bid: number; by: 0 | 1; count: number; made: boolean; won: 0 | 1 }; winner?: 0 | 1 | null; award?: Two<number>;
    lots?: (0 | 1)[];   // at the result: who took each leg, in order (the auction house: components/AuctionHouse.tsx, 3 Dec)
    countedBy?: string };   // who taps +1 while the bidder names them (the host, or with no host the other captain)
  battle?: { cap: 0 | 1; i: number; n: number; score: Two<number>; last?: { answer: string; got: boolean | null } | null;
    tb?: number; winner?: 0 | 1 | null; note?: string; award?: Two<number>;
    half?: { said: string; got: boolean; answer: string }[];   // half: at the handoff, the first captain's every answer
    predict?: string;   // at the summary: the players who called their captain's score (29 Oct)
    marks?: [(boolean | null)[], (boolean | null)[]] };   // at the summary: each captain's calls, in order (the pirate ship: components/PirateShip.tsx, 4 Dec)
  now?: number;                  // the TV's own clock when this went out (the phones' clocks follow it; at is an ordering stamp)
  pausedBy?: string;             // who paused ("The host", or a captain's name)
  skipHostQ?: boolean;           // a Know the Host answer, the host away 20 s: either captain can skip it (no points)
  saidLate?: 0 | 1;              // with a host: the team whose answer came in after time's up
  autoAt?: number | null;         // no host: when this screen moves on by itself
  pips?: { kind: "std" | "mini"; state: "now" | "done" | "todo" }[];   // the night's progress, for the tracker
  captains?: [string | null, string | null];
  tMini?: number;
  /* the house timers (Settings, on the TV), for the rules shown on every screen */
  timers?: { question: number; steal: number; friend: number; contest: number; sudden: number; mini: number; flag: number; map: number; say: number;
    auction: number; dishStep: number; dishType: number; battleHost: number; battleTyped: number; pin: number; airport: number; majority: number ; roulette?: number; stakesPick?: number; stakesQ?: number; see?: number; foolWrite?: number; foolPick?: number };
  paused?: boolean;          // the clock was paused: the question is hidden until it restarts
  showing?: boolean;         // one of the night's moments is playing on the TV (or the phone running the game): Next waits (lib/showHold.ts)
  lead?: 0 | 1;              // no host: the captain who starts and moves the night on (Team A's, or B's)
  nextBy?: string;           // no host: whose Start or Next the room is waiting for
  nextOpenAt?: number;       // ...and from when the other captain may tap it too
  nextOther?: string | null; // that other captain
  intro?: import("./intro").IntroPub;   // the night's intro, before the first round (until Let's go)
  mc?: { id: number; lines: string[]; at?: number };   // (at: when they were picked) the MC's latest lines (lib/mcLines.ts), said by the TV or the phone running the game
  fire?: Two<boolean>;
  mrFire?: { name: string; n: number }[];   // Majority Rules: players right ten (or more) in a row            // on fire: three right in a row in the rounds, four legs in a row in a mini-game (29 Oct)
  glow?: 0 | 1 | null;            // between questions: a soft glow in the leader's colour; never during a question
  at?: number;               // the TV's clock when this was published (phones correct their own clock with it)
  /* per phone, its last few taps the TV has dealt with (tag → "+" taken, else why not, "-" if nothing to say):
     a few, not one, as two quick taps can reach the TV the other way round */
  ack?: Record<string, Record<string, string>>;
  tvAway?: boolean;          // the TV's screen is asleep or hidden: everything is paused until it's back
  hostGone?: { name: string | null; since: number; openAt: number } | null;   // (8 Nov) a night that started with a host: the host gone quiet (TV time)
  /* phones that left the game screen during a question (another app or tab): name, team, how long (null: still away) */
  flags?: { id: number; name: string; team: 0 | 1 | null; label: string; qid?: string; ms: number | null; kind?: "away" | "paste" }[];                 // Closest To Wins clock, for its rules
  exit?: boolean;            // the night is over and someone tapped Exit: every screen goes home
  mode: "host" | "nohost";
};
/* host only: the answer, and what the captains typed with the app's opinion */
export type Secret = { qid?: string; step?: number; answer?: string; notes?: string; accept?: string[]; typed?: Two<string[] | null>; match?: Two<boolean | null>; guesses?: Two<number | null>; you?: boolean;
  answers?: Two<string>;                // Russian Roulette: each team's own question's answer
  lies?: Two<string | null>;            // Fool Me Twice: each team's lie as it comes in (the host's phone only: 25 Nov)
  lobby?: TvShare };
/* In the lobby, what the TV shares with the host's phone: its settings, its own questions, how many it has played */
/* (draft: the host's lobby setup, kept on the TV for the next host's phone: lib/setupDraft.ts) */
export type TvShare = { settings: import("./settings").Settings; custom: import("./engine").Q[]; played: number; thin?: Thin[]; draft?: unknown };
/* a game type nearly out of unplayed questions: left of need (standard rounds: themes with two rounds' worth left, of how many) */
export type Thin = { key: "standard" | MiniKey; left: number; need?: number; of?: number };
/* what the note says about each */
export function thinLine(t: Thin): string {
  if (t.key === "standard") return `Standard Trivia: ${t.left} of ${t.of} themes have two rounds of new questions left`;
  if (t.key === "stakes") return `${MINI_TITLES.stakes}: ${t.left} ${t.left === 1 ? "theme has" : "themes have"} new questions at every level left, a game shows ${t.need}`;
  if (t.key === "see") return `${MINI_TITLES.see}: ${t.left} new ${t.left === 1 ? "picture" : "pictures"} left, a game shows ${t.need}`;
  return `${MINI_TITLES[t.key]}: ${t.left} new ${t.left === 1 ? "question" : "questions"} left, a game plays ${t.need}`;
}

/* tied at the end of a mini-game: the host (with no host, the lead captain) picks "One more" or "A point each" */
export const TIE_SCREENS = ["miniTie", "sayTie", "flagTie", "dishTie", "mapTie", "pinTie", "airportTie", "majorityTie", "rouletteTie", "seeTie", "foolTie", "battleLevel"];
/* a mini-game can't be lost any more, with legs still to play: the same people choose — keep playing for fun, or stop here */
export const DECIDED = "decided";
export const MINI_TITLES: Record<MiniKey, string> = { closest: "Closest To Wins", flag: "Guess the Flag", dish: "Guess the Cocktail or Dish", map: "Guess the Map", auction: "The Auction", saysame: "Don't Say the Same as Me",
  pin: "Drop the Pin", airport: "Guess the Airport", majority: "Majority Rules", roulette: "Russian Roulette", battle: "Battle of the Captains", stakes: "Secret Stakes", see: "What Do You See?", fool: "Fool Me Twice" };
/* 28 Oct, motion on the TV. The drumroll (answer, dish, auction leg) hits at 0.82 s: the answer, the calls and
   the right/wrong chime land on that hit, not before it. The points then fly up to the score: from the line that
   says "+2" (it shows FLY_AT after the screen comes up), FLY_MS in the air; the point chime plays as they land. */
export const BEAT_SCREENS = ["answer", "suddenMiss", "dishReveal", "auctionLeg"];
/* sudden death, a question nobody got: what its answer's screen says under it, every setup (the 3-8 team words) */
export const SD_MISS = "Nobody got it: another one";
export const BEAT_MS = 820;
export const FLY_MS = 650;
/* (a game's result: once its picture has revealed both teams and the line under it is in, 31 Oct) */
export const flyAt = (screen: string) => (BEAT_SCREENS.includes(screen) ? BEAT_MS + 600 : /Summary$|^auctionResult$/.test(screen) ? 1900 : 0);
export const T_CLOSEST = 60, T_FLAG = 15, DISH_STEP = 3, DISH_LAST = 8, T_MAP = 60, T_AUCTION = 30, T_PIN = 45, T_AIRPORT = 30, T_MAJORITY = 15;
export const T_SAY = 20, T_BATTLE_HOST = 7, T_BATTLE_TYPED = 15;
/* no host: the other captain has this long to give a point the app called WRONG (a RIGHT always stands) */
/* T_OVERRULE: no host, how long a captain has to answer the other captain's contest before the app's call stands */
export const T_OVERRULE = 15, T_SUDDEN_BUZZ = 30;
/* no host: if the lead captain hasn't tapped Next after this long, the other captain can */
export const T_NEXT_FALLBACK = 20;
/* no host: how long the other captain has to agree to a request (new scores, a new question); no answer: nothing changes */
export const T_AGREE = 20;
/* a captain whose phone has been gone this long hands over to a teammate who's still here */
export const T_AWAY = 60;
/* in the lobby: a captain silent this long shows as away on the TV, and a teammate can take the armband */
export const T_LOBBY_AWAY = 30;
/* Guess the Cocktail or Dish: after a buzz, this long to type it (no clock shown); then it's wrong */
export const T_DISH_TYPE = 10;
/* A clock closes this long after it shows 0, unseen: an answer sent at "1 s left" is still on its way
   when the TV's clock hits zero (phone to server to TV), and it counts. */
export const T_GRACE_MS = 1000;
/* the Auction: nobody names more than this in the time (and a typo can't bid 999) */
export const MAX_BID = 100;
/* Party plays some mini-games shorter than Classic (the shared engine keeps Classic's lengths) */
export const PARTY_LEGS: Partial<Record<MiniKey, number>> = { closest: 5, saysame: 6, dish: 5 };   // (Don't Say the Same: best of 6 in every setup, 24 Nov, the owner)

/* A name inside a sentence, isolated, so a right-to-left name (Arabic) doesn't drag the
   punctuation around it out of order: "(Abdulrahman) left the screen" stays in order. */
export const iso = (name: string) => "\u2068" + name + "\u2069";
/* Closest To Wins: how far a guess is from the answer, without the computer's rounding noise
   (361.6 − 281 is 80.60000000000002 to it: that's 80.6, and two guesses as far off are tied) */
export const offBy = (guess: number, answer: number): number => QMB.closestOff(guess, answer);   // (the engine's, every setup: 27 Nov, the merge)
/* Drop the Pin: how far off, as people say it: "under 1 km", "14 km", "1,112 km" */
export const showKm = (km: number) => (km < 1 ? "under 1 km" : `${Math.round(km).toLocaleString("en-GB")} km`);
/* a number as people read it: 1,500,000 · 80.6 */
export const showNum = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 6 });

/* a team's name in a sentence (the 4 Nov audit, 3.15): its own, with "s’" after a plural ("the Owls’ captain", not
   "Owls's"); and team names take plural verbs ("Owls answer first", "The Quizzicals take it") */
/* (possEnd: just the ending, for a name drawn in its own colour: <b>Lions</b>{possEnd("Lions")} captain: 26 Nov, about
   twenty messages still wrote ’s by hand, "Lions’s captain") */
export const possEnd = (name: string) => (/s$/i.test(name.replace(/[\u2066-\u2069]/g, "").trim()) ? "’" : "’s");
export const poss = (name: string) => name + possEnd(name);
/* the pictures coming up, fetched ahead on every screen (the whole deck at the intro): every setup (23 Nov: the 3-8
   night fetched none, so a flag could come up late) */
export type Preload = { flags?: string[]; maps?: string[]; pins?: string[]; sees?: string[]; world?: boolean };
export function preloadOf(key: string, qs: { flag?: string; id?: string; photo?: string }[], i: number, intro: boolean): Preload | undefined {
  const next = (n: number) => qs.slice(i, intro ? undefined : i + n);
  if (key === "flag") return { flags: next(3).map((x) => x.flag).filter(Boolean) as string[] };
  if (key === "map") return { maps: next(2).map((x) => x.id).filter(Boolean) as string[] };
  /* Drop the Pin: the photos, and the world map itself (big: from the intro on) */
  if (key === "pin") return { pins: next(2).map((x) => x.photo).filter(Boolean) as string[], world: true };
  /* What Do You See?: the next two pictures (the TV fetches its size, a phone its own) */
  if (key === "see") return { sees: qs.slice(i, i + 2).map((x) => x.photo).filter(Boolean) as string[] };
  return undefined;
}
/* (each game's lines, Guess the Flag, Closest To Wins, Drop the Pin, Guess the Airport: lib/minis/, the game's one copy) */

/* a question's level, for its poster's rating (tonight's bill, 28 Nov): one of the four, or nothing (a host's own
   question may have none) */
const QUESTION_LEVELS = ["easy", "medium", "hard", "expert"];
export const levelOf = (v: unknown): string | undefined => (typeof v === "string" && QUESTION_LEVELS.includes(v) ? v : undefined);
