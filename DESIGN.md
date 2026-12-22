# PeraVista Yapı: tasarım kararları

## Brief

Arsa sahibi, daire sahibi ya da apartmanı adına araştırma yapan kişi. Sitenin işi: yolunu bulsun, beş soruyu alsın, hazırsa ön görüşme istesin. Dil Türkçe. İkinci sürümün ek isteği: **çok açık tonlu olmasın.**

Değişmeyen kurallar: uydurma firma bilgisi yok, görseller “Konsept görselleştirme” notuyla durur, form gerçek teslim olmadan başarı göstermez, üçüncü taraf hiçbir şey yüklenmez.

## Üç fikir

| | Fikir | Dayanak | İmza anı | Özgünlük / Uyum / Yapılabilirlik / Taşınabilirlik |
|---|---|---|---|---|
| A. İçerik | **Her soru bir kat aydınlatır.** Akşam çöker, beş soru beş katın ışığını yakar. | Örnek binada tam beş kat var, sitede her hizmet için tam beş soru var. | Kat kat yanan bina | 5 / 5 / 4 / 1 |
| B. Ad | Karşı kaldırımdan bakış: site, sokağın öbür yanından izlenen tek bir manzaradır. | “Vista” manzara demek. | Kadrajın sokak boyunca kayması | 3 / 4 / 3 / 3 |
| C. Süreç | Arsa payı defteri: her bölüm bir satır, satırlar eşitlenince sayfa kapanır. | Kat karşılığı bir paylaşımdır. | Satırların denkleşmesi | 3 / 3 / 4 / 4 |

**Seçilen: A.** B’den tek bir şey alındı: bina her yerde sokaktan, göz hizasından görünür.

## Fikir kartı

```
Fikir:      Akşam olur; sorduğunuz her soru binada bir katın ışığını yakar.
Dünya:      Mavi saatte, sokağın karşısından bakılan bir apartman.
İmza:       Aynı 3B modelden katman katman hesaplanmış ışık; katlar gerçekten tek tek yanar.
Duygu:      İçinde birinin olduğu bir eve bakmanın sakinliği.
Eylem:      Yanmak. Önce ışık gelir, hareket 0,15–0,3 sn sonra izler.
Kare:       Mavi göğün önünde, balkon kavisleri yanan köşe ve “Arsadan daireye.”
```

## Sistem

**Renk.** Render’ın kendi akşamından alındı.

| Rol | Değer | Nerede |
|---|---|---|
| zemin | `#13211F` | sayfa |
| zemin-2 | `#1B302C` | ikinci kat, form alanı |
| defne | `#24453D` | süreç bölümü |
| yazı | `#EDE6D8` | başlık ve gövde |
| sönük | `#AEBAB2` | yardımcı metin |
| bronz | `#C7A27B` | ince çizgi, sıra numarası |
| ışık | `#F2C98F` | yanan pencere: ana düğme, seçili öğe, başlıkta yanan söz |

Saf siyah ve saf beyaz yok. Sıcak renk yalnızca “yanan” şeylerde kullanılır; bir öğe sıcaksa ya basılabilir, ya seçilidir ya da başlığın yanan sözüdür.

**Yazı.** Başlıkta Funnel Display (400), gövdede DM Sans (400 ve 500). Kullanıcı daha modern bir yazı istedi; Cormorant Garamond kaldırıldı. Funnel Display’in harf dönüşleri balkon kavisine benzer, Türkçe harfleri tamdır. Vurgu eğik yazıyla değil ışıkla yapılır: her ana başlıkta tek söz yanar.

**Izgara.** Masaüstünde 12 kolon, telefonda 4. Metin hep 1. ve 7. kolondan başlar.

**Biçim.** Tek yuvarlak: balkon köşesi. Bölümler üst üste binen döşemeler gibidir, sağ üst köşeleri balkonun kavisiyle döner. Başka hiçbir öğe yuvarlatılmaz (tutamaç hariç).

**Hareket.** Tek eğri `cubic-bezier(.22,1,.36,1)`. Yanma eğrisi lambadan gelir: hızlı açılır, bir an düşer, yerine oturur. Tek saat (`lib/isik/saat.ts`); ekranda olmayan sahne durur.

**Bölüm düzenleri.** Her biri farklı.

```
1 Açılış         tam ekran sahne; yazı sol gökte, bina sağda
2 Beş soru       yapışkan bina | akan büyük sorular
3 Süreç          geniş çizim, altında dört sütun ve tek ilerleme çizgisi
4 Yakından       kenara dayanan büyük kare | seçilebilir üç soru
5 Sık sorulan    dar başlık | çizgili liste
6 Son çağrı      yukarı bakan kare; yazı gökyüzünde
```

**Dokunuşlar.** Ana düğme yanan bir penceredir, üstüne gelince parlar. Yol satırlarında ışık soldan dolar, ok 4 px ilerler. Menü bağlantısının altında balkon kavisi çizilir. Görünüm düğmelerinde aynı kavis, imzada kavisin ışıkla yeniden çizilmesi, ışık düğmesinde pencerenin parlaması aynı dili sürdürür.

**Bekleyiş.** Film bitince bina donmaz: ışık bir katta yavaşça kısılır, geri gelir, sıra başka kata geçer. Bir kat 4,6 saniye sürer. Görünür alanda değilken ve hareket azaltılmışken durur.

**Durağan hal.** Binanın ışıkları kısılıp açılmaya devam eder; ekran dışındayken ve “Hareketi azalt” açıkken durur.

## Sıradanlık sınaması

- “Koyu zemin, tek vurgu rengi” hazır kalıp. Fark: vurgu bir süs değil, binanın gerçek ışığı; yalnız yanan şeylerde var.
- “Sabit görsel, yanında kayan metin” sık görülür. Fark: görsel her soruda ölçülebilir biçimde değişir ve kat numarası soruya bağlıdır.
- Yumuşak kaydırma katmanı ve animasyon kitaplığı bilerek kullanılmadı. Brief’in kuralı ve telefon hızı bunu gerektiriyor.

# Üçüncü sürüm: arsa, bina, daire

Ek istek: site hem kat karşılığı inşaatı hem **daire içi tadilatı** anlatsın, **hareket çeşidi artsın**.

**Fikir büyür, değişmez.** Yanan ışığın arkasında bir oda var. Site üç ölçekte ilerler: arsa (çizim), bina (ışık), daire (iş). Kamera sokaktan pencereye, pencereden odaya girer.

**Hareket kuralı.** Hareket süs değildir, anlattığı işin kendi hareketidir. Bir hareket sitede iki ayrı işi anlatmaz.

| Yer | Hareket | Neden bu |
|---|---|---|
| Açılış | Kat kat yanma | Bina yaşamaya başlar |
| Yol satırları | Üstüne gelince sahne o yolu gösterir: çizim, bina ya da tek bir daire | Seçenek, sonucunu önceden gösterir |
| Pencere | Cephenin içinden geçme | Dışarıdan içeriye |
| Oda | Dökülme, çizilme, sürülme, döşenme, oturma, yanma | Altı iş, altı usta |
| Beş soru | Katların birikerek yanması | Her soru bir kat |
| Süreç | Çizimin yerden yükselmesi | Yapı bu sırayla çıkar |
| Yakından | Balkon yay çizerek, kırıcı dilim dilim, kapı ortadan açılarak gelir | Her kare gösterdiği şeyin biçimiyle açılır |
| Oda planı | Duvar çizgilerinin çizilmesi, seçilen odanın aydınlanması | Plan böyle okunur |
| Malzeme | Duvar rulo, zemin tahta, dolap parça olarak değişir | Malzeme böyle değişir |
| Kat farkı (kat karşılığı) | Bina katlarına ayrılır; seçilen kat çekmece gibi önce geri çekilir, sonra öne çıkar | Payınıza düşen daireyi binadan ayırıp bakarsınız |
| Tadilat açılışı | Floresan titreyerek yanar | Eski dairenin lambası böyle açılır |
| Yan gösterge | Asansör kabini | Sayfada hangi katta olduğunuz |

**Kaydırma.** Oda sahnesi yapışkan bir bölümdür; tarayıcının kendi kaydırması kullanılır, hız ve yön ziyaretçidedir.

**Bölüm sırası.** Açılış, içeri girme, beş soru, süreç, yakından, sık sorulanlar, son çağrı. Tadilat sayfası: film, oda planı, malzeme, beş soru. Kat karşılığı sayfası: bina, kat farkı, beş soru.

**Başlık.** “Burada ne yükselebilir?” yalnız arsayı anlatıyordu. Yeni başlık “Arsadan daireye.” iki işi birlikte söyler ve sayfanın yolunu anlatır. Eskisi `baslikSecenekleri` içinde durur.

**Hizmetler.** Öne çıkan iki iş kat karşılığı inşaat ve daire içi tadilattır. Kentsel dönüşüm üçüncü yol olarak kaldı.

**Hareket azaltılmışken** oda sahnesi iki durağan kareye (önce, sonra) ve altı işin listesine döner.
