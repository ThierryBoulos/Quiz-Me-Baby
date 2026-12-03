/* The simulator: the real TV (lib/tvGame.ts) in Node, with a fake Supabase and a
   virtual clock, and two bot captains (and, for a hosted night, a bot host)
   sending what phones send. A whole night takes seconds. Each night leaves a
   trace (every screen the phones were shown, with the score); with the same
   seed the trace must not change unless the game is meant to.
   Run it with: npm run sim (node sim/run.mjs) */
import { mcText } from "../lib/mcLines";
import { advance, clock, flush, resetClock, rng, seedRandom, setVisible } from "./env.js";
import { act, useEffect, useState } from "react";
import TestRenderer from "react-test-renderer";
import * as fake from "./fakeSupabase.js";
import { useTvGame } from "../lib/tvGame";
import { SWAPS } from "../lib/tv/rules";
import { storeTakenSave } from "../lib/takeSave";
import fullBank from "../data/bank.json";
import accept from "../data/accept.json";
import liteBank from "../public/bank.json";

globalThis.fetch = async (url) => {
  const body = String(url).includes("/api/bank") ? { bank: fullBank, accept } : liteBank;
  return { ok: true, status: 200, json: async () => structuredClone(body) };
};

const CODE = "SIMS";
/* as many themes as rounds, as Setup sends (a fixed set, so the deal is the same each run) */
const THEMES = ["Movies", "Music", "Geography", "History", "Science", "Sports", "Lebanon", "Food & Drink", "Tech & Business", "Nature", "Friends", "Celebrities"];
const api = { current: null };
/* phone: the game runs on a phone, with no TV (the same referee; it keeps a copy on the server too) */
let phoneMode = false;
function Tv() {
  const [snap, setSnap] = useState(() => read());
  useEffect(() => fake.onChange((t) => { if (t === "rooms" || t === "members") setSnap(read()); }), []);
  api.current = useTvGame(CODE, true, snap.room, snap.members, phoneMode);
  return null;
}
function read() {
  return { room: structuredClone(fake.db.rooms.find((r) => r.code === CODE) || null), members: structuredClone(fake.db.members.filter((m) => m.room === CODE)) };
}

/* the next tap the night moves on with, screen by screen (as scratch tests did on the live site) */
const NEXT = { roundIntro: "round/begin", miniIntro: "closest/start", flagIntro: "flag/start", dishIntro: "dish/start", mapIntro: "map/start", auctionIntro: "auction/begin",
  sayIntro: "say/start", battleIntro: "battle/start", battleHandoff: "battle/start", sayReveal: "ui/next", mapReveal: "ui/next", saySummary: "say/done", battleSummary: "battle/done",
  answer: "round/afterAnswer", suddenMiss: "sudden/next", roundScore: "round/next", closestReveal: "ui/next", flagReveal: "ui/next", dishReveal: "dish/next", auctionLeg: "auction/nextLeg",
  auctionResult: "auction/done", miniSummary: "closest/done", flagSummary: "flag/done", dishSummary: "dish/done", mapSummary: "map/done", battleReview: "battle/reviewDone",
  pinIntro: "pin/start", airportIntro: "airport/start", pinReveal: "ui/next", airportReveal: "ui/next", pinSummary: "pin/done", airportSummary: "airport/done",
  majorityIntro: "majority/start", majorityReveal: "ui/next", majoritySummary: "majority/done",
  rouletteIntro: "roulette/start", rouletteReveal: "ui/next", rouletteSummary: "roulette/done",
  stakesIntro: "stakes/start", stakesReveal: "ui/next", stakesSummary: "stakes/done",
  seeIntro: "see/start", seeReveal: "ui/next", seeSummary: "see/done",
  foolIntro: "fool/start", foolReveal: "ui/next", foolSummary: "fool/done",
  /* The Comeback (17 Nov): Start, Next after each answer's reveal, Next from the result */
  comebackIntro: "comeback/start", comebackReveal: "ui/next", comebackSummary: "comeback/done" };

/* the answer to what's on screen, from the TV's own game (bots peek, so some answers are right) */
function answerNow(g, pub) {
  try {
    const sc = pub.screen;
    if (sc === "ask" || sc === "steal") return g.rounds[g.r].q[g.seat]?.answer;
    if (sc === "flagQ") return g.flagGame.qs[g.flagGame.i]?.answer;
    if (sc === "seeQ") return g.seeGame.qs[g.seeGame.i]?.answer;
    if (sc === "airportQ") return g.airportGame.qs[g.airportGame.i]?.answer;
    if (sc === "mapQ") return g.mapGame.qs[g.mapGame.i]?.answer;
    if (sc === "miniQ") return String(g.mini.qs[g.mini.i]?.answer ?? "");
    if (sc === "dishQ") return g.dishGame.qs[g.dishGame.i]?.answer;
    if (sc === "battleQ") return g.battle.qs[g.battle.cap]?.[g.battle.i]?.answer;
    if (sc === "sudden") return g.sd?.q?.answer;
    if (sc === "comebackQ") return g.comeback?.qs[g.comeback.i]?.answer;
    if (sc === "battleTie") return g.battle.tb?.q?.answer;
  } catch { /* the bot just guesses */ }
  return null;
}

/* Drop the Pin: a pin near the landmark (a bot's geography: spot on, a city off, or a country off) */
function pinNear(g, bot) {
  const q = g?.pinGame?.qs[g.pinGame.i], d = bot() < 0.3 ? 0.04 : bot() < 0.6 ? 1.5 : 18;
  const lat = q ? Math.max(-80, Math.min(80, q.lat + (bot() - 0.5) * d)) : 48.85, lon = q ? ((q.lon + (bot() - 0.5) * d * 2 + 540) % 360) - 180 : 2.35;
  return { lat, lon };
}

/* Weird nights (sim/weird.mjs): events at set times (seconds into the night):
     { at, type: "tvOff", for }       the TV's screen off for a while (phones carry on)
     { at, type: "reload" }           the TV's page reloads
     { at, type: "offReload", for }   the TV goes off, and comes back as a fresh page
     { at, type: "capGone", team }    that team's captain's phone is gone for good
     { at, type: "hostGone", for }    the host's phone is gone for a while
     { at, type: "writesFail", for }  the TV's writes fail (no internet) for a while
     { at, type: "futureStamp" }      the room holds a stamp a minute ahead of the TV's clock
     { at, type: "takeover" }         the TV (or the game phone) is gone with no goodbye; another device takes over from the
                                      server's copy (qmb_tv_backup), as "The TV died?" or a phone taking the game does (19 Nov)
   Scripted nights (sim/run.mjs, 29 Oct), the "something went wrong" paths, at the next screen that allows them:
     { at, type: "pause", for }       Pause (the host; a captain with no host), Resume after `for` seconds
     { at, type: "score", a, b }      the scores set by hand (the host sets them; with no host a captain asks, the other agrees)
     { at, type: "skip", on, leg }    Skip game (1 Dec), on a screen matching on (a regex), from leg on: the host taps it;
                                      with no host a captain asks, the other agrees. The trace says which, and the scores
                                      the part began with: the next part must start on them
     { at, type: "swap" }             a new question before anyone answered (the host swaps; with no host a captain asks, the other agrees)
   tieMore: at that many ties, "one more" instead of "a point each"
   net: { dup, delay, stall, stallWrites }  pushes sent twice / up to delay ms late (out of order) / that share of reads, or of the TV's writes, held 5-28 s
   simul: both captains tap Next, buzz, rule at the very same moment
   edge: answers land at the exact moment the clock runs out
   The Comeback (17 Nov): comeback: "make" (its captain gets all three right), "miss" (the first right, the second
   wrong), "quiet" (no answer: the 15 seconds run out), "skip" (the host skips it), "off" (switched off in Setup);
   left out, the captain answers at the bots' usual rate. comebackSwap: a new question asked for on its first one.
   reloadOn: the TV's page reloads (once) the first time this screen is up, e.g. "comebackQ" (18 Nov)
   takeoverOn: the same, but another device takes over from the server's copy instead (19 Nov)
   mc: the MC's lines written into the trace, every line the game picks (27 Nov with Imad; 1 Dec, the MC's voice)
   naps: screens (e.g. "flagQ") where the TV's screen goes out of sight 30 s the first time each is up with its clock
     running: the game pauses, and picks up with the clock where it was (27 Nov, the owner: every game)
   aloud: with a host, the team that buzzed says it out loud and the host taps Right or Wrong, nothing typed (2 Dec, the
     owner): the first agreed, the next turned down, and so on ("no": the first turned down), in every buzzer game. The screen after each must show it
     (agreed: that team's answer right, as a typed right one; turned down: "Wrong answer" for it, pub.heard or its call) */
export async function night({ seed, minis, rounds = 6, host = false, aloud = false, again = false, slow = 0, reload = 0, reloadOn = null, sleep = 0, chaos = 0, events = [], net = null, simul = false, edge = false, check = null, crowd = 0, absent = null, tieMore = 0, battleLevel = false, themes = null, seeKinds = null, lifelines = true, phone = false, comeback = null, comebackSwap = false, takeoverOn = null, mrLeave = null, comebackPause = false, badBet = false, mc = false, naps = null, losers = null, store = null, watch = null, lobby = null, cfgMore = null, sdMiss = 0 }) {
  fake.reset(); resetClock(); localStorage.clear(); seedRandom(seed); phoneMode = phone;
  /* the settings check (sim/settings-check.jsx): what this TV has stored before the night (its Settings, what it has played) */
  if (store) for (const [k, v] of Object.entries(store)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  const napped = new Set();
  const bot = rng(seed * 7919 + 1);
  const t0 = clock(), trace = [], seen = {}; let llShown = false;
  const caps = ["capA", "capB"], gone = new Set();
  if (net) Object.assign(fake.net, net, { rnd: rng(seed * 31 + 7) });
  /* the server's copy of the game (qmb_tv_backup), the last one kept, for a takeover */
  let backup = null;
  const rpc0 = fake.sb().rpc;
  fake.sb().rpc = (name, args) => { if (name === "qmb_tv_backup") backup = structuredClone({ ...args.s, at: clock() }); return rpc0(name, args); };
  const takeover = async () => {
    if (!backup) { trace.push("(no server copy yet: no takeover)"); return; }
    const copy = backup;
    await act(async () => { tree.unmount(); await flush(); });
    localStorage.clear();
    storeTakenSave(CODE, copy, (clock() - copy.at) / 1000);
    await act(async () => { tree = TestRenderer.create(<Tv />); await flush(); });
    await tick(2000);
  };
  /* the captain now (the armband can move to a teammate when a captain's phone is gone) */
  const capOf = (t) => fake.db.members.find((m) => m.team === t && m.role === "captain" && !gone.has(m.user_id))?.user_id;
  fake.db.rooms.push({ code: CODE, status: "lobby", mode: null, state: { teamNames: ["Lions", "Owls"] } });
  fake.db.secrets.push({ room: CODE, data: null });
  fake.db.members.push({ room: CODE, user_id: "capA", name: "Rami", team: 0, role: "captain", face: null },
    { room: CODE, user_id: "capB", name: "Lea", team: 1, role: "captain", face: null },
    { room: CODE, user_id: "p1", name: "Sam", team: 0, role: "player", face: null });
  if (host) fake.db.members.push({ room: CODE, user_id: "host", name: "Nour", team: null, role: "host", face: null });
  /* crowd: more players (Majority Rules plays them all), shared between the teams; absent: one of them never opens the game */
  const FOLK = ["Maya", "Karim", "Joe", "Rita", "Nadim", "Lina", "Omar", "Tala"];
  for (let i = 0; i < crowd; i++) fake.db.members.push({ room: CODE, user_id: "c" + i, name: FOLK[i], team: (i + 1) % 2, role: "player", face: null });
  fake.setPresence(fake.db.members.map((m) => m.user_id).filter((u) => !absent || fake.db.members.find((m) => m.user_id === u)?.name !== absent));
  let last = "", lastMc = null;
  fake.onChange((t) => {
    if (t !== "rooms") return;
    const room = fake.db.rooms[0], p = room.state?.pub;
    /* (the settings check: every screen as it goes out, at the moment it goes out) */
    if (watch && p) watch(p, clock(), api.current);
    /* (the MC: each new line the game picks, with its words; a line with no sound file would say so) */
    if (mc && p?.mc && p.mc.id !== lastMc) { lastMc = p.mc.id;
      trace.push(`(MC: ${p.mc.lines.map((x) => mcText(x) || x + " — NO FILE").join(" ")})`); }
    const line = p ? [p.screen, p.step, p.teams?.map((x) => x.score).join("-"), p.mini?.wins?.join("-") || "", p.toast?.text || "", p.pending ? "pending" : ""].join(" | ") : `room ${room.status}`;
    if (line === last) return;
    last = line; trace.push(`${((clock() - t0) / 1000).toFixed(2)} ${line}`);
    if (p) seen[p.screen] = (seen[p.screen] || 0) + 1;
    if (p && p.teams?.length === 2 && api.current?.game?.noLl && !p.noLl) llShown = true;   // lifelines off, yet a screen was told they're on
  });

  let tree;
  await act(async () => { tree = TestRenderer.create(<Tv />); await flush(); });
  /* chaos: every tap carries a tag, as phones' do, and each must come back in the TV's receipts (pub.ack) */
  const taps = [], tapN = { n: 0 };
  const send = (who, kind, payload) => {
    if (chaos) { const tap = "t" + (++tapN.n); const p0 = fake.db.rooms[0].state?.pub; taps.push({ tap, who, kind, payload, screen: p0?.screen, q: `${p0?.qid}|${p0?.screen}`, opts: p0?.majority?.options, at: clock() }); payload = { ...payload, tap }; }
    return fake.insert("actions", { room: CODE, user_id: who, kind, payload });
  };
  const checkAcks = () => {
    const p0 = fake.db.rooms[0].state?.pub; if (!p0?.ack) return;
    for (const t of taps) if (!t.done) { const a = p0.ack[t.who]; if (a && a[t.tap] !== undefined) { t.done = clock(); t.took = a[t.tap] === "+"; t.no = ["+", "-"].includes(a[t.tap]) ? undefined : a[t.tap]; const tm = fake.db.members.find((m) => m.user_id === t.who)?.team ?? 0; t.sent = !!p0.sent?.[tm]; t.pend = p0.pending?.team === tm; t.buzz = p0.buzz; t.after = p0.screen; t.moved = `${p0.qid}|${p0.screen}` !== t.q;
      /* a phone only waits on its latest tap: older ones from it are settled too */
      for (const o of taps) if (!o.done && o.who === t.who && Number(o.tap.slice(1)) < Number(t.tap.slice(1))) { o.done = clock(); o.superseded = true; } } }
  };
  const tick = (ms) => act(async () => { await advance(ms); });
  await tick(1000);
  /* (the settings check: what the host, or a captain, changes in the lobby first) */
  if (lobby) await lobby({ send, tick });
  /* (a losers-pick night sends exactly what Setup's Start sends for one: no rounds, no games, only the counts; the
     2 Dec bug: the TV turned that down with "Pick some rounds or a game first.") */
  if (losers) send(host ? "host" : "capA", "setup", { start: true, cfg: { standard: false, rounds: 1, difficulty: "mixed", themes: [], minis: [], ...(lifelines === false ? { lifelines: false } : {}), ...(comeback === "off" ? { comeback: false } : {}), losers, ...(cfgMore || {}) } });
  else send(host ? "host" : "capA", "setup", { start: true, cfg: { standard: true, rounds, difficulty: "mixed", themes: themes || THEMES.slice(0, rounds), minis, ...(seeKinds ? { seeKinds } : {}), ...(lifelines === false ? { lifelines: false } : {}), ...(comeback === "off" ? { comeback: false } : {}), ...(losers ? { losers } : {}), ...(cfgMore || {}) } });

  let reloaded = false, tookOver = false;
  /* the scripted things, waiting for a screen that allows them; a scripted Pause lasts its `for`; a scripted
     request (no host) is agreed to by the other captain */
  const mrLeft = { row: null, back: false };
  const scripted = []; let pauseUntil = 0, agreeNext = false, tieMoreLeft = tieMore;
  const PAUSABLE = ["ask", "steal", "miniQ", "flagQ", "dishQ", "mapQ", "auctionRun", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesPick", "stakesQ", "seeQ", "foolWrite", "foolPick", "battleQ", "comebackQ"];
  let cbSwapped = false;
  /* comebackPause (25 Nov): the comeback's first question is paused; the other captain answers (refused, in the 3-8
     words), its captain answers (kept); on Resume it's revealed. badBet: a captain's first bet has no level (refused) */
  const cbP = { step: 0 }, bb = { sent: false }; let cbPauseBad = "";
  /* aloud: the host's calls on answers said out loud (one waiting to be seen on the next screen), and how many so far */
  let heardChk = null, heardN = 0; const heardAt = new Set();
  const armed = new Set(), asked = new Set(), edged = new Set(), contested = new Set(), contestSeen = new Set(), voted = new Set(), dropped = new Set();
  let contestSilent = false;
  /* while the TV is off, the phones still tap: a captain answers or buzzes what they see */
  const playOnce = (p) => {
    const t = p.turn ?? 0, who = capOf(t);
    if (!who) return;
    if ((p.screen === "ask" || p.screen === "steal") && !p.sent?.[t]) send(who, "answer", { texts: ["Paris"] });
    else if (p.screen === "dishQ" && p.buzz == null) send(capOf(0) || who, "buzz", {});
    else if (p.screen === "sudden" && p.sudden?.buzz) { if (p.buzz == null) { const k = [0, 1].find((x) => !p.out?.[x] && capOf(x)); if (k != null) send(capOf(k), "buzz", {}); } else if (!p.sent?.[p.buzz] && capOf(p.buzz)) send(capOf(p.buzz), "answer", { text: "Paris" }); }
    else if (["sudden", "battleTie"].includes(p.screen)) { for (const k of [0, 1]) if (!p.sent?.[k] && !p.out?.[k] && capOf(k)) send(capOf(k), "answer", { text: "Paris" }); }
    else if (p.screen === "seeQ" || p.screen === "airportQ") { const k = [0, 1].find((x) => !p.out?.[x] && capOf(x)); if (p.buzz == null) { if (k != null) send(capOf(k), "buzz", {}); } else if (!p.sent?.[p.buzz] && capOf(p.buzz)) send(capOf(p.buzz), "answer", { text: "France" }); }
    else if (["flagQ", "mapQ", "sayQ", "rouletteQ", "stakesQ"].includes(p.screen)) { for (const k of [0, 1]) if (!p.sent?.[k] && capOf(k)) send(capOf(k), "answer", { text: "France" }); }
    else if (p.screen === "comebackQ") { const k = p.comeback?.teams[0]; if (k != null && !p.sent?.[k] && capOf(k)) send(capOf(k), "answer", { text: "Paris" }); }
    else if (p.screen === "pinQ") { for (const k of [0, 1]) if (!p.sent?.[k] && capOf(k)) send(capOf(k), "answer", { pin: { lat: 48.85, lon: 2.35 } }); }
    else if (p.screen === "miniQ") { for (const k of [0, 1]) if (!p.sent?.[k] && capOf(k)) send(capOf(k), "answer", { n: "50" }); }
    else if (p.pending && capOf(1 - p.pending.team)) send(capOf(1 - p.pending.team), "next", { move: { type: "ui/rule", v: true }, step: p.step });
  };
  let asks = 0, lastAsk = -1;
  /* each new question counts once */
  const sc0 = (p) => (p.screen === "ask" && p.step !== lastAsk ? ((lastAsk = p.step), "ask") : "");
  let outcome = "timeout", recap = null, score = "", stuckOn = "", same = 0, prevKey = "", playedAgain = false;
  /* how far the phones are behind the TV: what the TV shows that the room (what phones read) doesn't, yet */
  const shows = (p) => (p ? JSON.stringify([p.screen, p.step, p.teams?.map((x) => x.score), p.dish?.ings?.length, p.auction?.count, p.sent, p.pending?.team ?? null]) : "");
  let behindSince = null, behind = 0;
  /* ...and counting the live line too, which is what a phone really sees (26 Nov): the newest screen by either way */
  let lineAt = 0, linePub = null, seenSince = null, behindSeen = 0;
  fake.sb().channel("pub:" + CODE).on("broadcast", { event: "pub" }, ({ payload }) => { if (payload && payload.at > lineAt) { lineAt = payload.at; linePub = payload.pub; } }).subscribe();
  while (clock() - t0 < 90 * 60000) {
    await tick(900);
    { const tvp = api.current?.pub, dbp = fake.db.rooms[0].state?.pub;
      if (tvp && shows(tvp) !== shows(dbp)) { behindSince ??= clock(); behind = Math.max(behind, clock() - behindSince); } else behindSince = null;
      const seenp = linePub && lineAt > (Number(fake.db.rooms[0].state?.pubAt) || 0) ? linePub : dbp;
      if (tvp && shows(tvp) !== shows(seenp)) { seenSince ??= clock(); behindSeen = Math.max(behindSeen, clock() - seenSince); } else seenSince = null; }
    /* the TV's page reloads (the game comes back from this laptop's storage) */
    if (!reloaded && ((reload && clock() - t0 > reload * 1000) || (reloadOn && api.current?.pub?.screen === reloadOn))) {
      reloaded = true; trace.push("(the TV reloads)");
      await act(async () => { tree.unmount(); await flush(); });
      await act(async () => { tree = TestRenderer.create(<Tv />); await flush(); });
      await tick(2000);
    }
    if (!tookOver && takeoverOn && api.current?.pub?.screen === takeoverOn) { tookOver = true; trace.push("(another device takes over)"); await takeover(); }
    /* the weird things, when their time comes */
    for (const e of events) {
      if (e.done || clock() - t0 < e.at * 1000) continue;
      e.done = true;
      if (e.type === "pause" || e.type === "score" || e.type === "swap" || e.type === "levelEnd" || e.type === "skip") { scripted.push(e); continue; }
      trace.push(`(${e.type}${e.for ? " " + e.for + " s" : ""}${e.team != null ? " team " + e.team : ""})`);
      if (e.type === "tvOff" || e.type === "offReload") {
        await act(async () => { setVisible(false); await flush(); });
        /* the phones carry on meanwhile */
        const until = clock() + e.for * 1000;
        while (clock() < until) { await tick(900); const p1 = fake.db.rooms[0].state?.pub; if (p1 && bot() < 0.5) playOnce(p1); }
        if (e.type === "offReload") { await act(async () => { tree.unmount(); await flush(); }); await act(async () => { setVisible(true); tree = TestRenderer.create(<Tv />); await flush(); }); }
        else await act(async () => { setVisible(true); await flush(); });
        await tick(1500);
      }
      if (e.type === "takeover") await takeover();
      if (e.type === "reload") { await act(async () => { tree.unmount(); await flush(); }); await act(async () => { tree = TestRenderer.create(<Tv />); await flush(); }); await tick(1500); }
      if (e.type === "capGone") { const id = capOf(e.team); if (id) { gone.add(id); fake.setPresence(fake.presence.filter((x) => x !== id)); } }
      if (e.type === "hostGone") {
        fake.setPresence(fake.presence.filter((x) => x !== "host")); gone.add("host");
        setTimeout(() => { gone.delete("host"); fake.setPresence([...fake.presence, "host"]); trace.push("(the host is back)"); }, e.for * 1000);
      }
      if (e.type === "writesFail") { fake.net.failWrites = true; setTimeout(() => { fake.net.failWrites = false; }, e.for * 1000); }
      /* the room holds a later stamp than this TV will give (another clock wrote it): the TV must carry on past it */
      if (e.type === "futureStamp") fake.db.rooms[0].state.pubAt = clock() + 60000;
    }
    const pub = fake.db.rooms[0].state?.pub, g = api.current?.game;
    if (chaos) checkAcks();
    if (check && pub) { const bad = check(pub, clock(), document.visibilityState, fake.db.secrets[0]?.data); if (bad) { outcome = "broken"; stuckOn = bad; break; } }
    if (cbPauseBad) { outcome = "broken"; stuckOn = cbPauseBad; break; }
    /* aloud: the screen after the host's call says it (agreed: right, with the right answer as theirs; turned down:
       "Wrong answer", nothing typed) */
    if (heardChk && pub && pub.step !== heardChk.step) {
      const H = heardChk, said = (c) => c.team === H.t; heardChk = null;
      const ok = H.v ? (pub.reveal?.ok?.[H.t] === true && !!pub.reveal?.typed?.[H.t]?.[0]) || (pub.calls || []).some((c) => said(c) && c.ok && !!c.text)
        : pub.heard?.[H.t] === false || (pub.calls || []).some((c) => said(c) && c.aloud && !c.ok && !c.text);
      trace.push(`(…${pub.screen}: ${ok ? "ok" : "WRONG"})`);
      if (!ok) { outcome = "broken"; stuckOn = `said out loud, ${H.v ? "agreed" : "turned down"} on ${H.sc}: ${pub.screen} doesn't show it`; break; }
    }
    if (!pub || !g) continue;
    /* chaos: now and then a captain taps something at the wrong moment */
    if (chaos && bot() < chaos) {
      const who = capOf(bot() < 0.5 ? 0 : 1) || capOf(0) || capOf(1), r = bot();
      const MOVES = ["round/begin", "round/afterAnswer", "round/next", "ui/next", "ui/contest", "ui/contestOk", "battle/reviewDone", "decided/stop", "tie/stop", "auction/pass", "auction/raise", "ui/pause", "flag/done", "closest/done", "battle/start", "sudden/go",
        /* the three newest games' own (23 Oct): their starts, swaps and ends, Reveal now, a call flipped, Majority Rules' list */
        "pin/start", "pin/swap", "pin/done", "airport/start", "airport/swap", "airport/done", "majority/start", "majority/swap", "majority/done",
        "ui/reveal", "ui/airportOk", "ui/mrOut", "ui/mrOutOk", "tie/more", "decided/more",
        /* Russian Roulette's (9 Nov) */
        "roulette/start", "roulette/swap", "roulette/done", "ui/rouletteOk",
        /* Secret Stakes' (11 Nov) */
        "stakes/start", "stakes/swap", "stakes/done", "ui/stakesOk", "stakes/pick",
        /* What Do You See?'s (12 Nov) */
        "see/start", "see/swap", "see/done", "ui/seeOk",
        /* no host: a captain asks for new scores, and the other agrees or not (24 Oct) */
        "ui/askScore", "ui/agree", "ui/askSwap", "ui/askSwap"];
      /* only what a phone can send on this screen: a number on Closest, a pin on Drop the Pin, one of the four on
         Majority Rules (any player's phone), words elsewhere; BUZZ where there's a buzzer */
      if (r < 0.3) send(who, "answer", pub.screen === "miniQ" ? { n: "12" } : pub.screen === "pinQ" ? { pin: bot() < 0.2 ? { lat: 91, lon: "x" } : { lat: bot() * 140 - 70, lon: bot() * 360 - 180 } }
        : pub.screen === "majorityQ" ? { pick: bot() < 0.2 ? "Not an answer" : (pub.majority?.options || ["x"])[Math.floor(bot() * 4)] || "x", k: bot() < 0.2 ? "old|majorityQ" : `${pub.qid}|majorityQ` } : { texts: ["Paris"] });
      else if (r < 0.45) { if (["dishQ", "seeQ", "airportQ", "sudden", "battleTie"].includes(pub.screen)) send(who, "buzz", {}); }
      else if (r < 0.6) send(who, "lifeline", { key: ["dbl", "friend", "dip"][Math.floor(bot() * 3)] });
      else { const type = MOVES[Math.floor(bot() * MOVES.length)];
        send(who, "next", { move: { type, v: bot() < 0.5, n: 3, t: bot() < 0.5 ? 0 : 1, name: FOLK[Math.floor(bot() * FOLK.length)],
          id: type === "ui/agree" ? (bot() < 0.7 ? pub.agree?.id : 1) : ["first", "steal", "t0", "t1", "d0", "b0-3", "s0", "s1"][Math.floor(bot() * 8)],
          ...(type === "ui/askScore" ? { a: bot() < 0.1 ? "x" : Math.floor(bot() * 40), b: Math.floor(bot() * 40) } : {}) }, step: pub.step - (bot() < 0.3 ? 1 : 0) }); }
    }
    /* the TV's screen goes to sleep during the sleep-th question; the captain answers meanwhile and
       the other captain taps Resume (the phones show the game as paused); then the TV wakes (18 Oct) */
    if (sleep && !host && sc0(pub) === "ask" && ++asks === sleep && !pub.sent?.[pub.turn]) {
      const t = pub.turn, left = Math.round((pub.deadline - clock()) / 1000);
      await act(async () => { setVisible(false); await flush(); }); await tick(1500);
      trace.push(`(the TV sleeps, ${left} s left)`);
      send(caps[t], "answer", { texts: ["Dane"] }); await tick(1500);
      send(caps[1 - t], "next", { move: { type: "ui/pause", on: "resume" }, step: fake.db.rooms[0].state.pub.step });
      send(caps[1 - t], "next", { move: { type: "ui/pause" }, step: fake.db.rooms[0].state.pub.step });   // an older phone: no "on"
      await tick(60000);
      await act(async () => { setVisible(true); await flush(); }); await tick(1500);
      const p2 = fake.db.rooms[0].state.pub;
      trace.push(`(the TV wakes: ${p2.screen}, answer in: ${!!(p2.sent?.[t] || p2.pending || p2.screen !== "ask")}, clock ${p2.deadline ? Math.round((p2.deadline - clock()) / 1000) + " s" : "stopped"})`);
      continue;
    }
    /* the TV out of sight on each game's question (naps): paused while it's away, the clock where it was when it's back */
    if (naps && naps.includes(pub.screen) && !napped.has(pub.screen) && pub.deadline && !pub.paused && !pub.pending && !pub.lifeline) {
      napped.add(pub.screen);
      const left = (pub.deadline - clock()) / 1000;
      await act(async () => { setVisible(false); await flush(); }); await tick(1500);
      const p1 = fake.db.rooms[0].state.pub;
      await tick(30000);
      await act(async () => { setVisible(true); await flush(); }); await tick(1500);
      const p2 = fake.db.rooms[0].state.pub, left2 = p2.deadline ? (p2.deadline - clock()) / 1000 : null;
      const ok = p1.paused && !p2.paused && left2 != null && left2 > left - 3.5 && left2 <= left;
      trace.push(`(the TV out of sight 30 s on ${pub.screen}: ${p1.paused ? "paused" : "NOT PAUSED"}; back: ${p2.paused ? "STILL PAUSED" : "running"}, ${left2 == null ? "no clock" : Math.round(left2) + " s of " + Math.round(left) + " s"} — ${ok ? "ok" : "WRONG"})`);
      continue;
    }
    /* slow captains: this beat, nobody taps (so the clocks run out now and then)... but now and then
       one has typed an answer and never presses Send: the TV takes it at time-up */
    if (slow && bot() < slow) {
      const sc = pub.screen;
      if (["ask", "steal", "miniQ", "flagQ", "seeQ", "mapQ", "sayQ", "pinQ", "airportQ", "battleQ", "dishQ"].includes(sc) && bot() < 0.08) {
        const t = sc === "battleQ" ? pub.battle?.cap : sc === "dishQ" || sc === "seeQ" || sc === "airportQ" ? pub.buzz : sc === "ask" || sc === "steal" ? pub.turn : bot() < 0.5 ? 0 : 1;
        if (t != null && !pub.sent?.[t] && capOf(t)) fake.insert("actions", { room: CODE, user_id: capOf(t), kind: "draft", payload: { k: `${pub.qid}|${sc}`, ...(sc === "miniQ" ? { n: "12" } : sc === "pinQ" ? { pin: pinNear(g, bot) } : { texts: [bot() < 0.5 ? answerNow(g, pub) || "Paris" : "xyz"] }) } });
      }
      continue;
    }
    const sc = pub.screen, step = pub.step, lead = pub.lead ?? 0, other = (t) => 1 - t;
    const key = JSON.stringify([sc, step, pub.pending, pub.sent, pub.buzz, pub.auction?.count, pub.auction?.bid, pub.map?.ruled, pub.ok]);
    if (key === prevKey) { if (++same > 120) { outcome = "stuck"; trace.push("stuck: " + JSON.stringify({ timeUp: pub.timeUp, sent: pub.sent, turn: pub.turn, left: pub.left, nextBy: pub.nextBy, typed: pub.typed, ack: pub.ack })); stuckOn = `${sc}${pub.paused ? ", paused" : ""}${pub.pending ? ", call pending" : ""}${pub.lifeline ? ", lifeline " + pub.lifeline.key + (pub.lifeline.wait ? " not started" : pub.lifeline.deadline ? " running" : " stopped") : ""}${pub.deadline ? ", clock " + Math.round((pub.deadline - clock()) / 1000) + " s" : ", no clock"}${pub.nextBy ? ", waiting for " + pub.nextBy : ""}`; break; } } else { same = 0; prevKey = key; }
    const C = (t) => capOf(t);
    /* the lead captain gone: the other one moves the night on (the TV lets them after a while) */
    const by = (t, type) => (host && !gone.has("host") && !["auction/raise", "auction/pass"].includes(type) ? "host" : C(t) || C(1 - t));
    const next = (t, type, extra = {}) => {
      const who = by(t, type), kind = who === "host" ? "judge" : "next";
      if (!who) return;
      send(who, kind, { move: { type, ...extra }, step });
      /* the same tap from the other captain, at the very same moment */
      if (simul && kind === "next" && C(1 - t) && C(1 - t) !== who) send(C(1 - t), "next", { move: { type, ...extra }, step });
    };
    const guess = (right) => (bot() < 0.45 && right ? right : bot() < 0.5 ? "xyz" : "Paris");
    if (sc === "final") {
      recap = pub.recap || null; score = pub.teams.map((x) => x.score).join("-");
      trace.push(`recap: ${JSON.stringify(recap)}`);
      if (again && !playedAgain) {
        playedAgain = true; await tick(8000); next(1, "ui/again"); await tick(4000);
        trace.push(`again: room ${fake.db.rooms[0].status}, pub ${fake.db.rooms[0].state.pub ? "kept" : "gone"}`);
      }
      outcome = "final"; break;
    }
    /* the night's intro (1 Nov): its Let's go, after a look at the plan */
    if (pub.intro) { for (let k = 0; k < 12; k++) { await tick(250); checkAcks(); } next(lead, "ui/introGo"); for (let k = 0; k < 3; k++) { await tick(250); checkAcks(); } continue; }
    if (sc === "sudden" && (pub.sudden?.n || 0) > 6) { outcome = "sudden-cap"; break; }
    const right = answerNow(g, pub);
    /* the scripted things, when a screen allows them (and nothing else is open) */
    const sp = scripted[0], hostHere = host && !gone.has("host"), hostOr = (t) => (hostHere ? "host" : C(t) || C(1 - t));
    if (sp && !pub.agree && !pub.contest && !pub.lifeline) {
      const w = hostOr(0), kind = w === "host" ? "judge" : "next";
      if (sp.type === "pause" && pub.deadline && !pub.paused && PAUSABLE.includes(sc) && w) {
        scripted.shift(); pauseUntil = clock() + sp.for * 1000; trace.push(`(pause, ${sp.for} s)`);
        send(w, kind, { move: { type: "ui/pause", on: "pause" }, step }); continue;
      }
      if (sp.type === "score" && w) {
        scripted.shift(); trace.push(`(the scores set to ${sp.a}-${sp.b})`);
        if (hostHere) send("host", "judge", { move: { type: "ui/setScore", a: sp.a, b: sp.b }, step });
        else { agreeNext = true; send(w, "next", { move: { type: "ui/askScore", a: sp.a, b: sp.b }, step }); }
        continue;
      }
      /* the scores set tied on the last round's score screen, so the night ends in sudden death (7 Nov) */
      if (sp.type === "levelEnd" && sc === "roundScore" && pub.r === rounds - 1 && w) {
        const m = Math.max(...pub.teams.map((x) => x.score)); scripted.shift(); trace.push(`(the scores set tied, ${m}-${m})`);
        if (hostHere) send("host", "judge", { move: { type: "ui/setScore", a: m, b: m }, step });
        else { agreeNext = true; send(w, "next", { move: { type: "ui/askScore", a: m, b: m }, step }); }
        continue;
      }
      if (sp.type === "skip" && pub.skip && w && (!sp.on || new RegExp(sp.on).test(sc)) && (pub.mini?.leg ?? 1) >= (sp.leg || 1)) {
        scripted.shift(); trace.push(`(skip ${pub.skip}, at ${pub.teams.map((x) => x.score).join("-")})`);
        if (hostHere) send("host", "judge", { move: { type: "ui/skip" }, step });
        else { agreeNext = true; send(w, "next", { move: { type: "ui/askSkip" }, step }); }
        continue;
      }
      if (sp.type === "swap" && SWAPS[sc] && pub.deadline && !(pub.sent || []).some(Boolean) && w) {
        scripted.shift(); trace.push("(a new question)");
        if (hostHere) send("host", "judge", { move: { type: SWAPS[sc] }, step });
        else { agreeNext = true; send(w, "next", { move: { type: "ui/askSwap" }, step }); }
        continue;
      }
    }
    /* paused: the phones show "Paused" and nothing else, so nobody answers; whoever paused resumes (a real person
       does), a scripted pause when its time is up. (A request open with no host also stops the clock: that one
       waits for the other captain's answer, above.) */
    if (pub.paused && !pub.tvAway && !pub.agree && !(comebackPause && (cbP.step === 1 || cbP.step === 2))) {
      if (pauseUntil ? clock() >= pauseUntil : bot() < 0.3) {
        if (pauseUntil) trace.push("(resume)");
        pauseUntil = 0; const w = hostOr(0);
        if (w) send(w, w === "host" ? "judge" : "next", { move: { type: "ui/pause", on: "resume" }, step });
      }
      continue;
    }
    if (false) { const w = host && !gone.has("host") ? "host" : C(0) || C(1); if (w) send(w, w === "host" ? "judge" : "next", { move: { type: "ui/pause", on: "resume" }, step }); continue; }
    /* a captain's request open (no host): the other captain agrees, says no, or lets it lapse */
    if (pub.agree && !host && (agreeNext || bot() < 0.3)) { const A = pub.agree, yes = agreeNext || bot() < 0.6; agreeNext = false; if (C(1 - A.team)) send(C(1 - A.team), "next", { move: { type: "ui/agree", v: yes, id: A.id }, step }); }
    /* a contest open: the other captain (or the host) agrees, says no, or (now and then) doesn't answer at all */
    if (pub.contest) {
      const K = pub.contest;
      /* (a host can only let it go where Next closes it: in sudden death or a tie-breaker, they decide it) */
      if (!contestSeen.has(K.id + step)) { contestSeen.add(K.id + step); contestSilent = bot() < 0.2 && !(host && !gone.has("host") && !NEXT[sc]); }
      /* a host who lets it go simply moves on: Next closes the contest */
      if (contestSilent && host && !gone.has("host") && NEXT[sc] && bot() < 0.3) { send("host", "judge", { move: { type: NEXT[sc] }, step }); continue; }
      if (!contestSilent && bot() < 0.6) {
        const v = bot() < 0.5;
        if (host && !gone.has("host")) send("host", "judge", { move: { type: "ui/contestOk", v }, step });
        else if (C(1 - K.by)) send(C(1 - K.by), "next", { move: { type: "ui/contestOk", v }, step });
      }
      continue;
    }
    /* aloud (2 Dec, the owner): the team that buzzed says it out loud and the host taps Right or Wrong; its captain
       types nothing meanwhile */
    else if (aloud && heardChk && pub.step === heardChk.step) { /* (waiting for the host's call to land) */ }
    else if (aloud && host && !gone.has("host") && pub.buzz != null && !pub.sent?.[pub.buzz] && (["seeQ", "airportQ", "dishQ"].includes(sc) || (sc === "sudden" && pub.sudden?.buzz)) && !heardAt.has(sc + step)) {
      /* (sdMiss: sudden death's first questions turned down, so a said-out-loud miss reaches its answer screen: 2 Dec) */
      heardAt.add(sc + step); const t = pub.buzz, v = sc === "sudden" && sdMiss && (pub.sudden?.n || 0) <= sdMiss ? false : (heardN++ + (aloud === "no" ? 1 : 0)) % 2 === 0;
      heardChk = { t, v, step, sc };
      trace.push(`(said out loud: the host ${v ? "agrees with" : "turns down"} ${["Lions", "Owls"][t]})`);
      next(0, "ui/heard", { t, v });
    }
    /* a lifeline card up (Call a Friend): the team starts the call, then closes it (or its clock does) */
    else if (pub.lifeline) { if (pub.lifeline.wait) { if (bot() < 0.6) next(pub.turn ?? 0, "ui/startCall"); } else if (bot() < 0.4) next(pub.turn ?? 0, "ui/closeLifeline"); }
    /* where the app's calls are shown: now and then a captain contests one (once per screen) */
    /* (not on a comeback the night wants made: a contest agreed would turn its RIGHT into a miss) */
    else if ((pub.calls || []).some((c) => !c.done) && !contested.has(sc + step) && !(sc === "comebackReveal" && comeback === "make") && bot() < 0.35) {
      contested.add(sc + step);
      /* (a captain contests their own team's WRONG, or the other team's RIGHT) */
      const open = pub.calls.filter((c) => !c.done), c = open[Math.floor(bot() * open.length)], by = c.ok ? 1 - c.team : c.team;
      if (C(by)) send(C(by), "next", { move: { type: "ui/contest", id: c.id }, step });
    }
    /* Double Points: armed now and then before a round */
    else if (sc === "roundIntro" && !armed.has(step) && bot() < 0.3) { armed.add(step); send(C(bot() < 0.5 ? 0 : 1), "lifeline", { key: "dbl" }); }
    else if (sc === "decided") next(lead, bot() < 0.5 ? "decided/more" : "decided/stop");
    /* Majority Rules' join screen: the one who never turned up is taken off (by the host; with no host their
       captain asks, and the other captain agrees), then Start */
    else if (sc === "majorityIntro" && absent && !dropped.has(absent)) {
      const a = fake.db.members.find((m) => m.name === absent), A = pub.majority?.ask;
      if (host && !gone.has("host")) { dropped.add(absent); send("host", "judge", { move: { type: "ui/mrOut", name: absent }, step }); }
      else if (!A && a && C(a.team)) send(C(a.team), "next", { move: { type: "ui/mrOut", name: absent }, step });
      else if (A && a && C(1 - a.team)) { dropped.add(absent); send(C(1 - a.team), "next", { move: { type: "ui/mrOutOk", v: true }, step }); }
    }
    /* every player answers for themselves: most of them, right now and then, and a few never do (it counts as wrong) */
    else if (sc === "majorityQ" && pub.majority) {
      const q = g?.majorityGame?.qs[g.majorityGame.i], opts = pub.majority.options || [];
      /* mrLeave: one player leaves the room during question 2 and comes back during question 5 (25 Nov: counted on
         question 2, not on 3 and 4, nor on 5, the one they came back on; counted again from 6) */
      if (mrLeave && g.majorityGame.i === 1 && !mrLeft.row) { mrLeft.row = fake.db.members.find((m) => m.name === mrLeave); fake.db.members.splice(fake.db.members.indexOf(mrLeft.row), 1); trace.push(`(${mrLeave} leaves the room)`); }
      if (mrLeave && g.majorityGame.i === 4 && mrLeft.row && !mrLeft.back) { mrLeft.back = true; fake.db.members.push(mrLeft.row); trace.push(`(${mrLeave} is back)`); }
      for (const m of fake.db.members) {
        const id = pub.qid + "|" + m.user_id;
        if (m.role === "host" || m.team == null || voted.has(id) || gone.has(m.user_id) || m.name === absent) continue;
        voted.add(id);
        if (bot() < 0.12) continue;
        send(m.user_id, "answer", { pick: bot() < 0.55 && q ? q.answer : opts[Math.floor(bot() * opts.length)], k: `${pub.qid}|majorityQ` });
      }
      if (host && bot() < 0.2) next(0, "ui/reveal");
    }
    /* The Comeback: the host can skip it at its announcement; its captain answers each question, tagged as a real
       phone tags it (right or wrong at the bots' usual rate, now and then not at all, or as the night says); before
       its first answer a new question can be asked for (the host swaps; with no host the other captain agrees) */
    else if (sc === "comebackIntro" && comeback === "skip" && hostHere) send("host", "judge", { move: { type: "comeback/skip" }, step });
    else if (sc === "comebackQ" && pub.comeback && comebackPause && cbP.step < 4 && C(pub.comeback.teams[0]) && C(1 - pub.comeback.teams[0])) {
      const t = pub.comeback.teams[0], by = hostHere ? "host" : C(t), kind = hostHere ? "judge" : "next", k = `${pub.qid}|comebackQ`;
      if (cbP.step === 0 && pub.deadline && !pub.paused) { cbP.step = 1; trace.push("(the comeback paused)"); send(by, kind, { move: { type: "ui/pause", on: "pause" }, step }); }
      else if (cbP.step === 1 && pub.paused) { cbP.step = 2; trace.push("(answers while paused)");
        send(C(1 - t), "answer", { text: right, k, tap: "cbNotYours" }); send(C(t), "answer", { text: right, k, tap: "cbKept" }); }
      else if (cbP.step === 2 && pub.paused && pub.ack?.[C(t)]?.cbKept !== undefined && pub.ack?.[C(1 - t)]?.cbNotYours !== undefined) {
        if (pub.ack[C(1 - t)].cbNotYours !== "Only the teams playing for the comeback answer this one.") cbPauseBad = `the comeback: the other captain was told "${pub.ack[C(1 - t)].cbNotYours}"`;
        else if (!pub.sent?.[t] || pub.sent?.[1 - t]) cbPauseBad = "the comeback: an answer sent while paused wasn't kept";
        else { cbP.step = 3; trace.push("(resumed)"); send(by, kind, { move: { type: "ui/pause", on: "resume" }, step }); } }
      else if (cbP.step === 2 && !pub.paused) cbPauseBad = "the comeback: resumed by itself";
    }
    else if (sc === "comebackReveal" && (cbP.step === 1 || cbP.step === 2)) cbPauseBad = "the comeback: revealed while still paused";
    else if (sc === "comebackReveal" && cbP.step === 3) { cbP.step = 4; if (!pub.reveal?.ok?.[pub.comeback?.teams[0]]) cbPauseBad = "the comeback: the answer kept while paused wasn't the one revealed"; }
    else if (sc === "comebackQ" && pub.comeback) {
      const t = pub.comeback.teams[0], i = pub.comeback.i;
      if (comebackSwap && !cbSwapped && pub.deadline) {
        cbSwapped = true; trace.push("(a new comeback question)");
        if (hostHere) send("host", "judge", { move: { type: "comeback/swap" }, step });
        else { agreeNext = true; send(C(1 - t) || C(t), "next", { move: { type: "ui/askSwap" }, step }); }
      }
      else if (pub.agree) { /* the request is open: nobody answers meanwhile */ }
      else if (!pub.sent?.[t] && C(t) && comeback !== "quiet" && (comeback || bot() < 0.85))
        send(C(t), "answer", { text: comeback === "make" || (comeback === "miss" && i === 0) ? right : comeback === "miss" ? "xyz" : guess(right), k: `${pub.qid}|comebackQ` });
    }
    else if (NEXT[sc]) next(lead, NEXT[sc]);
    else if (/Tie$|Level$/.test(sc) && sc !== "battleTie") next(lead, tieMoreLeft-- > 0 ? "tie/more" : "tie/stop");
    else if (sc === "ask" || sc === "steal") {
      /* the clock ran out with nothing typed (a captain's phone gone): with a host, the host calls it wrong */
      if (host && pub.timeUp && !pub.sent?.[pub.turn] && !gone.has("host")) next(0, sc === "ask" ? "round/judge" : "round/judgeSteal", { v: false });
      else if (!pub.sent?.[pub.turn] && sc === "ask" && !asked.has(step) && bot() < 0.15) { asked.add(step); send(C(pub.turn), "lifeline", { key: bot() < 0.5 ? "dip" : "friend" }); }
      /* edge: the answer lands at the very moment the clock runs out */
      else if (!pub.sent?.[pub.turn] && edge && pub.deadline && !edged.has(step)) { edged.add(step); const who = C(pub.turn), txt = guess(right); setTimeout(() => send(who, "answer", { texts: [txt] }), Math.max(0, pub.deadline - clock())); }
      else if (!pub.sent?.[pub.turn] && !edge) send(C(pub.turn), "answer", { texts: [guess(right), guess(right)] });
      else if (host) next(0, sc === "ask" ? "round/judge" : "round/judgeSteal", { v: bot() < 0.5 });
    }
    else if (sc === "miniQ") { for (const t of [0, 1]) if (!pub.sent?.[t]) send(C(t), "answer", { n: String(Math.round((Number(right) || 100) * (0.6 + bot() * 0.8))) }); }
    else if (["flagQ", "mapQ", "sayQ"].includes(sc)) {
      for (const t of [0, 1]) if (!pub.sent?.[t]) send(C(t), "answer", { text: guess(right) });
      if (host && pub.sent?.[0] && pub.sent?.[1]) next(0, "ui/reveal");
    }
    /* What Do You See? (12 Nov, the owner: a buzzer): a captain buzzes when the picture's clear enough for them (a few
       ticks in, or never: the clock runs out), then types it, tagged as a real phone tags it (now and then not in its
       10 seconds: out). A wrong answer puts that team out of the picture, and the other can buzz */
    /* (Guess the Airport the same, a buzzer since 29 Nov: the owner) */
    else if (sc === "seeQ" || sc === "airportQ") {
      if (pub.buzz == null) { const t = pub.out?.[0] ? 1 : pub.out?.[1] ? 0 : bot() < 0.5 ? 0 : 1;
        /* (any player can buzz for the team, the captain types: now and then it's Sam, Lions' player, who buzzes) */
        if (!pub.out?.[t] && C(t) && bot() < 0.3) { send(t === 0 && bot() < 0.4 ? "p1" : C(t), "buzz", {}); if (simul && !pub.out?.[1 - t] && C(1 - t)) send(C(1 - t), "buzz", {}); } }
      else if (!pub.sent?.[pub.buzz] && C(pub.buzz) && bot() < 0.9) send(C(pub.buzz), "answer", { text: guess(right), k: `${pub.qid}|${sc}` });
    }
    /* Russian Roulette: each captain its own chamber's question (sent too soon, while the barrel spins, it's refused
       and goes again next tick) */
    /* Fool Me Twice: each captain writes a lie (now and then the truth itself: refused, and it writes another; now and
       then none, and one of ours takes its place), then picks an answer, tagged as a real phone tags it */
    else if (sc === "foolWrite") {
      const q = g.foolGame?.qs[g.foolGame.i];
      for (const t of [0, 1]) if (!pub.sent?.[t] && C(t) && bot() < 0.8) send(C(t), "answer", { text: bot() < 0.12 ? q?.answer : `Lie ${Math.floor(bot() * 1000)}`, k: `${pub.qid}|foolWrite` });
      if (host && pub.sent?.[0] && pub.sent?.[1]) next(0, "ui/reveal");
    }
    else if (sc === "foolPick" && pub.fool?.opts) {
      for (const t of [0, 1]) if (!pub.sent?.[t] && C(t) && bot() < 0.85) send(C(t), "answer", { pick: Math.floor(bot() * pub.fool.opts.length), k: `${pub.qid}|foolPick` });
    }
    else if (sc === "rouletteQ") {
      const lap = g.rouletteGame?.qs[g.rouletteGame.i];
      for (const t of [0, 1]) if (!pub.sent?.[t]) send(C(t), "answer", { text: guess(lap?.draw ? lap.ch[lap.draw[t]]?.q?.answer : null) });
      if (host && pub.sent?.[0] && pub.sent?.[1]) next(0, "ui/reveal");
    }
    /* Secret Stakes: each captain bets (now and then one doesn't, and gets the safe bet at time-up); then answers the
       question it bet on, tagged as a real phone tags it */
    /* the losers pick (30 Nov): the losing team's captain picks (now and then lets the 30 seconds run out); the other
       captain's tap is turned down */
    else if (sc === "losersPick" && pub.losers && !pub.intro) {
      const L = pub.losers, all = [...L.games.map((k) => ({ key: k.key, lv: k.lv })), ...L.themes.map((t) => ({ theme: t, lv: true }))];
      if (bot() < 0.05) send(C(1 - L.team) || C(L.team), "next", { move: { type: "losers/pick", key: all[0]?.key, theme: all[0]?.theme, level: "easy" }, step });
      else if (all.length && bot() < 0.5) { const p = all[Math.floor(bot() * all.length)]; send(C(L.team), "next", { move: { type: "losers/pick", key: p.key, theme: p.theme, level: p.lv ? ["easy", "medium", "hard"][Math.floor(bot() * 3)] : null }, step }); }
    }
    else if (sc === "stakesPick" && pub.stakes && badBet && !bb.done && C(0)) {
      if (!bb.sent) { bb.sent = true; send(C(0), "next", { move: { type: "stakes/pick", k: 0, level: "x" }, step, tap: "badBet" }); }
      else if (pub.ack?.[C(0)]?.badBet !== undefined) { bb.done = true; trace.push(`(a bet with no level: "${pub.ack[C(0)].badBet}")`); if (pub.ack[C(0)].badBet !== "Pick a theme and a level.") cbPauseBad = `Secret Stakes: a bet with no level was answered "${pub.ack[C(0)].badBet}"`; }
    }
    else if (sc === "stakesPick" && pub.stakes) {
      for (const t of [0, 1]) if (!pub.stakes.locked[t] && C(t) && bot() < 0.85)
        send(C(t), "next", { move: { type: "stakes/pick", k: Math.floor(bot() * 3), level: ["easy", "medium", "hard", "expert"][Math.floor(bot() * 4)] }, step });
    }
    else if (sc === "stakesQ") {
      const S = g.stakesGame, R = S?.rounds[S.i];
      for (const t of [0, 1]) if (!pub.sent?.[t]) { const p = S?.picks[t]; send(C(t), "answer", { text: guess(p && R ? R.qs[p.k]?.[p.level]?.answer : null), k: `${pub.qid}|stakesQ` }); }
      if (host && pub.sent?.[0] && pub.sent?.[1]) next(0, "ui/reveal");
    }
    /* Drop the Pin: each captain locks in a pin (now and then one that isn't a pin at all, which is refused) */
    else if (sc === "pinQ") { for (const t of [0, 1]) if (!pub.sent?.[t]) send(C(t), "answer", { pin: bot() < 0.05 ? { lat: "x", lon: 2 } : pinNear(g, bot) }); }
    else if (sc === "dishQ") {
      if (pub.buzz == null) { const t = pub.out?.[0] ? 1 : 0; if (!pub.out?.[t]) send(C(t), "buzz", {}); if (simul && !pub.out?.[1 - t]) send(C(1 - t), "buzz", {}); }
      else if (!pub.sent?.[pub.buzz]) send(C(pub.buzz), "answer", { text: guess(right) });
      else if (host) next(0, bot() < 0.5 ? "dish/right" : "dish/wrong");
    }
    else if (sc === "auctionBid") { const a = pub.auction; if (a.bid === 0) send(C(a.turn), "next", { move: { type: "auction/raise", n: 2 + Math.floor(bot() * 4) }, step }); else send(C(a.turn), "next", { move: { type: "auction/pass" }, step }); }
    else if (sc === "auctionRun") { const a = pub.auction; if (a.count < a.bid) next(other(a.by), "auction/tick"); else if (host) next(0, "auction/resolve"); }
    /* battleLevel: both captains get the even ones right and the odd ones wrong, so the Battle ends tied (the tie-breaker) */
    else if (sc === "battleQ") { const lv = battleLevel && pub.battle.i % 2 === 0;
      if (host) next(0, "battle/mark", { got: battleLevel ? lv : bot() < 0.5 }); else send(C(pub.battle.cap), "answer", { text: battleLevel ? (lv ? right : "xyz") : guess(right) }); }
    else if (sc === "sudden" || sc === "battleTie") {
      if (sc === "sudden" && !pub.sudden?.ready) next(lead, "sudden/go");
      /* (with a host, sudden death is a buzzer since 2 Dec, the owner: a team buzzes (now and then Sam, a player), its
         captain types it, the host rules; simul, both buzz at the very same moment) */
      /* (sdMiss: the first sdMiss questions nobody gets, every answer wrong, so the missed question's screen comes up
         and the next question follows it: 2 Dec, the owner) */
      else if (sc === "sudden" && pub.sudden?.buzz) {
        const miss = sdMiss && (pub.sudden?.n || 0) <= sdMiss;
        if (pub.buzz == null) { const can = [0, 1].filter((t) => !pub.out?.[t]);
          if (can.length && bot() < 0.5) { const t = can[Math.floor(bot() * can.length)]; send(t === 0 && bot() < 0.3 ? "p1" : C(t), "buzz", {}); if (simul && can.length > 1) send(C(1 - t), "buzz", {}); } }
        else if (!pub.sent?.[pub.buzz]) { if (bot() < 0.9) send(C(pub.buzz), "answer", { text: miss ? "Atlantis" : guess(right), k: `${pub.qid}|${sc}` }); }
        else next(0, miss ? "ui/sdWrong" : bot() < 0.5 ? "ui/sdRight" : "ui/sdWrong");
      }
      /* (no buzzer since 7 Nov: both captains type; simul, both at the very same moment) */
      else if (host && pub.buzz != null) next(0, bot() < 0.5 ? "ui/sdRight" : "ui/sdWrong");
      else { const can = [0, 1].filter((t) => !pub.out?.[t] && !pub.sent?.[t]), miss = sc === "sudden" && sdMiss && (pub.sudden?.n || 0) <= sdMiss;
        for (const t of simul ? can : can.length ? [can[Math.floor(bot() * can.length)]] : []) send(C(t), "answer", { text: miss ? "Atlantis" : guess(right) }); }
    }
  }
  /* the last taps' late pushes land (and, on a slow server, the held updates); their receipts are read as they come,
     not once at the end (a tap sent as the final screen went up measured the whole wait: 5.0 s) */
  for (let k = 0, n = (fake.net.stallWrites ? 30000 : 5000) / 250; k < n; k++) { await tick(250); checkAcks(); }
  await act(async () => { tree.unmount(); await flush(); });
  resetClock();
  const dealt = (api.current?.game?.rounds || []).map((r) => r.theme);
  const kinds = [...(api.current?.game?.seeGame?.qs || []), ...(api.current?.game?.seeGame?.spare || [])].map((q) => q.kind);
  const G = api.current?.game, llUsed = !!G && (G.rounds || []).some((r) => (r.dbl || []).some(Boolean) || (r.llUsed || []).some((u) => u.length));
  /* The Comeback: whether it came up, how it went, the scores before and after */
  const cb = G?.comeback ? { made: G.comeback.made, skipped: !!G.comeback.skipped, before: G.comeback.before, after: G.comeback.after, team: G.comeback.teams[0], asked: G.comeback.log.length } : null;
  return { game: G, behindSeen, cb, dealt, kinds, llUsed, llShown, noLl: !!G?.noLl, taps, outcome, stuckOn, trace, recap, screens: Object.keys(seen), score: score || fake.db.rooms[0].state?.pub?.teams?.map((x) => x.score).join("-"), minutes: (clock() - t0) / 60000, writes: fake.db.writes, actions: fake.db.actions.length, stalls: fake.db.stalls, behind };
}
