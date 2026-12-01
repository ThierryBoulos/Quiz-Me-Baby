#!/usr/bin/env python3
"""Make the game's sounds (docs/VOICE.md) with ElevenLabs. party/data/voice/sounds.json is the list: each effect has
three options (a, b, c), each made from its own description, for the owner to pick from; each becomes
party/public/sounds/<id>.<a|b|c>.mp3. The key is a network secret on the cloud environment, never here.
  python3 scripts/make-sounds.py effects            every option with no file yet
  python3 scripts/make-sounds.py effects ID ...     only those sounds
  python3 scripts/make-sounds.py redo ID.a ...      those options again (the old file is kept as <id>.<k>.v1.mp3, .v2 ...)
  python3 scripts/make-sounds.py music              the music tracks with no file yet (and music options: <id>.<k>.mp3)
How an effect is made (1 Dec, after the first ones came out cut off): the newer model (eleven_text_to_sound_v3), the
description followed closely (prompt_influence 0.55), room asked for round the sound, then here: the silence before it
is taken off, its natural tail is kept (a single hit: only the first hit is kept, the model repeats it to fill the
time), the volume is evened to the same peak, and it gets 40 ms of quiet before, a soft fade and 120 ms after."""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error
here = os.path.dirname(os.path.abspath(__file__)); party = os.path.dirname(here)
DB = os.path.join(party, "data/voice/sounds.json"); OUT = os.path.join(party, "public/sounds"); os.makedirs(OUT, exist_ok=True)
MODEL, INFLUENCE = "eleven_text_to_sound_v3", 0.55
d = json.load(open(DB)); args = sys.argv[1:]
save = lambda: json.dump(d, open(DB, "w"), indent=1, ensure_ascii=False)

def post(url, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    r = urllib.request.urlopen(req, timeout=300); return r.read(), int(r.headers.get("Character-Cost") or 0)
def ff(*a): return subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip() or 0)
def detect(f, af): return subprocess.run(["ffmpeg", "-i", f, "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr

def polish(raw, dst, single):
    a, b = dst + ".a.wav", dst + ".b.wav"
    lead = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.005"
    tail = "areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.02,areverse"
    # (the volume first, so a quiet sound, crickets, isn't taken for silence and trimmed away to nothing)
    pk = re.search(r"max_volume: (-?[0-9.]+) dB", detect(raw, "volumedetect")); up = (-2.0 - float(pk.group(1))) if pk else 0
    ff("-i", raw, "-ac", "1", "-ar", "44100", "-af", f"volume={up:.2f}dB," + lead + ("" if single else "," + tail), a)
    if single:   # only the first hit: up to where it first falls quiet
        m = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", detect(a, "silencedetect=noise=-42dB:d=0.1"))]
        cut = next((x for x in m if x > 0.03), None)
        if cut: ff("-i", a, "-t", f"{cut + 0.1:.3f}", b); os.replace(b, a)
    peak = re.search(r"max_volume: (-?[0-9.]+) dB", detect(a, "volumedetect")); gain = (-2.0 - float(peak.group(1))) if peak else 0
    n = dur(a); fade = min(0.09, n / 3)
    ff("-i", a, "-af", f"volume={gain:.2f}dB,afade=t=in:d=0.004,afade=t=out:st={max(0, n - fade):.3f}:d={fade:.3f},adelay=40,apad=pad_dur=0.12", "-b:a", "128k", dst)
    os.remove(a); return round(dur(dst), 2)

def effect(s, o):
    audio, cost = post("https://api.elevenlabs.io/v1/sound-generation", {"text": o["make"], "model_id": MODEL, "prompt_influence": INFLUENCE, "duration_seconds": max(0.5, s["seconds"])})
    dst = os.path.join(OUT, f"{s['id']}.{o['k']}.mp3"); raw = dst + ".raw.mp3"; open(raw, "wb").write(audio)
    n = polish(raw, dst, bool(s.get("single"))); os.remove(raw)
    vs = o.setdefault("versions", []); vs.append({"v": len(vs) + 1, "at": time.strftime("%Y-%m-%d %H:%M"), "make": o["make"], "model": MODEL, "plan": "Starter", "seconds": n, "credits": cost})
    o["status"] = "made"; return n, cost

mode = args[0] if args else "effects"; spent = 0
if mode == "music":
    for s in [x for x in d["sounds"] if x["kind"] == "music" and not x.get("options") and not os.path.exists(os.path.join(OUT, x["id"] + ".mp3"))]:
        audio, cost = post("https://api.elevenlabs.io/v1/music", {"prompt": s["make"], "music_length_ms": int(s["seconds"] * 1000)})
        dst = os.path.join(OUT, s["id"] + ".mp3"); raw = dst + ".raw.mp3"; open(raw, "wb").write(audio)
        ff("-i", raw, "-af", "loudnorm=I=-18:TP=-1.5", "-b:a", "128k", dst); os.remove(raw); s["status"] = "made"; save(); print("made", s["id"], flush=True)
    # music with options (1 Dec): a cue cut to its scene's length, with a short fade; a loop made seamless (its first
    # 3 seconds crossfaded into its end, and the last seconds, where the model may wind down, left out)
    for s in [x for x in d["sounds"] if x["kind"] == "music" and x.get("options")]:
        for o in s["options"]:
            dst = os.path.join(OUT, f"{s['id']}.{o['k']}.mp3")
            if os.path.exists(dst): continue
            n = s["seconds"]; ask = n + (6 if s.get("loop") else 1)
            audio, cost = post("https://api.elevenlabs.io/v1/music", {"prompt": o["make"], "music_length_ms": int(ask * 1000)})
            raw = dst + ".raw.mp3"; open(raw, "wb").write(audio); w = dst + ".w.wav"
            ff("-i", raw, "-af", "loudnorm=I=-18:TP=-1.5", "-ar", "44100", w)
            if s.get("loop"):
                x, y = dst + ".x.wav", dst + ".y.wav"   # (in two files: in one filter, the crossfade waits forever)
                ff("-i", w, "-af", f"atrim=start=3:end={n + 3}", x); ff("-i", w, "-af", "atrim=start=0:end=3", y)
                ff("-i", x, "-i", y, "-filter_complex", "[0][1]acrossfade=d=3:c1=tri:c2=tri", "-b:a", "128k", dst); os.remove(x); os.remove(y)
            else:
                ff("-i", w, "-af", f"atrim=0:{n},afade=t=in:d=0.01,afade=t=out:st={n - 0.4}:d=0.4", "-b:a", "128k", dst)
            os.remove(raw); os.remove(w); spent += cost
            o["status"] = "made"; o.setdefault("versions", []).append({"v": len(o.get("versions", [])) + 1, "at": time.strftime("%Y-%m-%d %H:%M"), "make": o["make"], "plan": "Starter", "asked_ms": int(ask * 1000), "seconds": round(dur(dst), 2), "credits": cost})
            save(); print("made", s["id"] + "." + o["k"], round(dur(dst), 2), "s", cost, "credits", flush=True)
    print("done,", spent, "credits", flush=True); sys.exit(0)
todo = []
for s in d["sounds"]:
    if s["kind"] != "effect": continue
    for o in s["options"]:
        key = f"{s['id']}.{o['k']}"; f = os.path.join(OUT, key + ".mp3")
        if mode == "redo":
            if key not in args[1:]: continue
            if os.path.exists(f): os.rename(f, os.path.join(OUT, f"{key}.v{len(o.get('versions', [])) or 1}.mp3"))
            todo.append((s, o))
        elif not os.path.exists(f) and (len(args) < 2 or s["id"] in args[1:]): todo.append((s, o))
print(len(todo), "to make", flush=True)
for i, (s, o) in enumerate(todo):
    for attempt in range(3):
        try:
            n, cost = effect(s, o); spent += cost; save(); print(f"{i + 1}/{len(todo)} made {s['id']}.{o['k']} {n}s {cost} credits", flush=True); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:240]; print(f"{s['id']}.{o['k']} {e.code} {msg}", flush=True)
            if e.code in (401, 402, 403): sys.exit(1)
            time.sleep(8)
        except Exception as e: print(f"{s['id']}.{o['k']} error {e}", flush=True); time.sleep(4)
print("done,", spent, "credits", flush=True)
