/* Everything the TV holds about the night, beside the engine's own game object (g):
   the screen and its clocks, what each captain sent, pending calls, pop-ups. The
   TV saves most of it on this laptop (see SAVED) so a reload carries on. */
import type { Bank, Q } from "../engine";
import type { LatLon, MiniKey, Pub, Two } from "../game";
import type { G, PKind } from "./rules";
import type { Reaction } from "../react";

export const newState = () => ({
  /* the room's reactions on a game's result (lib/react.ts): never saved, they're over in seconds */
  rx: { key: "", n: {} as Record<string, number>, list: [] as Reaction[], seq: 0 },
  ack: {} as Record<string, Record<string, string>>,     // per phone: the last taps dealt with (see Pub.ack)
  bidTurn: { key: "", at: 0 },                       // the Auction: whose bid it is, since when (an absent captain passes)
  showing: false,                                     // one of the night's moments is playing on this screen (lib/showHold.ts)
  g: null as G, nohost: false, screen: "", step: 0, deadline: null as number | null, left: 0, timeUp: false, total: 0,
  lifeline: null as Pub["lifeline"], toast: null as Pub["toast"], toastN: 0, bank: null as Bank | null,
  decided: null as null | { key: MiniKey; winner: 0 | 1; spare: number },   // the "decided" screen: which mini-game
  /* a call being contested (an answer card, a reveal, the Battle review): the other captain (or the host) decides */
  contest: null as null | { id: string; by: 0 | 1; team: 0 | 1; text: string; ok: boolean; until: number; hold?: number },   // hold: a clock stopped meanwhile (ms left)
  contested: [] as string[],                       // calls on this screen already looked at (once each)
  legLog: [] as { team: 0 | 1; text: string; ok: boolean; aloud?: boolean }[],   // Guess the Cocktail or Dish: this leg's answers, in order, with their calls (aloud: said out loud, the host's call)
  /* sudden death / the Battle tie-breaker: this question's answers so far, and the last question decided
     (its calls can be contested on the next screen: the final, the Battle's summary, or the next question) */
  sdCur: [] as { team: 0 | 1; text: string; ok: boolean; aloud?: boolean }[], sdQ: 0,         // (sdQ: which question sdCur is for)
  sdLog: null as null | { kind: "sudden" | "battleTie"; calls: { team: 0 | 1; text: string; ok: boolean; aloud?: boolean }[] },
  offList: [false, false] as Two<boolean>,                                   // Say the Same: not a real answer to the prompt
  qkeys: {} as Record<string, number>,                                        // real question id → the number the phones see
  scoreLog: [] as Two<number>[],
  /* the parts of the night as they came (R1, R2…, each mini-game, sudden death) and where each starts in scoreLog: the end chart's X axis */
  segLog: [] as { label: string; at: number }[],
  streak: [0, 0] as Two<number>,                                              // legs taken in a row, this mini-game (on fire at four)
  fireWas: [false, false] as Two<boolean>,                                    // so the flame is announced once each time it lights
  typed: [null, null] as Two<string[] | null>,       // what each captain sent for the question on screen
  drafts: [null, null] as Two<null | { k: string; texts: string[]; n: string; pin?: LatLon | null; by?: string; seq?: number; at?: number }>,   // ...and what each has typed (or pinned) but not sent (taken at time-up)
  guesses: [null, null] as Two<number | null>,       // Closest To Wins
  pins: [null, null] as Two<LatLon | null>,          // Drop the Pin: each captain's pin, locked in
  /* Majority Rules: the teams' lists, fixed at Start (a seat is its name: a phone that rejoins keeps it);
     on the join screen, who has been taken off and who's on the game screen, and a captain's request to
     take someone off; then every answer to the question on screen, by name */
  /* (off: not counted on the question up: taken off during the game, or out of the room when it was asked) */
  mrList: null as null | { name: string; uid: string; team: 0 | 1; off?: boolean }[],
  mrOff: [] as string[], mrAway: [] as string[],   // after Start: taken off by the host (or both captains), and gone from the room
  mrOut: [] as string[], mrHere: [] as string[], mrGone: [] as string[],
  mrAsk: null as null | { name: string; team: 0 | 1; until: number },
  votes: {} as Record<string, string>,
  /* the Battle: each player's call on their captain's score, by phone (29 Oct) */
  predict: {} as Record<string, { name: string; team: 0 | 1; n: number }>,
  /* no host: a captain's request the other captain agrees to, or not (no answer by `until`: nothing changes):
     new total scores (a, b; from: the scores when asked, so points won meanwhile aren't wiped out), or a new
     question on this screen (key: the one asked about; held: the clock was running, and stopped for it) */
  agree: null as null | ({ id: number; team: 0 | 1; until: number } & ({ kind: "score"; a: number; b: number; from: Two<number> }
    | { kind: "swap"; screen: string; key: string; held: boolean; what: string }
    /* (1 Dec) skip the game on now: label, the part of the night asked about (it moved on meanwhile: nothing happens) */
    | { kind: "skip"; label: string; what: string })),
  /* Skip game (1 Dec, the owner): the part of the night on now (a round, a mini-game) and the scores when it began,
     which a skip puts back */
  skipFrom: null as null | { label: string; scores: Two<number> },
  ok: [null, null] as Two<boolean | null>,           // Flag / Map / Say verdicts, as they stand
  app: [null, null] as Two<boolean | null>,          // ...and what the app said first (the "App suggests" tag)
  sdBuzz: null as 0 | 1 | null, sdOut: [false, false] as Two<boolean>,
  /* a night that started with a host, the host gone quiet (8 Nov): who (null: none), last heard, when anyone may take over */
  hostGone: null as null | { name: string | null; since: number; openAt: number },
  pending: null as null | { kind: PKind; team: 0 | 1; text: string; v: boolean; until: number },
  autoAt: null as number | null,                     // (games saved before contests: when an unruled map answer stood as right)
  paused: false,                                     // the clock stopped by a Pause (the question hides meanwhile)
  bids: { leg: -1, by: [null, null] as Two<number | null> },   // the Auction: each captain's latest bid this leg
  waitSince: 0,                                      // no host: when this screen started waiting for a Start or Next
  flags: [] as NonNullable<Pub["flags"]>, flagN: 0,  // phones that left the game screen during a question
  tvAway: 0, awayPaused: false,                      // when the TV's screen went to sleep (0: it's on), and whether that paused the clock
  mc: null as Pub["mc"] | null, mcN: 0, mcQ: [] as string[],   // the MC's latest lines (to be said), and the ones waiting to go together
  custom: [] as Q[],                                 // questions of their own, sent by the phone that started
  typedLate: null as 0 | 1 | null,                  // with a host: the team whose answer came in after time's up
  seeAt: [null, null] as Two<number | null>,          // What Do You See?: when each team's guess came, ms into the picture's clock
  seeOut: [false, false] as Two<boolean>,            // ...and a team whose guess was wrong: out of this picture
  seeBuzz: null as 0 | 1 | null,                     // ...and the team that buzzed, while it answers (buzzAt: when; 10 s to say it and type it)
  seeBy: null as string | null,                      // ...and who on it hit BUZZ (12 Nov, the owner: any player can; the captain types)
  /* the buzzer with a host (2 Dec, the owner): the host's call on what the team that buzzed said out loud, nothing typed
     (true: agreed, and the right answer went in as theirs; false: disagreed, "Wrong answer" where the typed one would be) */
  heard: [null, null] as Two<boolean | null>,
  /* Fool Me Twice (16 Nov): each team's lie (null: none yet), its pick (an answer's number) and the answers to pick from */
  foolLies: [null, null] as Two<string | null>, foolPicks: [null, null] as Two<number | null>,
  fool: null as null | { opts: import("../fool").FoolOpt[]; lost: number[] },
  spinAt: null as number | null,                     // Russian Roulette: when this lap's barrel started spinning (the question's up SPIN_MS later)
  skipHostQ: false,                                  // a Know the Host answer, the host away 20 s: the captains may skip it
  changedIds: [] as string[],                        // the calls this question that aren't the app's any more (shown as "changed")
  pausedBy: "",                                      // who tapped Pause (the phones say so: the 4 Nov audit, 3.14)
  buzzAt: 0, late: null as 0 | 1 | null,             // Guess the Cocktail or Dish: when the buzz came (10 s to type), and who ran out
  lastAns: null as null | { answer: string; got: boolean | null },   // the Battle: the last question's answer, shown once it's settled
  exit: false,                                       // the night is over and Exit was tapped: every screen goes home
});
export type TvState = ReturnType<typeof newState>;
