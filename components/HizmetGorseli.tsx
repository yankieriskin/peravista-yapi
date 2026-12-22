"use client";

import { useEffect, useRef, useState, ViewTransition } from "react";
import { bina, gorselNotu } from "@/icerik/gorseller";
import type { HizmetTuru } from "@/icerik/hizmetler";
import { useHareket } from "@/lib/hareket";
import { SON } from "@/lib/isik/film";
import { Surucu } from "@/lib/isik/surucu";
import { Bina, type BinaKolu } from "./Bina";
import { Cizim } from "./Cizim";
import { Kadraj } from "./Kadraj";
import s from "./HizmetGorseli.module.css";

const SIZES = "(min-aspect-ratio: 181/100) 100vw, 182vh";

/** Arsa sayfasında boş arsa ve yerden yükselen çizim; bina sayfasında içinde yaşanan, ışıkları arada kısılan bina. */
export function HizmetGorseli({ tur }: { tur: HizmetTuru }) {
  return (
    <figure className={s.gorsel}>
      <ViewTransition name="cephe" share="kadraj" default="none">
        <div className={s.goruntu}>
          {tur === "arsa" ? (
            <Kadraj className={s.pencere}>
              <Cizim oncelikli sizes={SIZES} className={s.yuksel} alt="Boş bir arsa; üstünde ışıklı çizgilerle örnek apartmanın çizimi" />
            </Kadraj>
          ) : (
            <YasayanBina />
          )}
        </div>
      </ViewTransition>
      <figcaption>{gorselNotu}</figcaption>
    </figure>
  );
}

function YasayanBina() {
  const { az } = useHareket();
  const kol = useRef<BinaKolu>(null);
  const kap = useRef<HTMLDivElement>(null);
  const [surucu, setSurucu] = useState<Surucu | null>(null);

  useEffect(() => {
    if (az) return;
    let iptal = false;
    const z = setTimeout(async () => {
      if (!(await kol.current?.hazirla()) || iptal) return;
      const y = new Surucu((d) => kol.current?.ciz(d), SON);
      y.tazele();
      y.dinlen();
      setSurucu(y);
    }, 900);
    return () => {
      iptal = true;
      clearTimeout(z);
      setSurucu(null);
    };
  }, [az]);
  useEffect(() => {
    if (!surucu || !kap.current) return;
    const g = new IntersectionObserver(([k]) => surucu.gorunur(!!k?.isIntersecting));
    g.observe(kap.current);
    return () => {
      g.disconnect();
      surucu.durdur();
    };
  }, [surucu]);

  return (
    <div ref={kap} className={s.dolu}>
      <Bina kol={kol} durgun="yanik" oncelikli sizes={SIZES} alt={bina?.alt} className={s.pencere} />
    </div>
  );
}
