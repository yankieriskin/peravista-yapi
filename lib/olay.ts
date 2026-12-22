import type { Konu } from "@/lib/gorusme/tipler";

/**
 * Olay arayüzü. Varsayılan: kapalı, hiçbir istek atmaz, hiçbir şey saklamaz.
 * Açılması için iki koşul birlikte gerekir: NEXT_PUBLIC_OLAY="acik" ve `olayAlicisiniBagla` ile
 * izin denetimi yapan bir alıcı. Yalnız sabit olay adı ve konu geçer; serbest metin geçemez.
 */
export type OlayAdi = "pencere_acildi" | "form_baslangici" | "talep_kabul";
export type OlayAlicisi = { izinVarMi: () => boolean; gonder: (ad: OlayAdi, konu: Konu) => void };

let alici: OlayAlicisi | null = null;

export function olayAlicisiniBagla(yeni: OlayAlicisi | null): void {
  alici = yeni;
}

export function olay(ad: OlayAdi, konu: Konu): void {
  if (process.env.NEXT_PUBLIC_OLAY !== "acik" || !alici?.izinVarMi()) return;
  alici.gonder(ad, konu);
}
