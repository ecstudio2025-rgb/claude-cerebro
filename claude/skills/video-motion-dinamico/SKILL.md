---
name: video-motion-dinamico
description: Vídeos de motion graphics muy dinámicos (presentación de marca, explicativos, anuncios verticales de Meta) a partir de un guion de locución, con el sistema de Custom Soft Lab - voz ElevenLabs en una sola toma, escena HTML en lienzo 2D determinista, capturas reales de demos anonimizadas, iconos estilo Apple, cambio visual cada segundo, efectos sincronizados, mezcla a −14 LUFS y render 16:9 y 9:16 a 60 fps. This skill should be used when Diego o el equipo piden «un vídeo con motion graphics», «vídeo de presentación», «explainer», «anuncio en motion dinámico», «la misma edición que el vídeo de presentación», versiones web o de anuncio de un vídeo así, o variantes de un anuncio ganador con esa edición. No sirve para editar vídeos grabados a cámara (eso es corte limpio) ni para UGC con personas generadas, que Diego no quiere.
---

# Vídeo motion dinámico

Pipeline probado el 25-nov-2026 con el vídeo de presentación de Custom Soft Lab. Diego, sobre la 16:9: «el vídeo es una puta barbaridad». En el Mac de Diego el motor vive en `~/Claude/deliverables/anuncio-motion-csl/` y se trabaja dentro de esa carpeta. En cualquier otro ordenador, copiar `assets/motor/` a una carpeta de trabajo y seguir `assets/motor/LEEME.md` (dependencias, clave de ElevenLabs, servidor). Piezas: `render.py`, `sfx2.py`, `dina.py`, `comun.js`, `el_unatoma.py`, `iconos-apple.js`, `kit-3d-apple.js`, `vtt.py` y las plantillas `vp01-*`.

## Reglas que no se negocian
- La locución es la del guion tal cual. Las afirmaciones de Diego no se suavizan; si hay un reparo, se dice una vez y aparte.
- Solo motion graphics: nada de personas generadas, UGC ni emojis. Iconos e ilustraciones con estilo Apple (`iconos-apple.js`).
- Las pantallas de programa son capturas reales de demos publicadas, anonimizadas (ver `references/escena-html.md`). No se muestra ningún cliente ni lead sin permiso.
- Nada se publica ni se envía. Diego ve el resultado y decide.
- Disco: el Mac va justo. Antes de cada render, `df -h /`: un render de 97 s a 1080p60 necesita ~400 MB de pico. Los intermedios (`v-*.mp4`, `r-*.log`, láminas) se borran al acabar cada render. Las vistas previas no se guardan.
- Carpetas: trabajar solo en las propias, con prefijo del proyecto (`vpNN-…`). El scratchpad de la sesión lo comparten otros agentes. Nunca `rm` con comodín sobre una carpeta que no se haya creado en esta tarea, y comprobar con `ls` que no existe antes de crearla. El 25-nov se borraron por error ficheros de otro agente en `scratchpad/fr/`.

## Flujo
1. **Guion a TXT** en `voz/vpNN/guion.txt`. Los bloques de subtítulo van separados con ` | `, los puntos y aparte con `+` al principio de la línea, las cifras en letra («diez mil»).
2. **Voz en una toma:** `SPEED=1.15 python3 el_unatoma.py voz/vpNN Nh2zY9kknu6z4pZy6FhD` (`eleven_v4`, David Martin). La velocidad se sube en `voice_settings`, nunca con atempo; `STAB=` es opcional. Sale `voz.wav` + `words.json/js` con el tiempo de cada palabra. Comprobar con faster-whisper (`large-v3-turbo`, int8) que se entiende entera. Si el guion pide un silencio («un segundo antes de…»), insertarlo en `voz.wav` y desplazar los tiempos en `words.*` (bloque en el historial de `vp01`).
3. **Música:** dos pistas de ElevenLabs Music (`/v1/music`, instrumental, «no intro fade»). Una para la parte de problema, otra que entra en seco en el giro. Pistas de referencia: `musica-el/vp01a.mp3` y `vp01b.mp3`.
4. **Capturas:** `scripts/capturar_demo.py tomas.json` → `tex/vpNN/`. Mirar cada imagen antes de usarla.
5. **Escena:** copiar `vp01-presentacion.html` a `vpNN-<slug>.html` y rehacer los planos anclados a `T(i)` de la locución. Anatomía, piezas, ritmo y transiciones en `references/escena-html.md`. Para el estilo 3D keynote (recorrido de cámara, paneles de vidrio, subtítulos 3D) leer `references/estilo-3d-apple.md`; se activa con `#3d` o `#ad3d` sobre la misma escena.
   - Si cambia una frase del guion después de montar, regenerar la toma entera (nunca parchear el audio), volver a insertar el silencio y remapear los índices de palabra (`MI(i)` en `vp01`). Ningún tiempo va escrito a mano: todo sale de `words.json` y `tiempos.json` (duración, corte de la música A, entrada de la B).
6. **Servidor y revisión:** `python3 -m http.server 8792 &` desde la carpeta. Láminas con `python3 scripts/lamina.py vpNN.html 960 540 "t1,t2,…" lamina.jpg 4` (vertical: `540 960`; anuncio: añadir `"#ad"`). Revisar texto fuera de cuadro, solapes, capturas, iconos y zonas seguras. Corregir y repetir.
7. **Vista previa completa con voz:** `BASEURL=http://127.0.0.1:8792 HTML=vpNN.html FPS=20 python3 render.py 960 540 previews/vpNN-rapido-mudo.mp4 0 DUR`, mezclar con el audio y pasar `python3 dina.py`, que tiene que dar «hueco quieto más largo» ≤ 0,8 s. Después `python3 scripts/hoja_video.py previews/vpNN-rapido.mp4 <carpeta-propia>` (2 fps) y mirar todas las hojas. Arreglar y borrar la vista previa.
8. **Efectos y mezcla:** `BASEURL=… python3 sfx2.py vpNN.html DUR voz/vpNN/sfx.wav` (lee `window.SFX`), y luego la mezcla con un script calcado de `mezcla-vp01.sh`: ducking de la música bajo la voz, efectos a 0,6, `loudnorm=I=-14:TP=-1.5` y limitador. Comprobar en la salida −14 LUFS ±0,5 y un silencio real donde lo pida el guion.
9. **Render final:** `./vp01-final.sh W H salida.mp4` (copiarlo con el nombre del proyecto). Hace 4 tramos en paralelo a 60 fps, concatena, añade el audio, mide loudness y `dina.py` y borra los intermedios. Formatos: 1920 1080 y 1080 1920. Modo anuncio: `VOZ=ad MEZCLA=…`. Revisar 16 fotogramas del mp4 final antes de entregar.
10. **Versiones web:** `vp01-web.sh` saca H.264 1080p y 720p a 30 fps con dos pasadas y faststart (objetivo < 12 MB la 1080p de ~100 s), AV1 WebM, pósteres y `.vtt` con `vtt.py words.json salida.vtt`.
11. **Corte de anuncio (30-45 s):** `vp01-corte.sh` toma tramos del render `#ad` cortando en los bordes de plano, mete planos insertados (por ejemplo `vp02-insercion.html` con su propia voz) y rehace el audio: voz y efectos por tramos, música A hasta el giro y B continua hasta el final, otra vez a −14 LUFS.
12. **Cerrar:** guion técnico plano a plano en la carpeta de entrega (plantilla: `~/Claude/docs/video-presentacion-csl/GUION-TECNICO.md`), memoria del proyecto actualizada y `pkill -f "http.server 8792"`.

## Anuncio vertical de Meta
- Versión recomendada: la 3D keynote (`VOZ=ad3d`). Diego la pidió «aún más estilo Apple, con recorrido 3D y subtítulos en 3D».
- Zonas seguras: nada de texto en el 14 % de arriba ni en el 20 % de abajo. Subtítulos de 92 px con caja oscura y centro a 0,72·H.
- Gancho en los 3 primeros segundos. El mensaje central de CSL va en el gancho o justo después, en voz y en pantalla: programa a medida hecho para tu empresa, 100 % tuyo, sin cuotas, sin suscripciones, sin pagar por usuario, sin volver a pagar nunca más por usarlo. El mantenimiento, si sale, siempre como opcional; nunca «gratis para siempre».
- El cierre lleva customsoftlab.com y «Pide tu demo». Lo sube Diego, no se sube desde aquí.

## Ritmo que funcionó
47 planos en 97 s. Un plano cada ~2 s y algo que entra en cada medio segundo. Whips y zooms alternados; dos cortes secos solo en los giros (entrada al caos y «Eso ha cambiado»). Color: azul para lo posible, ámbar y granate para el desorden, azul limpio con la marca. El plano más tranquilo se guarda para la frase que más pesa.
