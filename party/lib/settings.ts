"use client";
import { DISH_STEP, T_AIRPORT, T_AUCTION, T_MAJORITY, T_BATTLE_HOST, T_BATTLE_TYPED, T_CLOSEST, T_DISH_TYPE, T_FLAG, T_MAP, T_OVERRULE, T_PIN, T_SAY, T_SUDDEN_BUZZ } from "./game";
/* House rules for Party, kept on the device that runs the TV — Classic's
   Settings (index.html, DEFAULT_SETTINGS), minus what doesn't apply. */
export type Settings = {
  /* the timers, in seconds. Standard trivia: */
  tQuestion: number; tSteal: number; tFriend: number;
  tContest: number;           // no host: how long the other captain has to change the app's call
  tSudden: number;            // no host: sudden death and the Battle's tie-breaker, time to answer (both captains type)
  /* the mini-games: */
  tMini: number; tFlag: number; tMap: number; tSay: number; tAuction: number;
  tPin: number; tAirport: number; tMajority: number;   // Drop the Pin, Guess the Airport, Majority Rules
  tRoulette: number;          // Russian Roulette: to answer a chamber's question (9 Nov, the owner: its own, 45 s)
  tSee: number;                           // What Do You See? (12 Nov, the owner): 20 s a picture, clear for the last 3
  tFoolWrite: number; tFoolPick: number;   // Fool Me Twice (16 Nov): to write a lie (45 s), then to pick the truth (20 s)
  tStakesPick: number; tStakesQ: number;   // Secret Stakes (11 Nov, the owner): to place a bet (20 s), then to answer (45 s)
  tDishStep: number;          // Guess the Cocktail or Dish: a new ingredient every…
  tDishType: number;          // …and after a buzz, this long to type it
  tBattleHost: number; tBattleTyped: number;   // the Battle, per question: out loud with a host, typed with none
  /* the sound (1 Dec, the owner): the MC's voice, the sounds and effects, the clock's tick in the last 10 seconds, the music */
  mc: boolean; sound: boolean; tick: boolean; music: boolean; volume: number;   // volume 0..1
  fx: number;                 // the sounds and effects, the tick and the music together, 0..1, on top of the volume; not the MC (1 Dec, the owner: the slider behind the name)
  noRepeat: boolean;          // never reuse a question this TV has already played
  alternateFirst: boolean;    // alternate which team answers first each round
  flagAway: boolean;          // flag a phone that leaves the game screen during a question
};
export const DEFAULTS: Settings = { tQuestion: 60, tSteal: 30, tFriend: 30, tContest: T_OVERRULE, tSudden: T_SUDDEN_BUZZ,
  tMini: T_CLOSEST, tFlag: T_FLAG, tMap: T_MAP, tSay: T_SAY, tAuction: T_AUCTION, tPin: T_PIN, tAirport: T_AIRPORT, tMajority: T_MAJORITY, tRoulette: 45, tSee: 20, tFoolWrite: 45, tFoolPick: 20, tStakesPick: 20, tStakesQ: 45, tDishStep: DISH_STEP, tDishType: T_DISH_TYPE,
  tBattleHost: T_BATTLE_HOST, tBattleTyped: T_BATTLE_TYPED, mc: true, sound: true, tick: true, music: true, volume: 0.75, fx: 1, noRepeat: true, alternateFirst: false, flagAway: true };
const KEY = "qmb.party.settings";
/* Wave 2 changed the house timers (question 60→45, steal 30→20, overrule 15→8, Closest 90→60).
   A TV that saved its settings before keeps any timer it actually changed; one still on an old
   default moves to the new one, once. */
const OLD_DEFAULTS: Partial<Settings> = { tQuestion: 60, tSteal: 30, tContest: 15, tMini: 90 };
/* ...and the question and the steal went back to 60 and 30 (18 Oct): a TV still on 45 / 20 moves back */
const WAVE2_DEFAULTS: Partial<Settings> = { tQuestion: 45, tSteal: 20 };
/* ...and Imad's bubble went off by default (1 Nov): a TV that only saved the old default (on) moves to off, once */
/* ...and New questions first and Flag phones that leave are on, always (30 Nov, the owner): a TV that had them off has them on again, once */
/* ...and Imad retired (1 Dec, the owner): his switch goes; the MC's voice and the music are on */
const VERSION = 6;
export function getSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (saved && (saved.v ?? 1) < VERSION) {
      if ((saved.v ?? 1) < 2) for (const [k, v] of Object.entries(OLD_DEFAULTS)) if (saved[k] === v) delete saved[k];
      if ((saved.v ?? 1) < 3) for (const [k, v] of Object.entries(WAVE2_DEFAULTS)) if (saved[k] === v) delete saved[k];
      if ((saved.v ?? 1) < 4 && saved.imad === true) delete saved.imad;
      if ((saved.v ?? 1) < 5) { delete saved.noRepeat; delete saved.flagAway; }
      if ((saved.v ?? 1) < 6) { delete saved.imad; delete saved.mc; delete saved.music; }
      saved.v = VERSION;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode */ }
    }
    return { ...DEFAULTS, ...saved };
  } catch { return { ...DEFAULTS }; }
}
export function saveSettings(s: Partial<Settings>) {
  const next = { ...getSettings(), ...s };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("qmb:settings"));
  return next;
}
/* the timers alone: with no host, the captain who starts the game can change these and nothing else (11 Nov, the owner) */
export const TIMER_SETTINGS = (Object.keys(DEFAULTS) as (keyof Settings)[]).filter((k) => /^t[A-Z]/.test(k));
export const timersOf = (s: Partial<Settings>) => Object.fromEntries(TIMER_SETTINGS.filter((k) => k in s).map((k) => [k, s[k]])) as Partial<Settings>;
/* What the host's phone sends to change the TV's settings (Setup, Advanced, Settings): only known
   settings, of the right kind; timers whole seconds from 1 to 600, the volume 0 to 1. Never trust a phone. */
export function cleanSettings(x: unknown): Partial<Settings> {
  const out: Record<string, unknown> = {};
  if (!x || typeof x !== "object") return out;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (!(k in DEFAULTS) || k === "v") continue;
    const d = DEFAULTS[k as keyof Settings];
    if (typeof d === "boolean" && typeof v === "boolean") out[k] = v;
    else if ((k === "volume" || k === "fx") && typeof v === "number" && Number.isFinite(v)) out[k] = Math.max(0, Math.min(1, v));
    else if (typeof d === "number" && typeof v === "number" && Number.isFinite(v)) out[k] = Math.max(1, Math.min(600, Math.round(v)));
  }
  return out as Partial<Settings>;
}
/* the played-question memory (Party's own; Classic keeps its own) */
export const USED_KEY = "qmb.party.used";
export function usedCount() { try { return JSON.parse(localStorage.getItem(USED_KEY) || "[]").length; } catch { return 0; } }
export function forgetUsed() { try { localStorage.removeItem(USED_KEY); } catch { /* ignore */ } }
