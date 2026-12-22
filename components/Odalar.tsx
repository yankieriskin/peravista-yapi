"use client";

import { useEffect, useRef, useState } from "react";
import { metin } from "@/icerik/metin";
import { odalar, olcu } from "@/icerik/odalar";
import { acilisBitince, yaklasinca } from "@/lib/acilis";
import { kar, sikistir, varis, Yay } from "@/lib/egri";
import { DIK, GENIS, YATAY } from "@/lib/gorsel";
import { OdaTuvali, type OdaKaresi } from "@/lib/gl/oda";
import { useHareket } from "@/lib/hareket";
import { useSahneNo } from "@/lib/kancalar";
import { saate } from "@/lib/saat";
import { GorusmeBaglantisi } from "./GorusmeBaglantisi";
import { IsikAnahtari } from "./IsikAnahtari";
import { Numune } from "./Numune";
import { Resim } from "./Resim";
import s from "./Odalar.module.css";

/** Malzemenin odaya yürüme süresi (sn) ve vardığı uzaklık (m) */
const YURU = 1.2, SON_YARICAP = 5.2;
/** Kesik köşenin yatay payı, işaretteki açı */
const KESIK = 14;

type Hareketli = { sec: (oda: number, no: number, eski: number) => void; isik: (oda: number, acik: boolean) => void };

export function Odalar() {
  const kutu = useRef<HTMLElement>(null), tuval = useRef<HTMLCanvasElement>(null), kaydirici = useRef<HTMLUListElement>(null);
  const serit = useRef<HTMLDivElement>(null), isikli = useRef<HTMLSpanElement>(null);
  /** -1: sayfa daha canlanmadı, hiçbir oda geri planda değil */
  const [aktif, setAktif] = useState(-1);
  const [secim, setSecim] = useState<readonly number[]>(() => odalar.map(() => 0));
  const [isik, setIsik] = useState<readonly boolean[]>(() => odalar.map(() => true));
  const [bekleyen, setBekleyen] = useState<string | null>(null);
  const [tuvalsiz, setTuvalsiz] = useState(false);
  const islem = useRef<Hareketli | null>(null);
  const secimRef = useRef(secim), isikRef = useRef(isik);
  const { az } = useHareket(), sahneNo = useSahneNo(tuval);

  /* Büyük oda adları parmakla birlikte kayar; ışık penceresi etkin adın üstünde durur. Tuvalden bağımsız çalışır. */
  useEffect(() => {
    const k = kaydirici.current!, sr = serit.current!, ust = isikli.current!;
    const dugmeler = [...sr.querySelectorAll<HTMLButtonElement>("button")];
    let yer: { x: number; en: number }[] = [], son = -1, enCok = 0, pencere = 0, odak = -1;
    const olc = () => {
      yer = dugmeler.map((d) => ({ x: d.offsetLeft, en: d.offsetWidth }));
      pencere = sr.parentElement!.clientWidth - 2 * sr.offsetLeft;
      // Adlar sığmıyorsa şerit bakılan odayla kayar, son ad ekrana girince durur; oradan sonra yalnız ışık yürür.
      enCok = Math.max(0, sr.offsetWidth - pencere);
      son = -1;
      ciz();
    };
    const ciz = () => {
      const paneller = k.children as HTMLCollectionOf<HTMLElement>;
      const adim = (paneller[1]?.offsetLeft ?? 1) - (paneller[0]?.offsetLeft ?? 0);
      const p = sikistir(k.scrollLeft / adim, 0, yer.length - 1);
      if (p === son) return;
      son = p;
      const i = Math.min(Math.floor(p), yer.length - 2), f = p - i, a = yer[i]!, b = yer[i + 1]!;
      const x = kar(a.x, b.x, f), en = kar(a.en, b.en, f);
      // Klavyeyle gezilen ad ekranın dışında kalmaz.
      const o = yer[odak], kay = Math.min(x, enCok);
      const gorunen = o ? sikistir(kay, Math.min(o.x, o.x + o.en - pencere), o.x) : kay;
      sr.style.transform = `translate3d(${-gorunen.toFixed(2)}px,0,0)`;
      ust.style.clipPath = `polygon(${x - 2}px 0,${x + en + 2 + KESIK * (f ? 1 : 0)}px 0,${x + en + 2}px 100%,${x - 2 - KESIK * (f ? 1 : 0)}px 100%)`;
      setAktif(Math.round(p));
    };
    const odaklan = (e: FocusEvent) => {
      const d = e.type === "focusin" ? (e.target as HTMLButtonElement) : null;
      odak = d?.matches(":focus-visible") ? dugmeler.indexOf(d) : -1;
      son = -1;
      ciz();
    };
    olc();
    void document.fonts.ready.then(olc);
    k.addEventListener("scroll", ciz, { passive: true });
    addEventListener("resize", olc);
    sr.addEventListener("focusin", odaklan);
    sr.addEventListener("focusout", odaklan);
    return () => {
      k.removeEventListener("scroll", ciz);
      removeEventListener("resize", olc);
      sr.removeEventListener("focusin", odaklan);
      sr.removeEventListener("focusout", odaklan);
    };
  }, []);

  /* Odaların kendisi */
  useEffect(() => {
    const el = kutu.current!, t = tuval.current!, k = kaydirici.current!;
    if (az || sahneNo % 2) return;
    const sil = new AbortController(), dinle = { signal: sil.signal, passive: true } as const;
    let ot: OdaTuvali | null = null, birak = () => {}, gorunur = false, iceride = false, sonSaat = 0, sayac = 0, sonKaydirma = 0, sonHareket = 0, once = -1;
    const paneller = [...k.children] as HTMLElement[];
    const durum = odalar.map((_, i) => ({ acik: isikRef.current[i]!, an: -1, guc: 0, yuru: -1 }));
    const goz = new Yay(0, 0.7), gozY = new Yay(0, 0.7);
    let fareX = 0, fareY = 0, donus = 0.3;

    const kare = (simdi: number) => {
      const aralik = simdi - sonSaat, dt = Math.min(aralik / 1000, 0.05);
      sonSaat = simdi;
      if (!ot || !gorunur) return;
      ot.hiz.olc(aralik);
      const adim = paneller[1]!.offsetLeft - paneller[0]!.offsetLeft, en = paneller[0]!.offsetWidth, W = t.clientWidth;
      const kaydirma = k.scrollLeft, p = kaydirma / adim, etkin = Math.round(p);
      if (kaydirma !== sonKaydirma) sonHareket = simdi;
      sonKaydirma = kaydirma;

      // Girilen odanın ışığı yanar, çıkılanınki söner.
      if (iceride && etkin !== once) {
        if (once >= 0) durum[once]!.an = -1;
        if (ot.hazir(etkin)) {
          durum[etkin]!.an = simdi;
          once = etkin;
          sonHareket = simdi;
        }
      }
      goz.hedef = fareX;
      gozY.hedef = fareY;
      const dur = goz.ilerle(dt) && gozY.ilerle(dt);

      let is = kaydirma % adim > 0.5 || !dur;
      const kareler: OdaKaresi[] = [];
      durum.forEach((d, i) => {
        const x = paneller[i]!.offsetLeft - kaydirma, hedef = d.an >= 0 && d.acik ? 1 : 0;
        if (d.guc !== hedef) {
          d.guc = hedef ? Math.min(1, d.guc + dt / 0.1) : Math.max(0, d.guc - dt / 0.22);
          is = true;
        }
        const dalga = hedef ? (simdi - d.an) / 1000 : 9;
        if (dalga < 1.4) is = true;
        let yaricap = 0;
        if (d.yuru >= 0) {
          d.yuru += dt / YURU;
          is = true;
          if (d.yuru >= 1) {
            d.yuru = -1;
            ot!.bitir(i);
          } else yaricap = SON_YARICAP * (0.8 * d.yuru + 0.2 * varis(d.yuru));
        }
        if (x + en <= 0 || x >= W || !ot!.hazir(i)) return;
        const uzak = sikistir(x / adim, -1, 1), z = simdi / 1000;
        kareler.push({
          sira: i,
          x,
          en,
          goz: [-uzak * donus + Math.sin(z * 0.27 + i) * 0.03 + goz.x, Math.sin(z * 0.19 + i * 2) * 0.012 + gozY.x, 0.03 + Math.sin(z * 0.13) * 0.03],
          dalga,
          guc: d.guc,
          yaricap,
        });
      });
      const sakin = !is && simdi - sonHareket > 400;
      if (sakin && sayac++ % 2) return;
      ot.ciz(kareler, simdi);
    };

    const odaKur = async (i: number) => {
      const resim = paneller[i]!.querySelector("img")!, yon = matchMedia(GENIS).matches ? "yatay" : "dik";
      await ot!.odaKur(i, odalar[i]!, olcu(`${odalar[i]!.sahne}-1-${yon}`), resim, 0, yon);
      if (sil.signal.aborted) return;
      sonHareket = performance.now();
      paneller[i]!.dataset.canli = "";
      const no = secimRef.current[i]!;
      if (no) yurut(i, no, 0);
    };

    const yurut = (i: number, no: number, eski: number) => {
      if (!ot?.hazir(i)) return;
      const anahtar = `${i}-${no}`;
      const bekle = setTimeout(() => setBekleyen(anahtar), 120);
      ot.secenekGetir(i, no)
        .then(() => {
          if (sil.signal.aborted || secimRef.current[i] !== no) return;
          if (durum[i]!.yuru >= 0) ot!.bitir(i);
          ot!.sec(i, no);
          durum[i]!.yuru = 0;
        })
        .catch(() => {
          // Malzeme inmediyse seçim, odada görünene geri döner.
          if (sil.signal.aborted || secimRef.current[i] !== no) return;
          secimRef.current = secimRef.current.map((v, j) => (j === i ? eski : v));
          setSecim(secimRef.current);
        })
        .finally(() => {
          clearTimeout(bekle);
          setBekleyen((b) => (b === anahtar ? null : b));
        });
    };

    const basla = async () => {
      await yaklasinca(el, "120% 0px", sil.signal);
      await acilisBitince();
      if (sil.signal.aborted) return;
      // Geniş ekranda yandaki oda hep görünür: orada göz az kayar.
      donus = matchMedia(GENIS).matches ? 0.12 : 0.3;
      ot = await OdaTuvali.kur(t);
      if (sil.signal.aborted) return;
      setTuvalsiz(!ot);
      if (!ot) return;
      birak = saate(kare);
      // Önce bakılan oda, sonra ona en yakın olan.
      const kalan = new Set(odalar.keys());
      while (kalan.size) {
        const p = k.scrollLeft / (paneller[1]!.offsetLeft - paneller[0]!.offsetLeft);
        const i = [...kalan].reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
        kalan.delete(i);
        try {
          await odaKur(i);
        } catch {
          /* bu oda hazır resmiyle kalır */
        }
        if (sil.signal.aborted) return;
      }
    };
    void basla();

    // Etkin odanın öteki malzemeleri, kişi odada biraz durunca sessizce gelir.
    let hazirlik = 0;
    const etkinIcinHazirla = () => {
      clearTimeout(hazirlik);
      hazirlik = window.setTimeout(() => {
        const i = Math.max(0, once);
        if (!iceride || !ot?.hazir(i)) return;
        void ot.secenekGetir(i, 1).then(() => ot!.secenekGetir(i, 2)).catch(() => {});
        odalar.forEach((_, j) => Math.abs(j - i) > 1 && durum[j]!.yuru < 0 && ot!.hafiflet(j));
      }, 1100);
    };
    k.addEventListener("scroll", etkinIcinHazirla, dinle);

    const gozcu = new IntersectionObserver(([g]) => (gorunur = !!g?.isIntersecting));
    gozcu.observe(t);
    const giris = new IntersectionObserver(([g]) => {
      if (!g?.isIntersecting) return;
      iceride = true;
      etkinIcinHazirla();
      giris.disconnect();
    }, { threshold: 0.45 });
    giris.observe(t);

    islem.current = {
      sec: yurut,
      isik: (i, acik) => {
        durum[i]!.acik = acik;
        if (acik) durum[i]!.an = performance.now();
        sonHareket = performance.now();
      },
    };

    // Fare: üstünde gezerken oda bakışa göre döner, tutup çekince kayar.
    const kaydir = { basi: 0, yer: 0, hiz: 0, an: 0, surukle: false, tasindi: false };
    k.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = k.getBoundingClientRect();
      fareX = ((e.clientX - r.left) / r.width - 0.5) * 0.34;
      fareY = (0.5 - (e.clientY - r.top) / r.height) * 0.1;
      if (!kaydir.surukle) return;
      const d = e.clientX - kaydir.basi, sn = Math.max(1, e.timeStamp - kaydir.an);
      if (Math.abs(d) > 4) kaydir.tasindi = true;
      kaydir.hiz = kar(kaydir.hiz, (kaydir.yer - d - k.scrollLeft) / sn, 0.5);
      kaydir.an = e.timeStamp;
      k.scrollLeft = kaydir.yer - d;
    }, dinle);
    k.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button || (e.target as Element).closest("a,button,label,input")) return;
      e.preventDefault();
      Object.assign(kaydir, { basi: e.clientX, yer: k.scrollLeft, hiz: 0, an: e.timeStamp, surukle: true, tasindi: false });
      k.setPointerCapture(e.pointerId);
      k.dataset.tut = "";
    }, { signal: sil.signal });
    const birakinca = (e: PointerEvent) => {
      if (!kaydir.surukle) return;
      kaydir.surukle = false;
      if (e.timeStamp - kaydir.an > 70) kaydir.hiz = 0;
      const adim = paneller[1]!.offsetLeft - paneller[0]!.offsetLeft;
      const hedef = sikistir(Math.round((k.scrollLeft + kaydir.hiz * 220) / adim), 0, odalar.length - 1);
      k.scrollTo({ left: hedef * adim, behavior: "smooth" });
      setTimeout(() => delete k.dataset.tut, 520);
    };
    k.addEventListener("pointerup", birakinca, dinle);
    k.addEventListener("pointercancel", birakinca, dinle);
    // Yandaki karanlık odaya dokununca o odaya geçilir.
    k.addEventListener("click", (e) => {
      if ((e.target as Element).closest("a,button,label,input") || kaydir.tasindi) return;
      const i = paneller.findIndex((p) => e.clientX >= p.getBoundingClientRect().left && e.clientX < p.getBoundingClientRect().right);
      const adim = paneller[1]!.offsetLeft - paneller[0]!.offsetLeft;
      if (i >= 0 && Math.abs(i * adim - k.scrollLeft) > adim / 2) k.scrollTo({ left: i * adim, behavior: "smooth" });
    }, dinle);
    k.addEventListener("pointerleave", () => (fareX = fareY = 0), dinle);

    return () => {
      sil.abort();
      birak();
      clearTimeout(hazirlik);
      gozcu.disconnect();
      giris.disconnect();
      islem.current = null;
      paneller.forEach((p) => delete p.dataset.canli);
    };
  }, [az, sahneNo]);

  const git = (i: number) => {
    const k = kaydirici.current!, p = k.children as HTMLCollectionOf<HTMLElement>;
    k.scrollTo({ left: p[i]!.offsetLeft - p[0]!.offsetLeft, behavior: az ? "instant" : "smooth" });
  };
  const sec = (i: number, no: number) => {
    const eski = secimRef.current[i]!, yeni = secimRef.current.map((v, j) => (j === i ? no : v));
    secimRef.current = yeni;
    setSecim(yeni);
    islem.current?.sec(i, no, eski);
  };
  const isikDegistir = (i: number) => {
    const yeni = !isikRef.current[i];
    isikRef.current = isikRef.current.map((v, j) => (j === i ? yeni : v));
    setIsik(isikRef.current);
    islem.current?.isik(i, yeni);
  };

  /** Sahne yoksa malzeme değişimini hazır resimler gösterir. */
  const resimle = az || tuvalsiz || sahneNo % 2 === 1;

  return (
    <section ref={kutu} className={s.odalar} id="odalar" aria-labelledby="odalar-baslik">
      <h2 id="odalar-baslik" className="yalniz-okuyucu">
        {metin.odalar.baslik}
      </h2>
      <div className={s.adlar}>
        <div ref={serit} className={s.serit}>
          {odalar.map((o, i) => (
            <button key={o.id} type="button" className="buyuk" aria-current={i === Math.max(0, aktif) || undefined} onClick={() => git(i)}>
              {o.ad}
            </button>
          ))}
          <span ref={isikli} className={s.isikli} aria-hidden="true">
            {odalar.map((o) => (
              <span key={o.id} className="buyuk">
                {o.ad}
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className={s.sahne}>
        <canvas ref={tuval} className={s.tuval} aria-hidden="true" />
        <ul ref={kaydirici} className={s.kaydirici} tabIndex={0} aria-label="Odalar, yana kaydırın">
          {odalar.map((o, i) => {
            const no = secim[i]!, sahne = `${o.sahne}-${resimle ? no + 1 : 1}`;
            return (
              <li key={o.id} className={s.oda} data-kapali={!isik[i] || undefined} data-yanda={(aktif >= 0 && i !== aktif) || undefined}>
                <div className={s.gorsel}>
                  <Resim
                    key={sahne}
                    kare={{ ad: `${sahne}-dik`, ...DIK }}
                    sizes="100vw"
                    genis={{ kare: { ad: `${sahne}-yatay`, ...YATAY }, kosul: GENIS, sizes: "min(88vw, 1400px)" }}
                    alt={`${o.alt}. Malzeme: ${o.secenekler[no]!.ad.toLocaleLowerCase("tr")}.`}
                  />
                  <span className={`${s.konsept} konsept`}>{metin.konsept}</span>
                  <div className={s.eylem}>
                    <GorusmeBaglantisi konu={o.id} secim={`${o.id}-${no + 1}`} className="dugme">
                      {metin.odalar.istiyorum}
                      <span className="yalniz-okuyucu">{o.ad}</span>
                    </GorusmeBaglantisi>
                    <IsikAnahtari acik={isik[i]!} degistir={() => isikDegistir(i)} ad={`${o.ad} ışığı`} />
                  </div>
                </div>
                <fieldset className={s.malzeme}>
                  <legend className="yalniz-okuyucu">
                    {o.ad} için {metin.odalar.malzeme.toLocaleLowerCase("tr")}
                  </legend>
                  {o.secenekler.map((v, j) => (
                    <label key={v.ad} className={s.kare} data-bekliyor={bekleyen === `${i}-${j}` || undefined}>
                      <input type="radio" name={`malzeme-${o.id}`} value={j} checked={no === j} onChange={() => sec(i, j)} />
                      <Numune parca={v.parca} className={s.ornek!} />
                      <span className="yalniz-okuyucu">{v.ad}</span>
                    </label>
                  ))}
                  <span className={s.secilen} aria-hidden="true">
                    {o.secenekler.map((v, j) => (
                      <span key={v.ad} data-secili={no === j || undefined}>
                        {v.ad}
                      </span>
                    ))}
                  </span>
                </fieldset>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
