"use client";

import Link from "next/link";
import { gorselNotu, kavis } from "@/icerik/gorseller";
import { useGorundu } from "@/lib/kancalar";
import { Ok } from "./Ok";
import { Resim } from "./Resim";
import s from "./Kapanis.module.css";

/** Son çağrı: binanın dibinden yukarı bakış. Yazı gökyüzünde; bölüm görününce balkonlar yanar. */
export function Kapanis({ baslik, dugme, yol }: { baslik: string; dugme: string; yol: string }) {
  const ref = useGorundu<HTMLElement>(0.22);
  const sizes = "(min-aspect-ratio: 156/100) 100vw, 156vh";
  return (
    <section ref={ref} id="gorusme" className={s.kapanis} aria-labelledby="kapanis-baslik" data-yazdirma="gizle">
      <div className={s.gorsel}>
        <Resim kaynak={kavis.sonuk} alt="" className={s.resim} sizes={sizes} />
        <div className={s.yanik}>
          <Resim kaynak={kavis.yanik} alt="Örnek apartmanın dibinden yukarı bakış: üst üste dönen, alttan aydınlatılmış yuvarlak balkonlar" className={s.resim} sizes={sizes} />
        </div>
      </div>
      <div className={s.metin}>
        <h2 id="kapanis-baslik">{baslik}</h2>
        <Link href={yol} className="dugme">
          <span>{dugme}</span>
          <Ok />
        </Link>
      </div>
      <p className={s.not}>{gorselNotu}</p>
    </section>
  );
}
