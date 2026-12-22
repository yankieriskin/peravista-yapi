import type { SikSorulan } from "@/icerik/sik-sorulanlar";
import s from "./SikSorulanlar.module.css";

/** Yerel details/summary: betik olmadan da açılır. */
export function SikSorulanlar({ sorular }: { sorular: readonly SikSorulan[] }) {
  return (
    <div className={s.liste}>
      {sorular.map((q) => (
        <details key={q.id} className={s.oge}>
          <summary>
            <h3>{q.soru}</h3>
            <span className={s.arti} aria-hidden="true" />
          </summary>
          <p>{q.yanit}</p>
        </details>
      ))}
    </div>
  );
}
