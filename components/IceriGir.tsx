"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { iceriBolumu as m } from "@/icerik/anasayfa";
import { daire } from "@/icerik/gorseller";
import { useHareket } from "@/lib/hareket";
import { adimYeri, kaydirmaAni, KAYDIRMA, nefes } from "@/lib/oda/an";
import { useOda } from "@/lib/oda/kanca";
import { Ok } from "./Ok";
import { Resim } from "./Resim";
import s from "./IceriGir.module.css";

const KARELER = ["0", "1", "2", "3", "4", "5", "6"] as const;
const KAYNAK = { kareler: KARELER, pencere: true };
const SIZES = "(min-width: 900px) 46vw, 92vw";

/**
 * Kamera cephedeki açık pencereden girer, eski daire altı işle yenilenir. Saat, ziyaretçinin kaydırmasıdır.
 * Betik, WebGL ya da hareket yoksa aynı bölüm iki durağan kare ve iş listesi olarak görünür.
 */
export function IceriGir() {
  const { az } = useHareket();
  const [adim, setAdim] = useState(0);
  const bolum = useRef<HTMLElement>(null);
  const sabit = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const yer = useRef({ u: -1, kare: 0 });

  const { canli, yedek } = useOda({
    tuval,
    kap: bolum,
    kaynak: KAYNAK,
    kapali: az,
    pay: "160%",
    ciz: (oda, simdi, dt) => {
      const el = bolum.current, ic = sabit.current, y = yer.current;
      if (!el || !ic) return; // sayfadan ayrılırken son bir kare daha gelebilir
      const hedef = Math.min(KAYDIRMA, Math.max(0, -el.getBoundingClientRect().top / ic.offsetHeight));
      const durgun = y.u >= 0 && Math.abs(hedef - y.u) < 0.0005;
      // Tekerleğin basamakları yumuşar; kaydırmanın kendisine dokunulmaz.
      y.u = y.u < 0 || !dt || durgun ? hedef : y.u + (hedef - y.u) * (1 - Math.exp(-dt * 11));
      if (durgun && ++y.kare % 2) return; // beklerken yarı hız yeter
      const an = kaydirmaAni(y.u);
      oda.ciz(nefes(an, simdi / 1000), KARELER[an.asama - 1]!, KARELER[an.asama]!, an.asama === 6 ? 0.5 + 0.5 * Math.sin(simdi / 900) : 0);
      const bak = adimYeri(0) + 0.175, i = y.u < bak ? y.u / bak : an.asama + Math.min(0.999, an.p); // iş bitince adı hemen değişmesin
      el.style.setProperty("--ilerle", i.toFixed(3));
      el.style.setProperty("--kose", Math.max(0, 1 - y.u * 7).toFixed(3));
      setAdim(Math.min(6, Math.floor(i)));
    },
  });

  const git = (n: number) => {
    const el = bolum.current!, kap = sabit.current!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + adimYeri(n) * kap.offsetHeight, behavior: "smooth" });
  };

  return (
    <section
      ref={bolum}
      id="daire"
      className={`doseme ${s.bolum}`}
      aria-labelledby="daire-baslik"
      data-yedek={yedek || undefined}
      data-canli={canli || undefined}
      data-adim={canli ? adim : undefined}
      data-yazdirma="gizle"
      style={{ "--ekran": KAYDIRMA + 1 } as React.CSSProperties}
    >
      <div ref={sabit} className={s.sabit}>
        <figure className={s.gorsel}>
          <canvas ref={tuval} role="img" aria-label="Kamera apartmanın açık penceresinden girer; eski bir mutfak altı işle yenilenir" />
          <div className={s.ikili}>
            {([["Önce", daire.once], ["Sonra", daire.sonra]] as const).map(([ad, k]) => (
              <div key={ad}>
                <Resim kaynak={k.gorsel.genis} alt={k.alt} sizes={SIZES} className={s.kare} />
                <span>{ad}</span>
              </div>
            ))}
          </div>
          <div className={s.perde} aria-hidden="true" />
          <figcaption>
            <span className={s.etiket}>{m.not}</span> <span className={s.ek}>{m.notEki}</span>
          </figcaption>
        </figure>
        <div className={s.ust}>
          <h2 id="daire-baslik">{m.baslik}</h2>
          <p>
            {m.giris} <span className={s.kaydir}>{m.kaydir}</span>
          </p>
          <Link href={m.yol} className="metin-baglanti">
            {m.baglanti}
            <Ok />
          </Link>
        </div>
        <ol className={s.adimlar}>
          {m.adimlar.map((a, i) => (
            <li key={a.ad} data-simdi={i === adim || undefined} data-gecti={i <= adim || undefined} style={{ "--n": i } as React.CSSProperties}>
              <h3>
                {canli ? (
                  <button type="button" aria-current={i === adim ? "step" : undefined} onClick={() => git(i)}>
                    <span>{a.ad}</span>
                  </button>
                ) : (
                  a.ad
                )}
              </h3>
              <p>
                <strong aria-hidden="true">{a.ad}</strong>
                {a.metin}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
