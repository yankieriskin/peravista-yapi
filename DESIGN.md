# PeraVista Yapı, tasarım (4. sürüm)

**Kime:** dairesini yeniletmek isteyen ev sahibi, çoğu telefonda. **İş:** odaları görsün, "Görüşme iste"ye bassın.
**Ölçü:** chrondesign.co. Siyah zemin, kenardan kenara görüntü, az yazı, beyaz köşeli düğme. Toplam 4–5 telefon ekranı; hiçbir bölüm yapışıp kaydırma beklemez.

## Fikir
Logodaki şerit odanın lambasıdır: açılışta çizilir, tavana çıkar, evi aydınlatır. Öteki her şey aynı kurala uyar: ışık yanar, söner, yayılır.

## Görünüş
- Zemin `#000`, yükselen yüzey `#0d0d0e`, çizgi `#2b2b2e`, ikincil yazı `#a6a6ab`, yazı ve düğme `#fff`, hata `#ffa08c`. Renk yalnız odalardan gelir.
- Köşe yuvarlağı yok. Gölge, cam, renk geçişli yazı, başlık üstü küçük etiket yok.
- Başlık Funnel Display 700, büyük harf (CSS ile, `lang="tr"`), aralık −0,035em. Telefonda ana başlık ekran eninin %15,6'sı. Gövde DM Sans.
- Düğme: beyaz zemin, siyah yazı. Basınca 0,97. Üst çubuktaki düğme yalnız çerçevedir, asıl düğmeyle yarışmaz.
- Üzerine gelme ve basma tek kurala bağlıdır: yanan ışığını yayar, sönük duran yanar. Beyaz düğmenin ışığı çevresine taşar; çerçeveli düğme, kapat düğmesi ve bağlantı logonun kesik açısıyla ışıkla dolar, oda adının içinden ışık geçer, form seçeneğinin altından ışık yürür, logo yeniden çizilip parlar (işaret tavandayken çubuktaki yazı parlar). Üstüne gelinen oda adı bakılan ad kadar yanmaz: iki oda birden seçili görünmez. Yalnız renk değiştiren asıl hedef yoktur.
- Resim üstündeki yazının arkası koyulaşır: telefonda bütün üst kenar, geniş ekranda yalnız iki köşe. Lamba hiçbir ekranda grileşmez. En kötü yerde küçük yazı 4,5:1, büyük yazı ve logo 3:1 karşıtlığın altına inmez.
- Üst çubuk sayfanın en başında saydamdır, sayfa kayar kaymaz siyah zemini gelir. Logo işareti tek yerdedir: ya tavandaki lambadır ya çubuktadır; lamba ekrandan çıkınca çubukta çizilir, son ekranda lamba yanarken çubuktaki yine söner. Sayfanın sonunda çubuğun zemini kalkar: lambanın ışığı üstte düz bir çizgiyle kesilmez. Ekranda sayfanın kendi "Görüşme iste" düğmesi varken çubuktaki söner: iki özdeş düğme yan yana görünmez.
- Dört sözün her biri satırı kenardan kenara doldurur (`Adimlar.tsx`, ölçüler harflerin gerçek eninden). Sırası gelmemiş söz karanlıkta 3:1 karşıtlıkla okunur. Ş ya da Ç geçen sözün açıklaması biraz daha aşağıdadır: çengel yazıya yaklaşmaz.
- Oda adları sığmıyorsa bakılan ad sol kenara gelir; son ad ekrana girince şerit durur, oradan sonra yalnız ışık yürür.
- Son ekran tek karedir: lamba, söz, düğme, arsa satırı ve alt bilgi birlikte sığar, üstteki bölüm görünmez. Lambanın boyu ekranın boyuna bağlıdır; basık pencerede küçülür, kesilmez. Alt bilgide logo yoktur, çünkü çubuk her ekranda durur.
- Ölçü, telefonun kendisi değil tarayıcı çubukları açıkken kalan boydur (`svh`; iPhone'da 390×664). O boyda da odaların adları, oda ve malzemeleri birlikte, "Aynı mutfak." başlığı da resmiyle birlikte tek ekrana sığar. Geniş ekranda da öyledir (`Odalar.module.css`, `OnceSonra.module.css`).
- İki satırlık büyük harfte Ş'nin çengeli alttaki İ'nin noktasına değmesin diye satır aralığı en az 1,2'dir.
- Geniş ekranda yandaki oda karanlık durur; düğmesi ve malzemeleri görünmez, dokununca o odaya geçilir. Tek parlak yer bakılan odadır.
- Malzeme kutularının çevresinde ince bir çizgi vardır: siyah meşe siyah zeminde kaybolmaz.
- Dokunma alanı en az 44 px. Kenar boşluğu (`--kenar`) yan çevrilmiş telefonda çentiği sayar.
- Yüksek karşıtlık kipinde zemin ve gölge kalkar: düğmeler çerçevesiyle, seçimler çizgisiyle, bağlantılar altı çizili tanınır.

## Sayfa
1. Açılış: oda + "Daire içi tasarım" + Görüşme iste + ışık anahtarı
2. Odalar: Salon, Mutfak, Banyo, Yatak odası; her birinde üç malzeme
3. Aynı mutfak: önce / sonra
4. Dört söz: Konuşuruz, Ölçeriz, Tasarlarız, Uygularız
5. Kapanış: lamba + Görüşme iste + arsa ya da bina için tek satır

`/iletisim`: telefonda üstte bir oda, altında form. Geniş ekranda oda ekranın sol 11/21'inde sabit durur, form sağdadır; masaüstünde kaydırma gerekmez. "Neresi için?" cevabı değişince o odanın ışığı yanar; "Arsa, bina"da oda karanlık, pencerede şehir kalır.
Odada beğenilen malzeme formda seçili odanın altında küçük örneğiyle görünür; başka oda seçilince gider.
"Bütün daire" açılıştaki odanın aynısıdır, aynı kareyi aynı ölçüde kullanır.
Talep gerçekten alınınca pencerenin arkası aydınlanır, başlığı çekilir; geriye yalnız "Görüşme talebiniz alındı." kalır.
Bulunamayan sayfa: ışığı kapalı salon. Anahtar ışığı açar. Ana sayfaya dönerken de önce ışık yanar, ana sayfa aynı odayla aydınlık açılır.

Telefonda açılış odası biraz yukarı ve sola alınır: lamba başlığın hizasına oturur. Dik tablette ve geniş ekranda yazı sol altta kalır, odanın gerisi aydınlıktır. Yan çevrilmiş telefonda başlık küçülür.

## Hareket
- Sıra her yerde aynıdır: önce lamba, sonra oda, sonra yazı.
- Açılış ilk ziyarette 2,6 saniyedir; söz ve düğme ilk andan gri okunur, lamba yanınca parlar. O sürede ışık anahtarı da kapalı durur. Sayfa yenilenince işaret çizilmez, oda lambasından yanar, yazı ardından gelir (1 sn). Sitenin başka sayfasından tam yüklemeyle gelince oda zaten aydınlıktır, yalnız yazı yanar. Tarayıcıya kayıt yazılmaz. (`app/layout.tsx`, `data-giris`)
- Işık lambasından yayılır; durgun resimlerde de (`globals.css`, `data-yayil`): görüşme sayfasında konu değişince eski oda loş hâlde altta kalır, yenisi onun üstüne kendi lambasından yanar; arada kara ekran görünmez (`OdaIsigi.tsx`). Yeni malzeme duvarın dibinden başlar, ışık duvarı tırmanırken değişir (1,2 sn).
- Giriş eğrisi `cubic-bezier(.23,1,.32,1)`, yer değiştirme `cubic-bezier(.77,0,.175,1)`. Görüşme penceresi eğriyle değil yayla gelir (0,44 sn, sekmesiz). Parmakla itilip bırakılınca hızının götüreceği yere bakar: üçte birinden aşağıya varıyorsa kapanır.
- Arayüz tepkisi 300 ms altında; parmakla sürüklenen şeyler yayla durur ve hızını korur.
- Yazılar kayarak değil, üstlerinden ışık geçerek gelir (`.yanar`). Harf noktaları ve çengeller maskede kesilmesin diye başlık kutusu 0,2em taşar.
- Sayfa değişince oda ekranda kalır: görüşme sayfasındaki oda büyüyüp açılış odası olur (`KalanOda.tsx`, 0,68 sn), yazı ve form kararır, yenisi ışıkla gelir. Telefonda oda aşağı büyürken alt kenarı yumuşaktır; üstteki ad da kararır, lamba yerine oturunca yanar, önünden geçmez. Geçiş adları `globals.css` içindedir, çünkü CSS Modules bu adları değiştirir.
- Önce / sonra perdesi gözün hizasından geçen düz bir ışık düzlemidir: her yüzeyi ekranda aynı dik çizgide keser, ışığı yakınındaki yüzeylere düşer. Perde eski mutfakla girer, bir kez kendiliğinden açılıp yüzde 46'da durur. Kolun yanında "Işığı çekin" yazar, ilk dokunuşta gider. Dokunan parmak tanıtımı keser; parmak durup kalkarsa perde olduğu yerde kalır.
- Durgunken yaşayanlar: penceredeki şehir ışıkları ve su, salondaki şömine, gözün çok yavaş salınımı. Süs için hareket eklenmez.
- Klavye: her durak ekranda ve çerçevelidir; ekran dışındaki oda adına odak gelince şerit adı içeri alır, oda ancak Enter ile değişir.
- Tek saat: `lib/saat.ts`. Ekranda olmayan sahne çizilmez; kimse dokunmuyorsa iki karede bir çizilir. Kare hızı düşerse yalnız keskinlik azalır.
- Hareketi azalt: perde ortada durur, yer değiştirme yok, görüntüler hazır resimdir; ışık anahtarı ve malzeme değişimi çalışır.

## Görüntüler
`gorsel-atolyesi/oda` klasöründe kodla kurulan odalar ekran kartında izlenerek üretilir. Hiçbiri tamamlanmış proje değildir; her görüntüde "Konsept görselleştirme" yazar.
- Her oda iki kat üretilir: öndeki eşya kendi örtme payıyla, arkasındaki oda eşyasız. Göz kayınca eşyanın arkasında gerçek duvar görünür, kenarlar yırtılmaz.
- Arka kat lambanın halesi olmadan, yarım boy saklanır. Hale ayrı bir kattır ve beyaza kalan payın oranı olarak eklenir (`parilti` `paketle.mjs` içinde, `katla` `lib/gl/ortak.ts` içinde; ikisi birlikte değişir). Göz kayınca hale lambayla gider, perde bir lambayı kesince yerinde iz kalmaz.
- Şöminenin alevi `gorsel-atolyesi/oda/alev.mjs` ve `lib/gl/alev.ts` içinde aynıdır; biri değişirse öteki de değişir.
- Odaların karartması `lib/gl/oda.ts` ve `Odalar.module.css` içinde aynı değerlerdir.
- Taş yüzeyler honludur (mat parlar, ayna gibi yansıtmaz); adanın altında ince bir ışık şeridi zemini ayırır.
- Işık katmanlarının tavanı aşan pikseli üç kanalda birlikte kısılır (`paket.swift`, `katmanYaz`): abajur kendi renginde kalır, sarıya ya da yeşile dönmez.
- Film tonu (`baski`) iki yerde aynıdır: `lib/gl/ortak.ts` ve `paketle.mjs`. Hazır resim ile canlı sahne arasında geçiş görünmez.
- Derinlik haritasında kırmızı kanal eşyanın kendisi (göz kayınca), yeşil kanal ince parçaları saymayan hacimdir (ışığın ve malzemenin yürüyüşü).
