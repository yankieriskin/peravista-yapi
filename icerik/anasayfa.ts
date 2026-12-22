/**
 * Açılış başlığı seçenekleri. Aynı anda yalnız biri gösterilir: `aktifBaslik`.
 * Site kendiliğinden deney ya da takip başlatmaz; değiştirmek için bu değeri düzenleyin.
 */
export const baslikSecenekleri = {
  arsadanDaireye: { ilkSatir: "Arsadan", ikinciSatir: "daireye.", vurguluSatir: 2 },
  yukselebilir: { ilkSatir: "Burada ne", ikinciSatir: "yükselebilir?", vurguluSatir: 2 },
  payim: { ilkSatir: "Kat karşılığı teklifte", ikinciSatir: "payım nasıl belirlenir?", vurguluSatir: 2 },
  toplanti: { ilkSatir: "İlk apartman toplantısında", ikinciSatir: "ne sorulur?", vurguluSatir: 2 },
} as const;

export const aktifBaslik: keyof typeof baslikSecenekleri = "arsadanDaireye";

export const acilis = {
  ustSatir: "Kat karşılığı inşaat · Daire içi tadilat",
  altMetin:
    "Arsanızı kat karşılığı değerlendirmek, dairenizi ya da binanızı yenilemek için ilk görüşmeye beş soruyla hazırlanın.",
} as const;

/** Pencereden içeri giren sahne. İlk adım eski hâldir, sonraki altısı sırayla yapılan iş. */
export const iceriBolumu = {
  baslik: "Şimdi içeri girelim.",
  giris: "Aynı daire, altı iş.",
  kaydir: "Kaydırdıkça sırayla yapılır.", // yalnız hareketli sahnede görünür
  baglanti: "Daire içi tadilatı incele",
  yol: "/daire-ici-tadilat",
  not: "Konsept görselleştirme.",
  notEki: "Yapılmış bir dairenin öncesi ve sonrası değildir. İşlerin sırası daireye göre değişebilir.",
  adimlar: [
    { ad: "Eski daire", metin: "Önce neyin kalacağına, neyin gideceğine birlikte karar verilir." },
    { ad: "Söküm", metin: "Eski dolap, fayans ve zemin sökülür. Duvarın arkasındaki gerçek durum bu aşamada görünür." },
    { ad: "Tesisat", metin: "Su, gider ve elektrik hatları duvar kapanmadan yerine oturur. Priz yerleri mutfak planına göre belirlenir." },
    { ad: "Sıva ve boya", metin: "Duvarlar düzeltilir. Renk, küçük bir örnek yerine odanın kendi ışığında seçilir." },
    { ad: "Zemin", metin: "Parke sıra sıra döşenir. Tahtaların yönü pencereden gelen ışığa göre seçilir." },
    { ad: "Mutfak", metin: "Dolap, tezgâh ve fayans alınan ölçüye göre tek tek yerine oturur." },
    { ad: "Işık", metin: "Şantiye lambası söner, evin lambaları yanar. Son kontrol bu ışıkta yapılır." },
  ],
} as const;

export const sorularBolumu = {
  baslik: "İlk görüşmede ne sorulur?",
  giris: "Listeyi alın, istediğiniz firmayla konuşurken kullanın. Telefon ya da e-\u2060posta istemiyoruz.",
} as const;

export type SurecAdimi = { baslik: string; soru: string; konu: string; sonraki: string };

export const surec: { baslik: string; giris: string; not: string; adimlar: readonly SurecAdimi[] } = {
  baslik: "İlk görüşmeden teslim aşamasına",
  giris: "Konuşma dört durakta ilerler. Her durakta bir sorunuz yanıt bulur, bir sonraki adım belli olur.",
  not: "Bu sıra ön bilgi içindir. Her parselin, dairenin ve binanın koşulları farklıdır; resmî bir sürecin ya da kesin bir takvimin yerini tutmaz.",
  adimlar: [
    {
      baslik: "İhtiyacı anlamak",
      soru: "Arsam, dairem ya da binam için nereden başlayacağız?",
      konu: "Elinizdeki bilgileri, beklentinizi ve merak ettiklerinizi konuşuruz.",
      sonraki: "Eksik bilgileri birlikte listelemek.",
    },
    {
      baslik: "Yeri ve koşulları incelemek",
      soru: "Burada ne yapılabileceği nereden anlaşılır?",
      konu: "Arsada parsel ve imar koşullarına, dairede duvarlara ve tesisata, binada mevcut yapıya bakılır.",
      sonraki: "Olası seçenekleri yan yana koymak.",
    },
    {
      baslik: "Kapsamı ve paylaşımı konuşmak",
      soru: "Bana ne düşecek, neyi kim ödeyecek?",
      konu: "Kat karşılığında dairelerin dağılımı, tadilatta iş kalemleri ve malzeme; ikisinde de masraflar ve teslim kapsamı konuşulur.",
      sonraki: "Konuşulanları karşılaştırılabilir, yazılı bir teklife dönüştürmek.",
    },
    {
      baslik: "Uygulama ve teslimi planlamak",
      soru: "İnşaat sürerken ve sonunda beni ne bekliyor?",
      konu: "İş programı, taşınma, bilgilendirme düzeni ve teslimde bakılacak noktalar planlanır.",
      sonraki: "Planı, imzalanacak belgelerin ekine yazmak.",
    },
  ],
};

export const detayBolumu = {
  baslik: "Bir cepheye yakından bakın.",
  giris: "Tek bir konsept yapı, üç ayrıntı. Bu bir tasarım incelemesi; malzeme ya da uygulama taahhüdü değil.",
} as const;

export const kapanis = {
  baslik: "Şimdi sizin arsanızı ya\u00a0da dairenizi konuşalım.",
  dugme: "Ön görüşme iste",
} as const;
