// kit-3d-apple.js · capa 3D estilo keynote de Apple para las escenas de lienzo 2D (25-nov-2026)
// Cada plano 2D se pinta en un búfer y se monta como panel de vidrio en un espacio 3D (three.js):
// cámara en recorrido continuo, paneles que vuelan entre planos, reflejo en el suelo, brillo de borde y barrido especular,
// partículas en capas con desenfoque por distancia (bokeh), estelas de luz en los vuelos y subtítulos cinéticos 3D
// (cada palabra entra desde la cámara con giro, profundidad y estela de desenfoque) dentro de la zona segura.
// Determinista: todo depende de t; render.py hace seek y captura (preserveDrawingBuffer).
// Uso: const r = await window.APPLE3D({...}); montar(tl, { update: r.draw }, DUR);
window.APPLE3D = async (o) => {
  const THREE = window.THREE; const { W, H, S, CA, CB, XA, XB, shot, WD, BL, HL, nrm, DUR } = o;
  const cl = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, p) => a + (b - a) * p, eo = (p) => 1 - Math.pow(1 - cl(p), 3);
  const eio = (p) => { p = cl(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }, rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
  const PW = innerWidth, PH = innerHeight;
  // lienzos: WebGL + capa final (viñeta, grano, destello)
  const gl = document.createElement('canvas'); gl.width = PW; gl.height = PH; gl.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(gl);
  const fx = document.createElement('canvas'); fx.width = PW; fx.height = PH; fx.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(fx); const FX = fx.getContext('2d');
  document.getElementById('cv').style.display = 'none';
  const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(PW, PH, false); R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#04060a'); scene.fog = new THREE.Fog('#04060a', 7, 22);
  const FOV = 30, cam = new THREE.PerspectiveCamera(FOV, PW / PH, .05, 80); scene.add(cam);
  const cvTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  // panel de vidrio: tamaño en unidades (1 = 1000 px de diseño)
  const PWU = W / 1000, PHU = H / 1000, RAD = 46 / 1000;
  const roundAlpha = cvTex(mk(512, Math.round(512 * H / W), (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, w * RAD / PWU); c.fill(); }));
  const sheenTex = cvTex(mk(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(.38, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(.62, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
  const softTex = cvTex(mk(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }));
  const reflTex = cvTex(mk(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#666'); g.addColorStop(.55, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
  const TA = cvTex(CA), TB = cvTex(CB);
  function panel(tex) {
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(PWU * 1.018, PHU * 1.012), new THREE.MeshBasicMaterial({ color: '#8fb8ff', transparent: true, opacity: .22, alphaMap: roundAlpha, blending: THREE.AdditiveBlending, depthWrite: false })); back.position.z = -.004;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(PWU, PHU), new THREE.MeshBasicMaterial({ map: tex, alphaMap: roundAlpha, transparent: true }));
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(PWU, PHU), new THREE.MeshBasicMaterial({ map: sheenTex, alphaMap: roundAlpha, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false })); sheen.position.z = .003;
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(PWU, PHU), new THREE.MeshBasicMaterial({ map: tex, alphaMap: reflTex, transparent: true, opacity: .32, depthWrite: false })); refl.scale.y = -1; refl.position.y = -PHU - .03;
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(PWU * 1.6, PHU * .25), new THREE.MeshBasicMaterial({ map: softTex, color: '#000', transparent: true, opacity: .8, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -PHU / 2 - .02, .1);
    g.add(back, face, sheen, refl, shadow); g.userData = { face, sheen, refl, back, shadow }; scene.add(g); return g; }
  const PA = panel(TA), PB = panel(TB);
  const setOp = (g, a) => { const u = g.userData; u.face.material.opacity = a; u.refl.material.opacity = .32 * a; u.back.material.opacity = .22 * a; u.shadow.material.opacity = .8 * a; u.sheen.material.opacity = .07 * a; g.visible = a > .002; };
  // suelo con retícula que se desvanece
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: cvTex(mk(1024, 1024, (c, w) => { c.strokeStyle = 'rgba(124,176,255,.55)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,6,10,1)'); c.fillStyle = g; c.fillRect(0, 0, w, w); })), transparent: true, opacity: .32, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -PHU / 2 - .035; scene.add(floor);
  // halo de color detrás del panel (azul, ámbar en el caos, granate con el proveedor)
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: softTex, color: '#2b6cff', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); halo.position.z = -3.5; scene.add(halo);
  // partículas en capas (las cercanas grandes y desenfocadas: profundidad de campo)
  const NP = 170, parts = []; for (let i = 0; i < NP; i++) { const z = lerp(-14, 3.2, Math.pow(rnd(i, 61), .8)), near = z > 1.8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex, color: rnd(i, 62) > .7 ? '#ffffff' : '#7cb0ff', transparent: true, opacity: near ? .1 : .5, blending: THREE.AdditiveBlending, depthWrite: false }));
    const s = near ? .25 + rnd(i, 63) * .35 : .02 + rnd(i, 64) * .05; m.scale.set(s, s, 1); m.userData = { x: (rnd(i, 65) - .5) * 14, y: (rnd(i, 66) - .5) * 9, z, v: .05 + rnd(i, 67) * .12, ph: rnd(i, 68) * 6.28 }; scene.add(m); parts.push(m); }
  // estelas de luz para los vuelos entre planos
  const NS = 46, streaks = []; for (let i = 0; i < NS; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex, color: i % 3 ? '#9cc3ff' : '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.userData = { a: rnd(i, 71) * 6.283, r: .9 + rnd(i, 72) * 3.2, o: rnd(i, 73) }; scene.add(m); streaks.push(m); }
  // ── subtítulos 3D: una malla por palabra (+2 estelas), ancladas a la cámara dentro de la zona segura ──
  const SUB = new THREE.Group(); SUB.renderOrder = 50; cam.add(SUB); /* renderOrder de grupo: subtítulos siempre encima de los paneles */ const DZ = 3.0, VH = 2 * DZ * Math.tan(FOV * Math.PI / 360), PX = VH / H; SUB.position.z = -DZ;
  const mc = document.createElement('canvas').getContext('2d');
  const tmAt = (t) => { let k = 0; while (k + 1 < S.length && S[k + 1].t0 <= t) k++; let tm = S[k].tm; if (typeof tm === 'function') tm = tm(t); return tm; };
  const Z = o.zonas || { c0: -1, c1: -1, r: -1, n0: -1, n1: -1 }; const accent = (t) => t > Z.c0 && t < Z.c1 ? (t > Z.r ? '#d23a4e' : '#e8b64c') : '#1d4ed8';
  const BLK = BL.map((ws) => {
    const tm0 = tmAt(ws[0].s + .02), sz = tm0 === 'mid' ? 112 : 94, maxW = W - 150; mc.font = `800 ${sz}px M`; mc.letterSpacing = `${-sz * .02}px`; const sp = mc.measureText(' ').width;
    const lines = [[]]; let lw = 0; ws.forEach((w) => { const ww = mc.measureText(w.w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([w, ww]); lw += ww + sp; });
    const lh = sz * 1.14, yc = tm0 === 'mid' ? H * .5 : tm0 === 'hi' ? H * .21 : H * .72, y0 = yc - (lines.length - 1) * lh / 2; const items = [], backs = [];
    lines.forEach((ln, li) => { const tot = ln.reduce((a, [, ww]) => a + ww, 0) + sp * (ln.length - 1); let x = W / 2 - tot / 2; const y = y0 + li * lh;
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(1, lh * 1.06 * PX), new THREE.MeshBasicMaterial({ map: cvTex(mk(256, 64, (c, w, h) => { c.fillStyle = '#0a0d14'; c.beginPath(); c.roundRect(0, 0, w, h, 18); c.fill(); })), transparent: true, opacity: 0, depthWrite: false }));
      bm.userData = { x0: (x - 30 - W / 2) * PX, y: -(y - H / 2) * PX, words: ln.map(([w, ww]) => [w, ww]), sp }; SUB.add(bm); backs.push(bm);
      ln.forEach(([w, ww], j) => { const hl = HL.has(nrm(w.w)), ac = accent(w.s), pad = sz * .18, cw = Math.ceil(ww + pad * 2 + 20), chh = Math.ceil(sz * 1.5);
        const tex = cvTex(mk(cw, chh, (c, cw_, ch_) => { if (hl) { c.fillStyle = ac; c.beginPath(); c.roundRect(10, ch_ * .1, cw_ - 20, ch_ * .8, sz * .2); c.fill(); } c.font = `800 ${sz}px M`; c.letterSpacing = `${-sz * .02}px`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = hl && ac === '#e8b64c' ? '#1a1207' : '#fff'; if (!hl) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; } c.fillText(w.w, cw_ / 2, ch_ * .53); }));
        const geo = new THREE.PlaneGeometry(cw * PX, chh * PX); const ms = [0, 1, 2].map((g) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 10 - g; SUB.add(m); return m; });
        items.push({ w, ms, x: (x + ww / 2 - W / 2) * PX, y: -(y - H / 2) * PX, dir: (j % 2 ? 1 : -1) * (li % 2 ? -1 : 1) }); x += ww + sp; }); });
    return { ws, items, backs, end: 0 }; });
  BLK.forEach((b, k) => { b.end = BLK[k + 1] ? BLK[k + 1].ws[0].s - .06 : 999; });
  function wordPose(it, t, end) { // pose de una palabra en el instante t
    const p = (t - (it.w.s - .07)) / .3; if (p <= 0) return null; const e = eo(p), q = cl((t - end) / .2), d = it.dir;
    return { x: it.x + (1 - e) * .22 * d, y: it.y - (1 - e) * .1 + q * .18, z: (1 - e) * 1.05 - q * .6, ry: (1 - e) * -.85 * d, rx: (1 - e) * .38 - q * .55, rz: (1 - e) * .08 * d, op: cl(p * 2.4) * (1 - cl(q * 1.6)), s: 1 + (1 - e) * .12 }; }
  function subs(t) {
    SUB.children.forEach((m) => { m.visible = false; }); const tm = tmAt(t); if (tm === 'off') return;
    let k = -1; BLK.forEach((b, j) => { if (b.ws[0].s - .07 <= t) k = j; }); if (k < 0) return; const b = BLK[k]; if (t > b.ws[b.ws.length - 1].e + .9 && t < b.end) return;
    SUB.rotation.set(Math.cos(t * .4) * .035, Math.sin(t * .5) * .06, 0); SUB.position.x = -Math.sin(t * .23) * .05;
    b.items.forEach((it) => { it.ms.forEach((m, g) => { const P = wordPose(it, t - g * .035, b.end); if (!P || P.op <= 0) return; m.visible = true; m.position.set(P.x, P.y, P.z + .002 * (3 - g)); m.rotation.set(P.rx, P.ry, P.rz); m.scale.setScalar(P.s); m.material.opacity = P.op * [1, .2, .08][g]; }); });
    b.backs.forEach((bm) => { const U = bm.userData; let vis = 0, first = 99; U.words.forEach(([w, ww], j) => { if (t >= w.s + .08) { vis += ww + (j ? U.sp : 0); first = Math.min(first, w.s); } }); if (!vis) return;
      const op = cl((t - first + .07) / .15) * (1 - cl((t - b.end) / .2)); bm.visible = op > 0; bm.material.opacity = .62 * op; const wu = (vis + 60) * PX; bm.scale.x = wu; bm.position.set(U.x0 + wu / 2, U.y, -.06); }); }
  // ── capa HUD (gancho del anuncio) como placa de vidrio cercana a cámara ──
  const hc = document.createElement('canvas'); hc.width = PW; hc.height = PH; const HT = cvTex(hc), HX = hc.getContext('2d');
  const hud = new THREE.Mesh(new THREE.PlaneGeometry(VH * W / H * (2.9 / DZ), VH * (2.9 / DZ)), new THREE.MeshBasicMaterial({ map: HT, transparent: true, depthWrite: false })); hud.position.z = -2.9; hud.renderOrder = 20; cam.add(hud);
  // ── recorrido de cámara y vuelos ──
  const D3T = .55; const camAt = (t) => ({ x: Math.sin(t * .23) * .42 + Math.sin(t * .61) * .06, y: .1 + Math.cos(t * .19) * .2, z: 3.95 + Math.sin(t * .13) * .15 });
  const restPose = (g, t, k) => { g.position.set(0, 0, 0); g.rotation.set(-.045 + Math.cos(t * .3 + k) * .035, Math.sin(t * .35 + k * 1.7) * .11, 0); g.scale.setScalar(1); };
  const varOf = (s, k) => s.tr === 'zoom' ? 1 : s.tr === 'glitch' ? 2 : s.tr === 'flash' || s.tr === 'mask' ? 3 : s.tr === 'fade' ? 4 : 0;
  function draw(t) {
    let k = 0; while (k + 1 < S.length && S[k + 1].t0 <= t) k++; const s = S[k], fly = s.tr !== 'cut' && k > 0 ? (t - s.t0) / D3T : 1;
    shot(XA, k, t); TA.needsUpdate = true; restPose(PA, t, k); setOp(PA, 1);
    const c = camAt(t); cam.position.set(c.x, c.y, c.z); cam.lookAt(c.x * .25, 0, 0); cam.rotation.z += Math.sin(t * .27) * .012;
    if (fly < 1) { shot(XB, k - 1, t); TB.needsUpdate = true; restPose(PB, t, k - 1); const e = eio(fly), v = varOf(s, k), d = k % 2 ? 1 : -1;
      if (v === 0) { PB.position.x = -e * 2.6 * d; PB.position.z = -e * 1.4; PB.rotation.y += e * 1.3 * d; PA.position.x = (1 - e) * 2.6 * d; PA.position.z = -(1 - e) * 1.4; PA.rotation.y -= (1 - e) * 1.2 * d; setOp(PB, 1 - e * .8); }
      else if (v === 1) { PB.position.z = e * 3.9; PB.rotation.y += e * .25 * d; setOp(PB, 1 - cl((e - .45) / .4)); PA.position.z = -(1 - e) * 5.5; PA.rotation.y += (1 - e) * .5 * d; setOp(PA, cl(e * 1.6)); }
      else if (v === 2) { PB.position.y = e * 3.2; PB.rotation.x = -e * 1.0; PB.position.z = -e * .8; setOp(PB, 1 - e); PA.position.y = -(1 - e) * 3.2; PA.rotation.x = (1 - e) * .9; }
      else if (v === 3) { PB.position.z = -e * 2.5; PB.rotation.y += e * .6 * d; setOp(PB, 1 - e); PA.position.z = -(1 - e) * 4; PA.scale.setScalar(lerp(.6, 1, e)); setOp(PA, cl(e * 1.4)); }
      else { setOp(PB, 1 - e); setOp(PA, e); PA.position.z = -(1 - e) * .8; }
      } else setOp(PB, 0);
    // estelas de vuelo
    const sw = fly < 1 ? Math.sin(Math.PI * cl(fly)) : 0; streaks.forEach((m, i) => { const u = m.userData, z = ((u.o + t * 2.2) % 1); m.visible = sw > .01; if (!m.visible) return; m.position.set(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r * .8, lerp(-9, 3.5, z)); m.scale.set(.025, .025, 1.6 + z * 2); m.lookAt(cam.position); m.scale.set(.03, 1.2 + z * 1.6, 1); m.rotation.z = u.a + Math.PI / 2; m.material.opacity = .55 * sw * z; });
    // partículas con deriva lenta
    parts.forEach((m) => { const u = m.userData; m.position.set(u.x + Math.sin(t * .2 + u.ph) * .3, ((u.y + t * u.v + 4.5) % 9) - 4.5, u.z); m.lookAt(cam.position); });
    const neg = t > Z.n0 && t < Z.n1, col = t > Z.c0 && t < Z.c1 ? (t > Z.r ? '#8e1b38' : '#b9832a') : neg ? '#0b0f18' : '#2b6cff'; halo.material.color.set(col); halo.material.opacity = (neg ? .05 : .5) + .05 * Math.sin(t * 1.3);
    floor.material.opacity = neg ? .08 : .3; PA.userData.sheen.position.x = PB.userData.sheen.position.x = Math.sin(t * .4) * PWU * .9;
    subs(t);
    if (o.hudOn(t)) { HX.setTransform(1, 0, 0, 1, 0, 0); HX.clearRect(0, 0, PW, PH); o.drawHud(HX, t); HT.needsUpdate = true; hud.visible = true; const a = Math.sin(t * .6) * .03; hud.rotation.set(a * .6, a, 0); } else hud.visible = false;
    R.render(scene, cam);
    FX.setTransform(1, 0, 0, 1, 0, 0); FX.clearRect(0, 0, PW, PH); const v = FX.createRadialGradient(PW / 2, PH / 2, Math.min(PW, PH) * .35, PW / 2, PH / 2, Math.hypot(PW, PH) * .6); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); FX.fillStyle = v; FX.fillRect(0, 0, PW, PH);
    if (o.flash) { const fa = o.flash(t); if (fa > 0) { FX.fillStyle = `rgba(255,255,255,${fa})`; FX.fillRect(0, 0, PW, PH); } }
  }
  return { draw };
};
