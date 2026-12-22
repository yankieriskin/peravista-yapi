import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { adres } from "../playwright.config";

const rotalar = ["/", "/kat-karsiligi", "/daire-ici-tadilat", "/kentsel-donusum", "/iletisim"];
const boylar = [[360, 800], [390, 844], [768, 1024], [1440, 900]] as const;

const hatalar = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const l: string[] = [];
  hatalar.set(page, l);
  // Next, bağlantı verilen sayfaların CSS dosyasını önceden indirir; tarayıcının “preload edildi, kullanılmadı” notu hata değildir.
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/preloaded using link preload/.test(m.text()) && l.push(m.text()));
  page.on("pageerror", (e) => l.push(e.message));
});
const konsolTemiz = (page: Page) => expect(hatalar.get(page)).toEqual([]);

for (const yol of rotalar) {
  test(`başlık, h1, dil, canonical, paylaşım görseli ${yol}`, async ({ page, request }) => {
    await page.goto(yol);
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.title()).toContain("PeraVista Yapı");
    const c = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(c).toBe(`https://peravistayapi.com${yol === "/" ? "" : yol}`);
    const aciklama = await page.locator('meta[name="description"]').getAttribute("content");
    expect(aciklama!.length).toBeGreaterThan(80);
    expect(aciklama!.length).toBeLessThan(175);
    const og = new URL((await page.locator('meta[property="og:image"]').first().getAttribute("content"))!);
    expect((await request.get(adres.onizleme + og.pathname + og.search)).status()).toBe(200);
    // başlık sırası atlamasın
    const d = await page.locator("h1,h2,h3").evaluateAll((l) => l.map((e) => Number(e.tagName[1])));
    d.forEach((n, i) => expect(n - (d[i - 1] ?? 0)).toBeLessThanOrEqual(1));
    konsolTemiz(page);
  });

  for (const [w, h] of boylar)
    test(`taşma, dokunma alanı ve erişilebilirlik ${yol} ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(yol);
      await page.waitForTimeout(1900);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const kucuk = await page.locator("a:visible, button:visible, summary:visible, input:visible:not([type=range])").evaluateAll((l) =>
        l.filter((e) => {
          if (e.closest("p") && getComputedStyle(e).display === "inline") return false; // metin içi bağlantı
          if (e.classList.contains("icerige-gec") || (e as HTMLInputElement).name === "web") return false;
          const r = e.getBoundingClientRect();
          return r.width < 43.5 || r.height < 43.5;
        }).map((e) => `${e.tagName} ${e.textContent?.trim()} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`),
      );
      expect(kucuk).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
      konsolTemiz(page);
    });
}

test("bütün iç bağlantılar ve bölüm bağlantıları çalışır", async ({ page, request }) => {
  const bak = new Set<string>();
  for (const yol of rotalar) {
    await page.goto(yol);
    for (const h of await page.locator("a[href]").evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).href))) bak.add(h);
  }
  for (const h of bak) {
    const u = new URL(h);
    expect(u.origin, h).toBe(adres.onizleme);
    const y = await request.get(h);
    expect(y.status(), h).toBe(200);
    if (u.hash) expect(await y.text(), h).toContain(`id="${u.hash.slice(1)}"`);
  }
  expect((await request.get("/projeler")).status()).toBe(404);
  expect((await request.get("/olmayan")).status()).toBe(404);
});

for (const [w, h] of boylar)
  test(`ilk ekranda üç yol, görüşme düğmesi ve cephe ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    for (const ad of ["Arsam var", "Dairemi yenilemek istiyorum", "Binamı yenilemek istiyorum"]) await expect(page.locator("main").getByRole("link", { name: ad })).toBeInViewport({ ratio: 1 });
    await expect(page.locator("header a[href='/iletisim']").first()).toBeInViewport({ ratio: 1 });
    const k = (await page.locator("[data-kadraj]").boundingBox())!;
    expect(Math.min(h, k.y + k.height) - k.y).toBeGreaterThan(w < 900 ? 200 : 500);
    if (w >= 900) await expect(page.locator("main figcaption").first()).toBeInViewport({ ratio: 1 });
    const satir = await page.locator("h1").evaluate((e) => [...e.children].map((c) => Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))));
    expect(satir).toEqual([1, 1]);
    // bina, boş arsa ve çizim aynı kutuda, aynı oranla
    const kutu = await page.locator("[data-kadraj] [data-katman]").evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, (e as HTMLImageElement).naturalWidth / (e as HTMLImageElement).naturalHeight].map((x) => Math.round(x * 50) / 50); }));
    expect(kutu).toHaveLength(3);
    expect(kutu[1]).toEqual(kutu[0]);
    expect(kutu[2]).toEqual(kutu[0]);
  });

const ayrim = (page: Page) => page.locator("[data-kadraj]").evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue("--ayrim")));

/** Tuvaldeki binanın ortalama parlaklığı (0–255). */
const parlaklik = (page: Page, kap: string) =>
  page.locator(`${kap} canvas[data-hazir]`).evaluate((t) => {
    const k = document.createElement("canvas");
    k.width = k.height = 48;
    const c = k.getContext("2d")!, o = t as HTMLCanvasElement;
    c.drawImage(o, o.width * 0.45, o.height * 0.05, o.width * 0.5, o.height * 0.85, 0, 0, 48, 48);
    const d = c.getImageData(0, 0, 48, 48).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) n += (d[i]! + d[i + 1]! + d[i + 2]!) / 3;
    return n / (d.length / 4);
  });

test("açılış filmi bir kez oynar: tek pencereden bütün binaya", async ({ page }) => {
  await page.goto("/");
  const ilk = await parlaklik(page, "[data-kadraj]");
  await expect(page.getByRole("button", { name: "Işıkları söndür" })).toBeVisible({ timeout: 15_000 }); // katlar yanınca
  await expect.poll(() => parlaklik(page, "[data-kadraj]"), { timeout: 20_000 }).toBeGreaterThan(ilk * 1.35);
  expect(await ayrim(page)).toBe(32); // film sınıra dokunmaz
  // istemci içi dönüşte yeniden oynamaz, bina yanık bulunur
  await page.locator("main").getByRole("link", { name: "Arsam var" }).click();
  await page.waitForURL("**/kat-karsiligi");
  await page.locator("header a[href='/']").click();
  await page.waitForURL(adres.onizleme + "/");
  expect(await parlaklik(page, "[data-kadraj]")).toBeGreaterThan(ilk * 1.3);
  konsolTemiz(page);
});

test("ışık düğmeleri: söndür, yak, sesli izle", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Işıkları söndür" }).click();
  await page.waitForTimeout(1600);
  const karanlik = await parlaklik(page, "[data-kadraj]");
  await page.getByRole("button", { name: "Işıkları yak" }).click();
  await expect.poll(() => parlaklik(page, "[data-kadraj]")).toBeGreaterThan(karanlik * 1.4);
  await page.getByRole("button", { name: "Sesli izle" }).click();
  await expect.poll(() => parlaklik(page, "[data-kadraj]")).toBeLessThan(karanlik * 1.3); // film baştan
  konsolTemiz(page);
});

test("ışık dokuları inmezse bina hazır fotoğrafta yanık kalır", async ({ page }) => {
  await page.route("**/aksam/*-doku*", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator("[data-kadraj] img[data-katman=bina]")).toHaveJSProperty("complete", true);
  await expect.poll(() => page.locator("[data-kadraj] img[data-katman=bina]").evaluate((e) => (e as HTMLImageElement).currentSrc)).toContain("-yanik-");
  await expect(page.locator("canvas[data-hazir]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Işıkları/ })).toHaveCount(0);
});

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`beş soru beş katı sırayla yakar, geri çıkınca söndürür ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const git = (n: number) => page.locator("#panel-arsa [data-soru]").nth(n).evaluate((e, y) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * y, behavior: "instant" }), w < 900 ? 0.74 : 0.62);
    await git(0);
    const bolum = "section[aria-labelledby=ilk-sorular]", yanan = page.locator("#panel-arsa [data-soru][data-yanik]");
    await expect(yanan).toHaveCount(1);
    await page.locator(`${bolum} canvas[data-hazir]`).waitFor();
    await page.waitForTimeout(1300);
    const bir = await parlaklik(page, bolum);
    await git(4);
    await expect(yanan).toHaveCount(5);
    await expect.poll(() => parlaklik(page, bolum)).toBeGreaterThan(bir * 1.3);
    await git(2);
    await expect(yanan).toHaveCount(3);
    await expect(page.locator(`${bolum} figure`)).toBeInViewport({ ratio: 0.8 }); // bina yerinde durur
    konsolTemiz(page);
  });

test("karşılaştırma: düğmeler, klavye, fare; kaydırma oranı bozmaz", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1900);
  const aralik = page.getByRole("slider", { name: "Çizim ile cephe arasındaki sınır" });
  await expect(aralik).toHaveAttribute("aria-valuetext", "Yüzde 32 çizim, yüzde 68 cephe");
  for (const [ad, n] of [["Çizim", 100], ["Cephe", 0], ["Birlikte", 32]] as const) {
    await page.getByRole("button", { name: ad, exact: true }).click();
    await expect.poll(() => ayrim(page)).toBe(n);
    await expect(page.getByRole("button", { name: ad, exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await aralik.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => ayrim(page)).toBe(34);
  await page.keyboard.press("End");
  await expect.poll(() => ayrim(page)).toBe(100);
  await page.keyboard.press("Home");
  await expect.poll(() => ayrim(page)).toBe(0);
  await expect(aralik).toHaveAttribute("aria-valuetext", "Yüzde 0 çizim, yüzde 100 cephe");
  await page.getByRole("button", { name: "Birlikte" }).click();
  await expect.poll(() => ayrim(page)).toBe(32);
  const k = (await aralik.boundingBox())!; // sınır yalnız binanın üstünde gezer
  await page.mouse.move(k.x + k.width * 0.32, k.y + 200);
  await page.mouse.down();
  await page.mouse.move(k.x + k.width * 0.6, k.y + 210, { steps: 8 });
  await page.mouse.up();
  const n = await ayrim(page);
  expect(n).toBeGreaterThan(58);
  expect(n).toBeLessThan(62);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(400);
  expect(await ayrim(page)).toBe(n);
  konsolTemiz(page);
});

test("dokunma: dikey kaydırma sayfada kalır, yatay sürükleme sınırı taşır, tek dokunuş çalışır", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: adres.onizleme, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await c.newPage();
  await page.goto("/");
  await page.waitForTimeout(1900);
  const cdp = await c.newCDPSession(page);
  const k = (await page.locator("[data-kadraj]").boundingBox())!;
  const sur = (dx: number, dy: number) => cdp.send("Input.synthesizeScrollGesture", { x: k.x + k.width * 0.5, y: k.y + 150, xDistance: dx, yDistance: dy, speed: 900, gestureSourceType: "touch" });
  await sur(0, -300);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(200);
  expect(await ayrim(page)).toBe(32);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await sur(120, 0);
  await page.waitForTimeout(200);
  expect(await ayrim(page)).toBeGreaterThan(70);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.getByRole("button", { name: "Cephe", exact: true }).tap();
  await expect.poll(() => ayrim(page)).toBe(0);
  await page.locator("main").getByRole("link", { name: "Binamı yenilemek istiyorum" }).tap(); // ilk dokunuş açar
  await page.waitForURL("**/kentsel-donusum");
  await c.close();
});

for (const [eksik, kalan] of [["**/aksam/cizim-*", 0], ["**/aksam/genis-{tek,yanik}-*", 100]] as const)
  test(`katman eksikse kalan tam görünür: ${eksik}`, async ({ page }) => {
    await page.route(eksik, (r) => r.abort());
    await page.goto("/");
    await expect.poll(() => ayrim(page)).toBe(kalan);
    await expect(page.getByRole("slider")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Birlikte" })).toHaveCount(0);
    await expect(page.locator("figcaption").first()).toHaveText("Konsept görselleştirme");
  });

test("mobil menü: açılır, Escape kapatır, odak döner, bağlantı götürür", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const d = page.getByRole("button", { name: "Menüyü aç" });
  await d.click();
  const menu = page.locator("#dar-menu");
  await expect(menu).toBeVisible();
  await expect(page.locator("main")).toHaveJSProperty("inert", true);
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Kat Karşılığı" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(d).toBeFocused();
  await d.click();
  await menu.getByRole("link", { name: "Sık Sorulanlar" }).click();
  await expect(menu).toBeHidden();
  await expect.poll(() => page.locator("#sik-baslik").evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBeLessThan(220);
  expect(await page.locator("#sik-baslik").evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThan(64); // menü başlığı örtmez
  konsolTemiz(page);
});

test("içeriğe geç bağlantısı ve görünür odak", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ana içeriğe geç" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Ana içeriğe geç" })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  expect(new URL(page.url()).hash).toBe("#icerik");
});

test("sekmeler klavyeyle değişir; kopya beş soru içerir, önizlemede bağlantı yok", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("tab", { name: "Arsam için" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Dairem için" })).toBeFocused();
  await expect(page.locator("#panel-daire")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Binamız için" })).toBeFocused();
  await expect(page.locator("#panel-bina")).toBeVisible();
  await expect(page.locator("#panel-arsa")).toBeHidden();
  await page.locator("#panel-bina").getByRole("button", { name: "5 soruyu kopyala" }).click();
  await expect(page.locator("#panel-bina").getByRole("status")).toHaveText("Beş soru kopyalandı.");
  const m = await page.evaluate(() => navigator.clipboard.readText());
  expect(m.split("\n").filter((s) => /^\d\. .+\?$/.test(s))).toHaveLength(5);
  expect(m).toMatch(/^İlk apartman toplantısı için beş soru/);
  expect(m).not.toContain("http");
  konsolTemiz(page);
});

test("yayında kopyaya doğru sayfa bağlantısı eklenir, dizine açılır", async ({ page, context, request }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: adres.yayin });
  await page.goto(adres.yayin + "/kat-karsiligi");
  await page.getByRole("button", { name: "5 soruyu kopyala" }).click();
  await expect(page.locator("#liste").getByRole("status")).not.toBeEmpty();
  expect((await page.evaluate(() => navigator.clipboard.readText())).endsWith("\n\nhttps://peravistayapi.com/kat-karsiligi")).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  expect((await request.get(adres.yayin + "/")).headers()["x-robots-tag"]).toBeUndefined();
  expect(await (await request.get(adres.yayin + "/robots.txt")).text()).toContain("Sitemap: https://peravistayapi.com/sitemap.xml");
  const h = await (await request.get(adres.yayin + "/sitemap.xml")).text();
  expect([...h.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1])).toEqual(["", "/kat-karsiligi", "/daire-ici-tadilat", "/kentsel-donusum", "/iletisim"].map((y) => "https://peravistayapi.com" + y));
});

test("önizleme dizine kapalı", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  expect((await request.get("/kat-karsiligi")).headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect(await (await request.get("/robots.txt")).text()).not.toContain("Sitemap");
});

test("pano izni yoksa seçili düz metin çıkar", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new DOMException("yok", "NotAllowedError")) } }));
  await page.goto("/kentsel-donusum");
  await page.getByRole("button", { name: "5 soruyu kopyala" }).click();
  const a = page.getByRole("textbox", { name: "Beş soru, düz metin" });
  await expect(a).toBeFocused();
  expect(await a.evaluate((e: HTMLTextAreaElement) => e.selectionEnd - e.selectionStart === e.value.length && e.value.length > 200)).toBe(true);
});

test("paylaşım yalnız dokununca açılır; vazgeçmek hata değildir", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { cagri: ShareData[]; sonuc: string };
    w.cagri = [];
    w.sonuc = "AbortError";
    Object.defineProperty(navigator, "share", { configurable: true, value: (d: ShareData) => { w.cagri.push(d); return Promise.reject(new DOMException("vazgeçildi", w.sonuc)); } });
  });
  await page.goto("/kentsel-donusum");
  const cagri = () => page.evaluate(() => (window as unknown as { cagri: ShareData[] }).cagri);
  expect(await cagri()).toHaveLength(0);
  await page.getByRole("button", { name: "Paylaş", exact: true }).click();
  await page.getByRole("link", { name: "Toplantı sorularını paylaş" }).click();
  const c = await cagri();
  expect(c).toHaveLength(2);
  expect(c[0]!.text!.split("\n").filter((s) => /^\d\./.test(s))).toHaveLength(5);
  await expect(page.locator("#liste").getByRole("status")).toBeEmpty();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await page.evaluate(() => ((window as unknown as { sonuc: string }).sonuc = "NotAllowedError"));
  await page.getByRole("button", { name: "Paylaş", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Beş soru, düz metin" })).toBeVisible();
});

test("paylaşım desteği yoksa Paylaş görünmez, ikincil bağlantı listeye iner", async ({ page }) => {
  await page.addInitScript(() => { delete (Navigator.prototype as { share?: unknown }).share; });
  await page.goto("/kentsel-donusum");
  await expect(page.getByRole("button", { name: "Paylaş", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Toplantı sorularını paylaş" }).click();
  await expect(page.locator("#liste-baslik")).toBeInViewport();
});

test("geri tuşu konumu korur; görüşme bağlantısı konuyu taşır", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1700);
  const l = page.locator("#panel-arsa").getByRole("link", { name: "Beş sorunun açıklamasını oku" });
  await l.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.5, behavior: "instant" }));
  await page.waitForTimeout(500);
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(300);
  await l.click();
  await page.waitForURL("**/kat-karsiligi");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await page.waitForURL(adres.onizleme + "/");
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(4);
  await page.goto("/kentsel-donusum");
  await page.locator("header").getByRole("link", { name: /Ön görüşme iste/ }).click();
  await page.waitForURL("**/iletisim?konu=bina");
  await expect(page.getByRole("radio", { name: "Binamız" })).toBeChecked();
  konsolTemiz(page);
});

test("süreç: kaydırdıkça ilerler, geri çıkınca geri döner", async ({ page }) => {
  await page.goto("/");
  const s = page.locator("#surec svg[data-asama]").first();
  for (const [n, a] of [[0, "1"], [2, "3"], [3, "4"], [1, "2"]] as const) {
    await page.locator("#surec ol").evaluate((e, n) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * (0.98 - (0.56 * (n + 0.5)) / 4), behavior: "instant" }), n);
    await expect(s).toHaveAttribute("data-asama", a);
  }
});

/* ---- daire içi */
const odaRengi = (page: Page, kap: string) =>
  page.locator(`${kap} canvas`).evaluate((t) => {
    const k = document.createElement("canvas");
    k.width = k.height = 24;
    const c = k.getContext("2d")!, o = t as HTMLCanvasElement;
    c.drawImage(o, o.width * 0.35, o.height * 0.35, o.width * 0.3, o.height * 0.4, 0, 0, 24, 24);
    const d = c.getImageData(0, 0, 24, 24).data, y = [0, 0, 0];
    for (let i = 0; i < d.length; i++) if (i % 4 < 3) y[i % 4]! += d[i]! / 576;
    return { k: y[0]!, y: y[1]!, m: y[2]!, t: y[0]! + y[1]! + y[2]! };
  });
const adimaGit = (page: Page, u: number) =>
  page.locator("#daire").evaluate((e, u) => scrollTo({ top: e.getBoundingClientRect().top + scrollY + u * (e.firstElementChild as HTMLElement).offsetHeight, behavior: "instant" }), u);

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`içeri girme: altı iş kaydırmayla ilerler, geri çıkınca geri döner ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await adimaGit(page, 0);
    const b = page.locator("#daire"), simdi = b.locator("li[data-simdi] h3");
    await expect(b).toHaveAttribute("data-canli", "true", { timeout: 20_000 });
    for (const [u, ad] of [[1.3, "Eski daire"], [2.0, "Söküm"], [2.6, "Tesisat"], [3.2, "Sıva ve boya"], [3.85, "Zemin"], [4.45, "Mutfak"], [5.6, "Işık"]] as const) {
      await adimaGit(page, u);
      await expect(simdi).toHaveText(ad);
    }
    await page.waitForTimeout(900);
    const son = await odaRengi(page, "#daire");
    await adimaGit(page, 4.73); // şantiye lambası söndü, evin lambaları daha yanmadı
    await page.waitForTimeout(1200);
    expect((await odaRengi(page, "#daire")).t).toBeLessThan(son.t * 0.4);
    await adimaGit(page, 2.12);
    await page.waitForTimeout(1200);
    const tugla = await odaRengi(page, "#daire");
    expect(tugla.k).toBeGreaterThan(tugla.y * 1.7); // sökülen duvarda tuğla
    await expect(b.getByText("Konsept görselleştirme.")).toBeInViewport();
    // düğme işine götürür
    await b.getByRole("button", { name: "Zemin" }).click();
    await expect(simdi).toHaveText("Zemin");
    konsolTemiz(page);
  });

test("oda kareleri inmezse iki durağan kare ve iş listesi kalır", async ({ page }) => {
  await page.route("**/daire/harita-*", (r) => r.abort());
  await page.goto("/");
  await page.locator("#daire").scrollIntoViewIfNeeded();
  await expect(page.locator("#daire")).toHaveAttribute("data-yedek", "true", { timeout: 20_000 });
  await expect(page.locator("#daire img:visible")).toHaveCount(2);
  await expect(page.locator("#daire ol p:visible")).toHaveCount(7);
  await expect(page.locator("#daire").getByRole("button")).toHaveCount(0);
});

test("yol satırının üstünde sahne o yolu gösterir, ayrılınca geri döner", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Işıkları söndür" })).toBeVisible({ timeout: 15_000 }); // katlar yanınca
  await page.waitForTimeout(9200); // açılış filmi bitsin
  const yanik = await parlaklik(page, "[data-kadraj]");
  await page.locator("main").getByRole("link", { name: "Arsam var" }).hover();
  await expect.poll(() => ayrim(page)).toBe(100);
  await page.locator("main").getByRole("link", { name: "Dairemi yenilemek istiyorum" }).hover();
  await expect.poll(() => ayrim(page)).toBe(0);
  await expect.poll(() => parlaklik(page, "[data-kadraj]")).toBeLessThan(yanik * 0.8); // yalnız bir kat yanar
  await page.mouse.move(8, 300); // satırlardan uzağa
  await expect.poll(() => ayrim(page)).toBe(32);
  await expect.poll(() => parlaklik(page, "[data-kadraj]")).toBeGreaterThan(yanik * 0.9);
  konsolTemiz(page);
});

test("tadilat filmi bir kez oynar, elle ilerler, baştan başlar", async ({ page }) => {
  await page.goto("/daire-ici-tadilat");
  const c = page.getByRole("slider", { name: "Tadilatı elle ilerlet" });
  await expect(c).toHaveAttribute("aria-valuetext", "Tesisat", { timeout: 20_000 });
  await expect(c).toHaveAttribute("aria-valuetext", "Yeni daire", { timeout: 20_000 });
  await c.focus();
  await page.keyboard.press("Home");
  await expect(c).toHaveAttribute("aria-valuetext", "Eski daire");
  await page.waitForTimeout(700);
  await expect(c).toHaveAttribute("aria-valuetext", "Eski daire"); // elle tutulan yerde bekler
  await page.keyboard.press("End");
  await expect(c).toHaveAttribute("aria-valuetext", "Yeni daire");
  await page.getByRole("button", { name: "Sesli oynat" }).click();
  await expect(c).toHaveAttribute("aria-valuetext", "Söküm");
  konsolTemiz(page);
});

test("oda planı: sekme ve plan aynı odayı seçer", async ({ page }) => {
  await page.goto("/daire-ici-tadilat");
  await page.getByRole("tab", { name: "Mutfak" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Banyo" })).toBeFocused();
  await expect(page.locator("#oda-yanit h3:visible")).toHaveText("Duş mu istersiniz, küvet mi?");
  const p = (await page.locator("#plan svg[role=img]").boundingBox())!;
  await page.locator("#plan svg[role=img]").click({ position: { x: p.width * 0.6, y: p.height * 0.3 } });
  await expect(page.getByRole("tab", { name: "Salon" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Bütün daire" }).click();
  await expect(page.locator("#plan g[data-yanik]")).toHaveCount(4);
  konsolTemiz(page);
});

test("malzeme seçimi odayı değiştirir", async ({ page }) => {
  await page.goto("/daire-ici-tadilat");
  await page.locator("#malzeme figure").scrollIntoViewIfNeeded();
  await expect(page.locator("#malzeme figure")).toHaveAttribute("data-canli", "true", { timeout: 20_000 });
  await page.getByRole("radio", { name: "Meşe ve defne" }).focus();
  const once = await odaRengi(page, "#malzeme");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Ceviz ve kiremit" })).toBeChecked();
  await expect(page.locator("#malzeme dl")).toContainText("Kiremit rengi boya");
  await expect.poll(async () => { const r = await odaRengi(page, "#malzeme"); return Math.abs(r.k - once.k) + Math.abs(r.y - once.y) + Math.abs(r.m - once.m); }).toBeGreaterThan(4);
  konsolTemiz(page);
});

test("asansör göstergesi bölüme götürür", async ({ page }) => {
  await page.goto("/");
  const n = page.getByRole("navigation", { name: "Bölümler" });
  await expect(n).toBeHidden(); // açılışta yok
  await page.evaluate(() => scrollTo({ top: innerHeight * 1.2, behavior: "instant" }));
  await n.getByRole("link", { name: "Süreç" }).click();
  await expect.poll(() => page.locator("#surec").evaluate((e) => Math.abs(e.getBoundingClientRect().top))).toBeLessThan(140);
  konsolTemiz(page);
});

test("detay: seçilen soru kendi karesini gösterir", async ({ page }) => {
  await page.goto("/");
  await page.locator("#detay-baslik").scrollIntoViewIfNeeded();
  for (const [ad, dosya] of [["Balkonun köşesi nasıl dönüyor?", "detay-balkon"], ["Düşey çizgiler cepheyi nasıl bölüyor?", "detay-kirici"], ["Giriş sokaktan nasıl görünüyor?", "detay-giris"]] as const) {
    await page.getByRole("tab", { name: ad }).click();
    const r = page.locator("#detay-gorsel [data-secili] img");
    await expect(r).toHaveCount(1);
    await expect.poll(() => r.evaluate((e) => ((e as HTMLImageElement).naturalWidth > 0 ? (e as HTMLImageElement).currentSrc : ""))).toContain(dosya);
    await expect.poll(() => r.evaluate((e) => getComputedStyle(e.closest("[data-secili]")!).opacity)).toBe("1");
    await expect(page.locator("#detay-yanit p:visible")).toHaveCount(1);
  }
});

test("bulunamayan sayfa: başlık ve üç yol", async ({ page }) => {
  await page.goto("/olmayan");
  await expect(page.locator("h1")).toHaveText("Bu katta ışık yanmıyor.");
  for (const ad of ["Arsam var", "Dairemi yenilemek istiyorum", "Binamı yenilemek istiyorum", "Ana sayfaya dön"]) await expect(page.locator("main").getByRole("link", { name: ad })).toBeInViewport({ ratio: 1 });
});

test("sık sorulanlar açılır", async ({ page }) => {
  await page.goto("/#sorular");
  await page.getByText("Bu form resmî riskli yapı tespiti başlatır mı?").click();
  await expect(page.getByText("Resmî riskli yapı tespiti yerine geçmez")).toBeVisible();
});

test("azaltılmış hareket: sistem tercihi", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: adres.onizleme, reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "az");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris");
  expect(await ayrim(page)).toBe(32);
  expect(await page.locator("[data-kadraj] img[data-katman=bina]").evaluate((e) => (e as HTMLImageElement).currentSrc)).toContain("-yanik-");
  await page.waitForTimeout(700);
  await expect(page.locator("canvas[data-hazir]")).toHaveCount(0);
  // içeri giren sahne iki durağan kareye ve iş listesine döner
  await expect(page.locator("#daire canvas")).toBeHidden();
  await expect(page.locator("#daire img:visible")).toHaveCount(2);
  await expect(page.locator("#daire ol p:visible")).toHaveCount(7);
  expect((await page.locator("#daire").boundingBox())!.height).toBeLessThan(2200);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  await page.getByRole("button", { name: "Çizim", exact: true }).click();
  expect(await ayrim(page)).toBe(100); // anlık
  expect(await page.locator("section[aria-labelledby=ilk-sorular] figure").evaluate((e) => getComputedStyle(e).position)).toBe("relative");
  await expect(page.locator("#panel-arsa [data-soru][data-yanik]")).toHaveCount(5);
  await page.locator("#surec").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getTiming().duration) > 0).length)).toBe(0);
  await expect(page.locator("footer").getByRole("button", { name: /Hareketi azalt/ })).toHaveAttribute("aria-pressed", "true");
  await c.close();
});

test("azaltılmış hareket: site düğmesi hatırlanır", async ({ page }) => {
  await page.goto("/");
  const d = page.locator("footer").getByRole("button", { name: "Hareketi azalt" });
  await expect(d).toHaveAttribute("aria-pressed", "false");
  await d.click();
  await expect(d).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "az");
  await expect(d).toHaveAttribute("aria-pressed", "true");
  await d.click();
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "tam");
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test("betik kapalıyken içerik, bağlantılar ve sabit kompozisyon", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: adres.onizleme, javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await c.newPage();
  await page.goto("/");
  await expect(page.getByText("Hangi imar bilgileriyle hesap yapıldı?")).toBeVisible();
  await expect(page.getByText("Binamızla ilgili hangi bilgiler elimizde, hangileri eksik?")).toBeVisible();
  await expect(page.getByRole("button", { name: "5 soruyu kopyala" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Birlikte" })).toHaveCount(0);
  await expect(page.getByText("Uygulama ve teslimi planlamak")).toBeVisible();
  await expect(page.locator("#daire img:visible")).toHaveCount(2);
  await expect(page.getByText("Şantiye lambası söner, evin lambaları yanar.")).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Arsam var" }).click();
  await expect(page.locator("h1")).toHaveText("Arsama kaç daire yapılabilir?");
  await c.close();
});

test("yüzde 200 metin ve yakınlaştırmada kayıp yok", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 450 }); // 1440 × 900, %200
  for (const yol of rotalar) {
    await page.goto(yol);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), yol).toBeLessThanOrEqual(0);
    const tasan = await page.locator("a:visible, button:visible, h1, h2, h3:visible").evaluateAll((l) => l.filter((e) => !e.classList.contains("icerige-gec") && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map((e) => e.textContent));
    expect(tasan, yol).toEqual([]);
  }
});

test("yazdırma yalnız listeyi bırakır", async ({ page }) => {
  await page.goto("/kat-karsiligi");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expect(page.locator("h1")).toBeHidden();
  await expect(page.locator("#liste-baslik")).toBeVisible();
  await expect(page.locator("#liste ol li")).toHaveCount(5);
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(page.locator(".icerige-gec")).toBeHidden();
  for (const yol of ["/kat-karsiligi", "/daire-ici-tadilat", "/kentsel-donusum"]) {
    await page.goto(yol);
    const pdf = (await page.pdf({ format: "A4" })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g), yol).toHaveLength(1); // beş soru tek yaprağa sığar
  }
});

test("üçüncü taraf istek, çerez ve depolama yok", async ({ page, context }) => {
  const dis: string[] = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.protocol.startsWith("http") && u.origin !== adres.onizleme) dis.push(r.url()); });
  for (const yol of rotalar) await page.goto(yol, { waitUntil: "networkidle" });
  expect(dis).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("kat farkı: bina katlarına ayrılır, seçilen kat öne çıkar, klavyeyle gezilir", async ({ page }) => {
  await page.goto("/kat-karsiligi");
  const b = page.locator("#fark"), kat = b.locator("[data-kat='2']");
  const yer = () => kat.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform)).then((m) => [m.e, m.f] as const);
  const [, kapali] = await yer();
  await b.locator("svg").first().scrollIntoViewIfNeeded();
  await expect.poll(async () => (await yer())[1]).toBeLessThan(kapali - 80); // katlar yukarı ayrıldı
  await expect(b.getByRole("tab", { name: "Kat", exact: true })).toHaveAttribute("aria-selected", "true");
  await b.getByRole("tab", { name: "Cephe" }).click();
  await expect.poll(async () => (await yer())[0]).toBeLessThan(-170); // çekmece sokağa açıldı
  await expect(b.getByRole("tabpanel")).toContainText("pencereleri nereye bakıyor");
  await page.keyboard.press("ArrowDown");
  await expect(b.getByRole("tab", { name: "Net alan" })).toBeFocused();
  await expect(b.getByRole("tabpanel")).toContainText("net mi, brüt mü");
  await page.keyboard.press("End");
  await expect(b.getByRole("tabpanel")).toContainText("Ortak alanlar bu metrekarenin içinde mi");
  await expect.poll(async () => (await yer())[0]).toBe(0); // çekmece kapandı
  konsolTemiz(page);
});

test("kat farkı betiksiz: dört yanıt da okunur", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL: adres.onizleme })).newPage();
  await page.goto("/kat-karsiligi");
  await expect(page.locator("#fark h3:visible")).toHaveText(["Kat", "Cephe", "Net alan", "Ortak alan"]);
  await expect(page.locator("#fark [role=tablist]")).toBeHidden();
  await page.context().close();
});

test("kat farkı: hareket azaltılmışken çekmece kaymaz, anında yerindedir", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/kat-karsiligi");
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "az");
  await page.locator("#fark").getByRole("tab", { name: "Cephe" }).click();
  const x = await page.locator("#fark [data-kat='2']").evaluate((e) => [new DOMMatrix(getComputedStyle(e).transform).e, e.getAnimations().length]);
  expect(x[0]).toBeLessThan(-170);
  expect(x[1]).toBe(0);
});
