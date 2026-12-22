"use client";

import { useState } from "react";
import { metin } from "@/icerik/metin";
import { mesajlar, type FormDegerleri, type Konu } from "@/lib/gorusme/tipler";
import { hareketAz } from "@/lib/hareket";
import { sekmeTuslari } from "@/lib/kancalar";
import { FormAlanlari } from "./FormAlanlari";
import { Alindi, Gonder, TapuNotu, useKonuIsigi } from "./GorusmeFormu";
import s from "./GorusmeFormu.module.css";

const ekranlar = ["Dolu form", "Eksik telefon", "Gönderiliyor", "Ulaşmadı", "Alındı"] as const;

/** Teslim kanalı ya da onaylı metin yokken: yazı alanları kapalıdır, veri alınmaz. Örnek akış yalnız yapay veriyle çizilir. */
export function FormOnizleme({ konu: ilkKonu, secim, kapat }: { konu: Konu; secim?: string; kapat?: () => void }) {
  const [konu, setKonu] = useState(ilkKonu);
  const [ornek, setOrnek] = useState(false);
  const [ekran, setEkran] = useState(0);
  const [denendi, setDenendi] = useState(false);
  useKonuIsigi(konu);
  // Örnek akışta düğme sıradaki örneği gösterir; önizlemede gönderim olmadığını söyler.
  const dene = () => (ornek ? setEkran(2) : setDenendi(true));
  const veri: FormDegerleri = ornek ? { konu, telefon: ekran === 1 ? "0500 00" : "0500 000 00 00", ad: "Örnek Kişi" } : { konu, telefon: "", ad: "" };

  return (
    <div className={s.form}>
      <div className={s.onizleme}>
        <p>{metin.form.onizleme}</p>
        <button type="button" className="baglanti" aria-expanded={ornek} data-js-gerek onClick={() => {
            setOrnek(!ornek);
            setDenendi(false);
          }}>
          {ornek ? "Örneği kapat" : "Örnek akışı gör"}
        </button>
      </div>
      {ornek && (
        <div role="tablist" aria-label="Örnek ekranlar, bilgiler yapaydır" className={s.ekranlar}>
          {ekranlar.map((e, i) => (
            <button
              key={e}
              type="button"
              role="tab"
              id={`ornek-sekme-${i}`}
              aria-selected={i === ekran}
              aria-controls="ornek-panel"
              tabIndex={i === ekran ? 0 : -1}
              onClick={(e) => {
                setEkran(i);
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: hareketAz() ? "auto" : "smooth" });
              }}
              onKeyDown={(k) => sekmeTuslari(k, i, ekranlar.length, setEkran)}
            >
              {e}
            </button>
          ))}
        </div>
      )}
      <div {...(ornek && { role: "tabpanel", id: "ornek-panel", "aria-labelledby": `ornek-sekme-${ekran}` })}>
        {ornek && ekran === 4 ? (
          <Alindi kapat={kapat} />
        ) : (
          <>
            <FormAlanlari on="onizleme" degerler={veri} secim={secim} hatalar={ornek && ekran === 1 ? { telefon: mesajlar.telefonEksik } : {}} kapali kapaliyaDokununca={dene} degistir={(d) => d.konu && setKonu(d.konu)} />
            <Gonder onizle={dene} bilgi={denendi ? metin.form.denenince : ""} gidiyor={ornek && ekran === 2} mesaj={ornek && ekran === 3 ? mesajlar.dogrulanamadi : ""} />
            <TapuNotu konu={konu} />
          </>
        )}
      </div>
    </div>
  );
}
