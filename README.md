# PeraVista Yapı web sitesi

Next.js (App Router), TypeScript ve CSS Modules. Kat karşılığı inşaat, daire içi tadilat ve kentsel dönüşüm için Türkçe site.
Sayfalar sunucuda hazırlanır; yazı tipleri ve görseller bu klasördedir, dışarıya istek gitmez.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
```

Denetimler:

```bash
npm run tip          # tip denetimi
npm run lint
npm run test:derle   # testlerin kullandığı iki derleme: önizleme ve yayın
npm test             # tarayıcı testleri
npm run hazirlik     # yayından önce eksik kalanlar
```

Testler sahte bir teslim sunucusunu kendisi açar, gerçek adrese istek atmaz. Yüklü Chrome ile çalıştırmak için
`CHROME_YOLU` değişkenine Chrome’un yolunu verin; yoksa `npx playwright install chromium`.


## GitHub Pages kopyası

`npm run pages -- --yukle` siteyi sunucusuz derler ve `gh-pages` dalına gönderir: https://yankieriskin.github.io/peravista-yapi/

- Yalnız önizlemedir. Form talep almaz, sayfalar arama motorlarına kapalıdır (`noindex`).
- Gerçek form için sunucu gerekir; asıl yayın `npm run build` ve `npm run start` ile çalışan bir yere yapılır.
- `*.sunucu.ts` dosyaları bu kopyaya girmez. Alt klasör yolu `lib/yol.ts` içindedir.

## İçeriği değiştirme

| Ne | Nerede |
| --- | --- |
| Telefon, WhatsApp, e-posta, adres, unvan | `icerik/kurum.ts` (`null` olan alan sitede görünmez) |
| Ana sayfa metinleri, ana başlık seçenekleri (`aktifBaslik`) | `icerik/anasayfa.ts` |
| Üç hizmet, beşer soru ve açıklamaları | `icerik/hizmetler.ts` (ana sayfa, hizmet sayfası, kopya ve baskı aynı veriyi kullanır) |
| Tadilat sayfası: oda planı ve malzeme seçenekleri | `icerik/tadilat.ts` |
| Kat karşılığı sayfası: iki daire arasındaki dört fark | `icerik/kat-karsiligi.ts` |
| Sık sorulanlar | `icerik/sik-sorulanlar.ts` |
| Aydınlatma metni | `icerik/belgeler.ts` |
| Gerçek projeler | `icerik/projeler.ts` |

Projeler: yer, firmanın rolü, tarihli saha fotoğrafı ve künyesi olan ilk kayıt eklendiğinde “Projelerimiz” menüye,
site haritasına ve `/projeler` adresine kendiliğinden gelir. O zamana kadar 404 döner. Konsept görseller buraya eklenmez.

## Görselleri değiştirme

Binanın ışığı canlıdır. Sayfa önce hazır bir fotoğraf gösterir, sonra aynı kareyi tarayıcıda yeniden aydınlatır
(`lib/isik`). Aydınlatma çalışmazsa ya da cihaz hareketi azaltıyorsa hazır fotoğraf kalır.

- Bütün kareler `public/peravista/aksam/` içindedir; hangi karenin nerede kullanıldığı `icerik/gorseller.ts` dosyasında yazar.
- Bina ya da çizim yoksa aynı dosyada `null` yapın: kalan katman tam görünür, karşılaştırma düğmeleri gizlenir.
- Kareler bu proje için hazırlanan tek bir 3B modelden üretildi. Bir konsepttir, yapılmış bir binayı göstermez.
- Örnek daire `public/peravista/daire/` içindedir. Aynı odanın yedi hâli hazır karedir; aradaki işi (sökme, boya, parke) tarayıcı çizer
  (`lib/oda`). Bu da bir konsepttir, yapılmış bir dairenin öncesi ve sonrası değildir. Çizilemezse iki durağan kare ve iş listesi kalır.
- `npm run paylasim` sosyal paylaşım görsellerini, favicon’u ve apple-icon’u yeniden üretir.
- `npm run film -- http://localhost:3000 kareler.jpg` açılış sahnesinin kare sayfasını çıkarır.
- Logo geçicidir: `components/Imza.tsx`, `app/icon.svg`, `public/peravista/pv.svg`.

Modeli değiştirip kareleri yeniden üretmek için (uzun sürer):

```bash
gorsel-atolyesi/aksam-uret.sh ham                 # ışıkları ayrı ayrı üretir
node gorsel-atolyesi/aksam-cikti.mjs ham          # site boylarına çevirir
node gorsel-atolyesi/cizim.mjs gorsel-atolyesi/cizgi.json
gorsel-atolyesi/daire-uret.sh ham                 # örnek daire ve pencere (yaklaşık 15 dakika)
node gorsel-atolyesi/daire-cikti.mjs ham
```

Yazı tipleri: başlıkta Funnel Display, metinde DM Sans. İkisi de `app/fonts` içindedir ve açık lisanslıdır.

## Görüşme formunu bağlama

Form, üç şey birlikte hazır olana kadar “Önizleme · Bu form veri göndermiyor.” durumunda kalır ve veri almaz:

1. `GORUSME_WEBHOOK_URL`: talebin gideceği HTTPS adresi (CRM ya da kendi servisiniz)
2. `GORUSME_WEBHOOK_SECRET`: en az 24 karakterlik gizli anahtar
3. `icerik/belgeler.ts`: şirketin onayladığı aydınlatma metni, sürümü ve `onayli: true`

Değerleri `.env.local` dosyasına ya da barındırma panelindeki ortam değişkenlerine yazın (`.env.example` boş örnektir).

Sunucu şu isteği gönderir; yalnız 2xx yanıt “alındı” sayılır, 8 saniyede yanıt gelmezse ziyaretçi hata görür:

```
POST <GORUSME_WEBHOOK_URL>
Content-Type: application/json
Idempotency-Key: <istekNo>
X-PeraVista-Zaman: <ISO tarih>
X-PeraVista-Imza: sha256=<HMAC-SHA256(anahtar, zaman + "." + gövde)>

{ "tur": "on-gorusme", "istekNo": "…", "zaman": "…", "konu": "arsa | daire | bina | belirsiz",
  "telefon": "+90…", "ad": null, "ilIlce": null, "aydinlatmaSurumu": "…" }
```

- Alıcı imzayı doğrulamalı, eski zamanlı istekleri reddetmeli, aynı `Idempotency-Key` ile gelen isteği ikinci kez kaydetmemeli.
- Başka bir kanala geçmek için yalnız `lib/gorusme/gonder.ts` değişir.
- Hız sınırı: kişi başına 10 dakikada 6, toplam 120 istek. Bellekte tutulur ve ilk `X-Forwarded-For` adresine bakar. Birden fazla sunucu örneğinde
  ya da bu başlığı kendisi yazmayan bir vekil sunucuda, önüne CDN/WAF düzeyinde bir sınır da koyun.
- Telefon, ad ve form içeriği günlüğe, adrese ya da tarayıcı depolamasına yazılmaz. Barındırma sağlayıcısının kendi istek kayıtlarını ayrıca denetleyin.

## Önizleme ve yayın farkı

| | Önizleme (varsayılan) | Yayın (`SITE_ORTAM=yayin`) |
| --- | --- | --- |
| Arama motorları | kapalı (meta ve `X-Robots-Tag`) | açık, site haritası bildirilir |
| Kopyalanan listenin sonunda sayfa bağlantısı | yok | var |
| Form | yukarıdaki üç koşula bağlı | aynı üç koşula bağlı |

`SITE_ORTAM` derlerken ve çalıştırırken aynı olmalı.

## Olay sayımı

Kapalıdır. `NEXT_PUBLIC_OLAY=acik` tek başına bir şey göndermez; `olayAlicisiniBagla` ile izin denetimi yapan bir alıcı da bağlanmalıdır
(`lib/olay.ts`). Yalnız sabit olay adı ve hizmet türü geçebilir: hizmet seçimi, liste kopyalama, paylaşma, form başlangıcı, sunucunun kabul ettiği talep.
Görseli sürüklemek olay değildir.

## Yayından önce

`npm run hazirlik` eksikleri listeler. Ayrıca:

- [ ] Ticari unvan, telefon, e-posta ve adres şirket kayıtlarıyla karşılaştırıldı
- [ ] Aydınlatma metni gerçek veri akışına göre hazırlandı ve onaylandı (alıcı, saklama süresi, barındırma ülkesi dahil)
- [ ] Hizmet sayfalarındaki sorular ve açıklamalar şirket ve hukuk danışmanı tarafından okundu
- [ ] Gerçek kanala şirketin kendi numarasıyla bir deneme talebi gönderildi ve ulaştığı görüldü
- [ ] Kanal kapatılıp formun hata gösterdiği doğrulandı
- [ ] Yayın adresinde `robots.txt`, `sitemap.xml`, canonical ve paylaşım görselleri açıldı
- [ ] Sayfalar gerçek iPhone (Safari) ve Android cihazda, VoiceOver ya da TalkBack ile denendi
- [ ] LCP, INP ve CLS yayından sonra gerçek ziyaretçi verisiyle ölçüldü (hedef: 2,5 sn, 200 ms, 0,1)
