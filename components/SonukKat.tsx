"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { hizmetler, hizmetSirasi } from "@/icerik/hizmetler";
import { SONUK, type Durum } from "@/lib/isik/film";
import { hareketAz } from "@/lib/hareket";
import { Surucu } from "@/lib/isik/surucu";
import { Bina, type BinaKolu } from "./Bina";
import { Ok } from "./Ok";
import s from "./SonukKat.module.css";

const isik = (w: readonly number[]): Durum => ({ ...SONUK, w });
const GIRIS = isik([1, 0.6, 0, 0, 0, 0, 0, 0, 0.5]);
const YOLLAR = { arsa: isik([0.8, 0.8, 1, 0, 0, 0, 0, 0, 0.5]), daire: isik([0, 0, 0, 1.15, 0, 0, 0, 0, 0.4]), bina: isik([0.8, 0.8, 1, 1, 1, 1, 0.8, 0.8, 0.8]) };

/** Bulunamayan sayfa: bütün ışıklar sönük. Bir yola uzanınca bina o kadar yanar. */
export function SonukKat() {
  const kol = useRef<BinaKolu>(null);
  const surucu = useRef<Surucu | null>(null);
  useEffect(() => {
    if (hareketAz()) return;
    let iptal = false;
    void kol.current?.hazirla().then((ok) => {
      if (!ok || iptal) return;
      surucu.current = new Surucu((d) => kol.current?.ciz(d), SONUK);
      surucu.current.tazele();
      // Girişte tek ışık: yol gösterir.
      surucu.current.git(isik([0.9, 0, 0, 0, 0, 0, 0, 0, 0.4]));
    });
    return () => {
      iptal = true;
      surucu.current?.durdur();
      surucu.current = null;
    };
  }, []);
  const yak = (d: Durum) => surucu.current?.git(d);
  return (
    <div className={s.sahne}>
      <Bina kol={kol} durgun="sonuk" oncelikli sizes="(min-aspect-ratio: 181/100) 100vw, 182vh" className={s.pencere} />
      <div className={s.metin}>
        <h1>
          Bu katta ışık <em>yanmıyor.</em>
        </h1>
        <p>Aradığınız sayfa burada değil. Adres değişmiş ya da yanlış yazılmış olabilir.</p>
        <ul>
          {hizmetSirasi.map((t) => (
            <li key={t}>
              <Link href={hizmetler[t].yol} className="metin-baglanti" onPointerEnter={() => yak(YOLLAR[t])} onFocus={() => yak(YOLLAR[t])}>
                {hizmetler[t].yolAdi}
                <Ok />
              </Link>
            </li>
          ))}
          <li>
            <Link href="/" className="dugme" onPointerEnter={() => yak(GIRIS)} onFocus={() => yak(GIRIS)}>
              <span>Ana sayfaya dön</span>
              <Ok />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
