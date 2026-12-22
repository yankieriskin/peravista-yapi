import sabit from "./sabitler.json";

/**
 * Bir an: dokuz ışığın gücü, 2. katta ışığın yürüdüğü aralık (a, b) ve kameranın yakınlığı.
 * Işık sırası: giriş, zemin, kat 1, kat 2, kat 3, kat 4, alt balkon kavisleri, üst balkon kavisleri, sokak.
 */
export type Durum = { w: readonly number[]; a: number; b: number; yakin: number };

const [SOL, SAG] = [60, 1330]; // 2. kat baştan başa
const UZAK = 1, YAKIN = 1.028;

export const TEK: Durum = { w: sabit.tek.w, a: sabit.tek.a, b: sabit.tek.b, yakin: UZAK };
export const SON: Durum = { w: [1, 1, 1, 1, 1, 1, 1, 1, 1], a: SOL, b: SAG, yakin: YAKIN };
export const SONUK: Durum = { w: [0, 0, 0, 0, 0, 0, 0, 0, 0.35], a: SOL, b: SAG, yakin: YAKIN };

const sinirla = (x: number) => Math.min(1, Math.max(0, x));
const ara = (t: number, a: number, b: number) => sinirla((t - a) / (b - a));
export const karistir = (a: number, b: number, p: number) => a + (b - a) * p;
/** yavaş başla, yavaş dur */
export const yumusak = (p: number) => {
  const x = sinirla(p);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const yavasDur = (p: number) => 1 - (1 - sinirla(p)) ** 4;

export const YANMA = 0.9;
/** Lamba: hızlı açılır, bir an düşer, yerine oturur. s: düğmeye basıldığından beri geçen saniye. */
export function yanma(s: number): number {
  if (s <= 0) return 0;
  if (s < 0.12) return 1.15 * yumusak(s / 0.12);
  if (s < 0.24) return karistir(1.15, 0.6, yumusak((s - 0.12) / 0.12));
  return karistir(0.6, 1, yavasDur((s - 0.24) / (YANMA - 0.24)));
}

export const FILM_SURESI = 9;
/** Açılış filmi (yonetmen-notu.md). Yalnız zamana bağlıdır: aynı saniye hep aynı kareyi verir. */
export function film(t: number): Durum {
  const nefes = 1 - 0.04 * (0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 2.4));
  const cekil = 1 - 0.24 * yumusak(ara(t, 5.4, 5.9));
  const dol = yavasDur(ara(t, 6.25, 7.6));
  // Zirveden önce yanan katlar yüzde 80’de bekler, geri çekilir, sonra dolar.
  const kat = (bas: number) => {
    const y = yanma(t - bas);
    return karistir(y * (y > 1 ? 1 : 0.8) * cekil, 1, dol);
  };
  const zirve = (tepe: number) => karistir(tepe * yavasDur(ara(t, 6.2, 6.75)), 1, yumusak(ara(t, 6.85, 8.8)));
  return {
    w: [kat(2.9), kat(3.02), kat(3.75), nefes, kat(4.55), zirve(1.12), zirve(1.4), zirve(1.5), karistir(TEK.w[8]!, 1, yumusak(ara(t, 6.4, 8.6)))],
    a: karistir(TEK.a, SOL, yumusak(ara(t, 1.5, 2.9))),
    b: karistir(TEK.b, SAG, yumusak(ara(t, 1.2, 2.85))),
    yakin: UZAK + 0.012 * yumusak(ara(t, 1.35, 4.9)) + 0.016 * yumusak(ara(t, 6.35, 9)),
  };
}

const KATLAR = [4, 1, 5, 2, 3, 4, 2, 5, 3, 1] as const;
const ARALIK = 4.6;
/** Bekleyen bina yaşar: ışık bir katta yavaşça kısılır, geri gelir, sıra başka kata geçer. Hiç donmaz. */
export function dinlenme(t: number): Durum {
  const n = Math.floor(t / ARALIK), s = t / ARALIK - n;
  const w = [...SON.w];
  w[KATLAR[n % KATLAR.length]!] = 1 - 0.72 * Math.sin(Math.PI * s) ** 2;
  return { ...SON, w };
}

/** Beş soru, beş kat: n. soru okunurken o kat ve altındakiler yanar. Son soruda balkon kavisleri de katılır. */
export function soruDurumu(n: number): Durum {
  if (n < 0) return { ...SONUK, yakin: UZAK };
  const kat = (i: number) => (i > n ? 0 : i === n ? 1.08 : 0.82);
  const son = n >= 4 ? 1.1 : 0;
  return { w: [kat(0), kat(0), kat(1), kat(2), kat(3), kat(4), son, son, 0.35 + 0.13 * (n + 1)], a: SOL, b: SAG, yakin: UZAK };
}
