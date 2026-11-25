# python3 musica.py → dos pistas de ElevenLabs Music en musica-el/ (A: tensión hasta el giro; B: sube desde el giro). Cambia los prompts y duraciones del dict P.
import json, pathlib, urllib.request, concurrent.futures as cf
k = [l.split("=", 1)[1].strip().strip('"') for l in (pathlib.Path.home() / ".config/ecsstudio/elevenlabs.env").read_text().splitlines() if l.startswith("ELEVENLABS_API_KEY=")][0]
P = {"vp01a": (46, "Dark minimal cinematic electronic instrumental at 120 bpm, tight ticking hi-hat pulse, low muted synth bass, glitchy digital clicks, tense and restless, slowly building pressure, modern tech trailer, no drops. No vocals. Pulse from the very first second, no intro fade."),
     "vp01b": (58, "Uplifting high-energy cinematic electronic instrumental at 120 bpm, starts immediately with a punchy kick and driving bass, bright synth plucks and arpeggios, big confident chords, modern tech product launch, energy rising until a triumphant ending hit. No vocals. Full energy from the very first second, no intro fade.")}
def gen(n):
    dur, p = P[n]; out = pathlib.Path(f"musica-el/{n}.mp3")
    if out.exists(): return n, "ya"
    body = {"prompt": p, "music_length_ms": int(dur * 1000), "force_instrumental": True}
    r = urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", json.dumps(body).encode(), {"xi-api-key": k, "Content-Type": "application/json"}), timeout=500)
    out.write_bytes(r.read()); return n, "ok"
pathlib.Path("musica-el").mkdir(exist_ok=True)
with cf.ThreadPoolExecutor(2) as ex:
    for n, s in ex.map(gen, P): print(n, s, flush=True)
