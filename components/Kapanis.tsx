import { metin } from "@/icerik/metin";
import { GorusmeBaglantisi } from "./GorusmeBaglantisi";
import { Isaret } from "./Logo";
import s from "./Kapanis.module.css";

/** Sayfanın sonu: aynı lamba sönük bekler, gelince yanar. */
export function Kapanis() {
  return (
    <section className={s.kapanis} aria-labelledby="kapanis" data-dip>
      <div className={s.lamba} data-yanar>
        <span className={s.hale} />
        <Isaret kimlik="sonuk" className={s.sonuk} />
        <Isaret kimlik="kapanis" cizilen className={s.isaret} />
      </div>
      <h2 id="kapanis" className={`${s.baslik} yanar`}>
        {metin.kapanis.baslik}
      </h2>
      <div className={`${s.dugme} yanar`}>
        <GorusmeBaglantisi>{metin.gorusme}</GorusmeBaglantisi>
      </div>
      <p className={`${s.arsa} yanar`}>
        <span>{metin.kapanis.arsa}</span>
        <GorusmeBaglantisi konu="arsa" className="baglanti">
          {metin.kapanis.arsaBag}
        </GorusmeBaglantisi>
      </p>
    </section>
  );
}
