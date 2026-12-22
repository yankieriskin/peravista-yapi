// sahne programının çizgi çıktısından: public/peravista/aksam/cizim-*.svg + lib/cizim-verisi.ts (süreç çizimi)
// Kullanım: node gorsel-atolyesi/cizim.mjs cizgi.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const v = JSON.parse(readFileSync(process.argv[2], "utf8"));

const rdp = (p, e) => {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let m = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = L < 1e-6 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1])
      : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L;
    if (d > m) { m = d; k = i; }
  }
  if (m <= e) return [a, b];
  return [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)];
};
const s1 = (n) => String(Math.round(n * 10) / 10).replace(/^(-?)0\./, "$1.");
const yol = (p) => {
  let o = `M${s1(p[0][0])} ${s1(p[0][1])}`;
  let x = Math.round(p[0][0] * 10) / 10, y = Math.round(p[0][1] * 10) / 10;
  for (const q of p.slice(1)) {
    const nx = Math.round(q[0] * 10) / 10, ny = Math.round(q[1] * 10) / 10;
    if (nx === x && ny === y) continue;
    o += `l${s1(nx - x)} ${s1(ny - y)}`; x = nx; y = ny;
  }
  return o.replace(/ -/g, "-");
};
const kirp = (p) => { // iki noktalı uzun çizgileri kadraja kırp
  if (p.length !== 2) return p;
  let [[x0, y0], [x1, y1]] = p, t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
  for (const [a, b] of [[-dx, x0 + 10], [dx, 1412 - x0], [-dy, y0 + 10], [dy, 1132 - y0]]) { if (a === 0) { if (b < 0) return null; continue; } const r = b / a; if (a < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
  return t0 >= t1 ? null : [[x0 + dx * t0, y0 + dy * t0], [x0 + dx * t1, y0 + dy * t1]];
};
const uz = (p) => p.reduce((t, q, i) => (i ? t + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

// ---- bitki konturları: yaprak maskesinden yumuşak, elle çizilmiş gibi dış çizgiler
const H = v.yaprak.length, W = v.yaprak[0].length;
const kontur = (yaricap, esik, enKisa) => {
  let g = Float32Array.from({ length: W * H }, (_, i) => +v.yaprak[(i / W) | 0][i % W] / 9);
  for (let t = 0; t < 2; t++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0;
      for (let k = -yaricap; k <= yaricap; k++) { const a = Math.min(W - 1, Math.max(0, x + dx * k)), b = Math.min(H - 1, Math.max(0, y + dy * k)); s += g[b * W + a]; n++; }
      o[y * W + x] = s / n;
    }
    g = o;
  }
  const bag = new Map(), ek = (a, b) => { bag.set(a, b); };
  const nok = (x, y, k) => { // k: 0 üst kenar, 1 sağ, 2 alt, 3 sol
    const G = (a, b) => g[b * W + a], f = (a, b) => (esik - a) / (b - a);
    if (k === 0) return [x + f(G(x, y), G(x + 1, y)), y];
    if (k === 2) return [x + f(G(x, y + 1), G(x + 1, y + 1)), y + 1];
    if (k === 3) return [x, y + f(G(x, y), G(x, y + 1))];
    return [x + 1, y + f(G(x + 1, y), G(x + 1, y + 1))];
  };
  const ad = (x, y, k) => (k === 2 ? `${x},${y + 1},0` : k === 1 ? `${x + 1},${y},3` : `${x},${y},${k}`);
  const yer = new Map();
  const T = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[1, 0]], 5: [[3, 0], [1, 2]], 6: [[2, 0]], 7: [[3, 0]], 8: [[0, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[0, 1]], 12: [[1, 3]], 13: [[1, 2]], 14: [[2, 3]] };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const G = (a, b) => (g[b * W + a] > esik ? 1 : 0);
    const c = G(x, y + 1) | (G(x + 1, y + 1) << 1) | (G(x + 1, y) << 2) | (G(x, y) << 3);
    for (const [a, b] of T[c] ?? []) { const p = ad(x, y, a), q = ad(x, y, b); yer.set(p, nok(x, y, a)); yer.set(q, nok(x, y, b)); ek(p, q); }
  }
  const out = [], gor = new Set(), hedef = new Set(bag.values());
  const bas = [...bag.keys()].filter((k) => !hedef.has(k)).concat([...bag.keys()]);
  for (const b of bas) {
    if (gor.has(b)) continue;
    const p = []; let k = b;
    while (k && !gor.has(k)) { gor.add(k); p.push(yer.get(k)); k = bag.get(k); }
    if (k === b) p.push(yer.get(b));
    const q = p.map(([x, y]) => [x * 2 + 1, y * 2 + 1]);
    if (uz(q) > enKisa) out.push(rdp(q, 0.45));
  }
  return out;
};
const dis = kontur(1, 0.3, 30);

// ---- ana çizim
const sinif = (l, s) => l.filter((q) => q.s === s).map((q) => kirp(rdp(q.p, 0.12))).filter((p) => p && uz(p) > 2.4);
const A = [0, 1, 2, 3].map((s) => sinif(v.ana, s));
// ana kenarların az taşan uçları: çizerin elinden çıkmış gibi
const tasma = v.ana.filter((q) => q.s === 0 && q.p.length === 2).flatMap(({ p: [a, b] }) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 60) return [];
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return [[[a[0] - u[0] * 26, a[1] - u[1] * 26], a], [b, [b[0] + u[0] * 26, b[1] + u[1] * 26]]];
});
const d = (l) => l.map(yol).join("");
// Gece çizimi: koyu arsanın üstünde ışıklı çizgiler. Sokak taramaları ve kadrajı kesen uzun çizgiler alınmaz.
const icte = (l) => l.filter((p) => p.every(([x, y]) => x > 120 && x < 1215 && y < 1030));
const GECE = (kutu, kalin) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu.join(" ")}" width="${kutu[2]}" height="${kutu[3]}"><g fill="none" stroke="#f3dcb4" stroke-linecap="round" stroke-linejoin="round">${[
  [A[3], 0.6, 0.3], [v.damar, 0.7, 0.34], [A[2], 0.9, 0.6], [dis, 0.8, 0.5], [A[1], 1.2, 0.8], [A[0], 1.8, 1],
].map(([l, k, o]) => `<path stroke-width="${s1(k * kalin)}" stroke-opacity="${o}" d="${d(icte(l))}"/>`).join("")}<path stroke="#c7a27b" stroke-width="${kalin}" stroke-opacity=".8" d="${d(icte(tasma))}"/></g></svg>`;
mkdirSync(path.join(kok, "public/peravista/aksam"), { recursive: true });
for (const [ad, kutu, kalin] of [["genis", [-960, -60, 2250, 1240], 1.15], ["dikey", [330, -640, 1000, 2180], 1.5]]) {
  const svg = GECE(kutu, kalin);
  writeFileSync(path.join(kok, `public/peravista/aksam/cizim-${ad}.svg`), svg);
  console.log(`cizim-${ad}.svg`, (svg.length / 1024).toFixed(0) + " KB");
}

// ---- süreç: aksonometriden sade dört aşama (0 kütle, 1 cephe, 2 giriş)
const seyrek = (l) => l.filter((p) => uz(p) > 5);
const ak = (g, s, e = 0.25) => seyrek(v.aks.filter((q) => q.g === g && s.includes(q.s)).map((q) => rdp(q.p, e)));
const daire = ([x, y], r) => `M${s1(x - r)} ${s1(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1-${2 * r} 0`;
const agac = v.agac.map(([a, b]) => yol([a, [b[0], b[1] + 14]]) + daire([b[0], b[1] - 8], 24)).join("");
// yapının dış sınırı: arkada kalan parsel çizgilerini örtmek için
const govdeSiniri = (() => {
  const n = v.aks.filter((q) => q.g === 0 && q.s === 0).flatMap((q) => q.p).concat(v.taban).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const yari = (l) => { const h = []; for (const p of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  return [...yari(n), ...yari(n.slice().reverse())];
})();
const surec = {
  parsel: yol(v.parsel), taban: yol(rdp(v.taban, 0.3)),
  govde: yol(govdeSiniri) + "z", kutle: d(ak(0, [0, 1]).filter((p) => uz(p) > 34)) + yol(rdp(v.taban.slice(2), 0.3)), cephe: d(ak(1, [1, 2])), giris: d(ak(2, [1, 2], 0.2)) + v.yolu.map(yol).join(""), agac,
};
const seritler = v.ana.filter((q) => q.s === 0 && q.p.every(([x, y]) => x > 600 && x < 1200 && y < 866)).map((q) => rdp(q.p, 0.15)).filter((p) => uz(p) > 8);
// Kapanış çizgisi: soldan yatay gelir, düğmenin altından geçip alttan ikinci balkonun kavisine teğet bağlanır.
const kapanis = v.egri.map((p) => {
  const sol = p.reduce((m, q, i) => (q[0] < p[m][0] ? i : m), 0);
  const b = p.findIndex((q, i) => i > sol && p[i + 1] && p[i + 1][0] - q[0] > 100); // düz kenarın başladığı yer
  return rdp(p.slice(b), 0.15);
});
const [K0, K1] = kapanis[1], ey = (K1[1] - K0[1]) / (K1[0] - K0[0]);
const giris2 = `M-2700 ${s1(K0[1] + 80)}H${s1(K0[0] - 620)}C${s1(K0[0] - 380)} ${s1(K0[1] + 80)} ${s1(K0[0] - 260)} ${s1(K0[1] - ey * 260)} ${s1(K0[0])} ${s1(K0[1])}`;
const baglanan = giris2 + yol(kapanis[1]).replace(/^M[^l]*/, "");
mkdirSync(path.join(kok, "lib"), { recursive: true });
writeFileSync(path.join(kok, "lib/cizim-verisi.ts"), `// gorsel-atolyesi/cizim.mjs üretir; elle düzenlemeyin.
export const surecCizimi = ${JSON.stringify(surec, null, 2)} as const;

/** Balkon şeritlerinin 1402 × 1122 kadrajdaki görünen kenarları. */
export const balkonCizgileri = ${JSON.stringify(d(seritler))};

/** Soldan gelip balkonun kavisine bağlanan tek çizgi. */
export const kapanisCizgisi = ${JSON.stringify(baglanan)};
`);
console.log(Object.entries(surec).map(([k, x]) => k + " " + x.length).join(", "));
console.log("noktalar", v.balkon, v.kirici, v.giris);
