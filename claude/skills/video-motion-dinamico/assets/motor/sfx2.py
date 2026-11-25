# python3 sfx2.py pagina.html DUR salida.wav  (sfx.py + más tipos, para 07–21)   → sintetiza window.SFX = [[t, 'tipo', ganancia?], ...] (sin muestras)
import sys, wave, pathlib, json, os, numpy as np
from playwright.sync_api import sync_playwright
html, T, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.set_default_timeout(150000); pg.goto(os.environ.get('BASEURL', 'http://127.0.0.1:8792') + '/' + html); pg.wait_for_function("window.seek"); lst = pg.evaluate("window.SFX || []"); b.close()
SR = 48000; n = int(SR * T); L = np.zeros(n); R = np.zeros(n); rng = np.random.default_rng(5)
BASE = os.environ.get('BASEURL', 'http://127.0.0.1:8792')
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, a):  # paso bajo de un polo
    y = np.empty_like(x); acc = 0.
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y
def hp(x, a): return x - lp(x, a)
def env(t, att, dec): return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t * dec)
def S(kind):
    if kind == "whoosh":
        t = tt(.45); x = rng.uniform(-1, 1, len(t)); sweep = np.linspace(.02, .35, len(t)) ** 1.5
        y = np.empty_like(x); acc = 0.
        for i, v in enumerate(x): acc += sweep[i] * (v - acc); y[i] = acc
        return y * np.sin(np.pi * t / t[-1]) ** 2 * 2.2, True
    if kind == "swoosh":    # texto que entra: breve y agudo
        t = tt(.2); x = hp(rng.uniform(-1, 1, len(t)), .3); return x * np.sin(np.pi * t / t[-1]) ** 3 * .6, True
    if kind == "click":
        t = tt(.03); return (np.sin(2*np.pi*2400*t) * .6 + rng.uniform(-1, 1, len(t)) * .4) * np.exp(-t * 260), False
    if kind == "tap":
        t = tt(.06); return np.sin(2*np.pi*(900 - 400*t/t[-1])*t) * np.exp(-t * 70), False
    if kind == "pop":
        t = tt(.12); f = 520 + 900 * np.exp(-t * 60); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .002, 30), False
    if kind == "tick":
        t = tt(.02); return np.sin(2*np.pi*3800*t) * np.exp(-t * 400) * .7, False
    if kind == "riser":
        t = tt(1.2); f = 200 * 2 ** (t * 3); x = np.sin(2*np.pi*np.cumsum(f)/SR) * .35 + hp(rng.uniform(-1, 1, len(t)), .5) * .3
        return x * (t / t[-1]) ** 2, True
    if kind == "impact":
        t = tt(1.1); f = 36 + 90 * np.exp(-t * 18); return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 3.2) + lp(rng.uniform(-1, 1, len(t)), .08) * np.exp(-t * 14) * .8), False
    if kind == "drop":
        t = tt(.9); f = 70 * np.exp(-t * 2.2) + 28; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .01, 3.5) * 1.2, False
    if kind == "ding":
        t = tt(1.2); return sum(np.sin(2*np.pi*f*t) * a for f, a in ((1318.5, .5), (1975.5, .25), (2637, .12))) * env(t, .002, 4.5), False
    if kind == "stamp":
        t = tt(.35); return (lp(rng.uniform(-1, 1, len(t)), .25) * np.exp(-t * 30) * 1.3 + np.sin(2*np.pi*95*t) * np.exp(-t * 16)), False
    if kind == "scribble":
        t = tt(1.1); x = hp(rng.uniform(-1, 1, len(t)), .25); am = .5 + .5 * np.sin(2*np.pi*7*t) ** 2
        return x * am * np.sin(np.pi * t / t[-1]) * .35, True
    if kind == "notif":
        t = tt(.5); return (np.sin(2*np.pi*880*t) * env(t, .002, 12) + np.sin(2*np.pi*1320*np.maximum(t - .09, 0)) * env(np.maximum(t - .09, 0), .002, 10) * (t > .09)) * .6, False
    if kind == "cash":
        t = tt(.6); return (sum(np.sin(2*np.pi*f*t) for f in (2093, 2637, 3136)) / 3 * env(t, .002, 7) + hp(rng.uniform(-1, 1, len(t)), .4) * np.exp(-t * 40) * .5), False
    if kind == "paper":
        t = tt(.25); return hp(rng.uniform(-1, 1, len(t)), .15) * np.exp(-t * 14) * (1 + .5 * np.sin(2*np.pi*40*t)) * .5, False
    if kind == "glitch":
        t = tt(.18); sq = np.sign(np.sin(2*np.pi*np.repeat(rng.uniform(80, 900, 9), int(len(t)/9)+1)[:len(t)]*t)); return (sq * .5 + rng.uniform(-1, 1, len(t)) * .3) * (np.sin(2*np.pi*23*t) > -.3) * .55, True
    if kind == "zap":
        t = tt(.25); f = 2400 * np.exp(-t * 14) + 180; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .001, 12) * .6, False
    if kind == "thud":
        t = tt(.4); f = 60 + 60 * np.exp(-t * 30); return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 11) + lp(rng.uniform(-1, 1, len(t)), .12) * np.exp(-t * 40) * .6) * 1.1, False
    if kind == "clack":
        t = tt(.09); return (hp(rng.uniform(-1, 1, len(t)), .5) * np.exp(-t * 90) + np.sin(2*np.pi*1650*t) * np.exp(-t * 60) * .5) * .9, False
    if kind == "lock":
        t = tt(.5); a = hp(rng.uniform(-1, 1, len(t)), .45) * (np.exp(-t * 60) + np.exp(-np.maximum(t - .18, 0) * 70) * (t > .18) * 1.2)
        return (a + np.sin(2*np.pi*420*t) * np.exp(-np.maximum(t-.18,0) * 25) * (t > .18) * .5) * .8, False
    if kind == "bubble":
        t = tt(.16); f = 300 + 1500 * t / t[-1]; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .003, 22) * .7, False
    if kind == "type":
        out = np.zeros(int(.5 * SR))
        for k in range(7):
            s0 = int((k * .07 + (k % 3) * .008) * SR); tk = tt(.025); c = hp(rng.uniform(-1, 1, len(tk)), .6) * np.exp(-tk * 300) * .6; out[s0:s0 + len(c)] += c
        return out, False
    if kind == "snap":
        t = tt(.06); return hp(rng.uniform(-1, 1, len(t)), .7) * np.exp(-t * 120) * 1.3, False
    if kind == "boing":
        t = tt(.45); f = 220 + 120 * np.sin(2*np.pi*9*t) * np.exp(-t * 5); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .002, 6) * .6, False
    if kind == "sub":
        t = tt(1.4); f = 48 * np.exp(-t * .9) + 22; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(t, .005, 2.6) * 1.3, False
    if kind == "shimmer":
        t = tt(1.0); return sum(np.sin(2*np.pi*f*t + k) * (.5 + .5*np.sin(2*np.pi*(5+k)*t)) for k, f in enumerate((1568, 2093, 2637, 3136))) / 4 * np.sin(np.pi * t / t[-1]) * .5, True
    if kind == "rev":
        t = tt(.8); x = lp(rng.uniform(-1, 1, len(t)), .15) + np.sin(2*np.pi*110*t) * .5; return x * (t / t[-1]) ** 3 * 1.1, True
    if kind == "beep":
        t = tt(.12); return np.sign(np.sin(2*np.pi*1200*t)) * env(t, .002, 30) * .25, False
    if kind == "coin":
        t = tt(.5); return (np.sin(2*np.pi*988*t) * (t < .07) + np.sin(2*np.pi*1319*t) * (t >= .07)) * env(t, .002, 7) * .45, False
    if kind == "slide":
        t = tt(.35); x = lp(rng.uniform(-1, 1, len(t)), .06); return x * np.sin(np.pi * t / t[-1]) * 1.6, True
    if kind == "hit":
        t = tt(.5); return (lp(rng.uniform(-1, 1, len(t)), .3) * np.exp(-t * 25) + np.sin(2*np.pi*np.cumsum(90 + 200*np.exp(-t*40))/SR) * np.exp(-t * 9)) * 1.1, False
    raise SystemExit("tipo desconocido " + kind)
for it in lst:
    at, kind = it[0], it[1]; g = it[2] if len(it) > 2 else 1.0
    x, stereo = S(kind); s = int(at * SR); e = min(n, s + len(x)); x = x[:e - s] * g * .5
    if stereo: pan = np.linspace(-.6, .6, len(x)); L[s:e] += x * (1 - pan) / 1.4; R[s:e] += x * (1 + pan) / 1.4
    else: L[s:e] += x * .8; R[s:e] += x * .8
st = np.tanh(np.stack([L, R], 1) * 1.2) * .9
with wave.open(out, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok", out, len(lst), "efectos")
