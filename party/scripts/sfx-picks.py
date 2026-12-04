#!/usr/bin/env python3
"""The owner's picked sounds and music, for the game (docs/SOUND-MAP.md): writes lib/sfxPicks.ts from
data/voice/sounds.json and public/sounds/. For each sound with a "picked" option (and not removed): its file and the
level that brings it to the others' loudness (measured here with ffmpeg: the loud part of each file, not its silences).
Run after the owner picks:  python3 scripts/sfx-picks.py"""
import json, os, subprocess, sys
import numpy as np

party = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sounds = json.load(open(os.path.join(party, "data/voice/sounds.json")))["sounds"]

# each kind of sound's loudness, in dB of the loud part (the quiet ones quieter: the tick, a coin, a soft tap)
TARGET = {"s-tick": -36, "s-tick-last": -32, "s-coin": -34, "s-soft": -32, "s-point": -29, "s-click": -30, "s-pin": -30, "s-reveal": -30,
          # (Secret Stakes' casino table, 3 Dec: the room a bed under it all; the deal, the chips, the glass, the lighter small)
          "a-casino": -38, "s-deal": -32, "s-chips": -30, "s-clink": -30, "s-lighter": -33}
# (Guess the Flag's medal night, 3 Dec: the stadium a bed under it all; the flashbulbs small)
TARGET.update({"a-stadium": -38, "s-flashbulbs": -32})
# (Russian Roulette's High Noon, 3 Dec: the street a bed under it; a can hit and a ricochet small, several at once)
TARGET.update({"a-western": -38, "s-can": -31, "s-ricochet": -32})
# (Standard Trivia's game-show studio, 3 Dec: the audience a bed under it; the counters small, the cannons a pop)
TARGET.update({"a-studio": -38, "s-counter": -31, "s-cannon": -28})
# (Majority Rules' election night, 3 Dec: the count hall a bed under it all; a ballot bundle small, the balloons light)
TARGET.update({"a-count": -38, "s-thud": -31, "s-balloons": -29})
# (Battle of the Captains' pirate ship, 4 Dec: the swords' clash, several in a row, kept small)
TARGET.update({"s-clang": -30})
# (Don't Say the Same as Me's fortune teller's tent, 4 Dec: the hum and the opening under the start, the card flip soft)
TARGET.update({"a-magic": -34, "s-cardflip": -33, "s-om": -33})
DEFAULT = -26

FULL_PEAK = {"s-coin", "s-point"}

def level(path, target, native=False):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    if not len(x): return 1.0, 0.0
    w = 400; n = len(x) // w
    e = np.sqrt((x[: n * w].reshape(n, w) ** 2).mean(1))
    act = e[e > e.max() * 0.05]
    rms = 20 * np.log10(np.sqrt((act ** 2).mean()) + 1e-9)
    # (the peak at the file's own rate, 3 Dec: at 8 kHz a bright sound's peak read low, so s-coin and s-point played
    # over full scale; the owner's yes for those two, 3 Dec. The loudness stays measured as before, so they only come
    # down to just under full scale. Others that also go over, waiting for the owner: see FULL_PEAK)
    full = np.frombuffer(subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout, dtype=np.float32)
    peak = 20 * np.log10(max(np.abs(x).max(), np.abs(full).max() if len(full) and native else 0) + 1e-9)
    g = min(target - rms, -1 - peak)          # never clipping
    return round(float(10 ** (g / 20)), 3), round(len(x) / 8000, 2)

fx, music, removed = {}, {}, []
for s in sounds:
    sid, pick = s["id"], s.get("picked")
    if s.get("status") == "removed": removed.append(sid); continue
    if not pick: continue
    f = f"{sid}.{pick}.mp3"
    p = os.path.join(party, "public/sounds", f)
    if not os.path.exists(p): print("missing", f, file=sys.stderr); continue
    if s.get("kind") == "music": music[sid] = "/sounds/" + f; continue
    g, secs = level(p, TARGET.get(sid, DEFAULT), sid in FULL_PEAK)
    fx[sid] = {"f": "/sounds/" + f, "g": g, "s": secs}
    # (the wrong answer: E and F take turns, the owner, 2 Dec)
    if sid == "s-wrong":
        for k in ("e", "f"):
            q = os.path.join(party, "public/sounds", f"s-wrong.{k}.mp3")
            if os.path.exists(q): g, secs = level(q, DEFAULT); fx["s-wrong." + k] = {"f": f"/sounds/s-wrong.{k}.mp3", "g": g, "s": secs}

out = ["/* The owner's picked sounds and music (written by scripts/sfx-picks.py from data/voice/sounds.json: don't edit by hand).",
       "   f: the file; g: its level, bringing it to the others' loudness; s: its length in seconds. */",
       "export const SFX: Record<string, { f: string; g: number; s: number }> = {"]
out += [f"  {json.dumps(k)}: {json.dumps(v)}," for k, v in fx.items()]
out += ["};", "/* the music picked for each moment */", "export const MUSIC_PICK: Record<string, string> = {"]
out += [f"  {json.dumps(k)}: {json.dumps(v)}," for k, v in music.items()]
out += ["};", "/* removed by the owner: nothing plays */", "export const SFX_REMOVED: string[] = " + json.dumps(removed) + ";", ""]
open(os.path.join(party, "lib/sfxPicks.ts"), "w").write("\n".join(out))
print(len(fx), "sounds,", len(music), "music,", len(removed), "removed")
