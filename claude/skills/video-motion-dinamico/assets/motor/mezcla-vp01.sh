#!/bin/bash
# ./mezcla-vp01.sh → voz/vp01/mezcla.wav: voz + música A (tensión, hasta el silencio) + música B (desde «cambiado») con ducking + SFX, −14 LUFS
cd "$(dirname "$0")"; V=voz/vp01; eval $(python3 -c "import json;t=json.load(open('voz/vp01/tiempos.json'));print(f'DUR={t[\"dur\"]} CA={t[\"corta_a\"]} EB={int(t[\"entra_b\"]*1000)} CAF={round(t[\"corta_a\"]-.3,2)}')"); SFXW=${1:-$V/sfx.wav}; OUTW=${2:-$V/mezcla.wav}  # ./mezcla-vp01.sh [sfx.wav] [salida.wav]
ffmpeg -v error -y -i $V/voz.wav -i musica-el/vp01a.mp3 -i musica-el/vp01b.mp3 -i $SFXW -filter_complex "\
[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$DUR,asplit=2[voz][key];\
[1:a]aresample=48000,atrim=0:$CA,afade=t=in:d=0.25,afade=t=out:st=$CAF:d=0.3,volume=0.55,apad=whole_dur=$DUR[ma];\
[2:a]aresample=48000,atrim=0:54.7,afade=t=out:st=52.9:d=1.8,volume=0.42,adelay=$EB|$EB,apad=whole_dur=$DUR[mb];\
[ma][mb]amix=inputs=2:normalize=0[mus];[mus][key]sidechaincompress=threshold=0.035:ratio=4:attack=25:release=350:makeup=1[duck];\
[3:a]aresample=48000,volume=0.6[fx];\
[voz][duck][fx]amix=inputs=3:normalize=0,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false" -ar 48000 $OUTW
ffmpeg -i $OUTW -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 | tr -s ' ' | tr '\n' ' '; echo
