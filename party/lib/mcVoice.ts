"use client";
/* The MC's voice and the music (1 Dec, the owner): played where the game's sounds play (the TV; with no TV, the phone
   running the game: lib/sound.ts, soundHere), each behind its own switch in Settings (MC lines, Music), at the
   Settings volume. The music dips while the MC speaks. Phones only allow sound after a tap: a track that couldn't
   start waits for the first one. */
import { getSettings, saveSettings } from "./settings";
import { Snd, mediaLevel, soundIsHere } from "./sound";
import { SOUND_KEYS, type SoundSwitches } from "./game";

const TRACKS = { home: "/sounds/mu-home.mp3", lobby: "/sounds/mu-lobby.mp3", losers: "/sounds/mu-losers.mp3", end: "/sounds/mu-end.mp3" } as const;
export type Track = keyof typeof TRACKS;
const ok = () => typeof window !== "undefined" && typeof Audio !== "undefined" && soundIsHere();   // (no Audio: the simulator)

/* ---- the music ---- */
let track: HTMLAudioElement | null = null, trackName: Track | null = null, waiting: Track | null = null, speaking = false;
/* the track the screen wants now, even while Music is off: turned back on, it starts again */
let wanted: Track | null = null;
const fx = () => getSettings().fx ?? 1;   // (the sounds-and-music slider: the music and the cue, not the MC)
/* each track's own level (the owner, 2 Dec: the lobby's much lower than the rest, the end of the night low) */
const LEVEL: Partial<Record<Track, number>> = { lobby: 0.45, end: 0.6 };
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
  /* (silence, not musicStop: that forgot the track wanted, so Sound turned back on in the lobby stayed quiet: 2 Dec) */
  silence(); const a = audio(TRACKS[name], 0); a.loop = true; track = a; trackName = name;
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
const CUES = { kickoff: "/sounds/mu-kickoff.d.mp3", twerk: "/sounds/mu-twerk.b.mp3" } as const;
let cue: HTMLAudioElement | null = null;
const cueLevel = () => Math.min(1, getSettings().volume * fx() * 0.7 * (speaking ? 0.45 : 1));
export function cuePlay(name: keyof typeof CUES) {
  if (!ok() || !getSettings().music) return;
  silence();
  const a = audio(CUES[name], cueLevel()); cue = a;
  a.onended = () => { if (cue === a) cue = null; };
  a.play().catch(() => { if (cue === a) cue = null; });
}

/* ---- the MC ---- */
let queue: string[] = [], cur: HTMLAudioElement | null = null;
/* the lines said lately, and when (the lead change's twerk stays quiet when the MC has just said a new leader) */
const said: { id: string; at: number }[] = [];
export const mcSaidLately = (ids: string[], ms: number) => said.some((x) => ids.includes(x.id) && Date.now() - x.at < ms);
function next() {
  const id = queue.shift();
  if (!id) { cur = null; speaking = false; duck(); return; }
  said.push({ id, at: Date.now() }); if (said.length > 20) said.shift();
  const a = audio(`/voice/mc/${id}.mp3`, Math.min(1, getSettings().volume * 1.15)); cur = a;
  if (!speaking) { speaking = true; duck(); }
  const after = () => { if (cur === a) { cur = null; setTimeout(next, 250); } };
  a.onended = after; a.onerror = after;
  a.play().catch(() => { cur = null; queue = []; speaking = false; duck(); });
}
/* a show over the screen holds the screen's own lines until it's done (the Comeback's montage, 2 Dec:
   components/ComebackShow.tsx): the lines it says are its own; the screen's come as it goes */
let heldUntil = 0;
export const mcHold = (ms: number) => { heldUntil = Date.now() + ms; };
/* say these lines, one after another, a beat after the moment (the moment's own sound first); wait: the screen's own
   lines, which wait for a show over it */
export function mcPlay(lines: string[], delay = 900, wait = false) {
  if (!ok() || !getSettings().mc || !lines.length) return;
  const go = () => { const w = heldUntil - Date.now(); if (wait && w > 0) { setTimeout(go, w + 300); return; }
    queue.push(...lines); if (queue.length > 4) queue = queue.slice(-4); if (!cur) next(); };
  setTimeout(go, delay);
}
/* the clock reaches 10 seconds: "Ten seconds!", half the time (every question would be too much) */
export function mcTen() { if (ok() && getSettings().mc && Math.random() < 0.5) mcPlay(["mc-ten-seconds"], 0); }   // (the dice only here: the simulator's bots share Math.random)
export function mcStop() { queue = []; const a = cur; cur = null; if (a) a.pause(); speaking = false; duck(); }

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
