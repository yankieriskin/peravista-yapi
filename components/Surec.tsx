"use client";

import { useEffect, useRef, useState } from "react";
import type { SurecAdimi } from "@/icerik/anasayfa";
import { surecCizimi as c } from "@/lib/cizim-verisi";
import s from "./Surec.module.css";

const SON = 4;

/** Parsel → kütle → cephe → giriş. Çizimin her parçası bir kez tanımlanır, hem büyük hem küçük çizim onu kullanır. */
function Tanimlar() {
  return (
    <svg width="0" height="0" className={s.tanim} aria-hidden="true">
      <defs>
        <g id="cz-1" fill="none" strokeWidth="1.5">
          <path d={c.parsel} />
          <path d={c.taban} strokeWidth="1" />
        </g>
        <g id="cz-2" strokeWidth="1.7">
          <path d={c.govde} stroke="none" fill="var(--defne)" />
          <path d={c.kutle} fill="none" />
        </g>
        <path id="cz-3" fill="none" strokeWidth="0.9" d={c.cephe} />
        <g id="cz-4" fill="none" strokeWidth="1.4">
          <path d={c.giris} />
          <path d={c.agac} />
        </g>
      </defs>
    </svg>
  );
}

function Cizim({ asama, alan = "16 14 772 616" }: { asama: number; alan?: string }) {
  return (
    <svg viewBox={alan} className={s.cizim} data-asama={asama} aria-hidden="true">
      <use href="#cz-1" className={s.p1} />
      <use href="#cz-2" className={s.p2} />
      <use href="#cz-3" className={s.p3} />
      <use href="#cz-4" className={s.p4} />
    </svg>
  );
}

export function Surec({ baslik, giris, not, adimlar }: { baslik: string; giris: string; not: string; adimlar: readonly SurecAdimi[] }) {
  // Sunucu HTML’i ve betiksiz görünüm tamamlanmış çizimi gösterir.
  const [asama, setAsama] = useState(SON);
  const [uzerinde, setUzerinde] = useState<number | null>(null);
  const liste = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = liste.current;
    if (!el) return;
    const ogeler = [...el.children];
    let kare = 0;
    const olc = () => {
      kare = 0;
      const yanYana = matchMedia("(min-width: 900px)").matches;
      let n = 1;
      if (yanYana) {
        const p = (innerHeight * 0.98 - el.getBoundingClientRect().top) / (innerHeight * 0.56);
        n = Math.min(SON, Math.max(1, 1 + Math.floor(p * SON)));
      } else
        ogeler.forEach((o, i) => {
          if (o.getBoundingClientRect().top < innerHeight * 0.6) n = i + 1;
        });
      setAsama(n);
    };
    const iste = () => {
      kare ||= requestAnimationFrame(olc);
    };
    // Kaydırma yalnız bölüm ekrandayken dinlenir; hız ve yön ziyaretçidedir, geri çıkınca çizim de geri açılır.
    const g = new IntersectionObserver(
      ([k]) => {
        if (k?.isIntersecting) {
          addEventListener("scroll", iste, { passive: true });
          iste();
        } else removeEventListener("scroll", iste);
      },
      { rootMargin: "20% 0px" },
    );
    g.observe(el);
    return () => {
      g.disconnect();
      removeEventListener("scroll", iste);
      cancelAnimationFrame(kare);
    };
  }, []);

  const gorunen = uzerinde ?? asama;
  return (
    <section id="surec" className={`doseme ${s.surec}`} aria-labelledby="surec-baslik" data-yazdirma="gizle">
      <Tanimlar />
      <div className={s.ust}>
        <div className={s.baslik}>
          <h2 id="surec-baslik">{baslik}</h2>
          <p>{giris}</p>
        </div>
        <div className={s.gorsel}>
          <Cizim asama={gorunen} />
        </div>
      </div>
      <ol className={s.adimlar} ref={liste}>
        {adimlar.map((a, i) => (
          <li
            key={a.baslik}
            data-gecti={i < gorunen || undefined}
            data-son={i === adimlar.length - 1 || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setUzerinde(i + 1)}
            onPointerLeave={() => setUzerinde(null)}
          >
            <span className={s.durak} aria-hidden="true" />
            <div className={s.kucuk}>
              <Cizim asama={i < asama ? i + 1 : i} alan={i === 0 ? "16 270 772 360" : undefined} />
            </div>
            <h3>{a.baslik}</h3>
            <p className={s.soru}>“{a.soru}”</p>
            <p>{a.konu}</p>
            <p className={s.sonraki}>
              <span>Sonraki adım</span> {a.sonraki}
            </p>
          </li>
        ))}
      </ol>
      <p className={s.not}>{not}</p>
    </section>
  );
}
