import "server-only";
import { createHmac } from "node:crypto";
import type { TeslimAyari } from "@/lib/ortam";
import type { GorusmeTalebi } from "./sema";
import { secimBul } from "./tipler";

const ZAMAN_ASIMI = 8_000;

/**
 * Tek gönderim adaptörü. `true` yalnızca hedef talebi 2xx ile kabul ettiğinde döner.
 * Başka bir kanala geçmek için bu işlevi değiştirin; çağıran taraf aynı kalır.
 * Kişisel veri içeren hiçbir şey günlüğe yazılmaz.
 */
export async function gorusmeyiTeslimEt(talep: GorusmeTalebi, ayar: TeslimAyari): Promise<boolean> {
  const zaman = new Date().toISOString();
  const govde = JSON.stringify({
    tur: "on-gorusme",
    istekNo: talep.istekNo,
    zaman,
    konu: talep.konu,
    telefon: talep.telefon,
    ad: talep.ad || null,
    begendigi: secimBul(talep.secim)?.ad ?? null,
    aydinlatmaSurumu: ayar.aydinlatma.surum,
  });
  const imza = createHmac("sha256", ayar.sir).update(`${zaman}.${govde}`).digest("hex");
  try {
    const yanit = await fetch(ayar.hedef, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": talep.istekNo,
        "X-PeraVista-Zaman": zaman,
        "X-PeraVista-Imza": `sha256=${imza}`,
      },
      body: govde,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(ZAMAN_ASIMI),
    });
    await yanit.body?.cancel();
    return yanit.ok;
  } catch {
    return false;
  }
}
