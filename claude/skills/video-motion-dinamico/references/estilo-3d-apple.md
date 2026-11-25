# Estilo 3D keynote de Apple (kit-3d-apple.js)

Diego lo pidió para el anuncio vertical el 25-nov-2026: «aún más estilo Apple, recorrido 3D completo, sensación 3D, subtítulos dinámicos en 3D… sin perder la esencia». El original se queda igual. La capa 3D envuelve los mismos planos 2D: mismo guion, misma voz, mismo ritmo y misma música.

## Cómo funciona
- La escena 2D se sigue pintando en sus búferes (`shot(XA, k, t)` para el plano actual y `shot(XB, k-1, t)` durante el vuelo). Cada búfer se sube como `CanvasTexture` a un **panel de vidrio** de three.js. Todo es determinista y `render.py` captura igual (`preserveDrawingBuffer`).
- Se activa con `#3d` en la URL (`#ad3d` = modo anuncio + 3D). En `vp01-presentacion.html` basta con pasar a `window.APPLE3D({...})` lo que ya existe: `W, H, S, CA, CB, XA, XB, shot, WD, BL, HL, nrm, DUR`, más `zonas` (tramos de color), `hudOn/drawHud` (gancho del anuncio) y `flash`. Render: `VOZ=ad3d MEZCLA=… ./vp01-final.sh 1080 1920 salida.mp4`.
- Importmap: `{"three":"./node_modules/three/build/three.module.js"}` y un módulo que deja `window.THREE` y lanza el evento `three`. La página lo espera antes de montar.

## Piezas y parámetros
| Pieza | Parámetros que funcionan |
|---|---|
| Cámara | FOV 30°. Recorrido continuo `x = sin(t·.23)·.42 + sin(t·.61)·.06`, `y = .1 + cos(t·.19)·.2`, `z = 3,95 + sin(t·.13)·.15`, mirando a `(x·.25, 0, 0)`, con alabeo `sin(t·.27)·.012`. El panel ocupa ~92 % del alto. |
| Panel en reposo | Giro `y = sin(t·.35 + k·1,7)·.11` y `x = −.045 + cos(t·.3 + k)·.035`. Esquinas redondeadas con alphaMap (46 px), brillo de borde aditivo azul (#8fb8ff, .22), barrido especular diagonal (.07) que se desliza, reflejo en el suelo (copia invertida, .32, fundida con degradado) y sombra de contacto. |
| Entorno | Fondo #04060a con niebla 7-22. Suelo con retícula azul que se desvanece en círculo. Halo detrás del panel del color del tramo (azul, ámbar en el caos, granate con el proveedor, casi negro en el silencio). 170 partículas en capas: las cercanas, grandes y tenues (bokeh = profundidad de campo); las lejanas, pequeñas y nítidas. |
| Vuelos entre planos (0,55 s) | `whip` → el panel sale girando de lado (`rotY ±1,3`, `x ±2,6`) y el nuevo entra girando desde el otro lado. `zoom` → el panel viejo pasa a través de la cámara (`z +3,9`) y el nuevo llega desde el fondo (`z −5,5`). `glitch` → caída vertical con vuelco en X. `flash`/`mask` → el nuevo emerge desde la profundidad con escala .6→1 y destello blanco. `fade` → fundido con avance corto. Durante el vuelo, 46 estelas de luz pasan hacia la cámara. |
| Subtítulos 3D | Una malla por palabra (textura de lienzo con la caja de color si es palabra clave), anclada a la cámara a 3 unidades y colocada en la zona segura (centro a 0,72·H; `hi` 0,21·H; `mid` 0,5·H). Entrada en 0,3 s: desde `z +1,05` hacia la cámara, `rotY −.85·dir`, `rotX .38`, `x ±.22`, escala 1,12→1. Dos copias retrasadas 35 ms a .2 y .08 de opacidad hacen de desenfoque de movimiento. Salida: atrás y arriba con vuelco en X. Placa oscura (.62) que crece con las palabras ya asentadas. El grupo se balancea ±0,06 rad. |
| HUD | El gancho del anuncio se pinta en un lienzo transparente y va en una placa a 2,9 unidades, delante de los subtítulos, con un balanceo leve. |

## Trampas
- **`renderOrder` de un Group se aplica a todos sus hijos** (three r16x). Si se le pone a un panel, ese panel se pinta encima de los subtítulos (que no escriben profundidad) y los tapa. Orden en grupo: `SUB.renderOrder = 50`; a los paneles no se les pone.
- Nada de `//` comentarios metidos en mitad de una línea de código al parchear con scripts: se come el resto de la línea y la página no arranca (`window.seek` no aparece).
- Las palabras entran desde cerca de la cámara: si el desplazamiento es grande, se salen del cuadro y hay restos fantasma. Con los valores de arriba quedan dentro.
- La carga inicial crea una textura por palabra (~250), lo que tarda unos segundos. Las láminas necesitan `wait_for_function` con 120 s de margen cuando el Mac está renderizando a la vez.
- Coste: unas 3-4 veces el render 2D. Renderizar de uno en uno y con más de 1 GB libre.

## Ejemplo de llamada
```js
const r3 = await window.APPLE3D({ W, H, S, CA, CB, XA, XB, shot, WD, BL, HL, nrm, DUR,
  zonas: { c0: inicioCaos, c1: finCaos, r: inicioRojo, n0: inicioSilencio, n1: golpe },
  hudOn: (t) => AD && t < finGancho, drawHud: (ctx, t) => { X = ctx; X.setTransform(SC, 0, 0, SC, 0, 0); gancho(t); },
  flash: (t) => /* 0..1 al entrar en planos 'flash' */ 0 });
montar(tl, { update: r3.draw }, DUR);
```
Plano suelto (inserción): `vp02-insercion.html#3d`, con un único `S = [{ t0: 0, tr: 'cut', tm: 'lo' }]` y `shot = (ctx, k, t) => { X = ctx; draw(t); }`.
