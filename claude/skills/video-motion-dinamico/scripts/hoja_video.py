# python3 hoja_video.py video.mp4 carpeta_salida [fps=2]  → láminas 5x8 de fotogramas del vídeo ya renderizado (revisión fotograma a fotograma)
import sys, subprocess, pathlib, glob
from PIL import Image, ImageDraw
v, o = sys.argv[1], pathlib.Path(sys.argv[2]); fps = float(sys.argv[3]) if len(sys.argv) > 3 else 2
fr = o / "fr"; fr.mkdir(parents=True, exist_ok=True)   # carpeta PROPIA: nunca reutilizar una que ya exista con otro contenido
subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"fps={fps},scale=384:-2", str(fr / "%04d.jpg")], check=True)
fs = sorted(glob.glob(str(fr / "*.jpg"))); w, h = Image.open(fs[0]).size
for s in range(0, len(fs), 40):
    sh = Image.new("RGB", (w * 5, h * 8)); d = ImageDraw.Draw(sh)
    for i, f in enumerate(fs[s:s + 40]):
        x, y = (i % 5) * w, (i // 5) * h; sh.paste(Image.open(f), (x, y)); d.rectangle([x, y, x + 50, y + 16], fill="black"); d.text((x + 3, y + 2), f"{(s + i) / fps:.1f}", fill="yellow")
    sh.save(o / f"hoja{s // 40}.jpg", quality=80)
for f in fs: pathlib.Path(f).unlink()
fr.rmdir(); print("láminas en", o)
