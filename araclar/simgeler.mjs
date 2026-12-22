// Sekme simgesi, telefon simgesi ve paylaşım görseli. Logo lib/logo.ts'ten, oda sitenin kendisinden gelir.
//   node araclar/simgeler.mjs                          yalnız simgeler
//   node araclar/simgeler.mjs http://localhost:3060/   simgeler + app/opengraph-image.jpg (site açıkken)
import { writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ISARET_KUTU, KAT, SERIT_P, SERIT_V } from "../lib/logo.ts";

const app = path.resolve(import.meta.dirname, "../app"), adres = process.argv[2];
const [x, y, en, boy] = ISARET_KUTU.split(" ").map(Number);

/** Siyah kare içinde işaret; `pay` işaretin kareye oranı */
function simge(pay) {
  const o = (64 * pay) / boy, sag = (64 - en * o) / 2 - x * o, asagi = (64 - boy * o) / 2 - y * o;
  const tonlar = KAT.tonlar.map(([k, t]) => `<stop offset="${k}" stop-color="rgb(${t} ${t} ${t})"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><linearGradient id="k" gradientUnits="userSpaceOnUse" x1="${KAT.x1}" y1="${KAT.y1}" x2="${KAT.x2}" y2="${KAT.y2}">${tonlar}</linearGradient><path d="M0 0h64v64H0z"/><g transform="translate(${sag.toFixed(3)} ${asagi.toFixed(3)}) scale(${o.toFixed(5)})"><path fill="url(#k)" d="${SERIT_V}"/><path fill="#fff" d="${SERIT_P}"/></g></svg>`;
}
const png = (pay, b) => sharp(Buffer.from(simge(pay)), { density: (72 * b * 4) / 64 }).resize(b).png({ compressionLevel: 9 }).toBuffer();

writeFileSync(path.join(app, "icon.svg"), simge(0.74) + "\n");
writeFileSync(path.join(app, "apple-icon.png"), await png(0.6, 180));
const kucuk = await png(0.8, 32), bas = Buffer.alloc(22);
bas.writeUInt16LE(1, 2);
bas.writeUInt16LE(1, 4);
bas.writeUInt8(32, 6);
bas.writeUInt8(32, 7);
bas.writeUInt16LE(1, 10);
bas.writeUInt16LE(32, 12);
bas.writeUInt32LE(kucuk.length, 14);
bas.writeUInt32LE(22, 18);
writeFileSync(path.join(app, "favicon.ico"), Buffer.concat([bas, kucuk]));

if (adres) {
  const { chromium } = await import("playwright");
  const t = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
  const s = await t.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await s.goto(adres, { waitUntil: "networkidle" });
  await s.addStyleTag({ content: `header .dugme{display:none!important}h1{font-size:112px!important}h1+p,main section:first-of-type a,main section:first-of-type button{display:none!important}main section:first-of-type{height:630px!important}nextjs-portal{display:none!important}` });
  await s.evaluate(() => document.fonts.ready);
  const kare = await s.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await sharp(kare).resize(1200).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(app, "opengraph-image.jpg"));
  await t.close();
}
console.log("tamam");
