// Base común de los anuncios cortos (1080×1920). Cada anuncio define su CSS, su HTML y su timeline.
window.$ = (s) => document.querySelector(s);
window.$$ = (s) => [...document.querySelectorAll(s)];
// Texto por líneas con máscara: <span class="ln"><span>…</span></span>
window.up = (sel, d = .7, st = .09, ease = 'expo.out') => gsap.fromTo(`${sel} .ln>span`, { yPercent: 160, skewY: 3 }, { yPercent: 0, skewY: 0, duration: d, ease, stagger: st });
window.out = (sel, d = .4) => gsap.to(`${sel} .ln>span`, { yPercent: -160, duration: d, ease: 'power3.in', stagger: .04 });
// Grano determinista sobre un canvas
window.grano = (id, alpha = .06) => {
  const c = document.getElementById(id); c.width = c.height = 420; const x = c.getContext('2d'), d = x.createImageData(420, 420); let s = 9;
  for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); c.style.opacity = alpha;
};
// Cierra el anuncio: seek determinista para render.py y espera de imágenes.
window.montar = (tl, act, dur) => {
  tl.set({}, {}, dur);
  if (act) tl.eventCallback('onUpdate', () => act.update(tl.time()));
  window.__dur = tl.duration();
  window.seek = (t) => { tl.seek(t, false); if (act) act.update(t); return true; };
  window.ready = () => Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; })));
  tl.seek(0); if (act) act.update(0);
};
