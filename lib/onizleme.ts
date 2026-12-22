import type { HizmetTuru } from "@/icerik/hizmetler";

/** Ana sayfadaki yol satırları ile sahne arasındaki tek bağ: satırın üstündeyken sahne o yolu gösterir. */
const OLAY = "pv-onizle";
export const onizle = (tur: HizmetTuru | null) => void dispatchEvent(new CustomEvent(OLAY, { detail: tur }));
export function onizlemeyiDinle(f: (tur: HizmetTuru | null) => void): () => void {
  const d = (e: Event) => f((e as CustomEvent<HizmetTuru | null>).detail);
  addEventListener(OLAY, d);
  return () => removeEventListener(OLAY, d);
}
