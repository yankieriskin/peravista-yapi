"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bina, gorselNotu } from "@/icerik/gorseller";
import type { HizmetTuru, Soru } from "@/icerik/hizmetler";
import { useHareket } from "@/lib/hareket";
import { soruDurumu } from "@/lib/isik/film";
import { Surucu } from "@/lib/isik/surucu";
import { sekmeTuslari } from "@/lib/kancalar";
import { Bina, type BinaKolu } from "./Bina";
import { ListeAraclari } from "./ListeAraclari";
import { Ok } from "./Ok";
import s from "./SoruBolumu.module.css";

export type Sekme = { tur: HizmetTuru; ad: string; yol: string; kopyaBasligi: string; sorular: readonly Soru[]; metin: string };

/** Beş soru, beş kat: okunan soru binada bir katın ışığını yakar. Bina yerinde durur, sorular akar. */
export function SoruBolumu({ baslik, giris, sekmeler }: { baslik: string; giris: string; sekmeler: readonly Sekme[] }) {
  const { az } = useHareket();
  const [secili, setSecili] = useState(0);
  const [yanan, setYanan] = useState(4); // sunucuda ve betiksiz hepsi yanık
  const [canli, setCanli] = useState(false);
  const bolum = useRef<HTMLElement>(null);
  const kol = useRef<BinaKolu>(null);
  const surucu = useRef<Surucu | null>(null);
  const son = useRef(-1);

  useEffect(() => {
    if (surucu.current && canli) surucu.current.git(soruDurumu(yanan));
    son.current = yanan;
  }, [yanan, canli]);

  useEffect(() => {
    const el = bolum.current;
    if (!el || az) return;
    let iptal = false, kare = 0;
    const olc = () => {
      kare = 0;
      const cizgi = innerHeight * (matchMedia("(min-width: 900px) and (min-aspect-ratio: 1/1)").matches ? 0.64 : 0.76);
      let n = -1;
      el.querySelectorAll("[role=tabpanel]:not([hidden]) [data-soru]").forEach((o, i) => {
        if (o.getBoundingClientRect().top < cizgi) n = i;
      });
      setYanan(n);
    };
    const iste = () => {
      kare ||= requestAnimationFrame(olc);
    };
    // Kaydırma yalnız bölüm ekrandayken dinlenir.
    const g = new IntersectionObserver(
      ([k]) => {
        if (k?.isIntersecting) {
          addEventListener("scroll", iste, { passive: true });
          iste();
        } else removeEventListener("scroll", iste);
        surucu.current?.gorunur(!!k?.isIntersecting);
      },
      { rootMargin: "10% 0px" },
    );
    g.observe(el);
    // Dokular bölüme yaklaşınca iner; açılış sahnesi indirdiyse aynısı kullanılır.
    const yakin = new IntersectionObserver(
      async ([k]) => {
        if (!k?.isIntersecting) return;
        yakin.disconnect();
        if (!(await kol.current?.hazirla()) || iptal) return;
        surucu.current = new Surucu((d) => kol.current?.ciz(d), soruDurumu(son.current));
        surucu.current.tazele();
        setCanli(true);
      },
      { rootMargin: "80% 0px" },
    );
    yakin.observe(el);
    return () => {
      iptal = true;
      g.disconnect();
      yakin.disconnect();
      removeEventListener("scroll", iste);
      cancelAnimationFrame(kare);
      surucu.current?.durdur();
      surucu.current = null;
      setCanli(false);
      setYanan(4);
    };
  }, [az]);

  return (
    <section ref={bolum} className={`doseme ${s.bolum}`} aria-labelledby="ilk-sorular">
      <figure className={s.gorsel} data-yazdirma="gizle">
        <Bina kol={kol} durgun="yanik" serit sizes="(min-width: 900px) and (min-aspect-ratio: 1/1) max(53vw, 193vh), 105vw" sizesDikey="100vw" alt={bina?.alt} className={s.pencere} />
        <figcaption>{gorselNotu}</figcaption>
      </figure>
      <div className={s.metin}>
        <h2 id="ilk-sorular">{baslik}</h2>
        <p className={s.giris} data-yazdirma="gizle">
          {giris}
        </p>
        <div role="tablist" aria-label="Kimin için?" className={s.sekmeler} data-js-gerek data-yazdirma="gizle">
          {sekmeler.map((k, i) => (
            <button
              key={k.tur}
              type="button"
              role="tab"
              id={`sekme-${k.tur}`}
              aria-controls={`panel-${k.tur}`}
              aria-selected={i === secili}
              tabIndex={i === secili ? 0 : -1}
              onClick={() => setSecili(i)}
              onKeyDown={(e) => sekmeTuslari(e, i, sekmeler.length, setSecili)}
            >
              {k.ad}
            </button>
          ))}
        </div>
        {sekmeler.map((k, i) => (
          <div key={k.tur} role="tabpanel" id={`panel-${k.tur}`} aria-labelledby={`sekme-${k.tur}`} hidden={i !== secili} data-js-yok className={s.panel}>
            <h3 className={s.ad}>{k.kopyaBasligi}</h3>
            <ol className={s.liste}>
              {k.sorular.map((q, n) => (
                <li key={q.soru} data-soru data-yanik={n <= yanan || undefined} data-simdi={n === yanan || undefined}>
                  <span className="pencere-no" aria-hidden="true">
                    {n + 1}
                  </span>
                  <div>
                    <p className={s.soru}>{q.soru}</p>
                    {n === 0 && <p className={s.yanit}>{q.aciklama}</p>}
                  </div>
                </li>
              ))}
            </ol>
            <ListeAraclari tur={k.tur} baslik={k.kopyaBasligi} metin={k.metin} />
            <Link href={k.yol} className="metin-baglanti" data-yazdirma="gizle">
              Beş sorunun açıklamasını oku
              <Ok />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
