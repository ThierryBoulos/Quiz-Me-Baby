"use client";
import { cleanSound, clockBeat, soundSet } from "./mcVoice";
import { MASCOT_COUNT, pickedOf, takenBy } from "@/lib/mascots";
import { LIVE_LINES, actCount, usePubLine } from "./liveLines";
import { serverOffset } from "@/components/Clock";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNetProbe } from "./tv/netProbe";
import { QMB, HOST_ONLY_THEMES, acceptFor, sayOnList, forNoHost, hostOnly, mapRight, loadBank, withCustom, type Bank, type Q } from "./engine";
import { SPIN_MS, rrQ, type RrLap } from "./roulette";
import { SK_BET_BAD, SK_BET_IN, SK_THEMES_CHANGED, skQ, type SkGame } from "./stakes";
import { outOf, SEE_TYPE, seeAnswerErr, seeBuzzErr, seeBuzzMs, seeWinner } from "./see";
import { CB_IN, CB_NOT_YOURS } from "./comeback";
import { nextScreenAt, tapOnThisScreen, type ScreenAt } from "./tapOn";
import { cleanList, mergeCustom } from "./custom";
import { sb } from "./supabase";
import { hostGoneNow, passArmband, phoneNote, sameHostGone } from "./handover";
import { playSound, type SoundName } from "./sound";
import { cleanSettings, forgetUsed, getSettings, saveSettings, timersOf, USED_KEY, type Settings } from "./settings";
const BUILD_ID = process.env.NEXT_PUBLIC_BUILD || "dev";
/* The shape of the saved game. Bump it whenever a change means a game saved before it can't be
   carried on (new required state, renamed screens, a changed engine game object): a TV reloaded
   onto the new version then says so and offers Exit, instead of playing on with a broken game. */
const SAVE_SHAPE = 1;
import { cap1, notReadyWhy, readyToStart, starter, TEAM_MAX, type Member, type Room } from "./room";
import { BEAT_MS, BEAT_SCREENS, DECIDED, FLY_MS, flyAt, iso, MAX_BID, MINI_TITLES, PARTY_LEGS, T_AWAY, T_GRACE_MS, T_LOBBY_AWAY, T_NEXT_FALLBACK, T_AGREE, TIE_SCREENS,
  type MiniKey, type Pub, type Secret, type Thin, type Two, poss } from "./game";
import { CAPTAIN_MOVES, NEXT_MOVES, SD_CONTEST, DIFFS, cleanDiff, HOST_MOVES, PARTY_MINIS, PREFIX, SAME_SCREEN, T, TIES, WAITS_FOR_NEXT, asPin, dishTotal, inScreen, levels, miniOf, miniState,
  other, serverMs, SWAPS, swapWord, type Action, type G, type PKind, type W } from "./tv/rules";
import { callsOf, closestW, currentQ, leadOf, matchQ, mrTally, okWin, sayWin, sayWords, turnOf } from "./tv/reads";
import { buildView, qk, screenQid, skipKey, skipName } from "./tv/view";
import { inboxMark, useInbox } from "./tv/useInbox";
import { usePresent } from "./tv/usePresent";
import { fireLeg, mcLeaderSync, mcNarrate, mcOnToast, mcSay } from "./tv/mc";
import { newState, type TvState } from "./tv/state";
import { setTeams } from "./many/useTvMany";
import { saveLobbyDraft, useLobbyShare } from "./tv/lobbyShare";
import { useFreshLeftShare, type FreshLeft } from "./freshLeft";
import { useKeepNoTv } from "@/components/NoTv";
import { MAJ, mrBackOn, mrEntry } from "./minis/majority";
import { FOOL } from "./minis/fool";
import { reactScreen2, takeReaction } from "./react";
import { rxKey2 } from "./tv/view";
import { movesOn, SHOW_GAP, SHOW_WAIT, showing } from "./showHold";

/* sudden death or the tie-breaker: an answer and its call, noted; once the question is decided (a
   right one, or both out) it's the one whose calls can be contested on the next screen. (true: go on) */
/* the dealer over a bank, with what this TV has played (sudden death is typed and checked fast: never a
   question only a person can judge, host or not) */
function dealerFor(bank: Bank, used: () => Set<string>) {
  return QMB.createDealer({ bank: () => bank.bank, never: () => bank.never || [], used, noRepeat: () => getSettings().noRepeat, suddenOk: (q: Q) => !hostOnly(q),
    ok: { map: (q: G) => q.type === "map", flag: (q: G) => q.type === "flag", dish: (q: G) => q.type === "dish",
      pin: (q: G) => q.type === "pin" && Number.isFinite(q.lat) && Number.isFinite(q.lon) && !!q.photo,
      airport: (q: G) => q.type === "airport" && Array.isArray(q.board) && q.board.length > 0,
      majority: (q: G) => q.type === "majority" && Array.isArray(q.options) && q.options.length === 4 && q.options.includes(q.answer) } });
}

/* Party plays Don't Say the Same as Me best of 6 (its last two prompts, the four-answer
   one and the coin flip, stay last) and Guess the Cocktail or Dish best of 5. The engine
   deals Classic's lengths; the legs left over are dropped (Say) or kept back for swaps and
   tie-breakers (Dish). The host's own picks are the last to go. (key: only that game's, for the losers pick) */
function partyTrim(g: G, key: string | null, cfg: G = {}) {
  const trim = (m: G, n: number | undefined, mine: string[] = [], keep = 0) => {
    if (!m || !n || m.qs.length <= n) return [];
    const own = new Set(mine), tail: G[] = keep ? m.qs.splice(-keep) : [], cut: G[] = [];
    while (m.qs.length > n - tail.length) { const i = m.qs.map((q: G) => own.has(q.id)).lastIndexOf(false); cut.unshift(m.qs.splice(i >= 0 ? i : m.qs.length - 1, 1)[0]); }
    m.qs.push(...tail);
    m.base = m.qs.length;
    return cut;
  };
  if (!key || key === "saysame") trim(g.saySame, PARTY_LEGS.saysame, cfg.pickSaySame, 2);
  if (!key || key === "closest") g.mini.spare = [...trim(g.mini, PARTY_LEGS.closest, cfg.pickClosest), ...(g.mini.spare || [])];
  if ((!key || key === "dish") && g.dishGame) g.dishGame.spare = [...trim(g.dishGame, PARTY_LEGS.dish, cfg.pickDish), ...(g.dishGame.spare || [])];
}

/* a browser that can play sound at all (the simulator can't: no timers for sounds there) */
/* a quiet tap that stands for something the owner picked a sound for (2 Dec): a team buzzing, a bet in, Double Points
   armed, the Auction's bidding closing */
const softAs = (t: string): SoundName => (/\/buzz$/.test(t) ? "buzzer" : t === "stakes/pick" ? "bet" : t === "round/armDbl" ? "double" : t === "auction/pass" ? "gavel" : "soft");
const canPlay = () => typeof window !== "undefined" && !!(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);

/* sudden death with a host (2 Dec, the owner: "make the sudden death buzzer when there is a host"): the buzzer, as the
   Cocktail or Dish has it. Any player on a team buzzes; the clock stops; they say it out loud while the captain types
   it; the host rules RIGHT or WRONG. Wrong (or nothing typed in time), and that team is out of this question: the clock
   goes on and the other team can buzz. Nobody right by time's up: the next question, as before. No host: the typed
   race, as before (the app checks each answer). The Battle's tie-breaker stays typed. */
const sdBuzzer = (s: TvState) => s.screen === "sudden" && !!s.g?.sdReady && !s.nohost;
function sdRecord(s: TvState, team: 0 | 1, ok: boolean, aloud = false) {
  s.sdCur = [...s.sdCur, { team, text: (s.typed[team] || []).join(" / "), ok, ...(aloud ? { aloud: true } : {}) }];
  if (ok || s.sdOut[other(team)]) { s.sdLog = { kind: s.screen === "battleTie" ? "battleTie" : "sudden", calls: s.sdCur }; s.contested = []; s.contest = null; }
  return true;
}

/* THE TV RUNS THE NIGHT. It holds the game, plays every move through the
   shared engine (exactly as Classic does), carries out what the engine says
   — screens, clocks, pop-ups — and publishes a view for the phones. It is the
   only device that writes the room, and it checks who sent each action.
   With no host, the TV is the host too: it checks answers, runs the clocks
   and moves the night along, and the captains referee each other. */
/* the clocks stood still for d ms (the TV was asleep, offline, or without its questions): every moment
   the game is waiting for moves on by that much */
/* Majority Rules after Start (25 Nov, the owner): as each question goes up, who counts on it. Not those taken off
   during the game, nor anyone out of the room as it's asked (left, or taken out by the host); back in the room with
   the same name, they count again from the next question. Each team's number on the list is this question's */
function mrFreeze(s: TvState, inRoom: string[]) {
  const m = s.g?.majorityGame; if (!m || !s.mrList) return;
  /* (who's in the room right now: not as last checked, a second or two ago) */
  s.mrAway = s.mrList.filter((e) => !inRoom.includes(e.name)).map((e) => e.name);
  QMB.majorityFreeze(s.mrList, s.mrOff, s.mrAway);
  m.n = [0, 1].map((t) => s.mrList!.filter((e) => e.team === t && !e.off).length);
}
/* everyone counted on this question has answered (nobody counted: never, the clock ends it) */
const mrAllIn = (s: TvState) => { const L = (s.mrList || []).filter((e) => !e.off); return L.length > 0 && L.every((x) => s.votes[x.name] != null); };
/* Majority Rules: each player's own count of right answers across the game (for the summary's line) */
function mrWho(s: TvState) {
  const g = s.g, q = currentQ(s); if (!g?.majorityGame || !s.mrList) return;
  g.majorityGame.who = QMB.majorityWho(g.majorityGame.who || {}, s.mrList, s.votes, q);
  /* (who said what, for the host's table: lib/minis/majority.ts) */
  if (q) g.majorityGame.log = [...(g.majorityGame.log || []), mrEntry(s.mrList, s.votes, q)];
}
/* no host: a mini-game leg's reveal moves on by itself after this long (a tap still moves it on sooner);
   the answer card, the round score, intros and summaries still wait for a tap, so people can argue (29 Oct, D27) */
const T_AUTO_NEXT = 8;
/* a tap while the night's intro is up (a stale screen): said at once, not left for the next update */
const INTRO_WAIT = "Not yet: the night starts with Let's go.";
/* no host: a tie at the end of a mini-game, or a game won early, waits this long for either captain to pick, then
   the night carries on (a point each; keep playing). The owner's pick on the 4 Nov audit, decision 8 */
const T_PICK = 10;
/* a Know the Host answer waits this long for an absent host before the captains may skip it */
const T_HOST_SKIP = 20;
const PICK_DEFAULT = (sc: string) => (sc === DECIDED ? "decided/more" : TIE_SCREENS.includes(sc) ? "tie/stop" : undefined);
/* (nothing moves on by itself: every reveal waits for Next, so people can argue. The owner, 4 Nov audit, 1.13: the
   Cocktail or Dish was the last one that moved on after 8 s) */
const AUTO_NEXT: Record<string, string> = {};
function shiftClocks(s: TvState, d: number) {
  if (s.pending) s.pending = { ...s.pending, until: s.pending.until + d };
  if (s.lifeline?.deadline) s.lifeline = { ...s.lifeline, deadline: s.lifeline.deadline + d };
  if (s.autoAt) s.autoAt += d;
  if (s.waitSince) s.waitSince += d;
  if (s.buzzAt) s.buzzAt += d;
  if (s.agree) s.agree = { ...s.agree, until: s.agree.until + d };
  if (s.deadline) s.deadline += d;
  /* (and the three that were missed: a contest's time to answer, a Majority Rules take-off request, the Auction
     turn's absent-captain pass: the 4 Nov audit, 4.2) */
  if (s.contest?.until) s.contest = { ...s.contest, until: s.contest.until + d };
  if (s.mrAsk?.until) s.mrAsk = { ...s.mrAsk, until: s.mrAsk.until + d };
  if (s.bidTurn?.at) s.bidTurn = { ...s.bidTurn, at: s.bidTurn.at + d };
}

export function useTvGame(code: string, isTv: boolean, room: Room | null, members: Member[], phone = false) {
  const ctx = useRef({ room, members });
  ctx.current = { room, members };
  const st = useRef<TvState>(newState());
  const [pub, setPub] = useState<Pub | null>(null);
  const isTvRef = useRef(isTv);
  isTvRef.current = isTv;
  /* each new screen straight to the phones too, on the room's live line (lib/liveLines.ts) */
  const sendLine = usePubLine(code, isTv);
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const saveKey = "qmb.tv." + code + ".game", usedKey = USED_KEY;
  /* who answers first: fixed for the whole game when it starts (Settings → alternate) */
  const seat = () => ({ alternateFirst: !!st.current.g?.alternateFirst });

  /* questions already played on this TV (kept in memory too, for a browser that won't store anything) */
  const usedMem = useRef(new Set<string>());
  const used = useCallback((): Set<string> => {
    try { return new Set([...JSON.parse(localStorage.getItem(usedKey) || "[]"), ...usedMem.current]); } catch { return new Set(usedMem.current); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);   // usedKey only changes with the room code, which remounts the page
  const env = useCallback(() => {
    const bank = st.current.bank!;
    /* (the losers pick: a game dealt as it's picked takes Party's lengths, as at the start) */
    return { deal: dealerFor(bank, used), settings: seat(), trimPick: (g: G, key: string) => partyTrim(g, key) };
  }, [used]);

  /* the lobby: game types nearly out of unplayed questions (the "bank is getting thin" note, on the TV
     and the host's Setup); worked out again whenever the settings or the played list change here */
  const [thin, setThin] = useState<Thin[]>([]);
  const status = room?.status;
  useEffect(() => {
    if (!isTv || status !== "lobby") return;
    let live = true;
    const check = () => { void loadBank(code).then((b) => { if (live) setThin(dealerFor(b, used).thinBank(PARTY_LEGS)); }).catch(() => { /* no note, then */ }); };
    check();
    const onStorage = (e: StorageEvent) => { if (!e.key || e.key === USED_KEY || e.key.startsWith("qmb.party.")) check(); };
    window.addEventListener("qmb:settings", check); window.addEventListener("qmb:custom", check); window.addEventListener("storage", onStorage);
    return () => { live = false; window.removeEventListener("qmb:settings", check); window.removeEventListener("qmb:custom", check); window.removeEventListener("storage", onStorage); };
  }, [isTv, status, code, used]);
  /* every question played on this TV counts as new again (its Settings page has the same button) */
  const resetPlayed = useCallback(() => { forgetUsed(); usedMem.current.clear(); window.dispatchEvent(new Event("qmb:settings")); }, []);

  /* what the state says: the question in play, whose turn, who won the leg on screen (lib/tv/reads.ts) */
  const current = useCallback((): G => currentQ(st.current), []);
  const leadTeam = (): 0 | 1 => leadOf(ctx.current.members);
  const turnTeam = (): 0 | 1 => turnOf(st.current);
  const closestWinner = (): W => closestW(st.current);
  const sayW = (): W => sayWin(st.current);
  /* scores set by hand while Secret Stakes' intro is up: its bet (shown on the intro) worked out again from them (14 Nov) */
  const reStake = () => { const s = st.current, S = s.g?.stakesGame; if (S && s.screen === "stakesIntro") S.unit = QMB.stakesUnit(Math.max(0, ...s.g.teams.map((t: G) => t.score))); };
  const okW = (): W => okWin(st.current);

  /* ---- what the phones see (lib/tv/view.ts) ---- */
  const view = useCallback((): [Pub, Secret] | null => buildView(st.current, ctx.current.members), []);

  /* One write at a time, each built from the latest state when its turn comes. Each carries a
     stamp (state.pubAt, also pub.at), always later than the last, and the database only takes a
     write newer than what it holds: two writes that land out of order can't leave the phones a
     step behind (a host tap from a stale step is refused, which would freeze the game). So a write
     the server sits on doesn't hold up the next: after 2 s the next goes out beside it, and the held
     one, if it lands at all, is turned down (20 Oct: one update held 15 s kept five ingredients
     of a recipe back, and they all appeared at once). */
  const chain = useRef<{ p: Promise<void>; queued: boolean }>({ p: Promise.resolve(), queued: false });
  const lastSecret = useRef(""), lastSave = useRef(""), offline = useRef(false), lastAt = useRef(0), resent = useRef(0), pendingSince = useRef(0);
  const stamp = () => (lastAt.current = Math.max(Date.now(), lastAt.current + 1));
  /* a line across the TV when something's wrong that the room should know about */
  const [banner, setBanner] = useState<null | "offline" | "cantSave" | "oldSave" | "noBank">(null);
  const bankRetry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const offlineAt = useRef(0);                          // when the phones stopped hearing from this TV (the clocks wait)
  /* the lobby: why a Start didn't start (a captain left a second ago) */
  const [lobbyNote, setLobbyNote] = useState<string | null>(null);
  useEffect(() => { if (!lobbyNote) return; const t = setTimeout(() => setLobbyNote(null), 6000); return () => clearTimeout(t); }, [lobbyNote]);
  /* why a Start didn't start: on the TV, and written to the room, so the phone that tapped gets it as its reply
     instead of "The TV hasn't answered" (29 Oct) */
  const sayLobby = useCallback((text: string) => {
    setLobbyNote(text);
    const room = ctx.current.room; if (!room) return;
    void sb().from("rooms").update({ state: { ...lobbyState(room), note: { text, at: Date.now() } } }).eq("code", code).then(() => {}, () => {});
  }, [code]);
  const pubN = useRef(0);                             // publishes so far (a tap with none after it still gets a reply)
  /* The lobby's team names and who's away, as this TV last wrote them. Two writes a beat apart (both
     captains naming their teams in the same second) must each build on the other, not on a room the
     push hasn't brought back yet: on 20 Oct the second name overwrote the first. */
  const lobbyMine = useRef<{ teamNames?: [string, string]; teamMascots?: (number | null)[]; away?: string[]; timers?: Partial<Settings>; flagAway?: boolean; comeback?: boolean; left?: FreshLeft; lifelines?: boolean; notv?: true }>({});
  useKeepNoTv(lobbyMine);
  /* (and the newest stamp: a lobby write made before the TV has read back its own Play again must not carry the old one, which the phones would take for an old room) */
  const lobbyState = (room: Room) => ({ ...room.state, ...lobbyMine.current, pubAt: Math.max(Number(room.state?.pubAt) || 0, lastAt.current) || undefined });
  /* the TV's last errors (29 Oct): kept in the room with the next write, so a night that broke can be read
     back afterwards (rooms stay 3 days). Short, few, and never the answers. */
  const errs = useRef<{ t: number; m: string }[]>([]);
  const backupAt = useRef({ t: 0, screen: "" });
  const logErr = (m: string) => { errs.current = [...errs.current.slice(-11), { t: Date.now(), m: String(m).slice(0, 160) }]; };
  useEffect(() => {
    if (!isTv) return;
    const onErr = (e: ErrorEvent) => logErr((e.message || "error") + (e.filename ? ` @${e.filename.split("/").pop()}:${e.lineno}` : ""));
    const onRej = (e: PromiseRejectionEvent) => logErr("unhandled: " + (e.reason instanceof Error ? e.reason.message : String(e.reason)).slice(0, 140));
    window.addEventListener("error", onErr); window.addEventListener("unhandledrejection", onRej);
    return () => { window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onRej); };
  }, [isTv]);
  /* the last screen sent on the line: the database write that follows reuses its stamp when nothing changed meanwhile,
     so a phone takes the two copies for one (lib/liveLines.ts counts which came first) */
  const lastLine = useRef<{ at: number; key: string; pub: Pub } | null>(null);
  /* while a tap is being handled, its screens wait for the receipt and go out with it, once (26 Nov: each tap went out
     twice, the second copy waiting for the first's write) */
  const deferPub = useRef<{ want: boolean } | null>(null);
  const lineKey = (p: Pub) => JSON.stringify({ ...p, at: 0, now: 0, clk: 0 });
  /* the screen up now, and the step it came up at: a Next or Spin tapped on this very screen, but a step behind (the step
     moved under it: an answer taken at time's up, a call), is still taken (26 Nov: in the 15 Nov game Spin took three
     taps). A tap from an earlier screen, or a second tap once the first has moved the game on, is still ignored */
  const scrAt = useRef<ScreenAt>({ screen: "", step: 0 });
  const onThis = (p: G, type: string) => tapOnThisScreen(p, NEXT_MOVES.has(type) || /\/(start|done)$/.test(type), st.current, scrAt.current);
  const publish = useCallback(() => {
    pubN.current++;
    scrAt.current = nextScreenAt(scrAt.current, st.current);
    if (deferPub.current) { deferPub.current.want = true; return chain.current.p; }
    /* this TV shows the change at once, and the phones get it at once on the line (26 Nov: with 2 teams it waited for
       the last database write, up to 2 s; as with 3 to 8 teams); the database copy follows */
    const now = view();
    if (now) {
      const at = stamp(); now[0].at = at; now[0].now = Date.now(); now[0].clk = serverOffset() ?? undefined;
      setPub(now[0]); sendLine(now[0], at); lastLine.current = { at, key: lineKey(now[0]), pub: now[0] };
    }
    const c = chain.current;
    if (c.queued) return c.p;              // a write that hasn't started yet will pick up this change too
    c.queued = true;
    /* The phones didn't get it (Wi-Fi dropped, the server hiccupped): say so on the TV and keep
       trying, so a reveal or a final screen with nothing after it still reaches everyone. */
    const failed = (e: unknown) => {
      console.error("publish failed", e); logErr("publish: " + (e instanceof Error ? e.message : JSON.stringify(e)));
      if (!offline.current) offlineAt.current = Date.now();
      offline.current = true; setBanner((b) => b ?? "offline");
      setTimeout(() => void publishRef.current(), 2000);
    };
    c.p = c.p.then(async () => {
      c.queued = false;
      const v = view(); if (!v) return;
      /* (the screen the line already took: the same stamp, so the phones take the two copies for one) */
      const L = lastLine.current, same = !!L && L.key === lineKey(v[0]) && L.at === lastAt.current;
      const at = same ? L!.at : stamp();
      if (same) v[0] = L!.pub;
      else {
        v[0].at = at;
        /* the TV's own clock, for the phones' clocks (at is an ordering stamp, which can jump ahead of the real time
           after a takeover; the phones read it as the time once, and ran fast for the rest of the night: the 4 Nov audit, 1.16) */
        v[0].now = Date.now();
        /* (and how far this TV's clock is from the server's, so every phone counts down to the same second: 16 Nov) */
        v[0].clk = serverOffset() ?? undefined;
        setPub(v[0]);
        sendLine(v[0], at); lastLine.current = { at, key: lineKey(v[0]), pub: v[0] };
      }
      const s = st.current;
      /* the game, kept on this laptop so a refresh picks it up (only written when it changed);
         stamped with the app's version, so an update mid-night can't load a game it doesn't understand */
      try {
        if (s.exit) { localStorage.removeItem(saveKey); lastSave.current = ""; }
        else {
          const save = JSON.stringify({ build: BUILD_ID, shape: SAVE_SHAPE, g: s.g, nohost: s.nohost, step: s.step, screen: s.screen, deadline: s.deadline, left: s.left, timeUp: s.timeUp,
            noLl: !!s.g?.noLl, total: s.total, lifeline: s.lifeline, typed: s.typed, guesses: s.guesses, pins: s.pins, mrList: s.mrList, mrOut: s.mrOut, mrOff: s.mrOff, mrAway: s.mrAway, mrAsk: s.mrAsk, agree: s.agree, votes: s.votes, predict: s.predict, streak: s.streak, ok: s.ok, sdBuzz: s.sdBuzz, sdOut: s.sdOut, pending: s.pending, autoAt: s.autoAt, paused: s.paused, custom: s.custom, waitSince: s.waitSince, flags: s.flags, flagN: s.flagN, tvAway: s.tvAway, awayPaused: s.awayPaused, bids: s.bids,
            app: s.app, buzzAt: s.buzzAt, late: s.late, typedLate: s.typedLate, lastAns: s.lastAns, decided: s.decided, contest: s.contest, contested: s.contested, changedIds: s.changedIds, legLog: s.legLog, drafts: s.drafts, sdCur: s.sdCur, sdQ: s.sdQ, sdLog: s.sdLog, offList: s.offList, seeAt: s.seeAt, seeOut: s.seeOut, seeBuzz: s.seeBuzz, seeBy: s.seeBy, heard: s.heard, qkeys: s.qkeys, scoreLog: s.scoreLog, segLog: s.segLog, skipFrom: s.skipFrom,
            /* Fool Me Twice's lies, picks and answers, and the Roulette spin (19 Nov review: a refresh on the picks froze the night) */
            foolLies: s.foolLies, foolPicks: s.foolPicks, fool: s.fool, spinAt: s.spinAt });
          if (save !== lastSave.current) {
            lastSave.current = save;
            try { localStorage.setItem(saveKey, save); } catch { setBanner("cantSave"); }
            /* ...and a copy on the server, so a new laptop can take over if this one dies (29 Oct, B9): on a new
               screen at once, otherwise every 15 s at most. One row per room, overwritten, gone with the room. */
            /* (a phone running the game, with no TV, every 4 s at most: a phone can go quiet any moment, and the one
               that takes over carries on from here, with the taps this one hadn't read yet: inboxLast. It goes even
               when this phone can't keep a copy of its own: private browsing, a full phone (the 4 Nov audit, 1.2).
               savedAt: the time it was taken, so the phone taking over takes the quiet time off the clocks (1.3)) */
            const due = s.screen !== backupAt.current.screen || Date.now() - backupAt.current.t > (phoneRef.current ? 4000 : 15000);
            if (due && isTvRef.current) {
              backupAt.current = { t: Date.now(), screen: s.screen };
              void sb().rpc("qmb_tv_backup", { r: code, s: { ...JSON.parse(save), ...inboxMark(code), savedAt: Date.now(), settings: getSettings() } }).then(() => {}, () => {});
            }
          }
        }
      } catch { setBanner("cantSave"); }
      const room = ctx.current.room;
      /* the answer and the screen go out together (the host's phone shows "Getting the answer…" until
         an answer for this very step lands), and the answer only when it changed: a +1, a pause,
         a ruling leave it as it was — one write, not two */
      if (!pendingSince.current) pendingSince.current = Date.now();   // (the oldest write not landed yet)
      const sec = JSON.stringify(v[1]), withSecret = sec !== lastSecret.current;
      const writes = [sb().from("rooms").update({ state: { ...(room?.state || {}), pub: v[0], pubAt: at, ...(errs.current.length ? { errs: errs.current } : {}), ...(LIVE_LINES ? { lines: actCount.summary() } : {}) } }).eq("code", code)
        .or(`state->>pubAt.is.null,state->>pubAt.lt.${at}`).select("code")];
      if (withSecret) writes.push(sb().from("secrets").update({ data: { ...v[1], at } }).eq("room", code)
        .or(`data.is.null,data->>at.is.null,data->>at.lt.${at}`).select("room"));
      const done = Promise.all(writes).then(async (res) => {
        const bad = res.find((r) => r.error);
        if (bad) throw bad.error;
        resent.current = 0; pendingSince.current = 0;
        const latest = lastAt.current === at;
        if (withSecret && latest && res[1]?.data?.length) lastSecret.current = sec;   // (a write turned down is sent again with the next)
        /* turned down while it's this TV's latest: the room holds a later stamp than this TV has (its
           clock went back, or it reloaded and its clock is behind the last one's): go on from there */
        if (latest && !res[0].data?.length) {
          const r = await sb().from("rooms").select("state").eq("code", code).maybeSingle();
          const theirs = Number((r.data?.state as { pubAt?: number } | undefined)?.pubAt) || 0;
          if (theirs >= at) { lastAt.current = Math.max(lastAt.current, theirs); setTimeout(() => void publishRef.current(), 0); }
        }
        /* back: the clocks stood still meanwhile (29 Oct: a 30 s drop with no host used to run a question out,
           though no phone could deliver its answer), so they move on by that much, and go out with the next write */
        if (offline.current) { offline.current = false; shiftClocks(st.current, Date.now() - offlineAt.current); setBanner((b) => (b === "offline" ? null : b)); setTimeout(() => void publishRef.current(), 0); }
      });
      let wait: ReturnType<typeof setTimeout> | undefined;
      const held = await Promise.race([done.then(() => false), new Promise<boolean>((r) => { wait = setTimeout(() => r(true), 2000); })]);
      clearTimeout(wait);
      if (held) {
        done.catch(failed);                          // (it can still fail later: then it's said, and tried again)
        /* a write the server sits on, not one that fails: nothing has landed for 8 s, so it's as good as offline,
           and the clocks wait (they ran on while no phone heard from the TV: the 4 Nov audit, 4.2) */
        if (!offline.current && pendingSince.current && Date.now() - pendingSince.current > 8000) { offline.current = true; offlineAt.current = pendingSince.current; setBanner((b) => b ?? "offline"); }
        /* nothing gone out since: the same screen goes again (23 Oct: a Majority Rules reveal at time-up, with
           nothing after it, left the phones on a clock 8 s past zero while the server sat on that one write);
           three times at most, till one lands, so a server that hangs on everything isn't sent a pile */
        if (lastAt.current === at && resent.current < 3) { resent.current++; setTimeout(() => void publishRef.current(), 0); }
      }
    }).catch(failed);
    return c.p;
  }, [code, saveKey, view, sendLine]);
  const publishRef = useRef(publish);
  publishRef.current = publish;

  /* the move being played (a quiet tap's sound depends on it: softAs) */
  const moveRef = useRef("");
  /* ---- the MC (lib/tv/mc.ts) ---- */
  const say = (moments: string[] | string) => mcSay(st.current, moments);
  const narrate = () => mcNarrate(st.current);

  /* ---- carrying out what the engine says ---- */
  const applyFx = useCallback((fx: G[]) => {
    const s = st.current, now = Date.now(), from = s.screen;
    /* a move that brings up a reveal with a drumroll: its right/wrong chime waits for the drumroll's hit, and the
       point chime for the points landing on the score (lib/game.ts, BEAT_MS); a summary's points fly up too */
    const goes = (fx || []).map((f) => f.go).filter(Boolean) as string[];
    const beat = goes.some((g) => BEAT_SCREENS.includes(g)), sum = goes.find((g) => /Summary$|^auctionResult$/.test(g));
    const soundAt = (n: string) => (beat && (n === "correct" || n === "wrong") ? BEAT_MS : n === "point" && (beat || sum) ? flyAt(beat ? "answer" : sum!) + FLY_MS : 0);
    for (const f of fx || []) {
      if (f.timer === "stop") { s.deadline = null; s.left = 0; }
      /* (a clock paused in its unseen second after 0 keeps a sliver, so Resume brings it back and it closes:
         with nothing left it would be neither running nor paused, and the question would never end) */
      else if (f.timer === "pause" && s.deadline) { s.left = Math.max(0.05, (s.deadline - now) / 1000); s.deadline = null; }
      else if (f.timer === "resume" && s.left) { s.deadline = now + s.left * 1000; s.left = 0; }
      if (f.used) { usedMem.current.add(f.used.id); try { const u = used(); localStorage.setItem(usedKey, JSON.stringify([...u])); } catch { /* kept in memory */ } }
      if (f.lifeline) {
        const rd = s.g.rounds[s.g.r];
        s.lifeline = { key: f.lifeline, team: QMB.seatTeam(s.g, rd, s.g.seat, seat()), deadline: null, ...(f.lifeline === "friend" ? { left: T().tFriend, wait: true } : {}) };   // the friend's clock starts with the call (Start the call)
      }
      if (f.toast) { s.toast = { id: ++s.toastN, text: f.toast }; fireLeg(s, String(f.toast)); mcOnToast(s, String(f.toast)); }
      if (f.host) say(f.host);
      /* (2 Dec, the sound map: a leg's "right answer" that came with Next, landing on the next question or the result, is
         left out: the reveal it was about has gone. And a quiet tap that is really a buzz, a bet, Double Points or the
         bidding closing plays the owner's pick for it) */
      const lateRight = f.sound === "correct" && /Reveal$/.test(from) && goes.some((g) => g !== from);
      if (f.sound && isTvRef.current && !lateRight) { const n = (f.sound === "soft" ? softAs(moveRef.current) : f.sound) as SoundName, ms = soundAt(n); if (ms && canPlay()) setTimeout(() => playSound(n), ms); else playSound(n); }
      if (f.lifeline === "friend" && isTvRef.current) playSound("phone");
      /* (a game's title: its sound plays as its opening is seen, components/Opening.tsx, not here under the leaderboard) */
      if (f.go && isTvRef.current) {
        if (f.go === "answer" || f.go === "suddenMiss" || f.go === "dishReveal" || f.go === "auctionLeg") playSound("drumroll");
        /* a game's result, and a round's score: the fanfare, as with 3 to 8 teams (22 Nov, the owner); the Cocktail or
           Dish's is its bar's, as its winner comes up (components/DishBar.tsx) */
        /* (nor Guess the Flag's, its medal night's own sounds: components/FlagNight.tsx, 3 Dec; a split for the host to call
           keeps the fanfare) */
        /* (a round's score is now Standard Trivia's game-show studio, which plays its own fanfare at its buzzer: components/QuizShow.tsx, 3 Dec) */
        else if (/Summary$/.test(f.go) && f.go !== "dishSummary" && f.go !== "rouletteSummary" && f.go !== "battleSummary" && f.go !== "stakesSummary" && f.go !== "majoritySummary" && !(f.go === "flagSummary" && !miniState(s.g, "flag")?.verdict?.needsHost) && !(f.go === "airportSummary" && !miniState(s.g, "airport")?.verdict?.needsHost) && !(f.go === "seeSummary" && !miniState(s.g, "see")?.verdict?.needsHost) && !(f.go === "pinSummary" && !miniState(s.g, "pin")?.verdict?.needsHost) && !(f.go === "mapSummary" && !miniState(s.g, "map")?.verdict?.needsHost) && !(f.go === "foolSummary" && !miniState(s.g, "fool")?.verdict?.needsHost) && !(f.go === "miniSummary" && miniState(s.g, "closest") && !miniState(s.g, "closest")?.verdict?.needsHost)) playSound("win");
        /* (nor Secret Stakes' or Majority Rules': the casino table and election night play their own win, 4 Dec: it played twice) */
        /* (Russian Roulette's too: High Noon plays its own as the places come up, components/HighNoon.tsx, 3 Dec) */
      }
      if (f.go) {
        const was = s.screen;
        s.screen = f.go; s.timeUp = false; s.left = 0; s.lifeline = null; s.deadline = null; s.pending = null; s.autoAt = null; s.paused = false; s.waitSince = now; s.contest = null; s.contested = []; s.skipHostQ = false;
        if (s.nohost && AUTO_NEXT[f.go]) s.autoAt = now + T_AUTO_NEXT * 1000;
        /* no host: a tie (the Cocktail or Dish and the Map end here straight from the engine) or a game decided early takes its default after 10 s */
        else if (s.nohost && PICK_DEFAULT(f.go)) s.autoAt = now + T_PICK * 1000;
        /* a fresh question: nothing typed yet (a steal keeps the first team's answer to show at the reveal) */
        if (["ask", "roundIntro", "miniQ", "flagQ", "dishQ", "mapQ", "sudden", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesPick", "stakesQ", "seeQ", "foolWrite", "battleQ", "battleTie", "comebackQ"].includes(f.go)) { s.foolLies = [null, null]; s.foolPicks = [null, null]; s.fool = null; s.seeAt = [null, null]; s.seeOut = [false, false]; s.seeBuzz = null; s.seeBy = null; s.heard = [null, null]; s.typed = [null, null]; s.guesses = [null, null]; s.pins = [null, null]; s.votes = {}; s.ok = [null, null]; s.app = [null, null]; s.buzzAt = 0; s.late = null; s.drafts = [null, null]; s.typedLate = null; s.changedIds = []; }
        if (f.go === "dishQ") s.legLog = [];
        /* sudden death, a question nobody got (2 Dec, the owner): its answer and every wrong answer on their own screen,
           the Standard Trivia answer's; the next question starts clean (nothing of this one shows there) */
        if (f.go === "suddenMiss") s.sdLog = { kind: "sudden", calls: s.sdCur };
        if (f.go === "sudden" || f.go === "battleTie") {
          const n = (f.go === "sudden" ? s.g.sd?.n : s.g.battle?.tb?.n) || 0;
          /* sudden death starting, a question, or the first tie-breaker: no question decided yet; the next tie-breaker
             (not the same one swapped): the last one's calls, however it ended (time up with none is none) */
          if (f.go === "sudden" || (f.go === "battleTie" && was !== "battleTie")) s.sdLog = null;
          else if (was === f.go && n !== s.sdQ) s.sdLog = { kind: f.go, calls: s.sdCur };
          s.sdBuzz = null; s.sdOut = [false, false]; s.sdCur = []; s.sdQ = n;
        }
        const g = s.g;
        const secs = f.go === "ask" ? T().tQuestion : f.go === "steal" ? T().tSteal : f.go === "miniQ" ? T().tMini : f.go === "flagQ" ? T().tFlag
          : f.go === "mapQ" ? T().tMap : f.go === "auctionRun" ? T().tAuction : f.go === "pinQ" ? T().tPin : f.go === "airportQ" ? T().tAirport : f.go === "majorityQ" ? T().tMajority
          : f.go === "rouletteQ" ? T().tRoulette : f.go === "seeQ" ? T().tSee
          : f.go === "foolWrite" ? T().tFoolWrite : f.go === "foolPick" ? T().tFoolPick
          : f.go === "stakesPick" ? T().tStakesPick : f.go === "stakesQ" ? T().tStakesQ
          : f.go === "dishQ" ? dishTotal(g.dishGame.qs[g.dishGame.i])
          /* (The Comeback's 15 seconds are the game's own, not a Timers setting) */
          : f.go === "comebackQ" ? QMB.COMEBACK_SECS
          /* the losers pick: 30 seconds (not under the night's intro: its clock starts at Let's go), then the pick shown */
          : f.go === "losersPick" ? (g.nightIntro ? 0 : QMB.LOSERS_SECS) : f.go === "losersPicked" ? QMB.LOSERS_SHOW
          : f.go === "sayQ" ? T().tSay : f.go === "battleQ" ? (s.nohost ? T().tBattleTyped : T().tBattleHost)
          /* (sudden death: its clock with a host too now, the buzzer's: it stops at a buzz, 2 Dec) */
          : f.go === "sudden" && g.sdReady ? T().tSudden : f.go === "battleTie" && s.nohost ? T().tSudden : 0;
        /* Russian Roulette: the barrel spins first (on the TV and every phone); the clock runs once it stops */
        /* (Change question keeps the spin: the new questions, a fresh clock, no new spin: 22 Nov, the owner) */
        const keep = f.go === "rouletteQ" && !!f.keepSpin && !!s.spinAt;
        s.spinAt = f.go === "rouletteQ" ? (keep ? Math.min(s.spinAt!, now - SPIN_MS) : now) : null;
        if (secs) { s.deadline = now + secs * 1000 + (s.spinAt && !keep ? SPIN_MS : 0); s.total = secs; }
        if (f.go === "flagQ") applyFx([{ used: g.flagGame.qs[g.flagGame.i] }]);
        if (f.go === "dishQ") applyFx([{ used: g.dishGame.qs[g.dishGame.i] }]);
        if (f.go === "miniQ") applyFx([{ used: g.mini.qs[g.mini.i] }]);
        if (f.go === "mapQ") applyFx([{ used: g.mapGame.qs[g.mapGame.i] }]);
        if (f.go === "sayQ") applyFx([{ used: g.saySame.qs[g.saySame.i] }]);
        if (f.go === "pinQ") applyFx([{ used: g.pinGame.qs[g.pinGame.i] }]);
        if (f.go === "airportQ") applyFx([{ used: g.airportGame.qs[g.airportGame.i] }]);
        if (f.go === "majorityQ") { applyFx([{ used: g.majorityGame.qs[g.majorityGame.i] }]); mrFreeze(s, ctx.current.members.map((x) => x.name)); }
        if (f.go === "seeQ") applyFx([{ used: g.seeGame.qs[g.seeGame.i] }]);
        if (f.go === "foolWrite") applyFx([{ used: g.foolGame.qs[g.foolGame.i] }]);
        /* (the drawn chambers' questions are played; a dark chamber's aren't) */
        if (f.go === "rouletteQ") { const lap = g.rouletteGame.qs[g.rouletteGame.i] as RrLap; applyFx((lap?.draw || []).map((j) => ({ used: lap.ch[j].q }))); }
        /* Secret Stakes: only the questions a team bet on are played (a theme or level nobody picked isn't used up) */
        if (f.go === "stakesQ") applyFx([0, 1].map((t) => skQ(g.stakesGame as SkGame, t)).filter(Boolean).map((q) => ({ used: q })));
      }
      /* (the winner's moment: its music, components/FinalShow.tsx; the fanfare was removed by the owner, 2 Dec) */
      if (f.finalize) { s.contest = null; s.screen = "final"; s.deadline = null; s.autoAt = null; s.pending = null; }
    }
    /* the TV is asleep: a clock that started meanwhile (the steal, after an answer) waits with the rest */
    if (s.tvAway && s.deadline) { s.left = Math.max(0, (s.deadline - now) / 1000); s.deadline = null; s.paused = true; s.awayPaused = true; s.pausedBy = ""; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [used]);   // usedKey: as above

  const play = useCallback((move: G) => {
    const s = st.current;
    if (!s.g || !s.bank) return;
    /* the Battle: the answer goes up once the question is settled ("Answer: X") */
    const b = s.g.battle;
    if (b && move.type === "battle/mark") { const q = b.qs[b.cap]?.[b.i]; if (q) s.lastAns = { answer: q.answer, got: !!move.got }; }
    else if (b && move.type === "battle/tbWin" && b.tb?.q) s.lastAns = { answer: b.tb.q.answer, got: move.w !== "none" };
    else if (move.type === "battle/start" && s.screen === "battleIntro") s.lastAns = null;
    const was = s.screen;
    /* won with legs to spare: ask first (keep playing for fun, or stop here) — the Auction before its next leg */
    const ask = (key: MiniKey) => {
      const d = QMB.decidedEarly(s.g, key);
      if (!d) return false;
      s.decided = { key, winner: d.winner, spare: d.spare };
      s.screen = DECIDED; s.deadline = null; s.left = 0; s.total = 0; s.timeUp = false; s.paused = false; s.waitSince = Date.now(); s.toast = null;
      s.autoAt = s.nohost ? Date.now() + T_PICK * 1000 : null;
      return true;
    };
    if (move.type === "auction/nextLeg" && ask("auction")) { narrate(); return; }
    moveRef.current = String(move.type || "");
    applyFx(QMB.play(s.g, move, env()));
    moveRef.current = "";
    /* (Battle of the Captains starts: the bell, the owner's pick, 2 Dec) */
    if (move.type === "battle/start" && was === "battleIntro" && s.screen !== was && isTvRef.current) playSound("boxing");
    if (/^(closest\/win|say\/verdict|flag\/verdict|map\/verdict|dish\/next|pin\/settle|airport\/verdict|see\/verdict)$/.test(move.type)) {
      const k: MiniKey = move.type.startsWith("closest") ? "closest" : move.type.startsWith("say") ? "saysame" : move.type.startsWith("flag") ? "flag" : move.type.startsWith("map") ? "map"
        : move.type.startsWith("pin") ? "pin" : move.type.startsWith("airport") ? "airport" : move.type.startsWith("see") ? "see" : "dish";
      if (ask(k)) { narrate(); return; }
    }
    /* tied at the end: stop and ask before a tie-breaker (see TIES); the Battle too, unless the host just asked for another */
    const g = s.g, tie = Object.entries(TIES).find(([, x]) => x.q === s.screen);
    const level = (screen: string) => {      // the screen itself says "Tied at N each"
      s.screen = screen; s.deadline = null; s.left = 0; s.total = 0; s.timeUp = false; s.paused = false; s.waitSince = Date.now(); s.toast = null;
      s.autoAt = s.nohost ? Date.now() + T_PICK * 1000 : null;
    };
    if (tie && /^(closest\/win|say\/verdict|flag\/verdict|pin\/settle|airport\/verdict|majority\/settle|see\/verdict|fool\/settle)$/.test(move.type)) { const m = miniState(g, tie[1].key); if (m && m.i >= m.base) level(tie[0]); }
    if (s.screen === "battleTie" && (was === "battleQ" || (move.type === "battle/tbWin" && !move.byHost))) level("battleLevel");
    narrate();
    /* no host: the table's calls that a host would make, made at once */
    if (!s.nohost) return;
    if (/Summary$/.test(s.screen)) {
      const k = miniOf(s.screen), m = miniState(g, k);
      if (k && m?.verdict?.needsHost) play({ type: PREFIX[k] + "/award", w: "split" });
    }
  }, [applyFx, env]);

  /* the clock ran out, or every captain is in: show what they said */
  const reveal = useCallback(() => {
    const s = st.current, g = s.g;
    /* Fool Me Twice: every lie in, or time's up: the answers to pick from (the engine's foolOptions), and their clock */
    if (s.screen === "foolWrite") {
      const q = g.foolGame.qs[g.foolGame.i];
      s.fool = QMB.foolOptions(q, s.foolLies, acceptFor(q), Math.random);
      applyFx([{ go: "foolPick" }]);
      return;
    }
    if (s.screen === "foolPick") { s.screen = "foolReveal"; s.deadline = null; s.left = 0; s.paused = false; s.autoAt = null; playSound("drumroll"); return; }
    if (s.screen === "miniQ") s.screen = "closestReveal";
    else if (s.screen === "pinQ") s.screen = "pinReveal";
    else if (s.screen === "majorityQ") s.screen = "majorityReveal";
    else if (s.screen === "flagQ" || s.screen === "airportQ") {
      const flag = s.screen === "flagQ", q = flag ? g.flagGame.qs[g.flagGame.i] : g.airportGame.qs[g.airportGame.i];
      /* (the Airport's buzzer: an answer said out loud that the host agreed with is right: 2 Dec, the owner) */
      s.ok = [0, 1].map((t) => !!matchQ(s.typed[t], q) || (!flag && s.heard[t] === true)) as Two<boolean>;
      s.app = [...s.ok] as Two<boolean>;
      if (!flag) { s.seeBuzz = null; s.seeBy = null; s.buzzAt = 0; }
      s.screen = flag ? "flagReveal" : "airportReveal";
    } else if (s.screen === "sayQ") {
      /* dodged = wrote a real answer to the prompt (one on its list, typos allowed), and it isn't the
         app's word. Anything else — nothing, gibberish, an answer the list doesn't have — counts as
         SAID IT (the other captain can still give a fair answer the list missed). */
      const q = g.saySame.qs[g.saySame.i];
      const real = (texts: string[] | null) => !!texts && sayOnList(texts, q) != null;
      s.offList = [0, 1].map((t) => !!s.typed[t] && !real(s.typed[t])) as Two<boolean>;
      s.ok = [0, 1].map((t) => !!s.typed[t] && !s.offList[t] && !matchQ(s.typed[t], q)) as Two<boolean>;
      s.app = [...s.ok] as Two<boolean>;
      s.screen = "sayReveal";
    } else if (s.screen === "seeQ") {
      /* What Do You See?: each answer was checked as it landed (a wrong one put its team out). The calls can be changed
         here as Guess the Flag's (the host, or a contest), and the fastest right one takes it */
      const q = g.seeGame.qs[g.seeGame.i];
      s.ok = [0, 1].map((t) => (!!s.typed[t] && !!matchQ(s.typed[t], q)) || s.heard[t] === true) as Two<boolean>;
      s.app = [...s.ok] as Two<boolean>;
      s.seeBuzz = null; s.seeBy = null; s.buzzAt = 0;
      s.screen = "seeReveal";
    } else if (s.screen === "comebackQ") {
      /* The Comeback: one team's one answer, checked as sudden death's are (no answer in time is a miss); the call
         can be changed at the reveal, as Guess the Flag's */
      const C = g.comeback, t = C.teams[0] as 0 | 1;
      s.ok = [null, null]; s.ok[t] = !!matchQ(s.typed[t], C.qs[C.i]);
      s.app = [...s.ok] as Two<boolean | null>;
      s.waitSince = Date.now();
      s.screen = "comebackReveal";
    } else if (s.screen === "rouletteQ") {
      /* each team's answer against its own chamber's question */
      const lap = g.rouletteGame.qs[g.rouletteGame.i] as RrLap;
      s.ok = [0, 1].map((t) => !!matchQ(s.typed[t], rrQ(lap, t))) as Two<boolean>;
      s.app = [...s.ok] as Two<boolean>;
      s.screen = "rouletteReveal";
    } else if (s.screen === "stakesQ") {
      /* Secret Stakes: each team's answer against the question it bet on */
      s.ok = [0, 1].map((t) => !!matchQ(s.typed[t], skQ(g.stakesGame as SkGame, t))) as Two<boolean>;
      s.app = [...s.ok] as Two<boolean>;
      s.screen = "stakesReveal";
    } else if (s.screen === "mapQ") {
      /* the idea counts, not the exact words: the map's title and its short forms ("Landlocked",
         "Vikings") are accepted; what the app misses, the captains (or the host) can contest */
      const q = g.mapGame.qs[g.mapGame.i];
      const ok = (x: string[] | null) => !!x && x.some((t) => mapRight(t, q));
      s.ok = [ok(s.typed[0]), ok(s.typed[1])];
      s.app = [...s.ok] as Two<boolean>;
      s.screen = "mapReveal";
    } else return;
    s.deadline = null; s.left = 0; s.paused = false;
    playSound("drumroll");
    s.autoAt = null;
    /* (the MC's nobody / both at the reveal itself, lib/tv/mc.ts: 2 Dec) */
    mcNarrate(s);
  }, [applyFx]);
  /* What Do You See? (12 Nov, the owner: a buzzer): the team that buzzed got it wrong, or said nothing in its 10
     seconds: it's out of this picture. The other team out too, it's the reveal; else the clock goes on from where the
     buzz stopped it, and the other team can buzz */
  const seeMiss = useCallback((team: 0 | 1, late: boolean) => {
    const s = st.current, g = s.g, nm = (t: 0 | 1) => iso(g.teams[t].name);
    s.seeOut[team] = true; s.seeBuzz = null; s.seeBy = null; s.buzzAt = 0;
    if (s.seeOut[other(team)]) { reveal(); return; }
    const o = outOf(s.screen === "airportQ" ? "airport" : "see");
    s.toast = { id: ++s.toastN, text: `${late ? `Time's up. ${nm(team)} are` : `${nm(team)} guessed wrong:`} ${o}. ${nm(other(team))} can still buzz.` };
    applyFx([{ sound: "wrong" }, { timer: "resume" }]);
  }, [applyFx, reveal]);

  /* No host: the app's call on what a captain sent, at once. It can be contested afterwards, where
     the calls are shown (the answer card after the steal, the reveals, the Battle review). */
  const settle = useCallback((flip: boolean) => {
    const s = st.current, P = s.pending;
    if (!P) return;
    s.pending = null;
    const v = P.v || flip;
    if (P.kind === "ask") play({ type: "round/judge", v });
    else if (P.kind === "steal") {
      /* a steal with the very answer the first team gave (a typo apart): the point is theirs
         (not on a new question: then the first team's answer was to another one) */
      const res = s.g.rounds[s.g.r]?.res?.[s.g.seat];
      const first = s.typed[other(P.team)], same = v && !res?.fresh && !!first && (s.typed[P.team] || []).some((t) => first.some((f) => QMB.isMatch(t, f)));
      if (same) s.toast = { id: ++s.toastN, text: `Same answer as ${iso(s.g.teams[other(P.team)].name)}: the point is theirs.` };
      play({ type: "round/judgeSteal", v, back: same });
    }
    else if (P.kind === "dish") { s.legLog = [...s.legLog, { team: P.team, text: P.text, ok: v }]; play({ type: v ? "dish/right" : "dish/wrong" }); if (!v) s.typed[P.team] = null; }
    else if (P.kind === "battle") play({ type: "battle/mark", got: v, said: P.text, review: s.nohost });
    else if (P.kind === "sudden" || P.kind === "battleTie") {
      /* (7 Nov, the owner: no buzzer. Both captains type; the first right answer sent wins. A wrong one is out of
         that question, and the other captain's clock runs on) */
      const tb = P.kind === "battleTie";
      sdRecord(s, P.team, v);
      if (v) play(tb ? { type: "battle/tbWin", w: P.team } : { type: "sudden/win", w: P.team });
      else {
        s.sdOut[P.team] = true; s.typed[P.team] = null; s.sdBuzz = null;
        const o = other(P.team), oName = iso(s.g.teams[o].name);
        if (s.sdOut[0] && s.sdOut[1]) play(tb ? { type: "battle/tbWin", w: "none" } : { type: "sudden/win", w: "none" });
        /* the other captain's answer came in meanwhile (the host was away when it did): it's checked now */
        else if (s.typed[o]) {
          const v2 = !!matchQ(s.typed[o], currentQ(s));
          sdRecord(s, o, v2);
          if (v2) play(tb ? { type: "battle/tbWin", w: o } : { type: "sudden/win", w: o });
          else { s.sdOut[o] = true; s.typed[o] = null; play(tb ? { type: "battle/tbWin", w: "none" } : { type: "sudden/win", w: "none" }); }
        }
        else s.toast = { id: ++s.toastN, text: `${iso(s.g.teams[P.team].name)}: wrong. ${oName} can still win it.` };
      }
    }
  }, [play]);

  /* ---- contests: the app's call on an answer, looked at again ---- */
  /* the question on screen as the phones know it (pub.qid, and the screen): a draft for anything else is old */
  /* (Russian Roulette and Secret Stakes: each team its own question, so the set of them: their answers were refused
     with a real phone's tag, as this had nothing to match it to, 11 Nov) */
  const draftKey = useCallback(() => { const s = st.current, id = screenQid(s); return id ? `${qk(s, id)}|${s.screen}` : ""; }, []);
  const capName = (t: 0 | 1) => ctx.current.members.find((m) => m.team === t && m.role === "captain")?.name || st.current.g?.teams[t]?.name || "";
  /* a tap held while a contest is open: who's deciding it (and, with no host, for how long yet) */
  const contestWait = useCallback(() => {
    const s = st.current, K = s.contest!, by = iso(s.g.teams[K.by].name);
    const cap = ctx.current.members.find((m) => m.team === other(K.by) && m.role === "captain")?.name || s.g.teams[other(K.by)].name;
    return s.nohost ? `Wait: ${iso(cap)} is deciding ${poss(by)} contest (${Math.max(1, Math.ceil((K.until - Date.now()) / 1000))} s).` : `Wait: the host is deciding ${poss(by)} contest.`;
  }, []);
  /* (Don't Say the Same: "scores" / "doesn't score", as with 3 to 8 teams: 24 Nov, the owner) */
  const verdictWord = (sc: string, ok: boolean) => (sc === "sayReveal" ? (ok ? "scores" : "doesn't score") : ok ? "RIGHT" : "WRONG");
  /* a call changed: the score moves with it (or, a RIGHT turned down with no steal played, a steal on a new question) */
  const applyCall = useCallback((id: string, v: boolean) => {
    const s = st.current, g = s.g, sc = s.screen;
    /* every list marks a call that isn't the app's any more (the host changed it, or a contest was agreed): changed
       twice, it's the app's again (5 Nov: only four reveals said so) */
    s.changedIds = (s.changedIds || []).includes(id) ? s.changedIds.filter((x) => x !== id) : [...(s.changedIds || []), id];
    if (sc === "answer" && (id === "first" || id === "steal")) {
      const res = g.rounds[g.r]?.res?.[g.seat];
      if (!res) return;
      play({ type: "round/rule", line: id, v });
      if (id === "first" && !v && !res.steal && !res.fresh) { s.step++; play({ type: "round/freshSteal" }); }
    } else if ((sc === "flagReveal" || sc === "sayReveal" || sc === "mapReveal" || sc === "airportReveal" || sc === "rouletteReveal" || sc === "stakesReveal" || sc === "seeReveal" || sc === "comebackReveal") && /^t[01]$/.test(id)) {
      const t = Number(id[1]) as 0 | 1;
      s.ok[t] = v;
      s.toast = { id: ++s.toastN, text: `Call changed: ${iso(g.teams[t].name)} ${verdictWord(sc, v)}.` }; mcOnToast(s, "Call changed");
    } else if (sc === "dishReveal" && /^d\d+$/.test(id)) {
      const i = Number(id.slice(1)), L = s.legLog;
      if (!L[i]) return;
      s.legLog = L.map((e, k) => (k === i ? { ...e, ok: v } : e));
      const right = s.legLog.find((e) => e.ok), w = right ? right.team : "none";
      const was = g.dishGame.subs[g.dishGame.subs.length - 1]?.winner;
      /* the winning call turned down, and the other team never had its go: a new one for both */
      if (w === "none" && (was === 0 || was === 1) && !s.legLog.some((e) => e.team === other(was))) { s.step++; play({ type: "dish/replay" }); }
      else play({ type: "dish/rule", w });
    } else if (sc === "battleReview" && /^b[01]-\d+$/.test(id)) {
      const [cap, i] = id.slice(1).split("-").map(Number);
      play({ type: "battle/rule", cap, i, got: v });
      s.toast = { id: ++s.toastN, text: `Call changed: ${poss(iso(g.teams[cap].name))} answer ${i + 1} is ${v ? "RIGHT" : "WRONG"}.` }; mcOnToast(s, "Call changed");
    } else if (/^s\d+$/.test(id) && s.sdLog?.calls[Number(id.slice(1))]) {
      /* sudden death / the tie-breaker: the first right answer (in the order they came) takes it; nobody right
         after all, another question */
      const i = Number(id.slice(1)), L = s.sdLog, tb = L.kind === "battleTie";
      const calls = L.calls.map((e, k) => (k === i ? { ...e, ok: v } : e)), right = calls.find((e) => e.ok), w = right ? right.team : "none";
      const was = tb ? (g.battle?.stage === "done" ? g.battle.winner : null) : g.winner;
      /* (sudden death, nobody right after all: the missed question's screen shows its calls as they stand now, 2 Dec) */
      s.sdLog = w === "none" && tb ? null : { ...L, calls };
      if (w === "none") s.sdCur = tb ? [] : calls;
      s.step++;
      play(tb ? { type: "battle/tbRule", w } : { type: "sudden/rule", w });
      /* (...the call just changed can't be contested again there) */
      if (w === "none" && !tb && s.screen === "suddenMiss") s.contested = [...(s.contested || []), id];
      s.toast = { id: ++s.toastN, text: !right ? "Call changed: nobody was right. Another question."
        : right.team === was ? `Call changed, but ${iso(g.teams[was].name)} were right first: it stands.`
        : `Call changed: ${iso(g.teams[right.team].name)} ${tb ? "take the tie-breaker" : "win the night"}.` };
      mcOnToast(s, "Call changed");
    }
  }, [play]);

  /* agree: the call changes; not agreed (or no answer in time): the app's call stands */
  const closeContest = useCallback((agree: boolean, byHost: boolean, late = false) => {
    const s = st.current, C = s.contest;
    if (!C || !s.g) return;
    s.contest = null; s.contested = [...s.contested, C.id];
    if (C.hold != null) { s.deadline = Date.now() + C.hold; s.left = 0; }
    if (agree) applyCall(C.id, !C.ok);
    else s.toast = { id: ++s.toastN, text: late ? "No answer in time: the call stands." : byHost ? "The host keeps the call." : `${iso(capName(other(C.by)))} doesn't agree: the call stands.` };
  }, [applyCall]);

  const openContest = useCallback((id: string, by: 0 | 1) => {
    const s = st.current, c = callsOf(s).find((x) => x.id === id);
    if (!c) return;
    s.contest = { id, by, team: c.team, text: c.text, ok: c.ok, until: Date.now() + T().tContest * 1000 };
    /* sudden death / the tie-breaker going on meanwhile: its clock waits for the contest */
    if (SD_CONTEST.includes(s.screen) && s.deadline) { s.contest.hold = Math.max(0, s.deadline - Date.now()); s.left = s.contest.hold / 1000; s.deadline = null; }
    /* no pop-up over it: the TV and the phones show the contest itself until it's decided */
    s.toast = null;
  }, []);

  /* the night is over and somebody tapped Exit: every screen goes home, and
     this TV forgets the game (a reload must not bring it back) */
  const exitGame = () => {
    const s = st.current;
    s.exit = true; s.deadline = null; s.pending = null; s.autoAt = null;
    /* (a query only goes out once something waits on it) */
    void sb().from("rooms").update({ status: "done" }).eq("code", code).then(() => {});
  };

  /* Play again: the same room, the same teams and captains (and team names), back to the lobby's
     Setup. The questions already played stay played (never repeat). */
  const againGame = () => {
    const s = st.current, room = ctx.current.room;
    Object.assign(s, { g: null, screen: "", step: 1, pending: null, lifeline: null, autoAt: null, deadline: null, left: 0, timeUp: false, paused: false,
      typed: [null, null], guesses: [null, null], pins: [null, null], mrList: null, mrOut: [], mrAsk: null, agree: null, mrHere: [], votes: {}, predict: {}, streak: [0, 0], fireWas: [false, false], ok: [null, null], app: [null, null], decided: null, contest: null, contested: [], legLog: [], sdCur: [], sdQ: 0, sdLog: null, flags: [], toast: null, scoreLog: [], segLog: [], skipFrom: null });
    try { localStorage.removeItem(saveKey); } catch { /* */ }
    lastSave.current = "";
    setPub(null);
    const rest = { ...(room?.state || {}) }; delete rest.pub;
    /* (stamped, so a game update still on its way can't bring the old game back) */
    lobbyMine.current.away = [];
    void sb().from("rooms").update({ status: "lobby", mode: null, state: { ...rest, ...lobbyMine.current, pubAt: stamp() } }).eq("code", code).then(() => {});
  };

  /* ---- Majority Rules ---- */
  /* a name as a phone sends it back (the screens show names isolated, see iso) */
  const bare = (x: unknown) => String(x ?? "").replace(/[\u2068\u2069]/g, "").trim();
  /* the lists as they'd be fixed now: everyone on a team (captains too), but whoever was taken off */
  const mrRoster = () => ctx.current.members.filter((m) => (m.team === 0 || m.team === 1) && m.role !== "host" && !st.current.mrOut.includes(m.name))
    .map((m) => ({ name: m.name, uid: m.user_id, team: m.team as 0 | 1 }));
  /* an answer: one of the four, once, from someone on a list (a phone that rejoined keeps its seat: its name) */
  const mrAnswer = (from: Member, p: G): boolean | string => {
    const s = st.current, q = currentQ(s);
    if (!q || !s.mrList) return false;
    if (typeof p.k === "string" && p.k !== draftKey()) return false;     // the last question's, landing late
    const e = s.mrList.find((x) => x.uid === from.user_id) || s.mrList.find((x) => x.name.toLowerCase() === from.name.toLowerCase());
    if (!e) return MAJ.late;
    if (e.off) return s.mrOff.includes(e.name) ? MAJ.offList : MAJ.backNext;
    if (e.uid !== from.user_id) e.uid = from.user_id;
    if (s.votes[e.name] != null) return true;                              // (a second tap: the first one stands)
    const pick = String(p.pick ?? "");
    if (!q.options.includes(pick)) return false;
    s.votes = { ...s.votes, [e.name]: pick };
    /* everyone's in: the reveal (paused, a tap still counts, as in every game: the reveal waits for Resume, 25 Nov) */
    if (!s.paused && mrAllIn(s)) reveal();
    return true;
  };

  /* Skip game (1 Dec, the owner: "if the night is too long"): the game on now stops, its points are taken back, and
     the night goes straight on to the next game (the host's tap; with no host, both captains agree) */
  const skipGame = useCallback((by: string) => {
    const s = st.current, k = skipKey(s), from = s.skipFrom;
    if (!s.g || !k || !from) return false;
    const name = skipName(s);
    s.contest = null; s.agree = null; s.lifeline = null; s.pending = null; s.paused = false; s.skipHostQ = false;
    applyFx([{ timer: "stop" }]);
    s.g.mcQuiet = true;   // (the scores put back: no "new leader" for it, 2 Dec night)
    play({ type: "night/skip", key: k, scores: from.scores }); mcLeaderSync(s);
    /* (the one small line on the TV, on the next game's opening: 1 Dec, the owner; no request shown while it's asked) */
    s.toast = { id: ++s.toastN, text: `${by}: ${name} skipped, no points.` };
    return true;
  }, [applyFx, play]);

  /* the moves a host makes — from the host's phone, or a captain's with no host */
  const hostMove = useCallback((move: G) => {
    const s = st.current, g = s.g;
    const t = move.type as string;
    /* the host moving on past an open contest: that's the host's call */
    if (s.contest && NEXT_MOVES.has(t) && !s.nohost) s.contest = null;
    /* the night's intro: Let's go puts the first round (or game) up; nothing else moves meanwhile */
    if (t === "ui/introGo") { if (g?.nightIntro) { delete g.nightIntro; s.waitSince = Date.now(); mcNarrate(s);
      if (s.screen === "losersPick" && !s.deadline) { s.deadline = Date.now() + QMB.LOSERS_SECS * 1000; s.total = QMB.LOSERS_SECS; } } return; }
    if (g?.nightIntro && t !== "ui/setScore") return;
    if (t === "ui/contestOk") closeContest(!!move.v, true);
    /* the host's Change question: not while a contest or a lifeline is open (an answer already in no longer stops it:
       23 Nov, the owner) */
    else if (/\/swap$/.test(t) && !s.nohost && answeredYet()) s.toast = { id: ++s.toastN, text: answeredYet()! };
    /* (v: the call the host tapped, set rather than turned over, so a lost tap or a contest decided meanwhile can't make
       the next tap do the opposite: 25 Nov; an older phone sends no v, and the call turns over) */
    else if (t === "ui/flip") { const c = callsOf(s).find((x) => x.id === move.id); if (c && (typeof move.v !== "boolean" || !!c.ok !== move.v)) applyCall(c.id, !c.ok); }
    /* SAID OUT LOUD (2 Dec, the owner: "they can type it OR shout and the host press agree. Once the host agrees, just
       move on… no need to type"): with a host, in every buzzer game (What Do You See?, the Cocktail or Dish, the
       Airport, sudden death), the team that buzzed can type its answer as before, or say it out loud and the host taps
       Right or Wrong. Right: the right answer goes in as theirs (the screens show it as usual) and the game moves on, as
       with a typed right answer. Wrong with nothing typed: "Wrong answer" where the typed one would be; the team is
       out of this one, as with a typed wrong answer. Score, steal, sounds and the MC: the typed answer's own paths. A
       tap for a buzz that's over (a typed answer landed first, time ran out) does nothing */
    else if (t === "ui/heard" && !s.nohost) {
      const sc = s.screen, v = move.v === true;
      const b = sc === "dishQ" ? g.dishGame.leg.buzz : sc === "seeQ" || sc === "airportQ" ? s.seeBuzz : sdBuzzer(s) ? s.sdBuzz : null;
      if (b == null || move.t !== b || s.pending) return;
      const typed = !!s.typed[b], q = current();
      /* (What Do You See? and the Airport: a typed answer was checked the moment it landed: nothing left to rule on) */
      if (typed && (sc === "seeQ" || sc === "airportQ")) return;
      if (!typed) { s.heard[b] = v; if (v) s.typed[b] = [String(q?.answer ?? "")]; }
      if (sc === "dishQ") {
        s.legLog = [...s.legLog, { team: b, text: (s.typed[b] || []).join(" / "), ok: v, ...(typed ? {} : { aloud: true }) }];
        play({ type: v ? "dish/right" : "dish/wrong" });
        if (!v) { s.typed[b] = null; s.buzzAt = 0; }
      } else if (sc === "seeQ" || sc === "airportQ") { s.buzzAt = 0; if (v) reveal(); else seeMiss(b, false); }
      else if (v) { sdRecord(s, b, true, !typed); play({ type: "sudden/win", w: b }); }
      else {
        sdRecord(s, b, false, !typed);
        const o = other(b);
        s.sdOut[b] = true; s.typed[b] = null; s.sdBuzz = null; s.buzzAt = 0;
        if (s.sdOut[o]) play({ type: "sudden/win", w: "none" });
        else { applyFx([{ sound: "wrong" }, { timer: "resume" }]); s.toast = { id: ++s.toastN, text: `${iso(g.teams[b].name)} are out of this one. ${iso(g.teams[o].name)}, it's yours to get.` }; }
      }
    }
    else if ((t === "dish/right" || t === "dish/wrong") && g.dishGame.leg.buzz != null && !s.nohost) {
      const b = g.dishGame.leg.buzz as 0 | 1;
      s.legLog = [...s.legLog, { team: b, text: (s.typed[b] || []).join(" / "), ok: t === "dish/right" }];
      play(move);
      if (t === "dish/wrong") { s.typed[b] = null; s.buzzAt = 0; }
    }
    else if (t === "ui/closeLifeline") { s.lifeline = null; s.paused = false; applyFx([{ timer: "resume" }]); }
    /* the host sets the total scores by hand (something went wrong); everyone sees it said */
    else if (t === "ui/setScore") {
      const n = (x: unknown) => Math.max(0, Math.min(999, Math.floor(Number(x))));
      if (!Number.isFinite(Number(move.a)) || !Number.isFinite(Number(move.b))) return;
      g.teams[0].score = n(move.a); g.teams[1].score = n(move.b); reStake(); mcLeaderSync(s);
      s.toast = { id: ++s.toastN, text: `The host set the scores: ${iso(g.teams[0].name)} ${g.teams[0].score}, ${iso(g.teams[1].name)} ${g.teams[1].score}.` };
    }
    else if (t === "ui/timeUp") { s.deadline = null; s.left = 0; s.timeUp = true; }
    else if (t === "ui/skip") { if (!s.nohost) skipGame("The host"); }
    else if (t === "ui/pause") {
      /* while the TV is asleep its own pause holds the clock; a Pause or Resume tapped meanwhile waits for it */
      if (s.tvAway || s.lifeline || (!s.deadline && !s.paused)) return;
      /* the phone says which it meant (its button read Pause or Resume): a tap on a screen a beat behind can't do the opposite */
      if ((move.on === "pause" && !s.deadline) || (move.on === "resume" && s.deadline)) return;
      applyFx([{ timer: s.deadline ? "pause" : "resume" }]); s.paused = !s.deadline && s.left > 0;
    }
    /* (the Cocktail or Dish: Reveal now ends the recipe, nobody right, unless a captain who buzzed is typing: 24 Nov) */
    else if (t === "ui/reveal") { if (s.screen === "dishQ") { if (g.dishGame.leg.buzz == null) play({ type: "dish/timeUp" }); } else reveal(); }
    /* a ruling: v sets it (RIGHT/WRONG, DODGED IT/SAID IT); without v it flips */
    else if (t === "ui/flagOk" || t === "ui/mapOk" || t === "ui/sayOk" || t === "ui/airportOk" || t === "ui/rouletteOk" || t === "ui/stakesOk" || t === "ui/seeOk") {
      const i = move.t === 1 ? 1 : 0, v = typeof move.v === "boolean" ? move.v : !s.ok[i];
      /* What Do You See?: only a team that buzzed can be right (the first to buzz and be right takes it: 19 Nov review) */
      if (t === "ui/seeOk" && v && s.seeAt[i] == null) { s.toast = { id: ++s.toastN, text: `${iso(g.teams[i].name)} didn't buzz.` }; return; }
      s.ok[i] = v;
    }
    else if (t === "ui/exit") exitGame();
    else if (t === "ui/again") againGame();
    /* Majority Rules: the host takes someone off their team's list (or puts them back), before Start */
    else if (t === "ui/mrOut" && s.screen !== "majorityIntro") {
      /* after Start: off (or back) from the next question; the questions already asked stay as they were */
      const n = bare(move.name), e = (s.mrList || []).find((x) => x.name === n);
      if (!e) return;
      const off = !s.mrOff.includes(n);
      s.mrOff = off ? [...s.mrOff, n] : s.mrOff.filter((x) => x !== n);
      s.toast = { id: ++s.toastN, text: off ? MAJ.offNext(iso(n)) : MAJ.onNext(iso(n)) };
    }
    else if (t === "ui/mrOut") {
      const n = bare(move.name), m = ctx.current.members.find((x) => x.name === n);
      if (!m || (m.team !== 0 && m.team !== 1)) return;
      const off = !s.mrOut.includes(n);
      s.mrOut = off ? [...s.mrOut, n] : s.mrOut.filter((x) => x !== n);
      s.toast = { id: ++s.toastN, text: off ? `${iso(n)} is off ${poss(iso(g.teams[m.team].name))} list for this one.` : `${iso(n)} is back on ${poss(iso(g.teams[m.team].name))} list.` };
    }
    /* ...and Start fixes the lists: everyone on a team, but whoever was taken off */
    else if (t === "majority/start") {
      /* (the host's "Take them off and start": everyone not on the game screen comes off first) */
      if (move.drop && !s.nohost) { const here = new Set(s.mrHere || []); for (const m of ctx.current.members) if ((m.team === 0 || m.team === 1) && m.role !== "host" && !here.has(m.user_id) && !s.mrOut.includes(m.name)) s.mrOut = [...s.mrOut, m.name]; }
      const L = mrRoster();
      if (!L.some((e) => e.team === 0) || !L.some((e) => e.team === 1)) { s.toast = { id: ++s.toastN, text: "Both teams need someone on their list." }; return; }
      s.mrList = L; s.votes = {}; s.mrAsk = null; s.mrOff = []; s.mrAway = [];
      play({ type: "majority/start", n: [L.filter((e) => e.team === 0).length, L.filter((e) => e.team === 1).length] });
    }
    else if (t === "ui/startCall") {
      const L = s.lifeline;
      if (!L || L.key !== "friend" || !L.wait) return;
      s.lifeline = { ...L, wait: undefined, deadline: Date.now() + (L.left || T().tFriend) * 1000, left: undefined };
    }
    else if (t === "ui/pauseFriend") {
      const L = s.lifeline;
      if (!L || L.key !== "friend" || L.wait) return;
      if (L.deadline) s.lifeline = { ...L, deadline: null, left: Math.max(0, (L.deadline - Date.now()) / 1000) };
      else if (L.left) s.lifeline = { ...L, deadline: Date.now() + L.left * 1000, left: undefined };
    }
    else if ((t === "decided/more" || t === "decided/stop") && s.decided) {
      const key = s.decided.key;
      s.decided = null;
      play({ type: t === "decided/more" ? "mini/fun" : "mini/stop", key });
      /* stopped: the decided screen said it all, so no summary (29 Oct) */
      if (t === "decided/stop") play({ type: PREFIX[key] + "/done" });
    }
    else if (t === "tie/more" || t === "tie/stop") {
      const more = t === "tie/more", sc = s.screen;
      if (sc === "dishTie") play({ type: more ? "dish/more" : "dish/stop" });
      else if (sc === "mapTie") play({ type: more ? "map/more" : "map/stop" });
      else if (sc === "rouletteTie") play({ type: more ? "roulette/more" : "roulette/stop" });
      else if (sc === "battleLevel") {
        if (more) applyFx([{ go: "battleTie" }]);
        else {
          /* called there: half the Battle's points each */
          const b = g.battle, half = Math.floor((g.battlePts || g.miniPts) / 2);
          b.stage = "done"; b.done = true; b.winner = null; b.awarded = true; b.award = [half, half];
          g.teams[0].score += half; g.teams[1].score += half;
          b.note = `Tied: called there, ${half} point${half === 1 ? "" : "s"} each.`;
          applyFx([{ sound: "point" }, { go: "battleSummary" }]);
        }
      } else if (TIES[sc]) {
        const T = TIES[sc];
        if (more) applyFx([{ go: T.q }]);              // the tie-breaker the engine already lined up
        else {
          const m = miniState(g, T.key);
          m.qs.pop(); m.tieLegs = Math.max(0, (m.tieLegs || 1) - 1);
          m.done = true; m.verdict = { winner: null, needsHost: false, note: "" };
          play({ type: T.award, w: "split" });
          applyFx([{ go: T.summary }]);
        }
      }
      narrate();
    }
    else if (t === "ui/next") {
      if (s.screen === "closestReveal") play({ type: "closest/win", w: closestWinner(), gA: s.guesses[0], gB: s.guesses[1] });
      else if (s.screen === "flagReveal") play({ type: "flag/verdict", w: okW() });
      else if (s.screen === "mapReveal") play({ type: "map/verdict", w: okW() });
      else if (s.screen === "sayReveal") play({ type: "say/verdict", w: sayW(), said: sayWords(s, current()), ok: [!!s.ok[0], !!s.ok[1]] });
      else if (s.screen === "pinReveal") play({ type: "pin/settle", pins: [s.pins[0], s.pins[1]] });
      else if (s.screen === "airportReveal") {
        /* (the buzzer, 29 Nov: the RIGHT that ended the board was turned down and the other team never had its go: a
           new board for both, as What Do You See? does) */
        const ender = ([0, 1] as const).find((t) => s.app[t] && !s.typed[other(t)] && !s.seeOut[other(t)]);
        if (okW() === "none" && ender != null && !s.ok[ender] && g.airportGame.spare.length) { play({ type: "airport/swap" }); s.toast = { id: ++s.toastN, text: "The call changed: a new board for both teams." }; }
        else play({ type: "airport/verdict", w: okW() });
      }
      else if (s.screen === "rouletteReveal") play({ type: "roulette/verdict", ok: [!!s.ok[0], !!s.ok[1]] });
      else if (s.screen === "stakesReveal") play({ type: "stakes/verdict", ok: [!!s.ok[0], !!s.ok[1]] });
      else if (s.screen === "foolReveal" && s.fool) play({ type: "fool/settle", opts: s.fool.opts, picks: [...s.foolPicks] });
      else if (s.screen === "seeReveal") {
        /* the RIGHT that ended the picture early was turned down (the host, or a contest), and the other team never had
           its go: a new picture for both, as the Cocktail or Dish does, not "Nobody got it" */
        const w = seeWinner(s.ok, s.seeAt), ender = ([0, 1] as const).find((t) => s.app[t] && !s.typed[other(t)] && !s.seeOut[other(t)]);
        if (w === "none" && ender != null && !s.ok[ender] && g.seeGame.spare.length) { play({ type: "see/swap" }); s.toast = { id: ++s.toastN, text: "The call changed: a new picture for both teams." }; }
        else play({ type: "see/verdict", w, ms: w === 0 || w === 1 ? s.seeAt[w] : null });
      }
      else if (s.screen === "comebackReveal" && g.comeback) play({ type: "comeback/verdict", ok: !!s.ok[g.comeback.teams[0]] });
      else if (s.screen === "majorityReveal") { mrWho(s); play({ type: "majority/settle", right: mrTally(s).right }); }
    }
    else if (t === "ui/sdRight" && s.sdBuzz != null && sdRecord(s, s.sdBuzz, true)) play(s.screen === "battleTie" ? { type: "battle/tbWin", w: s.sdBuzz } : { type: "sudden/win", w: s.sdBuzz });
    else if (t === "ui/sdWrong" && s.sdBuzz != null && sdRecord(s, s.sdBuzz, false)) {
      /* the answer that came in first was wrong: the other captain's, if it's in, is next up for the host's call */
      const b = s.sdBuzz, o = other(b), bz = sdBuzzer(s);
      s.sdOut[b] = true; s.typed[b] = null; s.sdBuzz = null; s.buzzAt = 0;
      if (s.sdOut[0] && s.sdOut[1]) play(s.screen === "battleTie" ? { type: "battle/tbWin", w: "none" } : { type: "sudden/win", w: "none" });
      /* (the buzzer: that team is out of this one, the clock goes on, the other team can buzz: the Cocktail or Dish's words) */
      else if (bz) { applyFx([{ sound: "wrong" }, { timer: "resume" }]); s.toast = { id: ++s.toastN, text: `${iso(g.teams[b].name)} are out of this one. ${iso(g.teams[o].name)}, it's yours to get.` }; }
      else if (s.typed[o]) { s.sdBuzz = o; s.toast = { id: ++s.toastN, text: `${iso(g.teams[b].name)}: wrong. ${poss(iso(g.teams[o].name))} answer is next.` }; }
      else s.toast = { id: ++s.toastN, text: `${iso(g.teams[b].name)}: wrong. ${iso(g.teams[o].name)} can still win it.` };
    }
    else if (t === "dish/wrong") { const b = g.dishGame.leg.buzz; play(move); if (b != null) s.typed[b] = null; s.buzzAt = 0; }
    else if (t === "battle/tbWin") play({ ...move, byHost: true });
    else play(move);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyFx, play, reveal, seeMiss, current, closeContest, applyCall]);

  /* ---- a captain's own moves: answers, buzzes, lifelines (no step bump:
     a captain typing doesn't change what the host is deciding) ---- */
  /* Returns true when taken, false to drop it quietly (a stale or doubled tap), or a short
     reason the TV puts up as a toast, so a refused tap is never a mystery. */
  const captainInput = useCallback((kind: string, team: 0 | 1, p: G): boolean | string => {
    const s = st.current, g = s.g, sc = s.screen;
    const nm = (t: 0 | 1) => iso(g.teams[t].name);
    /* An answer is never thrown away: one sent while the TV is asleep or the game is paused (typed
       before the pause landed) is taken and checked as usual; the clock stays stopped meanwhile.
       Anything else waits for the TV, and says so. */
    if (kind !== "answer" && s.tvAway) return (phoneRef.current ? "The game phone's screen was asleep. Tap again." : "The TV's screen was asleep. Tap again.");
    if (kind !== "answer" && s.paused) return "The game is paused.";
    /* (What Do You See?, Fool Me Twice and the Comeback: not while paused. Drop the Pin and Guess the Airport: a pin or
       answer that lands while paused is kept, and the reveal waits for Resume, as with 3 to 8 teams: 23 Nov, the owner;
       till then refused, 23 Oct) */
    /* (Fool Me Twice: kept too, the next step waiting for Resume, as with 3 to 8: 25 Nov, the owner) */
    /* (the Comeback: kept too, the reveal waiting for Resume, as with 3 to 8: 25 Nov, the owner) */
    if (s.paused && (sc === "seeQ" || sc === "airportQ")) return "The game is paused.";
    const rd = g.rounds[g.r];
    if (kind === "lifeline") {
      if (p.key === "dbl" && sc === "roundIntro") { play({ type: "round/armDbl", i: team }); return true; }
      /* lifelines before the answer goes in, not after (nor once the clock has run out) */
      if ((p.key === "friend" || p.key === "dip") && sc === "ask" && (s.timeUp || (s.deadline && Date.now() >= s.deadline))) return "Time's up.";
      if ((p.key === "friend" || p.key === "dip") && sc === "ask" && !s.lifeline && !s.pending && turnTeam() === team && !s.typed[team]) {
        /* (all three in one round if they like: 8 Nov, the owner) */
        if (!g.teams[team].ll[p.key]) return false;
        play({ type: "round/lifeline", key: p.key, i: team });
        /* Double Dip needs no pause card here: the captain's phone simply shows a second box */
        if (p.key === "dip") { s.lifeline = null; applyFx([{ timer: "resume" }]); }
        return true;
      }
      return false;
    }
    if (kind === "buzz") {
      if (sc === "dishQ") {
        const L = g.dishGame.leg;
        if (L.out[team]) return `${nm(team)} are out of this one.`;
        /* (a second tap on Buzz: theirs is already in) */
        if (L.buzz != null) return L.buzz === team ? true : `${nm(L.buzz)} buzzed first.`;
        play({ type: "dish/buzz", w: team }); s.buzzAt = Date.now(); s.seeBy = typeof p.by === "string" && p.by ? p.by : g.teams[team].captain || null; return true;
      }
      /* What Do You See? (12 Nov, the owner: a buzzer): the first team to buzz stops the picture where it is, and has 10
         seconds to say it out loud, and its captain to type it. Any player on the team can buzz (p.by: who did) */
      /* (Guess the Airport the same: 29 Nov, the owner) */
      if (sc === "seeQ" || sc === "airportQ") {
        const err = seeBuzzErr(s.seeOut, s.seeBuzz, team);
        if (err === "out") return `${nm(team)} are ${outOf(sc === "seeQ" ? "see" : "airport")}.`;
        if (err != null) return err === "again" ? true : `${nm(err as 0 | 1)} buzzed first.`;
        if (!s.deadline) return false;
        s.seeAt[team] = seeBuzzMs(s.total, s.deadline, Date.now());
        s.seeBuzz = team; s.buzzAt = Date.now(); s.seeBy = typeof p.by === "string" && p.by ? p.by : g.teams[team].captain || null;
        applyFx([{ timer: "pause" }, { sound: "soft" }]);
        return true;
      }
      /* sudden death with a host: the buzzer (2 Dec, the owner), as the Cocktail or Dish: the clock stops while they answer */
      if (sdBuzzer(s)) {
        if (s.contest) return contestWait();
        const err = seeBuzzErr(s.sdOut, s.sdBuzz, team);
        if (err === "out") return `${nm(team)} are out of this one.`;
        if (err != null) return err === "again" ? true : `${nm(err as 0 | 1)} buzzed first.`;
        if (!s.deadline) return s.timeUp ? "Time's up." : false;
        s.sdBuzz = team; s.buzzAt = Date.now(); s.seeBy = typeof p.by === "string" && p.by ? p.by : g.teams[team].captain || null;
        applyFx([{ timer: "pause" }, { sound: "soft" }]);
        return true;
      }
      /* (no buzzer in the tie-breaker, nor in sudden death with no host: a phone a version behind still says why) */
      if (sc === "sudden" || sc === "battleTie") return "No buzzer: type your answer and send it.";
      return false;
    }
    if (kind !== "answer") return false;
    /* an answer says which question it's for (the phone's k): one sent in the last second of a question,
       landing once the next is up, is the old one's and goes nowhere (20 Oct: "Days" counted for two) */
    /* (Fool Me Twice: a lie or a pick for an earlier screen says so, on that phone, as with 3 to 8: 25 Nov) */
    if (typeof p.k === "string" && p.k !== draftKey()) return sc === "foolPick" && /\|foolWrite$/.test(p.k) ? FOOL.lateUp : sc === "foolWrite" || sc === "foolPick" ? FOOL.lateLast : false;
    const texts = (Array.isArray(p.texts) ? p.texts : [p.text]).map((x: unknown) => String(x ?? "").trim().slice(0, 80)).filter(Boolean);
    /* no host: the first answer sent is the one checked. The app's RIGHT stands at once (nobody can take
       it away); a WRONG waits a few seconds, in case the other captain wants to give it to them. */
    const check = (kindP: PKind, q: G) => {
      /* with a host, the answer waits for their call, and its clock stops where it was (it ran on, and
         the teams thought something was wrong: 20 Oct); their call starts the next one */
      if (!s.nohost) { applyFx([{ timer: "pause" }]); return; }
      /* the host away on a question only a person can judge (Know the Host): it waits for them */
      if (hostOnly(q)) { applyFx([{ timer: "pause" }]); s.toast = { id: ++s.toastN, text: "Only the host can rule on this one. It waits for them." }; return; }
      const v = !!matchQ(s.typed[team], q);
      applyFx([{ timer: "pause" }]);
      s.pending = { kind: kindP, team, text: (s.typed[team] || []).join(" / "), v, until: Date.now() };
      settle(false);
    };
    if (sc === "ask" || sc === "steal") {
      /* one answer: once it's sent it's locked, host or no host */
      if (!texts.length) return false;
      if (team !== turnTeam()) return `It's ${poss(nm(turnTeam()))} turn to answer.`;
      if (s.typed[team]) return `${poss(nm(team))} answer is already in.`;
      if (s.pending) return "Wait for the call on the last answer.";
      if (s.lifeline) return "Wait for the lifeline to finish.";
      const dip = sc === "ask" && (rd.llUsed[team] || []).includes("dip");
      s.typed[team] = texts.slice(0, dip ? 2 : 1);
      /* with a host, an answer that lands after time's up still goes to them, marked as late (the 4 Nov audit, 1.15) */
      if (s.timeUp) s.typedLate = team;
      check(sc, current());
      return true;
    }
    /* Fool Me Twice (16 Nov, the owner): each captain writes a lie, once; the truth (any way of writing it) isn't one,
       and the phone is told so while there's time to write another. Then each picks the one it thinks is true, never
       its own lie. Everyone in, and it moves on */
    if (sc === "foolWrite") {
      if (!texts.length) return false;
      /* (the words: lib/minis/fool.ts, every setup) */
      if (s.foolLies[team] != null) return FOOL.lieIn;
      /* (the engine's check, every setup: 27 Nov, the merge) */
      const q = current(), r = QMB.foolLie(texts[0], q, acceptFor(q)) as { lie?: string; err?: "noLie" | "truth" };
      if (r.err) return FOOL[r.err];
      s.foolLies[team] = r.lie!;
      /* (the last lie brings the picks up: taps from the writing screen, the host's Reveal now, are stale now: 19 Nov;
         paused, it waits for Resume) */
      if (!s.paused && s.foolLies[0] != null && s.foolLies[1] != null) { reveal(); s.step++; }
      return true;
    }
    if (sc === "foolPick") {
      const k = Number(p.pick), err = QMB.foolPickErr(s.fool?.opts, s.foolPicks[team], team, k) as "pickIn" | "pickOne" | "ownLie" | null;
      if (err) return FOOL[err];
      s.foolPicks[team] = k;
      if (!s.paused && s.foolPicks[0] != null && s.foolPicks[1] != null) { reveal(); s.step++; }
      return true;
    }
    /* The Comeback: only the captain of the team playing for it answers, once; the app checks it at once (the reveal) */
    if (sc === "comebackQ" && g.comeback) {
      const t = g.comeback.teams[0] as 0 | 1;
      if (!texts.length) return false;
      /* (the 3-8 team words, every setup: 25 Nov, the owner) */
      if (team !== t) return CB_NOT_YOURS;
      if (s.typed[team]) return CB_IN;
      s.typed[team] = texts.slice(0, 1);
      if (!s.paused) reveal();
      return true;
    }
    if (sc === "miniQ") {
      const n = QMB.parseNumber(String(p.n ?? ""), current()?.question);   // "1.5 million", "2k", "€25"...
      if (s.guesses[team] != null) return `${poss(nm(team))} guess is already in.`;
      if (!Number.isFinite(n)) return "That isn't a number.";
      s.guesses[team] = n;
      if (s.guesses[0] != null && s.guesses[1] != null) reveal();
      return true;
    }
    if (sc === "battleQ") {
      if (!texts.length) return false;
      if (team !== g.battle.cap) return `It's ${poss(nm(g.battle.cap))} turn in the Battle.`;
      if (s.pending) return "Wait for the call on the last answer.";
      s.typed[team] = texts.slice(0, 1);
      check("battle", current());
      return true;
    }
    if (sc === "pinQ") {
      /* Drop the Pin: one pin each, locked in; both in, and it's the reveal */
      const pin = asPin(p.pin);
      if (s.pins[team]) return `${poss(nm(team))} pin is already in.`;
      if (!pin) return "That pin didn't come through. Drop it again.";
      s.pins[team] = pin;
      if (s.pins[0] && s.pins[1] && !s.paused) reveal();
      return true;
    }
    /* What Do You See? (12 Nov, the owner: a buzzer): only the team that buzzed answers, once, and the app checks it the
       moment it lands. Right: it's theirs, and the picture ends (the reveal). Wrong: that team is out of this picture,
       the clock goes on and the other team can buzz */
    if (sc === "seeQ" || sc === "airportQ") {
      if (!texts.length) return false;
      const err = seeAnswerErr(s.seeOut, s.seeBuzz, team);
      if (err === "out") return `${nm(team)} are ${outOf(sc === "seeQ" ? "see" : "airport")}.`;
      if (err != null) return err === "first" ? "Buzz first, then say it and type it." : `${nm(err as 0 | 1)} buzzed first.`;
      if (s.typed[team]) return `${poss(nm(team))} answer is already in.`;
      s.typed[team] = texts.slice(0, 1); s.buzzAt = 0;
      if (matchQ(s.typed[team], sc === "seeQ" ? g.seeGame.qs[g.seeGame.i] : g.airportGame.qs[g.airportGame.i])) reveal(); else seeMiss(team, false);
      return true;
    }
    if (sc === "flagQ" || sc === "mapQ" || sc === "sayQ" || sc === "rouletteQ" || sc === "stakesQ") {
      if (!texts.length) return false;
      if (s.typed[team]) return `${poss(nm(team))} answer is already in.`;
      s.typed[team] = texts.slice(0, 1);
      /* (both in is the reveal, but not while paused: an answer on its way when the pause landed is kept, and the
         reveal waits for Resume: 19 Nov review) */
      if (s.typed[0] && s.typed[1] && !s.paused) reveal();
      return true;
    }
    if (sc === "dishQ" && g.dishGame.leg.buzz === team && texts.length && !s.pending) { s.typed[team] = texts.slice(0, 1); check("dish", current()); return true; }
    /* sudden death and the Battle's tie-breaker (7 Nov, the owner: no buzzer): both captains type at once, one answer
       each. No host: the app checks each as it lands, so the first right one sent wins. With a host: they rule on the
       answers in the order they came (the first one in is "up", pub.buzz) */
    /* (with a host, sudden death is a buzzer: only the team that buzzed types, once; the host rules on it) */
    if (sdBuzzer(s) && texts.length) {
      if (s.contest) return contestWait();
      const err = seeAnswerErr(s.sdOut, s.sdBuzz, team);
      if (err === "out") return `${nm(team)} are out of this one.`;
      if (err != null) return err === "first" ? "Buzz first, then say it and type it." : `${nm(err as 0 | 1)} buzzed first.`;
      if (s.typed[team]) return `${poss(nm(team))} answer is already in.`;
      s.typed[team] = texts.slice(0, 1); s.buzzAt = 0;
      return true;
    }
    if (((sc === "sudden" && g.sdReady) || sc === "battleTie") && texts.length) {
      if (s.contest) return contestWait();
      if (s.sdOut[team]) return `${nm(team)} is out of this one.`;
      if (s.typed[team]) return `${poss(nm(team))} answer is already in.`;
      if (s.pending) return "Wait for the call on the last answer.";
      s.typed[team] = texts.slice(0, 1);
      const kindP: PKind = sc === "sudden" ? "sudden" : "battleTie", q = current();
      if (s.nohost && !hostOnly(q)) { s.pending = { kind: kindP, team, text: texts[0], v: !!matchQ(s.typed[team], q), until: Date.now() }; settle(false); }
      else if (s.sdBuzz == null) s.sdBuzz = team;
      return true;
    }
    /* an answer that can't go in here still says why (a phone a beat behind) */
    if (texts.length && sc === "dishQ") return s.pending ? "Wait for the call on the last answer." : "Buzz first, then type it.";
    if (texts.length && sc === "sudden") return "Wait for the question.";
    return false;
  }, [applyFx, current, play, reveal, seeMiss, settle, contestWait, draftKey]);

  /* time's up with nothing sent: what the captain had typed is their answer (and the TV says so) */
  const takeDraft = useCallback((team: 0 | 1): boolean => {
    const s = st.current, d = s.drafts[team];
    s.drafts[team] = null;
    if (!d || d.k !== draftKey()) return false;
    const mini = s.screen === "miniQ", pin = s.screen === "pinQ";
    if (pin ? !d.pin : mini ? !d.n : !d.texts.length) return false;
    const was = s.screen;
    if (captainInput("answer", team, pin ? { pin: d.pin } : mini ? { n: d.n } : { texts: d.texts }) !== true) return false;
    /* (What Do You See?: a wrong one, and the note already says who is out and who can still buzz) */
    if (was === "seeQ" && s.screen === "seeQ") return true;
    /* (no message: it just goes in, every game, every setup: 23 Nov, the owner) */
    return true;
  }, [captainInput, draftKey]);

  /* No host, a new question asked for: only while nobody has answered this one, nor had a go at it
     (null), else why not. (A lifeline open, or a buzz in the cocktail or dish, counts as a go.) */
  const answeredYet = useCallback((): string | null => {
    const s = st.current, g = s.g;
    if (s.contest) return `One at a time: ${poss(iso(g.teams[s.contest.by].name))} contest is open.`;
    if (s.lifeline) return "Wait for the lifeline to finish.";
    /* (an answer already in no longer stops it: the new question clears what was sent, every game, every setup:
       23 Nov, the owner, "if the host decides or both captains agree, why not") */
    return null;
  }, []);
  /* ...not changed after all (No, no answer, too late): the clock that stopped for it goes on */
  const swapBack = useCallback((A: NonNullable<TvState["agree"]>) => {
    const s = st.current;
    if (A.kind === "swap" && A.held && s.paused) { s.paused = false; applyFx([{ timer: "resume" }]); }
  }, [applyFx]);

  /* a captain's tap on a host-style button: who may, where, and when */
  const captainMove = useCallback((team: 0 | 1, move: G): boolean | string => {
    const s = st.current, g = s.g, sc = s.screen;
    const rule = CAPTAIN_MOVES[move.type];
    if (!rule || (rule.nohostOnly && !s.nohost) || !inScreen(rule.where, sc)) return false;
    const t = move.type as string;
    if (t === "ui/introGo" && !g?.nightIntro) return false;
    if (g?.nightIntro && t !== "ui/introGo" && t !== "ui/askScore" && t !== "ui/agree") return INTRO_WAIT;
    /* the lead captain moves the night on; if they haven't after a while, the other captain may */
    if (rule.who === "lead" && leadTeam() !== team && Date.now() - s.waitSince < T_NEXT_FALLBACK * 1000) {
      const lead = g.teams[leadTeam()];
      return `${iso(lead.captain || lead.name)} moves the game on. You can in ${Math.max(1, Math.ceil(T_NEXT_FALLBACK - (Date.now() - s.waitSince) / 1000))} s.`;
    }
    /* the night doesn't move on past a contest: the other captain answers it first (or its time runs out) */
    if (s.contest && NEXT_MOVES.has(t)) return contestWait();
    if (t === "ui/closeLifeline") { if (!s.lifeline || s.lifeline.team !== team) return false; }
    else if (t === "sudden/go") { if (g.sdReady) return false; }
    /* a contest: one at a time, each call once, and only a call something was typed for */
    else if (t === "ui/contest") {
      if (s.contest) return `One at a time: ${poss(iso(g.teams[s.contest.by].name))} contest is open.`;
      const c = callsOf(s).find((x) => x.id === move.id);
      if (!c) return false;
      if (c.done) return c.text ? "That call has already been looked at." : "Nothing was typed there.";
      /* your own team's WRONG, or the other team's RIGHT: never your own RIGHT (it could only cost you)
         nor their WRONG (it could only help them) */
      if (c.team === team ? c.ok : !c.ok) return "Contest your own team's WRONG, or the other team's RIGHT.";
    }
    /* with no host, the other captain answers it (not the one who contested) */
    else if (t === "ui/skipHostQ") {
      if (!s.skipHostQ) return "The host can still rule on this one.";
      s.skipHostQ = false; s.step++;
      play({ type: "round/skip" });
      return true;
    }
    else if (t === "ui/contestOk") { if (!s.contest || team !== other(s.contest.by) || typeof move.v !== "boolean") return false; }
    else if (t === "ui/pauseFriend") { if (!s.lifeline || s.lifeline.key !== "friend" || leadTeam() !== team) return false; }
    /* Majority Rules, no host: a captain asks to take an absent teammate off the list; the other captain says yes or no */
    else if (t === "ui/mrOut") {
      const n = bare(move.name), m = ctx.current.members.find((x) => x.name === n), during = s.screen !== "majorityIntro";
      /* (after Start: anyone on the fixed list, the room or not: someone who has left has no seat to look up) */
      const mt = during ? (s.mrList || []).find((x) => x.name === n)?.team : m?.team;
      if (mt !== team || m?.role === "host") return false;
      const list = during ? s.mrOff : s.mrOut;
      if (list.includes(n)) { if (during) { s.mrOff = s.mrOff.filter((x) => x !== n); s.toast = { id: ++s.toastN, text: MAJ.onNext(iso(n)) }; } else s.mrOut = s.mrOut.filter((x) => x !== n); return true; }   // back on the list: no need to ask
      if (m && (s.mrHere || []).includes(m.user_id)) return `${iso(n)} is here: everyone here plays.`;
      if (s.mrAsk) return `One at a time: ${iso(s.mrAsk.name)} first.`;
      s.mrAsk = { name: n, team, until: Date.now() + T().tContest * 1000 };
      return true;
    }
    else if (t === "ui/mrOutOk") {
      const A = s.mrAsk;
      if (!A || team === A.team || typeof move.v !== "boolean") return false;
      s.mrAsk = null;
      const during = s.screen !== "majorityIntro";
      if (move.v) { if (during) s.mrOff = [...s.mrOff, A.name]; else s.mrOut = [...s.mrOut, A.name]; }
      s.toast = { id: ++s.toastN, text: move.v ? (during ? MAJ.offNext(iso(A.name)) : `${iso(A.name)} is off ${poss(iso(g.teams[A.team].name))} list for this one.`) : `${iso(A.name)} stays on the list.` };
      return true;
    }
    /* no host: either captain asks to set the total scores; the other captain agrees, or nothing changes */
    else if (t === "ui/askScore") {
      const n = (x: unknown) => Math.max(0, Math.min(999, Math.floor(Number(x))));
      if (!Number.isFinite(Number(move.a)) || !Number.isFinite(Number(move.b))) return false;
      if (s.agree) return `One at a time: ${poss(iso(g.teams[s.agree.team].name))} request is open.`;
      const a = n(move.a), b = n(move.b), from: [number, number] = [g.teams[0].score, g.teams[1].score];
      if (a === from[0] && b === from[1]) return "Those are the scores already.";
      /* (the TV and both captains' phones show it while it's open: no toast as well) */
      s.agree = { id: Date.now(), kind: "score", team, until: Date.now() + T_AGREE * 1000, a, b, from };
      return true;
    }
    /* ...or a new question, before anyone has answered it: the clock stops (and the question hides, as for a
       Pause) while the other captain decides */
    else if (t === "ui/askSwap") {
      if (s.agree) return `One at a time: ${poss(iso(g.teams[s.agree.team].name))} request is open.`;
      if (s.tvAway) return (phoneRef.current ? "The game phone's screen was asleep. Tap again." : "The TV's screen was asleep. Tap again.");
      const why = answeredYet();
      if (why) return why;
      if ((!s.deadline && !s.paused) || (s.deadline && Date.now() >= s.deadline)) return "Time's up.";
      const held = !!s.deadline;
      if (held) { applyFx([{ timer: "pause" }]); s.paused = true; s.pausedBy = ""; }
      s.agree = { id: Date.now(), kind: "swap", team, until: Date.now() + T_AGREE * 1000, screen: sc, key: draftKey(), held, what: swapWord(sc, currentQ(s)) };
      return true;
    }
    /* ...or to skip the game on now (1 Dec): its points are taken back, straight on to the next game */
    else if (t === "ui/askSkip") {
      if (s.agree) return `One at a time: ${poss(iso(g.teams[s.agree.team].name))} request is open.`;
      if (!skipKey(s) || !s.skipFrom) return "There's no game to skip here.";
      s.agree = { id: Date.now(), kind: "skip", team, until: Date.now() + T_AGREE * 1000, label: s.skipFrom.label, what: skipName(s) };
      return true;
    }
    /* (the clock stays stopped for the answer: no Resume meanwhile) */
    else if (t === "ui/pause" && s.agree?.kind === "swap") return `Waiting for ${poss(iso(g.teams[other(s.agree.team)].name))} captain: a new ${s.agree.what}, or not.`;
    /* ...and the other captain's answer (to that request: id), not the one who asked */
    else if (t === "ui/agree") {
      const A = s.agree;
      if (!A || team === A.team || typeof move.v !== "boolean" || move.id !== A.id) return false;
      s.agree = null;
      const by = iso(g.teams[team].name);
      if (A.kind === "skip") {
        if (!move.v) { s.toast = { id: ++s.toastN, text: `${by} said no: ${A.what} goes on.` }; return true; }
        if (s.skipFrom?.label !== A.label) return true;                                  // moved on meanwhile: nothing to skip
        skipGame("Both captains agreed");
        return true;
      }
      if (A.kind === "swap") {
        if (!move.v) { swapBack(A); s.toast = { id: ++s.toastN, text: `${by} said no: the ${A.what} stays.` }; return true; }
        if (s.screen !== A.screen || draftKey() !== A.key) return true;                 // moved on meanwhile: nothing to change
        /* (a contest or a lifeline opened meanwhile: it waits) */
        if (answeredYet()) { swapBack(A); s.toast = { id: ++s.toastN, text: answeredYet()! }; return true; }
        s.toast = null;
        hostMove({ type: SWAPS[sc] });
        s.step++;
        /* nothing spare at these levels: the same one goes on (the engine's toast says so); else a new one, a fresh clock */
        if (draftKey() === A.key) swapBack(A);
        else s.toast = { id: ++s.toastN, text: `Both captains agreed. ${(s.toast as Pub["toast"])?.text || `A new ${A.what}.`}` };
        return true;
      }
      if (!move.v) s.toast = { id: ++s.toastN, text: `${by} said no: the scores stay as they were.` };
      /* points won since the request was made would be wiped out: nothing changes, ask again */
      else if (g.teams[0].score !== A.from[0] || g.teams[1].score !== A.from[1]) s.toast = { id: ++s.toastN, text: "The scores changed meanwhile, so they stay as they are. Ask again if they're still wrong." };
      else {
        g.teams[0].score = A.a; g.teams[1].score = A.b; reStake(); mcLeaderSync(s);
        s.toast = { id: ++s.toastN, text: `Both captains agreed: ${iso(g.teams[0].name)} ${A.a}, ${iso(g.teams[1].name)} ${A.b}.` };
      }
      return true;
    }
    else if (t === "majority/start" && (!mrRoster().some((e) => e.team === 0) || !mrRoster().some((e) => e.team === 1))) return "Both teams need someone on their list.";
    /* Secret Stakes: a captain's bet, for their own team, once (it's locked in) */
    else if (t === "stakes/pick") {
      const S = g.stakesGame as SkGame;
      if (S?.picks?.[team]) return SK_BET_IN;
      if (s.paused && !s.awayPaused) return "The game is paused.";    // (the TV asleep pauses itself: a bet meanwhile still counts)
      /* (a bet tapped on themes that have just been changed: not on the new ones, 14 Nov) */
      if (move.theme != null && S?.rounds?.[S.i]?.themes[Number(move.k)] !== move.theme) return SK_THEMES_CHANGED;
      if (!Number.isInteger(move.k) || !QMB.stakesBetOk(S?.rounds?.[S.i]?.themes.length || 0, Number(move.k), String(move.level))) return SK_BET_BAD;
      const was = s.screen;
      play({ type: t, t: team, k: Number(move.k), level: String(move.level) });
      /* (both bets in: the questions are up, and taps from the betting screen are stale now) */
      if (s.screen !== was) s.step++;
      return true;
    }
    /* the losers pick: only the losing team's captain, once */
    else if (t === "losers/pick") {
      if (g.losers?.team !== team || g.losers?.picked) return false;
      if (s.paused && !s.awayPaused) return "The game is paused.";
      play({ type: t, key: move.key, theme: move.theme, level: move.level });
      return true;
    }
    else if (t === "ui/startCall") { if (!s.lifeline?.wait || s.lifeline.team !== team) return false; }
    else if (t === "ui/exit") { /* either captain, with no host */ }
    else if (rule.who === "turn" && turnTeam() !== team) return false;
    else if (rule.who === "other" && turnTeam() === team) return false;

    if (t === "ui/contest") openContest(move.id, team);
    else if (t === "ui/contestOk") closeContest(!!move.v, false);
    else if (t === "auction/raise") {
      const n = Math.floor(Number(move.n));
      if (!(n > g.auction.bid)) return `Bid more than ${g.auction.bid}.`;
      if (n > MAX_BID) return `Bids go up to ${MAX_BID}.`;
      if (s.bids.leg !== g.auction.leg) s.bids = { leg: g.auction.leg, by: [null, null] };
      s.bids.by[team] = n;
      play({ type: t, n });
    }
    else { if (t === "ui/pause") s.pausedBy = g.teams[team].captain || g.teams[team].name; hostMove(move); }
    return true;
  }, [hostMove, play, openContest, closeContest, contestWait, answeredYet, swapBack, applyFx, draftKey]);

  /* a tap the TV won't take: say why on the TV (and the update ends the phone's "Sending…") */
  const refused = useRef<string | null>(null);        // why the tap being handled was turned down (for its receipt)
  const took = useRef(false);                          // ...or that it was taken
  /* (quiet: on that captain's phone only, not on the TV: Fool Me Twice's "That's the truth, write a lie!" on the TV
     would tell the room that team knows the truth, 16 Nov) */
  const refuse = useCallback((why: string, quiet = false) => { const s = st.current; refused.current = why; if (!quiet) s.toast = { id: ++s.toastN, text: why }; void publish(); }, [publish]);

  /* ---- the inbox ---- */
  const handle = useCallback(async (a: Action) => {
    const { room } = ctx.current, s = st.current;
    let { members } = ctx.current;
    /* a game restored without its questions yet (the download failed, being tried again): the tap is refused, not
       taken and dropped; the phone shows why */
    if (s.g && !s.bank && a.kind !== "suggest" && a.kind !== "count") { refused.current = (phoneRef.current ? "The game is still loading the questions. Try again in a moment." : "The TV is still loading the questions. Try again in a moment."); return; }
    if (!room) return;
    let from = members.find((m) => m.user_id === a.user_id);
    /* the line-up here can be a beat behind the phones (a captain who claimed a second ago, a
       player who just joined): before refusing or ignoring a tap for that, read it fresh
       (a team named the moment its captain took the armband was dropped: 20 Oct) */
    if ((!from && a.kind !== "count") || (a.kind === "setup" && !readyToStart(members)) || (a.kind === "team_name" && from?.role !== "captain")) {
      const { data } = await sb().from("members").select("*").eq("room", code);
      if (data) { members = data as Member[]; ctx.current.members = members; from = members.find((m) => m.user_id === a.user_id); }
    }
    /* anything a phone sends (its 15-second "I'm here" too, when its realtime link is down) proves it's here */
    /* Fresh by the server's clock, not this laptop's: a TV clock running fast must not decide that
       everyone is away. The gap between "now here" and "sent there" is the clock skew plus the delay;
       the smallest gap seen lately is the skew, so an action is fresh when it's within 30 s of that. */
    { const H = here.current, sent = serverMs(a.at);
      if (sent) { const lag = Date.now() - sent; H.lags = [...H.lags.slice(-29), lag]; if (lag - Math.min(...H.lags) < 30000) H.at[a.user_id] = Date.now(); } }
    if (a.kind === "count") { if (isTvRef.current) onNote(a.user_id, a.payload as Parameters<typeof onNote>[1]); return; }
    /* a reaction, on a game's result (29 Nov, the owner: lib/react.ts): anyone on a team, four each */
    if (a.kind === "react") {
      if (s.g && from && from.role !== "host" && (from.team === 0 || from.team === 1) && reactScreen2(s.screen)
        && takeReaction(s.rx, rxKey2(s), a.user_id, a.payload.r, from.team, from.name, Date.now(), a.payload.tap)) took.current = true;
      return;
    }
    /* what a captain has typed but not sent, for the question on screen: kept, in case the clock runs out first */
    if (a.kind === "draft") {
      const t = from?.team;
      if (s.g && from?.role === "captain" && (t === 0 || t === 1) && a.payload.k === draftKey()) {
        /* (one the server held back, landing after a newer one from the same phone, is old news) */
        const seq = Number(a.payload.seq) || 0, cur = s.drafts[t];
        if (cur && cur.by === a.user_id && cur.k === a.payload.k && (cur.seq || 0) > seq) return;
        const texts = (Array.isArray(a.payload.texts) ? a.payload.texts : []).map((x: unknown) => String(x ?? "").trim().slice(0, 80)).filter(Boolean);
        s.drafts[t] = { k: String(a.payload.k), texts: texts.slice(0, 2), n: String(a.payload.n ?? "").trim().slice(0, 40), pin: asPin(a.payload.pin), by: a.user_id, seq, at: Date.now() };
      }
      return;
    }
    /* the host's phone adds a team (three or more play the 3-8 team game, which takes the lobby over from here) */
    if (a.kind === "setup" && a.payload.teams != null && from?.role === "host" && room.status === "lobby") { await setTeams(code, lobbyState(room), members, Number(a.payload.teams)); return; }
    if (a.kind === "team_name" && from?.role === "captain" && from.team === a.payload.team && room.status === "lobby") {
      const base = lobbyState(room);
      /* (the team's mascot, picked on the captain's phone with the same message as its name: 28 Nov) */
      if (a.payload.mascot != null) {
        const v = Number(a.payload.mascot); if (!Number.isInteger(v) || v < 0 || v >= MASCOT_COUNT) return;
        /* (a mascot the other team has picked is theirs: 28 Nov, the owner) */
        if (takenBy(base.teamMascots, from.team as 0 | 1, 2).has(v)) return;
        const ms = [0, 1].map((t) => pickedOf(base.teamMascots, t)); ms[from.team as 0 | 1] = v;
        lobbyMine.current.teamMascots = ms;
        await sb().from("rooms").update({ state: { ...base, teamMascots: ms } }).eq("code", code);
        return;
      }
      const names = [...(base.teamNames || ["Team A", "Team B"])] as [string, string];
      names[from.team as 0 | 1] = cap1(String(a.payload.name || "").trim().slice(0, TEAM_MAX)) || names[from.team as 0 | 1];
      lobbyMine.current.teamNames = names;
      await sb().from("rooms").update({ state: { ...base, teamNames: names } }).eq("code", code);
      return;
    }
    /* the lobby: my captain is away, so I take the armband */
    if (a.kind === "setup" && a.payload.takeCaptain && room.status === "lobby" && from && from.team != null && from.role === "player") {
      const cap = members.find((m) => m.team === from!.team && m.role === "captain");
      if (!cap) return;
      if (!((room.state.away as string[] | undefined) || []).includes(cap.user_id)) { setLobbyNote(`${cap.name} is still here.`); return; }
      const x = await sb().from("members").update({ role: "player" }).eq("room", code).eq("user_id", cap.user_id);
      if (!x.error) await sb().from("members").update({ role: "captain" }).eq("room", code).eq("user_id", a.user_id);
      return;
    }
    if (a.kind === "setup" && a.payload.start && room.status === "lobby" && starter(members)?.user_id === a.user_id && !readyToStart(members)) {
      sayLobby(notReadyWhy(members) || "Not ready yet.");
      return;
    }
    if (a.kind === "setup" && a.payload.start && room.status === "lobby" && starter(members)?.user_id === a.user_id && readyToStart(members)) {
      const cfgIn = (a.payload.cfg || {}) as G;
      /* the house bank, this TV's own questions, and the starter's (cleaned: never trust a phone) */
      let base: Bank;
      try { base = await loadBank(code); }
      catch (e) { console.error("bank at Start", e); sayLobby((phoneRef.current ? "The game phone couldn't load the questions. Check its internet, then tap Start again." : "The TV couldn't load the questions. Check its internet, then tap Start again.")); return; }
      /* (a losers-pick night has no plan, only the counts: it has rounds or games when either count is set; the 2 Dec bug:
         this check came first and turned every losers night down) */
      const losersIn = cfgIn.losers && typeof cfgIn.losers === "object" ? cfgIn.losers as G : null;
      if (losersIn ? !((Number(losersIn.games) || 0) + (Number(losersIn.rounds) || 0) > 0)
        : !(cfgIn.standard !== false && Number(cfgIn.rounds) > 0) && !(Array.isArray(cfgIn.minis) && cfgIn.minis.length)) { sayLobby("Pick some rounds or a game first."); return; }
      s.custom = cleanList(cfgIn.custom, base.themes);
      /* the host's own questions are kept on this TV too, for next time (and shown in its Settings) */
      if (members.find((m) => m.user_id === a.user_id)?.role === "host") mergeCustom(s.custom, base.themes);
      /* with no host, nothing only a person can judge: not Know the Host, not even one written on this TV,
         and no made-up theme */
      const all = withCustom(base, s.custom);
      s.bank = members.some((m) => m.role === "host") ? all : forNoHost(all);
      const names = lobbyState(room).teamNames || ["Team A", "Team B"];
      const team = (t: 0 | 1) => ({ name: cap1(names[t]), captain: cap1(members.find((m) => m.team === t && m.role === "captain")?.name || ""),
        players: members.filter((m) => m.team === t).map((m) => m.name).join(", ") });
      const diff = cleanDiff(cfgIn.difficulty);
      /* THE LOSERS PICK (30 Nov, the owner): no plan, only how many games and trivia rounds; every game that can play
         on this bank is on the menu, every theme too (never Know the Host), each dealt at its level when it's picked */
      const losers = cfgIn.losers && typeof cfgIn.losers === "object" ? cfgIn.losers as G : null;
      const minis = losers ? [...PARTY_MINIS] : (Array.isArray(cfgIn.minis) ? cfgIn.minis : []).filter((k: string) => PARTY_MINIS.includes(k));
      /* standard rounds can be off (a mini-games-only night), as in Classic */
      const standard = losers ? false : cfgIn.standard !== false;
      if (!standard && !minis.length) return;
      const rounds = Math.max(1, Math.min(14, Math.floor(Number(cfgIn.rounds) || 6)));   // 1 to 14 (11 Nov, the owner)
      /* the host's hand-picked questions and per-theme difficulty (only a host can send them: the picker shows answers) */
      const byHost = members.find((m) => m.user_id === a.user_id)?.role === "host";
      const ids = (x: unknown) => (Array.isArray(x) ? x.filter((v) => typeof v === "string").slice(0, 20) : []) as string[];
      const pickIn = (byHost && cfgIn.picks && typeof cfgIn.picks === "object" ? cfgIn.picks : {}) as Record<string, unknown>;
      const picks = Object.fromEntries(Object.entries(pickIn).map(([t, v]) => [t, ids(v).slice(0, 2)]).filter(([, v]) => v.length === 2));
      const themeDiff = byHost && cfgIn.themeDiff && typeof cfgIn.themeDiff === "object"
        ? Object.fromEntries(Object.entries(cfgIn.themeDiff as Record<string, string>).filter(([, d]) => DIFFS.includes(d))) : {};
      const hand = (k: string) => (byHost ? ids(cfgIn[k]) : []);
      const hosted = members.some((m) => m.role === "host");
      const cfg = { rounds, themes: (Array.isArray(cfgIn.themes) ? cfgIn.themes as string[] : []).filter((t) => hosted || !HOST_ONLY_THEMES.includes(t)), difficulty: diff, standard,
        /* maps, flags and dishes each have their own levels, set with the mini-games (as in Classic) */
        minis, mapLevels: levels(cfgIn.mapLevels, QMB.MAP_ORDER, QMB.MAP_ORDER), flagLevels: levels(cfgIn.flagLevels, QMB.FLAG_LEVEL_KEYS, ["veasy", "easy", "medium", "hard"]),
        dishLevels: levels(cfgIn.dishLevels, QMB.DISH_LEVEL_KEYS, ["c-medium", "d-medium"]), teamA: team(0), teamB: team(1), picks, themeDiff,
        pinLevels: levels(cfgIn.pinLevels, QMB.PIN_ORDER, QMB.PIN_ORDER), airportLevels: levels(cfgIn.airportLevels, QMB.AIRPORT_ORDER, QMB.AIRPORT_ORDER),
        majorityLevels: levels(cfgIn.majorityLevels, QMB.MAJORITY_ORDER, QMB.MAJORITY_ORDER),
        /* What Do You See?: its levels, and (the host, in Advanced) the kinds of picture */
        seeLevels: levels(cfgIn.seeLevels, QMB.SEE_ORDER, QMB.SEE_ORDER), seeKinds: levels(cfgIn.seeKinds, QMB.SEE_KINDS, QMB.SEE_KINDS),
        pickClosest: hand("pickClosest"), pickAuction: hand("pickAuction"), pickSaySame: hand("pickSaySame"), pickMap: hand("pickMap"), pickFlag: hand("pickFlag"), pickDish: hand("pickDish"),
        pickPin: hand("pickPin"), pickAirport: hand("pickAirport"), pickMajority: hand("pickMajority"),
        /* The Comeback (Setup's switch, the owner, 17 Nov): on unless it was switched off (the engine reads g.cfg.comeback) */
        comeback: cfgIn.comeback !== false };
      if (losers) Object.assign(cfg, { mapLevels: QMB.MAP_ORDER, flagLevels: QMB.FLAG_LEVEL_KEYS, dishLevels: QMB.DISH_LEVEL_KEYS, pinLevels: QMB.PIN_ORDER, airportLevels: QMB.AIRPORT_ORDER,
        majorityLevels: QMB.MAJORITY_ORDER, seeLevels: QMB.SEE_ORDER, losers: { games: Number(losers.games) || 0, rounds: Number(losers.rounds) || 0,
          themes: [...new Set(s.bank.bank.filter((q: G) => q.type === "standard" && q.theme && !HOST_ONLY_THEMES.includes(q.theme) && !q.custom).map((q: G) => q.theme as string))].sort() } });
      const g = env().deal.buildGame(cfg);
      partyTrim(g, null, cfg);
      /* The engine always plays "hosted" here: with no host the TV is the host
         (it checks the answers), so steals and buzzers work as with one. */
      g.hostless = false;
      g.alternateFirst = getSettings().alternateFirst;
      s.nohost = !members.some((m) => m.role === "host");
      /* the night's intro comes first (the owner, 1 Nov): the plan on the TV until Let's go */
      g.nightIntro = true;
      /* lifelines off for the night (Setup, the owner, 15 Nov): none left for either team from the start, and none shown */
      if (cfgIn.lifelines === false) { g.noLl = true; g.teams.forEach((t: { ll: Record<string, boolean> }) => { t.ll = { friend: false, dip: false, dbl: false }; }); }
      s.g = g; s.screen = ""; s.lifeline = null; s.pending = null; s.mc = null; s.mcQ = []; s.autoAt = null; s.step = 1; s.scoreLog = []; s.segLog = []; s.skipFrom = null; s.agree = null;
      g.rounds.forEach((r: G) => r.q.forEach((q: G) => applyFx([{ used: q }])));
      play({ type: "game/start" });
      await sb().from("rooms").update({ status: "playing", mode: s.nohost ? "nohost" : "host" }).eq("code", code);
      await publish();
      return;
    }
    /* the host changes the TV's settings from their phone (Setup, Advanced, Settings): saved here, on the TV,
       as if changed on its Settings page; the lobby share below sends them back to the host */
    /* no host: the captain who starts the game changes the timers, and nothing else (Setup, Timers) */
    if (a.kind === "setup" && a.payload.timers && room.status === "lobby" && !members.some((m) => m.role === "host") && starter(members)?.user_id === a.user_id) {
      saveSettings(timersOf(cleanSettings(a.payload.timers)));
      return;
    }
    /* with no host, Team A's captain can forget what this TV has played (Setup's note: 11 Nov, the owner) */
    if (a.kind === "setup" && a.payload.forgetPlayed && room.status === "lobby" && !members.some((m) => m.role === "host") && starter(members)?.user_id === a.user_id) {
      resetPlayed(); return;
    }
    /* the night's lifelines switch, from whoever sets the night up (the host; with no host, the captain starting it), into
       the lobby's state, for How to Play on every phone (30 Nov, the owner) */
    if (a.kind === "setup" && (typeof a.payload.lifelines === "boolean" || typeof a.payload.comeback === "boolean") && room.status === "lobby"
      && (from?.role === "host" || (!members.some((m) => m.role === "host") && starter(members)?.user_id === a.user_id))) {
      /* (and The Comeback's switch, the same way: 2 Dec) */
      const patch: { lifelines?: boolean; comeback?: boolean } = {};
      if (typeof a.payload.lifelines === "boolean" && room.state?.lifelines !== a.payload.lifelines) patch.lifelines = a.payload.lifelines;
      if (typeof a.payload.comeback === "boolean" && room.state?.comeback !== a.payload.comeback) patch.comeback = a.payload.comeback;
      if (Object.keys(patch).length) { Object.assign(lobbyMine.current, patch); void sb().from("rooms").update({ state: { ...lobbyState(room), ...patch } }).eq("code", code).then(() => {}); }
      return;
    }
    if (a.kind === "setup" && (a.payload.settings || a.payload.forgetPlayed || a.payload.draft) && room.status === "lobby" && from?.role === "host") {
      if (a.payload.settings) saveSettings(cleanSettings(a.payload.settings));
      if (a.payload.forgetPlayed) resetPlayed();
      if (a.payload.draft) saveLobbyDraft(code, a.payload.draft);
      return;
    }
    /* the four sound switches and the sounds-and-music slider during the game (1 Dec, the owner): the host's phone; with
       no host, Team A's captain's (the owner: "Captain A should never have the sound option" when there's a host); saved
       here, on the screen playing the game's sound, as if changed in its Settings; the phones see them back with the game */
    if (a.kind === "setup" && a.payload.sound && room.status !== "lobby" && (from?.role === "host" || (from?.role === "captain" && from.team === 0 && s.nohost))) {
      soundSet(cleanSound(a.payload.sound)); await publish(); return;
    }
    if (!s.g || !from) return;
    /* Majority Rules: every player answers, captains too (the host doesn't play) */
    if (a.kind === "answer" && s.screen === "majorityQ") {
      const ok = mrAnswer(from, a.payload as G);
      if (ok === true) took.current = true;            // (the reply goes with the next update: see handleAndReply)
      else if (ok) refused.current = ok;
      return;
    }
    if (a.kind === "judge" && from.role === "host") {
      const move = (a.payload.move || {}) as G;
      const where = HOST_MOVES[move.type];
      if (!where || !inScreen(where, s.screen)) return;
      /* a tap made on an earlier screen (a double tap, a slow phone) is ignored */
      if (!SAME_SCREEN.has(move.type) && a.payload.step !== s.step && !onThis(a.payload as G, String(move.type))) return;
      /* one of the night's moments playing here: nothing moves the screen on until it's over (lib/showHold.ts, 2 Dec) */
      if (showing() && movesOn(move.type)) { if (!phoneRef.current) refuse(SHOW_WAIT, true); return; }
      if (!SAME_SCREEN.has(move.type)) s.step++;
      if (move.type === "ui/pause") s.pausedBy = "The host";
      hostMove(move); took.current = true;
      void publish();
      return;
    }
    /* the Battle: a player's call on their own captain's score, before that captain's first question (29 Oct) */
    if (a.kind === "answer" && from.role === "player" && (s.screen === "battleIntro" || s.screen === "battleHandoff") && s.g?.battle && typeof a.payload.predict === "number") {
      const b = s.g.battle, n = Math.max(0, Math.min(b.n, Math.floor(a.payload.predict as number)));
      if (from.team !== b.cap) { refused.current = s.screen === "battleIntro" ? "Your captain goes second: call it at halftime." : "Your captain has played already."; return; }
      if (s.predict[a.user_id]) { refused.current = "One call each."; return; }
      s.predict = { ...s.predict, [a.user_id]: { name: from.name, team: b.cap as 0 | 1, n } };
      took.current = true;
      return;
    }
    /* What Do You See? (12 Nov, the owner): any player on a team can buzz for it; the captain types the answer */
    /* (the Cocktail or Dish and the Airport too: 29 Nov, the owner) */
    /* (and sudden death with a host: 2 Dec, the owner) */
    if (a.kind === "buzz" && (s.screen === "seeQ" || s.screen === "dishQ" || s.screen === "airportQ" || sdBuzzer(s)) && from.role !== "host" && (from.team === 0 || from.team === 1)) {
      if (s.g?.nightIntro) { refuse(INTRO_WAIT); return; }
      const ok = captainInput("buzz", from.team, { by: from.name });
      if (ok === true) { took.current = true; void publish(); }
      else if (ok) refuse(ok);
      return;
    }
    /* (Fool Me Twice: a player's lie or pick is the captain's to send, and the phone is told: as with 3 to 8, 25 Nov) */
    if (a.kind === "answer" && from.role === "player" && (s.screen === "foolWrite" || s.screen === "foolPick")) { refuse(FOOL.captainOnly, true); return; }
    if (from.role !== "captain" || (from.team !== 0 && from.team !== 1)) return;
    if (a.kind === "next") {
      const move = (a.payload.move || {}) as G, free = SAME_SCREEN.has(move.type);
      if (!free && a.payload.step !== s.step && !onThis(a.payload as G, String(move.type))) return;
      if (showing() && movesOn(move.type)) { if (!phoneRef.current) refuse(SHOW_WAIT, true); return; }
      const ok = captainMove(from.team, move);
      if (ok === true) { took.current = true; if (!free) s.step++; void publish(); }
      else if (ok) refuse(ok);
      return;
    }
    if (["answer", "buzz", "lifeline"].includes(a.kind)) {
      if (s.g?.nightIntro) { refuse(INTRO_WAIT); return; }
      const ok = captainInput(a.kind, from.team, a.payload as G);
      if (ok === true) { took.current = true; void publish(); }
      else if (ok) refuse(ok, /^fool(Write|Pick)$/.test(s.screen));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyFx, captainInput, captainMove, code, draftKey, env, hostMove, play, publish, refuse, resetPlayed]);   // mrAnswer, onNote, sayLobby: stable (refs and setters)

  /* In the lobby, the TV's settings, its own questions and the host's setup go to the host's phone (lib/tv/lobbyShare.ts) */
  useLobbyShare(code, isTv, status, { thin, lastSecret, stamp });
  /* how many unplayed questions each theme has at each level, for Setup's "no new questions left" note (11 Nov) */
  useFreshLeftShare(code, isTv, status, (left) => {
    const room = ctx.current.room; if (!room || room.status !== "lobby") return;
    lobbyMine.current.left = left;
    void sb().from("rooms").update({ state: { ...lobbyState(room), left } }).eq("code", code).then(() => {});
  });
  /* ...and its timers, in the room for everyone (they're no secret): with no host, the captain who starts the game
     sees them and can change them (Setup, Timers: 11 Nov, the owner) */
  useEffect(() => {
    if (!isTv || status !== "lobby") return;
    const put = () => {
      const r = ctx.current.room; if (!r || r.status !== "lobby") return;
      const tm = timersOf(getSettings()), fa = getSettings().flagAway;   // (and whether phones that leave are flagged: How to Play, 2 Dec)
      if (JSON.stringify(r.state?.timers) === JSON.stringify(tm) && r.state?.flagAway === fa) return;
      lobbyMine.current.timers = tm; lobbyMine.current.flagAway = fa;
      void sb().from("rooms").update({ state: { ...lobbyState(r), timers: tm, flagAway: fa } }).eq("code", code).then(() => {});
    };
    const t = setTimeout(put, 400);
    /* (changed on the Settings page in another tab of the TV too: its "storage" event, as the lobby share listens for:
       the settings check, 1 Dec) */
    const onStorage = (e: StorageEvent) => { if (!e.key || e.key.startsWith("qmb.party.")) put(); };
    window.addEventListener("qmb:settings", put); window.addEventListener("storage", onStorage);
    return () => { clearTimeout(t); window.removeEventListener("qmb:settings", put); window.removeEventListener("storage", onStorage); };
  }, [isTv, status, code]);

  /* one of the night's moments starting or ending on this screen: the phones are told, so the buttons that move the
     night on wait for it (lib/showHold.ts, 2 Dec) */
  useEffect(() => {
    if (!isTv) return;
    let t = 0;
    /* (with no TV the moment covers every phone, buttons and all: nothing to tell them) */
    const look = () => { const s = st.current; if (!s?.g) return; const v = showing() && !phoneRef.current; if (v !== !!s.showing) { s.showing = v; void publish(); } };
    const on = () => { look(); clearTimeout(t); t = window.setTimeout(look, SHOW_GAP + 60); };
    window.addEventListener("qmb:show", on);
    return () => { window.removeEventListener("qmb:show", on); clearTimeout(t); };
  }, [isTv, publish]);

  /* fetch the questions while everyone's still joining, not when Start is tapped */
  useEffect(() => { if (isTv) void loadBank(code).catch(() => { /* tried again at Start */ }); }, [isTv, code]);

  /* restore a game in progress after a refresh of the TV */
  useEffect(() => {
    if (!isTv) return;
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey) || "null");
      if (saved?.g && (saved.shape ?? 1) !== SAVE_SHAPE) { try { localStorage.removeItem(saveKey); } catch { /* */ } setBanner("oldSave"); }
      else if (saved?.g) {
        const before = { ...st.current };
        /* savedAt: a copy another phone made, taken over from the server (no TV): the time since it was made is
           taken off every clock, as a pause would (the 4 Nov audit, 1.3: a question ran out during the hand-over) */
        const savedAt = Number(saved.savedAt) || 0;
        delete saved.build; delete saved.shape; delete saved.savedAt; delete saved.inboxLast; delete saved.inboxTags; delete saved.settings;
        Object.assign(st.current, saved);
        /* A reload (or a sleep) hides the page first, which pauses everyone; the
           new page must take that pause back, or the game stays frozen. */
        const s = st.current;
        if (s.tvAway) {
          const d = Date.now() - s.tvAway;
          const dl = s.deadline; s.deadline = null; shiftClocks(s, d); s.deadline = dl;   // (a running clock was parked in s.left)
          if (s.awayPaused && s.left && !s.pending) { s.deadline = Date.now() + s.left * 1000; s.left = 0; }
          if (s.awayPaused) s.paused = false;
          s.tvAway = 0; s.awayPaused = false;
        } else if (savedAt) shiftClocks(s, Math.max(0, Date.now() - savedAt));
        /* Fool Me Twice saved by an older copy without its answers (19 Nov): the list again from the lies kept (our fakes
           for any lost), so the picks and the reveal can't be left with nothing on them */
        if ((s.screen === "foolPick" || s.screen === "foolReveal") && !s.fool && s.g?.foolGame) {
          const q = s.g.foolGame.qs[s.g.foolGame.i];
          if (!Array.isArray(s.foolLies)) s.foolLies = [null, null];
          if (!Array.isArray(s.foolPicks)) s.foolPicks = [null, null];
          if (q) s.fool = QMB.foolOptions(q, s.foolLies, acceptFor(q), Math.random);
        }
        /* The bank, then the view, to this TV and to every phone (they may still show "paused"). A download
           that fails (one bad request on party Wi-Fi) is tried again every few seconds, with a line on the TV
           meanwhile; the clocks stand still until it comes, and taps are turned down, not swallowed (29 Oct:
           they were acknowledged and dropped, and the night looked alive while nothing could move). */
        const since = Date.now();
        const fetchBank = () => void loadBank(code).then(async (b) => {
          /* filtered as at Start: with no host, no question only a person can judge */
          const all = withCustom(b, st.current.custom || []);
          shiftClocks(st.current, Date.now() - since);
          st.current.bank = st.current.nohost ? forNoHost(all) : all;
          setBanner((x) => (x === "noBank" ? null : x));
          /* a game saved by an older version of the app that this one can't read: say so, don't crash */
          try { setPub(view()?.[0] || null); }
          catch (e) { console.error("saved game unreadable", e); Object.assign(st.current, before); try { localStorage.removeItem(saveKey); } catch { /* */ } setBanner("oldSave"); return; }
          /* publish once the room is loaded: its state carries the team names too */
          for (let i = 0; i < 40 && !ctx.current.room; i++) await new Promise((r) => setTimeout(r, 250));
          if (ctx.current.room) void publish();
        }).catch((e) => { console.error("bank", e); setBanner((x) => x ?? "noBank"); bankRetry.current = setTimeout(fetchBank, 3000); });
        fetchBank();
      }
    } catch { /* nothing saved */ }
    return () => clearTimeout(bankRetry.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTv, saveKey]);

  /* the inbox: every tap from the phones, in the order the server received it (lib/tv/useInbox.ts) */
  /* every tap gets a reply: one the TV ignored (a double tap, the second captain's Next) still sends the
     view again, so that phone stops waiting instead of saying the TV hasn't answered */
  const soon = useRef<ReturnType<typeof setTimeout> | null>(null);
  const publishSoon = useCallback(() => {
    if (soon.current) return;
    soon.current = setTimeout(() => { soon.current = null; void publish(); }, 1000);
  }, [publish]);
  const handleAndReply = useCallback(async (a: Action) => {
    const n = pubN.current;
    refused.current = null; took.current = false;
    deferPub.current = { want: false };
    let wanted = false;
    try { await handle(a); } finally { wanted = !!deferPub.current?.want; deferPub.current = null; }
    const s = st.current, tap = typeof a.payload?.tap === "string" ? (a.payload.tap as string).slice(0, 12) : null;
    /* the receipt: this phone's tap is dealt with; if it wasn't taken the phone shows why and lets go of it */
    if (tap && s.g) {
      /* "+" taken, else why not ("-" when there's nothing to say: a double tap, a step behind) */
      const r = took.current ? "+" : refused.current || "-";
      const mine = Object.entries(s.ack[a.user_id] || {}).filter(([k]) => k !== tap).slice(-4);
      s.ack = { ...s.ack, [a.user_id]: Object.fromEntries([...mine, [tap, r]]) };
      /* Majority Rules: everyone answering at once, each answer an update to every phone (30 phones, 30 answers in
         two seconds: 180 messages a second, over the realtime limit: 24 Oct). While the question is up, the answers
         that come in within a second go out together; the last one in is the reveal, and goes at once. */
      /* (a screen the tap changed goes now, with its receipt: a buzz, a reveal, the last Majority answer) */
      if (wanted) void publish();
      else if (a.kind === "answer" && s.screen === "majorityQ") publishSoon();
      /* (a reaction: a room full of them goes out once a second) */
      else if (a.kind === "react") publishSoon();
      /* a player's tap (an idea for the captain, a count): the same, so a big room can't make the TV write
         thirty times a second; a captain's or the host's goes out at once (29 Oct) */
      else if (ctx.current.members.find((m) => m.user_id === a.user_id)?.role === "player") publishSoon();
      else void publish();
    } else if (wanted || (a.kind !== "count" && a.kind !== "suggest" && a.kind !== "draft" && s.g && pubN.current === n)) void publish();
  }, [handle, publish, publishSoon]);
  useInbox(code, isTv, handleAndReply);

  /* Who's here: every phone on screen is present on the room's realtime channel (see
     usePresence), and anything it sends counts too. A captain gone for T_AWAY hands over
     to the first teammate still here, so a phone left in a pocket never stalls the
     night. Nobody is removed. */
  const hostFrom = useRef<Record<string, number>>({});   // when each host was first noticed (a new one isn't "gone" before it's heard)
  const here = useRef({ at: {} as Record<string, number>, since: Date.now(), busy: false, checked: 0, lags: [] as number[],
    away: {} as Record<string, { at: number; qid?: string; flag?: number }> });
  usePresent(code, isTv, here, members, phone);
  /* Left the game screen during a question: flagged once they've been gone two
     seconds (a glance at a notification doesn't count), with how long when
     they come back. The TV says it; the host's phone keeps the list. */
  const flag = (k: string, qid: string | undefined, ms: number | null, kind: "away" | "paste" = "away") => {
    const s = st.current, g = s.g, m = ctx.current.members.find((x) => x.user_id === k);
    if (!g || !m || m.role === "host" || !getSettings().flagAway) return undefined;
    const mk = miniOf(s.screen), rd = g.rounds[g.r];
    const label = s.screen === "sudden" ? "Sudden death" : mk ? MINI_TITLES[mk] : rd ? `Round ${g.r + 1} · ${rd.theme}` : "A question";
    const f = { id: ++s.flagN, name: m.name, team: m.team, label, qid, ms, kind };
    s.flags = [...s.flags, f].slice(-60);
    playSound("soft");                               // the red flag, bottom left, says who (a soft tap: never the wrong answer's "nope", the owner, 2 Dec night)
    return f.id;
  };
  /* a phone's note: "I left the screen", "I'm back" (and for how long, by
     its own clock), or "hello" from a fresh page (a reload: back too) */
  const onNote = (k: string, n: { away?: { qid?: string }; back?: { qid?: string; ms: number }; hello?: number; paste?: { qid?: string } }) => {
    /* (lib/handover.ts, every setup: 27 Nov, the merge) */
    const s = st.current, name = ctx.current.members.find((m) => m.user_id === k)?.name;
    if (phoneNote(s as { flags?: { id: number; name: string; kind?: string; qid?: string; ms: number | null }[] }, here.current.away, k, name, n, Date.now(), (qid, ms, kind) => flag(k, qid, ms, kind))) void publish();
  };
  /* is the night waiting on this team's captain right now? (their question, their buzz, their ruling, their Next) */
  const waitsOn = (t: 0 | 1) => {
    const s = st.current, g = s.g, sc = s.screen;
    if (!g) return false;
    if (s.pending) return s.pending.team !== t;                                   // the other captain rules
    if (s.contest && s.nohost) return other(s.contest.by) === t;                  // the other captain decides a contest
    if (sc === "ask" || sc === "steal") return turnTeam() === t;
    if (["miniQ", "flagQ", "mapQ", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesQ", "seeQ", "dishQ", "sudden", "battleTie"].includes(sc)) return true;
    if (sc === "stakesPick") return !g.stakesGame?.picks?.[t];
    if (sc === "comebackQ") return g.comeback?.teams[0] === t;
    if (sc === "foolWrite") return s.foolLies[t] == null;
    if (sc === "foolPick") return s.foolPicks[t] == null;
    if (sc === "battleQ") return g.battle?.cap === t;
    if (sc === "auctionBid") return g.auction?.turn === t;
    if (sc === "auctionRun") return s.nohost && g.auction?.by != null && g.auction.by !== t;   // the counter
    if (s.nohost && WAITS_FOR_NEXT.has(sc)) return leadTeam() === t;
    return false;
  };
  const handOver = useCallback(async () => {
    const H = here.current, s = st.current, { room, members } = ctx.current, now = Date.now();
    if (H.busy || !s.g || room?.status !== "playing") return;
    const fresh = (k: string) => now - (H.at[k] ?? 0) < 40000;
    /* The host's phone gone a minute (or the host left): the app checks the
       answers, as in a game with no host, until the host is back. */
    const hostM = members.find((m) => m.role === "host");
    const hostHere = !!hostM && now - (H.at[hostM.user_id] ?? H.since) < T_AWAY * 1000;
    /* (8 Nov) a night that started with a host, and the host gone quiet 20 s: the teams sheet says so, and from 90 s
       since the host was last heard (the server's own wait, qmb_claim) anyone can take over as the host. The captains
       carry the night meanwhile, as before */
    { if (hostM && hostFrom.current[hostM.user_id] == null) hostFrom.current[hostM.user_id] = now;
      const last = hostM ? Math.max(H.at[hostM.user_id] ?? 0, hostFrom.current[hostM.user_id]) : null;
      /* (lib/handover.ts, every setup: 27 Nov, the merge) */
      const v = hostGoneNow(hostM, last, room?.mode === "host" && s.screen !== "final", s.hostGone, now);
      if (!sameHostGone(v, s.hostGone)) { s.hostGone = v; void publish(); } }
    /* a Know the Host answer waiting for a host who's been gone 20 s: the captains may skip it (decision 7) */
    { const q = current(), sc = s.screen;
      const wait = (sc === "ask" || sc === "steal") && !!q && hostOnly(q) && (!!s.typed[turnTeam()] || s.timeUp)
        && (!hostM || now - (H.at[hostM.user_id] ?? H.since) >= T_HOST_SKIP * 1000);   // a host who left the room counts as away
      if (wait !== !!s.skipHostQ) { s.skipHostQ = wait; void publish(); } }
    if (s.nohost === hostHere && !s.pending) {
      s.nohost = !hostHere;
      s.toast = { id: ++s.toastN, text: s.nohost ? "The host is away, so the game checks the answers for now." : "The host is back." };
      /* a tie or a game decided early already on screen: with no host, it takes its default after 10 s */
      if (s.nohost && PICK_DEFAULT(s.screen) && !s.autoAt) s.autoAt = now + T_PICK * 1000;
      if (s.nohost) {
        /* an answer already typed for the host to judge: the app checks it now */
        const sc = s.screen, g = s.g, q = current();
        const who: 0 | 1 | null = sc === "ask" || sc === "steal" || sc === "battleQ" ? turnTeam() : sc === "dishQ" ? g.dishGame.leg.buzz : sc === "sudden" || sc === "battleTie" ? s.sdBuzz : null;
        const kind = ({ ask: "ask", steal: "steal", battleQ: "battle", dishQ: "dish", sudden: "sudden", battleTie: "battleTie" } as Record<string, PKind>)[sc];
        if (kind && who != null && s.typed[who] && q && hostOnly(q)) {
          /* only a person can judge this one (Know the Host): it waits for the host */
          s.toast = { id: s.toastN, text: "The host is away. Only they can rule on this answer, so it waits for them." };
        } else if (kind && who != null && s.typed[who] && q) {
          applyFx([{ timer: "pause" }]);
          s.pending = { kind, team: who, text: (s.typed[who] || []).join(" / "), v: !!matchQ(s.typed[who], q), until: now };
          settle(false);                                 // the app's call, at once (it can be contested where the calls are shown)
        } else if (s.timeUp && (sc === "ask" || sc === "steal")) {
          /* the clock had run out, waiting for the host: with no host that's a wrong answer */
          s.timeUp = false; s.step++;
          play({ type: sc === "ask" ? "round/judge" : "round/judgeSteal", v: false });
        }
        /* sudden death or the tie-breaker still on, and no clock (a host has none): the no-host clock starts, so it can't stall */
        if (s.screen === sc && ((sc === "sudden" && g.sdReady) || sc === "battleTie") && !s.deadline && !s.contest) { s.deadline = now + T().tSudden * 1000; s.total = T().tSudden; }
      }
      void publish();
    }
    for (const t of [0, 1] as const) {
      const cap = members.find((m) => m.team === t && m.role === "captain");
      if (!cap || now - (H.at[cap.user_id] ?? H.since) < T_AWAY * 1000) continue;
      /* only when the game is waiting on this captain: a phone asleep in a pocket between rounds keeps its armband */
      if (!waitsOn(t)) continue;
      const next = members.find((m) => m.team === t && m.role === "player" && fresh(m.user_id));   // first to join, still here
      if (!next) continue;
      H.busy = true;
      try {
        if (!(await passArmband(code, cap.user_id, next.user_id))) continue;
        H.at[next.user_id] = now;
        s.g.teams[t].captain = next.name;
        s.toast = { id: ++s.toastN, text: `${iso(cap.name)} seems to be away. ${iso(next.name)} is ${poss(iso(s.g.teams[t].name))} captain now.` };
        void publish();
      } finally { H.busy = false; }
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, publish, current, play, applyFx, settle]);   // waitsOn reads state through refs
  /* The lobby: a captain silent for T_LOBBY_AWAY (phone asleep, gone) shows as away on the TV, and any
     teammate can take the armband (the "setup" takeCaptain action). Kept in the room's state for the phones. */
  useEffect(() => {
    if (!isTv) return;
    const t = setInterval(() => {
      const { room, members } = ctx.current, H = here.current, now = Date.now();
      if (!room || room.status !== "lobby") return;
      /* (anyone on a team, not only a captain: 28 Nov, the owner; the armband can still only be taken from a captain) */
      const away = members.filter((m) => m.team != null && now - (H.at[m.user_id] ?? H.since) >= T_LOBBY_AWAY * 1000).map((m) => m.user_id).sort();
      const base = lobbyState(room), was = ((base.away as string[] | undefined) || []).join(",");
      if (away.join(",") !== was) { lobbyMine.current.away = away; void sb().from("rooms").update({ state: { ...base, away } }).eq("code", code).then(() => {}); }
    }, 3000);
    return () => clearInterval(t);
  }, [isTv, code]);
  /* the line-up changed (a new captain, a move): the phones' view changes with it */
  const lineup = ctx.current.members.map((m) => `${m.user_id}:${m.team}:${m.role}:${m.name}`).join("|");
  const lastLineup = useRef(lineup);
  useEffect(() => {
    if (!isTv || !st.current.g || lastLineup.current === lineup) return;
    lastLineup.current = lineup; void publish();
  }, [isTv, lineup, publish]);

  /* The TV's screen goes to sleep or out of sight (the laptop dozes, someone
     switches tab): everyone pauses, the question hides, and nothing times out.
     When it's back, every clock picks up exactly where it was. */
  useEffect(() => {
    if (!isTv) return;
    const vis = () => {
      const s = st.current, now = Date.now();
      if (!s.g) return;
      if (document.visibilityState === "hidden" && !s.tvAway) {
        s.tvAway = now;
        s.awayPaused = !!s.deadline && !s.paused && !s.lifeline;
        if (s.awayPaused) { applyFx([{ timer: "pause" }]); s.paused = true; s.pausedBy = ""; }
        void publish();
      } else if (document.visibilityState === "visible" && s.tvAway) {
        const d = now - s.tvAway;
        s.tvAway = 0;
        { const dl = s.deadline; s.deadline = null; shiftClocks(s, d); s.deadline = dl; }   // (the clock itself was paused, in s.left)
        /* a write left hanging when the page was put to sleep: the time asleep is already taken off just above, so the
           "offline" catch-up only counts from now (it pushed every clock back twice after a lock screen) */
        if (pendingSince.current) pendingSince.current = now;
        if (offline.current) offlineAt.current = Math.max(offlineAt.current, now);
        /* the clock picks up where it was, unless an answer that came in meanwhile is waiting for its call */
        if (s.awayPaused) { s.paused = false; s.awayPaused = false; if (!s.pending) applyFx([{ timer: "resume" }]); }
        void publish();
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [isTv, applyFx, publish]);

  /* no internet in a quiet question (nothing written, so no write to fail): the server asked for the time; the clocks
     wait meanwhile (lib/tv/netProbe.ts, 19 Nov review) */
  useNetProbe(isTv, { running: () => { const s = st.current; return !!s.g && (!!s.deadline || !!s.buzzAt); }, offline: () => offline.current,
    lost: (since) => { offline.current = true; offlineAt.current = since; setBanner((b) => b ?? "offline"); }, back: () => void publishRef.current() });

  const lastWhole = useRef<number | null>(null);
  const alarmed = useRef(0);                           // the clock whose bell has rung
  const lpHeld = useRef(false);                        // the losers pick's clock, held while the leaderboard plays
  /* The clocks. A standard question running out is only "time's up" when
     there's a host to judge; with no host it's a wrong answer. Closest, Flag
     and Map reveal; a dish leg ends; the Auction settles. The dish ingredients
     come up one every few seconds while its clock runs. With no host, an
     overrule window closes, and results screens move on by themselves. */
  useEffect(() => {
    if (!isTv) return;
    const t = setInterval(() => {
      const s = st.current, now = Date.now(), g = s.g;
      /* a write the server has sat on for 8 s: as good as offline (see publish) */
      if (!offline.current && pendingSince.current && now - pendingSince.current > 8000) { offline.current = true; offlineAt.current = pendingSince.current; setBanner((b) => b ?? "offline"); }
      if (!g || s.tvAway || offline.current || !s.bank) return;   // asleep, cut off, or still loading the questions: nothing moves
      let changed = false;
      /* the last ten seconds tick; the bells ring at zero */
      /* (not the losers pick's clock, nor its "picked" show: no ticks and no bell there, as with 3 to 8 teams; they were heard
         under the leaderboard and over the pick, 4 Dec, the owner) */
      const lp = s.screen === "losersPick" || s.screen === "losersPicked";
      const whole = s.deadline && !lp ? Math.ceil((s.deadline - now) / 1000) : null;
      /* (the ticks, "Ten seconds!" and the thinking music under a running clock, not under the losers pick, which has its own;
         sudden death's own: lib/mcVoice.ts clockBeat) */
      if (whole !== lastWhole.current) { clockBeat(whole, lastWhole.current, lp ? null : s.screen === "sudden" ? "sudden" : "think"); lastWhole.current = whole; }
      if (s.deadline && !lp && now >= s.deadline && alarmed.current !== s.deadline) { alarmed.current = s.deadline; playSound("alarm"); }
      /* the losers pick: its 30 seconds start once the leaderboard (and anything after it) has been seen; meanwhile no clock,
         and the losers' captain is told to look at the TV (4 Dec, the owner: "start the countdown after it's completed") */
      if (s.screen === "losersPick" && !g.nightIntro && !g.losers?.picked) {
        if (showing()) { if (s.deadline) { s.deadline = null; s.left = 0; lpHeld.current = true; changed = true; } }
        else if (lpHeld.current && !s.deadline) { s.deadline = now + QMB.LOSERS_SECS * 1000; s.total = QMB.LOSERS_SECS; lpHeld.current = false; changed = true; } }
      else lpHeld.current = false;
      if (s.screen === "dishQ" && s.deadline) {
        const q = g.dishGame.qs[g.dishGame.i], L = g.dishGame.leg;
        const want = QMB.dishShownAt(q.ings.length, s.total, T().tDishStep, (s.deadline - now) / 1000) as number;   // (every setup: 27 Nov, the merge)
        if (want > L.shown) { L.shown = want; changed = true; }
      }
      if (s.pending && now >= s.pending.until) { s.step++; settle(false); changed = true; }
      /* no host: a contest nobody answers doesn't hold the night up; the app's call stands */
      if (s.contest && s.nohost && now >= s.contest.until) { closeContest(false, false, true); changed = true; }
      /* Guess the Cocktail or Dish: a buzz gets 10 seconds to type it (no clock on screen); then it's wrong */
      if (s.screen === "dishQ" && s.buzzAt && !s.pending) {
        const b = g.dishGame.leg.buzz;
        if (b == null || s.typed[b]) s.buzzAt = 0;
        else if (now - s.buzzAt >= T().tDishType * 1000 + T_GRACE_MS && takeDraft(b)) { s.buzzAt = 0; s.step++; changed = true; }
        else if (now - s.buzzAt >= T().tDishType * 1000 + T_GRACE_MS) {
          s.buzzAt = 0; s.step++; changed = true;
          hostMove({ type: "dish/wrong" });
          s.late = b;
          s.toast = { id: ++s.toastN, text: `Time's up. ${iso(g.teams[b].name)} are out of this one.` };
        }
      }
      /* What Do You See?: a buzz gets 10 seconds to say it and type it; what's typed but not sent goes in, else the team is out */
      if ((s.screen === "seeQ" || s.screen === "airportQ") && s.buzzAt && s.seeBuzz != null) {
        const b = s.seeBuzz;
        if (s.typed[b]) s.buzzAt = 0;
        else if (now - s.buzzAt >= (s.screen === "seeQ" ? SEE_TYPE : T().tDishType) * 1000 + T_GRACE_MS) { if (!takeDraft(b)) seeMiss(b, true); s.step++; changed = true; }
      }
      /* sudden death with a host: a buzz gets the time to type it after a buzz (Settings); what's typed but not sent goes in,
         else the team is out of this question and the clock goes on (2 Dec) */
      if (sdBuzzer(s) && s.buzzAt && s.sdBuzz != null && !s.paused) {
        const b = s.sdBuzz;
        if (s.typed[b]) s.buzzAt = 0;
        else if (now - s.buzzAt >= T().tDishType * 1000 + T_GRACE_MS) {
          s.buzzAt = 0; s.step++; changed = true;
          if (!takeDraft(b)) {
            sdRecord(s, b, false); s.sdOut[b] = true; s.sdBuzz = null;
            if (s.sdOut[0] && s.sdOut[1]) play({ type: "sudden/win", w: "none" });
            else { applyFx([{ timer: "resume" }]); s.toast = { id: ++s.toastN, text: `Time's up. ${iso(g.teams[b].name)} are out of this one.` }; }
          }
        }
      }
      /* both answers came in while paused: the reveal, now that the game runs again */
      if (!s.paused && ["flagQ", "mapQ", "sayQ", "rouletteQ", "stakesQ"].includes(s.screen) && s.typed[0] && s.typed[1]) { reveal(); changed = true; }
      /* (the Comeback: its one team's answer, sent while paused) */
      if (!s.paused && s.screen === "comebackQ" && s.g.comeback && s.typed[s.g.comeback.teams[0] as 0 | 1]) { reveal(); changed = true; }
      if (!s.paused && s.screen === "pinQ" && s.pins[0] && s.pins[1]) { reveal(); changed = true; }
      if (!s.paused && s.screen === "majorityQ" && mrAllIn(s)) { reveal(); changed = true; }
      if (!s.paused && ((s.screen === "foolWrite" && s.foolLies[0] != null && s.foolLies[1] != null) || (s.screen === "foolPick" && s.foolPicks[0] != null && s.foolPicks[1] != null))) { reveal(); s.step++; changed = true; }
      /* time's up (a moment after the clock shows 0, see T_GRACE_MS): first, what was typed but not sent goes in */
      if (s.deadline && now >= s.deadline + T_GRACE_MS) {
        const sc = s.screen, took = (t: 0 | 1) => { if (takeDraft(t)) { s.step++; changed = true; } };
        if (sc === "ask" || sc === "steal") { const t = turnTeam(); if (!s.typed[t] && !s.pending) took(t); }
        /* (What Do You See?: nothing to take: only a team that has buzzed types, and its clock is the 10 seconds above) */
        else if (["miniQ", "flagQ", "mapQ", "sayQ", "pinQ", "rouletteQ", "stakesQ"].includes(sc)) for (const t of [0, 1] as const) { if (sc === "miniQ" ? s.guesses[t] == null : sc === "pinQ" ? !s.pins[t] : !s.typed[t]) took(t); }
        /* (Fool Me Twice: a lie typed but not sent goes in, unless it's the truth: then one of ours takes its place) */
        else if (sc === "foolWrite") for (const t of [0, 1] as const) { if (s.foolLies[t] == null) took(t); }
        else if (sc === "comebackQ" && g.comeback) { const t = g.comeback.teams[0] as 0 | 1; if (!s.typed[t]) took(t); }
        else if (sc === "battleQ" && s.nohost && !s.pending) took(g.battle.cap);
        else if (sc === "dishQ" && g.dishGame.leg.buzz != null && !s.typed[g.dishGame.leg.buzz] && !s.pending) took(g.dishGame.leg.buzz);
        /* sudden death and the tie-breaker: both captains' boxes, the one who stopped typing first going first */
        else if (((sc === "sudden" && g.sdReady) || sc === "battleTie") && !s.contest && !sdBuzzer(s)) {
          const order = ([0, 1] as const).slice().sort((a, b) => (s.drafts[a]?.at ?? Infinity) - (s.drafts[b]?.at ?? Infinity));
          for (const t of order) if (s.screen === sc && !s.typed[t] && !s.sdOut[t] && !s.pending) took(t);
        }
      }
      /* (an answer taken just now may have moved the night on already: a new screen, or a new clock) */
      if (s.deadline && now >= s.deadline + T_GRACE_MS) {
        s.deadline = null; s.step++; changed = true;
        if (s.screen === "ask" || s.screen === "steal") { say("timeup"); if (!s.nohost) narrate(); }
        if (["miniQ", "flagQ", "mapQ", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesQ", "seeQ", "foolWrite", "foolPick", "comebackQ"].includes(s.screen)) reveal();
        /* Secret Stakes: time's up on the bets: a team that didn't bet takes the safe one (Easy, the first theme) */
        else if (s.screen === "stakesPick") play({ type: "stakes/lock" });
        /* the losers pick: no pick in time, one at random (at Medium); the pick shown, then it starts */
        else if (s.screen === "losersPick") play({ type: "losers/pick", auto: true });
        else if (s.screen === "losersPicked") play({ type: "losers/go" });
        else if (s.screen === "battleQ" && s.nohost) { s.toast = { id: ++s.toastN, text: "Time's up." }; play({ type: "battle/mark", got: false, said: "", review: s.nohost }); }   // (the review after the last one, as a typed answer gets: the 4 Nov audit, 1.14)
        else if (s.screen === "battleTie" && s.nohost) play({ type: "battle/tbWin", w: "none" });
        else if (s.screen === "dishQ") play({ type: "dish/timeUp" });
        else if (s.screen === "auctionRun") play({ type: "auction/resolve" });
        else if (s.screen === "sudden" && s.nohost) play({ type: "sudden/win", w: "none" });
        /* (with a host, the buzzer: nobody right by time's up, the next question, as the Cocktail or Dish's time up) */
        else if (sdBuzzer(s)) { s.toast = { id: ++s.toastN, text: "Nobody got it." }; play({ type: "sudden/win", w: "none" }); }
        else if (s.nohost && (s.screen === "ask" || s.screen === "steal")) {
          s.toast = { id: ++s.toastN, text: "Time's up." };
          play({ type: s.screen === "ask" ? "round/judge" : "round/judgeSteal", v: false });
        }
        else s.timeUp = true;
      }
      if (s.lifeline?.deadline && now >= s.lifeline.deadline) {
        if (s.nohost) { s.lifeline = null; applyFx([{ timer: "resume" }]); s.step++; }
        else s.lifeline = { ...s.lifeline, deadline: null };
        changed = true;
      }
      /* (games saved before contests: a screen's own move once its time is up) */
      if (s.nohost && s.autoAt && now >= s.autoAt) {
        const mv = AUTO_NEXT[s.screen] ?? PICK_DEFAULT(s.screen);
        /* a contest or a request open, or paused: it waits for that, then 3 s more */
        if (mv && (s.contest || s.agree || s.paused || showing())) s.autoAt = now + 3000;
        else {
          s.autoAt = null; changed = true;
          if (mv) { s.step++; hostMove({ type: mv }); }
        }
      }
      if (now - here.current.checked > 2000) { here.current.checked = now; void handOver(); }
      /* Majority Rules' join screen: who's on the game screen (and someone taken off who turns up is back on);
         a captain's request nobody answered lapses (they stay on the list) */
      /* ...and during the game: who's on the game screen (a captain's "Not here", the host's list), and who has gone
         from the room or come back to it (they count, or not, from the next question: see mrFreeze) */
      if ((s.screen === "majorityQ" || s.screen === "majorityReveal") && s.mrList) {
        const on = ctx.current.members.filter((m) => now - (here.current.at[m.user_id] ?? 0) < T_LOBBY_AWAY * 1000).map((m) => m.user_id).sort();
        if (on.join() !== (s.mrHere || []).join()) { s.mrHere = on; changed = true; }
        const names = new Set(ctx.current.members.map((m) => m.name)), away = s.mrList.filter((e) => !names.has(e.name)).map((e) => e.name);
        if (away.join() !== s.mrAway.join()) { s.mrAway = away; changed = true; }
        if (s.mrAsk && s.mrHere.some((u) => ctx.current.members.find((m) => m.user_id === u)?.name === s.mrAsk!.name)) { s.mrAsk = null; changed = true; }
        if (s.mrAsk && now >= s.mrAsk.until) { s.toast = { id: ++s.toastN, text: `No answer: ${iso(s.mrAsk.name)} stays on the list.` }; s.mrAsk = null; changed = true; }
      }
      if (s.screen !== "majorityIntro") { if (s.mrGone?.length) s.mrGone = []; }
      else {
        const on = ctx.current.members.filter((m) => now - (here.current.at[m.user_id] ?? 0) < T_LOBBY_AWAY * 1000).map((m) => m.user_id).sort();
        if (on.join() !== (s.mrHere || []).join()) { s.mrHere = on; changed = true; }
        /* someone taken off, then seen away (off the game screen, or out of the room), then seen on the game screen:
           back on the list, and the TV says so. Taken off while on the screen and never away: stays off. (Not in this
           screen's first seconds, while it's still hearing who's here: nobody is taken for away then.) The one rule
           for every setup (lib/many/useTvMany.ts mrSync: 25 Nov, the owner) */
        const hereNames = ctx.current.members.filter((m) => on.includes(m.user_id)).map((m) => m.name);
        const { out, gone, back } = mrBackOn(s.mrOut, s.mrGone, hereNames, now - here.current.since > 8000);
        if (back.length) { s.mrOut = out; s.toast = { id: ++s.toastN, text: MAJ.backOn(back.map(iso)) }; changed = true; }
        s.mrGone = gone;
        /* (a captain's request for someone who's on the game screen after all lapses) */
        if (s.mrAsk && hereNames.includes(s.mrAsk.name)) { s.mrAsk = null; changed = true; }
        if (s.mrAsk && now >= s.mrAsk.until) { s.toast = { id: ++s.toastN, text: `No answer: ${iso(s.mrAsk.name)} stays on the list.` }; s.mrAsk = null; changed = true; }
      }
      /* a captain's request the other captain never answered lapses (nothing changes); the host back: the host's to do;
         a new question asked for, and the screen has moved on since (an answer that came in ended it): nothing to change */
      if (s.agree) {
        const A = s.agree, moved = A.kind === "swap" && (s.screen !== A.screen || draftKey() !== A.key);
        if (moved || now >= A.until || !s.nohost) {
          s.agree = null; changed = true;
          if (!moved) swapBack(A);
          if (!moved && s.nohost) s.toast = { id: ++s.toastN, text: A.kind === "score" ? "No answer: the scores stay as they were." : `No answer: the ${A.what} stays.` };
        }
      }
      /* The Auction waits on a captain with no clock: one whose phone has been gone 20 s (and no
         teammate to take the armband) passes after 30 s, or, with nothing bid yet, the other team opens */
      if (s.screen === "auctionBid" && g.auction) {
        const A = g.auction, key = `${A.leg}|${A.turn}|${A.bid}`;
        if (s.bidTurn.key !== key) s.bidTurn = { key, at: now };
        else if (now - s.bidTurn.at > 30000) {
          const cap = ctx.current.members.find((m) => m.team === A.turn && m.role === "captain");
          if (!cap || now - (here.current.at[cap.user_id] ?? here.current.since) > 20000) {
            const t = A.turn as 0 | 1, name = iso(g.teams[t].name);
            s.step++; changed = true;
            if (A.bid > 0) { play({ type: "auction/pass" }); s.toast = { id: ++s.toastN, text: `${poss(name)} captain seems to be away, so ${name} pass.` }; }
            else { A.turn = other(t); s.bidTurn = { key: "", at: now }; s.toast = { id: ++s.toastN, text: `${poss(name)} captain seems to be away, so ${iso(g.teams[other(t)].name)} open the bidding.` }; }
          }
        }
      }
      /* away for two seconds during a question: flag it now (how long comes when they're back); 2 s, as with 3 to 8 teams (it said two and waited three: 23 Nov) */
      for (const [k, a] of Object.entries(here.current.away)) {
        if (!a.flag && now - a.at >= 2000) { a.flag = flag(k, a.qid, null) ?? -1; if (a.flag > 0) changed = true; }
      }
      if (changed) void publish();
    }, 250);
    return () => clearInterval(t);
  }, [isTv, publish, play, reveal, seeMiss, settle, hostMove, applyFx, handOver, closeContest, takeDraft, draftKey, swapBack]);

  /* Exit on the TV itself (it has a mouse): the same as the host's Exit */
  const exit = useCallback(() => { if (st.current.screen !== "final") return; exitGame(); void publish(); }, [publish]);  // eslint-disable-line react-hooks/exhaustive-deps
  const again = useCallback(() => { if (st.current.screen === "final") againGame(); }, []);  // eslint-disable-line react-hooks/exhaustive-deps
  return { pub, game: st.current.g as G, exit, again, banner, lobbyNote, thin, resetPlayed };
}
