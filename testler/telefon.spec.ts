import { expect, test } from "@playwright/test";
import { telefonEksik, telefonuDuzelt } from "../lib/telefon";

test("Türkiye yazımları tek biçime iner", () => {
  for (const [ham, sonuc] of [
    ["0532 000 00 01", "+905320000001"],
    ["+90 532 000 00 01", "+905320000001"],
    ["0090 532 000 00 01", "+905320000001"],
    ["05320000001", "+905320000001"],
    ["(0212) 000-00-01", "+902120000001"],
    ["0 532 000 0001", "+905320000001"],
    ["+49 30 1234567", "+49301234567"],
  ] as const)
    expect(telefonuDuzelt(ham), ham).toBe(sonuc);
});

test("Geçersiz yazımlar reddedilir", () => {
  for (const ham of ["", "123", "0532 000", "0132 000 00 01", "beş yüz", "0532 000 00 012", "+90 532", "05+320000001", "<b>0532</b>"]) expect(telefonuDuzelt(ham), ham).toBeNull();
});

test("eksik numara, yanlış başlayandan ayrılır", () => {
  for (const ham of ["0532", "0532 000", "+90 532", "0090 532 1", "532 000 00 0", "(0212) 000-0"]) expect(telefonEksik(ham), ham).toBe(true);
  for (const ham of ["", "123", "0132 000", "+49 30", "0049 30", "beş yüz", "0532 000 00 01", "0532 000 00 012"]) expect(telefonEksik(ham), ham).toBe(false);
});
