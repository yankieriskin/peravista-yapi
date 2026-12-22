#!/bin/zsh
# Daire içi karelerinin ham ışığını ve sıra haritalarını üretir. Kullanım: ./daire-uret.sh <ham klasörü> ["aşama malzeme" ...]
set -e
BURA=${0:A:h}; HAM=$1; shift; mkdir -p "$HAM"
clang++ -O3 -march=native -ffast-math -std=c++17 -w "$BURA/daire.cpp" -o "$HAM/daire"
(( $# )) || set -- "6 0" "0 0" "1 0" "2 0" "3 0" "4 0" "5 0" "6 1" "6 2"
for a in 1 2 3 4 5 6 7; do "$HAM/daire" sira $a 1 "$HAM/sira$a.bin"; done
for k in "$@"; do
  nice -n 15 "$HAM/daire" isin ${=k} 1.2 170 "$HAM/oda-${k// /-}.tmp" 2>/dev/null && mv "$HAM/oda-${k// /-}.tmp" "$HAM/oda-${k// /-}.bin"
  echo "$k bitti $(date +%T)"
done
# Kameranın içinden geçtiği açık pencere: cephenin tamamı ve pencerenin yakın karesi
clang++ -O3 -march=native -ffast-math -std=c++17 -w "$BURA/pencere.cpp" -o "$HAM/pencere"
nice -n 15 "$HAM/pencere" 1.15 130 "$HAM/pencere-genis.bin"
nice -n 15 "$HAM/pencere" 3.0 90 "$HAM/pencere-yakin.bin" -320,320,-270,270
echo HEPSI-BITTI
