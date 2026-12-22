import type { Ref } from "react";
import { arsa } from "@/icerik/gorseller";
import { DIKEY } from "@/lib/gorsel";
import { dosya } from "@/lib/yol";
import { Resim } from "./Resim";
import s from "./Bina.module.css";

/** Boş arsa ve üstündeki ışıklı çizim; bina ile aynı kadrajda. */
export function Cizim({ sizes, oncelikli, alt = "", cizimRef, onError, className = "" }: { sizes: string; oncelikli?: boolean; alt?: string; cizimRef?: Ref<HTMLImageElement>; onError?: () => void; className?: string }) {
  if (!arsa) return null;
  return (
    <>
      <Resim kaynak={arsa.zemin} sizes={sizes} oncelikli={oncelikli} alt={alt} className={s.katman} katman="arsa" />
      <picture>
        <source media={DIKEY} srcSet={dosya(arsa.cizim.dikey)} />
        <img
          ref={cizimRef}
          src={dosya(arsa.cizim.genis)}
          alt=""
          width={2250}
          height={1240}
          className={`${s.katman} ${className}`}
          loading={oncelikli ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          data-katman="cizim"
          onError={onError}
        />
      </picture>
    </>
  );
}
