// cikti/ klasöründeki ham görüntülerden sitenin dosyalarını ve icerik/olculer.json'u üretir.
//   node gorsel-atolyesi/oda/paketle.mjs            bütün dosyalar; artık üretilmeyen eskileri siler
//   node gorsel-atolyesi/oda/paketle.mjs giris ocak  yalnız adı bunlarla başlayanlar
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ates, KUTU } from "./alev.mjs";

const burasi = import.meta.dirname, kok = path.resolve(burasi, "../..");
const ham = path.join(burasi, "cikti"), hedef = path.join(kok, "public/pv"), olcuYolu = path.join(kok, "icerik/olculer.json");
const secim = process.argv.slice(2);
mkdirSync(hedef, { recursive: true });
const olculer = secim.length && existsSync(olcuYolu) ? JSON.parse(readFileSync(olcuYolu, "utf8")) : {};
const oku = (ad) => path.join(ham, `${ad}.png`), uretilen = new Set(), isler = [];
const sakla = (yap) => { let v; return () => (v ??= yap()); };

/**
 * Aynı kareyi AVIF ve WebP olarak yazar. `kare`: sharp nesnesi döndüren işlev.
 * tur "resim": yalnız <img> olarak görünen kare, 10 bit; koyu tavanda renk lekesi bırakmaz, dosya büyümez.
 * tur "foto": ekran kartına giden kare, 8 bit; tarayıcı 10 bitlik resmi oraya kırparak indirir ve renk kayar.
 */
function yaz(ad, kare, { q = 70, tur = "foto" } = {}) {
  const avif = { quality: q, effort: 6, chromaSubsampling: tur === "veri" ? "4:4:4" : "4:2:0", bitdepth: tur === "resim" ? 10 : 8 };
  const webp = tur === "veri" ? { lossless: true, effort: 6 } : { quality: Math.min(92, q + 16), effort: 5, smartSubsample: true };
  for (const [uz, ayar] of [["avif", avif], ["webp", webp]]) {
    uretilen.add(`${ad}.${uz}`);
    isler.push(async () => (await kare()).clone()[uz](ayar).toFile(path.join(hedef, `${ad}.${uz}`)));
  }
}
const ham3 = async (ad) => { const { data, info } = await sharp(oku(ad)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, W: info.width, H: info.height }; };
const sar = ({ data, W, H }) => sharp(data, { raw: { width: W, height: H, channels: 3 } });

/** Son baskı: siyahlar derinleşir, lambalar beyaza yaklaşır. lib/gl/ortak.ts içindeki baski() ile aynı olmalı. */
async function baski(ad, g) {
  const r = await ham3(ad), { data } = r;
  const p = 0.36, t = Float32Array.from({ length: 256 }, (_, i) => { const x = i / 255; return 255 * (x < p ? p * (x / p) ** g : 1 - (1 - p) * ((1 - x) / (1 - p)) ** g); });
  for (let i = 0; i < data.length; i += 3) {
    const k = t[data[i]], y = t[data[i + 1]], m = t[data[i + 2]], l = 0.2126 * k + 0.7152 * y + 0.0722 * m;
    for (const [j, c] of [k, y, m].entries()) data[i + j] = Math.max(0, Math.min(255, Math.round(l + (c - l) * 1.06)));
  }
  return r;
}
const kucult = (r, en) => sar(r).resize({ width: en, kernel: "lanczos3" });

/**
 * Açılış katmanlarının rengi: yeşil ve mavi, kırmızıya oranının karesiyle saklanır (lib/gl/giris.ts içindeki coz() geri açar).
 * Üç katman üst üste toplandığı için 8 bitlik renk yuvarlaması tavanda leke bırakıyordu; böylece yarıya iner.
 */
async function renkPayi(ad) {
  const { data } = await ham3(ad), oran = [[], []];
  for (let i = 0; i < data.length; i += 3 * 101) if (data[i] > 24) for (const k of [0, 1]) oran[k].push(data[i + 1 + k] / data[i]);
  return oran.map((a) => a.sort((x, y) => x - y)[Math.floor(a.length * 0.998)]);
}
async function renkSakla(kare, pay) {
  const { data, info } = await kare.pipelineColourspace("rgb16").toColourspace("rgb16").raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
  const g = new Uint16Array(data.buffer, data.byteOffset, data.length / 2), c = Buffer.alloc(g.length);
  for (let i = 0; i < g.length; i += 3) {
    const r = Math.max(g[i] / 257, 0.5);
    c[i] = Math.round(g[i] / 257);
    for (const k of [0, 1]) c[i + 1 + k] = Math.min(255, Math.round((g[i + 1 + k] / 257 / pay[k]) ** 2 / r));
  }
  return { data: c, W: info.width, H: info.height };
}

/** Şömine kutusunun resimdeki yeri. Her ende tam piksele denk gelsin diye `kat` katına yuvarlanır. */
function kutuYeri(b, kat) {
  const D = b.konum[2] - KUTU.z;
  const X = (x) => (((x - b.konum[0]) / D / b.tan[0] - b.kayma[0]) * 0.5 + 0.5) * b.en, Y = (y) => (0.5 - ((y - b.konum[1]) / D / b.tan[1] - b.kayma[1]) * 0.5) * b.boy;
  const x0 = Math.floor((X(-KUTU.x) - 4) / kat) * kat, y0 = Math.floor((Y(KUTU.y1) - 4) / kat) * kat;
  return [x0, y0, Math.ceil((X(KUTU.x) + 4 - x0) / kat) * kat, Math.ceil((Y(KUTU.y0) + 4 - y0) / kat) * kat];
}
/** Hazır resimde de ateş yansın: canlı alevin durgun bir anı */
function atesle(r, b, [x0, y0, w, h], an) {
  const data = Buffer.from(r.data);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const j = (y * r.W + x) * 3, ix = (((x + 0.5) / r.W) * 2 - 1 + b.kayma[0]) * b.tan[0], iy = (1 - ((y + 0.5) / r.H) * 2 + b.kayma[1]) * b.tan[1];
    const c = ates([0, 1, 2].map((k) => (data[j + k] / 255) ** 2.2), b.konum, ix, iy, an, 1);
    for (let k = 0; k < 3; k++) data[j + k] = Math.round(255 * Math.min(1, Math.max(0, c[k])) ** (1 / 2.2));
  }
  return { ...r, data };
}

/** Öndeki eşyanın kapladığı yerin birkaç piksel genişletilmiş maskesi (0 ile 255) */
async function maske(ad, en, boy) {
  const { data } = await sharp(oku(`${ad}-kat`)).removeAlpha().resize(en, boy, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const m = Buffer.alloc(en * boy);
  for (let i = 0; i < m.length; i++) m[i] = data[i * 3] > 2 || data[i * 3 + 2] > 2 ? 255 : 0;
  const genis = await sharp(m, { raw: { width: en, height: boy, channels: 1 } }).blur(5).extractChannel(0).raw().toBuffer();
  const sert = Buffer.from(genis.map((x) => Math.min(255, x * 14)));
  return sert;
}
/**
 * Öndeki lambanın çevresine düşen ışık: eşyanın arkası lambanın parıltısıyla ve onsuz çizilmiştir, burada farkı alınır.
 * Sitede arka plana lambanın yerinden eklenir; yoksa göz kayınca lambanın yanında parlak bir hilal kalır.
 * Pay, yüzeyin beyaza kalan yoluna göredir (lib/gl/ortak.ts, katla): ile = 1 - (1 - onsuz) (1 - pay).
 * Zaten bembeyaz bir yüzeyde (raftaki ışık şeridi) pay okunamaz, çevresinden tamamlanır; yoksa şeridin yanında koyu bir çizgi gezer.
 */
async function parilti(ad, g, en) {
  const [ile, onsuz] = await Promise.all([baski(`${ad}-arka-acik`, g), baski(`${ad}-arka-yalin`, g)]), { W, H } = ile, n = W * H * 3;
  const dogru = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), R = 7, k = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / 12.5));
  const pay = new Float32Array(n), guven = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = dogru[ile.data[i]], b = dogru[onsuz.data[i]];
    guven[i] = Math.min(1, Math.max(0, (0.9 - b) / 0.06));
    pay[i] = guven[i] ? Math.min(0.9, Math.max(0, (a - b) / (1 - b))) : 0;
  }
  let x = pay.map((p, i) => p * guven[i]), y = guven;
  for (const [adim, boy] of [[1, W], [W, H]]) {
    const x2 = new Float32Array(n), y2 = new Float32Array(n);
    for (let i = 0; i < W * H; i++) {
      const o = adim === 1 ? i % W : Math.floor(i / W);
      for (let j = -R; j <= R; j++) { const q = i + (Math.min(boy - 1, Math.max(0, o + j)) - o) * adim; for (let c = 0; c < 3; c++) { x2[i * 3 + c] += x[q * 3 + c] * k[j + R]; y2[i * 3 + c] += y[q * 3 + c] * k[j + R]; } }
    }
    [x, y] = [x2, y2];
  }
  const kare = { data: Buffer.from(Uint8Array.from(pay, (p, i) => Math.round(255 * (p * guven[i] + (y[i] > 1e-6 ? x[i] / y[i] : 0) * (1 - guven[i])) ** (1 / 2.2)))), W, H };
  return W === en ? kare : { data: await kucult(kare, en).raw().toBuffer(), W: en, H: Math.round((H * en) / W) };
}
/** Eşyanın arkası yalnız eşyanın durduğu yerde gerekir; kalanı düz bir geçişle doldurulur, dosya küçülür. */
async function arka(resimler, ad, en) {
  const parcalar = [];
  for (const r of resimler) {
    const { data, info } = await kucult(r, en).raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info, m = await maske(ad, W, H);
    const dolgu = await sharp(await sar({ data, W, H }).resize(12, Math.round((12 * H) / W), { kernel: "cubic", fit: "fill" }).png().toBuffer()).removeAlpha().resize(W, H, { kernel: "cubic", fit: "fill" }).raw().toBuffer();
    for (let i = 0; i < W * H; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k; data[j] = Math.round(dolgu[j] + ((data[j] - dolgu[j]) * m[i]) / 255); }
    parcalar.push({ data, W, H });
  }
  return parcalar;
}
async function diz(parcalar, yanYana) {
  const { W, H } = parcalar[0], n = parcalar.length;
  const katman = await Promise.all(parcalar.map(async (p, i) => ({ input: await sar(p).png().toBuffer(), left: yanYana ? i * W : 0, top: yanYana ? 0 : i * H })));
  return sharp(await sharp({ create: { width: yanYana ? n * W : W, height: yanYana ? H : n * H, channels: 3, background: "#000" } }).composite(katman).png().toBuffer()).removeAlpha();
}

const yuvarla = (x) => (Array.isArray(x) ? x.map(yuvarla) : typeof x === "number" ? Number(x.toFixed(5)) : x);

for (const ad of readdirSync(ham).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).filter((a) => !secim.length || secim.some((s) => a.startsWith(s)))) {
  const b = JSON.parse(readFileSync(path.join(ham, `${ad}.json`), "utf8")), dik = ad.endsWith("dik");
  const olcu = { konum: b.konum, tan: b.tan, kayma: b.kayma, yakin: b.yakin, uzak: b.uzak, en: b.en, boy: b.boy, on: !!b.on };
  const derinlik = (en) => yaz(`${ad}-derinlik-${en}`, () => sharp(oku(`${ad}-derinlik`)).removeAlpha().resize({ width: en, kernel: "cubic" }), { q: 92, tur: "veri" });
  const kat = (en) => yaz(`${ad}-kat-${en}`, () => sharp(oku(`${ad}-kat`)).removeAlpha().resize({ width: en, kernel: "linear" }), { q: 86, tur: "veri" });
  if (ad.startsWith("giris")) {
    const acik = sakla(() => baski(`${ad}-acik`, 1.3)), en = dik ? 1080 : 1680, arkaEn = dik ? 540 : 720;
    const katmanlar = ["alaca", "lamba", "diger"], renk = await Promise.all(katmanlar.map((k) => renkPayi(`${ad}-${k}`)));
    for (const e of dik ? [540, 810, 1080] : [1200, 1920]) yaz(`${ad}-${e}`, async () => kucult(await acik(), e), { tur: "resim" });
    for (const e of dik ? [810, 1080] : [1200, 1920]) yaz(`${ad}-kapali-${e}`, async () => kucult(await baski(`${ad}-kapali`, 1.3), e), { tur: "resim" });
    for (const [i, k] of katmanlar.entries()) yaz(`${ad}-${k}-${en}`, sakla(async () => sar(await renkSakla(kucult(await ham3(`${ad}-${k}`), en), renk[i]))), { q: 78 });
    yaz(`${ad}-arka-${arkaEn * 3}`, sakla(async () => {
      const p = await arka(await Promise.all(katmanlar.map((k) => ham3(`${ad}-arka-${k}`))), ad, arkaEn);
      return diz(await Promise.all(p.map((x, i) => renkSakla(sar(x), renk[i]))), true);
    }), { q: 72 });
    yaz(`${ad}-sehir-${dik ? 810 : 1200}`, async () => kucult(await ham3(`${ad}-sehir`), dik ? 810 : 1200), { q: 72 });
    kat(dik ? 1080 : 1920);
    derinlik(dik ? 360 : 640);
    olculer[ad] = yuvarla({ ...olcu, poz: b.poz, tavan: b.tavan, lamba: b.lamba, renk });
    continue;
  }
  const [sahne, no] = ad.split("-"), eski = sahne === "degisim" && no === "0", kapaliVar = existsSync(oku(`${ad}-kapali`));
  const oyuk = sahne === "ocak" ? kutuYeri(b, dik ? 4 : 3) : null;
  const yalin = sakla(() => baski(`${ad}-acik`, eski ? 1.12 : 1.3)), acik = oyuk ? sakla(async () => atesle(await yalin(), b, oyuk, 2 + Number(no) * 1.7)) : yalin;
  for (const e of dik ? [540, 810, 1080] : [1120, 1680]) {
    yaz(`${ad}-${e}`, async () => kucult(await acik(), e));
    if (oyuk) {
      const [left, top, width, height] = oyuk.map((x) => Math.round((x * e) / b.en));
      yaz(`${ad}-oyuk-${e}`, async () => sharp(await kucult(await yalin(), e).png().toBuffer()).extract({ left, top, width, height }), { q: 76 });
    }
  }
  if (kapaliVar) yaz(`${ad}-kapali-${dik ? 810 : 1120}`, async () => kucult(await baski(`${ad}-kapali`, 1.12), dik ? 810 : 1120));
  if (b.on) {
    // Alt alta: eşyanın arkası ışık açıkken (parıltısız) ve (varsa) kapalıyken, öndeki lambanın parıltısı
    const en = dik ? 540 : 840, g = eski ? 1.12 : 1.3;
    yaz(`${ad}-arka-${en}`, sakla(async () => {
      const kareler = await Promise.all([baski(`${ad}-arka-yalin`, g), ...(kapaliVar ? [baski(`${ad}-arka-kapali`, 1.12)] : [])]);
      return diz([...(await arka(kareler, ad, en)), await parilti(ad, g, en)], false);
    }), { q: 64 });
  }
  if (no === "1" || eski) {
    if (b.on) kat(dik ? 1080 : 1680);
    derinlik(dik ? 360 : 560);
    olculer[ad] = yuvarla({ ...olcu, ...(oyuk && { oyuk }) });
  }
}
if (!secim.length || secim.includes("numune"))
  for (const f of readdirSync(ham).filter((f) => f.startsWith("numune-") && f.endsWith(".png"))) {
    const ad = f.slice(0, -4);
    uretilen.add(`${ad}.webp`);
    isler.push(() => sharp(oku(ad)).resize(120).linear(1.22, -12).modulate({ saturation: 1.18 }).webp({ quality: 92 }).toFile(path.join(hedef, `${ad}.webp`)));
  }

// Aynı anda birkaç dosya: bilgisayarı boğmadan
const N = 5; let i = 0;
await Promise.all(Array.from({ length: N }, async () => { while (i < isler.length) await isler[i++](); }));
writeFileSync(olcuYolu, JSON.stringify(Object.fromEntries(Object.entries(olculer).sort()), null, 2) + "\n");
const eskiler = secim.length ? [] : readdirSync(hedef).filter((f) => /\.(avif|webp)$/.test(f) && !uretilen.has(f));
for (const f of eskiler) rmSync(path.join(hedef, f));
const top = readdirSync(hedef).reduce((t, f) => t + statSync(path.join(hedef, f)).size, 0);
console.log(`${isler.length} dosya yazıldı, ${eskiler.length} eski dosya silindi, public/pv toplam ${(top / 1e6).toFixed(1)} MB`);
