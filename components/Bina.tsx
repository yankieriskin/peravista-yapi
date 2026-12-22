"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { bina } from "@/icerik/gorseller";
import type { Durum } from "@/lib/isik/film";
import { ciz, yukle, type Kaynak } from "@/lib/isik/tuval";
import { DIKEY, DIKEY_SERIT } from "@/lib/gorsel";
import { Kadraj } from "./Kadraj";
import { Resim } from "./Resim";
import s from "./Bina.module.css";

export type BinaKolu = {
  /** Dokuları indirir. Tarayıcı desteklemiyorsa false döner; hazır resim kalır. */
  hazirla: () => Promise<boolean>;
  ciz: (d: Durum) => void;
};

type Ozellik = {
  kol: Ref<BinaKolu>;
  /** Tuval gelene kadar (ve gelmezse) görünen hazır resim */
  durgun: "tek" | "yanik" | "sonuk";
  sakin?: boolean;
  oncelikli?: boolean;
  sizes: string;
  sizesDikey?: string;
  /** İnce şeritte dikey kare yalnız telefonda */
  serit?: boolean;
  alt?: string;
  /** Binanın üstüne aynı kadrajda binen katmanlar */
  children?: ReactNode;
  className?: string;
  imgRef?: Ref<HTMLImageElement>;
  onError?: () => void;
};

/**
 * Konsept bina, ışığı canlı. Altta hazır resim, üstünde aynı kareyi yeniden aydınlatan tuval durur.
 */
export function Bina({ kol, durgun, sakin, oncelikli, sizes, sizesDikey, serit, alt = "", children, className, imgRef, onError }: Ozellik) {
  const kadraj = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const kaynak = useRef<Kaynak | null>(null);
  const son = useRef<Durum | null>(null);
  const [hazir, setHazir] = useState(false);
  const dikey = serit ? DIKEY_SERIT : DIKEY;

  const boyala = useCallback((d: Durum) => {
    son.current = d;
    const t = tuval.current, k = kaynak.current;
    if (!t || !k) return;
    const c = t.getContext("2d", { alpha: false });
    if (!c || !ciz(k, c, d)) return;
    kadraj.current?.style.setProperty("--yakin", d.yakin.toFixed(5));
  }, []);

  const hazirla = useCallback(async () => {
    const t = tuval.current;
    if (!t) return false;
    const en = t.offsetWidth * Math.min(devicePixelRatio, 2);
    const k = await yukle(matchMedia(dikey).matches ? "dikey" : "genis", en);
    if (!k || !tuval.current) return false;
    kaynak.current = k;
    const olcek = Math.min(1, en / k.en);
    t.width = Math.round(k.en * olcek);
    t.height = Math.round(k.boy * olcek);
    if (son.current) boyala(son.current);
    setHazir(true);
    return true;
  }, [boyala, dikey]);

  useImperativeHandle(kol, () => ({ hazirla, ciz: boyala }), [hazirla, boyala]);

  // Ekran döndüğünde öbür kadrajın dokularına geç; bağlam koparsa hazır resme dön.
  useEffect(() => {
    const mq = matchMedia(dikey);
    const don = () => kaynak.current && void hazirla();
    const kop = () => {
      kaynak.current = null;
      setHazir(false);
    };
    mq.addEventListener("change", don);
    addEventListener("pv-isik-koptu", kop);
    return () => {
      mq.removeEventListener("change", don);
      removeEventListener("pv-isik-koptu", kop);
    };
  }, [hazirla, dikey]);

  return (
    <Kadraj className={className} kadrajRef={kadraj} serit={serit}>
      {bina && (
        <div className={s.bina} data-bina>
          <Resim
            key={durgun}
            kaynak={bina[durgun]}
            sakin={sakin && durgun === "tek" ? bina.yanik : undefined}
            oncelikli={oncelikli}
            sizes={sizes}
            sizesDikey={sizesDikey}
            dikey={dikey}
            alt={alt}
            className={s.katman}
            katman="bina"
            imgRef={imgRef}
            onError={onError}
          />
          <canvas ref={tuval} className={s.katman} data-hazir={hazir || undefined} aria-hidden="true" />
        </div>
      )}
      {children}
    </Kadraj>
  );
}
