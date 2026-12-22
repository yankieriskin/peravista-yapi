import { Asansor } from "@/components/Asansor";
import { Detay } from "@/components/Detay";
import { IceriGir } from "@/components/IceriGir";
import { Kapanis } from "@/components/Kapanis";
import { Ok } from "@/components/Ok";
import { Sahne } from "@/components/Sahne";
import { SikSorulanlar } from "@/components/SikSorulanlar";
import { SoruBolumu } from "@/components/SoruBolumu";
import { Surec } from "@/components/Surec";
import { YolBaglantisi } from "@/components/YolBaglantisi";
import { acilis, aktifBaslik, baslikSecenekleri, detayBolumu, kapanis, sorularBolumu, surec } from "@/icerik/anasayfa";
import { hizmetler, hizmetSirasi, listeMetni } from "@/icerik/hizmetler";
import { kurum } from "@/icerik/kurum";
import { sikSorulanlar } from "@/icerik/sik-sorulanlar";
import { sayfaMeta } from "@/lib/meta";
import { yayinda } from "@/lib/ortam";
import s from "./page.module.css";

export const metadata = sayfaMeta({
  yol: "/",
  aciklama:
    "Arsanızı kat karşılığı değerlendirmek, dairenizi ya da binanızı yenilemek için ilk görüşmeye beş soruyla hazırlanın. Listeyi kopyalayın ya da paylaşın.",
});

const duraklar = [
  { id: "acilis", ad: "Açılış" },
  { id: "daire", ad: "Daire içi" },
  { id: "ilk-sorular", ad: "Beş soru" },
  { id: "surec", ad: "Süreç" },
  { id: "detay-baslik", ad: "Yakından" },
  { id: "sorular", ad: "Sık sorulanlar" },
  { id: "gorusme", ad: "Görüşme" },
] as const;

export default function AnaSayfa() {
  const b = baslikSecenekleri[aktifBaslik];
  return (
    <main id="icerik">
      <section id="acilis" className={s.acilis} data-yazdirma="gizle">
        <Sahne />
        <div className={s.metin}>
          <div>
            <p className={s.ustSatir}>{acilis.ustSatir}</p>
            <h1 className={s.baslik} data-uzun={b.ikinciSatir.length > 16 || undefined}>
              <span>{b.ilkSatir}</span> <em>{b.ikinciSatir}</em>
            </h1>
            <p className={s.altMetin}>{acilis.altMetin}</p>
          </div>
          <ul className={s.yollar}>
            {hizmetSirasi.map((t, i) => (
              <li key={t}>
                <YolBaglantisi href={hizmetler[t].yol} tur={t} onizlemeli>
                  <span className={s.no} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={s.yolAdi}>{hizmetler[t].yolAdi}</span>
                  <Ok boy={34} />
                </YolBaglantisi>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <IceriGir />

      <SoruBolumu
        baslik={sorularBolumu.baslik}
        giris={sorularBolumu.giris}
        sekmeler={hizmetSirasi.map((t) => ({
          tur: t,
          ad: hizmetler[t].sekme,
          yol: hizmetler[t].yol,
          kopyaBasligi: hizmetler[t].liste.kopyaBasligi,
          sorular: hizmetler[t].liste.sorular,
          metin: listeMetni(hizmetler[t], kurum.kok, yayinda),
        }))}
      />

      <Surec {...surec} />

      <Detay {...detayBolumu} />

      <section id="sorular" className={`doseme izgara ${s.sik}`} aria-labelledby="sik-baslik" data-yazdirma="gizle">
        <h2 id="sik-baslik">Sık sorulan sorular</h2>
        <div className={s.sikListe}>
          <SikSorulanlar sorular={sikSorulanlar} />
        </div>
      </section>

      <Asansor duraklar={duraklar} />

      <Kapanis baslik={kapanis.baslik} dugme={kapanis.dugme} yol="/iletisim" />
    </main>
  );
}
