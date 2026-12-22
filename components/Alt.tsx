import Link from "next/link";
import { kurum } from "@/icerik/kurum";
import { HareketDugmesi } from "./HareketDugmesi";
import { Imza } from "./Imza";
import type { MenuOgesi } from "./Ust";
import s from "./Alt.module.css";

/** Yalnız doğrulanmış şirket bilgisi basılır; boş alanlar hiç görünmez. */
export function Alt({ menu }: { menu: readonly MenuOgesi[] }) {
  return (
    <footer className={`izgara ${s.alt}`} data-yazdirma="gizle">
      <div className={s.kimlik}>
        <Imza />
        <p>
          Kat karşılığı inşaat, daire içi tadilat ve kentsel dönüşüm.
          <br />
          Sitedeki yapı ve daire görselleri konsept çalışmasıdır.
        </p>
        {(kurum.ticariUnvan || kurum.adres || kurum.telefon || kurum.eposta) && (
          <address className={s.adres}>
            {kurum.ticariUnvan && <span>{kurum.ticariUnvan}</span>}
            {kurum.adres && <span>{kurum.adres}</span>}
            {kurum.telefon && <a href={`tel:${kurum.telefon}`}>{kurum.telefon}</a>}
            {kurum.eposta && <a href={`mailto:${kurum.eposta}`}>{kurum.eposta}</a>}
          </address>
        )}
      </div>
      <nav aria-label="Alt menü" className={s.menu}>
        <ul>
          {menu.map((m) => (
            <li key={m.yol}>
              <Link href={m.yol}>{m.ad}</Link>
            </li>
          ))}
          <li>
            <Link href="/iletisim">Ön görüşme</Link>
          </li>
        </ul>
      </nav>
      <div className={s.tercih}>
        <HareketDugmesi />
      </div>
    </footer>
  );
}
