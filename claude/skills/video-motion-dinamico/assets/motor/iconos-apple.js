// iconos-apple.js · iconos estilo macOS/iOS para lienzo 2D (25-nov-2026, vídeo de presentación CSL)
// Volumen sutil: degradado vertical, brillo superior, borde interior fino y sombra realista en dos capas.
// Todo determinista; cada función recibe el contexto (X) y dibuja centrado en (x, y).
(() => {
  const PAL = { // pares de degradado (arriba, abajo), tipo iOS
    azul: ['#5ea2ff', '#1f5fe0'], verde: ['#5fe08d', '#16a34a'], naranja: ['#ffb44d', '#f07c12'], morado: ['#b78cff', '#7444e6'],
    rojo: ['#ff6b6b', '#d92d3a'], gris: ['#a9b2c2', '#6b7586'], ambar: ['#ffd86b', '#e09a12'], cian: ['#5fd4f0', '#1694c9'], oscuro: ['#3a4252', '#171b24'],
    blanco: ['#ffffff', '#e4e8ef'] };
  const rr = (X, x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };
  function sombra(X, s, k = 1) { X.shadowColor = `rgba(0,0,0,${.38 * k})`; X.shadowBlur = s * .32; X.shadowOffsetY = s * .1; }
  function limpia(X) { X.shadowColor = 'transparent'; X.shadowBlur = 0; X.shadowOffsetY = 0; }
  // glifos tipo SF Symbols en unidad -1..1 (trazo redondeado, relleno blanco)
  function glifo(X, tipo, s, c = '#fff') {
    X.save(); X.scale(s, s); X.fillStyle = c; X.strokeStyle = c; X.lineCap = 'round'; X.lineJoin = 'round'; X.lineWidth = .13;
    X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = s * .06; X.shadowOffsetY = s * .02;
    const P = new Path2D();
    switch (tipo) {
      case 'euro': X.font = '800 1.35px M, -apple-system, sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('€', -.02, .06); break;
      case 'persona': X.beginPath(); X.arc(0, -.32, .3, 0, 7); X.fill(); X.beginPath(); X.ellipse(0, .55, .62, .42, 0, Math.PI, 0); X.fill(); break;
      case 'personas': X.globalAlpha *= .75; X.beginPath(); X.arc(.38, -.28, .22, 0, 7); X.fill(); X.beginPath(); X.ellipse(.42, .5, .42, .32, 0, Math.PI, 0); X.fill(); X.globalAlpha /= .75; X.beginPath(); X.arc(-.12, -.3, .28, 0, 7); X.fill(); X.beginPath(); X.ellipse(-.12, .55, .55, .4, 0, Math.PI, 0); X.fill(); break;
      case 'caja': X.beginPath(); X.moveTo(0, -.7); X.lineTo(.62, -.38); X.lineTo(.62, .38); X.lineTo(0, .7); X.lineTo(-.62, .38); X.lineTo(-.62, -.38); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(-.62, -.38); X.lineTo(0, -.05); X.lineTo(.62, -.38); X.moveTo(0, -.05); X.lineTo(0, .7); X.stroke(); break;
      case 'grafica': [[-.5, .25], [0, -.15], [.5, -.55]].forEach(([x, top]) => { rr(X, x - .17, top, .34, .7 - top, .1); X.fill(); }); break;
      case 'check': X.lineWidth = .2; X.beginPath(); X.moveTo(-.48, .02); X.lineTo(-.12, .38); X.lineTo(.52, -.36); X.stroke(); break;
      case 'calendario': rr(X, -.66, -.55, 1.32, 1.2, .22); X.stroke(); X.beginPath(); X.moveTo(-.66, -.18); X.lineTo(.66, -.18); X.stroke(); X.beginPath(); X.moveTo(-.33, -.75); X.lineTo(-.33, -.45); X.moveTo(.33, -.75); X.lineTo(.33, -.45); X.stroke(); for (let k = 0; k < 6; k++) { X.beginPath(); X.arc(-.36 + (k % 3) * .36, .1 + Math.floor(k / 3) * .28, .07, 0, 7); X.fill(); } break;
      case 'doc': rr(X, -.5, -.7, 1, 1.4, .16); X.stroke(); [-.3, -.05, .2].forEach((y) => { X.beginPath(); X.moveTo(-.25, y); X.lineTo(.25, y); X.stroke(); }); break;
      case 'engranaje': X.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? .52 : .7; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill(); X.globalCompositeOperation = 'destination-out'; X.beginPath(); X.arc(0, 0, .22, 0, 7); X.fill(); X.globalCompositeOperation = 'source-over'; break;
      case 'telefono': X.save(); X.rotate(-.75); X.lineWidth = .26; X.beginPath(); X.arc(0, .05, .5, Math.PI * .2, Math.PI * .8); X.stroke(); [-1, 1].forEach((sd) => { X.save(); X.translate(sd * .5 * Math.cos(Math.PI * .2), .05 + .5 * Math.sin(Math.PI * .2)); X.rotate(sd * .35); rr(X, -.17, -.07, .34, .3, .1); X.fill(); X.restore(); }); X.restore(); break;
      case 'candado': X.lineWidth = .16; X.beginPath(); X.arc(0, -.18, .32, Math.PI, 0); X.lineTo(.32, .05); X.moveTo(-.32, .05); X.lineTo(-.32, -.18); X.stroke(); rr(X, -.55, -.02, 1.1, .8, .16); X.fill(); break;
      case 'chat': rr(X, -.7, -.55, 1.4, 1, .38); X.fill(); X.beginPath(); X.moveTo(-.35, .35); X.lineTo(-.5, .72); X.lineTo(-.05, .42); X.fill(); break;
      case 'tabla': rr(X, -.66, -.55, 1.32, 1.1, .16); X.stroke(); X.beginPath(); X.moveTo(-.66, -.18); X.lineTo(.66, -.18); X.moveTo(-.66, .18); X.lineTo(.66, .18); X.moveTo(-.2, -.55); X.lineTo(-.2, .55); X.stroke(); break;
      case 'firma': X.lineWidth = .12; X.beginPath(); X.moveTo(-.65, .25); X.bezierCurveTo(-.4, -.5, -.2, .5, 0, 0); X.bezierCurveTo(.15, -.35, .3, .3, .62, -.1); X.stroke(); X.beginPath(); X.moveTo(-.65, .55); X.lineTo(.65, .55); X.globalAlpha *= .6; X.stroke(); break;
      case 'nota': X.lineWidth = .12; [-.35, -.05, .25].forEach((y) => { X.beginPath(); X.moveTo(-.45, y); X.lineTo(.45, y); X.stroke(); }); break;
    }
    X.restore(); }
  // icono de app: cuadrado de esquinas continuas con degradado, brillo y sombra
  function icono(X, x, y, s, { tipo = 'check', col = 'azul', al = 1, sc = 1, rot = 0, badge = 0 } = {}) {
    if (al <= 0 || sc <= 0) return; const [c1, c2] = PAL[col] || PAL.azul; X.save(); X.globalAlpha *= al; X.translate(x, y); X.rotate(rot); X.scale(sc, sc);
    const h = s / 2, r = s * .225; sombra(X, s); const g = X.createLinearGradient(0, -h, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = g; rr(X, -h, -h, s, s, r); X.fill(); limpia(X);
    const b = X.createLinearGradient(0, -h, 0, 0); b.addColorStop(0, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = b; rr(X, -h, -h, s, s * .55, [r, r, 0, 0]); X.fill();
    X.strokeStyle = 'rgba(255,255,255,.22)'; X.lineWidth = Math.max(1, s * .012); rr(X, -h + .5, -h + .5, s - 1, s - 1, r); X.stroke();
    glifo(X, tipo, s * .3, col === 'blanco' ? '#1f2937' : '#fff');
    if (badge) { const bx = h - s * .04, by = -h + s * .04, br = s * .17; sombra(X, s * .5); X.fillStyle = PAL.rojo[1]; X.beginPath(); X.arc(bx, by, br, 0, 7); X.fill(); limpia(X); X.fillStyle = '#fff'; X.font = `700 ${br * 1.2}px M`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(badge), bx, by + 1); }
    X.restore(); }
  // botón circular (llamada, cerrar…) con el mismo acabado
  function boton(X, x, y, r, { tipo = 'telefono', col = 'verde', al = 1, sc = 1, tachado = 0 } = {}) {
    if (al <= 0 || sc <= 0) return; const [c1, c2] = PAL[col]; X.save(); X.globalAlpha *= al; X.translate(x, y); X.scale(sc, sc); sombra(X, r * 2);
    const g = X.createLinearGradient(0, -r, 0, r); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); limpia(X);
    const b = X.createRadialGradient(0, -r * .6, 0, 0, -r * .6, r); b.addColorStop(0, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = b; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill();
    glifo(X, tipo, r * .55);
    if (tachado > 0) { X.lineCap = 'round'; X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = r * .2; X.beginPath(); X.moveTo(-r * .62, -r * .62); X.lineTo(-r * .62 + r * 1.24 * tachado, -r * .62 + r * 1.24 * tachado); X.stroke(); X.strokeStyle = '#fff'; X.lineWidth = r * .12; X.stroke(); }
    X.restore(); }
  // candado con cuerpo de metal pintado y arco cromado
  function candado(X, x, y, s, { open = 0, al = 1, col = 'ambar', sc = 1, rot = 0 } = {}) {
    if (al <= 0 || sc <= 0) return; const [c1, c2] = PAL[col]; X.save(); X.globalAlpha *= al; X.translate(x, y); X.rotate(rot); X.scale(s * sc / 100, s * sc / 100);
    const lift = open * 46; const cg = X.createLinearGradient(-50, 0, 50, 0); cg.addColorStop(0, '#8d95a3'); cg.addColorStop(.35, '#f4f6fa'); cg.addColorStop(.6, '#b9c0cc'); cg.addColorStop(1, '#6e7684');
    X.lineWidth = 22; X.strokeStyle = cg; X.lineCap = 'round'; X.beginPath(); X.moveTo(-42, -10); X.lineTo(-42, -60 - lift); X.arc(0, -60 - lift, 42, Math.PI, 0); if (open < .05) X.lineTo(42, -10); else X.lineTo(42, -60 - lift + 20); X.stroke();
    X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 50; X.shadowOffsetY = 22; const g = X.createLinearGradient(0, -20, 0, 110); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = g; rr(X, -80, -20, 160, 130, 30); X.fill(); limpia(X);
    const b = X.createLinearGradient(0, -20, 0, 40); b.addColorStop(0, 'rgba(255,255,255,.45)'); b.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = b; rr(X, -80, -20, 160, 64, [30, 30, 0, 0]); X.fill();
    X.strokeStyle = 'rgba(255,255,255,.3)'; X.lineWidth = 2; rr(X, -79, -19, 158, 128, 29); X.stroke();
    const k = X.createLinearGradient(0, 18, 0, 78); k.addColorStop(0, 'rgba(0,0,0,.55)'); k.addColorStop(1, 'rgba(0,0,0,.3)'); X.fillStyle = k; X.beginPath(); X.arc(0, 34, 15, 0, 7); X.fill(); rr(X, -6, 38, 12, 34, 6); X.fill(); X.restore(); }
  // insignia redonda con check (iOS)
  function check(X, x, y, r, p, col = 'verde') { if (p <= 0) return; const [c1, c2] = PAL[col]; const e = (q) => { q = Math.max(0, Math.min(1, q)); const c = 1.9; return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2); };
    X.save(); X.translate(x, y); const rr_ = r * e(p / .5); sombra(X, rr_ * 2); const g = X.createLinearGradient(0, -rr_, 0, rr_); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = g; X.beginPath(); X.arc(0, 0, Math.max(0, rr_), 0, 7); X.fill(); limpia(X);
    const b = X.createRadialGradient(0, -rr_ * .6, 0, 0, -rr_ * .6, rr_); b.addColorStop(0, 'rgba(255,255,255,.4)'); b.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = b; X.beginPath(); X.arc(0, 0, Math.max(0, rr_), 0, 7); X.fill();
    const q = Math.max(0, Math.min(1, (p - .35) / .5)); if (q > 0) { X.strokeStyle = '#fff'; X.lineWidth = r * .2; X.lineCap = 'round'; X.lineJoin = 'round'; X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 6; X.beginPath(); X.moveTo(-r * .42, 0); const m = [-r * .1, r * .32], f = [r * .46, -r * .34]; if (q < .4) X.lineTo(-r * .42 + (m[0] + r * .42) * q / .4, m[1] * q / .4); else { X.lineTo(m[0], m[1]); X.lineTo(m[0] + (f[0] - m[0]) * (q - .4) / .6, m[1] + (f[1] - m[1]) * (q - .4) / .6); } X.stroke(); }
    X.restore(); }
  // sello de garantía con relieve
  function sello(X, x, y, s, { al = 1, sc = 1, rot = -.25, txt = 'GARANTÍA' } = {}) { if (al <= 0 || sc <= 0) return; X.save(); X.globalAlpha *= al; X.translate(x, y); X.rotate(rot); X.scale(sc * s / 140, sc * s / 140); sombra(X, 200);
    const g = X.createLinearGradient(0, -142, 0, 142); g.addColorStop(0, '#34d17a'); g.addColorStop(1, '#0f7a3c'); X.fillStyle = g; X.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = i % 2 ? 130 : 142; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill(); limpia(X);
    const b = X.createLinearGradient(0, -130, 0, 0); b.addColorStop(0, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = b; X.beginPath(); X.arc(0, 0, 128, Math.PI, 0); X.fill();
    X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 4; X.beginPath(); X.arc(0, 0, 108, 0, 7); X.stroke(); X.fillStyle = '#fff'; X.font = '800 34px M'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 6; X.fillText(txt, 0, -14); X.translate(0, 40); glifo(X, 'check', 26); X.restore(); }
  // nota adhesiva con degradado, esquina levantada y sombra de contacto
  function nota(X, x, y, rot, s, t, c = '#ffd84d', al = 1) { if (al <= 0 || s <= 0) return; X.save(); X.globalAlpha *= al; X.translate(x, y); X.rotate(rot); X.scale(s, s);
        const g = X.createLinearGradient(0, -90, 0, 90); g.addColorStop(0, c); g.addColorStop(1, shade(c, -.12)); X.fillStyle = g; X.shadowColor = 'rgba(0,0,0,.42)'; X.shadowBlur = 26; X.shadowOffsetX = 4; X.shadowOffsetY = 12; X.beginPath(); X.moveTo(-90, -90); X.lineTo(90, -90); X.lineTo(90, 66); X.quadraticCurveTo(70, 84, 60, 90); X.lineTo(-90, 90); X.closePath(); X.fill(); X.shadowColor = 'transparent'; X.shadowOffsetX = 0; X.shadowOffsetY = 0; X.shadowBlur = 0;
    const f = X.createLinearGradient(60, 66, 90, 90); f.addColorStop(0, shade(c, -.28)); f.addColorStop(1, shade(c, .15)); X.fillStyle = f; X.beginPath(); X.moveTo(90, 66); X.quadraticCurveTo(70, 84, 60, 90); X.quadraticCurveTo(70, 70, 90, 66); X.fill();
    X.fillStyle = 'rgba(255,255,255,.18)'; X.fillRect(-90, -90, 180, 22);
    X.font = '600 25px "Marker Felt","Noteworthy",cursive'; X.fillStyle = '#2b2b2b'; X.textAlign = 'center'; X.textBaseline = 'middle'; t.split('\n').forEach((l, k, a) => X.fillText(l, 0, (k - (a.length - 1) / 2) * 32 + 4)); X.restore(); }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; }
  window.ICONOS = { PAL, icono, glifo, boton, candado, check, sello, nota, shade };
})();
