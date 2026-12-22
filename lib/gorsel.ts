import type { Gorsel } from "@/icerik/gorseller";
import { dosya } from "@/lib/yol";

const kok = (g: Gorsel) => dosya(`/peravista/${g.klasor ?? "aksam"}/${g.ad}`);
export const dizi = (g: Gorsel, uzanti: "avif" | "webp") => g.boylar.map((b) => `${kok(g)}-${b}.${uzanti} ${b}w`).join(", ");
export const yedek = (g: Gorsel) => `${kok(g)}-${g.boylar[1] ?? g.boylar[0]}.webp`;

/** Dikey ekran: telefon ve dik tutulan tablet. Hem <picture> hem ışık motoru aynı koşulu kullanır. */
export const DIKEY = "(max-aspect-ratio: 1/1)";
/** İnce yatay şeritte (soru bölümü) dikey kare yalnız telefonda kullanılır; tablette şerit zaten yataydır. */
export const DIKEY_SERIT = "(max-aspect-ratio: 1/1) and (max-width: 640px)";
