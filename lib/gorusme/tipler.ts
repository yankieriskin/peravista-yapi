import { odalar } from "@/icerik/odalar";
import { telefonEksik, telefonuDuzelt } from "@/lib/telefon";

export const konular = ["daire", "salon", "mutfak", "banyo", "yatak", "arsa"] as const;
export type Konu = (typeof konular)[number];

export const konuAdlari: Record<Konu, string> = {
  daire: "Bütün daire",
  salon: "Salon",
  mutfak: "Mutfak",
  banyo: "Banyo",
  yatak: "Yatak odası",
  arsa: "Arsa, bina",
};

/** Sitede beğenilen oda: `mutfak-2` gibi. Serbest metin değildir; adı listeden okunur. */
export const secimler = odalar.flatMap((o) => o.secenekler.map((_, i) => `${o.id}-${i + 1}`));
export function secimBul(secim: string | null | undefined) {
  const [id, no] = (secim ?? "").split("-"), o = odalar.find((x) => x.id === id), s = o?.secenekler[Number(no) - 1];
  return o && s ? { ad: `${o.ad}: ${s.ad.toLocaleLowerCase("tr")}`, parca: s.parca } : null;
}

export type FormDegerleri = { konu: Konu; telefon: string; ad: string };

export type GorusmeYaniti =
  | { durum: "alindi" }
  | { durum: "hata"; kod: "alan"; alanlar: Partial<Record<keyof FormDegerleri, string>> }
  | { durum: "hata"; kod: "sinir" | "teslim" | "kapali" | "istek" };

/** Formun açık olup olmadığı (GET /api/gorusme). */
export type FormDurumu = { hazir: boolean; aydinlatma: readonly string[] };

export const mesajlar = {
  alindi: "Görüşme talebiniz alındı.",
  dogrulanamadi: "Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.",
  sinir: "Kısa sürede çok sayıda deneme yapıldı. Birkaç dakika bekleyip tekrar deneyin.",
  telefonBos: "Telefon numaranızı yazın.",
  telefonEksik: "Numara eksik görünüyor. 11 rakamla yazın: 05xx xxx xx xx",
  telefonHatali: "Numarayı 0 ya da +90 ile başlayacak biçimde yazın. Örnek: 05xx xxx xx xx",
  uzun: "Bu alan çok uzun. Daha kısa yazın.",
  konu: "Bir görüşme konusu seçin.",
} as const;

/** Numara geçersizse nedeni, geçerliyse null. Tarayıcı ve sunucu aynı yazıyı gösterir. */
export function telefonMesaji(ham: string): string | null {
  if (!ham.trim()) return mesajlar.telefonBos;
  if (telefonuDuzelt(ham)) return null;
  return telefonEksik(ham) ? mesajlar.telefonEksik : mesajlar.telefonHatali;
}
