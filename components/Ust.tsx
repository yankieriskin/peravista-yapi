"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { kurum } from "@/icerik/kurum";
import { metin } from "@/icerik/metin";
import { sade } from "@/lib/yol";
import { GorusmeBaglantisi } from "./GorusmeBaglantisi";
import { Isaret, LogoYazisi } from "./Logo";
import s from "./Ust.module.css";

/** Çubuğun yüksekliği (px); globals.css içindeki --ust ile aynı */
const BOY = 64;

/**
 * Üst çubuk. Sayfa kayar kaymaz koyu zemini gelir: beyaz yazı lambanın üstüne binmez. Sayfanın sonunda kalkar: son lambanın ışığı kesilmez.
 * Bir lamba (tavandaki ya da sondaki) ekrandayken işaret odur, buradaki söner. Ekranda aynı işi yapan bir düğme varken çubuktaki düğme de söner.
 */
export function Ust() {
  const yol = sade(usePathname()), ref = useRef<HTMLElement>(null), bas = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const ust = ref.current!, gozculer: IntersectionObserver[] = [];
    /** Ögelerden biri ekranın `pay` ile kırpılmış alanındayken çubuğa `ad` niteliğini yazar; `butun`: yalnız tamamı görünürken. */
    const izle = (ad: string, ogeler: ArrayLike<Element>, pay = "0px", butun = false) => {
      const icerde = new Set<Element>();
      const g = new IntersectionObserver((kayitlar) => {
        for (const k of kayitlar) icerde[k.isIntersecting && (!butun || k.intersectionRatio > 0.99) ? "add" : "delete"](k.target);
        ust.toggleAttribute(ad, icerde.size > 0);
      }, { rootMargin: pay, threshold: [0, 1] });
      if (!ogeler.length) ust.removeAttribute(ad);
      for (const o of Array.from(ogeler)) g.observe(o);
      gozculer.push(g);
    };
    const sec = (secici: string) => document.querySelectorAll(secici);
    izle("data-tepede", [bas.current!]);
    izle("data-lamba", sec("[data-lamba-payi], [data-dip] [data-yanar]"), `-${BOY}px 0px -14% 0px`);
    izle("data-dugmede", sec("[data-tepe] a.dugme, [data-dip] a.dugme"), `-${BOY + 24}px 0px 0px 0px`);
    // Çubuğun altında yalnız son bölümün boşluğu varsa: bölüm ekranın tepesine varmış, lambası çubuğun altında bütün
    izle("data-dipte", sec("[data-dip]"), "0px 0px -100% 0px");
    izle("data-butun", sec("[data-dip] [data-yanar]"), `-${BOY}px 0px 0px 0px`, true);
    return () => gozculer.forEach((g) => g.disconnect());
  }, [yol]);

  return (
    <>
      <span ref={bas} className={s.bas} aria-hidden="true" />
      <header ref={ref} className={s.ust} data-gecis="ust" data-tepede data-lamba={yol === "/" || undefined} data-dugmede={yol === "/" || undefined}>
        <Link href="/" className={s.logo} aria-label={`${kurum.ad}, ana sayfa`}>
          <Isaret kimlik="ust" cizilen className={s.isaret} />
          <LogoYazisi className={s.ad} />
        </Link>
        {yol !== "/iletisim" && (
          <span className={s.dugme}>
            <GorusmeBaglantisi className="dugme ince">{metin.gorusme}</GorusmeBaglantisi>
          </span>
        )}
      </header>
    </>
  );
}
