"use client";

import { useLayoutEffect, useRef, ViewTransition, type ReactNode, type ViewTransitionInstance } from "react";
import { hareketAz } from "@/lib/hareket";
import s from "./KalanOda.module.css";

type Olcum = { kutu: DOMRect; tam?: DOMRect };
const olc = (el: Element): Olcum => ({ kutu: el.getBoundingClientRect(), tam: el.querySelector(":not([aria-hidden]) > [data-tam]")?.getBoundingClientRect() });
/** Giden sayfadaki odanın ekrandaki yeri */
let giden: Olcum | null = null;
const ZAMAN = { duration: 680, easing: "cubic-bezier(0.77, 0, 0.175, 1)" } as const;

/** Oda iki sayfada da aynıysa eski sayfadaki parçasından büyüyüp yeni sayfayı kaplar; değilse yeni oda aydınlanır. */
function gecir(g: ViewTransitionInstance) {
  const el = document.querySelector("[data-kalan-oda]"), e = giden;
  if (!el || !e || hareketAz()) return;
  const y = olc(el), ayni = e.tam && y.tam, k = ayni ? e.tam!.width / y.tam!.width : 1;
  // Kare, eski parçanın durduğu yerden başlayıp kendi yerine kayar. Yalnız gerçekten açılan kenarlar kırpılır; ötekiler ekranın kenarındadır.
  const tx = ayni ? e.tam!.left - y.kutu.left - k * (y.tam!.left - y.kutu.left) : 0, ty = ayni ? e.tam!.top - y.kutu.top - k * (y.tam!.top - y.kutu.top) : 0;
  const sol = (e.kutu.left - y.kutu.left - tx) / k, ust = (e.kutu.top - y.kutu.top - ty) / k;
  const px = (v: number) => `${Math.max(0, v).toFixed(1)}px`;
  const ic = [e.kutu.top > y.kutu.top + 1 ? ust : 0, e.kutu.right < y.kutu.right - 1 ? y.kutu.width - sol - e.kutu.width / k : 0, 0, e.kutu.left > y.kutu.left + 1 ? sol : 0].map(px).join(" ");
  g.new.animate([{ transform: `translate(${tx}px,${ty}px) scale(${k})`, clipPath: `inset(${ic})` }, { transform: "none", clipPath: "inset(0px 0px 0px 0px)" }], ZAMAN);
  if (e.kutu.bottom < y.kutu.bottom - 1) {
    // Eski odanın altı karanlığa karışıyordu (OdaIsigi.module.css, .oda::after); büyürken de öyle biter.
    const boy = e.kutu.height / k, pay = boy * 0.62;
    const maske = { maskRepeat: "no-repeat", maskImage: `linear-gradient(to top, transparent, rgb(0 0 0 / 0.28) ${px(pay * 0.35)}, rgb(0 0 0 / 0.66) ${px(pay * 0.68)}, #000 ${px(pay)})` };
    g.new.animate([{ ...maske, maskSize: `100% ${px(ust + boy)}` }, { ...maske, maskSize: `100% ${px(y.kutu.height + pay)}` }], ZAMAN);
  }
  if (!ayni) g.new.animate([{ filter: "brightness(0)" }, { filter: "brightness(1)" }], { duration: 420, easing: "ease-out" });
}

/** Sayfa değişince ekranda kalan oda. Tarayıcı desteklemiyorsa sayfa olağan biçimde değişir. */
export function KalanOda({ className, children }: { className?: string; children: ReactNode }) {
  const kutu = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = kutu.current!;
    return () => {
      giden = olc(el);
    };
  }, []);
  return (
    <ViewTransition name="salon" share="salon" default="none" onShare={gecir}>
      <div ref={kutu} className={className} data-kalan-oda>
        {children}
      </div>
    </ViewTransition>
  );
}

/** Açılış odasının tam karesi: ekran kadardır. Ana sayfada bütünü, görüşme sayfasında bir parçası görünür. */
export const TamKare = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`${s.tam} ${className}`} data-tam>
    {children}
  </div>
);
