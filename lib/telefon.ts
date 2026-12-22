/**
 * 0532 000 00 00, +90 532 000 00 00, 0090…, (0212) 000-00-00 gibi yazımları +90… biçimine çevirir.
 * Yurt dışındaki malikler için + ile başlayan başka ülke numaraları da kabul edilir. Geçersizse null.
 */
export function telefonuDuzelt(ham: string): string | null {
  const metin = ham.trim();
  if (!metin || /[^\d+\s().\-/]/.test(metin)) return null;
  const arti = metin.startsWith("+") || metin.startsWith("00");
  if (metin.indexOf("+", 1) !== -1) return null;
  let rakam = metin.replace(/\D/g, "");
  if (metin.startsWith("00")) rakam = rakam.slice(2);
  if (arti && !rakam.startsWith("90")) return /^[1-9]\d{7,14}$/.test(rakam) ? `+${rakam}` : null;
  if (rakam.startsWith("90") && rakam.length === 12) rakam = rakam.slice(2);
  else if (rakam.startsWith("0") && rakam.length === 11) rakam = rakam.slice(1);
  return /^(?:[2-5]\d{9}|850\d{7})$/.test(rakam) ? `+90${rakam}` : null;
}
