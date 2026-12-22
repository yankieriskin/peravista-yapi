"use client";

import { useRef, useState } from "react";
import { mesajlar, type FormDegerleri, type Konu } from "@/lib/gorusme/tipler";
import { sekmeTuslari } from "@/lib/kancalar";
import { FormAlanlari } from "./FormAlanlari";
import { Alindi, Gonder } from "./GorusmeFormu";
import s from "./GorusmeFormu.module.css";

const ornekVeri = (konu: Konu): FormDegerleri => ({ konu, telefon: "0500 000 00 00", ad: "Örnek Kişi", yer: "Örnek ilçe" });
const ekranlar = ["Dolu form", "Eksik telefon", "Gönderiliyor", "Ulaşmadı", "Alındı"] as const;

/** Teslim kanalı ya da onaylı metin yokken: alanlar kapalıdır, veri alınmaz. Örnek akış yalnız yapay veriyle çizilir. */
export function FormOnizleme({ konu }: { konu: Konu }) {
  const [ornek, setOrnek] = useState(false);
  const [ekran, setEkran] = useState(0);
  const bolum = useRef<HTMLDivElement>(null);
  const veri = ornekVeri(konu);

  return (
    <div className={s.form}>
      <div className={s.onizleme}>
        <p>
          <strong>Önizleme · Bu form veri göndermiyor.</strong>
        </p>
        <button
          type="button"
          aria-expanded={ornek}
          aria-controls="ornek-akis"
          data-js-gerek
          onClick={() => {
            setOrnek(!ornek);
            if (!ornek) requestAnimationFrame(() => bolum.current?.focus());
          }}
        >
          {ornek ? "Örneği kapat" : "Örnek akışı gör"}
        </button>
      </div>

      {ornek ? (
        <div id="ornek-akis" ref={bolum} tabIndex={-1} role="region" aria-label="Örnek akış, yapay veriyle" className={s.ornek}>
          <div role="tablist" aria-label="Örnek ekranlar" className={s.ekranlar}>
            {ekranlar.map((e, i) => (
              <button
                key={e}
                type="button"
                role="tab"
                id={`ornek-sekme-${i}`}
                aria-selected={i === ekran}
                aria-controls="ornek-panel"
                tabIndex={i === ekran ? 0 : -1}
                onClick={() => setEkran(i)}
                onKeyDown={(k) => sekmeTuslari(k, i, ekranlar.length, setEkran)}
              >
                {e}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="ornek-panel" aria-labelledby={`ornek-sekme-${ekran}`}>
            <p className={s.damga}>Örnek ekran. Bilgiler yapaydır, hiçbir talep gönderilmedi.</p>
            {ekran === 4 ? (
              <Alindi ornek />
            ) : (
              <>
                <FormAlanlari
                  on="ornek"
                  degerler={ekran === 1 ? { ...veri, telefon: "0500 00" } : veri}
                  hatalar={ekran === 1 ? { telefon: mesajlar.telefonHatali } : {}}
                  kapali
                />
                <Gonder ornek gidiyor={ekran === 2} mesaj={ekran === 3 ? mesajlar.dogrulanamadi : ""} />
              </>
            )}
          </div>
        </div>
      ) : (
        <>
          <FormAlanlari on="gorusme" degerler={{ konu, telefon: "", ad: "", yer: "" }} kapali />
          <Gonder ornek gidiyor={false} mesaj="" />
          <p className={s.not}>Bu formda tapu ya da ada-parsel bilgisi istemiyoruz.</p>
        </>
      )}
    </div>
  );
}
