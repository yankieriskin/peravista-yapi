# PeraVista Yapı web sitesi

Next.js (App Router), TypeScript ve CSS Modules. Telefon öncelikli, tek sayfalık daire içi tasarım sitesi.
Sayfalar sunucuda hazırlanır; yazı tipleri ve görseller bu klasördedir, dışarıya istek gitmez. Tasarım kararları `DESIGN.md` içinde.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
```

Telefondan bakmak için telefon aynı Wi-Fi'dayken `localhost` yerine bilgisayarın ağ adresi yazılır (`ipconfig getifaddr en0`).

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

- Yalnız önizlemedir. Form talep almaz, sayfalar arama motorlarına kapalıdır (`noindex`). Eski adresler burada yönlenmez, "bulunamadı" sayfasını açar.
- Gerçek form için sunucu gerekir; asıl yayın `npm run build` ve `npm run start` ile çalışan bir yere yapılır.
- Bu komut `.next` klasörünü de yeniler: ardından `npm run start` çalıştıracaksanız önce yeniden `npm run build` yapın.
- `*.sunucu.ts` dosyaları bu kopyaya girmez. Alt klasör yolu `lib/yol.ts` içindedir.

## İçeriği değiştirme

| Ne | Nerede |
| --- | --- |
| Bütün yazılar | `icerik/metin.ts` |
| Dört oda, üçer malzeme, görsel açıklamaları | `icerik/odalar.ts` |
| Telefon, WhatsApp, e-posta, adres, unvan | `icerik/kurum.ts` (`null` olan alan sitede görünmez) |
| Aydınlatma metni | `icerik/belgeler.ts` |

Kat karşılığı için ayrı sayfa yoktur: sayfanın sonunda tek satır ve formda “Arsa, bina” konusu vardır.
Eski adresler (`/kat-karsiligi`, `/daire-ici-tadilat`, `/kentsel-donusum`, `/projeler`) geçici olarak ana sayfaya yönlenir.

## Görseller

Bütün odalar `gorsel-atolyesi/oda` klasöründe kodla kurulmuş, bu Mac’in ekran kartında izlenerek üretilmiştir. Hepsi konsepttir;
tamamlanmış iş olarak sunulmaz ve her görüntüde “Konsept görselleştirme” yazar.

```bash
cd gorsel-atolyesi/oda
./uret.sh                      # odaları üretir (yaklaşık yarım saat; yalnız Mac). Var olanı atlar: birini yenilemek için cikti/<ad>.json silinir
./numune.sh                    # malzeme örnekleri
node paketle.mjs               # site boylarına çevirir: public/pv ve icerik/olculer.json
node paketle.mjs mutfak        # yalnız adı böyle başlayanları (tamamı ilk kez üretildikten sonra)
```

- Her oda için ışığı açık ve kapalı kare, derinlik haritası, öndeki eşyanın örtme payı ve eşyasız arka kat (lambanın halesi ayrı) üretilir. Işık anahtarı, malzeme geçişi ve göz hareketi bunlardan doğar (`lib/gl`).
- Hazır resimler 10 bit AVIF’tir, açamayan tarayıcıya WebP gider. Açılıştaki ışık katmanlarında yeşil ve mavi, kırmızıya oranıyla saklanır; böylece koyu tavanda renk lekesi kalmaz. `paketle.mjs` içindeki `renkSakla` ile `lib/gl/giris.ts` içindeki `coz()` birlikte değişmelidir.
- Ekran kartı yoksa, görseller inmezse ya da ziyaretçi hareketi azalttıysa hazır resimler kalır; site eksiksiz çalışır.
- Gerçek iş fotoğrafı gelince derinlik haritası olmadan da konabilir: oda hazır resim olarak durur.
- Logo `lib/logo.ts` içindedir. `npm run simgeler -- http://localhost:3000/` sekme simgelerini ve paylaşım görselini yeniden üretir.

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

{ "tur": "on-gorusme", "istekNo": "…", "zaman": "…", "konu": "daire | salon | mutfak | banyo | yatak | arsa",
  "telefon": "+90…", "ad": null, "begendigi": "Mutfak: meşe ve traverten", "aydinlatmaSurumu": "…" }
```

- `begendigi`, ziyaretçinin odada seçtiği malzemedir; seçmediyse `null` gelir.
- Alıcı imzayı doğrulamalı, eski zamanlı istekleri reddetmeli, aynı `Idempotency-Key` ile gelen isteği ikinci kez kaydetmemeli.
- Başka bir kanala geçmek için yalnız `lib/gorusme/gonder.ts` değişir.
- Hız sınırı: kişi başına 10 dakikada 6, toplam 120 istek. Bellekte tutulur ve ilk `X-Forwarded-For` adresine bakar. Birden fazla sunucu örneğinde
  ya da bu başlığı kendisi yazmayan bir vekil sunucuda, önüne CDN/WAF düzeyinde bir sınır da koyun.
- Telefon, ad ve form içeriği günlüğe, adrese ya da tarayıcı depolamasına yazılmaz. Barındırma sağlayıcısının kendi istek kayıtlarını ayrıca denetleyin.

## Önizleme ve yayın farkı

| | Önizleme (varsayılan) | Yayın (`SITE_ORTAM=yayin`) |
| --- | --- | --- |
| Arama motorları | kapalı (meta ve `X-Robots-Tag`) | açık, site haritası bildirilir |
| Form | yukarıdaki üç koşula bağlı | aynı üç koşula bağlı |

`SITE_ORTAM` derlerken ve çalıştırırken aynı olmalı.

## Olay sayımı

Kapalıdır. `NEXT_PUBLIC_OLAY=acik` tek başına bir şey göndermez; `olayAlicisiniBagla` ile izin denetimi yapan bir alıcı da bağlanmalıdır
(`lib/olay.ts`). Yalnız sabit olay adı ve konu geçebilir: pencerenin açılması, form başlangıcı, sunucunun kabul ettiği talep.
Odalarda gezmek ve ışığı sürüklemek olay değildir.

## Yayından önce

`npm run hazirlik` eksikleri listeler. Ayrıca:

- [ ] Ticari unvan, telefon, e-posta ve adres şirket kayıtlarıyla karşılaştırıldı
- [ ] Aydınlatma metni gerçek veri akışına göre hazırlandı ve onaylandı (alıcı, saklama süresi, barındırma ülkesi dahil)
- [ ] Gerçek kanala şirketin kendi numarasıyla bir deneme talebi gönderildi ve ulaştığı görüldü
- [ ] Kanal kapatılıp formun hata gösterdiği doğrulandı
- [ ] Yayın adresinde `robots.txt`, `sitemap.xml`, canonical ve paylaşım görseli açıldı
- [ ] Sayfalar gerçek iPhone (Safari) ve Android cihazda, VoiceOver ya da TalkBack ile denendi
- [ ] LCP, INP ve CLS yayından sonra gerçek ziyaretçi verisiyle ölçüldü (hedef: 2,5 sn, 200 ms, 0,1)
