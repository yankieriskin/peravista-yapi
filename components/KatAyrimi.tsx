"use client";

import Link from "next/link";
import { useState } from "react";
import { farkBolumu as m, type KatKonusu } from "@/icerik/kat-karsiligi";
import { sekmeTuslari, useGorundu } from "@/lib/kancalar";
import { katCizimi as c } from "@/lib/kat-cizimi";
import { Ok } from "./Ok";
import s from "./KatAyrimi.module.css";

const sira = Object.keys(m.konular) as KatKonusu[];
const KATLAR = [0, 1, 2, 3, 4] as const;
/** Bir katın parçaları, arkadan öne. Yol bir kez yazılır, beş kat onu kullanır. */
const PARCALAR = ["doseme", "taban", "arka", "on", "cekirdek", "gunes", "esya", "arkaDuvar", "bolme", "bolmeUst", "dis", "camArka", "camOn", "halka"] as const;

/** Bina katlarına ayrılır; seçilen farka göre bir kat çekmece gibi öne çıkar ya da ortak alanlar yanar. */
export function KatAyrimi({ yol }: { yol: string }) {
  const [konu, setKonu] = useState<KatKonusu>("kat");
  const [ilk, setIlk] = useState(true); // ilk açılışta katlar sırayla kalkar, sonra beklemeden oynar
  const ref = useGorundu<HTMLElement>(0.3);
  const sec = (k: KatKonusu) => {
    setIlk(false);
    setKonu(k);
  };
  return (
    <section ref={ref} id="fark" className={`doseme izgara ${s.bolum}`} aria-labelledby="fark-baslik" data-yazdirma="gizle">
      <div className={s.ust}>
        <h2 id="fark-baslik">{m.baslik}</h2>
        <p>{m.giris}</p>
      </div>
      <figure className={s.cizim}>
        <svg
          className={s.bina}
          viewBox="-400 -366 726 724"
          fill="none"
          role="img"
          aria-label={m.cizimAciklamasi}
          data-konu={konu}
          data-ilk={ilk || undefined}
          style={{ "--ara": `${-c.ara}px`, "--kapali": `${-c.kapali}px`, "--cx": `${c.cekmece[0]}px`, "--cy": `${c.cekmece[1]}px` } as React.CSSProperties}
        >
          <defs>
            {PARCALAR.map((p) => (
              <path key={p} id={`ka-${p}`} d={c[p]} fillRule="evenodd" />
            ))}
            <linearGradient id="ka-uzak" gradientUnits="userSpaceOnUse" x1="-124" y1="-172" x2="-352" y2="-40">
              <stop offset="0" stopColor="#f2c98f" stopOpacity="0.62" />
              <stop offset="1" stopColor="#f2c98f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={c.bahce} className={s.bahce} />
          {KATLAR.map((i) => (
            <g key={i} className={s.kat} data-kat={i} style={{ "--i": i } as React.CSSProperties}>
              {PARCALAR.map((p) => (
                <use key={p} href={`#ka-${p}`} className={s[p]} />
              ))}
              {i === 0 && <path d={c.giris} className={s.giris} />}
              {i === 2 && <path d={c.brut} className={s.brut} />}
            </g>
          ))}
          <g className={s.komsu}>
            <path d={c.bakisAlt} className={s.bakisAlt} />
            <path d={c.bakisUst} fill="url(#ka-uzak)" className={s.bakisUst} />
            <path d={c.komsuYuz} className={s.komsuYuz} />
            <path d={c.komsuUst} className={s.komsuUst} />
            <text x="-392" y="352" >Komşu bina</text>
          </g>
          <g className={s.asansor}>
            <path d={c.kuyu} className={s.kuyu} />
            <path d={c.kabin} className={s.kabin} />
          </g>
          <g className={s.cepheYazi}>
            <text x="-392" y="158">Sokak</text>
            <text x="104" y="112">Arka</text>
          </g>
          <g className={s.netYazi}>
            <path d="M-346 146L-272 76M134 126L104 84" />
            <text x="-392" y="174">Net</text>
            <text x="112" y="152">Brüt</text>
          </g>
        </svg>
        <figcaption>{m.not}</figcaption>
      </figure>
      <div role="tablist" aria-label="Daireler arasındaki farklar" aria-orientation="vertical" className={s.liste} data-js-gerek>
        {sira.map((k, i) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`fark-${k}`}
            aria-selected={k === konu}
            aria-controls="fark-yanit"
            tabIndex={k === konu ? 0 : -1}
            onClick={() => sec(k)}
            onKeyDown={(e) => sekmeTuslari(e, i, sira.length, (j) => sec(sira[j]!))}
          >
            <span>{m.konular[k].ad}</span>
          </button>
        ))}
      </div>
      <div id="fark-yanit" role="tabpanel" aria-labelledby={`fark-${konu}`} className={s.yanitlar}>
        {sira.map((k) => (
          <div key={k} hidden={k !== konu} data-js-yok className={s.yanit}>
            <h3 hidden data-js-yok>
              {m.konular[k].ad}
            </h3>
            <p>{m.konular[k].metin}</p>
            <p className={s.sor}>
              <span>{m.sorBasligi}</span> “{m.konular[k].sor}”
            </p>
          </div>
        ))}
        <Link href={yol} className="metin-baglanti">
          Arsamı konuşalım
          <Ok />
        </Link>
      </div>
    </section>
  );
}
