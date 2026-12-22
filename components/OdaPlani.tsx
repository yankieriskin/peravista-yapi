"use client";

import Link from "next/link";
import { useState } from "react";
import { planBolumu as m, type OdaAdi } from "@/icerik/tadilat";
import { sekmeTuslari, useGorundu } from "@/lib/kancalar";
import { Ok } from "./Ok";
import s from "./OdaPlani.module.css";

const sira = Object.keys(m.odalar) as OdaAdi[];

/** Her odanın zemini ve içindeki çizgiler. Sınır çizgileri tek bir duvar yoludur. */
const ODALAR: Record<Exclude<OdaAdi, "hepsi">, { zemin: string; cizgi: string; lamba: [number, number] }> = {
  mutfak: {
    zemin: "M24 24H252V204H24Z",
    cizgi:
      "M24 66H210V24M72 24V66M126 24V66M166 24V66M34 34H62V56H34ZM139 38a5 5 0 1 0 .1 0M153 38a5 5 0 1 0 .1 0M139 52a5 5 0 1 0 .1 0M153 52a5 5 0 1 0 .1 0M96 118H176A20 20 0 0 1 176 158H96A20 20 0 0 1 96 118ZM112 176a8 8 0 1 0 .1 0M156 176a8 8 0 1 0 .1 0",
    lamba: [136, 138],
  },
  salon: {
    zemin: "M252 24H620V272H252Z",
    cizgi:
      "M292 228V148H324V228M292 162H324M292 214H324M306 228V256H420V228H306M362 158H410V206H362ZM500 82H572V164H500ZM508 66H526V76H508ZM546 66H564V76H546ZM508 170H526V180H508ZM546 170H564V180H546ZM482 104H492V122H482ZM580 104H590V122H580ZM340 24V36H452V24",
    lamba: [470, 148],
  },
  banyo: {
    zemin: "M24 272H204V460H24Z",
    cizgi: "M36 284H92V420H36ZM44 300A20 20 0 0 1 84 300V400A20 20 0 0 1 44 400ZM160 322H194V364H160ZM177 336a7 7 0 1 0 .1 0M172 396H194V424H172ZM172 400A22 18 0 1 0 172 420",
    lamba: [122, 366],
  },
  yatak: {
    zemin: "M204 272H480V460H204Z",
    cizgi: "M300 460V336H416V460M300 366H416M308 342H350V360H308ZM366 342H408V360H366ZM274 336H294V356H274ZM422 336H442V356H422ZM204 284H246V404H204M225 284V404",
    lamba: [358, 318],
  },
};
const DUVAR = "M24 24H620V272H480V460H24V24M252 24V120M252 164V204M24 204H168M212 204H252M252 204V218M252 258V272H262M302 272H480M204 272H222M24 272H128M168 272H204M204 272V460";
const KAPI = "M252 120A44 44 0 0 0 208 164M168 204A44 44 0 0 1 212 248M252 218A40 40 0 0 1 292 258M302 272A40 40 0 0 0 262 312M128 272A40 40 0 0 0 168 312M24 216H12V258H24";
const PENCERE = "M620 56A118 96 0 0 1 620 244M620 70A98 82 0 0 1 620 230M60 20H190M60 28H190M60 456H150M60 464H150M250 456H420M250 464H420M616 56V244M624 56V244";

/** Dairenin çizgi planı. Seçilen odanın lambası yanar; işleri ve ilk kararı yanında yazar. */
export function OdaPlani({ yol }: { yol: string }) {
  const [oda, setOda] = useState<OdaAdi>("mutfak");
  const ref = useGorundu<HTMLElement>(0.25);
  const sec = (i: number) => setOda(sira[i]!);
  return (
    <section ref={ref} id="plan" className={`doseme izgara ${s.bolum}`} aria-labelledby="plan-baslik" data-yazdirma="gizle">
      <div className={s.ust}>
        <h2 id="plan-baslik">{m.baslik}</h2>
        <p>{m.giris}</p>
      </div>
      <div className={s.plan}>
        <svg viewBox="10 12 712 464" fill="none" role="img" aria-label={m.planAciklamasi}>
          <defs>
            <radialGradient id="plan-isik">
              <stop offset="0" stopColor="#f8dcae" stopOpacity="0.95" />
              <stop offset="0.12" stopColor="#f2c98f" stopOpacity="0.62" />
              <stop offset="0.55" stopColor="#f2c98f" stopOpacity="0.24" />
              <stop offset="1" stopColor="#f2c98f" stopOpacity="0.1" />
            </radialGradient>
          </defs>
          <path d="M24 204H252V272H24Z" className={s.zemin} />
          {(Object.keys(ODALAR) as (keyof typeof ODALAR)[]).map((k, i) => {
            const o = ODALAR[k];
            return (
              <g key={k} className={s.oda} data-yanik={oda === k || oda === "hepsi" || undefined} style={{ "--i": oda === "hepsi" ? i : 0 } as React.CSSProperties} onClick={() => setOda(k)}>
                <clipPath id={`plan-${k}`}>
                  <path d={o.zemin} />
                </clipPath>
                <path d={o.zemin} className={s.zemin} />
                <circle cx={o.lamba[0]} cy={o.lamba[1]} r={k === "salon" ? 250 : 190} fill="url(#plan-isik)" clipPath={`url(#plan-${k})`} className={s.isik} />
                <path d={o.cizgi} pathLength={1} className={s.esya} />
              </g>
            );
          })}
          <path d={PENCERE} pathLength={1} className={s.ince} />
          <path d={KAPI} pathLength={1} className={s.ince} />
          <path d={DUVAR} pathLength={1} className={s.duvar} />
        </svg>
      </div>
      <div role="tablist" aria-label="Odalar" className={s.liste} data-js-gerek>
        {sira.map((k, i) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`oda-${k}`}
            aria-selected={k === oda}
            aria-controls="oda-yanit"
            tabIndex={k === oda ? 0 : -1}
            onClick={() => setOda(k)}
            onKeyDown={(e) => sekmeTuslari(e, i, sira.length, sec)}
          >
            <span>{m.odalar[k].ad}</span>
          </button>
        ))}
      </div>
      <div id="oda-yanit" role="tabpanel" aria-labelledby={`oda-${oda}`} className={s.yanitlar}>
        {sira.map((k) => (
          <div key={k} hidden={k !== oda} data-js-yok className={s.yanit}>
            <p hidden data-js-yok>
              {m.odalar[k].ad}
            </p>
            <h3>{m.odalar[k].soru}</h3>
            <p>{m.odalar[k].neden}</p>
            <h4>{m.isBasligi}</h4>
            <ul>
              {m.odalar[k].isler.map((is, i) => (
                <li key={is} style={{ "--i": i } as React.CSSProperties}>
                  {is}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link href={yol} className="metin-baglanti">
          Dairemi konuşalım
          <Ok />
        </Link>
      </div>
    </section>
  );
}
