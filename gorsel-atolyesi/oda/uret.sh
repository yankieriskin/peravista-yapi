#!/bin/zsh
# Bütün görüntüleri sırayla üretir (M serisi bir Mac'te yaklaşık yarım saat). Var olanı atlar; baştan üretmek için cikti/ klasörünü boşaltın.
cd "$(dirname "$0")"; mkdir -p cikti
yap() { [[ -f cikti/$1.json ]] || ./oda $2 $3 ${=4} cikti=cikti/$1 | tail -1 }
yap giris-dik salon dik "tur=giris en=1080 boy=2160 ornek=900 temiz=4 poz=1.7"
for k in dik yatay; do
  [[ $k == dik ]] && olcu="en=1080 boy=1440" || olcu="en=1680 boy=1050"
  grep -v '^#' secenekler.txt | while IFS='|' read -r ad sah mal poz; do yap $ad-$k $sah $k "tur=oda $olcu ornek=600 temiz=4 poz=$poz $mal" < /dev/null; done
  [[ $k == dik ]] && yap giris-yatay salon yatay "tur=giris en=1920 boy=1200 ornek=900 temiz=4 poz=1.7"
done
echo TAMAM
