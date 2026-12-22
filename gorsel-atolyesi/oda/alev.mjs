/** Hazır resimlerdeki şömine alevi. lib/gl/alev.ts içindeki gölgelendiriciyle aynı formül: biri değişirse öteki de değişmeli. */
const f = (x) => x - Math.floor(x), kar = (a, b, k) => a + (b - a) * k;
const yum = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function hs(x, y) {
  let a = f(x * 0.1031), b = f(y * 0.1031), c = f(x * 0.1031);
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return f((a + b) * c);
}
function hs3(x, y, z) {
  let a = f(x * 0.1031), b = f(y * 0.1031), c = f(z * 0.1031);
  const d = a * (c + 31.32) + b * (b + 31.32) + c * (a + 31.32);
  a += d; b += d; c += d;
  return f((a + b) * c);
}
function gr(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t) => t * t * (3 - 2 * t), a = s(x - X), b = s(y - Y), c = s(z - Z);
  const k = (j, l) => kar(hs3(X, Y + j, Z + l), hs3(X + 1, Y + j, Z + l), a);
  return kar(kar(k(0, 0), k(1, 0), b), kar(k(0, 1), k(1, 1), b), c) * 2 - 1;
}
function dil(tx, ty, z, ara, kok) {
  const i0 = Math.floor(tx / ara);
  let s = 0;
  for (let k = -2; k <= 2; k++) {
    const i = i0 + k, r = hs(i + 40, kok), q = hs(i + 40, kok + 7);
    const boy = (0.34 + 0.66 * r * r) * (0.7 + 0.46 * gr(i * 3.7, z * (0.8 + 0.9 * q), kok)), y = ty / Math.max(boy, 0.05);
    if (y >= 1) continue;
    const sav = gr(i * 1.9, ty * 1.5 - z * 1.35, kok + 3) * 0.55 + gr(i * 5.1 + tx * 7, ty * 4.2 - z * 2.8, kok + 5) * 0.3;
    const d = tx - (i + 0.5 + (q - 0.5) * 0.6) * ara - sav * ara * (0.05 + 1.5 * ty);
    const en = ara * (0.46 + 0.3 * q) * (1 - y * y * 0.55) * Math.sqrt(1 - y) * (0.55 + 0.45 * yum(0, 0.25, y)), b = Math.max(0, 1 - (d * d) / (en * en));
    s += b * b * (1 - y * y) * (0.55 + 0.6 * q);
  }
  return s;
}
function alev(tx, ty, z, kok) {
  if (ty <= 0 || ty >= 1) return null;
  let g = dil(tx, ty, z, 0.105, kok) + 0.55 * dil(tx, ty * 1.9, z * 1.35, 0.047, kok + 11);
  g = Math.max(0, g * (0.8 + 0.42 * gr(tx * 38, ty * 2.6 - z * 2.9, kok))) * kar(0.45, 1, yum(0, 0.16, ty));
  return [Math.min(1.35, 1.25 * g + 0.55 * g * g), Math.min(0.86, 0.235 * g + 0.44 * g * g), Math.min(0.36, 0.022 * g + 0.13 * g * g), Math.min(1, g * 1.1)];
}

/** Şömine kutusunun açıklığı (m): yarı en, alt, üst ve taş duvarın derinliği */
export const KUTU = { x: 0.745, y0: 0.6, y1: 0.945, z: -3.035 };

/** Bir pikselin doğrusal rengine alevi ekler. g: göz, i: ışının yana ve yukarı payı (ileri payı 1), z: an (sn) */
export function ates(c, g, ix, iy, z, guc) {
  const D = g[2] - KUTU.z, kx = Math.abs(g[0] + ix * D), ky = g[1] + iy * D;
  const ic = yum(0.745, 0.725, kx) * yum(0.603, 0.615, ky) * yum(0.945, 0.925, ky) * guc;
  if (ic <= 0) return c;
  for (let n = 0; n < 2; n++) {
    const d = g[2] + (n ? 3.15 : 3.178), hx = g[0] + ix * d, hy = g[1] + iy * d, l = alev(hx, (hy - 0.622) / 0.3, z, n * 31);
    if (!l) continue;
    const e = ic * yum(0.735, 0.66, Math.abs(hx)), p = 1 - l[3] * e * 0.75, q = e * (n ? 1 : 0.45);
    c = [c[0] * p + l[0] * q, c[1] * p + l[1] * q, c[2] * p + l[2] * q];
  }
  return c;
}
