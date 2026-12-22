/** Kat karşılığı çiziminin geometrisi: bir katın planından eşölçülü (izometrik) çizgiler. Birim kabaca bir metredir. */
const OLCEK = 26, C = Math.cos(Math.PI / 6);
const EN = 12, DERIN = 9, KAVIS = 2.6, DUVAR = 0.32, BOY = 1, DOSEME = 0.28;
/** Ayrılmış iki kat arasındaki yükseklik. */
const ARA = 3.1;

type Nokta = readonly [number, number];
const y1 = (v: number) => Math.round(v * 10) / 10;
const n = (x: number, y: number, z = 0) => `${y1((x - y) * C * OLCEK)} ${y1(((x + y) / 2 - z) * OLCEK)}`;
const cizgi = (p: readonly string[]) => `M${p.join("L")}`;
const alan = (p: readonly string[]) => `${cizgi(p)}Z`;
const duz = (p: readonly Nokta[], z = 0) => alan(p.map(([x, y]) => n(x, y, z)));

/** Sokağa bakan köşe balkonun kavisiyle döner. */
const kose = (ic: number): Nokta[] =>
  Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * (Math.PI / 2), r = KAVIS - ic;
    return [EN - KAVIS + r * Math.cos(a), DERIN - KAVIS + r * Math.sin(a)];
  });
const cevre = (ic: number): Nokta[] => [[ic, ic], [EN - ic, ic], ...kose(ic), [ic, DERIN - ic]];
/** Bize bakan iki yüz ve aradaki kavis, iki yükseklik arasında. */
const kusak = (z0: number, z1: number) => {
  const p: Nokta[] = [[EN, 0], ...kose(0), [0, DERIN]];
  return alan([...p.map(([x, y]) => n(x, y, z1)), ...[...p].reverse().map(([x, y]) => n(x, y, z0))]);
};
const kutuYuz = (x0: number, a: number, x1: number, b: number, z0 = 0, z1 = BOY) =>
  alan([n(x0, b, z1), n(x1, b, z1), n(x1, b, z0), n(x0, b, z0)]) + alan([n(x1, b, z1), n(x1, a, z1), n(x1, a, z0), n(x1, b, z0)]);
const kutuUst = (x0: number, a: number, x1: number, b: number, z = BOY) => duz([[x0, a], [x1, a], [x1, b], [x0, b]], z);
const camOn = (a: number, b: number) => alan([n(a, DERIN, BOY), n(b, DERIN, BOY), n(b, DERIN, 0.12), n(a, DERIN, 0.12)]);
const camYan = (a: number, b: number) => alan([n(EN, a, BOY), n(EN, b, BOY), n(EN, b, 0.12), n(EN, a, 0.12)]);
const camKavis = (() => {
  const p = kose(0).slice(2, 11);
  return alan([...p.map(([x, y]) => n(x, y, BOY)), ...[...p].reverse().map(([x, y]) => n(x, y, 0.12))]);
})();

// Çekirdek: merdiven ve asansör; ön daire ile arka daire arasında
const [CX0, CX1, CY0, CY1] = [4.6, 7.4, 3.3, 5.7], ORTA = 4.5, B = 0.16;
const bolmeler = [
  [DUVAR, ORTA - B, CX0, ORTA + B], [CX0, CY0, CX1, CY0 + B], [CX0, CY0, CX0 + B, CY1], [CX1 - B, CY0, CX1, CY1], [CX0, CY1 - B, CX1, CY1], [CX1, ORTA - B, EN - DUVAR, ORTA + B],
] as const;

export const katCizimi = {
  ara: ARA * OLCEK,
  kapali: (BOY + DOSEME) * OLCEK,
  /** Çekmece sokağa doğru açılır. */
  cekmece: [y1(-8 * C * OLCEK), y1((8 / 2) * OLCEK)] as const,
  doseme: kusak(-DOSEME, 0),
  taban: duz(cevre(0)),
  on: duz([[DUVAR, ORTA + B], [CX0, ORTA + B], [CX0, CY1], [CX1, CY1], [CX1, ORTA + B], [EN - DUVAR, ORTA + B], ...kose(DUVAR), [DUVAR, DERIN - DUVAR]]),
  arka: duz([[DUVAR, DUVAR], [EN - DUVAR, DUVAR], [EN - DUVAR, ORTA - B], [CX1, ORTA - B], [CX1, CY0], [CX0, CY0], [CX0, ORTA - B], [DUVAR, ORTA - B]]),
  cekirdek: duz([[CX0 + B, CY0 + B], [CX1 - B, CY0 + B], [CX1 - B, CY1 - B], [CX0 + B, CY1 - B]]),
  /** Pencereden giren ışığın yere düştüğü yer. */
  gunes: [[1, 2.3], [3, 4.3], [7.5, 8.9]].map(([a, b]) => duz([[a!, DERIN - DUVAR], [b!, DERIN - DUVAR], [b! - 1.1, DERIN - 3], [a! - 0.7, DERIN - 3]])).join(""),
  esya:
    cizgi([n(3.4, DUVAR), n(3.4, ORTA - B)]) + cizgi([n(9, DUVAR), n(9, ORTA - B)]) + cizgi([n(4.6, CY1), n(4.6, 7)]) + cizgi([n(4.6, 7.9), n(4.6, DERIN - DUVAR)]) + cizgi([n(8.9, ORTA + B), n(8.9, 6.4)]) +
    [0, 1, 2, 3, 4, 5].map((i) => cizgi([n(5 + i * 0.24, CY0 + B), n(5 + i * 0.24, CY1 - B - 0.7)])).join("") + duz([[6.42, 3.62], [7.1, 3.62], [7.1, 4.5], [6.42, 4.5]]),
  arkaDuvar: alan([n(DUVAR, DUVAR, BOY), n(EN - DUVAR, DUVAR, BOY), n(EN - DUVAR, DUVAR), n(DUVAR, DUVAR)]) + alan([n(DUVAR, DUVAR, BOY), n(DUVAR, DERIN - DUVAR, BOY), n(DUVAR, DERIN - DUVAR), n(DUVAR, DUVAR)]),
  bolme: bolmeler.map(([a, b, c, d]) => kutuYuz(a, b, c, d)).join(""),
  bolmeUst: bolmeler.map(([a, b, c, d]) => kutuUst(a, b, c, d)).join(""),
  dis: kusak(0, BOY),
  camOn: camOn(1, 2.3) + camOn(3, 4.3) + camOn(7.5, 8.9) + camKavis + camYan(5, 6),
  camArka: camYan(0.7, 1.9) + camYan(2.6, 3.8),
  /** Kesilen duvarın üstü: çevre halkası (evenodd). */
  halka: duz(cevre(0), BOY) + duz(cevre(DUVAR), BOY),
  brut: duz(cevre(-0.5), BOY),
  giris: duz([[5.2, CY1], [6.8, CY1], [6.8, DERIN], [5.2, DERIN]]),
  bahce: duz([[-1.2, -1], [13.2, -1], [13.2, 11.4], [-1.2, 11.4]], -DOSEME),
  komsuYuz: kutuYuz(0.5, 15, 6.5, 18, -DOSEME, ARA + 2.2),
  komsuUst: kutuUst(0.5, 15, 6.5, 18, ARA + 2.2),
  /** Alt kattan ve üst kattan bakış */
  bakisAlt: duz([[3, DERIN], [4.3, DERIN], [5.4, 15], [1.9, 15]], ARA + 0.55),
  bakisUst: duz([[3, DERIN], [4.3, DERIN], [6.6, 19], [0.7, 19]], 4 * ARA + 0.55),
  kuyu: [[6.42, 4.5], [7.1, 4.5], [7.1, 3.62]].map(([x, y]) => cizgi([n(x!, y!, 0), n(x!, y!, 4 * ARA + BOY)])).join(""),
  kabin: kutuYuz(6.42, 3.62, 7.1, 4.5, 0, 1.5) + kutuUst(6.42, 3.62, 7.1, 4.5, 1.5),
} as const;
