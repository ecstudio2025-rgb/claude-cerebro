# python3 el_unatoma.py voz/r03 VOICE_ID [modelo] → guion entero en UNA toma (sin trocear ni acelerar: suena humano)
# mismo guion.txt que el_frases.py; las líneas con "+" llevan punto y aparte (pausa natural del modelo)
import sys, json, os, pathlib, urllib.request, base64, subprocess, hashlib
d = pathlib.Path(sys.argv[1]); vid = sys.argv[2]; model = sys.argv[3] if len(sys.argv) > 3 else "eleven_v4"
k = [l.split("=", 1)[1].strip().strip('"') for l in (pathlib.Path.home() / ".config/ecsstudio/elevenlabs.env").read_text().splitlines() if l.startswith("ELEVENLABS_API_KEY=")][0]
ws, frases, SB = [], [], 0
for l in [x for x in (d / "guion.txt").read_text().splitlines() if x.strip()]:
    largo = l.startswith("+"); l = l.lstrip("+ ")
    for sub in l.split(" | "):
        ws += [{"w": w.replace("*", ""), "b": SB, "l": li, "box": w.startswith("*")} for li, part in enumerate(sub.split(" / ")) for w in part.split()]; SB += 1
    frases.append(("\n\n" if largo and frases else "") + " ".join(w.replace("*", "") for w in l.replace(" | ", " ").replace(" / ", " ").split()))
text = " ".join(frases).replace(" \n\n", "\n\n")
body = {"text": text, "model_id": model, "seed": 7}
if os.environ.get("SPEED"): body["voice_settings"] = {"speed": float(os.environ["SPEED"]), **({"stability": float(os.environ["STAB"])} if os.environ.get("STAB") else {})}  # velocidad desde la voz, no con atempo
f = d / f"toma-{hashlib.md5(json.dumps([vid, body]).encode()).hexdigest()[:10]}.json"
if not f.exists():
    r = urllib.request.urlopen(urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
        json.dumps(body).encode(), {"xi-api-key": k, "Content-Type": "application/json"}), timeout=600)
    f.write_text(r.read().decode())
j = json.loads(f.read_text()); (d / "toma.mp3").write_bytes(base64.b64decode(j["audio_base64"]))
al = j["alignment"]; full, st, en = "".join(al["characters"]), al["character_start_times_seconds"], al["character_end_times_seconds"]
a = max(0, st[0] - .05); pos = 0
for w in ws:
    p = full.index(w["w"], pos); w["s"] = round(st[p] - a, 3); w["e"] = round(en[p + len(w["w"]) - 1] - a, 3); pos = p + len(w["w"])
# cadena ligera: sin compresión fuerte ni realce, para no planchar la voz
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", str(d / "toma.mp3"), "-af",
    "highpass=f=70,acompressor=threshold=-18dB:ratio=2:attack=10:release=150:makeup=1.5", "-ar", "44100", "-ac", "1", str(d / "voz.wav")], check=True)
(d / "words.json").write_text(json.dumps(ws, ensure_ascii=False, indent=0))
(d / "words.js").write_text("window.WORDS=" + json.dumps(ws, ensure_ascii=False) + ";")
print(len(ws), "palabras · fin", ws[-1]["e"], "s ·", round(len(ws) / ws[-1]["e"] * 60), "WPM ·", len(text), "caracteres")
