"use client";

import { useState } from "react";
import { detaylar, gorselNotu } from "@/icerik/gorseller";
import { sekmeTuslari } from "@/lib/kancalar";
import { Resim } from "./Resim";
import s from "./Detay.module.css";

/** Aynı binadan üç yakın kare. Seçilen kare, anlattığı parçanın biçimiyle açılır. */
export function Detay({ baslik, giris }: { baslik: string; giris: string }) {
  const [i, setI] = useState(0);
  return (
    <section className={`doseme ${s.detay}`} aria-labelledby="detay-baslik" data-yazdirma="gizle">
      <div className={s.metin}>
        <h2 id="detay-baslik">{baslik}</h2>
        <p className={s.giris}>{giris}</p>
        <div role="tablist" aria-label="Cephe ayrıntıları" aria-orientation="vertical" className={s.liste}>
          {detaylar.map((d, k) => (
            <button
              key={d.soru}
              type="button"
              role="tab"
              id={`detay-${k}`}
              aria-selected={k === i}
              aria-controls="detay-yanit"
              tabIndex={k === i ? 0 : -1}
              onClick={() => setI(k)}
              onKeyDown={(e) => sekmeTuslari(e, k, detaylar.length, setI)}
            >
              <span>{d.soru}</span>
            </button>
          ))}
        </div>
        <div id="detay-yanit" role="tabpanel" aria-labelledby={`detay-${i}`} className={s.yanitlar}>
          {detaylar.map((d, k) => (
            <p key={d.soru} hidden={k !== i} data-js-yok>
              {d.yanit}
            </p>
          ))}
        </div>
      </div>
      <figure className={s.pencere} id="detay-gorsel">
        <div className={s.cerceve}>
          {detaylar.map((d, k) => (
            <div key={d.soru} className={s.kare} data-secili={k === i || undefined} aria-hidden={k !== i || undefined}>
              <Resim kaynak={d.gorsel} alt={d.alt} className={s.resim} sizes="(min-width: 900px) 64vw, 125vw" />
            </div>
          ))}
        </div>
        <figcaption>{gorselNotu}</figcaption>
      </figure>
    </section>
  );
}
