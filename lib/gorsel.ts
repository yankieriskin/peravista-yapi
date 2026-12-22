import { dosya } from "@/lib/yol";

export type Uzanti = "avif" | "webp";
export type Kare = { ad: string; enler: readonly number[]; en: number; boy: number };

export const kareYolu = (ad: string, en: number, u: Uzanti) => dosya(`/pv/${ad}-${en}.${u}`);
export const kaynaklar = (k: Kare, u: Uzanti) => k.enler.map((e) => `${kareYolu(k.ad, e, u)} ${e}w`).join(", ");

export const DIK = { en: 1080, boy: 1440, enler: [540, 810, 1080] } as const;
export const YATAY = { en: 1680, boy: 1050, enler: [1120, 1680] } as const;
/** Geniş ekranda odalar yatay kareyle gelir. Resim ve ışık motoru aynı koşulu kullanır. */
export const GENIS = "(min-width: 800px)";
/** Görüşme sayfasının ikiye bölündüğü ekran: solda oda, sağda form. İki CSS dosyasıyla ve globals.css ile aynı koşul. */
export const YARIM = "(min-width: 800px) and (min-aspect-ratio: 1/1) and (min-height: 521px)";
/** Açılış odası. Ana sayfa, görüşme sayfası ve ışığı kapalı oda (404) aynı kareyi aynı ölçüde kullanır: sayfa değişince oda yerinde kalır. */
export const salon = (ek: "" | "-kapali" = "") => ({
  kare: { ad: `giris-dik${ek}`, enler: ek ? [810, 1080] : [540, 810, 1080], en: 1080, boy: 2160 },
  sizes: "max(100vw, 50svh)",
  genis: { kare: { ad: `giris-yatay${ek}`, enler: [1200, 1920], en: 1920, boy: 1200 }, kosul: "(min-aspect-ratio: 1/1)", sizes: "max(100vw, 160svh)" },
});
