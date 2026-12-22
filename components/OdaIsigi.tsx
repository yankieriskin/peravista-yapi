"use client";

import { useState } from "react";
import { metin } from "@/icerik/metin";
import { odalar } from "@/icerik/odalar";
import { DIK, salon, YARIM, YATAY } from "@/lib/gorsel";
import { useSeciliKonu } from "@/lib/gorusme/konu";
import type { Konu } from "@/lib/gorusme/tipler";
import { KalanOda, TamKare } from "./KalanOda";
import { Resim } from "./Resim";
import s from "./OdaIsigi.module.css";

/** Konunun odası. Bütün daire salonla, arsa ve bina ışığı kapalı salondan görünen şehirle anlatılır. */
function Oda({ konu, sonen, geldi }: { konu: Konu; sonen?: boolean; geldi?: () => void }) {
  const ortak = { oncelikli: !sonen, geldi };
  if (konu === "daire" || konu === "arsa") {
    const alt = konu === "daire" ? "Akşam ışığında salon: krem kanepe, turuncu koltuk ve pencerede şehir" : "Işığı kapalı salonun penceresinden akşam şehri";
    return (
      <TamKare className={s.salon}>
        <Resim {...salon(konu === "arsa" ? "-kapali" : "")} {...ortak} alt={sonen ? "" : alt} />
      </TamKare>
    );
  }
  const o = odalar.find((x) => x.id === konu)!;
  return <Resim kare={{ ad: `${o.sahne}-1-yatay`, ...YATAY }} sizes="max(100vw, 54svh)" genis={{ kare: { ad: `${o.sahne}-1-dik`, ...DIK }, kosul: YARIM, sizes: "max(54vw, 76svh)" }} {...ortak} alt={sonen ? "" : o.alt} />;
}

type Kat = { konu: Konu; no: number };

/** Formda hangi oda seçilirse burada onun ışığı yanar: önceki oda loşlaşır, yenisinin ışığı kendi lambasından onun üstüne yayılır. */
export function OdaIsigi({ ilk }: { ilk: Konu }) {
  const konu = useSeciliKonu(ilk);
  /** `gelen`: resmi yüklenen son oda. Yenisi yüklenene kadar ekranda o kalır. */
  const [hal, setHal] = useState<{ yeni: Kat; eski: Kat | null; gelen: number }>({ yeni: { konu: ilk, no: 0 }, eski: null, gelen: 0 });
  const { yeni, eski, gelen } = hal;
  if (yeni.konu !== konu) setHal({ yeni: { konu, no: yeni.no + 1 }, eski: gelen === yeni.no ? yeni : eski, gelen });
  return (
    <KalanOda className={s.oda}>
      {eski && (
        <div key={eski.no} className={s.kat} data-konu={eski.konu} data-sonen data-yayil={eski.no > 0 || undefined} aria-hidden="true">
          <Oda konu={eski.konu} sonen />
        </div>
      )}
      <div key={yeni.no} className={s.kat} data-konu={yeni.konu} data-bekler={gelen !== yeni.no || undefined} data-yayil={(yeni.no > 0 && gelen === yeni.no) || undefined}>
        <Oda konu={yeni.konu} geldi={() => setHal((h) => ({ ...h, gelen: yeni.no }))} />
      </div>
      <p className={`${s.konsept} konsept`} data-gecis="konsept">{metin.konsept}</p>
    </KalanOda>
  );
}
