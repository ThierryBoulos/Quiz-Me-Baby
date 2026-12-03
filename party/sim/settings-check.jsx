/* THE SETTINGS CHECK (1 Dec): does every setting a person can change really do what it says, in every setup?
   The TV's Settings (lib/settings.ts: the timers, the sound, New questions first, alternate who starts, Imad, flag
   phones that leave) and the host's Setup (the games, the rounds, the levels, the Comeback, the losers pick, the
   lifelines), each set to something other than its default and the game watched:
     2 teams    the real TV (lib/tvGame.ts) through whole simulated nights (sim/night.jsx), with a host and with none,
                with a TV and with no TV (the game phone): each clock as it goes out, at the moment it goes out
     3-8 teams  the real referee (lib/many/useTvMany.ts), 3 and 8 teams, with a TV and with no TV
     How to Play (components/Rules.tsx) rendered with the timers changed: every number that comes from Settings
   Run: node sim/settings-check.mjs (built and run by it). Lines start "ok", "FAIL" or "note". */
import "./env.js";
import "./settings-env.js";
import { advance, clock, flush, resetClock, seedRandom } from "./env.js";
import { act, useEffect, useState } from "react";
import TestRenderer from "react-test-renderer";
import { readFileSync } from "node:fs";
import * as fake from "./fakeSupabase.js";
import { night as night0 } from "./night.jsx";
import { useTvMany } from "../lib/many/useTvMany";
import { storeTakenSave } from "../lib/takeSave";
import { cleanSettings, getSettings, saveSettings, timersOf, TIMER_SETTINGS, DEFAULTS, USED_KEY } from "../lib/settings";
import { SPIN_MS } from "../lib/roulette";
import { DISH_LAST, T_AGREE } from "../lib/game";
import { SEE_TYPE } from "../lib/see";
import { QMB } from "../lib/engine";
import { playSound, Snd, soundHere } from "../lib/sound";
import { estimateTwo, estimateMany } from "../lib/estimate";
import { Rules, FixingACall } from "../components/Rules";
import { Secs, RoomTimers } from "../components/Secs";
import { FLAG } from "../lib/minis/flag";
import { CLOSEST } from "../lib/minis/closest";
import { PIN } from "../lib/minis/pin";
import { AIRPORT } from "../lib/minis/airport";
import { MAP } from "../lib/minis/map";
import { SAY } from "../lib/minis/say";
import { DISH } from "../lib/minis/dish";
import { MAJ } from "../lib/minis/majority";
import fullBank from "../data/bank.json";

const here = new URL("../", import.meta.url).pathname;   // (sim/: the bundle runs from sim/.out)
const SKEY = "qmb.party.settings";
const out = [];
/* (more: what to say, or [when it's ok, when it isn't]) */
const check = (name, ok, more = "") => { if (Array.isArray(more)) more = ok ? more[0] : more[1]; out.push(`${ok ? "ok  " : "FAIL"} ${name}${more !== "" && !ok ? "  -- " + more : more !== "" && String(more).length < 90 ? "  (" + more + ")" : ""}`); return ok; };
const note = (text) => out.push(`note ${text}`);
const BANK = fullBank.bank || fullBank;
/* a night (sim/night.jsx) wraps the fake server's rpc for its takeover copy; many nights in one process would wrap it
   over and over (each wrap copying the whole game), so each night starts from the plain one */
const RPC0 = fake.sb().rpc;
const night = (o) => { fake.sb().rpc = RPC0; return night0(o); };
const ALL_MINIS = ["closest", "auction", "saysame", "map", "flag", "dish", "pin", "airport", "majority", "roulette", "see", "fool", "battle", "stakes"];

/* every timer at a value of its own, none a default (so a clock wired to the wrong setting shows) */
const S = { tQuestion: 17, tSteal: 13, tFriend: 22, tContest: 9, tSudden: 11, tMini: 23, tFlag: 7, tMap: 19, tSay: 21, tAuction: 26, tPin: 31, tAirport: 27, tMajority: 8, tRoulette: 33,
  tSee: 12, tFoolWrite: 29, tFoolPick: 14, tStakesPick: 16, tStakesQ: 18, tDishStep: 2, tDishType: 6, tBattleHost: 5, tBattleTyped: 24 };
const allAt = (v) => Object.fromEntries(TIMER_SETTINGS.map((k) => [k, v]));
const stored = (o) => JSON.stringify({ v: 5, ...o });

/* ================= 1. the clean-up (what a phone may send), the saved settings ================= */
function cleanUp() {
  const c = cleanSettings({ tQuestion: 0, tSteal: -5, tFriend: 601, tMini: 7.4, tFlag: 7.6, tMap: "45", tPin: NaN, tAirport: Infinity, volume: 2, sound: "no", tick: false, bogus: 3, v: 9, noRepeat: false });
  check("clean-up: a timer under 1 s becomes 1, over 600 becomes 600", c.tQuestion === 1 && c.tSteal === 1 && c.tFriend === 600, JSON.stringify(c));
  check("clean-up: timers are whole seconds", c.tMini === 7 && c.tFlag === 8, JSON.stringify(c));
  check("clean-up: a timer that isn't a number (text, NaN, Infinity) is dropped", !("tMap" in c) && !("tPin" in c) && !("tAirport" in c), JSON.stringify(c));
  check("clean-up: the volume kept from 0 to 1", c.volume === 1 && cleanSettings({ volume: -1 }).volume === 0 && cleanSettings({ volume: 0.35 }).volume === 0.35);
  check("clean-up: a switch must be true or false", c.tick === false && !("sound" in c) && c.noRepeat === false);
  check("clean-up: unknown settings and the version are dropped", !("bogus" in c) && !("v" in c));
  check("clean-up: nothing from nothing", JSON.stringify(cleanSettings(null)) === "{}" && JSON.stringify(cleanSettings("x")) === "{}");
  check("timers only (no host's captain): no switch, no volume", JSON.stringify(Object.keys(timersOf({ tQuestion: 5, noRepeat: false, volume: 0, mc: true, tSee: 9 })).sort()) === JSON.stringify(["tQuestion", "tSee"]));
  check("every timer in Settings is a timer the captain may change", TIMER_SETTINGS.length === 23 && TIMER_SETTINGS.every((k) => typeof DEFAULTS[k] === "number"), TIMER_SETTINGS.join(","));
  localStorage.clear();
  localStorage.setItem(SKEY, "{not json");
  check("saved settings unreadable: the defaults", JSON.stringify(getSettings()) === JSON.stringify(DEFAULTS));
  localStorage.setItem(SKEY, JSON.stringify({ v: 4, noRepeat: false, flagAway: false, tQuestion: 33 }));
  { const g = getSettings(); check("an old save (before 30 Nov): New questions first and Flag phones back on, its timer kept", g.noRepeat && g.flagAway && g.tQuestion === 33, JSON.stringify(g)); }
  localStorage.setItem(SKEY, stored({ noRepeat: false, flagAway: false }));
  { const g = getSettings(); check("a new save: New questions first and Flag phones stay off", !g.noRepeat && !g.flagAway); }
  localStorage.clear();
  /* every setting has its control on the Settings page (components/HouseRules.tsx) */
  const hr = readFileSync(here + "../components/HouseRules.tsx", "utf8");
  const listed = [...hr.matchAll(/\["(t[A-Z]\w+)",/g)].map((m) => m[1]);
  check("Settings page: a control for every timer", TIMER_SETTINGS.every((k) => listed.includes(k)) && listed.length === TIMER_SETTINGS.length, TIMER_SETTINGS.filter((k) => !listed.includes(k)).join(","));
  const sw = ["noRepeat", "alternateFirst", "flagAway", "sound", "tick", "volume", "mc", "music"];
  /* (behind the name during a game, not on the Settings page: the sounds-and-music slider, 2 Dec) */
  const inGame = ["fx"];
  check("MC lines off: the voice says nothing (lib/mcVoice.ts mcPlay checks the switch first)", /export function mcPlay[^{]*\{\s*if \(!ok\(\) \|\| !getSettings\(\)\.mc/.test(readFileSync(here + "../lib/mcVoice.ts", "utf8")));
  /* (the sound switches are one list, each with its Test beside it: 2 Dec) */
  const hasCtl = (k) => new RegExp(`\\bs\\.${k}\\b`).test(hr) || hr.includes(`["${k}", "`);
  check("Settings page: a control for every switch and the volume", sw.every(hasCtl), sw.filter((k) => !hasCtl(k)).join(","));
  check("every setting is one of those", Object.keys(DEFAULTS).every((k) => TIMER_SETTINGS.includes(k) || sw.includes(k) || inGame.includes(k)), Object.keys(DEFAULTS).filter((k) => !TIMER_SETTINGS.includes(k) && !sw.includes(k) && !inGame.includes(k)).join(","));
  /* Setup's lines with the seconds (the TV's timers, as the room shares them) */
  const lines = [[FLAG.setupLine(101), "101"], [CLOSEST.setupLine(102), "102"], [PIN.setupLine(103), "103"], [AIRPORT.setupLine(104), "104"], [MAP.setupLine(105), "105"], [SAY.setupLine(106), "106"], [DISH.setupLine(107), "107"], [MAJ.setupLine(108), "108"]];
  check("Setup: each game's line shows the TV's seconds", lines.every(([l, n]) => l.includes(n)), lines.filter(([l, n]) => !l.includes(n)).map(([l]) => l).join(" | "));
  /* Setup's "how long it should take": every clock that a game runs on moves it */
  const base2 = { standard: true, rounds: 6, minis: ALL_MINIS, host: false }, baseM = { minis: ["quiz", "majority", "flag", "airport", "map", "closest", "pin", "say", "dish", "see", "fool", "roulette", "stakes"], rounds: 6, teams: 5 };
  const flat2 = TIMER_SETTINGS.filter((k) => estimateTwo({ ...base2, timers: { [k]: DEFAULTS[k] + 100 } }) === estimateTwo(base2) && estimateTwo({ ...base2, host: true, timers: { [k]: DEFAULTS[k] + 100 } }) === estimateTwo({ ...base2, host: true }));
  const flatM = TIMER_SETTINGS.filter((k) => estimateMany({ ...baseM, timers: { [k]: DEFAULTS[k] + 100 } }) === estimateMany(baseM));
  note(`Setup's time estimate, 2 teams: not moved by ${flat2.join(", ") || "none"}; 3-8 teams: not moved by ${flatM.join(", ") || "none"}`);
}

/* ================= 2. TWO TEAMS: whole nights, every clock watched as it goes out ================= */
/* the seconds each screen's clock should start with (a host's tie-breaker has none; sudden death has its clock with a
   host too since 2 Dec, the buzzer's) */
function want2(p, T, host) {
  switch (p.screen) {
    case "ask": return ["tQuestion", T.tQuestion];
    case "steal": return ["tSteal", T.tSteal];
    case "miniQ": return ["tMini", T.tMini];
    case "flagQ": return ["tFlag", T.tFlag];
    case "mapQ": return ["tMap", T.tMap];
    case "auctionRun": return ["tAuction", T.tAuction];
    case "pinQ": return ["tPin", T.tPin];
    case "airportQ": return ["tAirport", T.tAirport];
    case "majorityQ": return ["tMajority", T.tMajority];
    case "rouletteQ": return ["tRoulette", T.tRoulette, SPIN_MS / 1000];
    case "seeQ": return ["tSee", T.tSee];
    case "foolWrite": return ["tFoolWrite", T.tFoolWrite];
    case "foolPick": return ["tFoolPick", T.tFoolPick];
    case "stakesPick": return ["tStakesPick", T.tStakesPick];
    case "stakesQ": return ["tStakesQ", T.tStakesQ];
    case "sayQ": return ["tSay", T.tSay];
    case "dishQ": return p.dish?.n ? ["tDishStep", (p.dish.n - 1) * T.tDishStep + DISH_LAST] : null;
    case "battleQ": return host ? ["tBattleHost", T.tBattleHost] : ["tBattleTyped", T.tBattleTyped];
    case "sudden": return !p.sudden?.ready ? null : ["tSudden", T.tSudden];
    case "battleTie": return host ? ["tSudden (the tie-breaker, a host: no clock)", null] : ["tSudden", T.tSudden];
    case "comebackQ": return ["the Comeback's 15 s (fixed)", QMB.COMEBACK_SECS];
  }
  return null;
}
function clockWatch(T, host) {
  const seen = new Set(), res = {};
  const mark = (name, ok, why) => { const r = (res[name] ||= { n: 0, bad: [] }); r.n++; if (!ok && r.bad.length < 3) r.bad.push(why); };
  const near = (rem, want) => rem <= want + 0.05 && rem >= want - 1.5;
  const watch = (p, now) => {
    const w = want2(p, T, host);
    if (w && w[1] == null) mark(w[0], !p.deadline, `${p.screen} has a clock`);
    else if (w && p.deadline && !p.paused) {
      const key = `${p.screen}|${p.qid ?? ""}|${p.sudden?.n ?? ""}`;
      if (!seen.has(key)) { seen.add(key); const rem = (p.deadline - now) / 1000, x = w[2] || 0;
        mark(w[0], near(rem, w[1] + x) || (x > 0 && near(rem, w[1])), `${p.screen}: ${rem.toFixed(2)} s on its clock, want ${w[1] + x}`); }
    }
    /* Call a Friend: its clock, waiting for Start the call, then running */
    if (p.lifeline?.key === "friend") {
      const k = "ll|" + p.qid;
      if (p.lifeline.wait && !seen.has(k + "w")) { seen.add(k + "w"); mark("tFriend", p.lifeline.left === T.tFriend, `Call a Friend waiting with ${p.lifeline.left} s`); }
      if (p.lifeline.deadline && !seen.has(k + "d")) { seen.add(k + "d"); const rem = (p.lifeline.deadline - now) / 1000; mark("tFriend", near(rem, T.tFriend), `Call a Friend: ${rem.toFixed(2)} s`); }
    }
    /* a contest, with no host: the other captain's seconds; Majority Rules' "take them off" asks the other captain too */
    if (!host && p.contest?.until && !seen.has("c|" + p.contest.id + p.contest.until)) { seen.add("c|" + p.contest.id + p.contest.until); const rem = (p.contest.until - now) / 1000; mark("tContest", near(rem, T.tContest), `contest: ${rem.toFixed(2)} s`); }
    if (!host && p.majority?.ask?.until && !seen.has("m|" + p.majority.ask.until)) { seen.add("m|" + p.majority.ask.until); const rem = (p.majority.ask.until - now) / 1000; mark("tContest (Majority Rules' take off)", near(rem, T.tContest), `${rem.toFixed(2)} s`); }
    /* a buzz: the seconds to type it */
    const buzz = (name, by, want) => { if (by && !seen.has(name + by)) { seen.add(name + by); const rem = (by - now) / 1000; mark(name, near(rem, want), `${rem.toFixed(2)} s to type`); } };
    buzz("tDishType (the Cocktail or Dish's buzz)", p.dish?.typeBy, T.tDishType);
    buzz("tDishType (the Airport's buzz)", p.airport?.typeBy, T.tDishType);
    buzz("What Do You See?'s buzz: 10 s (fixed)", p.see?.typeBy, SEE_TYPE);
    buzz("tDishType (sudden death's buzz, with a host)", p.sudden?.typeBy, T.tDishType);
  };
  return { res, watch };
}
const tookOver = { seen: false, done: false };
const SETUPS2 = [["2 teams, host, TV", { host: true }], ["2 teams, no host, TV", { host: false }], ["2 teams, host, no TV", { host: true, phone: true }], ["2 teams, no host, no TV", { host: false, phone: true }]];
const ended = (r) => r.outcome === "final" || r.outcome === "sudden-cap";
async function twoTeamClocks() {
  const total = {};
  for (const [tag, o] of SETUPS2) {
    const W = clockWatch(S, o.host), nights = [];
    /* every game; sudden death (the scores set tied at the end); the Battle ending tied (its tie-breaker); a
       Majority Rules player who never turns up (no host: their captain asks, the other agrees) */
    /* (no "absent" with no TV: the simulator has no game phone's own presence list, so with no TV everyone counts as
       here, and the bot asking to take Joe off is told "Joe is here" for ever) */
    nights.push(await night({ seed: 701, minis: ALL_MINIS, rounds: 4, ...o, crowd: 3, ...(o.phone ? {} : { absent: "Joe" }), tieMore: 1, store: { [SKEY]: stored(S) }, watch: W.watch }));
    nights.push(await night({ seed: 702, minis: [], rounds: 4, ...o, events: [{ at: 0, type: "levelEnd" }], store: { [SKEY]: stored(S) }, watch: W.watch }));
    nights.push(await night({ seed: 703, minis: ["battle"], rounds: 2, battleLevel: true, tieMore: 1, ...o, store: { [SKEY]: stored(S) }, watch: W.watch }));
    nights.push(await night({ seed: 1, minis: ["flag", "closest", "auction", "battle"], ...o, store: { [SKEY]: stored(S) }, watch: W.watch }));
    /* another device takes over mid-night from the server's copy (its own storage empty): the night's settings come with it */
    const W2 = clockWatch(S, o.host);
    const tk = await night({ seed: 704, minis: ["map", "closest", "pin", "flag"], rounds: 2, ...o, takeoverOn: "ask", store: { [SKEY]: stored(S) }, watch: (p, now, a) => { if (tookOver.done) W2.watch(p, now, a); }, check: (p) => { if (!tookOver.done && p.screen === "ask") tookOver.seen = true; if (tookOver.seen && !tookOver.done && p.screen !== "ask") tookOver.done = true; return null; } });
    const after = ["tQuestion", "tMap", "tMini", "tPin", "tFlag"].filter((k) => !W2.res[k]?.n || W2.res[k].bad.length);
    check(`${tag}: taken over mid-night by another device: the night's timers come with it`, ended(tk) && tk.trace.some((l) => l.includes("another device takes over")) && !after.length, ["", `${tk.outcome}; wrong or not seen after it: ${after.join(", ")} ${after.map((k) => (W2.res[k]?.bad || []).join("; ")).join(" ")}`]);
    tookOver.seen = tookOver.done = false;
    check(`${tag}: the nights with every timer changed all end`, nights.every(ended), nights.map((r) => r.outcome + (r.stuckOn ? " " + r.stuckOn : "")).join(", "));
    for (const [name, r] of Object.entries(W.res)) { (total[name] ||= []).push([tag, r]); }
  }
  /* one line per setting: the setups it was seen in, PASS where every clock was right */
  const order = [...TIMER_SETTINGS.map((k) => k), ...Object.keys(total).filter((k) => !TIMER_SETTINGS.includes(k))];
  for (const name of [...new Set(order)]) {
    const rows = total[name];
    if (!rows) { if (["tQuestion", "tSteal", "tFriend", "tContest", "tSudden", "tMini", "tFlag", "tMap", "tSay", "tAuction", "tPin", "tAirport", "tMajority", "tRoulette", "tSee", "tFoolWrite", "tFoolPick", "tStakesPick", "tStakesQ", "tDishStep", "tBattleHost", "tBattleTyped"].includes(name)) note(`2 teams: ${name} never came up (no clock of it seen)`); continue; }
    const bad = rows.filter(([, r]) => r.bad.length);
    check(`2 teams, ${name}: every clock started at its setting`, !bad.length, bad.map(([t, r]) => `${t}: ${r.bad.join("; ")}`).join(" | ") || rows.map(([t, r]) => `${t.replace("2 teams, ", "")} ${r.n}`).join(", "));
  }
}
/* the lowest and the highest a timer can be: 1 second everywhere (slow captains: everything runs out) and 600 */
async function twoTeamEdges() {
  for (const [tag, o] of [["no host, TV", { host: false }], ["host, no TV", { host: true, phone: true }]]) {
    const W = clockWatch(allAt(1), o.host);
    const r = await night({ seed: 711, minis: ALL_MINIS, rounds: 3, ...o, slow: 0.9, crowd: 2, store: { [SKEY]: stored(allAt(1)) }, watch: W.watch });
    const bad = Object.entries(W.res).filter(([, x]) => x.bad.length);
    check(`2 teams, ${tag}: every timer at 1 s (the lowest): the night still ends, every clock 1 s`, ended(r) && !bad.length, `${r.outcome} ${r.stuckOn || ""} ${bad.map(([n, x]) => n + ": " + x.bad.join("; ")).join(" | ")}`);
  }
  {
    const W = clockWatch(allAt(600), true);
    const r = await night({ seed: 712, minis: ["flag", "closest", "map", "pin", "airport", "see", "fool", "stakes", "roulette", "dish", "saysame", "battle"], rounds: 2, host: true, store: { [SKEY]: stored(allAt(600)) }, watch: W.watch });
    const bad = Object.entries(W.res).filter(([, x]) => x.bad.length);
    check("2 teams, host, TV: every timer at 600 s (the highest): every clock 600 s, nothing stuck", (ended(r) || r.outcome === "timeout") && !bad.length && Object.keys(W.res).length > 8,
      `${r.outcome} ${r.stuckOn || ""} ${bad.map(([n, x]) => n + ": " + x.bad.join("; ")).join(" | ")} (${Object.keys(W.res).length} clocks seen, ${r.minutes.toFixed(0)} min)`);
  }
}

/* ================= 2b. TWO TEAMS: the switches and the Setup choices ================= */
const stopAt = (pred) => (p) => (pred(p) ? "STOP" : null);
const stopped = (r) => r.outcome === "broken" && r.stuckOn === "STOP";
async function twoTeamSwitches() {
  /* alternate who starts: off, Team A every round; on, Team B starts rounds 2, 4, 6 */
  for (const [tag, o] of SETUPS2) for (const alt of [false, true]) {
    const first = {};
    const r = await night({ seed: 721, minis: [], rounds: 6, ...o, store: { [SKEY]: stored({ alternateFirst: alt }) }, watch: (p) => { if (p.screen === "ask" && first[p.r] == null) first[p.r] = p.turn; } });
    const want = [0, 1, 2, 3, 4, 5].map((i) => (alt && i % 2 === 1 ? 1 : 0));
    check(`${tag}: alternate who starts ${alt ? "on" : "off"}: who answers first, round by round`, ended(r) && JSON.stringify(want) === JSON.stringify([0, 1, 2, 3, 4, 5].map((i) => first[i])), `${JSON.stringify(first)} want ${want}`);
  }
  /* The Comeback: this night has one (Lions far ahead at half time); switched off in Setup, never */
  for (const [tag, o] of SETUPS2) {
    const seed = o.host ? 4 : 1;   // (nights where a team is far behind at half time)
    const on = await night({ seed, minis: ["flag", "closest", "auction", "battle"], ...o }), off = await night({ seed, minis: ["flag", "closest", "auction", "battle"], ...o, comeback: "off" });
    const cbOn = on.screens.includes("comebackIntro"), cbOff = off.screens.includes("comebackIntro");
    if (!cbOn) note(`${tag}: the night meant to have a comeback had none, so the Comeback's switch is only checked off`);
    check(`${tag}: The Comeback on: this night has one`, ended(on) && cbOn);
    check(`${tag}: The Comeback off: the same night has none`, ended(off) && !cbOff && !off.cb, `on: ${cbOn}, off: ${cbOff}`);
  }
  /* the lifelines off: none to use, none shown (the bots try them all night) */
  for (const [tag, o] of SETUPS2) {
    const r = await night({ seed: 9, minis: ["flag", "closest"], rounds: 6, ...o, lifelines: false });
    check(`${tag}: lifelines off: none used, none shown`, ended(r) && r.noLl && !r.llUsed && !r.llShown && (r.game?.teams || []).every((t) => !t.ll.friend && !t.ll.dip && !t.ll.dbl), `${r.outcome} noLl ${r.noLl} used ${r.llUsed} shown ${r.llShown}`);
    const on = await night({ seed: 9, minis: [], rounds: 1, ...o, check: stopAt((p) => p.screen === "roundIntro") });
    check(`${tag}: lifelines on: all three there at the start`, (on.game?.teams || []).length === 2 && on.game.teams.every((t) => t.ll.friend && t.ll.dip && t.ll.dbl) && !on.noLl);
  }
  /* the losers pick: Team A first, then the team behind (tied: the one that has picked less, then not the last one to pick) */
  for (const [tag, o] of SETUPS2) {
    const picks = [0, 0], log = []; let prev = -1, lastN = 0, bad = "";
    const r = await night({ seed: 731, minis: [], ...o, losers: { games: 4, rounds: 2 }, watch: (p) => {
      if (p.screen === "losersPick" && p.losers && p.losers.n !== lastN) { lastN = p.losers.n;
        const sc = p.teams.map((t) => t.score), want = p.losers.n === 1 ? 0 : [0, 1].sort((a, b) => sc[a] - sc[b] || picks[a] - picks[b] || (a === prev) - (b === prev) || a - b)[0];
        log.push(`${sc.join("-")}:${p.losers.team}`); if (p.losers.team !== want && !bad) bad = `pick ${p.losers.n} at ${sc.join("-")}: team ${p.losers.team} picks, want ${want}`; }
      if (p.screen === "losersPicked" && p.losers?.picked && p.losers.n !== -lastN) { picks[p.losers.picked.team]++; prev = p.losers.picked.team; lastN = -p.losers.n; } } });
    check(`${tag}: the losers pick: Team A first, then the team behind`, ended(r) && !bad && log.length === 6, bad || log.join(" "));
  }
  /* New questions first: everything played but 30 flags: the night's flags are those 30; off, any flag */
  const lv = ["veasy", "easy", "medium", "hard"], flags = BANK.filter((q) => q.type === "flag" && lv.includes(q.level)).map((q) => q.id).sort();
  const fresh = new Set(flags.filter((_, i) => i % 7 === 0).slice(0, 30)), few = new Set(flags.slice(0, 3));
  for (const [tag, o] of SETUPS2) {
    const go = async (noRepeat, keep) => (await night({ seed: 741, minis: ["flag"], ...o, cfgMore: { standard: false }, store: { [SKEY]: stored({ noRepeat }), [USED_KEY]: JSON.stringify(flags.filter((id) => !keep.has(id))) }, check: stopAt((p) => !!p.screen) })).game?.flagGame?.qs.map((q) => q.id) || [];
    const a = await go(true, fresh), b = await go(false, fresh), c = await go(true, few);
    check(`${tag}: New questions first on: only flags not played yet`, a.length === 10 && a.every((id) => fresh.has(id)), `${a.filter((id) => fresh.has(id)).length} of ${a.length} new`);
    check(`${tag}: New questions first off: played flags come back`, b.length === 10 && b.some((id) => !fresh.has(id)), `${b.filter((id) => fresh.has(id)).length} of ${b.length} new`);
    check(`${tag}: New questions first, only 3 new left: those 3 first, then played ones`, c.length === 10 && [...few].every((id) => c.includes(id)));
  }
  /* the next night on the same TV: what the last one played stays out (and its new timer is used) */
  for (const [tag, o] of SETUPS2) {
    const W1 = clockWatch({ ...S, tQuestion: 17 }, o.host), r1 = await night({ seed: 751, minis: ["flag", "map"], rounds: 3, ...o, store: { [SKEY]: stored({ tQuestion: 17 }) }, watch: W1.watch });
    const played = localStorage.getItem(USED_KEY) || "[]", ids1 = new Set(JSON.parse(played));
    const W2 = clockWatch({ ...S, tQuestion: 41 }, o.host), r2 = await night({ seed: 752, minis: ["flag", "map"], rounds: 3, ...o, store: { [SKEY]: stored({ tQuestion: 41 }), [USED_KEY]: played }, watch: W2.watch });
    const g2 = r2.game, ids2 = [...(g2?.rounds || []).flatMap((x) => x.q.map((q) => q.id)), ...(g2?.flagGame?.qs || []).map((q) => q.id), ...(g2?.mapGame?.qs || []).map((q) => q.id)];
    const again = ids2.filter((id) => ids1.has(id));
    check(`${tag}: the next night on the same TV: no question from the night before`, ended(r1) && ended(r2) && ids1.size >= 16 && !again.length, `${again.length} again of ${ids2.length}; night 1 played ${ids1.size} (${r1.outcome}), night 2 ${r2.outcome}`);
    check(`${tag}: ...and the main question's clock changed between the nights (17 s, then 41 s)`, !W1.res.tQuestion?.bad.length && !W2.res.tQuestion?.bad.length && W1.res.tQuestion?.n > 0 && W2.res.tQuestion?.n > 0,
      [...(W1.res.tQuestion?.bad || []), ...(W2.res.tQuestion?.bad || [])].join("; "));
  }
  /* Imad: on, his lines on the TV; off, none */
  for (const [tag, o] of SETUPS2.filter(([, x]) => !x.phone)) for (const mcOn of [true, false]) {
    let lines = 0; const r = await night({ seed: 761, minis: ["flag"], rounds: 2, ...o, store: { [SKEY]: stored({ mc: mcOn }) }, watch: (p) => { if (p.mc) lines++; } });
    /* (the MC is a voice: the game still picks its lines with the switch off, and lib/mcVoice.ts's mcPlay stays quiet;
       there's no sound in the simulator, so "off" is checked in mcPlay itself, below) */
    check(`${tag}: MC lines ${mcOn ? "on: the game picks the MC's lines" : "off: the night still runs"}`, ended(r) && (!mcOn || lines > 0), `${lines} screens with a line`);
  }
  /* flag phones that leave: a player leaves the game screen during the first question (and one pastes an answer) */
  for (const [tag, o] of SETUPS2) for (const on of [true, false]) {
    let sentAt = 0, flagged = -1;
    const r = await night({ seed: 771, minis: [], rounds: 1, ...o, store: { [SKEY]: stored({ flagAway: on }) }, check: (p, now) => {
      if (p.screen === "ask" && p.deadline && !sentAt) { sentAt = now; fake.insert("actions", { room: "SIMS", user_id: "p1", kind: "count", payload: { away: { qid: p.qid } } }); fake.insert("actions", { room: "SIMS", user_id: "capB", kind: "count", payload: { paste: { qid: p.qid } } }); }
      if (sentAt && now - sentAt > 3500) { flagged = (p.flags || []).length; return "STOP"; }
      return null; } });
    check(`${tag}: Flag phones that leave ${on ? "on: the player away and the paste flagged" : "off: nobody flagged"}`, stopped(r) && flagged === (on ? 2 : 0), `${flagged} flags (${r.outcome} ${r.stuckOn})`);
  }
}
/* the host's Setup: rounds, themes, levels, kinds of picture, as dealt */
async function twoTeamSetup() {
  const themes = ["Movies", "Music", "History"];
  const cfg = { standard: true, rounds: 3, difficulty: "easy", themes, mapLevels: ["hard"], flagLevels: ["expert"], dishLevels: ["d-hard"], pinLevels: ["easy"], airportLevels: ["hard"], majorityLevels: ["hard"], seeLevels: ["easy"], seeKinds: ["logo"] };
  for (const [tag, o] of SETUPS2) {
    const r = await night({ seed: 781, minis: ALL_MINIS, ...o, cfgMore: cfg, check: stopAt((p) => !!p.screen) }), g = r.game;
    if (!g) { check(`${tag}: Setup: the night was dealt`, false); continue; }
    const lvOf = (m) => [...new Set(([...(m?.qs || [])]).map((q) => q.level))].sort().join("+");
    check(`${tag}: Setup: 3 rounds, the 3 themes picked (in a shuffled order)`, g.rounds.length === 3 && g.rounds.map((x) => x.theme).sort().join() === [...themes].sort().join(), g.rounds.map((x) => x.theme).join());
    check(`${tag}: Setup: Standard Trivia at Easy only`, g.rounds.every((x) => x.q.every((q) => q.difficulty === "easy")), g.rounds.flatMap((x) => x.q.map((q) => q.difficulty)).join());
    const want = { mapGame: "hard", flagGame: "expert", dishGame: "d-hard", pinGame: "easy", airportGame: "hard", majorityGame: "hard", seeGame: "easy" };
    const wrong = Object.entries(want).filter(([k, v]) => lvOf(g[k]) !== v).map(([k]) => `${k} ${lvOf(g[k])}`);
    check(`${tag}: Setup: each picture game's level, as picked`, !wrong.length, wrong.join(", "));
    check(`${tag}: Setup: What Do You See?: logos only`, (g.seeGame?.qs || []).length > 0 && g.seeGame.qs.every((q) => q.kind === "logo"));
    check(`${tag}: Setup: the games picked, and no others`, ALL_MINIS.every((k) => (g.plan || []).some((p) => p.key === k) || ["battle", "stakes"].includes(k)), (g.plan || []).map((p) => p.key).join());
    for (const n of [1, 14]) {
      const T14 = [...new Set(BANK.filter((q) => q.type === "standard" && q.theme && !["Know the Host", "Sexy Time", "Lebanon"].includes(q.theme)).map((q) => q.theme))].sort().slice(0, n);
      const r2 = await night({ seed: 782, minis: [], ...o, cfgMore: { rounds: n, themes: T14 }, check: stopAt((p) => !!p.screen) });
      check(`${tag}: Setup: ${n} round${n > 1 ? "s" : ""} (the ${n === 1 ? "fewest" : "most"})`, r2.game?.rounds.length === n, `${r2.game?.rounds.length}`);
    }
    /* Repeat a theme (Movies twice: two rounds of it, never the same question), a level for one theme, and the host's
       hand-picked questions (Choose questions: a theme's two, three flags); with no host, nobody can hand-pick */
    const mv = BANK.filter((q) => q.type === "standard" && q.theme === "Movies"), two = mv.filter((q) => q.difficulty === "medium").slice(3, 5).map((q) => q.id);
    const fl = BANK.filter((q) => q.type === "flag" && q.level === "hard").slice(5, 8).map((q) => q.id);
    const r3 = await night({ seed: 783, minis: ["flag"], ...o, cfgMore: { rounds: 4, difficulty: "easy", themes: ["Movies", "Movies", "Music", "Science"], themeDiff: { Science: "hard" }, picks: { Movies: two }, pickFlag: fl }, check: stopAt((p) => !!p.screen) });
    const g3 = r3.game, mvR = (g3?.rounds || []).filter((x) => x.theme === "Movies"), ids = mvR.flatMap((x) => x.q.map((q) => q.id));
    check(`${tag}: Setup: Repeat a theme: Movies twice, no question twice`, mvR.length === 2 && new Set(ids).size === 4, `${mvR.length} Movies rounds, ${new Set(ids).size} questions`);
    const sci = (g3?.rounds || []).filter((x) => x.theme === "Science").flatMap((x) => x.q.map((q) => q.difficulty));
    /* (a level per theme is in the host's question picker: with no host, none can be sent, and one sent isn't taken) */
    check(`${tag}: Setup: a level for one theme ${o.host ? "(Science at Hard, the rest Easy)" : "(no host: not taken, Science at Easy too)"}`, sci.length === 2 && sci.every((d) => d === (o.host ? "hard" : "easy")) && (g3?.rounds || []).filter((x) => x.theme !== "Science").every((x) => x.q.every((q) => q.difficulty === "easy" || two.includes(q.id))), sci.join());
    const handOk = two.every((id) => ids.includes(id)) && fl.every((id) => (g3?.flagGame?.qs || []).some((q) => q.id === id));
    check(`${tag}: Setup: Choose questions ${o.host ? "(the host's picks are played)" : "(no host: none can be sent, none taken)"}`, o.host ? handOk : !two.some((id) => ids.includes(id)) || !fl.every((id) => (g3?.flagGame?.qs || []).some((q) => q.id === id)), `Movies ${two.filter((id) => ids.includes(id)).length} of 2, flags ${fl.filter((id) => (g3?.flagGame?.qs || []).some((q) => q.id === id)).length} of 3`);
  }
}
/* changed in the lobby: the host's Settings (the TV's every setting), with no host Captain A's Timers (timers only) */
async function twoTeamLobby() {
  let saved = null, after = null, ll = [];
  const W = clockWatch({ ...S, tQuestion: 23, tFlag: 9 }, true);
  const r = await night({ seed: 791, minis: ["flag"], rounds: 2, host: true, watch: W.watch,
    lobby: async ({ send, tick }) => {
      send("host", "setup", { settings: { tQuestion: 23, tFlag: 9, alternateFirst: true, tSteal: 0.4, volume: 7, bogus: 1 } });
      send("capA", "setup", { timers: { tQuestion: 44 } });       // (a host is here: a captain's timers aren't taken)
      /* the lifelines switch, for How to Play on every phone in the lobby: the host's taken, a captain's not */
      send("host", "setup", { lifelines: false }); await tick(800); ll.push(fake.db.rooms[0].state?.lifelines);
      send("capB", "setup", { lifelines: true }); await tick(800); ll.push(fake.db.rooms[0].state?.lifelines);
      send("host", "setup", { lifelines: true }); await tick(800); ll.push(fake.db.rooms[0].state?.lifelines);
      saved = getSettings();
    },
    check: (p) => { if (p.screen === "ask" && !after) { after = true; fake.insert("actions", { room: "SIMS", user_id: "host", kind: "setup", payload: { settings: { tQuestion: 55 } } }); } return null; } });
  check("2 teams, host: the host's Settings in the lobby saved on the TV, cleaned", saved?.tQuestion === 23 && saved.tFlag === 9 && saved.alternateFirst === true && saved.tSteal === 1 && saved.volume === 1 && !("bogus" in saved), JSON.stringify(saved && { q: saved.tQuestion, f: saved.tFlag, a: saved.alternateFirst, s: saved.tSteal, v: saved.volume }));
  check("2 teams, host: ...and the night plays them (23 s questions, 9 s flags)", ended(r) && W.res.tQuestion?.n > 0 && !W.res.tQuestion.bad.length && W.res.tFlag?.n > 0 && !W.res.tFlag.bad.length, [...(W.res.tQuestion?.bad || []), ...(W.res.tFlag?.bad || [])].join("; "));
  check("2 teams, host: a captain's timers are not taken when there's a host", saved?.tQuestion !== 44);
  check("2 teams, host: the lifelines switch reaches the room (for How to Play in the lobby); a captain's doesn't", JSON.stringify(ll) === "[false,false,true]", JSON.stringify(ll));
  check("2 teams, host: settings sent during the game are not taken", getSettings().tQuestion === 23, `${getSettings().tQuestion}`);
  for (const phone of [false, true]) {
    let s2 = null; const l2 = [], tm = [], cb2 = [];
    const W2 = clockWatch({ ...S, tQuestion: 21 }, false);
    const r2 = await night({ seed: 792, minis: [], rounds: 2, phone, watch: W2.watch, lobby: async ({ send, tick }) => {
      send("capA", "setup", { timers: { tQuestion: 21, noRepeat: false, mc: false, volume: 0 } });
      send("capB", "setup", { timers: { tFlag: 99 } });             // (not the captain who starts the game)
      send("capA", "setup", { settings: { tFlag: 98, noRepeat: false } });   // (a captain can't change the rest)
      await tick(800); s2 = getSettings();
      /* the TV's timers, in the room for every phone (Captain A's Timers, each game's line in Setup): after Captain A's
         change, and after one made on the TV's Settings page in another tab (then put back) */
      tm.push(fake.db.rooms[0].state?.timers?.tQuestion);
      const otherTab = (p) => { localStorage.setItem(SKEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(SKEY)), ...p })); dispatchEvent(Object.assign(new Event("storage"), { key: SKEY })); };
      otherTab({ tQuestion: 26 }); await tick(800); tm.push(fake.db.rooms[0].state?.timers?.tQuestion);
      otherTab({ tQuestion: 21 }); await tick(800); tm.push(fake.db.rooms[0].state?.timers?.tQuestion);
      send("capA", "setup", { lifelines: false }); await tick(800); l2.push(fake.db.rooms[0].state?.lifelines);
      send("capB", "setup", { lifelines: true }); await tick(800); l2.push(fake.db.rooms[0].state?.lifelines);
      send("capA", "setup", { comeback: false }); await tick(800); cb2.push(fake.db.rooms[0].state?.comeback, fake.db.rooms[0].state?.flagAway); } });
    const tag = `2 teams, no host, ${phone ? "no TV" : "TV"}`;
    check(`${tag}: The Comeback's switch and flagging reach the room (How to Play)`, cb2[0] === false && typeof cb2[1] === "boolean", JSON.stringify(cb2));
    check(`${tag}: Captain A's lifelines switch reaches the room; Captain B's doesn't`, JSON.stringify(l2) === "[false,false]", JSON.stringify(l2));
    check(`${tag}: the TV's timers in the room follow Captain A's change`, tm[0] === 21, JSON.stringify(tm));
    check(`${tag}: ...and a change made on the TV's Settings page in another tab`, tm[1] === 26 && tm[2] === 21, [JSON.stringify(tm), `the room's timers: ${JSON.stringify(tm)} (want [21,26,21]): the phones keep showing the old seconds`]);
    check(`${tag}: Captain A's Timers saved, timers only`, s2?.tQuestion === 21 && s2.noRepeat === true && s2.mc === true && s2.volume === DEFAULTS.volume && s2.tFlag === DEFAULTS.tFlag, JSON.stringify(s2 && { q: s2.tQuestion, r: s2.noRepeat, i: s2.mc, v: s2.volume, f: s2.tFlag }));
    check(`${tag}: ...and the night plays it (21 s questions)`, ended(r2) && W2.res.tQuestion?.n > 0 && !W2.res.tQuestion.bad.length, (W2.res.tQuestion?.bad || []).join("; "));
  }
}

/* ================= 3. THREE TO EIGHT TEAMS: the real referee ================= */
const CODE = "MANY", KEY = "qmb.tv." + CODE + ".many";
const readRoom = () => ({ room: structuredClone(fake.db.rooms.find((r) => r.code === CODE) || null), members: structuredClone(fake.db.members.filter((m) => m.room === CODE)) });
let phoneMode = false, tree = null, LOG = [];
function Tv() {
  const [snap, setSnap] = useState(() => readRoom());
  useEffect(() => fake.onChange((t) => { if (t === "rooms" || t === "members") setSnap(readRoom()); }), []);
  useTvMany(CODE, true, snap.room, snap.members, phoneMode);
  return null;
}
const send = (who, kind, payload) => fake.insert("actions", { room: CODE, user_id: who, kind, payload });
const tick = (ms) => act(async () => { await advance(ms); });
const pub = () => fake.db.rooms[0].state?.pub;
const saved = () => JSON.parse(localStorage.getItem(KEY) || "null")?.s;
const mini = () => { const s = saved(); return s?.minis[s.mi]; };
const mount = () => act(async () => { tree = TestRenderer.create(<Tv />); await flush(); });
const unmount = () => act(async () => { tree?.unmount(); tree = null; await flush(); });
const judge = async (type, extra = {}) => { send("host", "judge", { move: { type, ...extra }, step: pub().step }); await tick(600); };
async function setupM(k, phone, minis, { seed = 3, settings = null, store = null, cfg = {}, lobby = null } = {}) {
  await unmount();
  fake.reset(); resetClock(); localStorage.clear(); seedRandom(seed); phoneMode = phone; LOG = [];
  if (settings) localStorage.setItem(SKEY, stored(settings));
  if (store) for (const [kk, v] of Object.entries(store)) localStorage.setItem(kk, v);
  fake.db.rooms.push({ code: CODE, status: "lobby", mode: null, state: { teamCount: k } });
  fake.db.secrets.push({ room: CODE, data: null });
  fake.db.members.push({ room: CODE, user_id: "host", name: "Nour", team: null, role: "host", face: null });
  for (let t = 0; t < k; t++) fake.db.members.push({ room: CODE, user_id: "c" + t, name: "Cap" + t, team: t, role: "captain", face: null }, { room: CODE, user_id: "p" + t, name: "Pl" + t, team: t, role: "player", face: null });
  fake.setPresence(fake.db.members.map((m) => m.user_id));
  fake.onChange((t) => { if (t !== "rooms") return; const p = fake.db.rooms[0]?.state?.pub; if (p) LOG.push({ at: clock(), screen: p.screen, deadline: p.deadline, key: p.game?.key, bz: p.bz?.typeBy ?? null, see: p.see?.typeBy ?? null, n: p.dish?.n, ings: p.dish?.ings?.length, mc: !!p.mc, flags: (p.flags || []).length, introSecs: p.introSecs, introType: p.introType, foolSecs: p.foolSecs }); });
  await mount(); await tick(1500);
  if (lobby) await lobby();
  send("host", "setup", { start: true, cfg: { minis, rounds: 0, themes: [], ...cfg } });
  await tick(3000);
  await judge("m/go");
}
/* the clock a screen came up with, as it went out (seconds), from LOG entry `from` on */
const clockOf = (from, screen) => { const e = LOG.slice(from).find((x) => x.screen === screen && x.deadline); return e ? (e.deadline - e.at) / 1000 : null; };
const nearM = (rem, want) => rem != null && rem <= want + 0.05 && rem >= want - 1;
/* the host plays on (Reveal, Next) until `until` says stop */
async function playOn(until, max = 400) { for (let i = 0; i < max && !until(); i++) { const p = pub(); if (!p) return; if (p.screen === "intro") await judge("m/start"); else if (p.screen === "q" || p.screen === "pick") await judge("m/reveal"); else await judge("m/next"); if (p.screen === "final") return; } }
const SETUPSM = [[3, false], [3, true], [8, false], [8, true]];
const tagM = (k, phone) => `${k} teams, ${phone ? "no TV" : "TV"}`;
async function manyClocks() {
  const res = {};
  const mark = (name, tag, ok, why) => { const r = (res[name] ||= []); r.push([tag, ok, why]); };
  for (const [k, phone] of SETUPSM) {
    const tag = tagM(k, phone);
    const simple = [["quiz", "tQuestion", S.tQuestion, { rounds: 2 }], ["majority", "tMajority", S.tMajority], ["flag", "tFlag", S.tFlag], ["airport", "tAirport", S.tAirport], ["map", "tMap", S.tMap], ["closest", "tMini", S.tMini], ["pin", "tPin", S.tPin], ["say", "tSay", S.tSay], ["see", "tSee", S.tSee]];
    for (const [key, name, want, cfg] of simple) {
      await setupM(k, phone, [key], { settings: S, cfg: cfg || {} });
      const intro = LOG.filter((x) => x.screen === "intro").pop();
      const from = LOG.length; await judge("m/start");
      const rem = clockOf(from, "q");
      mark(name, tag, nearM(rem, want), `${key}: ${rem} s, want ${want}`);
      if (["flag", "closest", "pin", "airport", "map", "say", "majority"].includes(key)) mark(name + " (its intro's rules)", tag, intro?.introSecs === want, `${key}'s intro says ${intro?.introSecs}`);
      /* the next question too, after the reveal */
      await judge("m/reveal"); const f2 = LOG.length; await judge("m/next");
      if (pub().screen === "q") { const r2 = clockOf(f2, "q"); mark(name, tag, nearM(r2, want), `${key}, question 2: ${r2} s`); }
    }
    /* the Cocktail or Dish: its clock, a new ingredient every tDishStep seconds, and the buzz's seconds to type (up to 4 teams) */
    await setupM(k, phone, ["dish"], { settings: S });
    { const intro = LOG.filter((x) => x.screen === "intro").pop(); mark("tDishStep (its intro's rules)", tag, intro?.introSecs === S.tDishStep, `${intro?.introSecs}`); mark("tDishType (its intro's rules)", tag, intro?.introType === S.tDishType, `${intro?.introType}`); }
    { const from = LOG.length; await judge("m/start"); const n = mini().qs[0].ings.length, want = (n - 1) * S.tDishStep + DISH_LAST, rem = clockOf(from, "q");
      mark("tDishStep", tag, nearM(rem, want), `dish: ${rem} s, want ${want}`);
      const at0 = pub().dish?.ings?.length; await tick(S.tDishStep * 1000 + 200); const at1 = pub().dish?.ings?.length;
      mark("tDishStep", tag, at0 === 1 && at1 === 2, `ingredients ${at0} then ${at1} after ${S.tDishStep} s`);
      if (k <= 4) { const f = LOG.length; send("p0", "buzz", {}); await tick(300); const e = LOG.slice(f).find((x) => x.bz); mark("tDishType", tag, e && nearM((e.bz - e.at) / 1000, S.tDishType), `dish buzz: ${e ? (e.bz - e.at) / 1000 : "no buzz"}`);
        await tick(S.tDishType * 1000 + 1300); mark("tDishType", tag, !!pub().out?.[0], "the team that buzzed and said nothing isn't out"); } }
    /* the Airport's and What Do You See?'s buzz (up to 4 teams) */
    if (k <= 4) for (const [key, name, want] of [["airport", "tDishType", S.tDishType], ["see", "What Do You See?'s buzz: 10 s (fixed)", SEE_TYPE]]) {
      await setupM(k, phone, [key], { settings: S }); await judge("m/start");
      const f = LOG.length; send("p1", "buzz", {}); await tick(300);
      const e = LOG.slice(f).find((x) => (key === "see" ? x.see : x.bz)), rem = e ? ((key === "see" ? e.see : e.bz) - e.at) / 1000 : null;
      mark(name, tag, nearM(rem, want), `${key} buzz: ${rem}`);
    }
    if (k <= 4) { await setupM(k, phone, ["airport"], { settings: S }); const intro = LOG.filter((x) => x.screen === "intro").pop(); mark("tDishType (its intro's rules)", tag, intro?.introType === S.tDishType, `${intro?.introType}`); }
    /* Russian Roulette: the spin, then its seconds */
    await setupM(k, phone, ["roulette"], { settings: S });
    { const intro = LOG.filter((x) => x.screen === "intro").pop(); mark("tRoulette (its intro's rules)", tag, intro?.introSecs === S.tRoulette, `${intro?.introSecs}`); }
    { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "q"); mark("tRoulette", tag, nearM(rem, S.tRoulette + SPIN_MS / 1000), `${rem} s, want ${S.tRoulette} + the spin`); }
    /* Fool Me Twice: the lies, then the picks */
    await setupM(k, phone, ["fool"], { settings: S });
    { const intro = LOG.filter((x) => x.screen === "intro").pop(); mark("tFoolWrite (its intro's rules)", tag, intro?.foolSecs?.[0] === S.tFoolWrite && intro?.foolSecs?.[1] === S.tFoolPick, JSON.stringify(intro?.foolSecs)); }
    { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "q"); mark("tFoolWrite", tag, nearM(rem, S.tFoolWrite), `${rem}`);
      const f2 = LOG.length; await judge("m/reveal"); const r2 = clockOf(f2, "pick"); mark("tFoolPick", tag, nearM(r2, S.tFoolPick), `${r2}`); }
    /* Secret Stakes: the bets, then the question */
    await setupM(k, phone, ["stakes"], { settings: S });
    { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "pick"); mark("tStakesPick", tag, nearM(rem, S.tStakesPick), `${rem}`);
      const f2 = LOG.length; for (let t = 0; t < k; t++) send("c" + t, "next", { move: { type: "m/bet", k: 0, level: "easy" } }); await tick(800);
      const r2 = clockOf(f2, "q"); mark("tStakesQ", tag, nearM(r2, S.tStakesQ), `${r2}`); }
    /* sudden death: the night ends tied at the top (the scores set so), its clock is sudden death's own (tSudden, every
       setup since 2 Dec) */
    await setupM(k, phone, ["map"], { settings: S });
    await playOn(() => pub().screen === "summary");
    await judge("m/setScores", { scores: Array(k).fill(5) }); await judge("m/next");
    { const p = pub(); if (p.screen === "intro" && p.game?.key === "sudden") { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "q"); mark("tSudden (sudden death)", tag, nearM(rem, S.tSudden), `${rem}`); }
      else mark("tSudden (sudden death)", tag, false, `no sudden death after a tie: ${p.screen} ${p.game?.key}`); }
  }
  for (const [name, rows] of Object.entries(res)) {
    const bad = rows.filter((x) => !x[1]);
    check(`3-8 teams, ${name}`, !bad.length, bad.map(([t, , w]) => `${t}: ${w}`).slice(0, 4).join(" | ") || [...new Set(rows.map(([t]) => t))].join(", "));
  }
}
/* the lowest and the highest */
async function manyEdges() {
  for (const v of [1, 600]) for (const [k, phone] of [[3, false], [8, true]]) {
    const T = allAt(v), bad = [];
    for (const key of ["quiz", "flag", "majority", "closest", "pin", "say", "see", "airport", "map", "dish", "roulette", "fool", "stakes"]) {
      await setupM(k, phone, [key], { settings: T, cfg: key === "quiz" ? { rounds: 1 } : {} });
      const from = LOG.length; await judge("m/start");
      const want = key === "dish" ? (mini().qs[0].ings.length - 1) * v + DISH_LAST : key === "roulette" ? v + SPIN_MS / 1000 : v;
      const rem = clockOf(from, key === "stakes" ? "pick" : "q");
      if (!nearM(rem, want)) bad.push(`${key}: ${rem} s, want ${want}`);
      /* the game runs out by itself (1 s), or the host plays it to the end (600 s) */
      if (v === 1) { for (let i = 0; i < 80 && pub().screen !== "summary" && pub().screen !== "final"; i++) { await tick(1500); if (pub().screen === "reveal") await judge("m/next"); } if (pub().screen !== "summary" && pub().screen !== "final") bad.push(`${key}: stuck on ${pub().screen} with 1 s timers`); }
    }
    check(`${tagM(k, phone)}: every timer at ${v} s (the ${v === 1 ? "lowest" : "highest"}): each game's clock${v === 1 ? ", and each game runs out by itself" : ""}`, !bad.length, bad.join(" | "));
  }
}
async function manySwitches() {
  for (const [k, phone] of SETUPSM) {
    const tag = tagM(k, phone);
    /* the Comeback: one team far behind at half time; off in Setup, never */
    for (const on of [true, false]) {
      await setupM(k, phone, ["map", "roulette", "airport", "closest"], { cfg: { comeback: on } });
      check(`${tag}: The Comeback ${on ? "on: its questions dealt" : "off: none dealt"}`, on ? (saved().cbQs || []).length === 3 : !saved().cbQs);
      await playOn(() => pub().screen === "summary" && saved().mi === 1);
      await judge("m/setScores", { scores: [40, ...Array(k - 1).fill(0)] });
      await playOn(() => pub().screen === "intro" && saved().mi >= 2);
      const key = pub().game?.key;
      check(`${tag}: The Comeback ${on ? "on: it comes at half time" : "off: it never comes, even far behind"}`, on ? key === "comeback" : key !== "comeback", `${pub().screen} ${key}`);
    }
    /* the losers pick: Team A first, then the team last on the scores */
    await setupM(k, phone, [], { cfg: { losers: { games: 3, rounds: 0 } } });
    { const p = pub(); check(`${tag}: the losers pick: Team A picks first`, p.screen === "losersPick" && saved().losers.team === 0, `${p.screen} ${saved()?.losers?.team}`);
      send("c1", "next", { move: { type: "losers/pick", key: "map", level: "easy" } }); await tick(600);
      check(`${tag}: the losers pick: another team's captain can't pick for them`, pub().screen === "losersPick");
      send("c0", "next", { move: { type: "losers/pick", key: "map", level: "easy" } }); await tick(600);
      await tick(5000); await playOn(() => pub().screen === "summary");
      const sc = Array.from({ length: k }, (_, t) => (t === k - 1 ? 1 : 9 - (t % 3)));
      await judge("m/setScores", { scores: sc }); await judge("m/next");
      check(`${tag}: the losers pick: then the team in last place`, pub().screen === "losersPick" && saved().losers.team === k - 1, `${pub().screen} ${saved()?.losers?.team}`); }
    /* New questions first: all played but 30 flags */
    const lv = ["veasy", "easy", "medium", "hard"], flags = BANK.filter((q) => q.type === "flag" && lv.includes(q.level)).map((q) => q.id).sort(), fresh = new Set(flags.filter((_, i) => i % 7 === 0).slice(0, 30));
    for (const noRepeat of [true, false]) {
      await setupM(k, phone, ["flag"], { settings: { noRepeat }, store: { [USED_KEY]: JSON.stringify(flags.filter((id) => !fresh.has(id))) } });
      const ids = mini().qs.map((q) => q.id), n = ids.filter((id) => fresh.has(id)).length;
      check(`${tag}: New questions first ${noRepeat ? "on: only flags not played yet" : "off: played flags come back"}`, noRepeat ? n === ids.length && ids.length === 10 : n < ids.length, `${n} of ${ids.length} new`);
    }
    /* Imad */
    for (const mcOn of [true, false]) {
      await setupM(k, phone, ["flag"], { settings: { mc: mcOn } }); await judge("m/start"); await judge("m/reveal"); await judge("m/next");
      const n = LOG.filter((x) => x.mc).length;
      check(`${tag}: MC lines ${mcOn ? "on: the game picks the MC's lines" : "off: the night still runs"}`, !mcOn || n > 0, `${n}`);
    }
    /* flag phones that leave */
    for (const on of [true, false]) {
      await setupM(k, phone, ["flag"], { settings: { flagAway: on } }); await judge("m/start");
      send("p0", "count", { away: { qid: pub().qid } }); send("c1", "count", { paste: { qid: pub().qid } }); await tick(3000);
      check(`${tag}: Flag phones that leave ${on ? "on: flagged" : "off: nobody flagged"}`, (pub().flags || []).length === (on ? 2 : 0), `${(pub().flags || []).length}`);
    }
    /* Setup: rounds, themes, levels, kinds */
    await setupM(k, phone, ["quiz", "majority", "flag", "airport", "map", "pin", "dish", "see"], { cfg: { rounds: 3, themes: ["Movies", "Music"], quizLevels: ["easy"], flagLevels: ["expert"], mapLevels: ["hard"], pinLevels: ["easy"], airportLevels: ["hard"], majorityLevels: ["hard"], seeLevels: ["easy"], seeKinds: ["logo"], dishLevels: ["c-hard"] } });
    { const s = saved(), by = (key) => s.minis.filter((m) => m.key === key).flatMap((m) => m.qs);
      const quiz = by("quiz");
      check(`${tag}: Setup: 3 rounds (6 questions), the themes picked, at Easy`, quiz.length === 6 && quiz.every((q) => ["Movies", "Music"].includes(q.theme) && q.difficulty === "easy"), `${quiz.length} ${[...new Set(quiz.map((q) => q.theme + ":" + q.difficulty))]}`);
      const want = { flag: "expert", map: "hard", pin: "easy", airport: "hard", majority: "hard", see: "easy", dish: "c-hard" };
      const wrong = Object.entries(want).filter(([kk, v]) => !by(kk).length || by(kk).some((q) => q.level !== v)).map(([kk]) => `${kk} ${[...new Set(by(kk).map((q) => q.level))]}`);
      check(`${tag}: Setup: each picture game's level, as picked`, !wrong.length, wrong.join(", "));
      check(`${tag}: Setup: What Do You See?: logos only`, by("see").every((q) => q.kind === "logo") && by("see").length > 0);
      check(`${tag}: Setup: the games picked, and no others`, JSON.stringify([...new Set(s.minis.map((m) => m.key))].sort()) === JSON.stringify(["airport", "dish", "flag", "majority", "map", "pin", "quiz", "see"]), s.minis.map((m) => m.key).join()); }
    for (const n of [1, 14]) { await setupM(k, phone, ["quiz"], { cfg: { rounds: n } }); const q = saved().minis.filter((m) => m.key === "quiz").flatMap((m) => m.qs).length; check(`${tag}: Setup: ${n} round${n > 1 ? "s" : ""}, ${2 * n} questions`, q === 2 * n, `${q}`); }
    /* Choose questions (the host: a theme's two, three flags), Repeat a theme, a level for one theme */
    { const two = BANK.filter((q) => q.type === "standard" && q.theme === "Movies" && q.difficulty === "medium").slice(3, 5).map((q) => q.id), fl = BANK.filter((q) => q.type === "flag" && q.level === "hard").slice(5, 8).map((q) => q.id);
      await setupM(k, phone, ["quiz", "flag"], { cfg: { rounds: 4, themes: ["Movies", "Movies", "Music", "Science"], quizLevels: ["easy"], themeDiff: { Science: "hard" }, picks: { Movies: two }, pickFlag: fl } });
      const s = saved(), quiz = s.minis.filter((m) => m.key === "quiz").flatMap((m) => m.qs), flags = s.minis.filter((m) => m.key === "flag").flatMap((m) => m.qs).map((q) => q.id);
      const movies = quiz.filter((q) => q.theme === "Movies"), sci = quiz.filter((q) => q.theme === "Science");
      check(`${tag}: Setup: Choose questions: the host's picks are played`, two.every((id) => quiz.some((q) => q.id === id)) && fl.every((id) => flags.includes(id)), `Movies ${two.filter((id) => quiz.some((q) => q.id === id)).length} of 2, flags ${fl.filter((id) => flags.includes(id)).length} of 3`);
      check(`${tag}: Setup: Repeat a theme: Movies twice, no question twice`, movies.length === 4 && new Set(movies.map((q) => q.id)).size === 4, `${movies.length} Movies questions`);
      check(`${tag}: Setup: a level for one theme (Science at Hard)`, sci.length === 2 && sci.every((q) => q.difficulty === "hard"), sci.map((q) => q.difficulty).join()); }
  }
}
/* another device takes over mid-game from the server's copy (with no TV a phone; with a TV, "The TV died?"): the
   night's settings come with it, whatever that device had */
let backup = null;
async function manyTakeover() {
  fake.sb().rpc = (name, args) => { if (name === "qmb_tv_backup") backup = structuredClone({ ...args.s, at: clock() }); return RPC0(name, args); };
  for (const [k, phone] of SETUPSM) {
    backup = null;
    await setupM(k, phone, ["flag"], { settings: S }); await judge("m/start"); await tick(16000);
    const copy = backup;
    if (!copy) { check(`${tagM(k, phone)}: taken over mid-game: a copy on the server`, false, "no copy"); continue; }
    await unmount(); localStorage.clear(); localStorage.setItem(SKEY, stored({ tFlag: 50 }));   // (the new device's own)
    storeTakenSave(CODE, copy, (clock() - copy.at) / 1000);
    await mount(); await tick(600);
    await judge("m/reveal"); const from = LOG.length; await judge("m/next");
    const rem = clockOf(from, "q");
    check(`${tagM(k, phone)}: taken over mid-game by another device: the night's timers come with it (${S.tFlag} s flags)`, nearM(rem, S.tFlag), `${rem} s`);
  }
}
/* changed in the lobby (the host's Settings), and between nights (Play again, a new timer) */
async function manyLobby() {
  for (const [k, phone] of SETUPSM) {
    const tag = tagM(k, phone);
    let s1 = null;
    await setupM(k, phone, ["flag"], { lobby: async () => {
      send("host", "setup", { settings: { tFlag: 9, tQuestion: 0, volume: -3, nope: 1 } }); send("c0", "setup", { settings: { tFlag: 44 } }); await tick(800); s1 = getSettings(); } });
    check(`${tag}: the host's Settings in the lobby saved on the TV, cleaned; a captain's not`, s1?.tFlag === 9 && s1.tQuestion === 1 && s1.volume === 0 && !("nope" in s1), JSON.stringify(s1 && { f: s1.tFlag, q: s1.tQuestion, v: s1.volume }));
    { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "q"); check(`${tag}: ...and the night plays it (9 s flags)`, nearM(rem, 9), `${rem}`); }
    /* during the game: not taken */
    send("host", "setup", { settings: { tFlag: 55 } }); await tick(600);
    check(`${tag}: settings sent during the game are not taken`, getSettings().tFlag === 9, `${getSettings().tFlag}`);
    /* Play again: back in the lobby, a new timer, the next night uses it; what the first night dealt stays out */
    const played = new Set(JSON.parse(localStorage.getItem(USED_KEY) || "[]"));
    await playOn(() => pub().screen === "final"); await judge("m/again"); await tick(600);
    send("host", "setup", { settings: { tFlag: 13 } }); await tick(600);
    send("host", "setup", { start: true, cfg: { minis: ["flag"], rounds: 0, themes: [] } }); await tick(3000); await judge("m/go");
    { const from = LOG.length; await judge("m/start"); const rem = clockOf(from, "q"); check(`${tag}: the next night (Play again) plays the new timer (13 s flags)`, nearM(rem, 13), `${rem}`);
      const again = mini().qs.filter((q) => played.has(q.id)).length; check(`${tag}: ...and none of the first night's flags`, played.size >= 10 && again === 0, `${again} again`); }
  }
}

/* ================= 4. HOW TO PLAY: the numbers that come from Settings ================= */
function textOf(node) { if (node == null) return ""; if (typeof node === "string") return node; if (Array.isArray(node)) return node.map(textOf).join(""); return textOf(node.children); }
async function rules() {
  /* every timer at a number How to Play doesn't use anywhere else */
  const R = Object.fromEntries(TIMER_SETTINGS.map((k, i) => [k, 101 + i]));
  localStorage.clear(); saveSettings(R);
  const render = async (el) => { let t; await act(async () => { t = TestRenderer.create(el); await flush(); }); const s = textOf(t.toJSON()); await act(async () => { t.unmount(); }); return s; };
  const txt = await render(<><Rules /><FixingACall standalone /></>);
  const src = readFileSync(here + "../components/Rules.tsx", "utf8");
  const uses = [...src.matchAll(/([^>}]{0,30})<Secs k="(\w+)" \/>/g)].map((m) => [m[2], m[1].replace(/&rsquo;/g, "’")]);
  const missing = uses.filter(([k, before]) => !txt.includes(before + R[k]));
  check(`How to Play: each <Secs> number shows this device's setting (${uses.length} of them, ${[...new Set(uses.map(([k]) => k))].length} settings)`, !missing.length, missing.map(([k, b]) => `${k} after "${b}"`).join(" | "));
  /* the settings How to Play doesn't show: a fixed number where a setting decides */
  const fixed = [["tQuestion", "Every question has a 60-second timer.", "Every question has a <Secs k=\"tQuestion\" />-second timer."], ["tFriend", "Get 30 extra seconds to call someone for help.", "Get <Secs k=\"tFriend\" /> extra seconds to call someone for help."]];
  for (const [k, sentence, proposal] of fixed) check(`How to Play: ${k} changed to ${R[k]}`, !txt.includes(sentence), `it still says "${sentence}" (proposed: "${proposal}")`);
  /* the fixed numbers that are fixed in the game too */
  const consts = [["The Comeback's 15 seconds", "15 seconds each", QMB.COMEBACK_SECS === 15], ["What Do You See?'s 10 seconds to answer", "You have 10 seconds to answer", SEE_TYPE === 10], ["the 20 seconds to agree", "has 20 seconds to", T_AGREE === 20]];
  for (const [what, phrase, ok] of consts) check(`How to Play: ${what} (fixed in the game too)`, txt.includes(phrase) && ok);
  /* the lifelines off for the night (Setup): their part left out, no words changed; no TV: the TV's part left out */
  const off = await render(<Rules lifelines={false} />), on = await render(<Rules lifelines />), noTv = await render(<Rules noTv />);
  check("How to Play: lifelines off: no lifelines", !off.includes("Call a Friend") && !off.includes("Double Dip") && on.includes("Call a Friend") && txt.includes("Call a Friend"));
  check("How to Play: no TV: no \"The TV and connection\"", !noTv.includes("The TV and connection") && txt.includes("The TV and connection"));
  /* a setting changed: How to Play follows it at once */
  saveSettings({ tSteal: 77 });
  let t; await act(async () => { t = TestRenderer.create(<Secs k="tSteal" />); await flush(); }); const before = textOf(t.toJSON());
  await act(async () => { saveSettings({ tSteal: 78 }); await flush(); }); const after = textOf(t.toJSON()); await act(async () => { t.unmount(); });
  check("How to Play: a timer changed while it's open shows the new number", before === "77" && after === "78", `${before} then ${after}`);
  /* the sentences that only hold with a setting on */
  saveSettings({ flagAway: false });
  /* (the room page passes what the TV shares in the room: flagAway, comeback, its timers: 2 Dec) */
  const fa = await render(<><Rules flag={false} /><FixingACall standalone flag={false} /></>);
  check("How to Play: Flag phones that leave off", !fa.includes("the game flags it on the main screen") && !fa.includes("the activity is flagged"), "it still says \"If a phone leaves the game screen during a question, the game flags it on the main screen.\" and \"If a player leaves the game screen during a question or pastes an answer, the activity is flagged on the TV.\"");
  const cbOff = await render(<Rules comeback={false} />);
  check("How to Play: The Comeback switched off in Setup", !cbOff.includes("Once a night, halfway through"), "How to Play isn't told (no switch reaches it, as the lifelines' does): it always says \"Once a night, halfway through, the teams too far behind to catch up get 3 easy questions...\"");
  /* How to Play on a player's phone in the lobby: the phone's own settings, not the TV's */
  localStorage.clear();
  const phone = await render(<RoomTimers.Provider value={timersOf(R)}><Rules /></RoomTimers.Provider>);
  check("How to Play on a player's phone in the lobby: the TV's timers", phone.includes(`gets ${R.tSteal} seconds`),
    phone.includes(`gets ${DEFAULTS.tSteal} seconds`) ? `a phone shows its own settings (here the defaults: "gets ${DEFAULTS.tSteal} seconds to steal"), not the TV's ${R.tSteal}; the lobby page says "Times below are the defaults"` : "neither");
  localStorage.clear();
}

/* ================= 5. SOUND: the switches and the volume ================= */
async function sound() {
  let made = 0; const gains = [], fetched = [];
  const param = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime(v) { gains.push(v); } });
  class FakeAC { constructor() { this.state = "running"; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; }
    createGain() { const g = { gain: param(), connect() {} }; return g; }
    createOscillator() { made++; return { type: "", frequency: param(), connect() {}, start() {}, stop() {} }; }
    createBiquadFilter() { return { type: "", frequency: param(), Q: param(), connect() {} }; }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
    createBufferSource() { made++; return { buffer: null, playbackRate: param(), connect() {}, start() {}, stop() {} }; }
    /* (the owner's picked sounds are files: each "decoded" at once here) */
    decodeAudioData(b, ok) { ok({ duration: 2 }); }
    resume() { return Promise.resolve(); } }
  globalThis.AudioContext = FakeAC; window.AudioContext = FakeAC;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u) => { fetched.push(String(u)); return { arrayBuffer: async () => new ArrayBuffer(8) }; };
  localStorage.clear(); saveSettings({ sound: true, tick: true, volume: 0.4 });
  Snd.resume();
  for (let i = 0; i < 20; i++) await Promise.resolve();   // (the files "fetched": the clock here is the check's own)
  /* (2 Dec: the owner's picks play from their files, in place of the built-in tones; a removed one plays nothing) */
  check("The owner's picked sounds are loaded from their files (the right answer: s-correct.b)", fetched.includes("/sounds/s-correct.b.mp3") && fetched.includes("/sounds/s-tick-last.c.mp3") && !fetched.includes("/sounds/s-tick.a.mp3"), `${fetched.length} files`);
  const count = (n) => { made = 0; playSound(n); return made; };
  check("Sound on: the chimes play", count("correct") > 0 && count("alarm") > 0);
  check("Sound on, tick on: the last seconds tick", count("tick") > 0);
  saveSettings({ tick: false });
  check("Tick off: no tick, the chimes still play", count("tick") === 0 && count("correct") > 0);
  saveSettings({ sound: false });
  check("Sound off: nothing plays (the tick neither)", count("correct") === 0 && count("jingle") === 0 && count("alarm") === 0 && count("tick") === 0);
  saveSettings({ sound: true, tick: true });
  gains.length = 0; saveSettings({ volume: 0.9 });
  check("Volume: a change goes to the sound at once", gains.includes(0.9), JSON.stringify(gains));
  gains.length = 0; saveSettings({ volume: 0 });
  check("Volume at 0 (the lowest): silent", gains.includes(0));
  soundHere(false); check("A phone that isn't running the game: no sound, whatever the settings", count("correct") === 0); soundHere(true);
  /* changed on the Settings page in another tab of the TV (the browser tells this tab with a "storage" event) */
  saveSettings({ sound: true, volume: 0.5 });
  const otherTab = (p) => { localStorage.setItem(SKEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(SKEY)), ...p })); dispatchEvent(Object.assign(new Event("storage"), { key: SKEY })); };
  otherTab({ sound: false });
  check("Sound switched off in another tab of the TV: the TV's sound stops", count("correct") === 0, ["", "the TV tab keeps playing until it's reloaded"]);
  gains.length = 0; otherTab({ sound: true, volume: 0.2 });
  check("Volume changed in another tab of the TV: the TV's sound follows", gains.includes(0.2) && count("correct") > 0, JSON.stringify(gains));
  check("The winner's fanfare, removed by the owner: nothing plays", count("fanfare") === 0);
  globalThis.fetch = realFetch;
  localStorage.clear();
}

export async function run(only) {
  const parts = { cleanUp, twoTeamClocks, twoTeamEdges, twoTeamSwitches, twoTeamSetup, twoTeamLobby, manyClocks, manyEdges, manySwitches, manyTakeover, manyLobby, rules, sound };
  for (const [name, f] of Object.entries(parts)) {
    if (only && !name.toLowerCase().includes(only.toLowerCase())) continue;
    const t0 = performance.now(); out.push(`-- ${name}`);
    try { await f(); } catch (e) { out.push(`FAIL ${name} threw: ${e?.stack || e}`); }
    out.push(`   (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
  }
  await unmount();
  return out;
}
