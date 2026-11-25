# python3 lamina.py pagina.html ANCHO ALTO "t1,t2,..." salida.jpg [columnas] [#hash]
# Lámina de fotogramas de una escena servida en http://127.0.0.1:8792 (seek determinista), con el tiempo en cada viñeta y los errores JS de la página.
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
html, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ts = [float(x) for x in sys.argv[4].split(",")]; out = sys.argv[5]
cols = int(sys.argv[6]) if len(sys.argv) > 6 else 4; hs = sys.argv[7] if len(sys.argv) > 7 else ""
ims = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"]); pg = b.new_page(viewport={"width": W, "height": H})
    msgs = []; pg.on("pageerror", lambda e: msgs.append(str(e)))
    pg.goto(f"http://127.0.0.1:8792/{html}{hs}")
    try: pg.wait_for_function("window.seek", timeout=30000)
    except Exception: print("la página no arranca:", msgs[:3]); sys.exit(1)
    for t in ts: pg.evaluate(f"window.seek({t})"); ims.append(Image.open(io.BytesIO(pg.screenshot(type="jpeg", quality=80))))
    print("errores", msgs[:5]); b.close()
tw = 480 if W > H else 270; th = int(tw * H / W); rows = (len(ims) + cols - 1) // cols
sh = Image.new("RGB", (tw * cols, th * rows), "black"); d = ImageDraw.Draw(sh)
for i, im in enumerate(ims):
    x, y = (i % cols) * tw, (i // cols) * th; sh.paste(im.resize((tw, th)), (x, y)); d.rectangle([x, y, x + 62, y + 18], fill="black"); d.text((x + 3, y + 3), f"{ts[i]:.2f}", fill="yellow")
sh.save(out, quality=82); print("ok", out)
