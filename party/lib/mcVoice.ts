"use client";
/* The MC's voice and the music (1 Dec, the owner): played where the game's sounds play (the TV; with no TV, the phone
   running the game: lib/sound.ts, soundHere), each behind its own switch in Settings (MC lines, Music), at the
   Settings volume. The music dips while the MC speaks. Phones only allow sound after a tap: a track that couldn't
   start waits for the first one. */
import { getSettings, saveSettings } from "./settings";
import { Snd, hasPick, mediaLevel, playSound, soundIsHere } from "./sound";
import { MC_POOLS } from "./mcLines";
import { SOUND_KEYS, type SoundSwitches } from "./game";
import { MUSIC_PICK } from "./sfxPicks";
import { afterShows } from "./showHold";

/* (the thinking music, while a clock runs, and sudden death's: the owner's picks, 2 Dec, data/voice/sounds.json; a
   moment whose music isn't picked stays silent) */
const TRACKS: Record<"home" | "lobby" | "losers" | "end" | "think" | "sudden", string | undefined> = { home: "/sounds/mu-home.mp3", lobby: "/sounds/mu-lobby.mp3", losers: "/sounds/mu-losers.mp3", end: "/sounds/mu-end.mp3",
  think: MUSIC_PICK["mu-think"], sudden: MUSIC_PICK["mu-sudden"] };
export type Track = keyof typeof TRACKS;
const ok = () => typeof window !== "undefined" && typeof Audio !== "undefined" && soundIsHere();   // (no Audio: the simulator)

/* ---- the music ---- */
let track: HTMLAudioElement | null = null, trackName: Track | null = null, waiting: Track | null = null, speaking = false;
/* the track the screen wants now, even while Music is off: turned back on, it starts again */
let wanted: Track | null = null;
const fx = () => getSettings().fx ?? 1;   // (the sounds-and-music slider: the music and the cue, not the MC)
/* each track's own level (the owner, 2 Dec: the lobby's much lower than the rest, the end of the night low; sudden
   death's tense and quiet; the thinking music under a clock, first "really muchhhhhh lower" at 12%, then far too low:
   40%, just under the MC and the sounds, 2 Dec night; it still dips under the MC and fades at the reveal) */
/* (4 Dec, the owner: the lobby's and the thinking music "a tiny bit" up, the MC was far above them: 0.45 and 0.4 became 0.6 and 0.55) */
const LEVEL: Partial<Record<Track, number>> = { lobby: 0.6, end: 0.6, think: 0.55, sudden: 0.3 };
const musicLevel = () => getSettings().volume * fx() * 0.4 * (trackName ? LEVEL[trackName] ?? 1 : 1) * (speaking ? 0.3 : 1);
/* an audio file and its level (an iPhone's goes through the page's mixer: lib/sound.ts mediaLevel) */
const levels = new WeakMap<HTMLAudioElement, { set: (v: number) => void; v: number }>();
function audio(src: string, v: number) { const a = new Audio(src); a.setAttribute("playsinline", ""); const L = { set: mediaLevel(a), v }; L.set(v); levels.set(a, L); return a; }
const vol = (a: HTMLAudioElement) => levels.get(a)?.v ?? a.volume;
const setVol = (a: HTMLAudioElement, v: number) => { const L = levels.get(a); if (L) { L.v = v; L.set(v); } else a.volume = v; };
function fade(a: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = vol(a), t0 = performance.now();
  const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); setVol(a, Math.max(0, Math.min(1, from + (to - from) * k))); if (k < 1) requestAnimationFrame(step); else done?.(); };
  requestAnimationFrame(step);
}
export function musicPlay(name: Track) {
  wanted = name;
  if (!ok() || !getSettings().music) { silence(); return; }
  if (trackName === name && track && !track.paused) return;
  const src = TRACKS[name]; if (!src) { silence(); return; }
  /* (silence, not musicStop: that forgot the track wanted, so Sound turned back on in the lobby stayed quiet: 2 Dec) */
  silence(); const a = audio(src, 0); a.loop = true; track = a; trackName = name;
  a.play().then(() => fade(a, musicLevel(), 1500)).catch(() => { if (track === a) { track = null; trackName = null; waiting = name; } });
}
export function musicStop(name?: Track) {
  if (name && trackName !== name && waiting !== name && wanted !== name) return;
  wanted = null; silence();
}
/* the music stops, the screen still wanting it (Music switched off) */
function silence() {
  waiting = null;
  const a = track; track = null; trackName = null;
  if (a) fade(a, 0, 800, () => a.pause());
}
const duck = () => { if (track) fade(track, musicLevel(), 300); if (cue) fade(cue, cueLevel(), 300); };

/* ---- a piece played once over a moment (1 Dec: the kick-off show), louder than the background music, under the MC ---- */
/* (the kick-off: the owner's pick, D: B's style with a quick start and a real ending, 8.5 s: 2 Dec; the lead change's
   twerk: the owner's pick, B, the playground chant over a trap beat, 4 s: data/voice/sounds.json, 2 Dec) */
/* (and the night's moments, the owner's picks of 2 Dec: the leaderboard's, the winner's moment's, the standoff's,
   the last round's, the Comeback's montage's; each once, with its moment) */
const CUES = { kickoff: MUSIC_PICK["mu-kickoff"], twerk: MUSIC_PICK["mu-twerk"], leaderboard: MUSIC_PICK["mu-leaderboard"], winner: MUSIC_PICK["mu-winner"],
  standoff: MUSIC_PICK["mu-standoff"], lastround: MUSIC_PICK["mu-lastround"], comeback: MUSIC_PICK["mu-comeback"] };
export type Cue = keyof typeof CUES;
let cue: HTMLAudioElement | null = null;
const cueLevel = () => Math.min(1, getSettings().volume * fx() * 0.7 * (speaking ? 0.45 : 1));
/* whether a moment has its music (picked, and Music on): the moment can then leave its other sounds out */
export const cueOn = (name: Cue) => !!CUES[name] && getSettings().music;
export function cuePlay(name: Cue) {
  const src = CUES[name];
  if (!ok() || !getSettings().music || !src) return;
  silence();
  /* (one piece at a time: the one before fades out) */
  const was = cue; if (was) fade(was, 0, 250, () => was.pause());
  const a = audio(src, cueLevel()); cue = a;
  a.onended = () => { if (cue === a) cue = null; };
  a.play().catch(() => { if (cue === a) cue = null; });
}

/* ---- the MC ---- */
/* NOT TOO MANY, NOT TOO CLOSE (the owner, 2 Dec night: "too many and too close"; on a steal he said "nope", wrong, the
   points, steal time, missed the steal, all within 5 s): at most one line in any 4 seconds, and two in any 10. A line
   that would come later than that isn't said late: it's left out, and of two lines that come together the one that
   matters more is said. Each line has a rank (its moment, lib/mcLines.ts): the ones that must be heard (the welcome,
   a round's number, a game won, sudden death, the night's end, a moment's own line) wait for their turn; the rest
   (a lead change, a steal, right, wrong, time's up, a roast...) are said at their turn or not at all. */
export const MC_GAP = 4000, MC_WINDOW = 10000, MC_IN_WINDOW = 2;
const RANK: Record<string, number> = { lead: 4, stolen: 4, correct: 3, nosteal: 3, steal: 3, timeup: 3, nobody: 3, everybody: 3, big: 3, close: 3, level: 3,
  lastPlace: 3, lastPlaceMany: 3, wrong: 2, ten: 2, roast: 1, lobby: 1, lobbyName: 1, lobbyCaptains: 1 };
const KEEP = 9;
const rankOf = (id: string) => { for (const k in RANK) if ((MC_POOLS[k] || []).includes(id)) return RANK[k]; return KEEP; };
/* a wrong answer's lines, never said over a contest (the owner, 2 Dec night) */
const WRONG_POOLS = ["wrong", "roast", "nosteal"];
const isWrong = (id: string) => WRONG_POOLS.some((k) => (MC_POOLS[k] || []).includes(id));
let queue: string[] = [], cur: HTMLAudioElement | null = null, waitT = 0;
/* the lines said lately, and when (the lead change's twerk stays quiet when the MC has just said a new leader) */
const said: { id: string; at: number }[] = [];
export const mcSaidLately = (ids: string[], ms: number) => said.some((x) => ids.includes(x.id) && Date.now() - x.at < ms);
/* when the next line may start: 4 s after the last one started, 10 s after the one before it */
const slot = () => {
  const n = said.length; let t = Date.now();
  if (n) t = Math.max(t, said[n - 1].at + MC_GAP);
  if (n >= MC_IN_WINDOW) t = Math.max(t, said[n - MC_IN_WINDOW].at + MC_WINDOW);
  return t;
};
/* (a beat of leeway: a line due now that waits a moment for its turn is still on time) */
const LEEWAY = 400;
/* the MC could say a line now (the clock's "Ten seconds!" asks first, so the tick isn't left out for nothing) */
const canSayNow = () => !cur && !queue.length && !waitT && slot() <= Date.now() + LEEWAY;
/* a contest open: a wrong answer's lines aren't said (McVoice says when one opens and closes) */
let contest = false;
export function mcContest(on: boolean) { contest = on; if (on) queue = queue.filter((x) => !isWrong(x)); }
function next() {
  let id = queue.shift();
  /* (a line that can't be said in its turn: a rank that must be heard waits for it; any other is left out) */
  while (id && slot() > Date.now() + LEEWAY && rankOf(id) < KEEP) id = queue.shift();
  if (!id) { cur = null; speaking = false; duck(); return; }
  const w = slot() - Date.now();
  if (w > 0) { const line = id; cur = null; if (speaking) { speaking = false; duck(); } waitT = window.setTimeout(() => { waitT = 0; queue.unshift(line); next(); }, w); return; }
  said.push({ id, at: Date.now() }); if (said.length > 20) said.shift();
  const a = audio(`/voice/mc/${id}.mp3`, Math.min(1, getSettings().volume * 1.15)); cur = a;
  if (!speaking) { speaking = true; duck(); }
  /* (a roast, as it ends: the rimshot, the owner's pick, 2 Dec; the next line waits for it) */
  const roast = (MC_POOLS.roast || []).includes(id) && hasPick("s-rimshot");
  const after = () => { if (cur === a) { cur = null; if (roast) playSound("rimshot"); setTimeout(next, roast ? 1100 : 250); } };
  a.onended = after; a.onerror = after;
  a.play().catch(() => { cur = null; queue = []; speaking = false; duck(); });
}
/* a show over the screen holds the screen's own lines until it's done (the Comeback's montage, 2 Dec:
   components/ComebackShow.tsx): the lines it says are its own; the screen's come as it goes */
let heldUntil = 0;
export const mcHold = (ms: number) => { heldUntil = Date.now() + ms; };
/* say these lines, one after another, a beat after the moment (the moment's own sound first); wait: the screen's own
   lines, which wait for a show over it (2 Dec: any of the night's moments playing on this screen, lib/showHold.ts: the
   leaderboard and the twerk, the last round, the Comeback's montage, the standoff, the Cocktail or Dish bar,
   the winner's moment), and then come afterShow after it's gone, so a line is said when its screen is seen, never under
   a moment it isn't about */
/* (lines that come together: those that must be heard, and of the rest only the one that matters most, the first of
   equals; a wrong answer's, none while a contest is open) */
export function mcPick(lines: string[], open = false) {
  const ls = lines.filter((x) => !(open && isWrong(x)));
  const rest = ls.filter((x) => rankOf(x) < KEEP), best = rest.reduce<string | null>((b, x) => (b == null || rankOf(x) > rankOf(b) ? x : b), null);
  return ls.filter((x) => rankOf(x) >= KEEP || x === best);
}
export function mcPlay(lines: string[], delay = 900, wait = false, afterShow = delay) {
  if (!ok() || !getSettings().mc || !lines.length) return;
  const say = () => { const ls = mcPick(lines, contest); if (!ls.length) return; queue.push(...ls); if (queue.length > 4) queue = queue.slice(-4); if (!cur && !waitT) next(); };
  const go = () => { const w = heldUntil - Date.now(); if (w > 0) { setTimeout(go, w + 300); return; } say(); };
  if (!wait) { setTimeout(say, delay); return; }
  const t0 = Date.now();
  afterShows((saw) => setTimeout(go, saw ? afterShow : Math.max(0, delay - (Date.now() - t0))));
}
/* the clock reaches 10 seconds: "Ten seconds!", half the time (every question would be too much), when he's free to say
   it; true when he says it */
export function mcTen() { if (ok() && getSettings().mc && canSayNow() && Math.random() < 0.5) { mcPlay(["mc-ten-seconds"], 0); return true; } return false; }   // (the dice only here: the simulator's bots share Math.random)
/* the clock's last seconds, on the screen running the game (every setup): each whole second from 10 left, the tick
   (the last seconds' tick, from 10: the owner, 2 Dec night); "Ten seconds!" half the time as it passes 10, and then the
   ticks start after it, at 9 (2 Dec: the line and the first tick landed at the same instant); the thinking music (bed:
   "think", or sudden death's) while more than 11 seconds are left, gone before the tick takes over, at the reveal, and
   while the clock is paused */
export function clockBeat(whole: number | null, last: number | null, bed: Track | null) {
  if (whole === last) return;
  const said = whole === 10 && last === 11 && mcTen();
  if (whole != null && whole <= 10 && whole > 0 && !said) { try { Snd.tick(); } catch { /* no audio */ } }
  const want = whole != null && whole > 11 ? bed : null;
  if (want) { if (trackName !== want && wanted !== want) musicPlay(want); }
  else if (wanted === "think" || wanted === "sudden" || trackName === "think" || trackName === "sudden") musicStop();
}
/* the MC has nothing left to say (the end music waits for his last line) */
export const mcIdle = () => !cur && !queue.length && !waitT;
export function mcStop() { queue = []; if (waitT) { clearTimeout(waitT); waitT = 0; } const a = cur; cur = null; if (a) a.pause(); speaking = false; duck(); }

/* the lobby's Sound button (1 Dec, the owner): all four together, the MC, the sounds and effects, the clock tick, the
   music; "on" while any of them is */
export const soundAny = () => { const s = getSettings(); return s.mc || s.sound || s.tick || s.music; };
export function soundAll(v: boolean) { Snd.set(v); saveSettings({ mc: v, sound: v, tick: v, music: v }); }
/* some of the four, from a phone during the game (1 Dec, the owner: the host's and Team A's captain's) */
export function soundSet(p: Partial<SoundSwitches> & { fx?: number }) { if (typeof p.sound === "boolean") Snd.set(p.sound); saveSettings(p); }
/* (fx: the sounds-and-music slider, 0 to 1) */
export const cleanSound = (x: unknown): Partial<SoundSwitches> & { fx?: number } => {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const out = Object.fromEntries(SOUND_KEYS.filter((k) => typeof o[k] === "boolean").map((k) => [k, o[k]])) as Partial<SoundSwitches> & { fx?: number };
  if (typeof o.fx === "number" && Number.isFinite(o.fx)) out.fx = Math.max(0, Math.min(1, Math.round(o.fx * 20) / 20));
  return out;
};

/* Settings' Test (2 Dec, the owner: "pick one… and just test one of them, not all of them combined"): a Test beside each
   switch plays only that one: the MC, a right answer, three ticks, a few seconds of the lobby music */
export type SoundKind = "mc" | "sound" | "tick" | "music";
export function soundTest(kind: SoundKind) {
  try { Snd.resume(); } catch { /* no audio */ }
  if (kind === "mc") mcPlay(["mc-welcome-to-quiz-me-baby"], 0);
  if (kind === "sound") { try { Snd.correct(); } catch { /* no audio */ } }
  if (kind === "tick") for (let i = 0; i < 3; i++) setTimeout(() => { try { Snd.tick(); } catch { /* no audio */ } }, i * 1000);
  if (kind === "music" && !trackName) { musicPlay("lobby"); setTimeout(() => musicStop("lobby"), 6000); }
}

if (typeof window !== "undefined") {
  /* a track that couldn't start (no tap yet) starts at the first one */
  const tap = () => { if (soundIsHere()) { try { Snd.resume(); } catch { /* no audio */ } } if (waiting) { const w = waiting; waiting = null; musicPlay(w); } };
  window.addEventListener("pointerdown", tap); window.addEventListener("keydown", tap);
  /* this phone stops running the game: its music and its MC stop */
  window.addEventListener("qmb:here", () => { musicStop(); mcStop(); if (cue) { cue.pause(); cue = null; } });
  /* a switch turned off in Settings stops it at once; the volume follows */
  window.addEventListener("qmb:settings", () => { const s = getSettings();
    if (!s.music) { silence(); if (cue) { cue.pause(); cue = null; } } else if (wanted && trackName !== wanted && waiting !== wanted) musicPlay(wanted); else duck();
    if (!s.mc) mcStop(); });
}
