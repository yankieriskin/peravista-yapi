import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";
import { adres } from "../playwright.config";

const rotalar = ["/", "/iletisim"];
const boylar = [[360, 800], [390, 844], [768, 1024], [1440, 900]] as const;
const telefon = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "tr-TR" } as const;
const tr = (s: string) => s.toLocaleLowerCase("tr");

const hatalar = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const l: string[] = [];
  hatalar.set(page, l);
  // Next, bağlantı verilen sayfaların CSS dosyasını önceden indirir; tarayıcının “preload edildi, kullanılmadı” notu hata değildir.
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/preloaded using link preload/.test(m.text()) && l.push(m.text()));
  page.on("pageerror", (e) => l.push(e.message));
});
const konsolTemiz = (page: Page) => expect(hatalar.get(page)).toEqual([]);

/** Açılış bitti: yazı geldi, sahne canlı */
const acilisBitsin = async (page: Page) => {
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 7_000 });
  await expect(page.locator("main > section").first()).toHaveAttribute("data-sahne", /acilis|canli/, { timeout: 7_000 });
};
/** Sayfayı baştan sona bir kez gezer: her yazı yanar, her sahne kurulur. */
const gez = async (page: Page) => {
  const boy = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < boy; y += 420) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(110);
  }
  await page.waitForTimeout(900);
  await page.evaluate(() => scrollTo(0, 0));
};
/** Bir alanın ortalama parlaklığı, 0 ile 255 arası */
const parlaklik = async (page: Page, yer: Locator) => {
  const { channels: k } = await sharp(await yer.screenshot({ animations: "allow" })).stats();
  return (k[0]!.mean + k[1]!.mean + k[2]!.mean) / 3;
};
/** İki görüntünün ortalama farkı */
const fark = async (a: Buffer, b: Buffer) => {
  const [x, y] = await Promise.all([a, b].map((g) => sharp(g).resize(96, 96, { fit: "fill" }).removeAlpha().raw().toBuffer()));
  return x!.reduce((t, v, i) => t + Math.abs(v - y![i]!), 0) / x!.length;
};
const tasma = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const isik = (yer: Page | Locator) => yer.getByRole("button", { name: /^Işığı (kapat|yak)$/ });
const yer = (page: Page) => page.getByRole("slider").evaluate((e) => parseFloat(getComputedStyle(e.closest("div")!).getPropertyValue("--yer")));

for (const yol of rotalar) {
  test(`başlık, h1, dil, canonical, paylaşım görseli ${yol}`, async ({ page, request }) => {
    await page.goto(yol);
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.title()).toContain("PeraVista Yapı");
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`https://peravistayapi.com${yol === "/" ? "" : yol}`);
    const aciklama = (await page.locator('meta[name="description"]').getAttribute("content"))!;
    expect(aciklama.length).toBeGreaterThan(80);
    expect(aciklama.length).toBeLessThan(175);
    const og = new URL((await page.locator('meta[property="og:image"]').first().getAttribute("content"))!);
    expect((await request.get(adres.onizleme + og.pathname + og.search)).status()).toBe(200);
    for (const i of await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((l) => l.map((e) => (e as HTMLLinkElement).href))) expect((await request.get(i)).status(), i).toBe(200);
    const d = await page.locator("h1,h2,h3").evaluateAll((l) => l.filter((e) => !e.closest("dialog")).map((e) => Number(e.tagName[1])));
    d.forEach((n, i) => expect(n - (d[i - 1] ?? 0)).toBeLessThanOrEqual(1));
    konsolTemiz(page);
  });

  for (const [w, h] of boylar)
    test(`taşma, dokunma alanı ve erişilebilirlik ${yol} ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(yol);
      if (yol === "/") await acilisBitsin(page);
      await gez(page);
      expect(await tasma(page)).toBeLessThanOrEqual(0);
      const kucuk = await page.locator("a:visible, button:visible, summary:visible, input:visible").evaluateAll((l) =>
        l
          .filter((e) => {
            if (e.classList.contains("icerige-gec") || (e as HTMLInputElement).name === "web") return false;
            const r = e.getBoundingClientRect();
            return r.width < 43.5 || r.height < 43.5;
          })
          .map((e) => `${e.tagName} ${e.textContent?.trim()} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`),
      );
      expect(kucuk).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
      konsolTemiz(page);
    });
}

test("bağlantılar çalışır, eski adresler geçici olarak ana sayfaya gelir", async ({ page, request }) => {
  const bak = new Set<string>();
  for (const yol of rotalar) {
    await page.goto(yol);
    for (const h of await page.locator("a[href]").evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).href))) bak.add(h);
  }
  expect([...bak].map((h) => new URL(h).pathname + new URL(h).search)).toEqual(expect.arrayContaining(["/", "/iletisim", "/iletisim?konu=mutfak", "/iletisim?konu=arsa"]));
  for (const h of bak) {
    const u = new URL(h);
    expect(u.origin, h).toBe(adres.onizleme);
    const y = await request.get(h);
    expect(y.status(), h).toBe(200);
    if (u.hash) expect(await y.text(), h).toContain(`id="${u.hash.slice(1)}"`);
  }
  for (const eski of ["/kat-karsiligi", "/daire-ici-tadilat", "/kentsel-donusum", "/projeler"]) {
    const y = await request.get(eski, { maxRedirects: 0 });
    expect([y.status(), y.headers().location], eski).toEqual([307, "/"]);
  }
  expect((await request.get("/olmayan")).status()).toBe(404);
});

test("telefonda kısa: beş ekranı geçmez, hiçbir bölüm yapışıp kaydırma beklemez", async ({ page }) => {
  for (const [w, h] of [[360, 800], [390, 844], [430, 932]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    const { ekran, yapisan } = await page.evaluate(() => ({
      ekran: document.documentElement.scrollHeight / innerHeight,
      yapisan: [...document.querySelectorAll("main, main *")].filter((e) => ["sticky", "fixed"].includes(getComputedStyle(e).position)).length,
    }));
    expect(ekran, `${w}`).toBeLessThan(5);
    expect(yapisan).toBe(0);
  }
});

for (const [w, h] of [...boylar, [844, 390]] as const)
  test(`ilk ekranda başlık, düğme ve ışık anahtarı ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await acilisBitsin(page);
    const main = page.locator("main > section").first();
    await expect(main.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(main.getByRole("link", { name: "Görüşme iste" })).toBeInViewport({ ratio: 1 });
    await expect(main.getByRole("button", { name: "Işığı kapat" })).toBeInViewport({ ratio: 1 });
    await expect(main.getByText("Konsept görselleştirme")).toBeInViewport({ ratio: 1 });
  });

test("söz ve düğme açılışta ilk andan okunur; sayfa yenilenince açılış kısalır", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-giris", "");
  const h1 = page.getByRole("heading", { level: 1 }), dugme = page.locator("main").getByRole("link", { name: "Görüşme iste" }).first();
  const sonuk = await parlaklik(page, h1), sonukDugme = await parlaklik(page, dugme);
  await expect(page.locator("html"), "ölçüm açılış sürerken yapıldı").toHaveAttribute("data-giris", "");
  expect(sonuk).toBeGreaterThan(14);
  expect(sonukDugme).toBeGreaterThan(70);
  await acilisBitsin(page);
  await page.waitForTimeout(1_200);
  expect(await parlaklik(page, dugme)).toBeGreaterThan(sonukDugme * 1.6);
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", "");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 1_700 });
  expect(await page.evaluate(() => performance.now())).toBeLessThan(1_800);
  konsolTemiz(page);
});

test("açılış yeni girişte bir kez oynar; geri dönünce ve sayfa içinde gezerken oynamaz", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-giris", "");
  await acilisBitsin(page);
  expect(await page.evaluate(() => performance.now())).toBeLessThan(4_500);
  await page.goto("/iletisim");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/);
  const oynadi = () => page.evaluate(() => (window as unknown as { oynadi?: boolean }).oynadi ?? false);
  await page.evaluate(() => new MutationObserver(() => document.documentElement.dataset.giris !== undefined && Object.assign(window, { oynadi: true })).observe(document.documentElement, { attributes: true }));
  await page.getByRole("link", { name: "PeraVista Yapı, ana sayfa" }).click();
  await expect(page.locator("main > section").first()).toHaveAttribute("data-sahne", "canli");
  expect(await oynadi()).toBe(false);
  await page.goto("/iletisim");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/daire içi/i);
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 300 });
  konsolTemiz(page);
});

test("ışık anahtarı ve lambanın kendisi odayı söndürür, yakar", async ({ page }) => {
  await page.goto("/");
  await acilisBitsin(page);
  await page.waitForTimeout(1_500);
  const bolum = page.locator("main > section").first(), dugme = isik(bolum);
  const acikken = await parlaklik(page, bolum);
  await expect(dugme).toHaveAccessibleName("Işığı kapat");
  await dugme.click();
  await expect(dugme).toHaveAccessibleName("Işığı yak");
  await page.waitForTimeout(500);
  expect(await parlaklik(page, bolum)).toBeLessThan(acikken * 0.6);
  await page.mouse.click(720, 170);
  await expect(dugme).toHaveAccessibleName("Işığı kapat");
  await page.waitForTimeout(1_500);
  expect(await parlaklik(page, bolum)).toBeGreaterThan(acikken * 0.9);
  await dugme.focus();
  await page.keyboard.press("Space");
  await expect(dugme).toHaveAccessibleName("Işığı yak");
  konsolTemiz(page);
});

test("odalar: ada dokununca o oda gelir, parmakla kayınca ad değişir", async ({ browser }) => {
  const c = await browser.newContext({ ...telefon, baseURL: adres.onizleme }), page = await c.newPage();
  await page.goto("/");
  await acilisBitsin(page);
  const odalar = page.locator("#odalar"), ad = (n: string) => odalar.getByRole("button", { name: n, exact: true });
  await odalar.scrollIntoViewIfNeeded();
  await expect(ad("Salon")).toHaveAttribute("aria-current", "true");
  await odalar.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 64));
  const p = await c.newCDPSession(page);
  await p.send("Input.synthesizeScrollGesture", { x: 320, y: 420, xDistance: -230, yDistance: 0, speed: 1600 });
  await expect(ad("Mutfak")).toHaveAttribute("aria-current", "true");
  await expect(ad("Salon")).not.toHaveAttribute("aria-current", "true");
  const liste = odalar.locator("ul");
  await expect.poll(() => liste.evaluate((e) => Math.round(e.scrollLeft % (e.children[1] as HTMLElement).offsetLeft))).toBe(0);
  await ad("Banyo").click();
  await expect(ad("Banyo")).toHaveAttribute("aria-current", "true");
  await expect(odalar.getByRole("img", { name: /yuvarlak ayna/ })).toBeInViewport({ ratio: 0.9 });
  await page.waitForTimeout(300); // ad şeridi dursun
  await ad("Yatak odası").click();
  await expect(odalar.getByRole("img", { name: /yatak/i }).last()).toBeInViewport({ ratio: 0.8 });
  await c.close();
});

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`malzeme odada değişir; beğenilen, forma gider ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await acilisBitsin(page);
    const oda = page.locator("#odalar li").nth(1);
    await page.locator("#odalar").evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 64));
    await page.locator("#odalar").getByRole("button", { name: "Mutfak" }).click();
    await expect(oda).toHaveAttribute("data-canli", "", { timeout: 10_000 });
    await page.waitForTimeout(1_800);
    const once = await oda.locator("div").first().screenshot({ animations: "allow" });
    await oda.getByRole("radio", { name: "Meşe ve traverten" }).check();
    await page.waitForTimeout(2_000);
    expect(await fark(once, await oda.locator("div").first().screenshot({ animations: "allow" }))).toBeGreaterThan(5);
    await oda.getByRole("link", { name: "Bunu istiyorum Mutfak" }).click();
    const pencere = page.getByRole("dialog", { name: "Görüşme iste" });
    await expect(pencere.getByRole("radio", { name: "Mutfak" })).toBeChecked();
    await expect(pencere.getByText("Mutfak: meşe ve traverten")).toBeVisible();
    // Başka oda seçilirse beğenilen malzeme gösterilmez
    await pencere.getByRole("radio", { name: "Banyo" }).check();
    await expect(pencere.getByText("Mutfak: meşe ve traverten")).toHaveCount(0);
    konsolTemiz(page);
  });

test("malzeme inmezse seçim odada görünene geri döner", async ({ page }) => {
  await page.route("**/pv/ocak-3-*", (r) => r.abort());
  await page.goto("/");
  await acilisBitsin(page);
  const oda = page.locator("#odalar li").first();
  await page.locator("#odalar").evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 64));
  await expect(oda).toHaveAttribute("data-canli", "", { timeout: 10_000 });
  await oda.getByRole("radio", { name: "Siyah meşe ve siyah mermer" }).click();
  await expect(oda.getByRole("radio", { name: "Ceviz ve traverten" })).toBeChecked();
});

test("ışık perdesi: klavye ve fare; durup bırakınca savrulmaz", async ({ page }) => {
  await page.goto("/");
  await acilisBitsin(page);
  const s = page.getByRole("slider", { name: /Işık perdesi/ }), kutu = page.locator("section[aria-labelledby=once-sonra] div:has(> canvas)");
  await s.evaluate((e) => e.closest("div")!.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(3_200); // tanıtım bir kez geçer
  await expect(kutu, "ne yapılacağı kolun yanında yazar").toHaveAttribute("data-ipucu", "");
  await s.focus();
  await page.keyboard.press("End");
  await expect(kutu, "ilk dokunuştan sonra yazı gider").not.toHaveAttribute("data-ipucu", /.*/);
  await expect.poll(() => yer(page)).toBeGreaterThan(97);
  await expect(s).toHaveAttribute("aria-valuetext", "Yeni mutfağın yüzde 0 kadarı görünüyor");
  await page.keyboard.press("Home");
  await expect.poll(() => yer(page)).toBeLessThan(3);
  await page.keyboard.press("PageUp");
  await expect.poll(() => yer(page)).toBeGreaterThan(5);
  const k = (await s.evaluate((e) => e.closest("div")!.getBoundingClientRect().toJSON())) as DOMRect;
  await page.mouse.move(k.x + k.width * 0.2, k.y + k.height / 2);
  await page.mouse.down();
  await page.mouse.move(k.x + k.width * 0.7, k.y + k.height / 2, { steps: 12 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(700);
  expect(Math.abs((await yer(page)) - 70)).toBeLessThan(2);
  konsolTemiz(page);
});

test("ışık perdesi: dikey kaydırma sayfada kalır, yatay sürükleme ışığı taşır", async ({ browser }) => {
  const c = await browser.newContext({ ...telefon, baseURL: adres.onizleme }), page = await c.newPage(), p = await c.newCDPSession(page);
  await page.goto("/");
  await acilisBitsin(page);
  const s = page.getByRole("slider");
  await s.evaluate((e) => e.closest("div")!.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(3_200);
  const oran = await yer(page), y0 = await page.evaluate(() => scrollY);
  await p.send("Input.synthesizeScrollGesture", { x: 195, y: 500, xDistance: 0, yDistance: 160, speed: 900 });
  expect(Math.abs((await page.evaluate(() => scrollY)) - y0)).toBeGreaterThan(80);
  await expect.poll(async () => Math.abs((await yer(page)) - oran)).toBeLessThan(2);
  await s.evaluate((e) => e.closest("div")!.scrollIntoView({ block: "center" }));
  const dokun = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) => p.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 430 }] });
  await dokun("touchStart", 180);
  for (let x = 180; x >= 60; x -= 10) {
    await dokun("touchMove", x);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(200);
  await dokun("touchEnd");
  await expect.poll(() => yer(page)).toBeLessThan(25);
  await c.close();
});

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`görüşme penceresi: açılır, odak içeride, Esc, geri tuşu ve boşluk kapatır ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await acilisBitsin(page);
    const ac = page.locator("main > section").first().getByRole("link", { name: "Görüşme iste" }), pencere = page.getByRole("dialog", { name: "Görüşme iste" });
    await ac.click();
    await expect(pencere).toBeVisible();
    await expect(pencere.getByRole("heading", { name: "Görüşme iste" })).toBeFocused();
    await expect(page).toHaveURL(/#gorusme$/);
    await expect(pencere.getByRole("radio", { name: "Bütün daire" })).toBeChecked();
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest("dialog"))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(pencere).toBeHidden();
    await expect(ac).toBeFocused();
    await expect(page).not.toHaveURL(/#gorusme/);
    await ac.click();
    await expect(pencere).toBeVisible();
    await page.goBack();
    await expect(pencere).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goForward();
    await expect(pencere, "ileri tuşu pencereyi geri getirir").toBeVisible();
    await page.keyboard.press("Escape");
    await expect(pencere).toBeHidden();
    await expect(page).not.toHaveURL(/#gorusme/);
    await ac.click();
    await expect(pencere).toBeVisible();
    await page.waitForTimeout(600);
    await page.mouse.click(20, 20);
    await expect(pencere).toBeHidden();
    await ac.click();
    await pencere.getByRole("button", { name: "Kapat" }).click();
    await expect(pencere).toBeHidden();
    const axePencere = async () => {
      await ac.click();
      await page.waitForTimeout(700);
      return (await new AxeBuilder({ page }).include("dialog").analyze()).violations.map((v) => v.id);
    };
    expect(await axePencere()).toEqual([]);
    konsolTemiz(page);
  });

test("görüşme penceresi parmakla aşağı itilince kapanır, az itilince geri döner", async ({ browser }) => {
  const c = await browser.newContext({ ...telefon, baseURL: adres.onizleme }), page = await c.newPage(), p = await c.newCDPSession(page);
  await page.goto("/");
  await acilisBitsin(page);
  await page.locator("main > section").first().getByRole("link", { name: "Görüşme iste" }).tap();
  const pencere = page.getByRole("dialog", { name: "Görüşme iste" }), levha = pencere.locator("> div").nth(1);
  await page.waitForTimeout(900);
  const ust = (await levha.boundingBox())!.y;
  const it = async (yol: number, adim: number, bekle: number) => {
    const n = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) => p.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 120, y }] });
    await n("touchStart", ust + 40);
    for (let y = 0; y <= yol; y += adim) {
      await n("touchMove", ust + 40 + y);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(bekle);
    await n("touchEnd");
  };
  await it(40, 4, 250);
  await page.waitForTimeout(700);
  await expect(pencere).toBeVisible();
  expect(Math.abs((await levha.boundingBox())!.y - ust)).toBeLessThan(2);
  // Acele etmeden çekilen de kapanır: parmak aşağı giderken bırakıldı
  await it(190, 8, 0);
  await expect(pencere).toBeHidden();
  await page.locator("main > section").first().getByRole("link", { name: "Görüşme iste" }).tap();
  await page.waitForTimeout(900);
  await it(280, 28, 0);
  await expect(pencere).toBeHidden();
  await c.close();
});

test("form bilgisi alınamazsa söyler, tekrar denenince açılır", async ({ page }) => {
  await page.route("**/api/gorusme", (r) => r.abort());
  await page.goto("/");
  await acilisBitsin(page);
  await page.waitForTimeout(900); // sayfanın kendi sorusu geçsin
  await page.locator("main > section").first().getByRole("link", { name: "Görüşme iste" }).click();
  const pencere = page.getByRole("dialog");
  await expect(pencere.getByText("Form açılamadı. Bağlantınızı kontrol edip tekrar deneyin.")).toBeVisible();
  await page.unroute("**/api/gorusme");
  await pencere.getByRole("button", { name: "Tekrar dene" }).click();
  await expect(pencere.getByText("Önizleme · Bu form veri göndermiyor.")).toBeVisible();
});

for (const [w, h] of [[390, 844], [844, 390], [1440, 900]] as const)
  test(`üst çubuk: başlık logonun üstüne binmez, ekranda düğme varken çubuktaki söner ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await acilisBitsin(page);
    const cubuk = page.locator("header"), dugme = cubuk.getByRole("link", { name: "Görüşme iste" });
    await expect(dugme).toBeHidden();
    const son = await page.locator("h1").evaluate((e) => e.getBoundingClientRect().bottom);
    for (let y = 0; y < son; y += 40) {
      await page.evaluate((v) => scrollTo(0, v), y);
      await page.waitForTimeout(60);
      const d = await page.evaluate(() => {
        const c = document.querySelector("header")!, a = document.querySelector("main a.dugme")!.getBoundingClientRect();
        const pay = document.querySelector("[data-lamba-payi]")!.getBoundingClientRect();
        return { acik: c.hasAttribute("data-tepede"), lamba: c.hasAttribute("data-lamba"), lambaAltta: pay.bottom > c.getBoundingClientRect().bottom, dugmesiz: c.hasAttribute("data-dugmede"), kendi: a.top > c.getBoundingClientRect().bottom };
      });
      expect(d.acik, `${y}: sayfa kayınca çubuğun zemini gelir`).toBe(y === 0);
      expect(d.lamba, `${y}: işaret ya tavandaki lambadır ya çubuktadır`).toBe(d.lambaAltta);
      if (d.kendi) expect(d.dugmesiz, `${y}: iki düğme yan yana olmamalı`).toBe(true);
    }
    await page.evaluate((v) => scrollTo(0, v), h);
    await expect(dugme).toBeVisible();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator("main > section").last().getByRole("link", { name: "Görüşme iste" })).toBeInViewport({ ratio: 1 });
    await expect(dugme).toBeHidden();
    await page.evaluate(() => scrollTo(0, 0));
    await expect(dugme).toBeHidden();
    await expect(cubuk).toHaveAttribute("data-tepede");
    await expect(cubuk).toHaveAttribute("data-lamba", "");
  });

test("dört söz satırı baştan sona doldurur, hiçbir ekranda taşmaz", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const w of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 900 });
    const sozler = await page.locator("ol .buyuk").evaluateAll((l) =>
      l.map((e) => {
        // Harflerin gerçek mürekkebi: kutunun içindeki yan boşluk sayılmaz
        const c = document.createElement("canvas").getContext("2d")!, k = getComputedStyle(e);
        c.font = `${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;
        c.letterSpacing = k.letterSpacing;
        const m = c.measureText(e.textContent!.toLocaleUpperCase("tr")), sol = e.getBoundingClientRect().left, kenar = parseFloat(getComputedStyle(e.closest("section")!).paddingLeft);
        const en = innerWidth >= 800 ? Math.min(((innerWidth - 2 * kenar - 32) * 7) / 12, 700) : innerWidth - 2 * kenar;
        return { soz: e.textContent, sol: sol - m.actualBoundingBoxLeft - kenar, sag: sol + m.actualBoundingBoxRight - kenar - en };
      }),
    );
    for (const o of sozler) {
      expect(Math.abs(o.sol), `${o.soz} ${w} sol`).toBeLessThan(1.6);
      expect(Math.abs(o.sag), `${o.soz} ${w} sağ`).toBeLessThan(1.6);
    }
    expect(await tasma(page)).toBeLessThanOrEqual(0);
  }
});

test("sayfanın sonu tek ekrandır: lamba bütün, ışığı çubukta kesilmez, üstteki bölüm görünmez", async ({ page }) => {
  await page.goto("/");
  await acilisBitsin(page);
  for (const [w, h] of [[360, 800], [375, 667], [390, 844], [768, 1024], [1280, 720], [1366, 650], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const cubuk = page.locator("header");
    for (const ad of ["data-dipte", "data-butun", "data-lamba"]) await expect(cubuk, `${w}x${h}`).toHaveAttribute(ad, /.*/);
    await expect.poll(() => cubuk.evaluate((e) => getComputedStyle(e, "::before").opacity), `${w}x${h}: çubuğun zemini kalkar`).toBe("0");
    const d = await page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      return { cubuk: r("header").bottom, lamba: r("[data-dip] [data-yanar]").top, adimlar: r("main ol").bottom, bag: r("[data-dip] a.baglanti").bottom, alt: r("footer").top };
    });
    expect(d.lamba, `${w}x${h}: lamba çubuğun altında`).toBeGreaterThanOrEqual(d.cubuk);
    expect(d.adimlar, `${w}x${h}: adımlar ekrandan çıkmış`).toBeLessThanOrEqual(0);
    expect(d.bag, `${w}x${h}: bağlantı altbilgiye binmez`).toBeLessThanOrEqual(d.alt);
  }
  // Basık ekranda (telefon yan dönünce) içerik çubuğun altından geçer: zemin kalkmaz.
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator("header")).not.toHaveAttribute("data-butun");
  konsolTemiz(page);
});

test("telefonda tarayıcının çubukları açıkken de: odalar ile önce ve sonra birer ekrana sığar", async ({ page }) => {
  await page.goto("/");
  for (const [w, h] of [[360, 640], [375, 667], [390, 664], [390, 745], [430, 752], [768, 954]] as const) {
    await page.setViewportSize({ width: w, height: h });
    const d = await page.evaluate(() => {
      const r = (e: Element) => e.getBoundingClientRect(), oda = document.querySelector("#odalar li")!;
      return {
        yer: innerHeight - document.querySelector("header")!.clientHeight,
        odalar: r(oda.querySelector("fieldset")!).bottom - r(document.querySelector("#odalar button")!).top,
        perde: r(document.querySelector("main [type=range]")!.closest("div")!).bottom - r(document.querySelector("#once-sonra")!).top,
        oran: r(oda.firstElementChild!).height / innerWidth,
      };
    });
    expect(d.odalar, `${w}x${h}: adlar, oda ve malzemeler`).toBeLessThanOrEqual(d.yer + 1);
    expect(d.perde, `${w}x${h}: başlık ve resim`).toBeLessThanOrEqual(d.yer + 1);
    expect(d.oran, `${w}x${h}: oda kareden kısa değil`).toBeGreaterThan(0.87);
  }
  // Telefon yan dönünce başlıklar yukarıda kalır, resimler ekrandan uzun olmaz.
  for (const [w, h] of [[640, 360], [667, 375], [844, 390]] as const) {
    await page.setViewportSize({ width: w, height: h });
    const boylar = await page.evaluate(() => ["#odalar li > div", "main div:has(> label > [type=range])"].map((s) => document.querySelector(s)!.getBoundingClientRect().height));
    for (const b of boylar) expect(b, `${w}x${h}`).toBeLessThanOrEqual(h - 64);
  }
});

test("önce ve sonra: geniş ekranda başlık ve resim birlikte ekrana sığar", async ({ page }) => {
  await page.goto("/");
  for (const [w, h] of [[1280, 720], [1366, 650], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width: w, height: h });
    const d = await page.evaluate(() => {
      const kutu = document.querySelector("main [type=range]")!.closest("div")!.getBoundingClientRect();
      return { boy: kutu.bottom - document.querySelector("#once-sonra")!.getBoundingClientRect().top, resim: kutu.height, cubuk: document.querySelector("header")!.clientHeight };
    });
    expect(d.boy, `${w}x${h}`).toBeLessThanOrEqual(h - d.cubuk);
    expect(d.resim, `${w}x${h}`).toBeGreaterThan(h * 0.6);
  }
});

test("içeriğe geç bağlantısı ilk sırada ve görünür", async ({ page }) => {
  await page.goto("/iletisim");
  await page.keyboard.press("Tab");
  const b = page.getByRole("link", { name: "Ana içeriğe geç" });
  await expect(b).toBeFocused();
  await expect(b).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#icerik$/);
});

/** Odaktaki öğe ekranda mı, çubuğun altında mı kalıyor, çerçevesi bütün görünüyor mu? */
const durak = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e || e === document.body) return null;
    // Seçim düğmesinin kendisi saydamdır; çerçeve yanındaki örnekte, perdenin kolunda kutudadır.
    const g = e.matches("input[type=radio]") ? (e.nextElementSibling as HTMLElement) : e.matches("input[type=range]") ? e.closest("div")! : e;
    const r = g.getBoundingClientRect(), k = getComputedStyle(g), cubuk = document.querySelector("header")!;
    const ekranda = r.right > 1 && r.left < innerWidth - 1 && r.bottom > 1 && r.top < innerHeight - 1;
    const altta = !cubuk.contains(e) && !e.closest("dialog") && !e.matches("a[href^='#icerik']") && r.bottom <= cubuk.getBoundingClientRect().bottom;
    // Çerçeve ekranda da görünmeli: ne bir ışık maskesi silsin ne de kesen bir kutu yarısını alsın.
    const pay = parseFloat(k.outlineOffset) + parseFloat(k.outlineWidth), silen: string[] = [];
    for (let p: Element | null = g; p && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p), q = p.getBoundingClientRect();
      if (c.maskImage !== "none") silen.push(`maske ${p.tagName}.${p.className}`);
      if (p === g || pay <= 0) continue;
      if (c.overflowY !== "visible" && (r.top - pay < q.top - 0.5 || r.bottom + pay > q.bottom + 0.5)) silen.push(`dikey ${p.tagName}.${p.className}`);
      if (c.overflowX !== "visible" && (r.left - pay < q.left - 0.5 || r.right + pay > q.right + 0.5)) silen.push(`yatay ${p.tagName}.${p.className}`);
    }
    const cerceve = k.outlineStyle !== "none" && parseFloat(k.outlineWidth) >= 2;
    return { ad: (e.getAttribute("aria-label") || (e as HTMLInputElement).value || e.textContent || "").trim(), silen: silen.join(", "), iyi: ekranda && !altta && !silen.length && cerceve };
  });
/** Tab ile sona kadar gezer, durakların adını döndürür. */
const duraklariGez = async (page: Page, enCok = 60) => {
  const gezilen: string[] = [];
  for (let i = 0; i < enCok; i++) {
    await page.keyboard.press("Tab");
    const ilk = await durak(page);
    if (!ilk) break;
    if (!ilk.iyi) await expect.poll(async () => (await durak(page))?.iyi, { message: `${ilk.ad} ${ilk.silen}`, timeout: 2_500 }).toBe(true);
    gezilen.push(ilk.ad);
  }
  return gezilen;
};

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`klavye: her durak ekranda, çubuğun altında kalmaz, çerçevesi bütün görünür ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await acilisBitsin(page);
    const gezilen = await duraklariGez(page);
    for (const ad of ["Salon", "Mutfak", "Banyo", "Yatak odası"]) expect(gezilen).toContain(ad);
    expect(gezilen.length).toBeGreaterThan(20);
    // Görüşme penceresinin içi de aynı ölçüde
    await page.goto("/#gorusme");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(700);
    expect((await duraklariGez(page, 4)).join(" | ")).toMatch(/Kapat \| Örnek akışı gör \| .+ \| Görüşme iste/);
    await page.goto("/iletisim");
    expect((await duraklariGez(page)).length).toBeGreaterThan(5);
    konsolTemiz(page);
  });

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`iletişim: seçilen odanın ışığı yanar ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/iletisim?konu=banyo");
    const oda = page.locator("main [data-tepe]"), resim = oda.locator("img:not([alt=''])");
    await expect(resim).toHaveAttribute("alt", /yuvarlak ayna/);
    for (const [konu, alt] of [["Mutfak", /mutfak adası/], ["Yatak odası", /yatak/], ["Bütün daire", /krem kanepe/]] as const) {
      const once = await oda.screenshot({ animations: "allow" });
      await page.getByRole("radio", { name: konu, exact: true }).check();
      await expect(resim).toHaveAttribute("alt", alt);
      // Önceki oda loş hâlde altta kalır: arada kara ekran görünmez.
      const onceki = oda.locator("[data-sonen]");
      await expect(onceki).toHaveCSS("opacity", "1");
      await expect(onceki).toHaveCSS("filter", /brightness\(0\.[3-9]/);
      await page.waitForTimeout(1_100);
      expect(await parlaklik(page, oda), `${konu} yandı`).toBeGreaterThan(14);
      expect(await fark(once, await oda.screenshot({ animations: "allow" })), konu).toBeGreaterThan(4);
    }
    const yanik = await parlaklik(page, oda);
    await page.getByRole("radio", { name: "Arsa, bina" }).check();
    await expect(resim).toHaveAttribute("alt", /akşam şehri/);
    await page.waitForTimeout(1_100);
    expect(await parlaklik(page, oda)).toBeLessThan(yanik);
    konsolTemiz(page);
  });

test("iletişim: geniş ekranda oda solda, form sağda; tek ekrana sığar", async ({ page }) => {
  for (const [w, h] of [[1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/iletisim");
    const d = await page.evaluate(() => ({
      boy: document.documentElement.scrollHeight - innerHeight,
      oda: document.querySelector("[data-kalan-oda]")!.parentElement!.getBoundingClientRect().right,
      form: document.querySelector("main fieldset")!.getBoundingClientRect().left,
    }));
    expect(d.boy, `${w}: kaydırma gerekmez`).toBeLessThanOrEqual(0);
    expect(d.form).toBeGreaterThan(d.oda);
  }
});

for (const [w, h] of [[390, 844], [1440, 900]] as const)
  test(`görüşme sayfasından ana sayfaya: oda ekranda kalır, büyür ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/iletisim");
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const kayit: string[] = [];
      Object.assign(window, { gecis: kayit });
      const bak = () => {
        for (const a of document.getAnimations()) {
          const e = a.effect as KeyframeEffect;
          if (e.pseudoElement?.startsWith("::view-transition")) kayit.push(e.pseudoElement, ...(e.getKeyframes()[0]?.maskSize && e.pseudoElement.includes("salon") ? ["yumuşak kenar"] : []));
        }
        requestAnimationFrame(bak);
      };
      bak();
    });
    await page.getByRole("link", { name: "PeraVista Yapı, ana sayfa" }).click();
    await expect(page).toHaveURL(adres.onizleme + "/");
    await expect(page.locator("main > section").first()).toHaveAttribute("data-sahne", "canli");
    const gecen = await page.evaluate(() => [...new Set((window as unknown as { gecis: string[] }).gecis)]);
    expect(gecen, "oda aynı odadır").toContain("::view-transition-new(salon)");
    expect(gecen, "form kararır").toContain("::view-transition-old(form)");
    expect(gecen.includes("yumuşak kenar"), "telefonda oda aşağı büyürken kenarı sert görünmez").toBe(w === 390);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    konsolTemiz(page);
  });

test("bulunamayan sayfa: karanlık oda, anahtar ışığı açar", async ({ page }) => {
  await page.goto("/olmayan");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bu odanın ışığı kapalı.");
  const oda = page.locator("main > div").first();
  await page.waitForTimeout(500);
  const once = await parlaklik(page, oda);
  await page.getByRole("button", { name: "Işığı yak" }).click();
  await page.waitForTimeout(900);
  expect(await parlaklik(page, oda)).toBeGreaterThan(once * 2);
  await expect(page.locator("header"), "ışık yanınca çubuk konsept notunu örtmez").toHaveAttribute("data-tepede");
  await page.getByRole("button", { name: "Işığı kapat" }).click();
  await page.waitForTimeout(400);
  expect(await parlaklik(page, oda)).toBeLessThan(once * 1.2);
  await expect(page.locator("header")).toHaveAttribute("data-tepede");
  await page.getByRole("link", { name: "Ana sayfaya dön" }).click();
  await expect(page).toHaveURL(adres.onizleme + "/");
});

test("bulunamayan sayfadan dönerken önce ışık yanar, ana sayfa aynı aydınlık odayla açılır", async ({ page }) => {
  const olan: string[] = [];
  await page.exposeFunction("kayit", (n: string) => olan.push(n));
  await page.addInitScript(() => {
    const yaz = (window as unknown as { kayit: (n: string) => void }).kayit;
    new MutationObserver((k) => {
      for (const d of k) yaz(`${location.pathname} ${d.attributeName} ${(d.target as HTMLElement).getAttribute(d.attributeName!) ?? "yok"}`);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-cikis", "data-giris"] });
  });
  await page.goto("/olmayan");
  await page.getByRole("link", { name: "PeraVista Yapı, ana sayfa" }).click();
  await expect(page).toHaveURL(adres.onizleme + "/");
  await expect(page.locator("main > section").first()).toHaveAttribute("data-sahne", "canli");
  await expect(isik(page.locator("main > section").first())).toHaveAccessibleName("Işığı kapat");
  await expect.poll(() => olan).toEqual(["/olmayan data-cikis true", "/ data-giris yazi", "/ data-giris yok"]);
});

test("azaltılmış hareket: açılış yok, resimler hazır; ışık, malzeme ve perde çalışır", async ({ browser }) => {
  const c = await browser.newContext({ ...telefon, baseURL: adres.onizleme, reducedMotion: "reduce" }), page = await c.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "az");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 200 });
  const giris = page.locator("main > section").first();
  await expect(giris).not.toHaveAttribute("data-sahne", /.*/);
  await expect(giris.getByRole("img")).toBeVisible();
  const acikken = await parlaklik(page, giris);
  await isik(giris).click();
  await page.waitForTimeout(150);
  expect(await parlaklik(page, giris)).toBeLessThan(acikken * 0.7);
  const oda = page.locator("#odalar li").first();
  await oda.scrollIntoViewIfNeeded();
  await oda.getByRole("radio", { name: "Meşe ve mermer" }).check();
  await expect(oda.getByRole("img")).toHaveAttribute("src", /ocak-2-dik/);
  await expect(oda.getByRole("img")).toHaveAttribute("alt", /Malzeme: meşe ve mermer\.$/);
  expect(await yer(page), "perde ortada durur, iki mutfak da görünür").toBe(50);
  const kutu = page.locator("section[aria-labelledby=once-sonra] div:has(> canvas)");
  for (const n of ["Önce", "Sonra"]) expect(await kutu.getByText(n, { exact: true }).evaluate((e) => parseFloat(getComputedStyle(e).opacity)), n).toBe(1);
  await page.getByRole("slider").focus();
  await page.keyboard.press("Home");
  await expect.poll(() => yer(page)).toBe(0);
  await expect(page.getByRole("button", { name: /Hareketi azalt/ })).toContainText("cihaz ayarınızdan açık");
  await giris.getByRole("link", { name: "Görüşme iste" }).tap();
  await expect(page.getByRole("dialog", { name: "Görüşme iste" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  // Hiçbir yazı gizli kalmaz
  expect(await page.locator(".yanar").evaluateAll((l) => l.filter((e) => getComputedStyle(e).maskImage !== "none").length)).toBe(0);
  await c.close();
});

test("hareketi azalt düğmesi hatırlanır, kapatınca geri gelir", async ({ page }) => {
  await page.goto("/");
  await acilisBitsin(page);
  const d = page.getByRole("button", { name: "Hareketi azalt" });
  await d.click();
  await expect(d).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main > section").first()).not.toHaveAttribute("data-sahne", /.*/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "az");
  await expect(d).toHaveAttribute("aria-pressed", "true");
  await d.click();
  await expect(page.locator("html")).toHaveAttribute("data-hareket", "tam");
  await expect(page.locator("main > section").first()).toHaveAttribute("data-sahne", "canli");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  konsolTemiz(page);
});

test("betik kapalıyken bütün içerik görünür, çalışmayan düğme yoktur", async ({ browser }) => {
  const c = await browser.newContext({ ...telefon, baseURL: adres.onizleme, javaScriptEnabled: false }), page = await c.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const n of ["Konuşuruz.", "Ölçeriz.", "Tasarlarız.", "Uygularız.", "Dairenizi konuşalım."]) await expect(page.getByText(n, { exact: true })).toBeVisible();
  await expect(page.locator("#odalar img")).toHaveCount(4);
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect(isik(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Hareketi azalt/ })).toHaveCount(0);
  await page.locator("main").getByRole("link", { name: "Görüşme iste" }).first().click();
  await expect(page).toHaveURL(adres.onizleme + "/iletisim");
  await expect(page.getByText("Önizleme · Bu form veri göndermiyor.")).toBeVisible();
  await c.close();
});

test("ekran kartı yoksa hazır resimlerle eksiksiz çalışır", async ({ page }) => {
  await page.addInitScript(() => {
    const eski = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
      return a[0] === "webgl2" ? null : eski.apply(this, a);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 5_000 });
  const giris = page.locator("main > section").first();
  await page.waitForTimeout(600);
  const acikken = await parlaklik(page, giris);
  expect(acikken).toBeGreaterThan(20);
  await isik(giris).click();
  await page.waitForTimeout(500);
  expect(await parlaklik(page, giris)).toBeLessThan(acikken * 0.7);
  const oda = page.locator("#odalar li").first();
  await oda.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await oda.getByRole("radio", { name: "Meşe ve mermer" }).check();
  await expect(oda.getByRole("img")).toHaveAttribute("src", /ocak-2-/);
  await page.getByRole("slider").focus();
  await page.keyboard.press("End");
  await expect.poll(() => yer(page)).toBeGreaterThan(97);
  konsolTemiz(page);
});

test("sahne dokuları inmezse oda hazır fotoğrafta yanık kalır", async ({ page }) => {
  await page.route(/\/pv\/.*-(alaca|kapali|derinlik)-/, (r) => r.abort());
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-giris", /.*/, { timeout: 5_000 });
  await page.waitForTimeout(600);
  expect(await parlaklik(page, page.locator("main > section").first())).toBeGreaterThan(20);
  await gez(page);
  await expect(page.locator("#odalar li[data-canli]")).toHaveCount(0);
  await expect(page.locator("#odalar img").first()).toBeVisible();
});

test("tarayıcı AVIF açamazsa bütün resimler WebP ile gelir, odalar yine canlanır", async ({ page }) => {
  await page.route("**/*.avif", (r) => r.fulfill({ status: 200, contentType: "image/avif", body: "bozuk" }));
  await page.goto("/");
  await acilisBitsin(page);
  await gez(page);
  const resimler = await page.evaluate(() => [...document.images].filter((i) => i.currentSrc).map((i) => ({ adres: i.currentSrc, en: i.naturalWidth })));
  expect(resimler.length).toBeGreaterThan(4);
  for (const r of resimler) {
    expect(r.adres).toMatch(/\.webp$/);
    expect(r.en, r.adres).toBeGreaterThan(0);
  }
  await expect(page.locator("#odalar li[data-canli]").first()).toBeVisible();
  konsolTemiz(page);
});

test("telefon arka plandan dönünce: sahne düşerse resim görünür, geri gelince seçimle devam eder", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await acilisBitsin(page);
  const giris = page.locator("main > section").first(), oda = page.locator("#odalar li").first();
  await page.locator("#odalar").evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 64));
  await expect(oda).toHaveAttribute("data-canli", "", { timeout: 10_000 });
  await oda.getByRole("radio", { name: "Meşe ve mermer" }).check();
  await page.waitForTimeout(1_600);
  await page.evaluate(() => {
    const k = [...document.querySelectorAll("canvas")].map((c) => c.getContext("webgl2")?.getExtension("WEBGL_lose_context"));
    Object.assign(window, { kartlar: k });
    k.forEach((e) => e?.loseContext());
  });
  await expect(giris).not.toHaveAttribute("data-sahne", /.*/);
  await expect(oda).not.toHaveAttribute("data-canli", /.*/);
  await expect(oda.getByRole("img")).toHaveAttribute("src", /ocak-2-/);
  await page.evaluate(() => (window as unknown as { kartlar: (WEBGL_lose_context | null)[] }).kartlar.forEach((e) => e?.restoreContext()));
  await expect(giris).toHaveAttribute("data-sahne", "canli", { timeout: 8_000 });
  await expect(oda).toHaveAttribute("data-canli", "", { timeout: 10_000 });
  await expect(oda.getByRole("radio", { name: "Meşe ve mermer" })).toBeChecked();
});

test("küçük ekran ve iki kat büyük yazı: taşma yok, düğme yerinde", async ({ page }) => {
  for (const [w, h, yazi] of [[320, 640, 100], [320, 640, 200], [340, 700, 100], [390, 844, 200], [640, 450, 200]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const yol of [...rotalar, "/olmayan-sayfa"]) {
      await page.goto(yol);
      await page.addStyleTag({ content: `html{font-size:${yazi}%}` });
      expect(await tasma(page), `${yol} ${w} ${yazi}`).toBeLessThanOrEqual(0);
      const disarida = await page.locator("main h1, main h2, main p, main a, main button, main label").evaluateAll((l) => {
        const tasan = (r: DOMRect) => r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
        const yaziTasan = (e: Element) => {
          // Kutu sığsa da içindeki kelime taşabilir: her yazı parçası ayrı ölçülür.
          for (const g = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); g.nextNode(); ) {
            if (g.currentNode.parentElement!.closest(".yalniz-okuyucu")) continue;
            const r = document.createRange();
            r.selectNodeContents(g.currentNode);
            if (tasan(r.getBoundingClientRect())) return true;
          }
          return false;
        };
        return l
          .filter((e) => !e.closest("ul, #odalar") && getComputedStyle(e).clipPath === "none" && (tasan(e.getBoundingClientRect()) || yaziTasan(e)))
          .map((e) => `${e.tagName} ${e.textContent?.trim().slice(0, 30)}`);
      });
      expect(disarida, `${yol} ${w} ${yazi}`).toEqual([]);
      const ara = await page.evaluate(() => {
        const not = document.createRange(), ad = document.querySelector("header a svg:last-of-type")!.getBoundingClientRect();
        not.selectNodeContents(document.querySelector("main .konsept")!);
        return not.getBoundingClientRect().left - ad.right;
      });
      expect(ara, `konsept notu logoya binmez ${yol} ${w} ${yazi}`).toBeGreaterThanOrEqual(8);
    }
  }
  await page.goto("/");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(h1!.y).toBeGreaterThan(0);
});

test("yazılar: tire yok, tutulamayacak söz yok, her görüntüde konsept notu var", async ({ page }) => {
  for (const yol of rotalar) {
    await page.goto(yol);
    const yazi = await page.evaluate(() => {
      const ek = [...document.querySelectorAll("[alt],[aria-label],[placeholder]")].flatMap((e) => [e.getAttribute("alt"), e.getAttribute("aria-label"), e.getAttribute("placeholder")]);
      return [document.title, document.body.innerText, ...ek, ...[...document.querySelectorAll("meta[content]")].map((m) => m.getAttribute("content"))].join("\n");
    });
    expect(yazi).not.toMatch(/[—–]/);
    expect(tr(yazi)).not.toMatch(/ücretsiz|24 saat|kesin teslim|garanti|devlet desteği|en iyi|referans|yıllık deneyim|%\s?\d/);
  }
  for (const yol of [...rotalar, "/olmayan"]) {
    await page.goto(yol);
    const eksik = await page.locator("main img").evaluateAll((l) => l.filter((i) => !i.closest("li, section, [data-tepe]")!.textContent!.includes("Konsept görselleştirme")).map((i) => i.getAttribute("alt")));
    expect(eksik, yol).toEqual([]);
    // 404 sayfasındaki ikinci resim aynı odanın yanık hâlidir: süs sayılır, boş metinlidir
    expect(await page.locator("main img").evaluateAll((l) => l.filter((i) => i.getAttribute("alt") !== "" && (i.getAttribute("alt") ?? "").length < 25).length), yol).toBe(0);
    expect(await page.locator("main img[alt='']").count(), yol).toBe(yol === "/olmayan" ? 1 : 0);
  }
  await page.goto("/");
  await expect(page.getByText("Görseller konsept çalışmasıdır, tamamlanmış proje değildir.")).toBeVisible();
});

test("üçüncü taraf istek, çerez ve depolama yok", async ({ page, context }) => {
  const dis: string[] = [];
  page.on("request", (r) => !r.url().startsWith(adres.onizleme) && !/^(data|blob):/.test(r.url()) && dis.push(r.url()));
  await page.goto("/");
  await acilisBitsin(page);
  await gez(page);
  expect(dis).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("önizleme dizine kapalı, güvenlik başlıkları var", async ({ page, request }) => {
  const y = await request.get("/"), b = y.headers();
  expect(b["x-robots-tag"]).toBe("noindex, nofollow");
  expect(b["content-security-policy"]).toContain("default-src 'self'");
  expect(b["content-security-policy"]).not.toContain("unsafe-eval");
  expect([b["x-content-type-options"], b["referrer-policy"], b["x-powered-by"]]).toEqual(["nosniff", "strict-origin-when-cross-origin", undefined]);
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  expect(await (await request.get("/robots.txt")).text()).not.toContain("Sitemap");
});

test("yayında dizine açılır, site haritası iki sayfa bildirir", async ({ page, request }) => {
  expect((await request.get(adres.yayin)).headers()["x-robots-tag"]).toBeUndefined();
  await page.goto(adres.yayin);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  expect(await (await request.get(`${adres.yayin}/robots.txt`)).text()).toContain("Sitemap: https://peravistayapi.com/sitemap.xml");
  const harita = await (await request.get(`${adres.yayin}/sitemap.xml`)).text();
  expect([...harita.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual(["https://peravistayapi.com", "https://peravistayapi.com/iletisim"]);
});
