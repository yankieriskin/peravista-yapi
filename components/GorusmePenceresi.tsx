"use client";

import { useEffect, useRef, useState } from "react";
import { kurum } from "@/icerik/kurum";
import { metin } from "@/icerik/metin";
import { acilisBitince } from "@/lib/acilis";
import { sikistir, Yay } from "@/lib/egri";
import { pencereyiBagla, type Istek } from "@/lib/gorusme/ac";
import type { FormDurumu } from "@/lib/gorusme/tipler";
import { hareketAz } from "@/lib/hareket";
import { olay } from "@/lib/olay";
import { saate } from "@/lib/saat";
import { SUNUCUSUZ } from "@/lib/yol";
import { FormAlanlari } from "./FormAlanlari";
import { FormOnizleme } from "./FormOnizleme";
import { GorusmeFormu } from "./GorusmeFormu";
import s from "./GorusmePenceresi.module.css";

const KANCA = "#gorusme";
const YANDAN = "(min-width: 800px)";
const kapaliForm: FormDurumu = { hazir: false, aydinlatma: [] };

/** Telefonda alttan, geniş ekranda sağdan yayla gelen görüşme penceresi. Parmakla itilince, geri tuşuyla ya da Esc ile kapanır. */
export function GorusmePenceresi() {
  const kutu = useRef<HTMLDialogElement>(null), levha = useRef<HTMLDivElement>(null), perde = useRef<HTMLDivElement>(null), icerik = useRef<HTMLDivElement>(null);
  /** İlk açılışa kadar boş: sayfada ikinci bir form durmaz */
  const [istek, setIstek] = useState<Istek | null>(null);
  const [form, setForm] = useState<FormDurumu | "bekliyor" | "olmadi">(SUNUCUSUZ ? kapaliForm : "bekliyor");
  const [kisi, setKisi] = useState({ telefon: "", ad: "" });
  const kapatRef = useRef<() => void>(() => {}), sorRef = useRef<() => void>(() => {});

  useEffect(() => {
    const d = kutu.current!, l = levha.current!, p = perde.current!, sil = new AbortController(), dinle = { signal: sil.signal } as const;
    const yay = new Yay(1, 0.44);
    let birak: (() => void) | null = null, son = 0, kapaniyor = false, itildi = false, sonIstek: Istek = { konu: "daire" };

    const yandan = () => matchMedia(YANDAN).matches;
    const boy = () => (yandan() ? l.offsetWidth : l.offsetHeight) || 1;
    const yaz = () => {
      const v = Math.max(yay.x, -0.04) * 100;
      l.style.transform = yandan() ? `translate3d(${v.toFixed(3)}%,0,0)` : `translate3d(0,${v.toFixed(3)}%,0)`;
      p.style.opacity = String(sikistir(1 - yay.x));
    };
    const bitir = () => {
      birak?.();
      birak = null;
      if (!kapaniyor) return;
      kapaniyor = false;
      d.close();
      if (itildi) {
        itildi = false;
        history.back();
      }
    };
    const oynat = () => {
      if (hareketAz()) {
        yay.otur(yay.hedef);
        yaz();
        bitir();
        return;
      }
      if (birak) return;
      son = performance.now();
      birak = saate((simdi) => {
        const durdu = yay.ilerle((simdi - son) / 1000, 0.0008);
        son = simdi;
        yaz();
        if (durdu || (kapaniyor && yay.x > 0.995)) bitir();
      });
    };
    // Form açık mı? Açılış bitince sorulur; yanıt gelmezse pencere her açıldığında yeniden denenir.
    let soruldu = SUNUCUSUZ;
    const sor = () => {
      if (soruldu) return;
      soruldu = true;
      setForm("bekliyor");
      fetch("/api/gorusme", { signal: sil.signal })
        .then((y) => (y.ok ? (y.json() as Promise<FormDurumu>) : Promise.reject(new Error("form"))))
        .then(setForm)
        .catch(() => {
          if (sil.signal.aborted) return;
          soruldu = false;
          setForm("olmadi");
        });
    };
    sorRef.current = sor;
    void acilisBitince().then(() => sil.signal.aborted || sor());

    const ac = (i: Istek, adresiYaz = true) => {
      sonIstek = i;
      setIstek(i);
      sor();
      olay("pencere_acildi", i.konu);
      kapaniyor = false;
      if (!d.open) {
        yay.otur(1);
        d.showModal();
        yaz();
        if (adresiYaz) history.pushState(null, "", KANCA);
        itildi = true;
      }
      yay.hedef = 0;
      oynat();
    };
    const kapat = () => {
      if (!d.open || kapaniyor) return;
      kapaniyor = true;
      yay.hedef = 1.02;
      oynat();
    };
    kapatRef.current = kapat;

    const cozul = pencereyiBagla(ac);
    if (location.hash === KANCA) {
      history.replaceState(null, "", location.pathname + location.search);
      ac(sonIstek);
    }
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      kapat();
    }, dinle);
    addEventListener("popstate", () => {
      if (location.hash === KANCA) {
        // İleri tuşu: adres pencereyi gösteriyorsa pencere de açılır.
        if (!d.open) ac(sonIstek, false);
        return;
      }
      if (!d.open) return;
      itildi = false;
      kapat();
    }, dinle);

    // Sürükleme: içerik ekrana sığıyorsa her yerinden, sığmıyorsa üst kısmından tutulur.
    let no = -1, bas = 0, dik = 0, sonY = 0, sonT = 0, hiz = 0, tuttu = false;
    const kon = (e: PointerEvent) => (yandan() ? e.clientX : e.clientY);
    l.addEventListener("pointerdown", (e) => {
      if (no !== -1 || kapaniyor || e.button) return;
      const c = icerik.current!, sigiyor = c.scrollHeight <= c.clientHeight + 1;
      if (!sigiyor && c.contains(e.target as Node)) return;
      if (e.pointerType === "mouse" && (e.target as Element).closest("input,label,button,a,summary")) return;
      no = e.pointerId;
      bas = sonY = kon(e);
      dik = yandan() ? e.clientY : e.clientX;
      sonT = e.timeStamp;
      hiz = 0;
      tuttu = false;
    }, dinle);
    l.addEventListener("pointermove", (e) => {
      if (e.pointerId !== no) return;
      const y = kon(e), yol = y - bas, sn = Math.max(1, e.timeStamp - sonT);
      if (!tuttu) {
        if (Math.abs(yol) < 7 || Math.abs(yol) < Math.abs((yandan() ? e.clientY : e.clientX) - dik)) return;
        tuttu = true;
        bas = y;
        l.setPointerCapture(e.pointerId);
        birak?.();
        birak = null;
        return;
      }
      hiz = hiz * 0.6 + ((y - sonY) / sn) * 0.4;
      sonY = y;
      sonT = e.timeStamp;
      const o = (y - bas) / boy();
      yay.otur(o > 0 ? o : -0.04 * (1 - Math.exp(o * 6)));
      yaz();
    }, dinle);
    const birakinca = (e: PointerEvent) => {
      if (e.pointerId !== no) return;
      no = -1;
      if (!tuttu) return;
      if (e.timeStamp - sonT > 70) hiz = 0; // durup sonra bırakıldı
      yay.v = (hiz * 1000) / boy();
      // Parmağın hızı pencereyi nereye götürürdü? Üçte bir aşağıya varıyorsa kapanır.
      if (e.type === "pointerup" && (hiz > 0.45 || yay.x + yay.v * 0.35 > 0.32)) kapat();
      else {
        yay.hedef = 0;
        oynat();
      }
    };
    l.addEventListener("pointerup", birakinca, dinle);
    l.addEventListener("pointercancel", birakinca, dinle);

    // Klavye açılınca pencere görünen alanın üstünde kalır.
    const vv = window.visualViewport;
    const klavye = () => {
      if (!vv) return;
      d.style.setProperty("--alt", `${Math.max(0, innerHeight - vv.height - vv.offsetTop)}px`);
      d.style.setProperty("--gorunen", `${vv.height}px`);
    };
    vv?.addEventListener("resize", klavye, dinle);
    vv?.addEventListener("scroll", klavye, dinle);

    return () => {
      sil.abort();
      cozul();
      birak?.();
      if (d.open) d.close();
    };
  }, []);

  const anahtar = `${istek?.konu}-${istek?.secim ?? ""}`, kapat = () => kapatRef.current();
  return (
    <dialog ref={kutu} className={s.pencere} aria-labelledby="gorusme-baslik">
      <div ref={perde} className={s.perde} onClick={kapat} />
      <div ref={levha} className={s.levha}>
        <div className={s.ust}>
          <span className={s.tutamak} aria-hidden="true" />
          <h2 id="gorusme-baslik" tabIndex={-1} autoFocus>
            {metin.gorusme}
          </h2>
          <button type="button" className={s.kapat} aria-label="Kapat" onClick={kapat}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <div ref={icerik} className={s.icerik}>
          {(kurum.telefon || kurum.whatsapp) && (
            <p className={s.kanallar}>
              {kurum.telefon && <a href={`tel:${kurum.telefon}`}>{kurum.telefon}</a>}
              {kurum.whatsapp && (
                <a href={`https://wa.me/${kurum.whatsapp}?text=${encodeURIComponent(metin.whatsapp)}`} rel="noopener noreferrer" target="_blank">
                  WhatsApp’tan yazın
                </a>
              )}
            </p>
          )}
          {!istek ? null : form === "bekliyor" ? (
            <FormAlanlari on="bekleyen" degerler={{ konu: istek.konu, telefon: "", ad: "" }} secim={istek.secim} kapali />
          ) : form === "olmadi" ? (
            <div className={s.olmadi} role="alert">
              <p>{metin.formOlmadi}</p>
              <button type="button" className="dugme" onClick={() => sorRef.current()}>
                Tekrar dene
              </button>
            </div>
          ) : form.hazir ? (
            <GorusmeFormu key={anahtar} konu={istek.konu} secim={istek.secim} kisi={kisi} kisiDegisti={setKisi} aydinlatma={form.aydinlatma} kapat={kapat} />
          ) : (
            <FormOnizleme key={anahtar} konu={istek.konu} secim={istek.secim} kapat={kapat} />
          )}
        </div>
      </div>
    </dialog>
  );
}
