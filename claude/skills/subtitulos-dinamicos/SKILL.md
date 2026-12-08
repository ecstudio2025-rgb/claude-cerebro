---
name: subtitulos-dinamicos
description: Edita un vídeo grabado (persona a cámara, testimonio, reel, clase) con los subtítulos dinámicos del anuncio Apple de CSL. Cada palabra entra girando en 3D con desenfoque cuando se dice, los acentos van en degradado azul-lila con un barrido de luz y el bloque sale volando palabra a palabra, sin cajas ni fondos. Encima mete motion graphics ilustrativos de verdad, uno por idea (papelera con contador, portátil 3D, curva que se rompe, peor caída con lupa, embudo de filtros, móvil 3D con el vídeo), además de titular, cifra, contador, lista, notificación y logo. Sin pulsos de zoom. Transcribe en local con Whisper. Úsala cuando Diego pida «editar un vídeo con subtítulos dinámicos», «subtítulos como los del anuncio», «motion graphics dentro del vídeo» o «ponle estos subtítulos a este vídeo».
---

# Subtítulos dinámicos y motion graphics sobre vídeo grabado

## Audio, cortes y música (26-nov-2026, Fer: «la edición es una basura… el sonido ambiente no está quitado… no ponéis música»)
- **Ruido fuera siempre**: DeepFilterNet3 en local (`~/Claude/tools/deepfilter-venv/bin/python …/fx-capital-26nov-anuncios-motion/denoise.py bruto.mp4 salida.wav`), sin API. En el A4 de FX bajó el suelo de ruido de −34 a −62 dB sin tocar la voz.
- **Cortes**: `cortar2.py` (misma carpeta). Colchón de 100 ms antes y 140 ms después de cada palabra, solo se quita silencio real medido sobre el audio limpio (nunca el hueco entre dos palabras seguidas por tiempos de Whisper), cada borde se ajusta al primer punto en silencio y fundido cruzado de 25 ms. `"quitar": [[desde, hasta]]` en el plan para tomas repetidas que Whisper funde en una palabra larga (A5: «si todo te encaja te invito» ×2).
- **Comprobación**: medir el nivel 5-40 ms a cada lado de cada corte (si pasa de −45 dB con salto en el origen, se escucha y se corrige), transcribir el final con Whisper y compararlo con el guion, y buscar frases de 4 palabras repetidas.
- **Música siempre**: pista nuestra (anuncio-motion-csl/musica-c3x.wav, ElevenLabs), unos 12 dB bajo la voz en los huecos (medido en los anuncios viejos de FX: entre 4 y 10 dB) y con ducking cuando habla, fundido de entrada y salida; voz con paso alto 80 Hz, de-esser y compresor; final a −14 LUFS (`mezcla.sh`).
- **B-roll real y pantallas negras**: si el cliente tiene planos propios (setup, gráficos, móvil, terraza) se mezclan entre frases con `{"tipo": "broll", "src": "…/bX.mp4", "t", "hasta"}` (recortados para no sacar rótulos quemados ni cifras); y algún golpe de pantalla negra con texto cinético grande, `{"tipo": "negro", "palabras": [["No", 7.2], …], "acento": ["nada"]}`, que tapa los subtítulos porque ya es el subtítulo.

## Regla principal: el vídeo cambia de plano (Diego, 26-nov-2026)
Los motion graphics son **cambios de plano**, no adornos encima del presentador. Literal: «que de repente me aparezca una pantalla de ejemplo con animaciones… o la animación la pongas mientras se vea Fer, o se vaya cambiando de pantalla. Esa es la gracia».
- **Tres planos**, que se marcan con `"plano"` en cada escena de mg.json:
  - `presentador`: la persona a pantalla completa (lo que queda fuera de las escenas; ahí caben titulares o logo encima).
  - `"plano": "completo"`: inserción a pantalla completa. La imagen corta a una pantalla de ejemplo animada (fondo azul noche con rejilla, `cabecera` opcional arriba) y la voz sigue. 2-6 s.
  - `"plano": "mixto"`: la pantalla de ejemplo arriba y el presentador en un recuadro de esquinas redondeadas debajo (lo pone render.py; centra la cara con `"pip": {"y": 0.52, "zoom": 1.0}` en la raíz de mg.json).
  - `"plano": "encima"` (por defecto): panel sobre el presentador. Úsalo poco.
- **Multicámara**: si hay varias tomas o ángulos, se alternan. Con una sola toma se simulan dos cámaras: plano abierto y plano cerrado (recorte 1,4× centrado en la cara) con corte seco en cada cambio de frase, nunca con zoom animado. Dentro de un tramo de presentador de más de 3 s también se cambia de cámara, y el vídeo abre en plano cerrado. En mg.json: `"cam": {"zoom": 1.4, "y": 0.47, "cerrado": [[5.6, 9.0], …]}` (render.py).
- **Entran y salen**: cada pantalla completa o mixta entra y sale con transición visible (`"entrada": "barrido" | "mascara" | "persiana"`; sin indicarla, rota entre las tres) y los elementos de dentro se animan por partes. Nada quieto dentro de una escena: la cámara se desplaza sobre la curva, un punto la recorre, las velas se van dibujando y el gráfico avanza.
- **Mínimos por anuncio de ~50 s**: 4 o más inserciones a pantalla completa (2-4 s, 1080×1920 entera, sin el presentador), 2 o más tramos mixtos, y nunca más de unos 4 s seguidos en el mismo plano (contando abierto y cerrado como planos distintos). Abre y cierra con el presentador a cámara.
- Comprobación antes de entregar: hoja a resolución completa con un fotograma cada 0,5 s (`ffmpeg -vf "fps=2,scale=135:240,tile=17x6"`) y repasar los mínimos uno a uno.
- **Alternar cada pocos segundos** (2-4 s): presentador, completo, presentador, mixto… Nunca dos completos o dos mixtos seguidos con la misma escena, y nunca medio anuncio con el presentador y algo pequeño encima.
- Los subtítulos dinámicos van por encima en todos los planos (z-index 50, al 69 % de la altura).
- Ejemplo de referencia: `trabajo/fxc-A1-jose-998-robots/mg.json` (A1 v4: PB C PB PA M PB C PA C PB PA M C PB PA PB C PA M PB PA en 51 s).

## Norma de Diego (26-nov-2026), manda sobre todo lo de abajo
- **Los subtítulos solos no bastan.** Cada anuncio lleva al menos una escena ilustrativa por bloque de idea (`escenas.js`): un ejemplo visual animado que enseñe lo que dice la voz, grande y a la vista, no un rótulo pequeño. Que pase algo cada segundo, sin dos ideas seguidas con el mismo plano. Referencia de nivel: [[feedback-motion-dinamico-ejemplos-visuales]].
- **Nada de pulsos de zoom.** Diego rechazó los golpes de zoom rítmicos en cada acento («micro pulsos cada segundo»). `render.py` ya no los aplica (`ZOOMS=1` los recupera solo si él lo pide) y el titular ya no mete latigazo solo. Latigazo, como mucho uno o dos por vídeo y en un remate fuerte; render.py avisa si hay más.
- Los subtítulos dinámicos se quedan como están: le gustan.
- Cliente que no es CSL: `"ic": "EC"` (y `icBg`, `icFg`) en logo y notif para no sacar el logo de Custom Soft Lab.

Todo vive en `~/Claude/deliverables/subtitulos-motion/`. Trabaja dentro de esa carpeta y no copies las piezas. Es la hermana de `motion-apple`: el mismo estilo de titulares, pero encima de un vídeo real.

## De una vez
```
cd ~/Claude/deliverables/subtitulos-motion
./hacer.sh ~/ruta/video.mp4 [salidas/nombre.mp4] ["Custom Soft Lab, Marca Ejemplo, Nombre Apellido"]
```
El tercer argumento es el vocabulario: nombres y marcas que Whisper debe escribir bien. Ponlo siempre, porque sin él escribe «Castro Soft Lab». Si `trabajo/<slug>/bloques.json` ya existe, no vuelve a transcribir y respeta tus ediciones; `REHACER=1 ./hacer.sh …` lo fuerza. Un clip de 18 s tarda unos 40 s en el Mac; los vídeos de más de 20 s se renderizan en tramos paralelos (máximo 4). Lánzalo con `run_in_background` si es largo.

## Piezas
| Fichero | Qué hace |
|---|---|
| `transcribir.py video [slug] [vocabulario]` | Whisper large-v3-turbo con **mlx_whisper en local**, en español y con tiempos por palabra. Escribe `trabajo/<slug>/words.json`, `bloques.json` (editable) y `mg.json` vacío. Bloques de 2 a 4 palabras y como mucho unos 24 caracteres; corta por puntuación o por pausas de más de 0,35 s y nunca acaba un bloque en artículo o preposición. Acentos automáticos: cifras, nombres propios y palabras de contenido de 8 letras o más, con al menos uno por bloque. |
| `subs.html?slug=…` | Capa transparente con GSAP y `window.seek` determinista. Diseña en 1080×1920 (vertical) o 1920×1080 (horizontal) y escala al tamaño del vídeo. Expone `window.KICKS` y `window.WHIPS` para el render. |
| `render.py video slug salida` | Levanta un `http.server` en un puerto libre (no el 8792). Playwright hace capturas PNG con fondo transparente a 30 fps (cámbialo con `FPS=`), las guarda en una capa qtrle y ffmpeg la superpone al vídeo. **Sin golpes de zoom por defecto** (26-nov); pone el recuadro del presentador en los planos mixtos; capa en ProRes 4444 (qtrle se corrompía con fondos opacos) y borra sus temporales al acabar; solo los `latigazo` de mg.json (+13 % y `gblur` de 0,18 s). Copia el audio. Endereza vídeos de móvil girados por metadatos. |
| `escenas.js` | Escenas ilustrativas grandes; con `plano` completo o mixto pintan fondo propio y registran `window.PLANOS` para render.py. Sin plano, en un panel de vidrio en la franja alta (10,5-40,5 % de la altura en vertical: encima de la cara, lejos de los subtítulos). Deterministas (nada de `Math.random`, el render va por tramos). |
| `hacer.sh` | Las dos cosas seguidas. |
| `node_modules` | Enlace a los de `anuncio-motion-csl` (GSAP). |

## Retocar a mano
**`trabajo/<slug>/bloques.json`**: cada bloque tiene `desde`, `hasta`, `pos` y `palabras` (`i` es el índice en `words.json`, `txt` lo que se ve y `acento` true o false).
- Corrige erratas de Whisper en `txt` sin tocar `i`.
- `pos`: `"abajo"` (por defecto, al 69 % de la altura en vertical, por encima de la zona de botones de Meta), `"centro"` o `"arriba"`.
- `"oculto": true` quita el bloque. `"tam": 110` lo agranda.
- Para juntar dos bloques, pasa las palabras de uno al otro y borra el vacío.

**`trabajo/<slug>/mg.json`**, `items` por segundo del vídeo (`t` entra, `hasta` sale, `pos` arriba|centro|abajo):
```json
{"tipo": "titular", "t": 4.2, "hasta": 6.0, "texto": "Sin cuotas. Nunca.", "acento": ["Nunca"], "pos": "centro"}
{"tipo": "cifra", "t": 8.0, "hasta": 10.5, "etiqueta": "Costaba", "valores": [["10.000", 8.1], ["60.000 €", 9.2]]}
{"tipo": "contador", "t": 12, "hasta": 14, "de": 0, "a": 100, "sufijo": " %", "etiqueta": "tuyo", "dur": .8}
{"tipo": "lista", "t": 15, "hasta": 19, "filas": [["Sin cuotas", 15.2], ["Sin suscripciones", 16.0]], "pos": "arriba"}
{"tipo": "notif", "t": 20, "hasta": 23, "titulo": "Factura emitida", "texto": "387,20 € · enviada", "hora": "ahora"}
{"tipo": "logo", "t": 25, "hasta": 28, "texto": "Custom Soft Lab", "sub": "Desarrollo a medida", "pos": "arriba"}
{"tipo": "latigazo", "t": 3.0}
```
Escenas de `escenas.js` (mismo `t`/`hasta`; tiempos internos en segundos absolutos del vídeo):
```json
{"tipo": "papelera", "t": 0.1, "hasta": 5.6, "cae": 2.9, "a": 998, "titulo": "1.000 robots", "etiqueta": "a la basura", "pasan": "Los que pasan"}
{"tipo": "portatil", "t": 9, "hasta": 14.6, "app": "StrategyQuant", "condiciones": ["Condiciones"], "cond_t": 12, "genera": 10, "paso": 0.1, "texto": "Cientos de estrategias", "texto_t": 13.3}
{"tipo": "curva", "modo": "pasado", "t": 14.7, "hasta": 24.2, "titulo": "En el pasado", "rompe": 19.5, "nuevos": "Datos nuevos", "medida_t": 21.4}
{"tipo": "curva", "modo": "caida", "t": 39.6, "hasta": 44.5, "titulo": "Su peor caída, a la vista", "marca": 40.6, "lupa": 42.3}
{"tipo": "embudo", "t": 27.3, "hasta": 39.5, "filtros": ["Datos nuevos", "Parámetros", "¿Se rompe? Fuera"], "tiempos": [27.6, 29.9, 32.6], "titulo_t": 34.6, "titulo": "Filtro", "sub": "Elite Capital", "ic": "EC"}
{"tipo": "movil", "t": 44.6, "hasta": 49.4, "titulo": "Vídeo de 5 minutos", "sub": "Uno de mis robots en pantalla", "flecha": 45.2}
```
Escenas genéricas añadidas el 26-nov para A2-A5 de FX (sirven para casi cualquier guion):
```json
{"tipo": "tarjetas", "estilo": "check|num|tachar|aviso", "titulo": "Sus reglas, por escrito", "t": 19, "hasta": 22.2, "filas": [["Cuándo entra", 19.6], ["Curso de YouTube", 11.2, 13.8]]}
{"tipo": "chat", "titulo": "Comunidad gratuita", "mensajes": [["izq", "Operación cerrada", 31.4, "#3ccf91"], ["izq", "", 12.3]]}
{"tipo": "boton", "icono": "power", "titulo": "Lo apaga", "pulsa": 11.9, "no": 12.3, "no_texto": "En el peor momento"}
{"tipo": "robot", "titulo": "Un robot en tu cuenta", "dudas": [["¿Por qué entra?", 2.5]]}
{"tipo": "movil", "play": false, "flecha": false, "titulo": "Cuenta demo"}
```
En `tarjetas` el tercer valor de la fila es el segundo en que se tacha. En `chat`, el texto vacío pinta una burbuja abstracta: úsala siempre que no tengas mensajes reales, porque nunca se inventan mensajes ni opiniones de clientes. El bruto en alta (1440×2560) se monta con `OUT=1080x1920 python3 render.py …`: así el plano cerrado sale nítido.
Para un tema nuevo, añade un tipo a `escenas.js` con el mismo patrón (`panel()` + SVG 1000×576 o CSS 3D) antes que forzar uno que no encaje: el objeto tiene que enseñar literalmente lo que se dice. Ejemplo completo: `trabajo/fxc-A1-jose-998-robots/mg.json`. En temas financieros, ninguna cifra de beneficio, % ni promesa en los gráficos: curvas sin ejes numerados.
Titular, cifra, contador, lista y logo oscurecen un poco el centro del plano con un velo radial (no es una caja), para que se lean sobre la imagen. Mientras sale un motion graphic grande, oculta el subtítulo de esos segundos si se pisa con él. Para ver cómo queda sin renderizar: con `python3 -m http.server` en la carpeta, abre `subs.html?slug=<slug>` y llama a `seek(t)` en la consola.

## Estilo
- Texto blanco, peso 800, `letter-spacing -.04em`, con sombra en tres capas (halo fino, sombra media y difusa grande) para leerse sobre ropa clara o fondos blancos. Los acentos van en degradado `#3d8bff → #9a7dff` con barrido de luz y `drop-shadow`.
- Entrada por palabra: `rotationX −80→0`, `y +90 %`, escala 1,3→1, desenfoque 22→0, `expo.out` de 0,55 s, justo cuando se dice (0,08 s antes). Salida: las palabras vuelan hacia arriba una a una (`stagger .02`).
- El bloque entero hace un zoom lento (0,98→1,05) mientras está en pantalla.

## Lo que Diego rechazó (no volver a hacerlo)
- Cajas o fondos detrás del subtítulo, sobre todo un fondo que va apareciendo palabra a palabra.
- Stickers y píldoras de colores con aspecto barato.
- Rebotes (`back.out`) en las entradas.
- Vídeos poco dinámicos: tiene que pasar algo cada segundo.
- Golpes de zoom rítmicos en cada acento (26-nov): «micro pulsos que hacen micro zooms muy rápidos cada segundo».
- Solo subtítulos sin ejemplos visuales (26-nov): «me faltan los motion graphics de dentro».

## Antes de entregar
- Láminas de la capa sola antes de renderizar (seek por tiempos) y, tras el render, una hoja con un fotograma por segundo: en ninguna debe quedar un tramo sin escena ni movimiento.
- Lámina de fotogramas del vídeo final con ffmpeg (`select` + `tile`). Comprueba que se lee sobre la ropa y el fondo, que no tapa la boca, que va sincronizado y que nada se sale por los lados.
- Revisa los nombres propios en `bloques.json`.
- Se entrega abierto (`open`). No se sube ni se envía a nadie sin el sí de Diego.
- Si el vídeo va a ir a un cliente, sus textos y cifras salen de lo que dice el vídeo: sin promesas nuevas.
