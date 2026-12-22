// Akşam katmanlarından sitedeki görseller. Kullanım: node gorsel-atolyesi/aksam-cikti.mjs <ham klasörü> [kare adı ...]
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { birlestir, dokular, hazirla, oku, resim, sabit } from "./isik.mjs";
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/peravista");
const [ham, ...istenen] = process.argv.slice(2);
mkdirSync(path.join(kok, "aksam"), { recursive: true });

const HEPSI = [1, 1, 1, 1, 1, 1, 1, 1, 1], TEK = sabit.tek.w, SONUK = [0, 0, 0, 0, 0, 0, 0, 0, 0.35], ARSA = [0, 0, 0, 0, 0, 0, 0, 0, 0.7];
const PENCERE = [sabit.tek.a, sabit.tek.b, sabit.tek.yumusaklik];
// kare: ölçek, hazır görüntülerin genişlikleri, durumlar, doku genişlikleri
const KARELER = {
  genis: { olcek: 1.3, boylar: [1200, 1800, 2400], durumlar: { tek: TEK, yanik: HEPSI, sonuk: SONUK }, doku: sabit.kareler.genis.doku, ...sabit.kareler.genis },
  dikey: { olcek: 1.25, boylar: [780, 1170], durumlar: { tek: TEK, yanik: HEPSI, sonuk: SONUK }, doku: sabit.kareler.dikey.doku, ...sabit.kareler.dikey },
  "genis-arsa": { olcek: 1.3, boylar: [1200, 1800, 2400], durumlar: { "": ARSA } },
  "dikey-arsa": { olcek: 1.25, boylar: [780, 1170], durumlar: { "": ARSA } },
  kapi: { olcek: 1.4, boylar: [800, 1280, 1920], durumlar: { "": HEPSI } },
  kavis: { olcek: 1.3, boylar: [900, 1600, 2400], durumlar: { yanik: HEPSI, sonuk: SONUK } },
  "detay-balkon": { olcek: 4, boylar: [760, 1200, 1800], durumlar: { "": HEPSI } },
  "detay-kirici": { olcek: 4, boylar: [760, 1200, 1800], durumlar: { "": HEPSI } },
  "detay-giris": { olcek: 4, boylar: [760, 1200, 1800], durumlar: { "": HEPSI } },
};
const kb = (f) => `${path.basename(f)} ${(statSync(f).size / 1024).toFixed(0)}`;
for (const ad of istenen.length ? istenen : Object.keys(KARELER)) {
  const a = KARELER[ad], k = hazirla(oku(path.join(ham, `${ad}.bin`)), a.olcek), cikan = [], isler = [];
  for (const [d, w] of Object.entries(a.durumlar)) {
    const g = birlestir(k, w, d === "tek" ? { x0: a.x0, en: a.en, aralik: PENCERE } : null);
    for (const b of a.boylar) for (const u of ["avif", "webp"]) {
      const f = path.join(kok, "aksam", `${[ad, d].filter(Boolean).join("-")}-${b}.${u}`), r = resim(g, k.en, k.boy).resize({ width: b, kernel: "lanczos3" });
      cikan.push(f);
      isler.push((u === "avif" ? r.avif({ quality: b > 1500 ? 56 : 62, effort: 5, chromaSubsampling: "4:4:4" }) : r.webp({ quality: 82, effort: 5 })).toFile(f));
    }
  }
  if (a.doku) dokular(k).forEach((t, i) => {
    for (const b of a.doku) {
      const f = path.join(kok, "aksam", `${ad}-doku${i}-${b}.avif`);
      cikan.push(f);
      isler.push(resim(t, k.en, k.boy).resize({ width: b, kernel: "lanczos3" }).avif({ quality: i ? 62 : 66, effort: 5, chromaSubsampling: "4:4:4" }).toFile(f));
    }
  });
  await Promise.all(isler);
  console.log(ad, k.en + "x" + k.boy, "|", cikan.map(kb).join(", "));
}
