import Link from "next/link";
import type { ReactNode } from "react";
import { kapanis } from "@/icerik/anasayfa";
import { hizmetler, hizmetSirasi, listeMetni, type Hizmet } from "@/icerik/hizmetler";
import { kurum } from "@/icerik/kurum";
import { sikSorulanlar } from "@/icerik/sik-sorulanlar";
import { yayinda } from "@/lib/ortam";
import { HizmetGorseli } from "./HizmetGorseli";
import { Kapanis } from "./Kapanis";
import { ListeAraclari } from "./ListeAraclari";
import { ListeyiPaylas } from "./ListeyiPaylas";
import { OdaSahnesi } from "./OdaSahnesi";
import { Ok } from "./Ok";
import { SikSorulanlar } from "./SikSorulanlar";
import { SoruSatiri } from "./SoruSatiri";
import { YolBaglantisi } from "./YolBaglantisi";
import s from "./HizmetSayfasi.module.css";

/** `children`: hizmete özel bölümler; sahne ile soru listesi arasına girer. */
export function HizmetSayfasi({ hizmet, children }: { hizmet: Hizmet; children?: ReactNode }) {
  const h = hizmet;
  const digerleri = hizmetSirasi.filter((t) => t !== h.tur).map((t) => hizmetler[t]);
  const metin = listeMetni(h, kurum.kok, yayinda);
  const gorusme = `/iletisim?konu=${h.tur}`;
  return (
    <main id="icerik">
      <section className={s.giris} data-yazdirma="gizle">
        <div className={s.metin}>
          <h1>
            {h.baslik.once} <em>{h.baslik.vurgu}</em> {h.baslik.sonra}
          </h1>
          <p className={s.yanit}>{h.ilkYanit}</p>
          <div className={s.eylemler}>
            <Link href={gorusme} className="dugme">
              <span>{h.birincil}</span>
              <Ok />
            </Link>
            {h.tur === "bina" ? (
              <ListeyiPaylas tur={h.tur} baslik={h.liste.kopyaBasligi} metin={metin} ad={h.ikincil} />
            ) : (
              <a href="#liste" className="metin-baglanti">
                {h.ikincil}
                <Ok yon="asagi" />
              </a>
            )}
          </div>
        </div>
        {h.tur === "daire" ? <OdaSahnesi /> : <HizmetGorseli tur={h.tur} />}
      </section>

      {children}

      <section id="liste" className={`doseme izgara ${s.liste}`} aria-labelledby="liste-baslik">
        <p className="yazdirma-basligi">
          {kurum.ad} · {h.ad}
          {yayinda && ` · ${kurum.kok}${h.yol}`}
        </p>
        <div className={s.listeUst}>
          <h2 id="liste-baslik">{h.liste.baslik}</h2>
          <div>
            <p>{h.liste.giris}</p>
            <ListeAraclari tur={h.tur} baslik={h.liste.kopyaBasligi} metin={metin} yazdir />
          </div>
        </div>
        <ol className={s.sorular}>
          {h.liste.sorular.map((q, i) => (
            <SoruSatiri key={q.soru}>
              <span className="pencere-no" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{q.soru}</h3>
              <p>{q.aciklama}</p>
              <span className={s.notCizgisi} aria-hidden="true">
                Not
              </span>
            </SoruSatiri>
          ))}
        </ol>
      </section>

      <section className={`doseme izgara ${s.sik}`} aria-labelledby="sik-baslik" data-yazdirma="gizle">
        <h2 id="sik-baslik">Görüşmeden önce merak edilenler</h2>
        <div className={s.sikListe}>
          <SikSorulanlar sorular={sikSorulanlar.filter((q) => q.sayfalar.includes(h.tur))} />
          <p className={s.diger}>
            <span>Aradığınız bu değil mi?</span>
            {digerleri.map((d) => (
              <YolBaglantisi key={d.tur} href={d.yol} tur={d.tur} className="metin-baglanti">
                {d.yolAdi}
                <Ok />
              </YolBaglantisi>
            ))}
          </p>
        </div>
      </section>

      <Kapanis baslik={h.kapanis} dugme={kapanis.dugme} yol={gorusme} />
    </main>
  );
}
