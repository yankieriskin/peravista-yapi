// Sosyal paylaşım görselleri, apple-icon ve favicon. Kullanım: node gorsel-atolyesi/paylasim.mjs  (Chrome yolu: CHROME_YOLU)
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const b64 = (p) => readFileSync(path.join(kok, p)).toString("base64");
const yazi = (ad, w, dosyalar) => dosyalar.map((d, i) => `@font-face{font-family:${ad};font-weight:${w};src:url(data:font/woff2;base64,${b64(`app/fonts/${d}.woff2`)});unicode-range:${i ? "U+100-130,U+132-24F" : "U+0-FF,U+131,U+2000-206F"}}`).join("");
const css = yazi("B", "300 800", ["funnel-display-latin", "funnel-display-latin-ext"]) + yazi("G", 500, ["dm-sans-latin-500-normal", "dm-sans-latin-ext-500-normal"]);
const isaret = b64("public/peravista/pv.svg");
const kare = (ad) => `data:image/webp;base64,${b64(`public/peravista/aksam/${ad}.webp`)}`;
const cizim = `data:image/svg+xml;base64,${b64("public/peravista/aksam/cizim-genis.svg")}`;
const GENIS = "position:absolute;width:1420px;height:783px;left:-190px;top:-78px", TAM = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover";
const SINIR = 806; // çizim ile cephenin buluştuğu yer
const sayfalar = [
  ["app", "Arsadan<br><i>daireye.</i>", 96,
    `<img style="${GENIS}" src="${kare("genis-yanik-1800")}"><div style="position:absolute;inset:0 auto 0 0;width:${SINIR}px;overflow:hidden"><img style="${GENIS}" src="${kare("genis-arsa-1800")}"><img style="${GENIS}" src="${cizim}"></div><u style="left:${SINIR}px"></u>`,
    "PeraVista Yapı. Arsadan daireye. Akşam ışığında yarısı çizim, yarısı cephe olan konsept apartman"],
  ["app/kat-karsiligi", "Arsama kaç<br><i>daire</i> yapılabilir?", 74, `<img style="${GENIS}" src="${kare("genis-arsa-1800")}"><img style="${GENIS}" src="${cizim}">`,
    "PeraVista Yapı. Arsama kaç daire yapılabilir? Boş arsanın üstünde konsept apartmanın ışıklı çizimi"],
  ["app/kentsel-donusum", "Binamızı <i>yenilemek</i><br>istiyoruz. Nereden<br>başlayalım?", 64, `<img style="${GENIS}" src="${kare("genis-yanik-1800")}">`,
    "PeraVista Yapı. Binamızı yenilemek istiyoruz, nereden başlayalım? Akşam ışıkları yanan konsept apartman"],
  ["app/daire-ici-tadilat", "Eski daire<br>hangi sırayla<br><i>yenilenir?</i>", 72, `<img style="${TAM};left:200px;width:1000px;mask-image:linear-gradient(90deg,transparent,#000 36%)" src="data:image/webp;base64,${b64("public/peravista/daire/oda6-genis-2160.webp")}">`,
    "PeraVista Yapı. Eski daire hangi sırayla yenilenir? Akşam lambaları yanan konsept mutfak"],
  ["app/iletisim", "Ön <i>görüşme</i><br>isteyin", 92, `<img style="${TAM};object-position:50% 80%;left:240px" src="${kare("kapi-1280")}">`,
    "PeraVista Yapı. Ön görüşme isteyin. Konsept apartmanın akşam ışığı yanan girişi"],
];
const t = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
await Promise.all(sayfalar.map(async ([dizin, baslik, boy, sahne, alt]) => {
  const p = await t.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<style>${css}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#13211f;color:#ede6d8}h1{margin:0;font:400 ${boy}px/1.05 B;letter-spacing:-.035em}i{color:#f2c98f;font-style:normal}u{position:absolute;top:0;bottom:0;width:2px;background:#f2c98f}
  .p{position:absolute;inset:0;background:linear-gradient(90deg,rgb(14 28 33/.95),rgb(14 28 33/.75) 34%,transparent 62%),linear-gradient(0deg,rgb(19 33 31/.8),transparent 26%)}.m{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:52px 60px}.k{display:flex;align-items:center;gap:14px;font:500 34px/1 B;letter-spacing:-.03em}.k b{font:500 14px/1 G;letter-spacing:.3em}.n{font:500 22px/1.4 G}</style>
  ${sahne}<div class=p></div><div class=m><div class=k><img src="data:image/svg+xml;base64,${isaret}" width=52>PeraVista <b>YAPI</b></div><h1>${baslik}</h1><div class=n>Kat karşılığı inşaat · Daire içi tadilat</div></div>`);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await sharp(await p.screenshot()).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(kok, dizin, "opengraph-image.jpg"));
  writeFileSync(path.join(kok, dizin, "opengraph-image.alt.txt"), alt);
}));
await t.close();
const ikon = readFileSync(path.join(kok, "app/icon.svg"));
await sharp(ikon, { density: 600 }).resize(180).png().toFile(path.join(kok, "app/apple-icon.png"));
const png = await sharp(ikon, { density: 600 }).resize(32).png().toBuffer();
const bas = Buffer.alloc(22); bas.writeUInt16LE(1, 2); bas.writeUInt16LE(1, 4); bas[6] = 32; bas[7] = 32; bas.writeUInt16LE(1, 10); bas.writeUInt16LE(32, 12); bas.writeUInt32LE(png.length, 14); bas.writeUInt32LE(22, 18);
writeFileSync(path.join(kok, "app/favicon.ico"), Buffer.concat([bas, png]));
