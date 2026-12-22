import { metin } from "@/icerik/metin";
import s from "./IsikAnahtari.module.css";

/** Duvardaki ışık anahtarı. `ad` verilmezse yanında ne yapacağı yazar: “Işığı kapat”, “Işığı yak”. */
export function IsikAnahtari({ acik, degistir, className = "", ad }: { acik: boolean; degistir: () => void; className?: string; ad?: string }) {
  return (
    <button type="button" {...(ad && { role: "switch", "aria-checked": acik, "aria-label": ad })} data-acik={acik} className={`${s.anahtar} ${className}`} onClick={degistir} data-js-gerek>
      <span className={s.plaka} aria-hidden="true">
        <span className={s.tus} />
      </span>
      {!ad && (
        <span className={s.yazi}>
          <span aria-hidden={!acik}>{metin.isik.kapat}</span>
          <span aria-hidden={acik}>{metin.isik.yak}</span>
        </span>
      )}
    </button>
  );
}
