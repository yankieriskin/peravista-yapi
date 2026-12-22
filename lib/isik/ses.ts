/**
 * Filmlerin sesi. Dosya indirmez, tarayıcıda üretir. Yalnız ziyaretçi düğmeye basınca çalar.
 * Sesler temas anında başlar; zirveden önce ortam da susar (yonetmen-notu.md).
 */
import { FILM_SURESI } from "./film";

const HZ = 32000, TAU = Math.PI * 2;
type Ses = { t: number; tur: "tok" | "vurus" | "anahtar" | "esinti" | "hisirti" | "parilti"; guc: number; ton: number; sure: number };
/** `sus`: zirveden önceki gerçek sessizlik, başı ve sonu (sn) */
export type Senaryo = { sure: number; sesler: readonly Ses[]; sus: readonly [number, number] };

const ACILIS: Senaryo = {
  sure: FILM_SURESI,
  sus: [5.7, 6.2],
  sesler: [
    { t: 1.2, tur: "anahtar", guc: 0.34, ton: 210, sure: 0.2 },
    { t: 1.25, tur: "esinti", guc: 0.13, ton: 620, sure: 1.6 },
    { t: 2.92, tur: "tok", guc: 0.42, ton: 64, sure: 0.8 },
    { t: 3.03, tur: "anahtar", guc: 0.26, ton: 230, sure: 0.2 },
    { t: 3.75, tur: "anahtar", guc: 0.36, ton: 262, sure: 0.22 },
    { t: 4.55, tur: "anahtar", guc: 0.38, ton: 311, sure: 0.24 },
    { t: 6.2, tur: "tok", guc: 0.85, ton: 52, sure: 1.3 },
    { t: 6.24, tur: "parilti", guc: 0.3, ton: 622, sure: 2.4 },
  ],
};

const rastgele = (tohum: number) => () => {
  tohum = (tohum + 0x6d2b79f5) | 0;
  let x = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const gurultu = (tohum: number) => {
  const r = rastgele(tohum);
  let a = 0, b = 0;
  return (kesim: number) => {
    const k = 1 - Math.exp((-TAU * kesim) / HZ);
    a += k * (r() * 2 - 1 - a);
    b += k * (a - b);
    return b * Math.min(9, Math.sqrt(HZ / kesim) * 0.55);
  };
};

function isle({ sure, sesler, sus: [SUS, BASLA] }: Senaryo): Float32Array<ArrayBuffer> {
  const n = Math.ceil(sure * HZ), y = new Float32Array(n), g0 = gurultu(3);
  for (let i = 0; i < n; i++) {
    const t = i / HZ;
    const kis = t < SUS ? 1 : t < BASLA ? Math.max(0, 1 - (t - SUS) / 0.12) : Math.min(1, (t - BASLA) / 0.6);
    y[i] = 0.04 * kis * Math.min(1, t / 0.8) * (Math.sin(TAU * 62 * t) * 0.6 + Math.sin(TAU * 93 * t) * 0.25 + g0(240) * 0.9);
  }
  sesler.forEach((o, sira) => {
    const g = gurultu(100 + sira), bas = Math.round(o.t * HZ);
    let faz = 0;
    for (let i = 0; i < o.sure * HZ && bas + i < n; i++) {
      const t = i / HZ;
      let v = 0;
      if (o.tur === "tok") {
        faz += (TAU * o.ton * (1 + 1.6 * Math.exp(-t * 28))) / HZ;
        v = Math.sin(faz) * Math.exp(-t * 5) + g(480) * 0.4 * Math.exp(-t * 38);
      } else if (o.tur === "vurus") {
        // tahta ya da taş, kısa ve sert
        v = Math.sin(TAU * o.ton * t) * Math.exp(-t * 34) * 0.8 + Math.sin(TAU * o.ton * 2.76 * t) * Math.exp(-t * 60) * 0.35 + g(1700) * 0.8 * Math.exp(-t * 90);
      } else if (o.tur === "anahtar") {
        // düğmenin iki küçük tıkı: bas, otur
        const tik = (s: number) => (s < 0 ? 0 : Math.sin(TAU * o.ton * s) * Math.exp(-s * 42) * 0.7 + g(2800) * 0.9 * Math.exp(-s * 95));
        v = tik(t) + 0.45 * tik(t - 0.045);
      } else if (o.tur === "esinti") {
        const z = Math.sin((Math.PI * t) / o.sure) ** 2;
        v = g(o.ton * (0.35 + z)) * z * 1.5;
      } else if (o.tur === "hisirti") {
        // rulo duvarda: bir gidiş, bir geliş
        const z = Math.sin((Math.PI * t) / o.sure);
        v = (g(o.ton * (0.7 + 0.6 * z)) - g(o.ton * 0.25) * 0.5) * z * z * 1.2;
      } else
        v = [1, 1.5, 2, 2.52, 3].reduce((s, k, j) => {
          const d = t - j * 0.055;
          return d < 0 ? s : s + Math.sin(TAU * o.ton * k * d) * Math.exp(-d * (2.4 + j)) * 0.26 * Math.min(1, d * 200);
        }, 0);
      y[bas + i]! += v * o.guc * Math.min(1, (o.sure - t) / 0.02);
    }
  });
  for (let i = 0; i < n; i++) y[i]! *= Math.min(1, (n - i) / (0.4 * HZ));
  return y;
}

let ctx: AudioContext | null = null;
let calan: AudioBufferSourceNode | null = null;
const hazir = new Map<Senaryo, AudioBuffer>();

/** Filmi baştan seslendirir. Ses gerçekten başladığında çözülür. */
export async function filmSesi(senaryo: Senaryo = ACILIS): Promise<void> {
  ctx ??= new AudioContext();
  await ctx.resume();
  let ses = hazir.get(senaryo);
  if (!ses) {
    const y = isle(senaryo);
    ses = ctx.createBuffer(1, y.length, HZ);
    ses.copyToChannel(y, 0);
    hazir.set(senaryo, ses);
  }
  sesiKes();
  calan = ctx.createBufferSource();
  calan.buffer = ses;
  calan.connect(ctx.destination);
  calan.start();
}
export function sesiKes(): void {
  try {
    calan?.stop();
  } catch {
    /* zaten durmuş */
  }
  calan = null;
}
