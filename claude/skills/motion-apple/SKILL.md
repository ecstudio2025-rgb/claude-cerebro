---
name: motion-apple
description: Anuncio vertical 9:16 en motion graphics estilo keynote de Apple con dispositivos 3D realistas (portátil, móvil y tablet en Three.js con luz de estudio, reflejos y sombra sobre blanco) que llevan capturas reales del programa en pantalla, titulares grandes que entran palabra a palabra al ritmo de la voz (desenfoque a nítido, sin cajas) y animaciones de producto en vez de stickers. Es el sistema del anuncio CSL «Eso ha cambiado» (vp03-apple.html, 26-nov-2026). Úsala cuando Diego pida «motion Apple», «estilo Apple», «como los anuncios de Apple», «más 3D y realista», o rehacer en limpio un anuncio con locución que ya existe.
---

# Motion Apple (anuncio vertical con voz, 3D realista sobre blanco)

Todo vive en `~/Claude/deliverables/anuncio-motion-csl/`. **Trabaja dentro de esa carpeta y reutiliza las piezas, no las copies.** Referencia viva y versión aprobada por Diego (26-nov, v9 «está perfecto»): **`vp04-apple.html`** (+ `vp03-voz.py`, `HTML=vp04-apple.html ./vp03-final.sh salida.mp4`). `vp03-apple.html` es la versión anterior sin ejemplos 3D. Salida en `~/Claude/docs/video-presentacion-csl/anuncio-meta/` o la carpeta que toque.

## Lo que Diego quiere y lo que rechazó (26-nov-2026)
- SÍ: blancos, 3D realista, dispositivos que se mueven y giran, cámara siempre en movimiento, un plano o movimiento por frase, ritmo rápido (voz a 1,1×), titulares grandes estilo Apple, iconos de línea finos en azul.
- NO: panel o recuadro flotando con fondo oscuro detrás (el modo `#3d` de `kit-3d-apple.js`), subtítulos con caja o con fondo que aparece palabra a palabra, stickers y píldoras de colores con rebote (`back.out`), tono oscuro con rejilla.
- **Las pausas dramáticas de la locución no se tocan.** La pausa de 1,3-1,5 s con punto que late y efecto `rev` antes de «Eso ha cambiado» es suya: si un corte se la come, se nota y no le gusta. Esos tramos van a 1×.

## Piezas
| Fichero | Qué hace |
|---|---|
| `motor3d.js` | `mundo()` escena de estudio (RoomEnvironment, sombra suave, canvas transparente sobre fondo CSS), `portatil()`, `movil()`, `tablet()` con pantallas intercambiables (`userData.set('clave')`), `portatil().userData.lid` para abrir la tapa, `montar(tl, W, [actores], DUR)` |
| `tex/vp01/*.jpg` | Capturas reales: `s*` 1920×1200 (portátil/tablet), `m-*` 1170×2532 (móvil) |
| `vp03-voz.py` | Monta la voz a partir de tramos de tomas existentes con `atempo` por tramo y genera `voz/vp03/words.js` (`window.VOZ = {words, segs, dur}`) con los tiempos ya recolocados |
| `vp03-apple.html` | El anuncio: helpers `frase()` (titular palabra a palabra con `[texto, índiceDePalabra, 'g'|'gris']` y `'/'` = salto), `rueda()` (cifra que rueda con desenfoque), `entra()`/`sal()`, `cam()`, `mov()`, `dentro()`/`fuera()` para dispositivos, filas tipo ficha con check SVG que se dibuja, notificación tipo iOS, anillo, puntos, gráfica, cierre con logo |
| `sfx2.py` | Efectos desde `window.SFX` (swoosh en titulares, whoosh en movimientos, tick en cifras, rev + impact + sub en el golpe, notif, ding, tap, shimmer, pop) |
| `vp03-final.sh` | Render 60 fps en 4 tramos paralelos + SFX + música A hasta la pausa y B desde el golpe + voz con ducking, −14 LUFS |
| `render.py` | Playwright con `seek` por fotograma |

## Flujo
1. Servidor: `python3 -m http.server 8792 --bind 127.0.0.1` en la carpeta (con `run_in_background`).
2. Voz: copia `vp03-voz.py`, cambia `TR` (tramos origen, inicio, fin, velocidad) y la carpeta de salida. Lee las palabras con sus índices: el HTML se sincroniza por índice de palabra (`T(i)`).
3. Storyboard por frase de la voz: qué dispositivo, qué pantalla, qué movimiento de cámara y qué titular. Para un gancho fuerte, algo en movimiento desde el fotograma 0.
4. Escribe el HTML a partir de `vp03-apple.html`. Zona segura de Meta: titulares entre 250 y 700 px desde arriba y nada importante por debajo de 1536 px. Mundo: suelo en y = −1,6, cámara cerca de z = 10,5 con fov 30 (1 unidad ≈ 338 px).
5. Lámina de fotogramas antes de renderizar (Playwright con `seek` y `window.ready()`) y revisión: textos que no se pisen, dispositivos que no se corten, SVG con `width="1" height="1"` (si los pones a 0, Chrome no los pinta).
6. `./vp03-final.sh salida.mp4` adaptado a los nombres nuevos, con `run_in_background`. Comprueba duración, LUFS y una lámina del vídeo final.
7. Se entrega abierto (`open`) y sin subir a Meta: subir es de Diego.

## Dinamismo: algo pasa cada segundo (orden de Diego, 26-nov: «muuuy dinámico cada segundo»)
- `whip(t)` en cada cambio de bloque: desenfoque de movimiento en `#gl` (0→16 px→0), giro de cámara (`C.roll` ±0,07), zoom rápido y los orbes del fondo que saltan.
- `kick(t, fov)`: zoom de 30 a 27-28 en 0,09 s que vuelve en 0,6 s con `expo.out`, en cada palabra de acento y en cada cifra que cambia.
- Palabras: entran girando en 3D (`rotationX −80→0`, `y +90 %`, escala 1,3→1, desenfoque 26→0) y salen volando una a una con `stagger` (`rotationX 70`, desenfoque). Los acentos llevan un barrido de luz por el degradado.
- Dispositivos: entran desde abajo con giro grande (`rotation.y` de ±2-3 rad a su sitio con `expo.out`) y salen hacia un lado girando (`fuera()`). Mientras están en pantalla flotan dentro de un grupo (`GR`) con balanceo continuo.
- Fondo: dos orbes azul-lila muy difuminados (opacidad 0,32) que derivan y saltan en cada latigazo. Que siga leyéndose blanco.
- El titular entero hace un zoom lento (0,97→1,06) durante toda su vida.

## Regla principal: un ejemplo visual 3D por frase (Diego, 26-nov: «muy, muy, muy claro»)
El vídeo tiene que ser muy dinámico, fácil de consumir y con muchos ejemplos visuales, como el vídeo horizontal de CSL. Antes de escribir código, haz el guion visual frase a frase: qué objeto 3D enseña lo que dice la voz, y que no se repita el plano dos frases seguidas. Referencia: `vp04-apple.html`, bloque «EJEMPLOS VISUALES 3D», con estas piezas:
- `carta(w, h, dibujo, {back})`: tarjeta 3D con canto, el dibujo en canvas y una cara trasera opcional para girarla (presupuesto → factura). `userData.L.re(f)` la redibuja en vivo (firma que se traza, barra de progreso) y se apunta en `VIVOS`.
- `aparece(obj, t, desde, {pos, rot, s})`: entrada con giro y escala.
- Ejemplos hechos:
  - rascacielos que crecen con cada cifra;
  - etiqueta de precio «€€€€» que se balancea;
  - calendario de sobremesa que pasa 12 hojas;
  - cobros (cuota, suscripción, usuario extra, licencia) que se tachan en rojo y revientan en piezas;
  - firma del cliente en el móvil con «Parte cerrado»;
  - presupuesto que se gira y es factura;
  - «Tu demo» cargando hasta el 100 %;
  - 30 cubos que se encienden y un escudo de garantía que cae;
  - barra del precio de mercado contra la de hoy.
- **Confeti, con cuentagotas** (Diego, 26-nov: «demasiados confetis raros»). `burst` solo pinta piezas con `keep: true`, y solo hay una en todo el vídeo: el golpe de «cambiado», con unas 28 piezas, solo cubos y losas, sin «L». En el resto de golpes `burst` dibuja una `onda`: un aro fino azul que se abre y se apaga en 0,7 s. Lo que se descarta (los cobros) sale con un latigazo hacia un lado, no revienta.
- Encuadre: en vertical, los objetos a la derecha de un móvil se cortan enseguida. Deja x ≤ 0,45 con escala de 0,75 o menos y revisa en lámina.

## Fondos que cambian en los momentos importantes (Diego, 26-nov: «que no sea todo el rato blanco»)
`fondo(t, background, paleta, {desde, dur})` en `vp04-apple.html` añade una capa a pantalla completa que se revela con `clip-path`: un círculo que se abre desde un punto o una cortina con `inset`, con `expo.inOut`. Al mismo tiempo cambian las variables CSS `--fg`, `--mut`, `--g1` y `--g2`, y así todos los titulares se adaptan solos.
- Paletas: CLARO (texto `#1d1d1f`), OSCURO (texto `#f5f5f7` y acento azul claro) y AZUL (todo blanco, para el golpe).
- Reparto que funcionó:
  - el «antes» (precios, un año) en grafito oscuro, con los rascacielos como ciudad de noche de ventanas encendidas (si fueran blancos, las cifras no se leerían);
  - la pausa en blanco;
  - «cambiado» en azul intenso;
  - el 100 % en lavanda;
  - los cobros en blanco rosado;
  - «ningún proveedor» y el 10× en azul noche;
  - los 30 días en azul muy claro;
  - el cierre en blanco.
- El resto de colores de texto, con `var(--fg)` y nunca fijos, o desaparecen al cambiar el fondo.

## Formas (lo que más le gustó del vídeo horizontal; v4, 26-nov)
En `vp03-apple.html`, bloque «FORMAS», actor `formas` en `montar`:
- `burst(t, [x,y,z], {n, sp, vida, tam, up, zf})`: explosión de piezas de marca (cubos, losas y la «L» del logo en azul y lila con clearcoat), con arrastre, gravedad y encogido al final. Va en los golpes: apertura, cifras, «cambiado» (grande, `zf` alto hacia cámara), 100 %, factura, 10× y logo.
- Malla de nodos (`MZ`: `on`, `morph`, posición, escala, `rot`): gira al empezar y en el cierre se ordena en el símbolo CSL justo encima del logo DOM, que entra cuando la malla estalla.
- `ventana(url)`: ventanas de programa 3D con capturas reales y botones de macOS. Salen de la pantalla del portátil (el portátil se va hacia atrás) y forman una constelación delante de él.
- `enlaces(t0, t1, objetos, pares)`: líneas entre objetos con pulsos blancos que viajan (estructura). Sirve entre ventanas y entre dispositivos.
- Diego NO quiso (v3): cámara que se mete dentro de las pantallas, bolitas flotando todo el rato ni factura en 3D. La notificación DOM tipo iOS sí.

## Ajustes finos aprobados (v9)
- Cifras sobre fondo oscuro con algo detrás (la ciudad de los precios): sombra media en capas (`0 2px 4px .45, 0 10px 26px .7, 0 26px 80px .6`) más un halo oscuro radial al 62 % detrás de las cifras, metido en el DOM justo después de `#gl` para que quede por debajo del texto. La v7, con la sombra suave, se confundía con el fondo; la v8, con sombra al 100 % y halo al 92 %, le pareció «muy heavy».
- La pausa de «Eso ha cambiado» queda en unos 0,95 s de silencio (tramo de voz desde 40,45 s). Va a 1× y no se acorta más sin que él lo pida.
- Para subir a Meta: copia ligera de menos de 10 MB (`-b:v 1700k -r 30`), porque la subida por Chrome tiene ese límite. En el anuncio, mejoras de IA, experiencias interactivas, traducción y multimedia relacionado apagados. Más detalle en la memoria `campana-nichos-csl-oct2026`.

## Estilo (cuidado con)
- Tipografía `-apple-system` (SF Pro en el Mac), peso 700, `letter-spacing:-.045em`, acento en degradado `#0a6cff → #6e5bff`, gris `#86868b`, texto `#1d1d1f`.
- Entradas: `opacity 0→1`, `y +45 % del tamaño`, `blur 20→0`, `expo.out` de 0,55 s, nunca rebote. Salidas: `blur` y −34 px en 0,3 s.
- Iconos: SVG de línea azul (check en círculo, escudo), nada de emojis ni iconos de colores.
- Lo que va en pantalla es lo que dice la voz: sin cifras ni promesas nuevas (normas de precio y garantía de CLAUDE.md).

## Anuncios rápidos con el motor común `rapido.js` (27-nov-2026)
Diego, sobre la tanda A1-A5 (cinco motores distintos hechos por agentes): «se buguean, se sale la animación rara». Quiere 3D Apple minimalista, **muy rápido**, con música y efectos «súper dinámicos» y una experiencia visual adictiva. La tanda B1-B5 se rehízo así y es la referencia:
- **Motor:** `rapido.js` con `crear(cfg)`, `heroe(obj)`, `escena(i0, i1, {heroe, g, fondo, golpe, riser, accion, serif})` y `fin()`. Un anuncio es `bN.js`, con solo la lista de escenas por índice de palabra; `python3 b-montar.py N "título"` genera `bN.html`.
- **Reglas que evitan los fallos:**
  - el titular va siempre en la franja de arriba (top 270, máx. 2 líneas, tamaño automático según la fuente con `cfg.ancho`);
  - el objeto 3D va siempre abajo y se escala solo a una caja fija;
  - un solo protagonista cada vez, y el anterior sale antes de que entre el siguiente;
  - corte con latigazo en cada escena;
  - todo se puede ir a cualquier segundo (`vivo(t0, t1, f(t))` en vez de estado acumulado).
- **Piezas del kit:**
  - dispositivos y pantallas: `duo`, `portatilMarca`, `movilMarca`, y `app({color, tipo})`, que genera pantallas con la marca del cliente (también excel, chat y gris);
  - objetos: `candado`, `llave`, `moneda`, `anillo(12)`, `mitades`, `servidor`, `reloj`, `num3d`, `logo3d`, `carta`;
  - animaciones listas: `kitDemo`, `accCandado`, `accMitades`, `accJunta`, `accAnillo`, `accMarca` y `pastilla`.
- **Control de calidad obligatorio antes de renderizar:** `python3 b-qa.py bN.html lamina.jpg` recorre cada 0,1 s y avisa de textos fuera de franja, objetos fuera de zona, texto que pisa objeto y errores de consola. Valen los avisos de un fotograma suelto (entradas laterales); los tramos seguidos, no. Mirar la lámina además, porque hay fallos que la máquina no ve: las medias tapas de un cilindro abierto o el € girado en una textura de cilindro.
- **Velocidad:**
  - la voz de `eleven_v4` ignora `speed`; se acelera con `acelerar_voz.py voz/aN voz/bN 1.17`, que recorta los silencios a 0,16 s y aplica atempo recolocando los tiempos;
  - el resultado sale de 32 a 39 s, frente a los 38-47 s anteriores;
  - escenas de 3 a 10 palabras, con un número suelto («Una.») como escena propia.
- **Música:** una pista a medida por anuncio con `musica_anuncios_b.py` (ElevenLabs, 122-126 bpm, sin intro y con el subidón en el segundo del giro). `b-final.sh N salida.mp4` la deja a 12 LU bajo la voz con ducking y corrige a −14 LUFS en una segunda pasada.
- **Diversidad entre anuncios sin romper el estilo:** cambian la paleta, el fondo base, la fuente (mono en B3, citas serif en B5), los objetos, la voz y la música. No cambian el motor ni las reglas de encuadre.
