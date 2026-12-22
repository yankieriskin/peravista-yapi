import { expect, test, type Page } from "@playwright/test";
import { adres } from "../playwright.config";

// Bütün gönderimler yalnız yerel sahte sunucuya gider; numaralar yapaydır.
const ip = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
const no = (son: string) => `0500 ${String(Math.floor(Math.random() * 900) + 100)} ${String(Math.floor(Math.random() * 90) + 10)} ${son}`;
const duz = (t: string) => "+90" + t.replace(/\D/g, "").slice(1);
const kayitlar = async (page: Page, t: string) => (await (await page.request.get(`${adres.crm}/kayit/${encodeURIComponent(duz(t))}`)).json()) as { govde: Record<string, unknown>; anahtar: string }[];

const ac = async (page: Page, yol = "/iletisim") => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip() });
  await page.goto(adres.canli + yol);
};
const telefon = (page: Page) => page.getByRole("textbox", { name: "Telefonunuz" });
const isim = (page: Page) => page.getByRole("textbox", { name: "Adınız" });
const konu = (page: Page, ad: string) => page.getByRole("radio", { name: ad, exact: true });
const gonder = (page: Page) => page.locator("form").getByRole("button", { name: /Görüşme iste|Tekrar dene|Gönderiliyor/ });
const uyari = (page: Page) => page.locator("form [role=alert]");
const alindi = (page: Page) => page.getByText("Görüşme talebiniz alındı.");
const ULASMADI = "Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.";

test("önizleme: alanlar kapalı, istek yok, örnek akış yapay veriyle", async ({ page }) => {
  const istek: string[] = [];
  page.on("request", (r) => r.method() !== "GET" && istek.push(r.url()));
  await page.goto("/iletisim?konu=arsa");
  await expect(page.getByText("Önizleme · Bu form veri göndermiyor.")).toBeVisible();
  await expect(konu(page, "Arsa, bina")).toBeChecked();
  await expect(page.getByText("Bu formda tapu ya da ada-parsel bilgisi istemiyoruz.")).toBeVisible();
  await expect(telefon(page)).toBeDisabled();
  await expect(isim(page)).toBeDisabled();
  await expect(page.locator("form")).toHaveCount(0);
  // Düğme susmaz: gönderim olmadığını söyler. Kapalı alana dokununca da aynı.
  const bilgi = page.getByRole("status").filter({ hasText: "Bu bir önizleme: form henüz veri göndermiyor." });
  await page.getByRole("button", { name: "Görüşme iste" }).click();
  await expect(bilgi).toBeVisible();
  await expect(alindi(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Örnek akışı gör" }).click();
  await expect(bilgi).toBeHidden();
  await expect(telefon(page)).toHaveValue("0500 000 00 00");
  await expect(telefon(page)).toBeDisabled();
  await page.getByRole("tab", { name: "Eksik telefon" }).click();
  await expect(telefon(page)).toHaveAccessibleDescription(/Numara eksik görünüyor/);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Gönderiliyor" })).toBeFocused();
  await page.getByRole("tab", { name: "Ulaşmadı" }).click();
  await expect(page.getByText(ULASMADI)).toBeVisible();
  await page.getByRole("tab", { name: "Alındı" }).click();
  await expect(alindi(page)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ana sayfaya dön" })).toBeVisible();
  await expect(page.getByText("Önizleme · Bu form veri göndermiyor.")).toBeVisible();
  expect(istek).toEqual([]);
  const y = await page.request.post("/api/gorusme", { headers: { origin: adres.onizleme }, data: { konu: "arsa", telefon: "0500 000 00 01" } });
  expect(y.status()).toBe(503);
  expect(await (await page.request.get("/api/gorusme")).json()).toEqual({ hazir: false, aydinlatma: [] });
});

test("canlı: konu seçili gelir, değişir; başarı yalnız sunucu kabulünde", async ({ page }) => {
  const t = no("01");
  await ac(page, "/iletisim?konu=arsa");
  await expect(page.getByText("Önizleme ·")).toHaveCount(0);
  await expect(konu(page, "Arsa, bina")).toBeChecked();
  await konu(page, "Banyo").check();
  await expect(konu(page, "Banyo")).toBeChecked();
  await expect(telefon(page)).toHaveAttribute("autocomplete", "tel");
  await expect(telefon(page)).toHaveAttribute("type", "tel");
  await telefon(page).fill(t);
  await isim(page).fill("Test Şığöç");
  await gonder(page).click();
  await expect(alindi(page)).toBeVisible();
  await expect(alindi(page)).toBeFocused();
  const k = await kayitlar(page, t);
  expect(k).toHaveLength(1);
  expect(k[0]!.govde).toMatchObject({ tur: "on-gorusme", konu: "banyo", telefon: duz(t), ad: "Test Şığöç", begendigi: null, aydinlatmaSurumu: "test" });
  expect(page.url()).not.toContain("0500");
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("pencereden: beğenilen malzeme gider; kapatıp açınca yazılan kaybolmaz", async ({ page }) => {
  const t = no("01");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ac(page, "/");
  const oda = page.locator("#odalar li").nth(1);
  await page.locator("#odalar").getByRole("button", { name: "Mutfak" }).click();
  await oda.getByRole("radio", { name: "Siyah meşe ve siyah mermer" }).check();
  await oda.getByRole("link", { name: "Bunu istiyorum Mutfak" }).click();
  const pencere = page.getByRole("dialog", { name: "Görüşme iste" });
  await expect(pencere.getByText("Mutfak: siyah meşe ve siyah mermer")).toBeVisible();
  await telefon(page).fill(t);
  await page.keyboard.press("Escape");
  await expect(pencere).toBeHidden();
  await page.locator("#odalar").getByRole("button", { name: "Banyo" }).click();
  await page.locator("#odalar li").nth(2).getByRole("link", { name: "Bunu istiyorum Banyo" }).click();
  await expect(telefon(page)).toHaveValue(t);
  await page.keyboard.press("Escape");
  await page.locator("#odalar").getByRole("button", { name: "Mutfak" }).click();
  await oda.getByRole("link", { name: "Bunu istiyorum Mutfak" }).click();
  await gonder(page).click();
  await expect(alindi(page)).toBeFocused();
  await pencere.getByRole("button", { name: "Odalara dön" }).click();
  await expect(pencere).toBeHidden();
  const k = await kayitlar(page, t);
  expect(k).toHaveLength(1);
  expect(k[0]!.govde).toMatchObject({ konu: "mutfak", begendigi: "Mutfak: siyah meşe ve siyah mermer" });
});

test("doğrudan gelen: bütün daire seçili; eksik ve hatalı telefon alana bağlı hata verir", async ({ page }) => {
  await ac(page);
  await expect(konu(page, "Bütün daire")).toBeChecked();
  await expect(page.getByText("Aydınlatma metni", { exact: true })).toBeVisible();
  await gonder(page).click();
  await expect(telefon(page)).toBeFocused();
  await expect(telefon(page)).toHaveAttribute("aria-invalid", "true");
  await expect(telefon(page)).toHaveAccessibleDescription(/Telefon numaranızı yazın\. Sizi bu numaradan arar/);
  await telefon(page).fill("0532 12");
  await expect(telefon(page)).not.toHaveAttribute("aria-invalid", "true");
  await gonder(page).click();
  await expect(telefon(page)).toHaveAccessibleDescription(/Numara eksik görünüyor\. 11 rakamla yazın/);
  await expect(telefon(page)).toHaveValue("0532 12");
  await telefon(page).fill("1532 000 00 01");
  await gonder(page).click();
  await expect(telefon(page)).toHaveAccessibleDescription(/0 ya da \+90 ile/);
});

test("sunucu hatasında değerler kalır; yeniden deneme aynı talep numarasıyla gider", async ({ page }) => {
  const t = no("02");
  await ac(page, "/iletisim?konu=salon");
  await telefon(page).fill(t);
  await isim(page).fill("Örnek Kişi");
  await gonder(page).click();
  await expect(uyari(page)).toHaveText(ULASMADI);
  await expect(telefon(page)).toHaveValue(t);
  await expect(isim(page)).toHaveValue("Örnek Kişi");
  await expect(konu(page, "Salon")).toBeChecked();
  await expect(alindi(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Tekrar dene" }).click();
  await expect(alindi(page)).toBeVisible();
  const k = await kayitlar(page, t);
  expect(k).toHaveLength(2);
  expect(k[0]!.anahtar).toBe(k[1]!.anahtar);
});

test("yanıt vermeyen kanal zaman aşımıyla hataya düşer", async ({ page }) => {
  await ac(page);
  await telefon(page).fill(no("03"));
  await gonder(page).click();
  await expect(gonder(page)).toHaveText("Gönderiliyor…");
  await expect(uyari(page)).toHaveText(ULASMADI, { timeout: 11_000 });
});

test("ağ kesilirse hata, çift tıklamada tek gönderim", async ({ page, context }) => {
  const t = no("04");
  await ac(page);
  await telefon(page).fill(t);
  await context.setOffline(true);
  await gonder(page).click();
  await expect(uyari(page)).toHaveText(ULASMADI);
  await context.setOffline(false);
  await gonder(page).dblclick();
  await expect(alindi(page)).toBeVisible();
  expect(await kayitlar(page, t)).toHaveLength(1);
});

test("sunucu korumaları: kaynak, tuzak alan, fazladan alan, serbest seçim, boyut, hız sınırı", async ({ request }) => {
  const adr = `${adres.canli}/api/gorusme`;
  const at = (data: unknown, h: Record<string, string> = {}) => request.post(adr, { headers: { origin: adres.canli, "x-forwarded-for": ip(), "content-type": "application/json", ...h }, data: JSON.stringify(data) });
  const iyi = { konu: "daire", telefon: no("01") };
  expect((await at(iyi, { origin: "https://baska.example" })).status()).toBe(403);
  expect((await request.post(adr, { data: iyi })).status()).toBe(403);
  expect((await at(iyi, { "content-type": "text/plain" })).status()).toBe(415);
  expect((await at({ ...iyi, web: "http://spam" })).status()).toBe(400);
  expect((await at({ ...iyi, hedef: "https://baska.example" })).status()).toBe(400);
  expect((await at({ ...iyi, secim: "mutfak-9" })).status()).toBe(400);
  expect((await at({ konu: "baska", telefon: "0500 000 00 01" })).status()).toBe(422);
  expect(await (await at({ konu: "daire", telefon: "0532 12" })).text()).toContain("Numara eksik görünüyor");
  expect((await at({ ...iyi, ad: "x".repeat(5000) })).status()).toBe(413);
  const ayni = { "x-forwarded-for": ip() }, kodlar: number[] = [];
  for (let i = 0; i < 8; i++) kodlar.push((await at({ konu: "daire", telefon: "1" }, ayni)).status());
  expect(kodlar).toEqual([422, 422, 422, 422, 422, 422, 429, 429]);
});

test("betik kapalıyken form POST ile çalışır, veri adrese yazılmaz", async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, extraHTTPHeaders: { "x-forwarded-for": ip() } }), page = await c.newPage();
  await page.goto(adres.canli + "/iletisim?konu=arsa");
  await telefon(page).fill(no("01"));
  await gonder(page).click();
  await expect(page.locator("h1")).toHaveText("Görüşme talebiniz alındı.");
  expect(page.url()).toBe(adres.canli + "/api/gorusme");
  await c.close();
});
