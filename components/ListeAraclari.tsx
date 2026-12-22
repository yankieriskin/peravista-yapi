"use client";

import { useEffect, useRef, useState } from "react";
import type { HizmetTuru } from "@/icerik/hizmetler";
import { usePaylasimVar } from "@/lib/kancalar";
import { olay } from "@/lib/olay";
import s from "./ListeAraclari.module.css";

type Ozellik = { tur: HizmetTuru; baslik: string; metin: string; yazdir?: boolean };

export function ListeAraclari({ tur, baslik, metin, yazdir }: Ozellik) {
  const paylasimVar = usePaylasimVar();
  const [bildirim, setBildirim] = useState("");
  const [duzMetin, setDuzMetin] = useState(false);
  const alan = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!duzMetin) return;
    alan.current?.focus();
    alan.current?.select();
  }, [duzMetin]);

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      setDuzMetin(false);
      setBildirim("Beş soru kopyalandı.");
      olay("liste_kopyalama", tur);
    } catch {
      setBildirim("Tarayıcı kopyalamaya izin vermedi. Metni seçip kopyalayabilirsiniz.");
      setDuzMetin(true);
    }
  };
  const paylas = async () => {
    try {
      await navigator.share({ title: baslik, text: metin });
      olay("liste_paylasma", tur);
    } catch (hata) {
      // Ziyaretçi vazgeçtiyse sessiz kal.
      if (hata instanceof DOMException && hata.name === "AbortError") return;
      setBildirim("Paylaşım açılamadı. Metni seçip kopyalayabilirsiniz.");
      setDuzMetin(true);
    }
  };

  return (
    <div className={s.araclar} data-js-gerek data-yazdirma="gizle">
      <div className={s.dugmeler}>
        <button type="button" className={s.ana} onClick={kopyala}>
          5 soruyu kopyala
        </button>
        {paylasimVar && (
          <button type="button" onClick={paylas}>
            Paylaş
          </button>
        )}
        {yazdir && (
          <button type="button" onClick={() => window.print()}>
            Yazdır
          </button>
        )}
      </div>
      <p role="status" className={s.bildirim}>
        {bildirim}
      </p>
      {duzMetin && (
        <textarea ref={alan} className={s.metin} readOnly rows={metin.split("\n").length + 2} value={metin} aria-label="Beş soru, düz metin" />
      )}
    </div>
  );
}
