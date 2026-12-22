import { dinlenme, film, FILM_SURESI, karistir, SON, yanma, YANMA, yumusak, type Durum } from "./film";
import { saate } from "./saat";

type An = (saniye: number) => Durum;

/** Işıkları tek yerden yönetir: film, geçiş ya da dinlenme. Aynı anda yalnız biri çalışır; ekran dışında durur. */
export class Surucu {
  #ciz: (d: Durum) => void;
  #simdiki: Durum;
  #an: An | null = null;
  #bas = 0;
  #gorunur = true;
  #birak: (() => void) | null = null;
  filmde = false;

  constructor(ciz: (d: Durum) => void, ilk: Durum) {
    this.#ciz = ciz;
    this.#simdiki = ilk;
  }

  #yaz(d: Durum) {
    if (d === this.#simdiki) return;
    this.#simdiki = d;
    this.#ciz(d);
  }
  #baslat(an: An | null) {
    this.#an = an;
    this.#bas = 0;
    this.#saat();
  }
  #saat() {
    const calis = this.#an !== null && this.#gorunur;
    if (!calis) {
      this.#birak?.();
      this.#birak = null;
    } else
      this.#birak ??= saate((simdi) => {
        this.#bas ||= simdi;
        const d = this.#an?.((simdi - this.#bas) / 1000);
        if (d) this.#yaz(d);
      });
  }

  /** Aynı anı yeniden çizer (boyut değişince, dokular gelince). */
  tazele() {
    this.#ciz(this.#simdiki);
  }
  film(bitince?: () => void) {
    this.filmde = true;
    this.#baslat((s) => {
      if (s < FILM_SURESI) return film(s);
      this.dinlen();
      bitince?.();
      return SON;
    });
  }
  dinlen() {
    this.filmde = false;
    this.#baslat(dinlenme);
  }
  /** Yanan ışık lamba gibi yanar, sönen yumuşak söner. */
  git(hedef: Durum, sonra?: () => void) {
    this.filmde = false;
    const ilk = this.#simdiki, sure = YANMA + 0.05;
    this.#baslat((s) => {
      if (s >= sure) {
        this.#baslat(null);
        sonra?.();
        return hedef;
      }
      const y = yumusak(s / 0.7);
      return {
        w: hedef.w.map((h, i) => {
          const o = ilk.w[i]!;
          return h - o > 0.4 ? o + (h - o) * yanma(s) : karistir(o, h, y);
        }),
        a: karistir(ilk.a, hedef.a, y),
        b: karistir(ilk.b, hedef.b, y),
        yakin: karistir(ilk.yakin, hedef.yakin, y),
      };
    });
  }
  gorunur(g: boolean) {
    this.#gorunur = g;
    // Yarıda bırakılan film ekran dışında bitmiş sayılır.
    if (!g && this.filmde) {
      this.#yaz(SON);
      this.dinlen();
    }
    this.#saat();
  }
  durdur() {
    this.filmde = false;
    this.#baslat(null);
  }
}
