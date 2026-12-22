/**
 * Bütün görsel varlıklar buradan değişir. Hepsi aynı 3B konsept modelden üretilir (gorsel-atolyesi/).
 * `genis` yatay, `dikey` telefon ekranı içindir; ikisi aynı kameradan bakar.
 */
export type Gorsel = { ad: string; boylar: readonly number[]; en: number; boy: number; klasor?: "daire" };
export type Ikili = { genis: Gorsel; dikey: Gorsel };

const ikili = (son: string): Ikili => ({
  genis: { ad: `genis-${son}`, boylar: [1200, 1800, 2400], en: 2250, boy: 1240 },
  dikey: { ad: `dikey-${son}`, boylar: [780, 1170], en: 1000, boy: 2180 },
});

/** Konsept bina. `null` yazılırsa yalnız çizim görünür, karşılaştırma düğmeleri gizlenir. */
export const bina: { tek: Ikili; yanik: Ikili; sonuk: Ikili; alt: string } | null = {
  tek: ikili("tek"),
  yanik: ikili("yanik"),
  sonuk: ikili("sonuk"),
  alt: "Taş cepheli, yuvarlak balkonlu örnek apartmanın mimari görselleştirmesi",
};

/** Boş arsa ve üstündeki ışıklı çizim. `null` yazılırsa yalnız bina görünür. */
export const arsa: { zemin: Ikili; cizim: { genis: string; dikey: string } } | null = {
  zemin: ikili("arsa"),
  cizim: { genis: "/peravista/aksam/cizim-genis.svg", dikey: "/peravista/aksam/cizim-dikey.svg" },
};

export const kapi: Gorsel = { ad: "kapi", boylar: [800, 1280, 1920], en: 1400, boy: 1060 };
export const kavis: { yanik: Gorsel; sonuk: Gorsel } = {
  yanik: { ad: "kavis-yanik", boylar: [900, 1600, 2400], en: 2000, boy: 1280 },
  sonuk: { ad: "kavis-sonuk", boylar: [900, 1600, 2400], en: 2000, boy: 1280 },
};

/** Örnek dairenin aynı kameradan iki hâli. Kareler `public/peravista/daire` klasöründedir. */
const oda = (n: string): Ikili => ({
  genis: { ad: `oda${n}-genis`, boylar: [1440, 2160], en: 1800, boy: 1200, klasor: "daire" },
  dikey: { ad: `oda${n}-dikey`, boylar: [1100], en: 1000, boy: 1200, klasor: "daire" },
});
export const daire = {
  once: { gorsel: oda("0"), alt: "Örnek dairenin eski hâli: karo zemin, kahverengi dolaplar, floresan lamba" },
  sonra: { gorsel: oda("6"), alt: "Aynı odanın yeni hâli: meşe zemin, yuvarlak köşeli ada, iki sıcak lamba ve büyük pencere" },
} as const;

export const malzemeKareleri = { "6": oda("6"), "6m1": oda("6m1"), "6m2": oda("6m2") } as const;

export const gorselNotu = "Konsept görselleştirme";

const detay = (ad: string): Gorsel => ({ ad: `detay-${ad}`, boylar: [760, 1200, 1800], en: 470, boy: 376 });

export const detaylar: readonly { gorsel: Gorsel; alt: string; soru: string; yanit: string }[] = [
  {
    gorsel: detay("balkon"),
    alt: "Örnek apartmanın köşesi: tek yay çizen balkon kenarları, camlar ve alttan aydınlanan balkon tabanı",
    soru: "Balkonun köşesi nasıl dönüyor?",
    yanit:
      "Döşeme kenarı köşede kırılmıyor, tek bir yay çizerek yan cepheye geçiyor. Korkuluk ve cam aynı yayı izliyor; köşedeki oda iki yöne birden bakıyor.",
  },
  {
    gorsel: detay("kirici"),
    alt: "Örnek apartmanın düşey güneş kırıcıları; dikmelerin arasından odaların ışığı sızıyor",
    soru: "Düşey çizgiler cepheyi nasıl bölüyor?",
    yanit:
      "İnce dikmeler dört kat boyunca yükseliyor, yatay çizgiler kat hizalarını gösteriyor. Arkalarındaki pencereler tek bir yüzey gibi okunuyor.",
  },
  {
    gorsel: detay("giris"),
    alt: "Örnek apartmanın aydınlık girişi: iki basamak, ahşap yan duvar ve saksılar",
    soru: "Giriş sokaktan nasıl görünüyor?",
    yanit:
      "Kapı, ilk kat balkonunun altında içeri çekilmiş. İki basamak, ahşap yan duvar ve iki yanındaki saksılar girişi sokaktan ayırt ettiriyor.",
  },
];
