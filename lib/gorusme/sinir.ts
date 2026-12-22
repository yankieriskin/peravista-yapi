import "server-only";
import { createHash, randomBytes } from "node:crypto";

/**
 * Bellekte kayan pencere. IP saklanmaz: açılışta üretilen rastgele tuzla özetlenir, pencere bitince silinir.
 * Birden fazla sunucu örneği çalışıyorsa sınır örnek başınadır; o durumda önüne ortak bir sınır (CDN/WAF) koyun.
 */
const PENCERE = 10 * 60_000;
const KISI_BASI = 6;
const TOPLAM = 120;

const tuz = randomBytes(16);
const kayit = new Map<string, number[]>();
let toplam: number[] = [];

export function sinirdaMi(ip: string, simdi = Date.now()): boolean {
  const taze = (l: number[]) => l.filter((t) => simdi - t < PENCERE);
  toplam = taze(toplam);
  if (kayit.size > 5_000) for (const [k, l] of kayit) if (taze(l).length === 0) kayit.delete(k);

  const anahtar = createHash("sha256").update(tuz).update(ip).digest("base64url").slice(0, 22);
  const liste = taze(kayit.get(anahtar) ?? []);
  if (liste.length >= KISI_BASI || toplam.length >= TOPLAM) {
    kayit.set(anahtar, liste);
    return true;
  }
  liste.push(simdi);
  toplam.push(simdi);
  kayit.set(anahtar, liste);
  return false;
}
