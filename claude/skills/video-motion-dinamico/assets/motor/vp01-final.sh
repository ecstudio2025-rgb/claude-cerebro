#!/bin/bash
# [VOZ=ad] [MEZCLA=voz/vp01/mezcla-ad.wav] ./vp01-final.sh W H salida.mp4  (VOZ=ad → modo anuncio por #ad) → render 60 fps en 4 tramos en paralelo + mezcla de voz/música/SFX
set -e; cd "$(dirname "$0")"; W=$1; H=$2; O=$3; DUR=$(python3 -c "import json;print(json.load(open('voz/vp01/tiempos.json'))['dur'])"); B=http://127.0.0.1:8792; T=vp01-$W${VOZ:+-$VOZ}; MZ=${MEZCLA:-voz/vp01/mezcla.wav}
curl -s -o /dev/null $B/ || { echo "servidor 8792 caído"; exit 1; }
tramo() { for i in 1 2 3; do BASEURL=$B HTML=vp01-presentacion.html FPS=60 TIMEOUT=120000 python3 render.py $W $H v-$T-$1.mp4 $2 $3 > r-$T-$1.log 2>&1 && ffprobe -v error v-$T-$1.mp4 && return 0; echo "tramo $1 falló (intento $i)"; tail -3 r-$T-$1.log; sleep 5; done; return 1; }
a=0; L=$(mktemp); for k in 1 2 3 4; do b=$(python3 -c "print(round($DUR*$k/4,2))"); tramo $k $a $b & sleep 4; echo "file '$PWD/v-$T-$k.mp4'" >> $L; a=$b; done; wait
for k in 1 2 3 4; do ffprobe -v error v-$T-$k.mp4 || { echo "FALTA el tramo $k: no se monta"; exit 1; }; done
ffmpeg -v error -y -f concat -safe 0 -i $L -c copy v-$T-mudo.mp4 && rm -f v-$T-[1-4].mp4
ffmpeg -v error -y -i v-$T-mudo.mp4 -i $MZ -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,codec_name -of csv=p=0 "$O" | tr '\n' ' '; ffmpeg -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 | tr -s ' ' | tr '\n' ' '; echo
python3 dina.py v-$T-mudo.mp4 | head -1; rm -f v-$T-mudo.mp4 r-$T-*.log $L; echo "OK $O"
