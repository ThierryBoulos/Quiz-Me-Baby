"use client";
/* The TV's sounds — Classic's (index.html, `Snd`), note for note: the
   whoosh, the drumroll, the ticks, the bells at time-up, right,
   wrong, points and the win. All made by the browser, no audio files. Only
   the TV plays them (with no TV, the phone running the game: soundHere); other phones stay quiet. The MC's voice and the music: lib/mcVoice.ts. The owner's picks (30 Nov, the sound page): a game's title, the
   leaderboard, a steal, the winner's moment and the losers pick each have their own. */
type Opt = { type?: OscillatorType; gain?: number; att?: number; to?: number; glide?: number };
type NOpt = { type?: BiquadFilterType; f0?: number; f1?: number; q?: number; gain?: number; att?: number; hold?: number };

import { getSettings, saveSettings } from "./settings";

let ctx: AudioContext | null = null, master: GainNode | null = null;
/* where a note goes (the master) */
const out: GainNode | null = null;
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
/* sound, tick and volume come from Settings */
const cfg = () => (typeof window === "undefined" ? { sound: true, tick: true, volume: 0.75, fx: 1 } : getSettings());
/* (the sounds' loudness: Settings' Volume, and the sounds-and-music slider behind the name on top: 1 Dec) */
const level = () => { const c = cfg(); return c.volume * (c.fx ?? 1); };
let on = cfg().sound;
/* which screen may play: the TV, and with no TV only the phone running the game (the owner, 30 Nov: "this for the phone
   running the game only"); every other phone stays quiet. The room page says which it is (soundHere) */
let here = true;
export const soundHere = (v: boolean) => { const was = here; here = v; if (was && !v && typeof window !== "undefined") window.dispatchEvent(new Event("qmb:here")); };
export const soundIsHere = () => here;
/* (changed here, or on the Settings page in another tab of this browser: its "storage" event, as the lobby's share
   listens for; without it the TV's tab kept playing, at the old volume, till it was reloaded: the settings check, 1 Dec) */
if (typeof window !== "undefined") {
  const sync = () => { const c = cfg(); on = c.sound; if (master && ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.05); };
  window.addEventListener("qmb:settings", sync);
  window.addEventListener("storage", (e: StorageEvent) => { if (!e.key || e.key.startsWith("qmb.party.")) sync(); });
}

function init() {
  if (ctx || typeof window === "undefined") return;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = level();
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 5200; lp.Q.value = 0.6;   // nothing harsh, ever
  master.connect(lp); lp.connect(ctx.destination);
}
function note(freq: number, at: number, dur: number, opt: Opt = {}) {
  if (!ctx || !master || !on || !here) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = opt.type || "sine"; o.frequency.setValueAtTime(freq, t);
  if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + (opt.glide || dur * 0.5));   // a pitch that slides (a bubble)
  const peak = opt.gain == null ? 0.16 : opt.gain;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + (opt.att || 0.035));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out || master);
  o.start(t); o.stop(t + dur + 0.05);
}
const chord = (fs: number[], at: number, dur: number, opt?: Opt) => fs.forEach((f, i) => note(f, at + i * 0.012, dur, opt));
function noise(at: number, dur: number, opt: NOpt = {}) {
  if (!ctx || !master || !on || !here) return;
  const n = Math.max(1, Math.ceil(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = opt.type || "bandpass"; f.Q.value = opt.q || 1;
  const t = ctx.currentTime + at;
  f.frequency.setValueAtTime(opt.f0 || 800, t);
  if (opt.f1) f.frequency.exponentialRampToValueAtTime(opt.f1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opt.gain || 0.2, t + (opt.att || dur * 0.6));
  if (opt.hold) g.gain.setValueAtTime(opt.gain || 0.2, t + opt.hold);                              // held, then let go
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(out || master);
  src.start(t); src.stop(t + dur + 0.05);
}

const kick = (at: number, g = 0.35) => note(120, at, 0.35, { gain: g, att: 0.004, to: 40, glide: 0.25 });
const snare = (at: number, g = 0.12) => { noise(at, 0.18, { type: "bandpass", f0: 1800, q: 0.7, gain: g, att: 0.003 }); note(190, at, 0.1, { type: "triangle", gain: g * 0.5, att: 0.003 }); };

/* AN iPHONE ON SILENT (1 Dec, the owner): the silent switch mutes the sounds a page makes itself (these tones), not the
   audio and video it plays. So, at the first tap: newer iPhones (iOS 17 on) are told this page plays media, which the
   switch leaves alone; older ones get a second of silence playing on a loop, which keeps the phone in media mode. Only
   where the game's sounds play (the TV; with no TV, the phone running the game) */
let unsilenced = false;
function unsilence() {
  if (unsilenced || typeof navigator === "undefined" || !here) return; unsilenced = true;
  const n = navigator as Navigator & { audioSession?: { type: string } };
  try { if (n.audioSession) { n.audioSession.type = "playback"; return; } } catch { /* not this browser */ }
  const apple = /iPad|iPhone|iPod/.test(n.userAgent) || (n.platform === "MacIntel" && n.maxTouchPoints > 1);
  if (!apple) return;
  const a = new Audio("/sounds/silence.mp3"); a.loop = true; a.volume = 0.01; a.setAttribute("playsinline", "");
  a.play().catch(() => { unsilenced = false; });
}

/* AN iPHONE'S VOLUME (2 Dec, the owner: "on the phone the volume is way too high, and the volume change doesn't affect
   it"): iPhones and iPads ignore a page's volume for the audio files it plays (the music, the MC), so they played at
   full whatever the slider said. There, each one goes through this page's own mixer, where a level does work: the
   setter it gets back sets its level (0 to 1). Everywhere else the browser's own volume is used, as before. */
const appleTouch = () => typeof navigator !== "undefined" && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
export function mediaLevel(a: HTMLAudioElement): (v: number) => void {
  if (appleTouch()) {
    try {
      init();
      if (ctx) {
        const src = ctx.createMediaElementSource(a), g = ctx.createGain(); g.gain.value = 0; src.connect(g); g.connect(ctx.destination);
        a.volume = 1;
        return (v) => { g.gain.value = Math.max(0, Math.min(1, v)); };
      }
    } catch { /* not this browser: its own volume */ }
  }
  return (v) => { a.volume = Math.max(0, Math.min(1, v)); };
}

export const Snd = {
  /* browsers only let sound start after a tap; the TV asks for one if needed */
  resume() { init(); unsilence(); if (ctx && ctx.state === "suspended") void ctx.resume(); },
  blocked() { init(); return !!ctx && ctx.state !== "running"; },
  get on() { return on; },
  set(v: boolean) { on = v; saveSettings({ sound: v }); },
  alarm() { this.resume(); [880, 698.46, 523.25].forEach((f, i) => { note(f, i * 0.26, 1.5, { type: "sine", gain: 0.14 }); note(f * 2, i * 0.26, 0.7, { type: "sine", gain: 0.04 }); }); },
  whoosh() { this.resume(); noise(0, 0.6, { f0: 260, f1: 3600, q: 0.7, gain: 0.2, att: 0.42 }); note(98, 0.42, 0.6, { type: "sine", gain: 0.22 }); },
  drumroll() {
    this.resume();
    for (let i = 0; i < 16; i++) noise(i * 0.05, 0.06, { type: "lowpass", f0: 700, gain: 0.05 + i * 0.01, att: 0.008 });
    note(82, 0.82, 0.7, { type: "sine", gain: 0.3 });
    noise(0.82, 1.1, { type: "highpass", f0: 3000, gain: 0.09, att: 0.01 });
  },
  tick() { if (!cfg().tick) return; note(1320, 0, 0.07, { type: "sine", gain: 0.095 }); note(2640, 0, 0.04, { type: "sine", gain: 0.03 }); },
  correct() { this.resume(); note(659.25, 0, 0.42, { type: "triangle", gain: 0.14 }); note(987.77, 0.09, 0.6, { type: "triangle", gain: 0.11 }); },
  wrong() { this.resume(); note(311.13, 0, 0.4, { type: "sine", gain: 0.12 }); note(233.08, 0.11, 0.6, { type: "sine", gain: 0.1 }); },
  /* points landing on a team's total: a soft "coin in a jar" (the owner's pick, 31 Oct): two quick coin taps, a
     little shimmer after */
  point() { this.resume(); note(1568, 0, 0.14, { type: "triangle", gain: 0.05, att: 0.004 }); note(2093, 0.085, 0.55, { type: "triangle", gain: 0.05, att: 0.004 });
    note(4186, 0.1, 0.4, { type: "sine", gain: 0.012, att: 0.01 }); note(3520, 0.16, 0.35, { type: "sine", gain: 0.008, att: 0.01 }); },
  /* a glass filling (the Cocktail or Dish result, the owner's pick, 31 Oct): a soft pour whose note climbs as the
     glass fills, a few small bubbles in it; about as long as the glass takes */
  pour() {
    this.resume();
    noise(0, 1.25, { q: 5, f0: 420, f1: 1500, gain: 0.035, att: 0.12, hold: 0.95 });
    [0.18, 0.37, 0.52, 0.74, 0.9, 1.04].forEach((at, i) => { const f = 380 + i * 90 + Math.random() * 60; note(f, at, 0.09, { gain: 0.03, att: 0.005, to: f * 2.1, glide: 0.06 }); });
  },
  win() {
    this.resume();
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => note(f, i * 0.16, 1.6, { type: "triangle", gain: 0.125 }));
    chord([261.63, 329.63, 392.0], 0, 3.2, { type: "sine", gain: 0.07 });
    chord([349.23, 440.0, 523.25], 1.2, 2.6, { type: "sine", gain: 0.07 });
  },
  soft() { this.resume(); note(660, 0, 0.16, { type: "sine", gain: 0.06 }); },
  /* Russian Roulette (9 Nov): the cylinder's ratchet as it spins and slows (about 2.5 s), a dry hammer click, and the
     bang: a short burst and a low thump, soft like everything else here */
  spin() { this.resume(); let t = 0; for (let i = 0; i < 26; i++) { noise(t, 0.025, { type: "highpass", f0: 2600, gain: 0.05, att: 0.003 }); t += 0.035 + i * i * 0.00022; } },
  click() { this.resume(); noise(0, 0.05, { type: "bandpass", f0: 2200, q: 3, gain: 0.16, att: 0.003 }); note(180, 0, 0.06, { type: "triangle", gain: 0.05, att: 0.003 }); },
  /* (11 Nov, the owner: a proper bang: a sharp crack, the boom under it, and its echo off the walls) */
  bang() { this.resume();
    noise(0, 0.09, { type: "bandpass", f0: 3200, q: 0.8, gain: 0.5, att: 0.002 });
    noise(0, 0.9, { type: "lowpass", f0: 2400, f1: 220, gain: 0.45, att: 0.004 });
    note(80, 0, 0.8, { type: "sine", gain: 0.42, att: 0.004, to: 34, glide: 0.5 });
    noise(0.22, 0.6, { type: "lowpass", f0: 900, f1: 200, gain: 0.12, att: 0.01 }); },
  /* a coin landing on the score (a mini-game's points, one coin each) */
  coin(k = 0) { this.resume(); const f = 1046.5 * Math.pow(2, Math.min(k, 7) / 12); note(f, 0, 0.12, { type: "triangle", gain: 0.07 }); note(f * 2, 0.01, 0.08, { type: "sine", gain: 0.025 }); },
  /* ---- the owner's picks (30 Nov, the sound page: A for each, Lounge for the losers pick) ---- */
  /* the leaderboard, "Shuffle and ding": a quick run of ticks as the rows swap, then a bright bell as the leader settles
     (at: when the rows start to move) */
  shuffle(at = 0) { this.resume(); for (let i = 0; i < 10; i++) note(900 + i * 60, at + i * 0.07, 0.06, { type: "triangle", gain: 0.05, att: 0.003 });
    chord([midi(84), midi(88), midi(91)], at + 0.8, 1.4, { type: "triangle", gain: 0.07 }); },
  /* a game's title, "Game-show stab": three bright brass-like hits and a shimmer, 1.5 seconds */
  stab() { this.resume(); [0, 0.18, 0.36].forEach((a, i) => chord([midi(60 + i * 2), midi(64 + i * 2), midi(67 + i * 2)], a, i === 2 ? 1.2 : 0.16, { type: "sawtooth", gain: 0.045, att: 0.01 }));
    noise(0.36, 1, { type: "highpass", f0: 6000, gain: 0.05, att: 0.02 }); },
  /* the winner's moment, "Drumroll, then fanfare": a drumroll while the camera dives in, a cymbal, a fuller fanfare */
  fanfare() { this.resume(); for (let i = 0; i < 30; i++) snare(i * 0.05, 0.03 + i * 0.003); kick(1.55, 0.4);
    noise(1.55, 1.6, { type: "highpass", f0: 4000, gain: 0.14, att: 0.01 });
    [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => note(midi(n), 1.6 + i * 0.17, 1.4, { type: "sawtooth", gain: 0.035 }));
    chord([midi(48), midi(55), midi(64)], 1.6, 3, { gain: 0.1 }); },
  /* Fool Me Twice, the truth comes up: a short trumpet call (the owner, 30 Nov: "a winning sound like trumpets when the
     truth shows up"): ta-ta-ta-taaa up the chord, the chord held under the last note */
  trumpet() { this.resume(); [67, 67, 72, 76].forEach((n, i) => { const last = i === 3, at = i < 2 ? i * 0.13 : 0.26 + (i - 2) * 0.2;
      note(midi(n), at, last ? 1.5 : 0.12, { type: "sawtooth", gain: 0.05, att: 0.012 }); note(midi(n + 12), at, last ? 1.2 : 0.1, { type: "square", gain: 0.012, att: 0.012 }); });
    chord([midi(60), midi(64), midi(67)], 0.46, 1.6, { type: "sawtooth", gain: 0.022, att: 0.05 }); kick(0.46, 0.25);
    noise(0.46, 1.1, { type: "highpass", f0: 5000, gain: 0.05, att: 0.02 }); },
  /* a steal, "Sneaky": tiptoe plucks, a pause, then "ta-da!" */
  sneaky() { this.resume(); [64, 67, 64, 67, 64, 67].forEach((n, i) => note(midi(n - 12), i * 0.14, 0.1, { type: "triangle", gain: 0.1, att: 0.003 }));
    chord([midi(72), midi(76), midi(79)], 1.1, 1, { type: "triangle", gain: 0.09 }); },
};
export type SoundName = "alarm" | "whoosh" | "drumroll" | "tick" | "correct" | "wrong" | "point" | "win" | "soft" | "coin" | "pour" | "spin" | "click" | "bang" | "stab" | "fanfare" | "sneaky" | "trumpet";
export const playSound = (n: SoundName) => { try { Snd[n](); } catch { /* no audio */ } };
