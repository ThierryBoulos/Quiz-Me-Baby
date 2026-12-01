#!/usr/bin/env python3
"""Make the MC's lines (docs/VOICE.md): each line of a batch in party/data/voice/mc-lines.json that has no file yet
becomes party/public/voice/mc/<id>.mp3, in the MC's voice (Gemini, AI Studio). The key is a network secret on the
cloud environment, never here.
  python3 scripts/make-voice.py 1            batch 1 (lines with a file already are skipped)
  python3 scripts/make-voice.py redo ID ...  those lines again (their old file is kept as <id>.v1.mp3, .v2 ...)
9 a minute (the free limit is 10 a minute, 100 a day); stops at the day's limit."""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error
here = os.path.dirname(os.path.abspath(__file__)); party = os.path.dirname(here)
DB = os.path.join(party, "data/voice/mc-lines.json"); OUT = os.path.join(party, "public/voice/mc")
MODEL = "gemini-2.5-flash-preview-tts"
d = json.load(open(DB)); base = d["voice"]["base"]
def prompt(l):
    who = base[0].lower() + base[1:].rstrip(".")
    return f"Say this as {who}. {d['styles'][l['style']]} {l.get('also', '')}".strip() + ": " + l["line"]
def make(l):
    body = {"contents": [{"parts": [{"text": prompt(l)}]}], "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": d["voice"]["voice"]}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                 json.dumps(body).encode(), {"Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    pcm = base64.b64decode(r["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
    dst = os.path.join(OUT, l["id"] + ".mp3"); raw = dst + ".pcm"; open(raw, "wb").write(pcm)
    trim = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", raw,
                    "-af", trim + ",loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-b:a", "96k", dst], check=True)
    os.remove(raw)
args = sys.argv[1:]
if args and args[0] == "redo":
    ids = set(args[1:]); todo = [x for x in d["lines"] if x["id"] in ids]
    for x in todo:
        f = os.path.join(OUT, x["id"] + ".mp3"); vs = x.setdefault("versions", [])
        if not vs and os.path.exists(f): vs.append({"v": 1, "at": "", "made": "before versions were kept"})
        if os.path.exists(f): os.rename(f, os.path.join(OUT, f"{x['id']}.v{len(vs)}.mp3")); vs[-1]["file"] = f"{x['id']}.v{len(vs)}.mp3"
else:
    b = args[0] if args else "1"
    todo = [l for l in d["lines"] if l["batch"].startswith(b) and not l["needsName"] and not os.path.exists(os.path.join(OUT, l["id"] + ".mp3"))]
print(len(todo), "to make", flush=True)
for i, l in enumerate(todo):
    t0 = time.time()
    for attempt in range(3):
        try:
            make(l); vs = l.setdefault("versions", [])
            vs.append({"v": len(vs) + 1, "at": time.strftime("%Y-%m-%d %H:%M"), "prompt": prompt(l), "file": l["id"] + ".mp3"})
            print(f"{i + 1}/{len(todo)} made {l['id']} v{len(vs)}", flush=True); json.dump(d, open(DB, "w"), indent=1, ensure_ascii=False); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code == 429 and "PerDay" in msg: print("the day's limit is reached; stopping", flush=True); sys.exit(0)
            print(f"{l['id']} {e.code} {msg[:160]}", flush=True); time.sleep(65)
        except Exception as e: print(f"{l['id']} error {e}", flush=True); time.sleep(10)
    time.sleep(max(0, 6.8 - (time.time() - t0)))
for l in d["lines"]:
    if os.path.exists(os.path.join(OUT, l["id"] + ".mp3")) and l["status"] == "to make": l["status"] = "made"
json.dump(d, open(DB, "w"), indent=1, ensure_ascii=False); print("done", flush=True)
