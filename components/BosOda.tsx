"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { metin } from "@/icerik/metin";
import { salon } from "@/lib/gorsel";
import { hareketAz } from "@/lib/hareket";
import { IsikAnahtari } from "./IsikAnahtari";
import { TamKare } from "./KalanOda";
import { Resim } from "./Resim";
import s from "./BosOda.module.css";

/** Işığın odaya yetişmesi (ms); ana sayfa bundan sonra çağrılır. */
const YETIS = 380;
const ANA_SAYFA = `${process.env.NEXT_PUBLIC_KOK_YOL ?? ""}/`;

/**
 * Bulunamayan sayfa: ışığı kapalı oda. Anahtar ışığı açar.
 * Ana sayfaya giden her bağlantı da önce ışığı yakar: ana sayfa aynı odayla, aydınlık açılır (app/layout.tsx, data-giris="yazi").
 */
export function BosOda() {
  const [acik, setAcik] = useState(false), [cikis, setCikis] = useState(false);
  useEffect(() => {
    if (acik || hareketAz()) return;
    const git = (e: MouseEvent) => {
      const a = (e.target as Element).closest("a");
      if (!a || a.pathname.replace(/\/?$/, "/") !== ANA_SAYFA || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setCikis(true);
      setAcik(true);
      setTimeout(() => location.assign(a.href), YETIS);
    };
    document.addEventListener("click", git, true);
    return () => document.removeEventListener("click", git, true);
  }, [acik]);
  useEffect(() => {
    // Geri düğmesiyle dönülünce sayfa bıraktığı gibi gelir: yazısı da gelsin
    const don = (e: PageTransitionEvent) => e.persisted && setCikis(false);
    addEventListener("pageshow", don);
    return () => removeEventListener("pageshow", don);
  }, []);
  const yandi = acik && !cikis;
  return (
    <div className={s.oda} data-acik={acik || undefined} data-cikis={cikis || undefined} data-tepe>
      <div className={s.sahne}>
        <TamKare>
          <Resim oncelikli {...salon("-kapali")} alt="Işığı kapalı salon, pencerede akşam ışıkları" />
          <div className={s.yanik} data-yayil={acik || undefined}>
            <Resim {...salon()} alt="" />
          </div>
        </TamKare>
      </div>
      <p className={`${s.konsept} konsept`}>{metin.konsept}</p>
      <div className={s.yazi}>
        <h1>{yandi ? "Burada bir salon var." : "Bu odanın ışığı kapalı."}</h1>
        <p>Aradığınız sayfa {yandi ? "yok" : "burada yok"}.</p>
        <div className={s.dugmeler}>
          <Link href="/" className="dugme">
            Ana sayfaya dön
          </Link>
          <IsikAnahtari acik={acik} degistir={() => setAcik(!acik)} />
        </div>
      </div>
    </div>
  );
}
