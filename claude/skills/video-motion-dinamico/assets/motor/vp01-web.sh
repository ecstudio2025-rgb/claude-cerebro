#!/bin/bash
# ./vp01-web.sh → versiones ligeras de la 16:9 para la web en ~/Claude/docs/video-presentacion-csl/web/ (H.264 1080p y 720p a 30 fps con faststart, AV1 WebM, póster y .vtt)
cd "$(dirname "$0")"; D=~/Claude/docs/video-presentacion-csl; S=$D/presentacion-csl-16x9-1920x1080-60fps.mp4; O=$D/web; mkdir -p $O; P=$(mktemp -d)
enc() { # $1 alto, $2 kbps vídeo, $3 salida
  ffmpeg -v error -y -i $S -vf "scale=-2:$1:flags=lanczos,fps=30" -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -b:v ${2}k -maxrate $(( $2 * 2 ))k -bufsize $(( $2 * 4 ))k -pass 1 -passlogfile $P/x -an -f mp4 /dev/null && \
  ffmpeg -v error -y -i $S -vf "scale=-2:$1:flags=lanczos,fps=30" -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -b:v ${2}k -maxrate $(( $2 * 2 ))k -bufsize $(( $2 * 4 ))k -pass 2 -passlogfile $P/x -c:a aac -b:a 96k -ac 2 -movflags +faststart $3; }
enc 1080 820 $O/presentacion-csl-1080p.mp4
enc 720 520 $O/presentacion-csl-720p.mp4
ffmpeg -v error -y -i $S -vf "scale=-2:1080:flags=lanczos,fps=30" -c:v libsvtav1 -preset 6 -crf 40 -svtav1-params tune=0 -pix_fmt yuv420p -c:a libopus -b:a 80k $O/presentacion-csl-1080p.webm
ffmpeg -v error -y -ss 11.6 -i $S -frames:v 1 -vf scale=1920:-2 -q:v 3 $O/presentacion-csl-poster.jpg
ffmpeg -v error -y -ss 95.6 -i $S -frames:v 1 -vf scale=1920:-2 -q:v 3 $O/presentacion-csl-poster-cierre.jpg
python3 vtt.py voz/vp01/words.json $O/presentacion-csl-es.vtt
rm -rf $P; ls -la $O; for f in $O/*.mp4 $O/*.webm; do echo "$(basename $f): $(ffprobe -v error -show_entries format=duration,size,bit_rate -of csv=p=0 $f)"; done
