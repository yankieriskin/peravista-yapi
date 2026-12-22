// Açılış filminin kare sayfası. Site açıkken: node gorsel-atolyesi/film-kareleri.mjs <adres> <çıktı.jpg> [saniyeler]  (Chrome yolu: CHROME_YOLU)
// Tarayıcının saati elle yürütülür; her kare tam istenen saniyeyi gösterir.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const [, , adres = "http://localhost:3000", cikti = "film-kareleri.jpg", liste = "0,1.1,1.9,2.8,3.1,3.7,4.0,5.3,6.0,6.5,6.9,9"] = process.argv;
const anlar = liste.split(",").map(Number);
const t = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
const p = await t.newPage({ viewport: { width: 1440, height: 900 } });
await p.clock.install({ time: 0 });
await p.clock.pauseAt(1000); // saat yalnız runFor ile ilerler
await p.goto(adres, { waitUntil: "load" });
const tuval = p.locator("[data-bina] canvas").first();
for (let i = 0; i < 400 && (await tuval.getAttribute("data-hazir")) === null; i++) {
  await p.clock.runFor(20);
  await new Promise((r) => setTimeout(r, 15)); // indirme gerçek zamanda sürer
}
let simdi = 0;
const kareler = [];
for (const an of anlar) {
  await p.clock.runFor(Math.round((an - simdi) * 1000));
  simdi = an;
  const k = await sharp(await p.screenshot()).resize(640, 400).toBuffer();
  kareler.push(await sharp(k).composite([{ input: Buffer.from(`<svg width="640" height="400"><rect x="0" y="372" width="74" height="28" fill="#000"/><text x="10" y="392" font-family="Arial" font-size="17" fill="#fff">${an.toFixed(1)} sn</text></svg>`) }]).toBuffer());
}
await t.close();
const S = 4;
await sharp({ create: { width: S * 646, height: Math.ceil(kareler.length / S) * 406, channels: 3, background: "#777" } })
  .composite(kareler.map((input, i) => ({ input, left: (i % S) * 646, top: Math.floor(i / S) * 406 })))
  .jpeg({ quality: 84 })
  .toFile(cikti);
console.log(cikti);
