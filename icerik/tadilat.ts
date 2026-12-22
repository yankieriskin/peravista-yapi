/** Tadilat sayfasının üç bölümü: odanın filmi, oda planı ve malzeme karşılaştırması. */
export const odaFilmiMetni = {
  aciklama: "Eski bir mutfak sırayla sökülür, tesisatı çekilir, boyanır, parkesi döşenir, dolabı kurulur ve lambaları yanar",
  ilerlet: "Tadilatı elle ilerlet",
  not: "Konsept görselleştirme",
} as const;

export type Oda = { ad: string; isler: readonly string[]; soru: string; neden: string };
export const planBolumu = {
  baslik: "Hangi odadan başlıyoruz?",
  giris: "Bir oda seçin. O odada çoğunlukla hangi işler yapılır ve sizin neye karar vermeniz gerekir, görün.",
  isBasligi: "Konuşulacak işler",
  soruBasligi: "Önce siz karar verin",
  planAciklamasi: "Örnek bir dairenin çizgi planı",
  odalar: {
    mutfak: {
      ad: "Mutfak",
      isler: ["Su, gider ve elektrik", "Dolap ve tezgâh", "Fayans", "Zemin", "Tezgâh aydınlatması"],
      soru: "Ocak, evye ve buzdolabı yerinde mi kalacak?",
      neden: "Yerleri değişirse boru ve priz de değişir. Bu yüzden dolap modelinden önce konuşulur.",
    },
    banyo: {
      ad: "Banyo",
      isler: ["Temiz su ve gider", "Su yalıtımı", "Seramik", "Lavabo, klozet, batarya", "Havalandırma"],
      soru: "Duş mu istersiniz, küvet mi?",
      neden: "Giderin yeri ve zemindeki eğim bu karara göre hazırlanır. Seramik yapıştıktan sonra değiştirmek zordur.",
    },
    salon: {
      ad: "Salon",
      isler: ["Priz ve anahtar yerleri", "Sıva ve boya", "Zemin", "Aydınlatma"],
      soru: "Koltuk, masa ve televizyon nerede duracak?",
      neden: "Priz ve lamba yerleri eşyaya göre belirlenir. Eşya planı olmadan başlanırsa uzatma kablosu kalır.",
    },
    yatak: {
      ad: "Yatak odası",
      isler: ["Gömme dolap", "Yatak başı priz ve ışık", "Sıva ve boya", "Zemin"],
      soru: "Dolap kapağı açılınca yatakla arasında yer kalıyor mu?",
      neden: "Kapağın sürme mi, açılır mı olacağını bu ölçü belirler. Ölçü, sıva bittikten sonra alınır.",
    },
    hepsi: {
      ad: "Bütün daire",
      isler: ["Söküm", "Tesisat", "Sıva ve boya", "Zemin ve kapılar", "Mutfak ve banyo"],
      soru: "İş sürerken nerede kalacaksınız?",
      neden: "Boş daire ile içinde yaşanan dairenin iş sırası farklıdır. Eşyaların yeri de takvime yazılır.",
    },
  } satisfies Record<string, Oda>,
} as const;
export type OdaAdi = keyof typeof planBolumu.odalar;

export type Malzeme = { ad: string; kare: "6" | "6m1" | "6m2"; alt: string; parcalar: readonly { yer: string; ad: string; renk: string }[] };
export const malzemeBolumu = {
  baslik: "Aynı oda, üç malzeme.",
  giris: "Küçük bir numune, akşam ışığında bütün duvarı göstermez. Aynı odayı üç malzemeyle, aynı lambaların altında karşılaştırın.",
  not: "Konsept görselleştirme. Renkler ekrana göre değişir, seçimi gerçek numuneyle yapın.",
  secenekler: [
    {
      ad: "Meşe ve defne",
      kare: "6",
      alt: "Meşe parke, ceviz dolap ve defne yeşili duvarla örnek mutfak",
      parcalar: [
        { yer: "Zemin", ad: "Meşe parke", renk: "#9a6a3c" },
        { yer: "Duvar", ad: "Defne yeşili boya", renk: "#33452f" },
        { yer: "Dolap", ad: "Ceviz kaplama", renk: "#6b3f22" },
        { yer: "Tezgâh", ad: "Damarlı açık taş", renk: "#d8cbb2" },
      ],
    },
    {
      ad: "Ceviz ve kiremit",
      kare: "6m1",
      alt: "Koyu ceviz parke, krem dolap ve kiremit rengi duvarla örnek mutfak",
      parcalar: [
        { yer: "Zemin", ad: "Koyu ceviz parke", renk: "#5e321d" },
        { yer: "Duvar", ad: "Kiremit rengi boya", renk: "#8f4526" },
        { yer: "Dolap", ad: "Krem lake", renk: "#dcc9a3" },
        { yer: "Tezgâh", ad: "Koyu taş", renk: "#4a3d33" },
      ],
    },
    {
      ad: "Taş ve çam",
      kare: "6m2",
      alt: "Gri taş karo, koyu çam yeşili dolap ve gri duvarla örnek mutfak",
      parcalar: [
        { yer: "Zemin", ad: "Gri taş karo", renk: "#7b7264" },
        { yer: "Duvar", ad: "Sıcak gri boya", renk: "#6a6255" },
        { yer: "Dolap", ad: "Koyu çam yeşili", renk: "#1f3429" },
        { yer: "Tezgâh", ad: "Beyaz taş", renk: "#e6e0d2" },
      ],
    },
  ] satisfies readonly Malzeme[],
} as const;
