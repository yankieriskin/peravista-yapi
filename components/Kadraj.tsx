import type { ReactNode, Ref } from "react";
import s from "./Bina.module.css";

/** Akşam karesinin penceresi. Kadraj CSS’te hesaplanır: üst öğe --ox, --oy (odak, 0–1) ve --buyut verir. */
export function Kadraj({ className = "", kadrajRef, serit, children }: { className?: string; kadrajRef?: Ref<HTMLDivElement>; serit?: boolean; children: ReactNode }) {
  return (
    <div className={`${s.pencere} ${className}`}>
      <div ref={kadrajRef} className={s.kadraj} data-serit={serit || undefined}>
        {children}
      </div>
    </div>
  );
}
