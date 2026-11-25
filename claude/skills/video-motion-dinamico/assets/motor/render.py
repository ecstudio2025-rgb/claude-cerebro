# Render determinista: seek del timeline de GSAP por fotograma y pipe a ffmpeg.
import subprocess, sys, pathlib, os
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); out = sys.argv[3]
start = float(sys.argv[4]) if len(sys.argv) > 4 else 0; end = float(sys.argv[5]) if len(sys.argv) > 5 else float(os.environ.get("DUR", 60))
FPS = int(os.environ.get("FPS", 30)); base = pathlib.Path(__file__).parent.resolve()
HTML = os.environ.get("HTML", "anuncio.html")
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu-vsync", "--force-color-profile=srgb", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    pg.set_default_timeout(int(os.environ.get("TIMEOUT", 20000)))
    pg.goto(((os.environ["BASEURL"] + "/" + HTML) if os.environ.get("BASEURL") else (base / HTML).as_uri()) + ("#" + os.environ["VOZ"] if os.environ.get("VOZ") else "")); pg.wait_for_function("window.seek"); pg.evaluate("document.fonts.ready"); pg.evaluate("window.ready ? window.ready() : 1")
    n0, n1 = int(start * FPS), int(end * FPS)
    for f in range(n0, n1):
        pg.evaluate(f"window.seek({f / FPS})")
        ff.stdin.write(pg.screenshot(type="jpeg", quality=95))
        if f % 150 == 0: print(f"{f/FPS:.0f}s", flush=True)
    b.close()
ff.stdin.close(); ff.wait(); print("ok", out)
