import olculer from "./olculer.json";

/** Bir odanın hazır görüntüsünün kamerası: gölgelendirici her pikselin odadaki yerini bununla bulur. */
export type Olcu = {
  en: number;
  boy: number;
  konum: number[];
  tan: number[];
  kayma: number[];
  yakin: number;
  uzak: number;
  /** Öndeki eşyalar ayrı katta mı */
  on: boolean;
  /** Şömine kutusunun resimdeki yeri: x, y, en, boy (piksel) */
  oyuk?: number[];
};
export const olcu = (ad: string) => (olculer as unknown as Record<string, Olcu>)[ad]!;

export type Secenek = { ad: string; parca: readonly [string, string] };
export type Oda = {
  id: "salon" | "mutfak" | "banyo" | "yatak";
  ad: string;
  /** public/pv içindeki dosya adı */
  sahne: string;
  alt: string;
  secenekler: readonly [Secenek, Secenek, Secenek];
  /** Işığın odada yayılmaya başladığı yer (metre). `ayna`: iki yanda aynı lamba var */
  isik: readonly [number, number, number];
  ayna?: boolean;
  ates?: boolean;
};

export const odalar: readonly Oda[] = [
  {
    id: "salon",
    ad: "Salon",
    sahne: "ocak",
    alt: "Taş duvarın içinde ince uzun şömine, iki yanında dikey ahşap çıtalar, önünde iki koltuk ve iki yuvarlak sehpa",
    secenekler: [
      { ad: "Ceviz ve traverten", parca: ["ceviz", "traverten"] },
      { ad: "Meşe ve mermer", parca: ["mese", "mermer"] },
      { ad: "Siyah meşe ve siyah mermer", parca: ["siyahMese", "siyahMermer"] },
    ],
    isik: [0, 0.75, -3.1],
    ates: true,
  },
  {
    id: "mutfak",
    ad: "Mutfak",
    sahne: "mutfak",
    alt: "Taş tezgâhlı mutfak adası, önünde üç tabure, üstünde üç yuvarlak lamba, arkada boydan boya ahşap dolaplar",
    secenekler: [
      { ad: "Ceviz ve mermer", parca: ["ceviz", "mermer"] },
      { ad: "Meşe ve traverten", parca: ["mese", "traverten"] },
      { ad: "Siyah meşe ve siyah mermer", parca: ["siyahMese", "siyahMermer"] },
    ],
    isik: [0, 1.8, -1.6],
  },
  {
    id: "banyo",
    ad: "Banyo",
    sahne: "banyo",
    alt: "Arkasından ışık veren yuvarlak ayna, asılı lavabo dolabı, camın arkasında dikey karolu duş",
    secenekler: [
      { ad: "Traverten ve yeşil karo", parca: ["traverten", "karoYesil"] },
      { ad: "Mermer ve krem karo", parca: ["mermer", "karoKrem"] },
      { ad: "Traverten ve toprak karo", parca: ["traverten", "karoToprak"] },
    ],
    isik: [-0.56, 1.66, -2.6],
  },
  {
    id: "yatak",
    ad: "Yatak odası",
    sahne: "yatak",
    alt: "Dikey dikişli yüksek başlık, iki yanında asılı ince lambalar, keten örtülü yatak, solda pencere",
    secenekler: [
      { ad: "Ceviz ve pas rengi", parca: ["ceviz", "orguPas"] },
      { ad: "Meşe ve yeşil", parca: ["mese", "orguYesil"] },
      { ad: "Siyah meşe ve gri", parca: ["siyahMese", "orguKoyu"] },
    ],
    isik: [1.4, 1.16, -3.1],
    ayna: true,
  },
];
