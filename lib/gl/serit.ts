import { KAT, ORTA, ORTA_P, ORTA_V, SERIT_P, SERIT_V } from "@/lib/logo";
import { dokuKur } from "./arac";

/** Dokuların kapladığı kare: logonun ortasından her yöne bu kadar birim. */
export const YARI = 330;

const tuvalKur = (n: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const t = document.createElement("canvas");
  t.width = t.height = n;
  const c = t.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, n, n);
  const o = n / (2 * YARI);
  c.setTransform(o, 0, 0, o, (YARI - ORTA[0]) * o, (YARI - ORTA[1]) * o);
  return [t, c];
};

/** Bir şeridin üstüne, baştan sona 0'dan 255'e çıkan ton sürer: ışık bu sırayla ilerler. */
function yolSur(n: number, yol: string, renk: (k: number) => string): HTMLCanvasElement {
  const [t, c] = tuvalKur(n);
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", yol);
  const L = p.getTotalLength(), N = 90;
  c.lineWidth = 104;
  for (let i = 0; i < N; i++) {
    const a = p.getPointAtLength((L * i) / N), b = p.getPointAtLength((L * (i + 1.6)) / N);
    c.strokeStyle = renk(Math.round((255 * (i + 0.5)) / N));
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  }
  return t;
}

export type SeritDokulari = { sekil: WebGLTexture; yol: WebGLTexture };

/**
 * Logonun iki dokusu tarayıcıda çizilir; ağdan bir şey inmez.
 * sekil: R = P, G = V, B = V'nin kat gölgesi. yol: R = P boyunca sıra, G = V boyunca sıra, B = hale.
 */
export function seritKur(gl: WebGL2RenderingContext): SeritDokulari {
  const P = new Path2D(SERIT_P), V = new Path2D(SERIT_V);
  const [t1, c1] = tuvalKur(1024);
  c1.globalCompositeOperation = "lighter";
  c1.fillStyle = "#f00";
  c1.fill(P);
  c1.fillStyle = "#0f0";
  c1.fill(V);
  const g = c1.createLinearGradient(KAT.x1, KAT.y1, KAT.x2, KAT.y2);
  for (const [k, ton] of KAT.tonlar) g.addColorStop(k, `rgb(0 0 ${ton})`);
  c1.fillStyle = g;
  c1.fill(V);

  const n = 256, [t2, c2] = tuvalKur(n);
  c2.setTransform(1, 0, 0, 1, 0, 0);
  c2.globalCompositeOperation = "lighter";
  c2.drawImage(yolSur(n, ORTA_P, (k) => `rgb(${k} 0 0)`), 0, 0);
  c2.drawImage(yolSur(n, ORTA_V, (k) => `rgb(0 ${k} 0)`), 0, 0);
  // Hale: şeklin yalnız gölgesi tuvale düşer.
  for (const [bulanik, guc] of [[14, 0.5], [44, 0.75]] as const) {
    c2.save();
    c2.shadowColor = `rgb(0 0 255 / ${guc})`;
    c2.shadowBlur = bulanik;
    c2.shadowOffsetX = 2 * n;
    const o = n / (2 * YARI);
    c2.setTransform(o, 0, 0, o, (YARI - ORTA[0]) * o - 2 * n, (YARI - ORTA[1]) * o);
    c2.fillStyle = "#00f";
    c2.fill(P);
    c2.fill(V);
    c2.restore();
  }
  return { sekil: dokuKur(gl, t1, true), yol: dokuKur(gl, t2) };
}
