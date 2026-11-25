#!/bin/bash
# ./vp01-corte.sh (necesita v-vp02ins.mp4: render 3D de vp02-insercion.html#3d) → corte de ~44 s del anuncio vertical: tramos del 97 s en modo #ad + la inserción «100 % tuyo» (vp02-insercion.html), audio rehecho (voz, SFX, música A→B) a −14 LUFS
cd "$(dirname "$0")"; D=~/Claude/docs/video-presentacion-csl/anuncio-meta; SRC=$D/csl-anuncio-presentacion-3d-9x16.mp4; INS=v-vp02ins.mp4; O=$D/csl-anuncio-presentacion-3d-corte-9x16.mp4
# tramos del original: inicio fin (el 3.º es la inserción)
# tramos calculados con los tiempos reales de la toma (bordes de plano: T(i) - .1 con los índices del guion v1)
SEG=$(python3 - <<'P'
import json; w = json.load(open("voz/vp01/words.json")); t = json.load(open("voz/vp01/tiempos.json"))
MI = lambda i: i - 7 if i >= 12 else {0: 0, 3: 1, 6: 3}.get(i, min(i, 4)); T = lambda i: w[MI(i)]["s"]
segs = [(T(42) - .1, T(60) - .02), (t["eso"] - .18, T(109) - .1), "INS", (T(131) - .1, T(148) - .1), (T(159) - .1, T(172) - .1 + .06), (T(191) - .1, T(199) - .1), (T(214) - .1, T(227) - .1), (T(241) - .1, t["dur"] - .2)]
print("|".join(x if x == "INS" else f"{x[0]:.2f} {x[1]:.2f}" for x in segs))
P
)
A0=$(echo "$SEG" | cut -d'|' -f1 | cut -d' ' -f1); A1=$(echo "$SEG" | cut -d'|' -f1 | cut -d' ' -f2); B0=$(echo "$SEG" | cut -d'|' -f2 | cut -d' ' -f1)
EB=$(python3 -c "import json;print(json.load(open('voz/vp01/tiempos.json'))['entra_b'])"); echo "tramos: $SEG"
P=$(mktemp -d); IFS='|' read -ra A <<< "$SEG"; vf=""; af=""; sf=""; n=0; pos=0; CAMB=0
for s in "${A[@]}"; do
  if [ "$s" = INS ]; then ffmpeg -v error -y -i $INS -c copy $P/v$n.mp4; cp voz/vp02ins/voz.wav $P/a$n.wav; cp voz/vp02ins/sfx.wav $P/s$n.wav; ffmpeg -v error -y -i $P/a$n.wav -af apad=whole_dur=10.7 -ar 48000 -ac 1 $P/a$n-p.wav; mv $P/a$n-p.wav $P/a$n.wav; d=10.7
  else set -- $s; d=$(python3 -c "print(round($2-$1,3))")
    ffmpeg -v error -y -ss $1 -i $SRC -t $d -an -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -r 60 $P/v$n.mp4
    ffmpeg -v error -y -ss $1 -t $d -i voz/vp01/voz.wav -ar 48000 -ac 1 $P/a$n.wav; ffmpeg -v error -y -ss $1 -t $d -i voz/vp01/sfx-ad.wav -ar 48000 $P/s$n.wav
    [ "$1" = "$B0" ] && CAMB=$(python3 -c "print(round($pos+$EB-$B0,3))")
  fi
  echo "file '$P/v$n.mp4'" >> $P/v.txt; echo "file '$P/a$n.wav'" >> $P/a.txt; echo "file '$P/s$n.wav'" >> $P/s.txt
  pos=$(python3 -c "print(round($pos+$d,3))"); n=$((n+1)); done
DUR=$pos; echo "duración $DUR · música B desde $CAMB"
ffmpeg -v error -y -f concat -safe 0 -i $P/v.txt -c copy $P/video.mp4
ffmpeg -v error -y -f concat -safe 0 -i $P/a.txt -ar 48000 -ac 1 $P/voz.wav; ffmpeg -v error -y -f concat -safe 0 -i $P/s.txt -ar 48000 -ac 2 $P/sfx.wav
MS=$(python3 -c "print(int($CAMB*1000))"); AEND=$(python3 -c "print(round($A1-$A0,2))")
ffmpeg -v error -y -i $P/voz.wav -i musica-el/vp01a.mp3 -i musica-el/vp01b.mp3 -i $P/sfx.wav -filter_complex "\
[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$DUR,asplit=2[voz][key];\
[1:a]aresample=48000,atrim=$A0:$A1,asetpts=PTS-STARTPTS,afade=t=in:d=0.2,afade=t=out:st=$(python3 -c "print($AEND-0.3)"):d=0.3,volume=0.55,apad=whole_dur=$DUR[ma];\
[2:a]aresample=48000,volume=0.42,adelay=$MS|$MS,atrim=0:$DUR,afade=t=out:st=$(python3 -c "print($DUR-1.6)"):d=1.6,apad=whole_dur=$DUR[mb];\
[ma][mb]amix=inputs=2:normalize=0[mus];[mus][key]sidechaincompress=threshold=0.035:ratio=4:attack=25:release=350:makeup=1[duck];[3:a]volume=0.6[fx];\
[voz][duck][fx]amix=inputs=3:normalize=0,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false" -ar 48000 $P/mezcla.wav
ffmpeg -v error -y -i $P/video.mp4 -i $P/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $O
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of csv=p=0 $O | tr '\n' ' '; ffmpeg -i $O -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 | tr -s ' ' | tr '\n' ' '; echo
rm -rf $P; echo "OK $O"
