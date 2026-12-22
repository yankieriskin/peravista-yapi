# Yönetmen notu: açılış sahnesi

**Fikir:** Akşam mavisinde duran binada tek bir pencere yanar, ışık kat kat yayılır ve çizim bir eve dönüşür.

- **Kahraman:** ilk yanan pencere (2. kat, orta aks).
- **Olay:** ışığın bütün binaya yayılması.
- **Sonuç:** kimsenin olmadığı bina, içinde yaşanan bir yer olur.
- **Zirve: 6,9. saniye.** Son kat ve bütün balkon kavisleri aynı anda yanar. Sitenin paylaşılacak karesi budur.

| Saniye | Ne oluyor | Hareket | Işık | Kamera | Ses |
|---|---|---|---|---|---|
| 0,0 – 1,2 | Mavi saat. Binada tek pencere yanık. | Pencere nefes alır, yüzde 4 açılıp kapanır. | Tek parlak nokta o pencere. Gök ve taş onun yarısından karanlık. | Durur. Göz önce pencereyi bulsun. | Çok kısık ortam uğultusu. |
| 1,2 – 2,9 | Işık aynı katta köşeye yürür. | Yavaş başlar, yavaş durur. Işığın ucu yumuşaktır. | En parlak yer ışığın ucu. Balkon altı 0,2 sn sonra ısınır. | 0,15 sn geç yola çıkar, köşeye yüzde 1,2 yaklaşır. Sebep: göz ışığı izliyor. | 1,2’de elektrik anahtarı. Yürürken kısık esinti. |
| 2,9 – 5,4 | Zemin, 1. kat ve 3. kat sırayla yanar. | Lamba gibi: hızlı açılır, bir an düşer, yerine oturur. | Yeni yanan kat kısa bir an en parlaktır, sonra yüzde 80’e iner. | Aynı yaklaşmayı bitirir ve durur. | Zeminde tok, katlarda anahtar sesi. Ton her katta biraz yükselir. |
| 5,4 – 6,2 | Bütün ışıklar geri çekilir. | Fırlamadan önce ters yöne: 0,5 sn’de yüzde 24 kısılma. | İlk yanan kat yerinde kalır, gözü o taşır. | Durur. Sebep: sessizlik ve bekleyiş. | 5,7 – 6,2 gerçek sessizlik. Ortam da susar. |
| 6,2 – 9,0 | **Son kat ve balkon kavisleri birlikte yanar.** | Hızlı çıkar, yavaş yerleşir. | En parlak şey kavisin alt yüzü: sitenin imza çizgisi. | 0,15 sn geç, yüzde 1,6 daha yaklaşır ve durur. | 6,2’de tok bir temas ve üstünde ince parıltı. |

## Sitede nasıl yaşıyor

- Sahne açılışta **sessiz** ve bir kez oynar. Yazılar ve düğmeler ilk andan itibaren hazırdır, sahneyi beklemez.
- “Işıkları söndür” ve “Işıkları yak” binayı elle yönetir. “Sesli izle” sahneyi baştan ve sesli oynatır. Ses yalnız bu düğmeyle başlar.
- Bittikten sonra bina yaşamaya devam eder: birkaç saniyede bir, bir katın ışığı yavaşça kısılır, sonra geri gelir.
- “Hareketi azalt” açıksa ya da cihaz öyle ayarlıysa bina baştan bütün ışıkları yanık ve durağan görünür.
- Aynı kural sitenin geri kalanını da yönetir: **her soru bir katın ışığını yakar.** Beş soru, beş kat.

## Kod karşılığı

- Zaman çizelgesi: `lib/isik/film.ts` (aynı saniye her zaman aynı kareyi verir)
- Sesler: `lib/isik/ses.ts`
- Kat kat ışık: `gorsel-atolyesi/aksam.cpp` ve `lib/isik/tuval.ts`
- Kare sayfası: `node gorsel-atolyesi/film-kareleri.mjs`

# Yönetmen notu: içeri giriyoruz

**Fikir:** Kamera ışığı yanan pencereden içeri girer; yorgun bir daire, altı işle yeniden yaşanır hâle gelir.

- **Kahraman:** odanın kendisi. Kamera içeride yerinden kalkmaz, değişen şey odadır.
- **Olay:** yenilenme. Her iş kendi hareketiyle gelir; hiçbir iş öbürünün hareketini kullanmaz.
- **Sonuç:** soğuk floresan altındaki eski mutfak, sıcak ışıklı bir eve döner.
- **Zirve:** son adım. Şantiye ampulü söner, bir an karanlık kalır, adanın üstündeki iki lamba yanar.

Bu sahnenin saati ziyaretçinin kaydırmasıdır. Geri çıkınca iş de geri sarar.

| Adım | Ne oluyor | Hareket | Işık | Kamera | Ses |
|---|---|---|---|---|---|
| Pencere | Cephede açık bir pencere | Cephe büyür, kenarlardan taşar | Tek parlak yer pencere | Düz ilerler. Sebep: içeride bir iş var | Yok. Kaydırma sahnesi ses başlatmaz |
| Eski hâl | Karo zemin, kahverengi dolap | Durur. Göz odayı tanısın | Soğuk floresan | Ziyaretçi kaydırdıkça yarım adım yaklaşır | Yok |
| Söküm | Dolap, fayans ve karo gider | **Dökülür:** parça parça, yukarıdan aşağı | Floresan gider, çıplak ampul kalır | Durur. Sebep: göz dökülen parçada | Yok |
| Tesisat | Su, gider ve elektrik hatları | **Çizilir:** hat, ucundaki ışıkla yol alır | En parlak nokta hattın ucu | Durur | Yok |
| Sıva, boya | Duvar renk alır | **Sürülür:** rulo izi bir yukarı, bir aşağı | Islak boya kenarı biraz koyu | Durur | Yok |
| Zemin | Parke | **Döşenir:** sıra sıra, tahta tahta | Parkenin ucunda ince parıltı | Yarım adım sağa. Sebep: ışık pencereden zemine vuruyor | Yok |
| Mutfak | Dolap, tezgâh, fayans, ada | **Oturur:** her parça sırayla yerine iner | Değişmez | Durur | Yok |
| Işık | Lambalar | **Yanar:** hızlı açılır, bir an düşer, oturur | Ampul söner, 0,1 boşluk, sonra iki lamba | Son yarım adım yaklaşır | Yok |

Tadilat sayfasının açılışında aynı altı iş, kaydırma beklemeden 11 saniyelik tek bir film olarak oynar. Orada her işin sesi de vardır: düşen parça tok, rulo hışırtı, tahta kısa vuruş, dolap tok, düğme tık. Lambalardan önce 0,5 saniye gerçek sessizlik.

# Yönetmen notu: iki daire neden aynı değil

**Fikir:** Bina katlarına ayrılır; konuşulan daire çekmece gibi öne çıkar. Yer: kat karşılığı sayfası, `components/KatAyrimi.tsx`, geometri `lib/kat-cizimi.ts`.

| Seçim | Ne oluyor | Hareket | Işık | Kamera | Ses |
|---|---|---|---|---|---|
| Bölüm görününce | Kapalı bina katlarına ayrılır | En üst kat önce kalkar, öbürleri 0,11 saniye arayla | Işık, katlar yerine oturunca çıkar | Durur. Sebep: göz binanın kendisinde | Yok. Sayfa kendiliğinden ses çıkarmaz |
| Kat | Alt ve üst kattaki aynı daire yanar | Bakış açısı pencereden uzar; altta komşu binaya çarpar | Üst kat en parlak yer, alt kat onun yarısı | Durur | Yok |
| Cephe | Orta kat sokağa açılır | **Çekmece:** önce içeri çekilir, sonra gelir, hafif taşar, oturur | Güneş yalnız ön pencerelerden yere vurur; arka daire soğuk kalır | Durur | Yok |
| Net alan | Kat açık kalır, duvarlar renklenir | Kesik çizgi dıştan duvarı da sarar | Yanan yer yalnız duvarların içi | Durur | Yok |
| Ortak alan | Çekmece kapanır | Asansör kattan kata gezer | Merdiven boşluğu her katta, giriş yolu ve bahçe yanar | Durur | Yok |
