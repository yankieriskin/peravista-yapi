import "server-only";
import { aydinlatma, type Aydinlatma } from "@/icerik/belgeler";
import { SUNUCUSUZ } from "@/lib/yol";

/** Yalnız `SITE_ORTAM=yayin` siteyi dizine açar. */
export const yayinda = process.env.SITE_ORTAM === "yayin" && !SUNUCUSUZ;

const YEREL = new Set(["localhost", "127.0.0.1", "[::1]"]);

export type TeslimAyari = { hedef: URL; sir: string; aydinlatma: Aydinlatma };
export type TeslimDurumu = { hazir: true; ayar: TeslimAyari } | { hazir: false; eksikler: string[] };

/** Teslim kanalı ve onaylı aydınlatma metni birlikte yoksa form önizlemede kalır. */
export function teslimDurumu(): TeslimDurumu {
  const eksikler: string[] = SUNUCUSUZ ? ["Talebi teslim edecek sunucu"] : [];
  const adres = process.env.GORUSME_WEBHOOK_URL?.trim();
  const sir = process.env.GORUSME_WEBHOOK_SECRET?.trim() ?? "";
  let hedef: URL | null = null;
  if (adres) {
    try {
      const url = new URL(adres);
      if (url.protocol === "https:" || (url.protocol === "http:" && YEREL.has(url.hostname))) hedef = url;
    } catch {
      hedef = null;
    }
  }
  if (!hedef) eksikler.push("GORUSME_WEBHOOK_URL (HTTPS)");
  if (sir.length < 24) eksikler.push("GORUSME_WEBHOOK_SECRET (en az 24 karakter)");

  let metin = aydinlatma;
  // Yerel testte sahte sunucuya karşı akışı denemek için; gerçek bir hedefte hiçbir etkisi yoktur.
  if (process.env.PERAVISTA_TEST === "1" && hedef && YEREL.has(hedef.hostname)) {
    metin = { onayli: true, surum: "test", paragraflar: ["Test metni. Bu paragraf yalnız yerel denemede görünür."] };
  }
  if (!metin.onayli || metin.paragraflar.length === 0) eksikler.push("Onaylı aydınlatma metni (icerik/belgeler.ts)");

  if (eksikler.length > 0 || !hedef) return { hazir: false, eksikler };
  return { hazir: true, ayar: { hedef, sir, aydinlatma: metin } };
}
