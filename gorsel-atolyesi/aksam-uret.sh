#!/bin/zsh
# Akşam karelerinin ham ışık katmanlarını üretir. Kullanım: ./aksam-uret.sh <ham klasörü> [kare adı ...]
set -e
BURA=${0:A:h}; HAM=$1; shift; mkdir -p "$HAM"
clang++ -O3 -march=native -ffast-math -std=c++17 -w "$BURA/aksam.cpp" -o "$HAM/aksam"
typeset -A KARE
KARE=(
  genis      "-960 -60 1290 1180 1.3 120"
  dikey      "330 -640 1330 1540 1.25 120"
  genis-arsa "-960 -60 1290 1180 1.3 70 bos"
  dikey-arsa "330 -640 1330 1540 1.25 70 bos"
  kavis      "-1000 -800 1000 480 1.3 100 kam=3.0,-4.9,1.5,-1.6,1.0,12.2,640"
  kapi       "-700 -560 700 500 1.4 110 kam=-7.2,-8.6,1.65,-7.6,0,2.05,900"
  detay-balkon "760 70 1230 446 4 90"
  detay-kirici "150 330 620 706 4 90"
  detay-giris  "545 790 1015 1166 4 90"
)
(( $# )) || set -- genis dikey genis-arsa dikey-arsa kapi kavis detay-balkon detay-kirici detay-giris
for k in "$@"; do
  [[ -n ${KARE[$k]} ]] || { echo "bilinmeyen kare: $k"; exit 1 }
  A=(${=KARE[$k]}); echo "$k basladi $(date +%T)"
  nice -n 15 "$HAM/aksam" ${A[1,6]} "$HAM/$k.bin" ${A[7,-1]} 2>/dev/null
  [[ -s "$HAM/$k.bin" ]] || { echo "$k uretilemedi"; exit 1 }
  echo "$k bitti $(date +%T)"
done
echo HEPSI-BITTI
