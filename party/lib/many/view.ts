/* MANY TEAMS: what the TV publishes (PubMany, for every phone) and what only the host's phone gets
   (the answer and every team's typed answer). Built from the night's state, never stored. */
import { MANY_COLORS, canSkip, qidOf, allIn, answered, appCalls, dishRight, distances, fireOfMany, foolRes, legPlaces, legPoints, legWinners, miniOf, mrCount, mrLine, qOf, ranking, recapMany, share, titleOf, roundNumbers, typedKey, type AwardM, type FlagM, type LatLon, type ManyKey, type StateM } from "./logic";
import { dishKind } from "../tv/rules";
import { levelOf, preloadOf, type Preload, type SoundNow } from "../game";
import { acceptFor, revOf } from "../engine";
import type { IntroPub } from "../intro";
import { LOSERS_LEVELS_ON, type LosersPub } from "../losers";
import { losersOfferM } from "./logic";
import { rrPub, rrQ, rrSpins, type RrLap, type RrPub } from "../roulette";
import { skPub, type SkGame, type SkPub } from "../stakes";
import { SEE_TYPE, seeNotes, sePic, type SePub } from "../see";
import { QMB } from "../engine";
import { skQm, mrOn, buzzOn } from "./logic";
import { getSettings } from "../settings";
import { foolSum, type FoolPub, type FoolSum } from "../fool";
import { extraGame } from "./logic";
import type { ComebackPub } from "../comeback";
import { MAP } from "../minis/map";
import { mrEntry, mrLog, type MrLog } from "../minis/majority";
import { SAY } from "../minis/say";
import { liveReactions, reactScreenMany, type Reaction } from "../react";

export type TeamPub = { name: string; captain: string; score: number; color: string };
export type PubMany = {
  clk?: number;   // the TV's clock against the server's, ms (16 Nov)
  many: true; at?: number; step: number; screen: StateM["screen"];
  showing?: boolean;   // one of the night's moments is playing on the TV (or the phone running the game): Next waits (lib/showHold.ts)
  teams: TeamPub[];
  /* this game: legs taken, its place points so far (this leg's counted from its reveal), Majority Rules' shares */
  game?: { key: ManyKey; title: string; leg: number; of: number; wins: number[]; pts: number[]; shares?: number[]; index: number; count: number;
    keys?: ManyKey[];                             // the night's games in order (the pips: a dot a question round, a dash a mini-game)
    only?: number[];                              // sudden death: the teams tied at the top, the only ones who answer
    themes?: string[] };                          // a question round: its themes, in the order they come
  skIntro?: { unit: number; pick: number; q: number };
  introSecs?: number;
  introType?: number;   // ...and the buzzer's seconds to type it (the Cocktail or Dish, the Airport, up to 4 teams)   // a game's intro: its seconds to answer, for its rules (Russian Roulette, Guess the Flag)
  dishKinds?: string;   // the Cocktail or Dish's intro: "Cocktails + dishes", "Cocktails" or "Dishes"
  preload?: Preload;  // the pictures coming up, fetched ahead (as with 2 teams)
  timeUp?: boolean;  // the clock ran out: the second's grace before the reveal (the clocks say "time up", as with 2 teams)   // Secret Stakes' intro: the bet and the seconds
  qid?: string; question?: string; flag?: string; options?: string[];
  pin?: { photo: string; credit: string; licence: string };
  /* Guess the Airport: the board (its name and code only at the reveal); Guess the Map: the map; the Cocktail or
     Dish: the ingredients up so far, and the teams whose one guess was wrong (out of this one) */
  airport?: { title: string; board: string[][]; code?: string; city?: string };
  map?: { id: string; reveal: boolean; title?: string; rev?: string; hint?: string };
  dish?: { kind: string; ings: string[]; n: number };
  out?: boolean[];
  /* the buzzer, up to 4 teams (What Do You See?, the Cocktail or Dish, the Airport: 29 Nov, the owner): who buzzed, who on
     it hit BUZZ, when its seconds to type run out; out: the teams out of this one */
  bz?: { buzz: number | null; by: string | null; typeBy: number | null };
  heard?: (boolean | null)[];                     // ...and the host's call on what a team said out loud, nothing typed (false: "Wrong answer", 2 Dec)
  reacts?: Reaction[];                            // the room's reactions on a game's result, while they're up (lib/react.ts)
  roulette?: RrPub;                               // Russian Roulette: the barrel, each team's chamber and question (what's behind them at the reveal)
  see?: SePub;                                    // What Do You See?: the picture and how it clears; at the reveal what it was, the fastest right guess
  fool?: FoolPub;                                 // Fool Me Twice: the fact, who has written and picked, the answers, the reveal
  comeback?: ComebackPub;                         // the comeback: who is in it, what each can reach, who is out; at its end who made it
  stakes?: SkPub;                                 // Secret Stakes: the round's themes, who has bet (and each team's bet, drawn only on its own phones), the questions, the reveal
  theme?: string;                                 // a question round: the question's theme
  level?: string;                                 // its level, the poster's rating on the TV (28 Nov)
  deadline: number | null; left: number; sent: boolean[]; now?: number; paused?: boolean; pausedAway?: boolean;
  roster?: string[];                              // Majority Rules: who plays
  voted?: string[];                               // ...and who has answered (names only, never what)
  reveal?: { answer: string; notes?: string; typed?: (string | null)[]; ok?: (boolean | null)[]; nums?: (number | null)[]; off?: (number | null)[];
    pins?: (LatLon | null)[]; at?: LatLon; place?: string; winners: number[]; counts?: number[]; byTeam?: number[][]; right?: number[]; of?: number[];
    why?: (string | null)[];                      // Don't Say the Same: why an answer doesn't score ("said", "off", "same")
    places?: (number | null)[]; pts?: number[];
    app?: (boolean | null)[] };                   // the app's own calls, before the host flipped any            // this leg's places and what they pay this game
  /* a game's result: its tally (or shares), its places, what each place pays the night */
  summary?: { wins: number[]; pts: number[]; shares?: number[]; places: number[]; award: number[]; line?: string; noAward?: boolean; plus?: boolean;
    spins?: number[][];   // Russian Roulette: each team's points spin by spin (its barrel at the result)
    got?: string[][];   // What Do You See?: the pictures each team took (its pile at the result)
    words?: { w: string; ok: boolean }[][];   // Don't Say the Same: each team's words, scored or not (its pile of word cards at the result)
    fool?: FoolSum;                           // Fool Me Twice: the pens' points fact by fact, and the awards' numbers
  };
  final?: { order: { team: number; place: number }[]; log: number[][]; awards: AwardM[]; games: string[] };
  fire?: boolean[];                                // three legs in a row at 1st, this game
  intro?: IntroPub;                              // the night's intro (before the first game), until Let's go
  losers?: LosersPub;                            // the losers pick (30 Nov)
  toast: { id: number; text: string } | null; exit?: boolean; ack?: Record<string, Record<string, string>>;
  /* a captain's contest open on the reveal (the host decides), and the calls already looked at */
  contest?: { t: number; by: number; ok: boolean; text: string } | null;
  contested?: number[];
  hostGone?: { name: string | null; since: number; openAt: number } | null;   // the night waits for a host (TV time)
  mrOut?: string[];                               // Majority Rules: taken off the list (the host's, at its intro)
  mrLog?: MrLog;                                  // Majority Rules: who said what, the questions so far (the host's table, 30 Nov)
  mrList?: { name: string; team: number; here: boolean; out?: boolean }[];   // ...every team's list at the intro (who's here, who's off)
  mrAnswered?: [number, number][];                // ...each team's answered, of its list, while a question is up
  mrNot?: { name: string; why: "off" | "back" }[];
  foolSecs?: [number, number];                    // Fool Me Twice's intro: seconds to write a lie, and to pick   // ...after Start: on the list but not counted on this question, and why
  mrFire?: { name: string; n: number }[];         // ...a player right every question so far, at the reveal
  mc?: { id: number; lines: string[]; at?: number };   // (at: when they were picked) the MC's latest lines (lib/mcLines.ts), said by the TV or the phone running the game
  skip?: string;                                  // Skip game (1 Dec): the game on now can be skipped (its name), the host's phone
  snd?: SoundNow;                                 // the four sound switches and the sounds-and-music slider as the TV has them, for the host's phone
  flags?: FlagM[];                                // left the screen during a question, or pasted (the host's list; no host: the captains')
};
export type SecretMany = { answer?: string; notes?: string; typed?: (string | null)[]; nums?: (number | null)[];
  answers?: string[];                           // Russian Roulette, Secret Stakes: each team's own question's answer
  accept?: string[];                            // the other answers the app accepts (the host's card: "Also accepted", as with 2 teams)
  step?: number; qid?: string;                  // which question this answer is for (the host's card shows only a match)
  out?: boolean[] };                            // the Cocktail or Dish: the teams whose one guess was wrong (the host's phone only)

/* t: the room's timers, for what the screens say in words (Secret Stakes' intro: its seconds, 22 Nov) */
export function buildMany(s: StateM, t?: { stakesPick: number; stakes: number; roulette?: number; flag?: number; closest?: number; pin?: number; airport?: number; map?: number; say?: number; dish?: number; majority?: number; fool?: number; foolPick?: number }): { pub: PubMany; secret: SecretMany } {
  const m = miniOf(s), q = qOf(s);
  const pub: PubMany = { many: true, step: s.step, screen: s.screen, deadline: s.deadline, left: s.left, sent: answered(s), toast: s.toast, exit: s.exit, ...(s.paused ? { paused: true } : {}), ...(s.showing ? { showing: true } : {}), ...(s.paused && s.awayPaused ? { pausedAway: true } : {}),
    teams: s.teams.map((t, i) => ({ name: t.name, captain: t.captain, score: t.score, color: MANY_COLORS[i] })) };
  if (canSkip(s)) pub.skip = titleOf(s.minis, s.mi);
  { const st = getSettings(); pub.snd = { mc: st.mc, sound: st.sound, tick: st.tick, music: st.music, fx: st.fx ?? 1 }; }
  const now = m && m.key !== "majority" && m.key !== "comeback" && s.screen === "reveal" ? legPoints(s) : null;
  if (m) pub.game = { key: m.key, title: titleOf(s.minis, s.mi), leg: Math.min(m.i + 1, m.qs.length), of: m.qs.length, wins: [...m.wins],
    pts: m.pts.map((p, t) => p + (now ? now[t] : 0)), /* (sudden death and the comeback aren't among the night's games: they don't count, and have no pip) */
    index: s.minis.slice(0, s.mi).filter((x) => !extraGame(x.key)).length, count: s.minis.filter((x) => !extraGame(x.key)).length, keys: s.minis.filter((x) => !extraGame(x.key)).map((x) => x.key), ...(m.only ? { only: m.only } : {}),
    ...(m.key === "quiz" ? { themes: [...new Set(m.qs.map((q) => String(q.theme || "")).filter(Boolean))] } : {}) };
  /* Majority Rules: each team's share so far, for the tracker's "this game" line; on the reveal this question
     counts too (it is only banked at Next), so the line agrees with "2 of 2 right" under it (the reviewers, 31 Oct) */
  if (m && m.key === "majority" && pub.game) { const c = s.screen === "reveal" ? mrCount(s) : null;
    pub.game.shares = s.teams.map((_, t) => { const r = m.right[t] + (c ? c.right[t] : 0), of = m.of[t] + (c ? c.of[t] : 0); return of ? r / of : 0; }); }
  /* Secret Stakes: the round as the screens show it; at the reveal the night's totals already move with the calls (the
     points are banked at Next), and the tracker's "this game" line is what each team has won or lost */
  if (s.screen === "q" && s.deadline && Date.now() >= s.deadline) pub.timeUp = true;
  if (m && s.screen !== "final") { const P = preloadOf(m.key, m.qs as { flag?: string; id?: string; photo?: string }[], m.i, s.screen === "intro"); if (P) pub.preload = P; }
  /* Russian Roulette's intro: the seconds, for its rules (as with 2 teams: 22 Nov, the owner) */
  /* (Fool Me Twice: its two clocks, for rules 1 and 3, as with 2 teams: 25 Nov) */
  if (m && s.screen === "intro" && m.key === "fool" && t?.fool != null) pub.foolSecs = [t.fool, t.foolPick ?? 20];
  if (m && s.screen === "intro" && (m.key === "roulette" || m.key === "flag" || m.key === "closest" || m.key === "pin" || m.key === "airport" || m.key === "map" || m.key === "say" || m.key === "dish" || m.key === "majority")) { const v = t?.[m.key]; if (v != null) pub.introSecs = v; }
  /* (the buzzer's seconds to type, for the rules: the Cocktail or Dish and the Airport, up to 4 teams) */
  if (m && s.screen === "intro" && (m.key === "dish" || m.key === "airport" || m.key === "sudden")) pub.introType = getSettings().tDishType;
  /* the Cocktail or Dish's band names tonight's kinds, as with 2 teams ("5 recipes · Cocktails + dishes": 24 Nov) */
  if (m && s.screen === "intro" && m.key === "dish") { const k = new Set(m.qs.map((q) => dishKind(q as never))); pub.dishKinds = k.size > 1 ? "Cocktails + dishes" : k.has("Cocktail") ? "Cocktails" : "Dishes"; }
  if (m?.key === "stakes") {
    /* (on the intro, the bet the game will play: worked out from the scores now, as Start will; it read 1 before Start,
       22 Nov. And the seconds, for its rules) */
    if (s.screen === "intro") pub.skIntro = { unit: QMB.stakesUnit(Math.max(0, ...s.teams.map((x) => x.score))), pick: t?.stakesPick ?? 20, q: t?.stakes ?? 45 };
    const G: SkGame = { rounds: m.qs, spare: [], i: m.i, base: m.qs.length, unit: m.unit || 1, picks: s.picks || [], log: m.log || [], net: m.net || s.teams.map(() => 0), done: false };
    const sc = s.screen === "pick" ? "stakesPick" : s.screen === "q" ? "stakesQ" : s.screen === "reveal" ? "stakesReveal" : s.screen === "summary" ? "stakesSummary" : "";
    const scores = s.teams.map((x) => x.score);
    pub.stakes = skPub(G, sc, scores, s.screen === "reveal" ? s.ok : null, s.screen === "reveal" ? s.typed : null);
    if (s.screen === "pick") { pub.sent = s.teams.map((_, t) => !!s.picks?.[t]); pub.qid = qidOf(s); }
    if (s.screen === "reveal") {
      const res = QMB.stakesResult(scores, s.picks || [], s.ok.map(Boolean), m.unit || 1);
      pub.teams = pub.teams.map((x, i) => ({ ...x, score: res.after[i] }));
      if (pub.game) pub.game.pts = (m.net || []).map((v, i) => v + res.delta[i]);
    } else if (pub.game) pub.game.pts = [...(m.net || s.teams.map(() => 0))];
  }
  /* Fool Me Twice: the fact (its blank), who has written their lie and who has picked, the answers to pick from (whose
     they are stays here), and at the reveal who wrote what and who fell for it */
  if (m?.key === "fool" && q && (s.screen === "q" || s.screen === "pick" || s.screen === "reveal")) {
    pub.qid = qidOf(s);
    const F = s.fool, r = s.screen === "reveal" ? foolRes(s) : null;
    pub.fool = { fact: String(q.question || ""), ...(q.name ? { name: true } : {}), wrote: s.typed.map((x) => x != null) };
    if (F && s.screen !== "q") pub.fool.opts = F.opts.map((o) => o.text);
    if (F && s.screen === "pick") pub.fool.picked = F.picks.map((x) => x != null);
    if (F && r) pub.fool.rev = { opts: F.opts, fooled: r.fooled, pts: r.pts, hits: r.hits, answer: q.answer, notes: q.notes || undefined };
  }
  if (m && q && m.key !== "fool" && (s.screen === "q" || s.screen === "reveal")) {
    /* (a key for this question, not its id in the bank, which anyone can look up: the 4 Nov audit, 4.5) */
    pub.qid = qidOf(s);
    const rev = s.screen === "reveal";
    if (m.key === "flag") pub.flag = q.flag;
    else if (m.key === "pin") pub.pin = { photo: q.photo, credit: q.credit, licence: q.licence };
    else if (m.key === "airport") pub.airport = { title: q.boardTitle, board: q.board, code: rev ? q.code : undefined, city: rev ? q.city : undefined };
    else if (m.key === "map") pub.map = { id: q.id, reveal: rev, title: rev ? q.question : undefined, ...(rev && revOf(q) ? { rev: revOf(q) } : {}), ...(s.mapHint ? { hint: "on" } : {}) };
    else if (m.key === "dish") { pub.dish = { kind: dishKind(q), ings: (q.ings || []).slice(0, rev ? undefined : Math.max(1, s.shown)), n: (q.ings || []).length };
      if (rev) pub.out = s.teams.map((_, t) => (buzzOn(s) ? !!s.out?.[t] && !s.ok[t] : s.typed[t] != null && !dishRight(s, t))); }
    else if (m.key === "roulette") pub.roulette = rrPub(q as RrLap, m.i, m.qs.length, (q as RrLap).ch.length, m.pts, s.spinAt ?? null, rev ? s.ok : null);
    else if (m.key === "stakes") { /* (each team's own question: pub.stakes.q) */ }
    /* What Do You See?: the picture (never its answer); who buzzed and until when it has to say it and type it, and
       the teams out of this picture (everyone heard it); at the reveal, what it was and the fastest right answer */
    else if (m.key === "see") {
      pub.see = { ...sePic(q), total: s.total || 20, n: m.i + 1, of: m.qs.length, out: s.teams.map((_, t) => !!s.out?.[t]) };
      if (!rev && buzzOn(s)) { pub.see.buzz = s.buzz ?? null; pub.see.by = s.buzz != null ? s.buzzBy ?? null : null; pub.see.typeBy = s.buzz != null && s.buzzAt ? s.buzzAt + SEE_TYPE * 1000 : null; pub.out = pub.see.out; }
      if (rev) { const pl = legPlaces(s), w = pl.indexOf(1), ms = s.ms || [];
        pub.see.rev = { answer: q.answer, notes: seeNotes(q), credit: q.credit, licence: q.licence, who: w >= 0 ? w : null, ms: w >= 0 ? ms[w] ?? null : null, at: s.teams.map((_, t) => ms[t] ?? null) };
        pub.out = s.teams.map((_, t) => !!s.out?.[t] && !s.ok[t]); }
    }
    else pub.question = q.question;
    /* the buzzer (up to 4 teams), every buzzer game the same */
    if (buzzOn(s) && !rev) { const T = m.key === "see" ? SEE_TYPE : getSettings().tDishType;
      pub.bz = { buzz: s.buzz ?? null, by: s.buzz != null ? s.buzzBy ?? null : null, typeBy: s.buzz != null && s.buzzAt && s.typed[s.buzz] == null ? s.buzzAt + T * 1000 : null };
      pub.out = s.teams.map((_, t) => !!s.out?.[t]); }
    if (buzzOn(s) && s.heard?.some((x) => x != null)) pub.heard = [...s.heard];
    if (m.key === "quiz" && q.theme) pub.theme = q.theme;
    /* its level: the poster's rating (tonight's bill, 28 Nov) */
    if (m.key === "quiz" && levelOf(q.difficulty)) pub.level = q.difficulty;
    /* (roster: who counts on this question; mrNot: on the list, not counted now, and why: 25 Nov) */
    if (m.key === "majority") { pub.options = q.options; pub.roster = mrOn(s).map((r) => r.name); pub.voted = Object.keys(s.votes);
      const not = s.roster.filter((r) => r.off).map((r) => ({ name: r.name, why: (s.mrOff || []).includes(r.name) ? "off" as const : "back" as const }));
      if (not.length) pub.mrNot = not;
      /* each team's count: answered, and on its list (the TV and the host's phone, up to four teams: 25 Nov) */
      pub.mrAnswered = s.teams.map((_, t) => { const L = mrOn(s).filter((r) => r.team === t); return [L.filter((r) => s.votes[r.name] != null).length, L.length]; }); }
  }
  if (m?.key === "comeback" && m.cb && m.only) pub.comeback = { teams: [...m.only], target: [...m.cb.target], before: [...m.cb.before], i: m.i, of: m.qs.length, out: [...m.cb.out],
    ...(m.cb.made ? { made: [...m.cb.made], after: [...(m.cb.after || m.cb.before)] } : {}),
    ...(m.qs[Math.min(m.i, m.qs.length - 1)]?.theme ? { theme: String(m.qs[Math.min(m.i, m.qs.length - 1)].theme) } : {}) };
  if (s.screen === "reveal") { pub.contest = s.contest ?? null; pub.contested = s.contested || []; }
  if (s.hostGone) pub.hostGone = s.hostGone;
  if (s.flags?.length) pub.flags = s.flags.slice(-30);
  if (s.mrOut?.length) pub.mrOut = s.mrOut;
  if (m?.key === "majority" && s.mrList) pub.mrList = s.mrList;
  /* who said what (30 Nov, the owner): the questions so far, this one too at its reveal, for the host's small table */
  if (m?.key === "majority" && (s.screen === "reveal" || s.screen === "summary")) {
    const q = qOf(s) as { question?: string; answer: string; options?: string[] } | null;
    const log = mrLog([...(m.mrLog || []), ...(s.screen === "reveal" && q ? [mrEntry(s.roster, s.votes, q)] : [])], s.roster);
    if (log) pub.mrLog = log;
  }   // (before Start, everyone in the room; after, the fixed list: the host's Take off)
  if (s.mc) pub.mc = s.mc;
  if (m && q && s.screen === "reveal") {
    /* (sudden death pays the night one point, to the fastest right answer) */
    const w = legWinners(s), places = legPlaces(s), pl = { places, pts: m.key === "sudden" ? places.map((p) => (p === 1 ? 1 : 0)) : m.key === "comeback" ? places.map(() => 0) : legPoints(s) };   // (the comeback pays nothing a question: all three, or nothing)
    if (m.key === "map") pub.reveal = { answer: q.question, notes: MAP.fact(q.notes), typed: s.typed, ok: s.ok, winners: w, ...pl };
    else if (m.key === "roulette") pub.reveal = { answer: "", typed: s.typed, ok: s.ok, winners: w, ...pl };
    else if (m.key === "stakes") pub.reveal = { answer: "", typed: s.typed, ok: s.ok, winners: w, places: s.teams.map(() => null), pts: pub.stakes?.rev?.delta || [] };
    else if (m.key === "fool") pub.reveal = { answer: q.answer, notes: q.notes || undefined, winners: w, ...pl };
    else if (typedKey(m.key)) pub.reveal = { answer: q.answer, notes: m.key === "see" ? seeNotes(q) : q.notes, typed: s.typed, ok: s.ok, winners: w, ...pl,
      ...(m.key === "say" ? { why: s.why } : {}) };
    else if (m.key === "closest") pub.reveal = { answer: String(q.answer), notes: q.notes, nums: s.nums, off: distances(s), winners: w, ...pl };
    else if (m.key === "pin") pub.reveal = { answer: q.answer, place: q.place, at: { lat: q.lat, lon: q.lon }, pins: s.pins, off: distances(s), winners: w, ...pl };
    else { const c = mrCount(s); pub.reveal = { answer: q.answer, notes: q.notes, counts: c.counts, byTeam: c.byTeam, right: c.right, of: c.of, winners: [] };
      /* a player right ten in a row (counting this one) gets a flame, as with 2 teams (25 Nov) */
      const hot = mrOn(s).map((r) => ({ name: r.name, n: s.votes[r.name] === q.answer ? (s.who[r.name]?.run || 0) + 1 : 0 })).filter((x) => x.n >= 10);
      if (hot.length) pub.mrFire = hot; }
    { const app = appCalls(s); if (app && pub.reveal) pub.reveal.app = app; }
  }
  if (m && s.screen === "summary") pub.summary = { wins: [...m.wins], pts: [...m.pts], shares: m.key === "majority" ? s.teams.map((_, t) => share(m, t)) : undefined,
    places: m.places || s.teams.map(() => s.teams.length), award: m.award || [], line: m.key === "majority" ? mrLine(s) || undefined : undefined,
    spins: m.key === "roulette" ? rrSpins(m.qs as RrLap[], s.teams.length) : undefined, got: m.key === "see" ? s.teams.map((_, t) => [...(m.got?.[t] || [])]) : undefined,
    words: m.key === "say" && m.words ? s.teams.map((_, t) => (m.words?.[t] || []).map((x) => ({ ...x }))) : undefined,
    fool: m.key === "fool" ? foolSum(m.foolLog || [], s.teams.length) : undefined };
  /* (Secret Stakes pays nothing at its end: the bets are already on the totals; its summary is pub.stakes.sum) */
  if (m?.key === "stakes" && pub.summary) { pub.summary.award = s.teams.map(() => 0); pub.summary.noAward = true; }
  /* (What Do You See?'s next pictures: preloadOf, above, as for every game with pictures) */
  /* the losers pick (30 Nov, the owner): who picks, what's left on the menu, the pick (the shape every setup shares) */
  if (s.losers) { const L = s.losers, O = losersOfferM(s), P = s.screen === "losersPicked" ? L.log[L.log.length - 1] : null;
    pub.losers = { team: L.team, n: L.log.length + (s.screen === "losersPick" ? 1 : 0), of: L.games + L.rounds, games: O.games.map((k) => ({ key: k, lv: !!LOSERS_LEVELS_ON[k] })),
      themes: O.themes, all: L.themes, left: { games: O.left.games, rounds: O.left.rounds * 2 }, last: O.last,
      ...(P ? { picked: { key: P.key, theme: P.theme, level: P.level, auto: !!P.auto, team: P.team } } : {}) }; }
  if (s.intro) { const games = s.minis.filter((x) => !extraGame(x.key));
    pub.intro = { many: true, teams: s.teams.length, ...(s.losers ? { losers: { games: s.losers.games, rounds: s.losers.rounds * 2, first: s.teams[0].name } } : {}), items: games.map((x, i) => ({ kind: x.key === "quiz" ? "q" as const : "mini" as const, key: x.key + i, game: x.key, title: titleOf(s.minis, i),
      ...(x.key === "quiz" ? { themes: [...new Set(x.qs.map((q) => String(q.theme || "")).filter(Boolean))], rounds: roundNumbers(s.minis, i) } : {}) })) }; }
  /* the room's reactions, while they're up (lib/react.ts) */
  if (reactScreenMany(s.screen) && s.rx) { const rx = liveReactions(s.rx, `${s.screen}:${s.step}`, Date.now()); if (rx.length) pub.reacts = rx; }
  if (s.screen === "final") pub.final = { order: ranking(s), log: s.log, awards: recapMany(s), games: s.minis.map((_, i) => titleOf(s.minis, i)) };
  if (s.screen !== "final") { const f = fireOfMany(s); if (f.some(Boolean)) pub.fire = f; }
  /* the host's phone: the answer while it's up, and what every captain typed */
  const secret: SecretMany = m && q && (s.screen === "q" || s.screen === "reveal" || (m.key === "fool" && s.screen === "pick"))
    ? { answer: m.key === "roulette" || m.key === "stakes" ? "" : String(m.key === "map" ? q.question : q.answer), notes: m.key === "map" ? q.answer : m.key === "say" ? SAY.hostNote(true) : undefined,   // (no fact on the host's card, every game, every setup: 25 Nov, the owner; the map's line is what its colours show, its answer) typed: s.typed, nums: s.nums,
        ...(m.key === "roulette" ? { answers: s.teams.map((_, t) => String(rrQ(q as RrLap, t)?.answer ?? "")) } : {}),
        ...(m.key === "stakes" ? { answers: s.teams.map((_, t) => String(skQm(s, t)?.answer ?? "")) } : {}),
        ...(typedKey(m.key) && m.key !== "roulette" && m.key !== "stakes" ? { accept: acceptFor(q).slice(0, 8) } : {}),
        step: s.step, qid: pub.qid, ...(m.key === "dish" && !buzzOn(s) ? { out: s.teams.map((_, t) => s.typed[t] != null && !dishRight(s, t)) } : {}),
        ...(buzzOn(s) ? { out: s.teams.map((_, t) => !!s.out?.[t]) } : {}) } : { step: s.step };
  void allIn;
  return { pub, secret };
}
