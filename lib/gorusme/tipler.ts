export const konular = ["arsa", "daire", "bina", "belirsiz"] as const;
export type Konu = (typeof konular)[number];

export const konuAdlari: Record<Konu, string> = {
  arsa: "Arsam",
  daire: "Dairem",
  bina: "Binamız",
  belirsiz: "Henüz emin değilim",
};

export type FormDegerleri = { konu: Konu; telefon: string; ad: string; yer: string };

export type GorusmeYaniti =
  | { durum: "alindi" }
  | { durum: "hata"; kod: "alan"; alanlar: Partial<Record<keyof FormDegerleri, string>> }
  | { durum: "hata"; kod: "sinir" | "teslim" | "kapali" | "istek" };

export const mesajlar = {
  alindi: "Görüşme talebiniz alındı.",
  dogrulanamadi: "Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.",
  sinir: "Kısa sürede çok sayıda deneme yapıldı. Birkaç dakika bekleyip tekrar deneyin.",
  telefonBos: "Geri arayabilmemiz için telefon numaranızı yazın.",
  telefonHatali: "Numarayı 0 ya da +90 ile başlayacak biçimde yazın. Örnek: 05xx xxx xx xx",
  uzun: "Bu alan çok uzun. Daha kısa yazın.",
  konu: "Bir görüşme konusu seçin.",
} as const;
