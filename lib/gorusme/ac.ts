import type { Konu } from "./tipler";

/** Görüşme penceresini açma isteği. Pencere yüklenmemişse false döner ve bağlantı /iletisim sayfasına gider. */
export type Istek = { konu: Konu; secim?: string };
let dinleyici: ((i: Istek) => void) | null = null;

export function pencereyiBagla(f: (i: Istek) => void): () => void {
  dinleyici = f;
  return () => {
    if (dinleyici === f) dinleyici = null;
  };
}
export function gorusmeAc(i: Istek): boolean {
  dinleyici?.(i);
  return dinleyici !== null;
}
