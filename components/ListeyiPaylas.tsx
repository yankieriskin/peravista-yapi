"use client";

import type { HizmetTuru } from "@/icerik/hizmetler";
import { olay } from "@/lib/olay";
import { Ok } from "./Ok";

/** Cihaz paylaşımı destekliyorsa paylaşım ekranını açar; yoksa (ve betiksiz) kopyalama düğmesinin olduğu listeye iner. */
export function ListeyiPaylas({ tur, baslik, metin, ad }: { tur: HizmetTuru; baslik: string; metin: string; ad: string }) {
  return (
    <a
      href="#liste"
      className="metin-baglanti"
      onClick={async (e) => {
        if (typeof navigator.share !== "function") return;
        e.preventDefault();
        try {
          await navigator.share({ title: baslik, text: metin });
          olay("liste_paylasma", tur);
        } catch (hata) {
          if (hata instanceof DOMException && hata.name === "AbortError") return;
          document.getElementById("liste")?.scrollIntoView();
        }
      }}
    >
      {ad}
      <Ok yon="asagi" />
    </a>
  );
}
