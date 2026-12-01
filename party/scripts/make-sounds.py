#!/usr/bin/env python3
"""Make the game's sounds (docs/VOICE.md) with ElevenLabs: each sound in party/data/voice/sounds.json with no file yet
becomes party/public/sounds/<id>.mp3 (even volume). The key is a network secret on the cloud environment, never here.
  python3 scripts/make-sounds.py effect      the sound effects (about 40 credits a second)
  python3 scripts/make-sounds.py music       the music
  python3 scripts/make-sounds.py redo ID ... those again (the old file is kept as <id>.v1.mp3, .v2 ...)"""
import json, os, subprocess, sys, time, urllib.request, urllib.error
here = os.path.dirname(os.path.abspath(__file__)); party = os.path.dirname(here)
DB = os.path.join(party, "data/voice/sounds.json"); OUT = os.path.join(party, "public/sounds"); os.makedirs(OUT, exist_ok=True)
d = json.load(open(DB)); args = sys.argv[1:]
def post(url, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=300).read()
def make(s):
    if s["kind"] == "music": audio = post("https://api.elevenlabs.io/v1/music", {"prompt": s["make"], "music_length_ms": int(s["seconds"] * 1000)})
    else: audio = post("https://api.elevenlabs.io/v1/sound-generation", {"text": s["make"], "duration_seconds": max(0.5, s["seconds"]), "prompt_influence": 0.5})
    dst = os.path.join(OUT, s["id"] + ".mp3"); raw = dst + ".raw.mp3"; open(raw, "wb").write(audio)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-af", "loudnorm=I=-18:TP=-1.5", "-b:a", "128k", dst], check=True); os.remove(raw)
if args and args[0] == "redo":
    ids = set(args[1:]); todo = [x for x in d["sounds"] if x["id"] in ids]
    for x in todo:
        f = os.path.join(OUT, x["id"] + ".mp3"); vs = x.setdefault("versions", [])
        if not vs and os.path.exists(f): vs.append({"v": 1, "at": "", "made": "before versions were kept"})
        if os.path.exists(f): os.rename(f, os.path.join(OUT, f"{x['id']}.v{len(vs)}.mp3")); vs[-1]["file"] = f"{x['id']}.v{len(vs)}.mp3"
else:
    kind = args[0] if args else "effect"
    todo = [s for s in d["sounds"] if s["kind"] == kind and not os.path.exists(os.path.join(OUT, s["id"] + ".mp3"))]
print(len(todo), "to make", flush=True)
for s in todo:
    try:
        make(s); vs = s.setdefault("versions", [])
        vs.append({"v": len(vs) + 1, "at": time.strftime("%Y-%m-%d %H:%M"), "made": s["make"], "file": s["id"] + ".mp3"})
        print("made", s["id"], "v" + str(len(vs)), flush=True); json.dump(d, open(DB, "w"), indent=1, ensure_ascii=False)
    except urllib.error.HTTPError as e: print(s["id"], e.code, e.read().decode()[:300], flush=True)
    time.sleep(1)
for s in d["sounds"]:
    if os.path.exists(os.path.join(OUT, s["id"] + ".mp3")) and s["status"] == "to make": s["status"] = "made"
json.dump(d, open(DB, "w"), indent=1, ensure_ascii=False); print("done", flush=True)
