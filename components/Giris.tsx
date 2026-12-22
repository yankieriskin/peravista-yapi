"use client";

import { useEffect, useRef, useState } from "react";
import { metin } from "@/icerik/metin";
import { gidis, kar, sikistir, Yay, yumusak } from "@/lib/egri";
import { GirisTuvali, type GirisAni } from "@/lib/gl/giris";
import { salon, type Uzanti } from "@/lib/gorsel";
import { useHareket } from "@/lib/hareket";
import { useSahneNo } from "@/lib/kancalar";
import { saate } from "@/lib/saat";
import { GorusmeBaglantisi } from "./GorusmeBaglantisi";
import { IsikAnahtari } from "./IsikAnahtari";
import { KalanOda, TamKare } from "./KalanOda";
import { Isaret } from "./Logo";
import { Resim } from "./Resim";
import s from "./Giris.module.css";

/** Uçuşun süresi (sn): geri çekilme, tavana gidiş, sönme */
const UCUS = 0.98, SONME = 0.09;
/** Ekran kartı bu ana dek hazır değilse (sayfanın açılışından beri, ms) hazır resim yakılır. */
const SON_AN = 2000;
const kok = () => document.documentElement;

/** Lambanın yanarken bir kez titremesi */
const titre = (t: number) => (t < 0.05 ? 0.9 : t < 0.1 ? 0.35 : t < 0.22 ? kar(0.35, 1, (t - 0.1) / 0.12) : 1);

export function Giris() {
  const kutu = useRef<HTMLElement>(null), tuval = useRef<HTMLCanvasElement>(null), isaret = useRef<SVGSVGElement>(null), resim = useRef<HTMLImageElement>(null);
  const [acik, setAcik] = useState(true);
  const isik = useRef({ acik: true, an: 0 });
  const { az } = useHareket(), sahneNo = useSahneNo(tuval);

  const degistir = () => {
    // Açılış sürerken lamba daha yanmamıştır ve anahtar “Işığı yak” der: dokunuş açılışı hızlandırır, ışığı söndürmez.
    if (kok().dataset.giris === "") return;
    const yeni = !isik.current.acik;
    isik.current = { acik: yeni, an: performance.now() };
    setAcik(yeni);
  };

  useEffect(() => {
    const el = kutu.current!, t = tuval.current!, sv = isaret.current!;
    if (sahneNo % 2) delete kok().dataset.giris;
    if (az || sahneNo % 2) return;
    let bitti = false, gt: GirisTuvali | null = null, birak = () => {};
    const sil = new AbortController(), dinle = { signal: sil.signal, passive: true } as const;
    const acilis = kok().dataset.giris === "";

    // Açılış: işaret önce CSS ile çizilir, ekran kartı hazır olunca aynı yerden uçar.
    let ucusBasi = 0, yanmaBasi = 0, hizli = 1, gorunur = true, sonSaat = 0, sayac = 0, lambaAlani = { x0: 0, x1: 0, y0: 0, y1: 0 };
    const goz = { x: new Yay(0, 0.9), y: new Yay(0, 0.9) };
    const n: GirisAni = { cizim: [1, 1], ucus: 1, yer: { x: 0, y: 0, birim: 1 }, duz: 0, yan: 1, alaca: 1, dalga: 9, lamba: 1, diger: 1, goz: [0, 0, 0], zaman: 0 };

    const hizlandir = () => (hizli = 6);
    const yazilariYak = () => {
      if (kok().dataset.giris !== undefined) delete kok().dataset.giris;
    };

    const isikDurumu = (simdi: number) => {
      // an sıfırsa anahtara hiç basılmamıştır: oda çoktan yanıktır, lamba titremez.
      const d = isik.current.an ? (simdi - isik.current.an) / 1000 : 9, ac = isik.current.acik;
      if (yanmaBasi) return;
      if (ac) {
        const f = titre(d);
        n.yan = n.lamba = f;
        n.dalga = d;
        n.diger = 1;
      } else {
        const f = Math.exp(-d * 16);
        n.yan = n.lamba = n.diger = f;
        n.dalga = 9;
      }
    };

    let ilerleme = 0;
    const kare = (simdi: number) => {
      const aralik = simdi - sonSaat, dt = Math.min(aralik / 1000, 0.05);
      sonSaat = simdi;
      if (!gt || !gorunur) return;
      gt.hiz.olc(aralik);
      n.zaman = simdi / 1000;
      // Lamba yanar yanmaz anahtara basıldıysa açılış orada biter.
      if (isik.current.an) ucusBasi = yanmaBasi = 0;
      const oynuyor = ucusBasi > 0;
      if (oynuyor) {
        ilerleme += dt * hizli;
        const u = ilerleme / UCUS, son = ilerleme - UCUS;
        // Fırlamadan önce izleyiciye doğru biraz gelir.
        const geri = 0.19;
        n.ucus = u < geri ? -0.07 * Math.sin((Math.PI / 2) * (u / geri)) : u < 1 ? kar(-0.07, 1, gidis((u - geri) / (1 - geri))) : 1;
        n.duz = 1 - yumusak(0.6, 0.94, u);
        n.alaca = yumusak(0.38, 1, u);
        if (son < 0) {
          n.yan = 0.4 * yumusak(0.5, 0.8, u);
          n.lamba = n.diger = 0;
        } else if (son < SONME) {
          n.yan = 0.4 * (1 - son / SONME);
        } else {
          const d = son - SONME;
          n.dalga = d;
          n.lamba = n.yan = titre(d);
          n.diger = 1;
          if (d > 0.12) yazilariYak();
          if (d > 1.4) ucusBasi = yanmaBasi = 0;
        }
      } else isikDurumu(simdi);

      // Göz birkaç santim süzülür; sayfa kayarken lambaya doğru bakar.
      const kay = sikistir(scrollY / (el.clientHeight || 1));
      const z = simdi / 1000;
      const dur = goz.x.ilerle(dt) && goz.y.ilerle(dt);
      n.goz = [Math.sin(z * 0.23) * 0.03 + goz.x.x, Math.sin(z * 0.17 + 1) * 0.014 + goz.y.x - kay * 0.34, kay * 0.25];

      // Kimse dokunmuyorsa iki karede bir çizmek yeter.
      const sakin = !oynuyor && dur && kay === sonKay && simdi - isik.current.an > 1500;
      sonKay = kay;
      if (sakin && sayac++ % 2) return;
      gt.ciz(n);
    };
    let sonKay = -1;

    const gozcu = new IntersectionObserver(([k]) => (gorunur = !!k?.isIntersecting));
    gozcu.observe(el);

    const lambayiYerlestir = () => {
      if (!gt) return;
      const k = gt.lambaKutusu(), W = el.clientWidth, H = t.clientHeight, y = t.offsetTop;
      lambaAlani = { x0: k.x0 * W, x1: k.x1 * W, y0: y + k.y0 * H, y1: y + k.y1 * H };
    };
    const lambada = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      return x > lambaAlani.x0 && x < lambaAlani.x1 && y > lambaAlani.y0 && y < lambaAlani.y1;
    };

    const basla = async () => {
      const bicim: Uzanti = resim.current?.currentSrc.endsWith(".webp") ? "webp" : "avif";
      const kurulum = GirisTuvali.kur(t, bicim);
      if (acilis) {
        const cizgi = Promise.all(sv.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})));
        const sure = new Promise<null>((r) => setTimeout(() => r(null), Math.max(0, SON_AN - performance.now())));
        const hazir = await Promise.race([kurulum, sure]);
        await cizgi;
        if (bitti) return;
        if (hazir) {
          gt = hazir;
          const r = sv.getBoundingClientRect(), b = t.getBoundingClientRect();
          n.yer = { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top, birim: r.width / 474 };
          Object.assign(n, { ucus: 0, duz: 1, yan: 0, alaca: 0, dalga: 0, lamba: 0, diger: 0 });
          gt.ciz(n);
          el.dataset.sahne = "acilis";
          ucusBasi = yanmaBasi = 1;
        } else {
          // Yavaş bağlantı: oda hazır resimle yanar, ekran kartı sonra sessizce devralır.
          await resim.current?.decode().catch(() => {});
          if (bitti) return;
          if (kok().dataset.giris === "") {
            kok().dataset.giris = "yan";
            setTimeout(yazilariYak, 1000);
          }
        }
      }
      gt ??= await kurulum;
      if (bitti || !gt) return;
      lambayiYerlestir();
      if (!ucusBasi) {
        // Hazır resim lambasından yanarken tuval araya girmez.
        await Promise.all(el.querySelector("[data-tam]")!.getAnimations().map((a) => a.finished.catch(() => {})));
        if (bitti) return;
        isikDurumu(performance.now());
        gt.ciz(n);
        el.dataset.sahne = "canli";
      }
      birak = saate(kare);
    };
    void basla();

    for (const olay of ["pointerdown", "wheel", "keydown", "touchmove"]) addEventListener(olay, hizlandir, dinle);
    addEventListener("resize", lambayiYerlestir, dinle);
    el.addEventListener("click", (e) => {
      if (!(e.target as Element).closest("a,button") && lambada(e)) degistir();
    }, dinle);
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      goz.x.hedef = (e.clientX / innerWidth - 0.5) * 0.3;
      goz.y.hedef = (0.5 - e.clientY / innerHeight) * 0.12;
      el.style.cursor = lambada(e) ? "pointer" : "";
    }, dinle);
    el.addEventListener("pointerleave", () => (goz.x.hedef = goz.y.hedef = 0), dinle);

    return () => {
      bitti = true;
      sil.abort();
      gozcu.disconnect();
      birak();
      delete el.dataset.sahne;
    };
  }, [az, sahneNo]);

  return (
    <section ref={kutu} className={s.giris} data-acik={acik} aria-labelledby="baslik" data-tepe>
      <KalanOda className={s.oda}>
        <TamKare className={s.resim}>
          <Resim
            ref={resim}
            {...salon()}
            oncelikli
            alt="Akşam ışığında salon. Tavanda PeraVista işareti biçiminde büyük bir lamba yanıyor; altında krem kanepe, turuncu koltuk ve pencerede şehir ışıkları."
          />
        </TamKare>
        <canvas ref={tuval} className={s.tuval} aria-hidden="true" />
        <div className={s.perde} aria-hidden="true" />
      </KalanOda>
      {/* Lambanın ekrandaki payı: buradan çıkınca aynı işaret üst çubukta çizilir (Ust.tsx) */}
      <span className={s.lambaPayi} data-lamba-payi aria-hidden="true" />
      <Isaret ref={isaret} kimlik="giris" cizilen className={s.isaret} />
      <p className={`${s.konsept} konsept yanar`} data-gecis="konsept">{metin.konsept}</p>
      <div className={s.yazi} data-gecis="yazi-ana">
        <h1 id="baslik" className="yanar">
          Daire içi <br />
          tasarım
        </h1>
        <p className={`${s.alt} yanar`}>{metin.alt}</p>
        <div className={`${s.dugmeler} yanar`}>
          <GorusmeBaglantisi>{metin.gorusme}</GorusmeBaglantisi>
          <IsikAnahtari acik={acik} degistir={degistir} />
        </div>
      </div>
    </section>
  );
}
