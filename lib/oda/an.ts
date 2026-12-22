/**
 * Dairenin zaman çizelgesi (yonetmen-notu.md, “içeri giriyoruz”). Yalnız ilerlemeye bağlıdır: aynı yer hep aynı kareyi verir.
 * Aşama n, n-1. kareden n. kareye geçiştir: 1 söküm, 2 tesisat, 3 sıva ve boya, 4 zemin, 5 mutfak, 6 ışık.
 */
export type OdaAni = {
  asama: number;
  /** aşamanın ilerlemesi, 0–1 */
  p: number;
  /** kameranın pencereye uzaklığı (m); 0 ise içeride */
  uzak: number;
  /** kameranın odadaki yeri: sağa, ileri, yukarı (m) */
  kam: readonly [number, number, number];
  /** dar ekranda kadrajın ortası (birim) */
  odak: number;
};

const sinirla = (x: number) => Math.min(1, Math.max(0, x));
const ara = (t: number, a: number, b: number) => sinirla((t - a) / (b - a));
const karistir = (a: number, b: number, p: number) => a + (b - a) * p;
export const yumusak = (p: number) => {
  const x = sinirla(p);
  return x * x * x * (x * (6 * x - 15) + 10);
};

export const IS_SAYISI = 6;
/** Dar ekranda göz işin olduğu yere kayar: tesisat solda, parke ışığın altında, son kare lambalarda. */
const ODAK = [-70, -120, -330, -110, -30, -170, -60] as const;
/** Her aşama sonunda kameranın yeri. */
const KAMERA = [[0, 0.12, 0], [0, 0.18, 0], [-0.05, 0.22, 0], [0, 0.22, 0], [0.09, 0.26, 0], [0.04, 0.3, 0], [0, 0.46, 0.02]] as const;
const kamera = (n: number, p: number): OdaAni["kam"] => {
  const a = KAMERA[Math.max(0, n - 1)]!, b = KAMERA[n]!;
  return [0, 1, 2].map((i) => karistir(a[i]!, b[i]!, p)) as unknown as OdaAni["kam"];
};

/* ---- ana sayfa: saat, ziyaretçinin kaydırmasıdır. Birim: bir ekran boyu. */
const PENCERE = 1.15, BAK = 0.35, IS = 0.62, SON = 0.68;
export const KAYDIRMA = PENCERE + BAK + IS * IS_SAYISI + SON;
/** n. işin bittiği yer; adım düğmeleri buraya götürür. */
export const adimYeri = (n: number) => (n === 0 ? PENCERE + BAK * 0.5 : PENCERE + BAK + IS * n - IS * 0.12);
/** Karanlık yalnız bir solukluktur: kaydırma orada beklemez, sahne kapkara kalmaz. */
const isikAkisi = (q: number) => (q < 0.2 ? q * 0.9 : q < 0.3 ? 0.18 + (q - 0.2) * 2.1 : 0.39 + ((q - 0.3) / 0.7) * 0.61);
const UZAK = 13.5, YAKIN = 2.02;

export function kaydirmaAni(u: number): OdaAni {
  if (u < PENCERE) {
    const g = yumusak(ara(u, 0.05, PENCERE));
    // Uzaklık değil büyüme eşit ilerler; göz böylece sabit bir yürüyüş görür.
    const uzak = UZAK * (YAKIN / UZAK) ** g;
    return { asama: 1, p: 0, uzak: g >= 1 ? 0 : uzak, kam: [0, 0.12 * yumusak(ara(g, 0.6, 1)), 0], odak: ODAK[0] };
  }
  const i = (u - PENCERE - BAK) / IS;
  if (i < 0) return { asama: 1, p: 0, uzak: 0, kam: KAMERA[0], odak: ODAK[0] };
  const n = Math.min(IS_SAYISI, Math.floor(i) + 1), k = i - (n - 1);
  const g = yumusak(ara(k, 0, 0.7));
  return { asama: n, p: n === IS_SAYISI ? isikAkisi(ara(k, 0.04, 0.74)) : ara(k, 0, 0.8), uzak: 0, kam: kamera(n, g), odak: karistir(ODAK[n - 1]!, ODAK[n]!, g) };
}

/* ---- tadilat sayfası: aynı altı iş, kendi saatinde */
type Kesit = { bas: number; bit: number };
export const FILM: readonly Kesit[] = [
  { bas: 0.9, bit: 2.7 },
  { bas: 2.7, bit: 4.3 },
  { bas: 4.4, bit: 6.1 },
  { bas: 6.1, bit: 7.5 },
  { bas: 7.5, bit: 9.0 },
  { bas: 9.2, bit: 11.2 },
];
export const FILM_SURESI = 11.4;
export function odaFilmi(t: number): OdaAni {
  let n = 1;
  FILM.forEach((f, i) => {
    if (t >= f.bas) n = i + 1;
  });
  const { bas, bit } = FILM[n - 1]!;
  const p = ara(t, bas, bit), g = yumusak(p);
  return { asama: n, p, uzak: 0, kam: kamera(n, g), odak: karistir(ODAK[n - 1]!, ODAK[n]!, g) };
}
export const ODA_ILK: OdaAni = odaFilmi(0);
export const ODA_SON: OdaAni = { asama: IS_SAYISI, p: 1, uzak: 0, kam: KAMERA[IS_SAYISI]!, odak: ODAK[IS_SAYISI]! };

/** Bekleyen kamera nefes alır: birkaç santim, çok yavaş. */
export const nefes = (an: OdaAni, t: number): OdaAni => ({
  ...an,
  kam: [an.kam[0] + 0.035 * Math.sin(t * 0.31), an.kam[1] + 0.03 * Math.sin(t * 0.23 + 1), an.kam[2] + 0.012 * Math.sin(t * 0.4 + 2)],
});
