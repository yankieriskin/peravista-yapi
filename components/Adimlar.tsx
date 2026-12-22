import type { CSSProperties } from "react";
import { metin } from "@/icerik/metin";
import s from "./Adimlar.module.css";

/**
 * Sözün görünen eni ve ilk harfin sol boşluğu (em; Funnel Display 700, büyük harf). Söz telefonda satırı baştan sona doldurur.
 * Listede olmayan söz olağan boyda yazılır. Söz değişirse ölçüsü de değişmeli: testler/site.spec.ts denetler.
 */
const OLCU: Record<string, readonly [en: number, sol: number]> = {
  "Konuşuruz.": [6.15, 0.071],
  "Ölçeriz.": [4.151, 0.038],
  "Tasarlarız.": [6.031, 0.02],
  "Uygularız.": [5.562, 0.063],
};
const boy = (soz: string) => OLCU[soz] && ({ "--en": OLCU[soz][0], "--sol": OLCU[soz][1] } as CSSProperties);

/** Dört söz: ne yapılacağı dört kısa cümle. */
export function Adimlar() {
  return (
    <section className={s.adimlar} aria-labelledby="adimlar">
      <h2 id="adimlar" className="yalniz-okuyucu">
        {metin.adimlar.baslik}
      </h2>
      <ol>
        {metin.adimlar.liste.map(([soz, ek]) => (
          <li key={soz} className={s.adim} data-cengel={/[çş]/i.test(soz) || undefined} data-yanar>
            <span className={`${s.soz} buyuk yanar`} style={boy(soz)}>
              {soz}
            </span>
            <span className={`${s.ek} yanar`}>{ek}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
