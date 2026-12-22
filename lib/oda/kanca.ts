"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { saate } from "@/lib/isik/saat";
import { OdaTuvali, type OdaKaynagi } from "./tuval";

type Secenek = {
  tuval: RefObject<HTMLCanvasElement | null>;
  /** Görünürlüğü izlenen kutu */
  kap: RefObject<HTMLElement | null>;
  /** Bileşenin dışında duran sabit */
  kaynak: OdaKaynagi;
  /** Hareket azsa hiç kurulmaz */
  kapali: boolean;
  /** Kareler ekrana ne kadar yaklaşınca indirilsin */
  pay?: string;
  /** Her karede çağrılır; `dt` ekrandayken geçen süredir (sn) */
  ciz: (oda: OdaTuvali, simdi: number, dt: number) => void;
  gizlenince?: () => void;
};

/** Oda tuvalini yaklaşınca kurar, yalnız ekrandayken tek saatte çizer, ayrılınca bırakır. */
export function useOda({ tuval, kap, kaynak, kapali, pay = "0px", ciz, gizlenince }: Secenek) {
  const [canli, setCanli] = useState(false);
  const [yedek, setYedek] = useState(false);
  const son = useRef({ ciz, gizlenince });
  useEffect(() => {
    son.current = { ciz, gizlenince };
  });

  useEffect(() => {
    const t = tuval.current, el = kap.current;
    if (!t || !el || kapali || yedek) return;
    let iptal = false, kuruluyor = false, gorunur = false, onceki = 0;
    let oda: OdaTuvali | null = null, birak: (() => void) | null = null;

    const kare = (simdi: number) => {
      const dt = onceki ? Math.min(0.1, (simdi - onceki) / 1000) : 0;
      onceki = simdi;
      if (oda) son.current.ciz(oda, simdi, dt);
    };
    const saat = () => {
      if (gorunur && oda) {
        if (birak) return;
        onceki = 0;
        birak = saate(kare);
      } else if (birak) {
        birak();
        birak = null;
        son.current.gizlenince?.();
      }
    };
    const kur = async () => {
      if (kuruluyor) return;
      kuruluyor = true;
      const yeni = await OdaTuvali.kur(t, kaynak);
      kuruluyor = false;
      if (iptal) return yeni?.birak();
      if (!yeni) return setYedek(true);
      oda?.birak();
      oda = yeni;
      kare(performance.now());
      setCanli(true);
      saat();
    };
    const yakin = new IntersectionObserver(
      ([k]) => {
        if (!k?.isIntersecting) return;
        yakin.disconnect();
        if (document.readyState === "complete") void kur();
        else addEventListener("load", kur, { once: true });
      },
      { rootMargin: `${pay} 0px` },
    );
    const g = new IntersectionObserver(([k]) => {
      gorunur = !!k?.isIntersecting;
      saat();
    });
    const boy = new ResizeObserver(() => {
      if (!oda) return;
      if (oda.boyutla()) void kur();
      else kare(performance.now());
    });
    const kop = () => setYedek(true);
    t.addEventListener("webglcontextlost", kop);
    yakin.observe(el);
    g.observe(el);
    boy.observe(t);
    return () => {
      iptal = true;
      birak?.();
      oda?.birak();
      yakin.disconnect();
      g.disconnect();
      boy.disconnect();
      removeEventListener("load", kur);
      t.removeEventListener("webglcontextlost", kop);
      setCanli(false);
    };
  }, [tuval, kap, kaynak, kapali, pay, yedek]);

  return { canli: canli && !yedek, yedek };
}
