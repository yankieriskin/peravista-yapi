"use client";

import { useRef, useState, ViewTransition } from "react";
import { iceriBolumu } from "@/icerik/anasayfa";
import { daire } from "@/icerik/gorseller";
import { odaFilmiMetni as m } from "@/icerik/tadilat";
import { useHareket } from "@/lib/hareket";
import { FILM, FILM_SURESI, nefes, odaFilmi } from "@/lib/oda/an";
import { useOda } from "@/lib/oda/kanca";
import { Resim } from "./Resim";
import s from "./OdaSahnesi.module.css";

const KARELER = ["0", "1", "2", "3", "4", "5", "6"] as const;
const KAYNAK = { kareler: KARELER };
const SIZES = "(min-aspect-ratio: 1/1) 100vw, 105vh";
const adlar = iceriBolumu.adimlar.map((a) => a.ad);
const adimi = (t: number) => FILM.filter((f) => t >= f.bas).length;
/** Film sayfa yüklemesi başına bir kez kendiliğinden oynar. */
let oynadi = false;

const sesiKes = () => void import("@/lib/isik/ses").then((x) => x.sesiKes());

/** Tadilat sayfasının sahnesi: aynı oda, altı işle on bir saniyede yenilenir; ziyaretçi elle de ilerletebilir. */
export function OdaSahnesi() {
  const { az } = useHareket();
  const kap = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const cubuk = useRef<HTMLInputElement>(null);
  const film = useRef<{ t: number; yuruyor: boolean }>({ t: -1, yuruyor: true });
  const [adim, setAdim] = useState(0);
  const [bitti, setBitti] = useState(false);

  const { canli } = useOda({
    tuval,
    kap,
    kaynak: KAYNAK,
    kapali: az,
    ciz: (oda, simdi, dt) => {
      const f = film.current;
      if (f.t < 0) {
        f.t = oynadi ? FILM_SURESI : 0;
        oynadi = true;
      }
      if (f.yuruyor) f.t = Math.min(FILM_SURESI, f.t + dt);
      if (f.yuruyor && f.t >= FILM_SURESI) f.yuruyor = false;
      const an = odaFilmi(f.t);
      oda.ciz(nefes(an, simdi / 1000), KARELER[an.asama - 1]!, KARELER[an.asama]!, an.asama === 6 ? 0.5 + 0.5 * Math.sin(simdi / 900) : 0);
      const c = cubuk.current;
      if (c) {
        c.value = String(f.t);
        c.style.setProperty("--dolu", (f.t / FILM_SURESI).toFixed(4));
      }
      setAdim(adimi(f.t));
      setBitti(f.t >= FILM_SURESI);
    },
    gizlenince: sesiKes,
  });

  const oynat = async (sesli: boolean) => {
    if (sesli)
      try {
        const [{ filmSesi }, { ODA_SESI }] = await Promise.all([import("@/lib/isik/ses"), import("@/lib/oda/ses")]);
        await filmSesi(ODA_SESI);
      } catch {
        /* ses açılamazsa film sessiz oynar */
      }
    else sesiKes();
    film.current = { t: 0, yuruyor: true };
  };

  return (
    <figure ref={kap} className={s.sahne} data-canli={canli || undefined}>
      <ViewTransition name="cephe" share="kadraj" default="none">
        <div className={s.goruntu}>
          <Resim kaynak={daire.once.gorsel.genis} alt="" oncelikli sizes={SIZES} className={`${s.kare} ${s.once}`} />
          <Resim kaynak={daire.sonra.gorsel.genis} alt={daire.sonra.alt} sizes={SIZES} className={`${s.kare} ${s.sonra}`} />
          <canvas ref={tuval} role="img" aria-label={m.aciklama} hidden={az} />
        </div>
      </ViewTransition>
      <figcaption className={s.serit}>
        {canli && (
          <>
            <span className={s.is} key={adim}>
              {bitti ? "Yeni daire" : adlar[adim]}
            </span>
            <input
              ref={cubuk}
              type="range"
              min={0}
              max={FILM_SURESI}
              step={0.1}
              defaultValue={0}
              aria-label={m.ilerlet}
              aria-valuetext={bitti ? "Yeni daire" : adlar[adim]}
              className={s.cubuk}
              onChange={(e) => {
                if (film.current.yuruyor) sesiKes();
                film.current = { t: Number(e.target.value), yuruyor: false };
              }}
            />
            <span className={s.dugmeler}>
              <button type="button" className="metin-baglanti" onClick={() => void oynat(false)}>
                Baştan oynat
              </button>
              <button type="button" className="metin-baglanti" onClick={() => void oynat(true)}>
                Sesli oynat
              </button>
            </span>
          </>
        )}
        <span className={s.not}>{m.not}</span>
      </figcaption>
    </figure>
  );
}
