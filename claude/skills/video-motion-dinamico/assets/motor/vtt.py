# python3 vtt.py voz/vp01/words.json salida.vtt [desplazamiento_s]  → subtítulos WebVTT por bloques (los « | » del guion), con los tiempos reales de la toma
import json, sys
w = json.load(open(sys.argv[1])); off = float(sys.argv[3]) if len(sys.argv) > 3 else 0
bl = {}
for x in w: bl.setdefault(x["b"], []).append(x)
bs = [bl[k] for k in sorted(bl)]
# junta bloques muy cortos con el siguiente para que cada línea dure ≥ 1 s y no pase de ~42 caracteres
cues, cur = [], []
for b in bs:
    if cur and (b[0]["s"] - cur[-1]["e"] > .6 or len(" ".join(x["w"] for x in cur + b)) > 42): cues.append(cur); cur = []
    cur += b
    if cur[-1]["w"][-1] in ".?!": cues.append(cur); cur = []
if cur: cues.append(cur)
f = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}"
out = ["WEBVTT", ""]
for i, c in enumerate(cues):
    a = c[0]["s"] + off; e = c[-1]["e"] + off + .35
    if i + 1 < len(cues): e = min(e, cues[i + 1][0]["s"] + off - .04)
    out += [str(i + 1), f"{f(max(0, a))} --> {f(e)}", " ".join(x["w"] for x in c), ""]
open(sys.argv[2], "w").write("\n".join(out)); print(len(cues), "subtítulos →", sys.argv[2])
