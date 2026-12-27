#!/usr/bin/env bash
# Prepara los clips del inicio para la web: sin audio, livianos y con portada tomada del primer cuadro.
# Uso: bash scripts/videos.sh   (lee marketing/videos/flow/*.mp4, escribe public/video/inicio/)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/video/inicio
for f in marketing/videos/flow/*.mp4; do
  n=$(basename "$f" .mp4); o=public/video/inicio/$n
  ffmpeg -v error -y -i "$f" -an -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -g 48 -movflags +faststart "$o.mp4"
  # Celular: recorte 4:3, un tercio del peso
  ffmpeg -v error -y -i "$f" -an -vf "crop=960:720,scale=640:480" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -g 48 -movflags +faststart "$o-m.mp4"
  ffmpeg -v error -y -i "$f" -frames:v 1 -c:v libwebp -quality 78 "$o.webp"
done
ls -l public/video/inicio
