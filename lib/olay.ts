import type { HizmetTuru } from "@/icerik/hizmetler";

/**
 * Olay arayüzü. Varsayılan: kapalı, hiçbir istek atmaz, hiçbir şey saklamaz.
 * Açılması için iki koşul birlikte gerekir: NEXT_PUBLIC_OLAY="acik" ve `olayAlicisiniBagla` ile
 * izin denetimi yapan bir alıcı. Yalnız sabit olay adı ve hizmet türü geçer; serbest metin geçemez.
 */
export type OlayAdi = "hizmet_secimi" | "liste_kopyalama" | "liste_paylasma" | "form_baslangici" | "talep_kabul";
export type OlayHizmeti = HizmetTuru | "belirsiz";
export type OlayAlicisi = { izinVarMi: () => boolean; gonder: (ad: OlayAdi, hizmet: OlayHizmeti) => void };

let alici: OlayAlicisi | null = null;

export function olayAlicisiniBagla(yeni: OlayAlicisi | null): void {
  alici = yeni;
}

export function olay(ad: OlayAdi, hizmet: OlayHizmeti): void {
  if (process.env.NEXT_PUBLIC_OLAY !== "acik" || !alici?.izinVarMi()) return;
  alici.gonder(ad, hizmet);
}
