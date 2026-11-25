# python3 capturar_demo.py tomas.json  → capturas anonimizadas de demos CSL (*.2-25-0-183.sslip.io). tomas.json: [{"n":"nombre","h":"subdominio","r":"#/ruta","m":1 (móvil, opcional)}]. Añadir al dict T los nombres del lead de cada demo antes de capturar.
import sys, json, re
from playwright.sync_api import sync_playwright
D = "https://{}.2-25-0-183.sslip.io/"
T = {  # subdominio de la demo → textos del lead que hay que tapar (empresa, persona de contacto, ciudad, programas de terceros)
 "ejemplo-demo": ["Empresa Ejemplo S.L.", "EMPRESA EJEMPLO", "Nombre Apellido"],
}
JS = r"""(terms) => {
 const rep = (s) => { s = s.split('Telematel').join('Excel').split('TELEMATEL').join('EXCEL'); for (const t of terms) s = s.split(t).join(t === t.toUpperCase() && t.length > 3 ? 'TU EMPRESA' : (/^[A-ZÁÉÍÓÚ][a-záéíóú]+ [A-ZÁÉÍÓÚ]/.test(t) && !/S\.?L|Espacios|Ibérica|Iberica|Distribuci|Construcciones|Puertas|Instalaciones|Solutions/.test(t) ? 'Oficina' : 'Tu Empresa'));
   s = s.replace(/\b[6789]\d{2}[ .]?\d{3}[ .]?\d{3}\b/g, '900 000 000').replace(/\b[6789]\d{2}[ .]\d{2}[ .]\d{2}[ .]\d{2}\b/g, '900 000 000');
   s = s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, 'hola@tuempresa.es').replace(/\b[A-HJ-NP-SUVW]-?\d{7}[0-9A-J]\b/g, 'B00000000'); return s; };
 const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = rep(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
 document.querySelectorAll('input,textarea').forEach(i => { if (i.value) i.value = rep(i.value); if (i.placeholder) i.placeholder = rep(i.placeholder); });
 document.title = 'Demo';
 document.querySelectorAll('img,svg image').forEach(i => { const r = i.getBoundingClientRect(); const s = (i.getAttribute('src')||i.getAttribute('href')||'').toLowerCase();
   if (s.includes('logo') || i.closest('aside,header,nav,.logo,.brand,.sidebar') ) { const b = document.createElement('div'); b.textContent = 'TU EMPRESA'; b.style.cssText = `width:${Math.max(r.width,40)}px;height:${Math.max(r.height,20)}px;display:flex;align-items:center;justify-content:${r.width>90?'flex-start':'center'};font:800 ${Math.max(12,Math.min(22,r.height*.35))}px/1 system-ui;letter-spacing:.06em;color:inherit`; i.replaceWith(b); } });
}"""
shots = json.load(open(sys.argv[1]))
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in shots:
        name, host, route = s["n"], s["h"], s["r"]; mob = s.get("m")
        pg = b.new_page(viewport={"width": 390, "height": 844} if mob else {"width": 1600, "height": 1000}, device_scale_factor=3 if mob else 1.2, is_mobile=bool(mob), has_touch=bool(mob))
        try:
            pg.goto(D.format(host) + route, wait_until="networkidle", timeout=40000); pg.wait_for_timeout(s.get("w", 1800))
            for c in s.get("click", []): pg.click(c, timeout=5000); pg.wait_for_timeout(1200)
            pg.evaluate(JS, T.get(host, [])); pg.wait_for_timeout(200)
            pg.screenshot(path=f"{name}.jpg", type="jpeg", quality=90, full_page=False); print("ok", name, pg.url)
        except Exception as e: print("ERR", name, str(e)[:200])
        pg.close()
    b.close()
