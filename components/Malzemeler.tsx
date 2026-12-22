"use client";

import { useRef, useState } from "react";
import { malzemeBolumu as m } from "@/icerik/tadilat";
import { malzemeKareleri } from "@/icerik/gorseller";
import { useHareket } from "@/lib/hareket";
import { nefes, ODA_SON } from "@/lib/oda/an";
import { useOda } from "@/lib/oda/kanca";
import { Resim } from "./Resim";
import s from "./Malzemeler.module.css";

const KARELER = m.secenekler.map((x) => x.kare);
const KAYNAK = { kareler: KARELER };
const SURE = 2.3;

/** Aynı oda üç malzemeyle. Seçilince duvar boyanır, zemin sıra sıra değişir, dolap yerine oturur. */
export function Malzemeler() {
  const { az } = useHareket();
  const kap = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [secili, setSecili] = useState(0);
  const gecis = useRef({ once: 0, sonra: 0, p: 1, sirada: 0 });

  const { canli } = useOda({
    tuval,
    kap,
    kaynak: KAYNAK,
    kapali: az,
    pay: "60%",
    ciz: (oda, simdi, dt) => {
      const g = gecis.current;
      // Yeni seçim, süren değişikliği bekletmez: hızla bitirir, sonra kendi işine başlar.
      g.p = Math.min(1, g.p + (dt / SURE) * (g.sirada !== g.sonra ? 5 : 1));
      if (g.p >= 1 && g.sirada !== g.sonra) Object.assign(g, { once: g.sonra, sonra: g.sirada, p: 0 });
      const an = { ...ODA_SON, asama: 7, p: g.p * g.p * (3 - 2 * g.p), kam: [0, 0.24, 0] as const };
      oda.ciz(nefes(an, simdi / 1000), KARELER[g.once]!, KARELER[g.sonra]!);
    },
  });
  const sec = (i: number) => {
    gecis.current.sirada = i;
    setSecili(i);
  };
  const x = m.secenekler[secili]!;

  return (
    <section id="malzeme" className={`doseme ${s.bolum}`} aria-labelledby="malzeme-baslik" data-yazdirma="gizle">
      <div className={`izgara ${s.ust}`}>
        <h2 id="malzeme-baslik">{m.baslik}</h2>
        <p>{m.giris}</p>
      </div>
      <figure className={s.sahne} data-canli={canli || undefined}>
        <div ref={kap} className={s.goruntu}>
          {m.secenekler.map((o, i) => (
            <Resim key={o.kare} kaynak={malzemeKareleri[o.kare]} alt={i === secili ? o.alt : ""} sizes="(min-aspect-ratio: 3/2) 100vw, 120vh" className={`${s.kare} ${i === secili ? s.secili : ""}`} />
          ))}
          <canvas ref={tuval} aria-hidden="true" />
        </div>
        <figcaption>{m.not}</figcaption>
      </figure>
      <div className={s.secim}>
        <div role="radiogroup" aria-label="Malzeme" className={s.dugmeler} data-js-gerek>
          {m.secenekler.map((o, i) => (
            <label key={o.kare} data-secili={i === secili || undefined}>
              <input type="radio" name="malzeme" checked={i === secili} onChange={() => sec(i)} />
              <span className={s.numune} aria-hidden="true">
                {o.parcalar.map((p) => (
                  <i key={p.yer} style={{ background: p.renk }} />
                ))}
              </span>
              <span>{o.ad}</span>
            </label>
          ))}
        </div>
        <dl className={s.parcalar} aria-live="polite">
          {x.parcalar.map((p, i) => (
            <div key={`${x.kare}-${p.yer}`} style={{ "--i": i } as React.CSSProperties}>
              <dt>{p.yer}</dt>
              <dd>{p.ad}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
