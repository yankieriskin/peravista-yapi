import type { HizmetTuru } from "./hizmetler";

/** Yalnızca belgelenmiş, gerçek projeler. Konsept görseller buraya girmez. */
export type Proje = {
  slug: string;
  ad: string;
  hizmet: HizmetTuru;
  yer: string;
  durum: "Hazırlık" | "Yapım sürüyor" | "Tamamlandı";
  firmaninRolu: string;
  ozet: string;
  fotograflar: readonly { yol: string; en: number; boy: number; alt: string; tarih: string; dogrulandi: true }[];
  kunye: readonly { baslik: string; deger: string; kaynak: string }[];
};

export const projeler: readonly Proje[] = [];

/** Yer, rol, en az bir tarihli saha fotoğrafı ve künye yoksa proje yayımlanmaz. */
export const yayindakiProjeler = projeler.filter(
  (p) => p.yer && p.firmaninRolu && p.fotograflar.length > 0 && p.kunye.length > 0,
);
