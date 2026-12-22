#!/bin/zsh
# Malzeme karelerini üretir (birkaç saniye): ./numune.sh
cd "${0:h}"
while read -r ad poz buyut kx ky; do
  [[ $ad == siyah* || $ad == *Koyu ]] && wb=0.97,1,1.03 || wb=1.03,1,0.93
  ./oda numune kare tur=bak malzeme=$ad en=240 boy=240 ornek=260 poz=$poz wb=$wb buyut=$buyut kx=$kx ky=$ky cikti=cikti/numune-$ad >/dev/null
done <<'L'
ceviz 2.7 4.5 0.31 0.17
mese 2.6 4.5 0.31 0.17
siyahMese 2.5 4.5 0.31 0.17
traverten 3.0 2.6 0.31 0.17
mermer 3.8 9 0.62 0.40
siyahMermer 2.1 3 0.28 0.10
karoYesil 3.4 2.4 0.31 0.17
karoKrem 3.2 2.4 0.31 0.17
karoToprak 2.9 2.4 0.31 0.17
orguPas 2.5 1.6 0.31 0.17
orguYesil 3.2 1.6 0.31 0.17
orguKoyu 2.7 1.6 0.31 0.17
L
