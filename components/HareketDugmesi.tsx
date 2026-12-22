"use client";

import { hareketiAyarla, useHareket } from "@/lib/hareket";
import s from "./HareketDugmesi.module.css";

export function HareketDugmesi() {
  const { az, cihaz } = useHareket();
  return (
    <button
      type="button"
      className={s.dugme}
      aria-pressed={az}
      aria-disabled={cihaz || undefined}
      data-js-gerek
      onClick={() => {
        if (!cihaz) hareketiAyarla(!az);
      }}
    >
      <span className={s.kutu} aria-hidden="true" />
      Hareketi azalt
      {cihaz && <span className={s.not}>cihaz ayarınızdan açık</span>}
    </button>
  );
}
