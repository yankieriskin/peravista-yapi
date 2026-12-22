"use client";

import { useEffect, useRef, useState } from "react";
import { metin } from "@/icerik/metin";
import { olcu } from "@/icerik/odalar";
import { acilisBitince, yaklasinca } from "@/lib/acilis";
import { gidis, kar, sikistir, Yay } from "@/lib/egri";
import { DIK, GENIS, kareYolu, YATAY, type Uzanti } from "@/lib/gorsel";
import { PerdeTuvali } from "@/lib/gl/perde";
import { useHareket } from "@/lib/hareket";
import { useSahneNo } from "@/lib/kancalar";
import { saate } from "@/lib/saat";
import { Resim } from "./Resim";
import s from "./OnceSonra.module.css";

const Kare = ({ no, alt, className }: { no: 0 | 1; alt: string; className?: string }) => (
  <Resim className={className} kare={{ ad: `degisim-${no}-dik`, ...DIK }} sizes="100vw" genis={{ kare: { ad: `degisim-${no}-yatay`, ...YATAY }, kosul: GENIS, sizes: "min(92vw, 1500px)" }} alt={alt} />
);

/** Parmak bu kadar (ms) kıpırdamadan durduysa bırakınca hız kalmaz */
const DURDU = 70;
/** Tanıtımdan önce perdenin yeri: ekranın dışında, bütün kare eski mutfak */
const BAS = 1.02;

/** Aynı mutfağın eski ve yeni hâli arasında, parmakla çekilen ışık perdesi. */
export function OnceSonra() {
  const kutu = useRef<HTMLDivElement>(null), tuval = useRef<HTMLCanvasElement>(null);
  const [deger, setDeger] = useState(50);
  const yerRef = useRef(new Yay(0.5, 0.5, 0.12)), tanitildi = useRef(false);
  const { az } = useHareket(), sahneNo = useSahneNo(tuval);

  useEffect(() => {
    const el = kutu.current!, t = tuval.current!, sil = new AbortController(), dinle = { signal: sil.signal } as const;
    const yer = yerRef.current;
    let pt: PerdeTuvali | null = null, sonSaat = 0, gorunur = false, sayac = 0, sonIs = 0, tanitim = -1, dokunuldu = false, surukle = -1, birak = () => {};

    const yaz = () => {
      const x = sikistir(yer.x, 0, 1);
      el.style.setProperty("--yer", `${(x * 100).toFixed(2)}%`);
      el.style.setProperty("--once", String(sikistir(x * 5 - 0.35, 0, 1)));
      el.style.setProperty("--sonra", String(sikistir((1 - x) * 5 - 0.35, 0, 1)));
    };
    const kare = (simdi: number) => {
      const aralik = simdi - sonSaat, dt = Math.min(aralik / 1000, 0.05);
      sonSaat = simdi;
      if (!gorunur) return;
      pt?.hiz.olc(aralik);
      if (tanitim >= 0) {
        // İlk görünüşte perde bir kez boydan boya geçer: önce eski mutfak, sonra yenisi, sonra ortada durur.
        tanitim += dt;
        const a = sikistir(tanitim / 1.25), b = sikistir((tanitim - 1.5) / 0.9);
        yer.otur(b > 0 ? kar(0.06, 0.46, gidis(b)) : kar(BAS, 0.06, gidis(a)));
        if (b >= 1) {
          tanitim = -1;
          setDeger(46);
          el.dataset.ipucu = "";
        }
        sonIs = simdi;
      } else if (!yer.ilerle(dt)) sonIs = simdi;
      yaz();
      if (!pt || (simdi - sonIs > 300 && sayac++ % 2)) return;
      const z = simdi / 1000;
      pt.ciz(sikistir(yer.x, -0.05, 1.05), [Math.sin(z * 0.24) * 0.03 + (yer.x - 0.5) * 0.24, Math.sin(z * 0.17) * 0.012, 0.03], simdi);
    };

    const oynat = az ? 0 : 1;
    // Perde sahneye eski mutfakla girer; gelince ışık yenisini açar. Hareket azaltılmışsa ortada bekler.
    if (!tanitildi.current) yer.otur(oynat ? BAS : 0.5);
    if (oynat) birak = saate(kare);
    else if (!tanitildi.current) el.dataset.ipucu = "";
    yaz();

    const gozcu = new IntersectionObserver(([g]) => (gorunur = !!g?.isIntersecting));
    gozcu.observe(el);
    const giris = new IntersectionObserver(([g]) => {
      if (!g?.isIntersecting) return;
      giris.disconnect();
      if (oynat && !dokunuldu && !tanitildi.current) tanitim = 0;
      tanitildi.current = true;
    }, { threshold: 0.55 });
    giris.observe(el);

    const tasi = (x: number, hemen: boolean) => {
      const r = el.getBoundingClientRect(), v = sikistir((x - r.left) / r.width, 0, 1);
      if (hemen || !oynat) yer.otur(v);
      else yer.hedef = v;
      if (!oynat) yaz();
      setDeger(Math.round(v * 100));
    };
    let bas = 0, basY = 0, sonX = 0, sonT = 0, hiz = 0;
    el.addEventListener("pointerdown", (e) => {
      if (surukle !== -1 || e.button) return;
      dokunuldu = true;
      tanitim = -1;
      delete el.dataset.ipucu;
      surukle = e.pointerId;
      bas = sonX = e.clientX;
      basY = e.clientY;
      sonT = e.timeStamp;
      hiz = 0;
      // Dokununca perde parmağa yayla gelir; sürüklemeye başlayınca parmağa yapışır.
      if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId);
    }, dinle);
    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== surukle) return;
      if (!el.hasPointerCapture(e.pointerId)) {
        if (Math.abs(e.clientX - bas) < 6 || Math.abs(e.clientX - bas) < Math.abs(e.clientY - basY)) return;
        el.setPointerCapture(e.pointerId);
      }
      const d = Math.max(1, e.timeStamp - sonT);
      hiz = kar(hiz, (e.clientX - sonX) / d, 0.4);
      sonX = e.clientX;
      sonT = e.timeStamp;
      tasi(e.clientX, Math.abs(yer.x - (e.clientX - el.getBoundingClientRect().left) / el.clientWidth) < 0.05);
    }, dinle);
    const birakinca = (e: PointerEvent) => {
      if (e.pointerId !== surukle) return;
      surukle = -1;
      if (e.type === "pointerup") {
        if (e.timeStamp - sonT > DURDU) hiz = 0;
        yer.v = (hiz * 1000) / el.clientWidth;
        tasi(e.clientX + (Math.abs(e.clientX - bas) < 6 ? 0 : hiz * 90), false);
      }
    };
    el.addEventListener("pointerup", birakinca, dinle);
    el.addEventListener("pointercancel", birakinca, dinle);

    void (async () => {
      if (!oynat || sahneNo % 2) return;
      await yaklasinca(el, "90% 0px", sil.signal);
      await acilisBitince();
      if (sil.signal.aborted) return;
      try {
        const [once, sonra] = el.querySelectorAll("img") as unknown as [HTMLImageElement, HTMLImageElement];
        const dik = !matchMedia(GENIS).matches, yon = dik ? "dik" : "yatay";
        sonra.loading = "eager";
        await sonra.decode();
        const u: Uzanti = sonra.currentSrc.endsWith(".webp") ? "webp" : "avif";
        const adresler = (no: 0 | 1) => {
          const yol = (tur: string, en: number) => kareYolu(`degisim-${no}-${yon}-${tur}`, en, u);
          return { arka: yol("arka", dik ? 540 : 840), kat: yol("kat", dik ? 1080 : 1680), derinlik: yol("derinlik", dik ? 360 : 560) };
        };
        const p = await PerdeTuvali.kur(t, olcu(`degisim-0-${yon}`), olcu(`degisim-1-${yon}`), [once, sonra], [adresler(0), adresler(1)]);
        if (!p || sil.signal.aborted) return;
        pt = p;
        pt.ciz(yer.x, [0, 0, 0.03], performance.now());
        el.dataset.canli = "";
      } catch {
        /* iki resim ve kesme çizgisi yerinde kalır */
      }
    })();

    return () => {
      sil.abort();
      birak();
      gozcu.disconnect();
      giris.disconnect();
      delete el.dataset.canli;
    };
  }, [az, sahneNo]);

  return (
    <section className={s.bolum} aria-labelledby="once-sonra">
      <div className={s.baslik}>
        <h2 id="once-sonra" className="yanar">
          {metin.onceSonra.baslik}
        </h2>
      </div>
      <div ref={kutu} className={s.kutu}>
        <Kare no={0} alt="Önce: krem kapaklı eski dolaplar, beyaz fayans, çizgili örtülü masa ve tavanda tek floresan" />
        <div className={s.yeni}>
          <Kare no={1} alt="Sonra: aynı yerde ceviz kapaklar, mermer tezgâhlı ada, önünde tabureler ve üç yuvarlak lamba" />
        </div>
        <canvas ref={tuval} className={s.tuval} aria-hidden="true" />
        <span className={`${s.etiket} ${s.once}`} aria-hidden="true">
          {metin.onceSonra.once}
        </span>
        <span className={`${s.etiket} ${s.sonra}`} aria-hidden="true">
          {metin.onceSonra.sonra}
        </span>
        <span className={s.tutamak} aria-hidden="true">
          <svg viewBox="0 0 44 44" width="44" height="44">
            <path d="M17.5 14.5 10 22l7.5 7.5" fill="none" stroke="#000" strokeWidth="2.4" />
            <path d="M26.5 14.5 34 22l-7.5 7.5" fill="none" stroke="#000" strokeWidth="2.4" />
          </svg>
          <span className={s.ipucu}>{metin.onceSonra.ipucu}</span>
        </span>
        <label className={s.ayar} data-js-gerek>
          <span className="yalniz-okuyucu">Işık perdesi: solda eski, sağda yeni mutfak</span>
          <input
            type="range"
            min={0}
            max={100}
            value={deger}
            aria-valuetext={`Yeni mutfağın yüzde ${100 - deger} kadarı görünüyor`}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDeger(v);
              delete kutu.current!.dataset.ipucu;
              yerRef.current.hedef = v / 100;
              if (az) {
                yerRef.current.otur(v / 100);
                kutu.current!.style.setProperty("--yer", `${v}%`);
              }
            }}
          />
        </label>
        <span className={`${s.konsept} konsept`}>{metin.konsept}</span>
      </div>
    </section>
  );
}
