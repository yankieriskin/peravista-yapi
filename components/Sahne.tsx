"use client";

import { useEffect, useRef, useState, ViewTransition, type PointerEvent } from "react";
import { arsa, bina, gorselNotu } from "@/icerik/gorseller";
import type { HizmetTuru } from "@/icerik/hizmetler";
import { hareketAz, useHareket } from "@/lib/hareket";
import { SON, SONUK, TEK } from "@/lib/isik/film";
import { Surucu } from "@/lib/isik/surucu";
import { onizlemeyiDinle } from "@/lib/onizleme";
import { Bina, type BinaKolu } from "./Bina";
import { Cizim } from "./Cizim";
import s from "./Sahne.module.css";

const BASLANGIC = 32;
/** Yalnız ikinci katın dairesi yanar. */
const TEK_KAT = { ...SONUK, w: [0, 0, 0, 1.2, 0, 0, 0, 0, 0.42] };
const gorunumler = [
  { ad: "Çizim", deger: 100 },
  { ad: "Birlikte", deger: BASLANGIC },
  { ad: "Cephe", deger: 0 },
] as const;
const SIZES = "(min-aspect-ratio: 181/100) 100vw, 182vh";

const sinirla = (n: number) => Math.min(100, Math.max(0, n));
/** Film sayfa yüklemesi başına bir kez kendiliğinden oynar; istemci içi dönüşte bina yanık bulunur. */
let filmOynadi = false;

/**
 * Ana sahne. Sınırın solunda boş arsa ve ışıklı çizim, sağında bina.
 * Sınır tek bir CSS değişkenidir (--ayrim). Kaydırma bu değere hiç dokunmaz.
 */
export function Sahne() {
  const { az } = useHareket();
  const [ayrim, setAyrim] = useState(BASLANGIC);
  const yer = useRef(BASLANGIC);
  const [gecis, setGecis] = useState(false);
  const [bozuk, setBozuk] = useState<{ bina?: boolean; cizim?: boolean }>({});
  const [isikVar, setIsikVar] = useState(false);
  const [yanik, setYanik] = useState(true);
  const [dolu, setDolu] = useState(false); // katların çoğu gerçekten yanıyor mu
  const [yedekte, setYedekte] = useState(false); // tuval yoksa ya da hareket azsa hazır “yanık” kare
  const sahne = useRef<HTMLElement>(null);
  const yuzey = useRef<HTMLDivElement>(null);
  const binaRef = useRef<HTMLImageElement>(null);
  const cizimRef = useRef<HTMLImageElement>(null);
  const kol = useRef<BinaKolu>(null);
  const surucu = useRef<Surucu | null>(null);
  const dokunuldu = useRef(false);
  const surukleme = useRef<{ id: number; x: number; y: number; kayma: number; aktif: boolean } | null>(null);

  const binaVar = bina !== null && !bozuk.bina;
  const cizimVar = arsa !== null && !bozuk.cizim;
  const ikisi = binaVar && cizimVar;
  const deger = ikisi ? ayrim : cizimVar ? 100 : 0;

  // Sunucu HTML’i ile bu bileşen arasında yüklenmesi başarısız olan katmanı yakala.
  useEffect(() => {
    const kirik = (r: HTMLImageElement | null) => !!r && r.complete && r.naturalWidth === 0;
    const b = { bina: kirik(binaRef.current), cizim: kirik(cizimRef.current) };
    if (!b.bina && !b.cizim) return;
    const z = setTimeout(() => setBozuk(b));
    return () => clearTimeout(z);
  }, []);

  // Işıklar: sayfa yüklendikten sonra, sahne ekrandayken.
  useEffect(() => {
    const el = sahne.current;
    if (!el || !binaVar || hareketAz()) return;
    let iptal = false;
    let zaman: ReturnType<typeof setTimeout>;
    const g = new IntersectionObserver(([k]) => surucu.current?.gorunur(!!k?.isIntersecting), { threshold: 0.12 });
    const basla = async () => {
      if (iptal || !(await kol.current?.hazirla())) {
        if (!iptal) setYedekte(true);
        return;
      }
      if (iptal) return;
      const y = new Surucu((d) => {
        kol.current?.ciz(d);
        setDolu(d.w.slice(1, 6).filter((g) => g > 0.25).length >= 4);
      }, filmOynadi ? SON : TEK);
      surucu.current = y;
      y.tazele();
      g.observe(el);
      setIsikVar(true);
      if (filmOynadi) y.dinlen();
      else if (dokunuldu.current || scrollY > innerHeight * 0.5) y.git(SON, () => y.dinlen());
      else y.film();
      filmOynadi = true;
    };
    const bekle = () => {
      zaman = setTimeout(basla, 250);
    };
    if (document.readyState === "complete") bekle();
    else addEventListener("load", bekle, { once: true });
    return () => {
      iptal = true;
      clearTimeout(zaman);
      removeEventListener("load", bekle);
      g.disconnect();
      surucu.current?.durdur();
      surucu.current = null;
      setIsikVar(false);
    };
  }, [binaVar, az]);

  useEffect(() => () => void import("@/lib/isik/ses").then((m) => m.sesiKes()), []);

  /** Ziyaretçi sahneye dokundu: film beklemeden sona varır. */
  const devral = () => {
    dokunuldu.current = true;
    const y = surucu.current;
    if (!y?.filmde) return;
    void sesiKes();
    y.git(SON, () => y.dinlen());
  };
  const sesiKes = () => import("@/lib/isik/ses").then((m) => m.sesiKes());

  const isikDugmesi = () => {
    const y = surucu.current;
    if (!y) return;
    dokunuldu.current = true;
    void sesiKes();
    setYanik(!dolu);
    if (dolu) y.git(SONUK);
    else y.git(SON, () => y.dinlen());
  };
  const sesliIzle = async () => {
    const y = surucu.current;
    if (!y) return;
    setYanik(true);
    if (ayrim > 60) git(BASLANGIC, true);
    try {
      await (await import("@/lib/isik/ses")).filmSesi();
    } catch {
      /* ses açılamazsa film sessiz oynar */
    }
    y.film();
  };

  const git = (n: number, yumusak: boolean) => {
    setGecis(yumusak);
    setAyrim((yer.current = sinirla(n)));
  };
  // Yol satırının üstündeyken sahne o yolu gösterir: arsa çizimi, tek yanan daire ya da bütün bina.
  const onizle = useRef<(tur: HizmetTuru | null) => void>(() => {});
  const onceki = useRef<number | null>(null);
  useEffect(() => {
    onizle.current = (tur) => {
      const y = surucu.current?.filmde ? null : surucu.current;
      if (tur) {
        onceki.current ??= yer.current; // satırdan satıra geçerken çizim daha yenilenmemiş olabilir
        git(tur === "arsa" ? 100 : 0, true);
        if (tur === "daire") y?.git(TEK_KAT);
        else y?.git(SON);
      } else if (onceki.current !== null) {
        git(onceki.current, true);
        onceki.current = null;
        y?.git(yanik ? SON : SONUK, () => yanik && y.dinlen());
      }
    };
  });
  useEffect(() => onizlemeyiDinle((tur) => onizle.current(tur)), []);

  /** Ekrandaki yatay konumun, binanın genişliğindeki karşılığı. */
  const oranla = (x: number) => {
    const r = yuzey.current!.getBoundingClientRect();
    return ((x - r.left) / r.width) * 100;
  };
  const bas = (e: PointerEvent<HTMLDivElement>) => {
    if (!ikisi || e.button !== 0 || !e.isPrimary) return;
    const fark = ayrim - oranla(e.clientX);
    const px = (Math.abs(fark) / 100) * yuzey.current!.getBoundingClientRect().width;
    // Tutamacın yakınından tutulduysa sıçramadan, başka yerden tutulduysa parmağın altından sürükle.
    surukleme.current = { id: e.pointerId, x: e.clientX, y: e.clientY, kayma: px < 44 ? fark : 0, aktif: false };
  };
  const surukle = (e: PointerEvent<HTMLDivElement>) => {
    const d = surukleme.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.aktif) {
      if (Math.abs(e.clientX - d.x) < 5) return;
      d.aktif = true;
      devral();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    git(oranla(e.clientX) + d.kayma, false);
  };
  const birak = (e: PointerEvent<HTMLDivElement>) => {
    const d = surukleme.current;
    surukleme.current = null;
    if (!d || d.id !== e.pointerId || e.type === "pointercancel" || d.aktif) return;
    if (Math.abs(e.clientY - d.y) < 8 && d.kayma === 0) {
      devral();
      git(oranla(e.clientX), true); // tek dokunuş
    }
  };

  const tam = Math.round(deger);

  return (
    <figure ref={sahne} className={s.sahne}>
      <ViewTransition name="cephe" share="kadraj" default="none">
        <div className={s.goruntu} data-kadraj data-gecis={gecis || undefined} data-tek={!ikisi || undefined} style={{ "--ayrim": deger } as React.CSSProperties}>
          <Bina
            kol={kol}
            durgun={az || yedekte ? "yanik" : "tek"}
            sakin
            oncelikli
            sizes={SIZES}
            alt={bina?.alt}
            className={s.pencere}
            imgRef={binaRef}
            onError={() => setBozuk((b) => ({ ...b, bina: true }))}
          >
            {cizimVar && (
              <div className={s.cizim} data-cizim>
                <Cizim oncelikli sizes={SIZES} cizimRef={cizimRef} onError={() => setBozuk((b) => ({ ...b, cizim: true }))} />
              </div>
            )}
            {ikisi && (
              <div ref={yuzey} className={s.yuzey} onPointerDown={bas} onPointerMove={surukle} onPointerUp={birak} onPointerCancel={birak}>
                <input
                  type="range"
                  className={s.aralik}
                  min={0}
                  max={100}
                  step={2}
                  value={tam}
                  aria-label="Çizim ile cephe arasındaki sınır"
                  aria-valuetext={`Yüzde ${tam} çizim, yüzde ${100 - tam} cephe`}
                  data-js-gerek
                  onChange={(e) => {
                    devral();
                    git(Number(e.target.value), false);
                  }}
                />
                <span className={s.sinir} aria-hidden="true" />
                <span className={s.tutamac} aria-hidden="true" data-js-gerek>
                  <svg width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 1 1 6l5 5M20 1l5 5-5 5M1 6h24" />
                  </svg>
                </span>
              </div>
            )}
          </Bina>
          <div className={s.perde} aria-hidden="true" />
        </div>
      </ViewTransition>
      <figcaption className={s.serit}>
        <span className={s.not}>{gorselNotu}</span>
        {ikisi && (
          <span className={s.dugmeler} role="group" aria-label="Görünüm" data-js-gerek>
            {gorunumler.map((g) => (
              <button
                key={g.ad}
                type="button"
                aria-pressed={tam === g.deger}
                onClick={() => {
                  devral();
                  git(g.deger, true);
                }}
              >
                {g.ad}
              </button>
            ))}
          </span>
        )}
        {isikVar && !yedekte && (
          <span className={s.isiklar} role="group" aria-label="Işıklar">
            <button type="button" onClick={isikDugmesi} data-yanik={dolu || undefined}>
              <span className={s.pencereSimge} aria-hidden="true" />
              <span className={s.etiket}>{dolu ? "Işıkları söndür" : "Işıkları yak"}</span>
              <span className={s.kisa} aria-hidden="true">
                Işık
              </span>
            </button>
            <button type="button" onClick={sesliIzle}>
              <svg className={s.sesSimge} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 7.6v4.8h3L10 16V4L6 7.6zM13 7.4c1.3 1.5 1.3 3.7 0 5.2M15.4 5c2.6 2.9 2.6 7.1 0 10" />
              </svg>
              <span className={s.etiket}>Sesli izle</span>
              <span className={s.kisa} aria-hidden="true">
                Ses
              </span>
            </button>
          </span>
        )}
      </figcaption>
    </figure>
  );
}
