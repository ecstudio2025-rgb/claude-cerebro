# Motor de vídeo motion dinámico · instalación en otro ordenador

Carpeta autocontenida para montar vídeos con la edición del vídeo de presentación de Custom Soft Lab.

## 1. Preparar la carpeta (una vez)
```bash
mkdir -p ~/videos-motion && cp -R ~/.claude/skills/video-motion-dinamico/assets/motor/* ~/videos-motion/ && cd ~/videos-motion
npm init -y >/dev/null && npm i gsap@3 three@0.170 >/dev/null
pip3 install playwright numpy opencv-python pillow faster-whisper && python3 -m playwright install chromium
brew install ffmpeg            # macOS; en Linux, el gestor de paquetes
mkdir -p ~/.config/ecsstudio && echo 'ELEVENLABS_API_KEY="tu_clave"' > ~/.config/ecsstudio/elevenlabs.env   # clave propia de ElevenLabs
```

## 2. Cada vídeo
1. `voz/vpNN/guion.txt` con el guion (bloques con ` | `, punto y aparte con `+`).
2. `SPEED=1.15 python3 el_unatoma.py voz/vpNN <voice_id>`: la voz en una toma. Genera `voz.wav` y `words.json/js`.
3. `python3 musica.py`: las dos pistas de música (cambia los prompts antes).
4. Capturas o imágenes en `tex/vpNN/`.
5. Copia `vp01-presentacion.html` a `vpNN-<slug>.html`, apunta a `voz/vpNN/words.js` y `tex/vpNN/` y rehaz los planos (guía en `references/escena-html.md` de la skill).
6. `python3 -m http.server 8792 &` y revisa con láminas (`scripts/lamina.py` de la skill).
7. Efectos (`sfx2.py`), mezcla (copia `mezcla-vp01.sh`, que lee `tiempos.json`) y render (`vp01-final.sh 1920 1080 salida.mp4` y `1080 1920`; anuncio 3D: `VOZ=ad3d`).

Los `.sh` llevan rutas `voz/vp01`: cópialos con el nombre de tu proyecto y cambia esas rutas.
