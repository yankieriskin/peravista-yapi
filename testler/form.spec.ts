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
const telefon = (page: Page) => page.getByRole("textbox", { name: "Geri aranacak telefon" });
const gonder = (page: Page) => page.getByRole("button", { name: /Görüşme iste|Tekrar dene|Gönderiliyor/ });
const uyari = (page: Page) => page.locator("form [role=alert]");

test("önizleme: alanlar kapalı, istek yok, örnek akış yapay veriyle", async ({ page }) => {
  const istek: string[] = [];
  page.on("request", (r) => r.method() !== "GET" && istek.push(r.url()));
  await page.goto("/iletisim?konu=arsa");
  await expect(page.getByText("Önizleme · Bu form veri göndermiyor.")).toBeVisible();
  await expect(telefon(page)).toBeDisabled();
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByRole("button", { name: "Örnek akışı gör" }).click();
  await expect(page.getByText("Örnek ekran. Bilgiler yapaydır, hiçbir talep gönderilmedi.")).toBeVisible();
  await expect(telefon(page)).toHaveValue("0500 000 00 00");
  await expect(telefon(page)).toBeDisabled();
  await page.getByRole("tab", { name: "Ulaşmadı" }).click();
  await expect(page.getByText("Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.")).toBeVisible();
  await page.getByRole("tab", { name: "Alındı" }).click();
  await expect(page.getByText("Görüşme talebiniz alındı.")).toBeVisible();
  await expect(page.getByText("hiçbir talep gönderilmedi")).toBeVisible();
  expect(istek).toEqual([]);
  const y = await page.request.post("/api/gorusme", { headers: { origin: adres.onizleme }, data: { konu: "arsa", telefon: "0500 000 00 01" } });
  expect(y.status()).toBe(503);
});

test("canlı: konu seçili gelir, değişir; başarı yalnız sunucu kabulünde", async ({ page }) => {
  const t = no("01");
  await ac(page, "/iletisim?konu=arsa");
  await expect(page.getByText("Önizleme ·")).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "Arsam" })).toBeChecked();
  await page.getByRole("radio", { name: "Dairem" }).click();
  await expect(page.getByRole("radio", { name: "Dairem" })).toBeChecked();
  await page.getByRole("radio", { name: "Binamız" }).click();
  await expect(page.getByRole("radio", { name: "Binamız" })).toBeChecked();
  await expect(telefon(page)).toHaveAttribute("autocomplete", "tel");
  await expect(telefon(page)).toHaveAttribute("type", "tel");
  await expect(page.getByText("Bu formda tapu ya da ada-parsel bilgisi istemiyoruz.")).toBeVisible();
  await telefon(page).fill(t);
  await page.getByRole("textbox", { name: /Adınız/ }).fill("Test Şığöç");
  await gonder(page).click();
  const h = page.getByRole("heading", { name: "Görüşme talebiniz alındı." });
  await expect(h).toBeVisible();
  await expect(h).toBeFocused();
  const k = await kayitlar(page, t);
  expect(k).toHaveLength(1);
  expect(k[0]!.govde).toMatchObject({ konu: "bina", telefon: duz(t), ad: "Test Şığöç", ilIlce: null, aydinlatmaSurumu: "test" });
  expect(page.url()).not.toContain("0500");
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("doğrudan gelen: Henüz emin değilim; eksik ve hatalı telefon alana bağlı hata verir", async ({ page }) => {
  await ac(page);
  await expect(page.getByRole("radio", { name: "Henüz emin değilim" })).toBeChecked();
  await gonder(page).click();
  await expect(telefon(page)).toBeFocused();
  await expect(telefon(page)).toHaveAttribute("aria-invalid", "true");
  await expect(telefon(page)).toHaveAccessibleDescription(/telefon numaranızı yazın/);
  await telefon(page).fill("0532 12");
  await expect(telefon(page)).not.toHaveAttribute("aria-invalid", "true");
  await gonder(page).click();
  await expect(telefon(page)).toHaveAccessibleDescription(/0 ya da \+90 ile/);
  await expect(telefon(page)).toHaveValue("0532 12");
});

test("sunucu hatasında değerler kalır; yeniden deneme aynı talep numarasıyla gider", async ({ page }) => {
  const t = no("02");
  await ac(page, "/iletisim?konu=arsa");
  await telefon(page).fill(t);
  await page.getByRole("textbox", { name: /İl \/ ilçe/ }).fill("Örnek ilçe");
  await gonder(page).click();
  await expect(uyari(page)).toHaveText("Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.");
  await expect(telefon(page)).toHaveValue(t);
  await expect(page.getByRole("textbox", { name: /İl \/ ilçe/ })).toHaveValue("Örnek ilçe");
  await expect(page.getByText("Görüşme talebiniz alındı.")).toHaveCount(0);
  await page.getByRole("button", { name: "Tekrar dene" }).click();
  await expect(page.getByRole("heading", { name: "Görüşme talebiniz alındı." })).toBeVisible();
  const k = await kayitlar(page, t);
  expect(k).toHaveLength(2);
  expect(k[0]!.anahtar).toBe(k[1]!.anahtar);
});

test("yanıt vermeyen kanal zaman aşımıyla hataya düşer", async ({ page }) => {
  await ac(page);
  await telefon(page).fill(no("03"));
  await gonder(page).click();
  await expect(gonder(page)).toHaveText("Gönderiliyor…");
  await expect(uyari(page)).toHaveText("Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.", { timeout: 11_000 });
});

test("ağ kesilirse hata, çift tıklamada tek gönderim", async ({ page, context }) => {
  const t = no("04");
  await ac(page);
  await telefon(page).fill(t);
  await context.setOffline(true);
  await gonder(page).click();
  await expect(uyari(page)).toHaveText("Talebinizin ulaştığını doğrulayamadık. Lütfen tekrar deneyin.");
  await context.setOffline(false);
  await gonder(page).dblclick();
  await expect(page.getByRole("heading", { name: "Görüşme talebiniz alındı." })).toBeVisible();
  expect(await kayitlar(page, t)).toHaveLength(1);
});

test("sunucu korumaları: kaynak, tuzak alan, fazladan alan, boyut, hız sınırı", async ({ request }) => {
  const adr = `${adres.canli}/api/gorusme`;
  const at = (data: unknown, h: Record<string, string> = {}) => request.post(adr, { headers: { origin: adres.canli, "x-forwarded-for": ip(), "content-type": "application/json", ...h }, data: JSON.stringify(data) });
  const iyi = { konu: "arsa", telefon: no("01") };
  expect((await at(iyi, { origin: "https://baska.example" })).status()).toBe(403);
  expect((await request.post(adr, { data: iyi })).status()).toBe(403);
  expect((await at({ ...iyi, web: "http://spam" })).status()).toBe(400);
  expect((await at({ ...iyi, hedef: "https://baska.example" })).status()).toBe(400);
  expect((await at({ konu: "baska", telefon: "0500 000 00 01" })).status()).toBe(422);
  expect((await at({ ...iyi, ad: "x".repeat(5000) })).status()).toBe(413);
  const aynı = { "x-forwarded-for": ip() };
  const kodlar: number[] = [];
  for (let i = 0; i < 8; i++) kodlar.push((await at({ konu: "arsa", telefon: "1" }, aynı)).status());
  expect(kodlar).toEqual([422, 422, 422, 422, 422, 422, 429, 429]);
});

test("betik kapalıyken form POST ile çalışır, veri adrese yazılmaz", async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, extraHTTPHeaders: { "x-forwarded-for": ip() } });
  const page = await c.newPage();
  await page.goto(adres.canli + "/iletisim?konu=bina");
  await telefon(page).fill(no("01"));
  await gonder(page).click();
  await expect(page.locator("h1")).toHaveText("Görüşme talebiniz alındı.");
  expect(page.url()).toBe(adres.canli + "/api/gorusme");
  await c.close();
});
