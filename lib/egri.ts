export const sikistir = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const kar = (a: number, b: number, k: number) => a + (b - a) * k;
/** a ile b arasını yumuşak başlayıp biten 0–1 değerine çevirir */
export const yumusak = (a: number, b: number, x: number) => {
  const k = sikistir((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** Yavaş kalkar, yavaş durur */
export const gidis = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - 8 * (1 - k) ** 4);
/** Hızlı kalkar, yumuşak durur */
export const varis = (k: number) => 1 - (1 - k) ** 4;

/** Yay: hedefi her an değişebilir, hızını korur. `sure` yaklaşık oturma süresi (sn), `sekme` 0–1. */
export class Yay {
  v = 0;
  hedef: number;
  #k: number;
  #c: number;
  constructor(public x: number, sure = 0.4, sekme = 0) {
    this.hedef = x;
    const w = (2 * Math.PI) / sure;
    this.#k = w * w;
    this.#c = 2 * (1 - sekme) * w;
  }
  /** Bir kare ilerler; durduysa true döner. */
  ilerle(sn: number, hassas = 0.001): boolean {
    let kalan = Math.min(sn, 0.064);
    while (kalan > 0) {
      const d = Math.min(kalan, 1 / 240);
      this.v += (this.#k * (this.hedef - this.x) - this.#c * this.v) * d;
      this.x += this.v * d;
      kalan -= d;
    }
    if (Math.abs(this.v) > hassas * 8 || Math.abs(this.hedef - this.x) > hassas) return false;
    this.x = this.hedef;
    this.v = 0;
    return true;
  }
  otur(x: number) {
    this.x = this.hedef = x;
    this.v = 0;
  }
}
