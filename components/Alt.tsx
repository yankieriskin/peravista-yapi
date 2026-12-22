import { kurum } from "@/icerik/kurum";
import { metin } from "@/icerik/metin";
import { HareketDugmesi } from "./HareketDugmesi";
import s from "./Alt.module.css";

/** Yalnız doğrulanmış şirket bilgisi basılır; boş alanlar hiç görünmez. Logo burada yinelenmez, üst çubuk hep ekrandadır. */
export function Alt() {
  return (
    <footer className={s.alt}>
      {(kurum.ticariUnvan || kurum.adres || kurum.telefon || kurum.eposta) && (
        <address className={s.adres}>
          {kurum.ticariUnvan && <span>{kurum.ticariUnvan}</span>}
          {kurum.adres && <span>{kurum.adres}</span>}
          {kurum.telefon && <a href={`tel:${kurum.telefon}`}>{kurum.telefon}</a>}
          {kurum.eposta && <a href={`mailto:${kurum.eposta}`}>{kurum.eposta}</a>}
        </address>
      )}
      <p className={s.not}>{metin.altNot}</p>
      <HareketDugmesi />
    </footer>
  );
}
