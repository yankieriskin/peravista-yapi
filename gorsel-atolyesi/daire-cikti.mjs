// Daire içi ham ışığından sitedeki görseller. Kullanım: node gorsel-atolyesi/daire-cikti.mjs <ham klasörü> [oda|harita|pencere ...]
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { birlestir, bulanik, hale, kanal, oku, sabit, srgb, ton } from "./isik.mjs";
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/peravista/daire");
const [ham, ...istenen] = process.argv.slice(2);
const isle = new Set(istenen.length ? istenen : ["oda", "harita", "pencere"]);
mkdirSync(kok, { recursive: true });
const S = (v) => Math.max(0, Math.min(255, v));
const kb = (f) => `${path.basename(f)} ${(statSync(f).size / 1024).toFixed(0)}`;
const avif = (q) => ({ quality: q, effort: 6, chromaSubsampling: "4:4:4" });

// Kare 1800 x 1200 birimdir; `dikey` telefon için aynı kareden kesilir.
const DIKEY = { x0: 380, en: 1000 };
// Aşama başına pozlama: şantiye biraz karanlık, son kare en sıcak.
const POZ = { "0-0": 1.18, "1-0": 1.32, "2-0": 1.32, "3-0": 1.9, "4-0": 1.9, "5-0": 1.62, "6-0": 1.42, "6-1": 1.42, "6-2": 1.42 };

function goster(h, poz) {
  const o = Buffer.alloc(h.en * h.boy * 3), ol = h.en / 1800;
  const k = [0, 1, 2].map((i) => kanal(h, i)), y = k.map((a) => bulanik(a.map((v) => Math.max(0, v - 0.55)), h.en, h.boy, 26 * ol));
  let t = 7;
  for (let i = 0; i < h.en * h.boy; i++) for (let c = 0; c < 3; c++) {
    t = (t * 16807) % 2147483647;
    const s = srgb(ton((k[c][i] * 0.97 + y[c][i] * 0.16) * poz));
    o[i * 3 + c] = S((s + 0.42 * (s * s * (3 - 2 * s) - s)) * 255 + t / 2147483647);
  }
  return o;
}
if (isle.has("oda"))
  for (const ad of Object.keys(POZ)) {
    const f0 = path.join(ham, `oda-${ad}.bin`);
    if (!existsSync(f0)) { console.log(ad, "henüz yok"); continue; }
    const h = oku(f0), b = goster(h, POZ[ad]), ham3 = { raw: { width: h.en, height: h.boy, channels: 3 } }, ol = h.en / 1800, n = ad.replace("-0", "").replace("-", "m"), cikan = [], isler = [];
    const yaz = (r, f, u, q) => { cikan.push(path.join(kok, f)); isler.push((u === "avif" ? r.avif(avif(q)) : r.webp({ quality: 80, effort: 5 })).toFile(path.join(kok, f))); };
    const sabitKare = n === "0" || n.startsWith("6");
    for (const e of [1440, 2160]) for (const u of sabitKare ? ["avif", "webp"] : ["avif"]) yaz(sharp(b, ham3).resize({ width: e }), `oda${n}-genis-${e}.${u}`, u, e > 2000 ? 52 : 58);
    for (const u of sabitKare ? ["avif", "webp"] : ["avif"]) yaz(sharp(b, ham3).extract({ left: Math.round(DIKEY.x0 * ol), top: 0, width: Math.round(DIKEY.en * ol), height: h.boy }).resize({ width: 1100 }), `oda${n}-dikey-1100.${u}`, u, 56);
    await Promise.all(isler);
    console.log(n, cikan.map(kb).join(", "));
  }

// Sıra haritaları: üç iş bir resme sığar. 0 = yumuşak karışan yer, 1–255 = değişme sırası.
if (isle.has("harita"))
  for (const [ad, uc] of [["harita-a", [1, 2, 3]], ["harita-b", [4, 5, 7]]]) {
    const W = 1350, H = 900, o = Buffer.alloc(W * H * 3);
    uc.forEach((a, c) => {
      const h = oku(path.join(ham, `sira${a}.bin`));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (Math.floor(((y + 0.5) * h.boy) / H) * h.en + Math.floor(((x + 0.5) * h.en) / W)) * 3;
        o[(y * W + x) * 3 + c] = h.v[i + 2] > 0.5 ? 0 : 1 + Math.round((h.v[i] * 254) / 2) * 2;
      }
      // Nesnenin yumuşak kenarı da nesneyle birlikte değişsin: sırası olan yer iki piksel taşar.
      if (a === 1) return;
      const e = Buffer.from(Array.from({ length: W * H }, (_, i) => o[i * 3 + c]));
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
        if (e[y * W + x] > 1) continue;
        let en = 0;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = e[(y + j) * W + x + i]; if (v > 1 && (!en || v < en)) en = v; }
        if (en) o[(y * W + x) * 3 + c] = en;
      }
    });
    const f = path.join(kok, `${ad}.webp`);
    await sharp(o, { raw: { width: W, height: H, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(f);
    console.log(kb(f));
  }

// Kameranın geçtiği cephe: açıklığın içi saydam.
if (isle.has("pencere"))
  for (const [ad, boylar] of [["genis", [1400, 2070]], ["yakin", [1500]]]) {
    const f0 = path.join(ham, `pencere-${ad}.bin`);
    if (!existsSync(f0)) { console.log(ad, "henüz yok"); continue; }
    const h = oku(f0), ol = ad === "genis" ? h.en / 1800 : h.en / 640;
    const k = { en: h.en, boy: h.boy, ortam: [0, 1, 2].map((i) => kanal(h, i)), isik: sabit.kanal.map((_, i) => hale(kanal(h, 3 + i), h.en, h.boy, ol)) };
    const rgb = birlestir(k, [1, 1, 1, 1, 1, 1, 1, 1, 1]), a = kanal(h, 12), o = Buffer.alloc(h.en * h.boy * 4);
    for (let i = 0; i < a.length; i++) { o[i * 4] = rgb[i * 3]; o[i * 4 + 1] = rgb[i * 3 + 1]; o[i * 4 + 2] = rgb[i * 3 + 2]; o[i * 4 + 3] = Math.round(a[i] * 255); }
    for (const e of boylar) {
      const f = path.join(kok, `pencere-${ad}-${e}.avif`);
      await sharp(o, { raw: { width: h.en, height: h.boy, channels: 4 } }).resize({ width: e }).avif(avif(e > 2000 ? 54 : 58)).toFile(f);
      console.log(kb(f));
    }
  }
