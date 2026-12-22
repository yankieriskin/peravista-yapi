// Akşam katmanlarını okur, ışık hâlesini ekler, tarayıcıdaki gölgelendiriciyle aynı formülle birleştirir.
import { readFileSync } from "node:fs";
import sharp from "sharp";

/** Site ile atölye aynı sayıları kullanır; değişirse görseller yeniden üretilmeli. */
export const sabit = JSON.parse(readFileSync(new URL("../lib/isik/sabitler.json", import.meta.url), "utf8"));
const { kanal: KANAL, renk: RENK, poz: POZ, ortamRenk: ORTAM_RENK, lmax: LMAX, amax: AMAX, gama: GAMA, kontrast: KONTRAST } = sabit;

export function oku(yol) {
  const b = readFileSync(yol);
  const [en, boy, c] = [b.readInt32LE(0), b.readInt32LE(4), b.readInt32LE(8)];
  return { en, boy, c, v: new Float32Array(b.buffer, b.byteOffset + 12, en * boy * c) };
}
export function kanal(k, i) {
  const o = new Float32Array(k.en * k.boy);
  for (let j = 0; j < o.length; j++) o[j] = k.v[j * k.c + i];
  return o;
}
/** Hızlı yaklaşık Gauss: üç kutu süzgeci. */
export function bulanik(a, en, boy, sigma) {
  const r = Math.max(1, Math.round(sigma * 0.94));
  let x = Float32Array.from(a), y = new Float32Array(a.length);
  const gecis = (g, h, n, m, ad, sat) => {
    for (let j = 0; j < m; j++) {
      const t = j * sat;
      let s = 0;
      for (let i = -r; i <= r; i++) s += g[t + Math.min(n - 1, Math.max(0, i)) * ad];
      for (let i = 0; i < n; i++) {
        h[t + i * ad] = s / (2 * r + 1);
        s += g[t + Math.min(n - 1, i + r + 1) * ad] - g[t + Math.max(0, i - r) * ad];
      }
    }
  };
  for (let p = 0; p < 3; p++) { gecis(x, y, en, boy, 1, en); [x, y] = [y, x]; gecis(x, y, boy, en, en, 1); [x, y] = [y, x]; }
  return x;
}
/** Merceğin ışık çevresinde bıraktığı yumuşak hâle. */
export function hale(a, en, boy, olcek) {
  const s1 = bulanik(a, en, boy, 9 * olcek), s2 = bulanik(a, en, boy, 46 * olcek);
  const o = new Float32Array(a.length);
  for (let i = 0; i < o.length; i++) o[i] = a[i] * 0.9 + s1[i] * 0.09 + s2[i] * 0.075;
  return o;
}
/** Doğrusal ışık -> ekran. Tarayıcıdaki GLSL ile birebir aynı. */
export function ton(x) {
  x = Math.max(0, x);
  const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return Math.min(1, y);
}
export const srgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/** Işığın aynı katta yürümesi: a ile b arası yanık, kenarlar s kadar yumuşak (kadraj birimi). */
export const maske = (x, [a, b, s]) => {
  const y = (p) => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
  return y((x - a + s) / s) * (1 - y((x - b) / s));
};
/** katman: {en, boy, ortam:[r,g,b], isik:[9 kanal]} ; w: 9 ağırlık ; m: 2. katın maskesi {x0, en, aralik} */
export function birlestir(k, w, m) {
  const o = Buffer.alloc(k.en * k.boy * 3);
  const mx = Float32Array.from({ length: k.en }, (_, x) => (m ? maske(m.x0 + ((x + 0.5) / k.en) * m.en, m.aralik) : 1));
  let tohum = 7;
  for (let i = 0; i < k.en * k.boy; i++) {
    const d = [0, 1, 2].map((c) => k.ortam[c][i] * POZ.ortam * ORTAM_RENK[c]);
    for (let g = 0; g < 9; g++) if (w[g]) { const l = k.isik[g][i] * w[g] * POZ.isik * (g === 3 ? mx[i % k.en] : 1); d[0] += l * RENK[g][0]; d[1] += l * RENK[g][1]; d[2] += l * RENK[g][2]; }
    for (let c = 0; c < 3; c++) {
      tohum = (tohum * 16807) % 2147483647;
      const s = srgb(ton(d[c]));
      o[i * 3 + c] = Math.max(0, Math.min(255, (s + KONTRAST * (s * s * (3 - 2 * s) - s)) * 255 + tohum / 2147483647));
    }
  }
  return o;
}
export function hazirla(ham, olcek) {
  return { en: ham.en, boy: ham.boy, ortam: [0, 1, 2].map((i) => kanal(ham, i)), isik: KANAL.map((_, i) => hale(kanal(ham, 3 + i), ham.en, ham.boy, olcek)) };
}
export const resim = (b, en, boy) => sharp(b, { raw: { width: en, height: boy, channels: 3 } });

/** Tarayıcıdaki dokular: gök ışığı (RGB) ve üçer üçer paketlenmiş dokuz ışık. */
export function dokular(k) {
  const n = k.en * k.boy, kod = (v, tavan) => Math.min(255, Math.round(255 * Math.pow(Math.min(1, Math.max(0, v) / tavan), 1 / GAMA)));
  const paket = (l, tavan) => { const o = Buffer.alloc(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = kod(l[c][i], tavan); return o; };
  return [paket(k.ortam, AMAX), ...[0, 3, 6].map((b) => paket(k.isik.slice(b, b + 3), LMAX))];
}
