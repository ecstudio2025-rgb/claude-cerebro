# Anatomía de la escena (vp01-presentacion.html)

Plantilla viva: `~/Claude/deliverables/anuncio-motion-csl/vp01-presentacion.html`. Copiarla a `vpNN-<slug>.html` y cambiar planos, textos y capturas; el motor (cabecera, utilidades, `capa`, `draw`) se deja igual.

## Lienzo y formatos
- Diseño en 1920×1080 (horizontal) o 1080×1920 (vertical) según el aspecto del viewport: `V = innerHeight > innerWidth`, `W/H` lógicos y `SC = innerWidth / W`. Renderizar a 960×540 da una vista previa 4× más rápida con el mismo encuadre.
- `L(h, v)` elige valor horizontal o vertical. Cada plano debe tener composición propia en vertical (ventanas a ~980 px de ancho, rejillas recolocadas, móvil arriba y tarjeta debajo). No es un recorte.
- `#ad` en la URL activa el modo anuncio de Meta (variable `AD`): subtítulos de 92 px con caja oscura dentro de la zona segura (centro de línea a 0,72·H; nada de texto por encima del 14 % ni por debajo del 80 %), gancho de 0–6,5 s y mensaje bajo el botón del cierre. `render.py` lo recibe con `VOZ=ad`.

## Determinismo
- Todo depende de `t`. Nada de `Date.now()` ni `Math.random()`: usar `rnd(i, k)`.
- Imágenes precargadas con `<img>` en un div oculto y `await` antes de montar; fuentes con `document.fonts.load`.
- `montar(tl, {update: draw}, DUR)` (de `comun.js`) expone `window.seek` para `render.py`.

## Planos
- `plano(t0, fn(lt, t, d), transición, modoTexto)`. `t0` se ancla a palabras de la locución: `T(i) - .1` (índice de `words.json`), para que el corte caiga justo antes de la palabra.
- Transiciones (`TRD`): `whip` .24 s con desenfoque de movimiento, `zoom` .28 s a través, `mask` círculo, `glitch` franjas, `flash`, `fade`, `cut`. Se componen con dos búferes (plano actual y anterior). Alternar tipos; dos cortes secos como mucho y en los momentos de giro.
- Ritmo: un plano nuevo cada 1,5–2,5 s y dentro de cada plano algo que entre o cambie cada 0,5–1 s (pop de iconos con `ap()`/`bk()`, cámara con `cam()`, contadores, barridos `shine`). Ningún tramo quieto > 0,8 s: lo mide `dina.py`.
- Modo de texto por plano: `lo` (abajo), `hi` (arriba), `mid` (centro, frases sueltas), `off` (cuando el plano ya es el texto: cifras, logotipo, cierre) o una función `t => modo`.

## Texto cinético (`capa`)
- Bloques = los `|` del guion. Cada palabra entra en su tiempo real (escala 1,35→1, sube 26 px, 0,16 s). Palabras clave (`HL`) con caja de color detrás: azul de marca; ámbar o rojo en las escenas de problema.
- Montserrat 800, tracking −2 %. Bloques largos pasan a dos líneas solos (`maxW`).

## Piezas disponibles
- `win()` ventana macOS con captura real (recorte `sx, sy, sw, sh`, `gray`, `tint`, `glo`), `phone()`, `laptop()`, `maqueta()` (interfaz que se construye y deja ver la captura real), `malla()` (red de nodos 3D con morph a retícula o a logo), `estela()`, `motas()`, `grid()`, `chip()` (con `ico`), `cifras()`, `hojaMes()`, caos (`hoja`, `factApp`, `chat`, `postit`, `escritorio`).
- `iconos-apple.js` (`window.ICONOS`): `icono(X, x, y, tamaño, {tipo, col, badge})`, `boton()`, `candado()`, `check()`, `sello()`, `nota()`, `glifo()`. Tipos de glifo: euro, persona, personas, caja, grafica, check, calendario, doc, engranaje, telefono, candado, chat, tabla, firma, nota. Colores: azul, verde, naranja, morado, rojo, gris, ambar, cian, oscuro, blanco. Nunca emojis ni dibujo plano: cada icono lleva degradado vertical, brillo superior, borde interior y sombra.
- Logotipo CSL real: `marca()` (path 40×40 de `.logo i` de customsoftlab.com) y `wordmark()`.

## Efectos
- `sfx(t, tipo, ganancia)` en cada golpe; las transiciones sin efecto propio reciben `whoosh`/`glitch` automático. Tipos en `sfx2.py` (whoosh, swoosh, click, tap, pop, tick, riser, impact, drop, ding, stamp, scribble, notif, cash, paper, glitch, zap, thud, clack, lock, type, beep, slide, hit, sub, shimmer, rev, boing).
- En las escenas de caos, notificaciones y teclas amontonadas; antes del giro, `rev` que muere en seco y silencio real.

## Capturas
- Siempre de demos publicadas, capturadas con Playwright y anonimizadas antes de la foto: nombre de la empresa → «Tu Empresa», contacto del lead → «Oficina», logos (`img` en aside/header o con «logo» en la ruta) → texto «TU EMPRESA», teléfonos → 900 000 000, correos y CIF enmascarados, programas de terceros por su nombre (Telematel) → «Excel». Escritorio a 1600×1000 con escala 1,2; móvil a 390×844 con escala 3. Revisar cada captura a ojo: si queda algo raro («Histórico de Tu Empresa»), se arregla el reemplazo y se repite.
- Script de referencia: `~/Claude/deliverables/anuncio-motion-csl/tex/vp01/` y `scripts/capturar_demo.py` de esta skill.
