/**
 * Site bir alan adının kökünde değil de alt klasöründe duruyorsa (GitHub Pages: /peravista-yapi) dosya yollarının başına bu gelir.
 * Bağlantılara (`next/link`) Next kendisi ekler; elle yazılan görsel ve doku yolları `dosya()` ile geçer.
 */
export const KOK_YOL = process.env.NEXT_PUBLIC_KOK_YOL ?? "";
/** Sunucusuz kopya: form kapalı, site arama motorlarına kapalı. */
export const SUNUCUSUZ = KOK_YOL !== "";
export const dosya = (yol: string) => `${KOK_YOL}${yol}`;
/** Adres çubuğundaki yol, alt klasör ve sondaki / olmadan: menüdeki yollarla karşılaştırmak için. */
export const sade = (yol: string) => (yol.startsWith(KOK_YOL) ? yol.slice(KOK_YOL.length) : yol).replace(/(.)\/$/, "$1") || "/";
