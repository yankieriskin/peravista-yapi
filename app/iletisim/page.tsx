import Link from "next/link";
import { Suspense } from "react";
import { FormOnizleme } from "@/components/FormOnizleme";
import { GorusmeFormu } from "@/components/GorusmeFormu";
import { KonuluOnizleme } from "@/components/KonuluOnizleme";
import { Resim } from "@/components/Resim";
import { gorselNotu, kapi } from "@/icerik/gorseller";
import { hizmetler } from "@/icerik/hizmetler";
import { kurum } from "@/icerik/kurum";
import { konular, type Konu } from "@/lib/gorusme/tipler";
import { sayfaMeta } from "@/lib/meta";
import { teslimDurumu } from "@/lib/ortam";
import { SUNUCUSUZ } from "@/lib/yol";
import s from "./page.module.css";

export const metadata = sayfaMeta({
  yol: "/iletisim",
  baslik: "Ön görüşme iste",
  aciklama: "Arsanız, daireniz ya da binanız için PeraVista Yapı ile ön görüşme isteyin. Yalnız telefon numaranız yeterli; tapu ya da ada-parsel bilgisi istenmez.",
});

export default async function Iletisim({ searchParams }: PageProps<"/iletisim">) {
  const ham = SUNUCUSUZ ? undefined : (await searchParams).konu;
  const konu: Konu = konular.find((k) => k === ham) ?? "belirsiz";
  const teslim = teslimDurumu();
  const hizmet = hizmetler[konu === "belirsiz" ? "arsa" : konu];
  const mesaj = hizmet.whatsappMesaji;

  return (
    <main id="icerik" className={s.sayfa}>
      <div className={s.metin}>
        <h1>
          Ön <em>görüşme</em> isteyin
        </h1>
        <p>Numaranızı bırakın, sizi arayalım. Arsanızı, dairenizi ya da binanızı konuşmak için hazırlık yapmanız gerekmiyor.</p>
        {(kurum.telefon || kurum.whatsapp) && (
          <p className={s.kanallar}>
            {kurum.telefon && (
              <a href={`tel:${kurum.telefon}`} className="metin-baglanti">
                {kurum.telefon}
              </a>
            )}
            {kurum.whatsapp && (
              <a href={`https://wa.me/${kurum.whatsapp}?text=${encodeURIComponent(mesaj)}`} className="metin-baglanti" rel="noopener noreferrer" target="_blank">
                WhatsApp’tan yazın
              </a>
            )}
          </p>
        )}
      </div>
      <div className={s.form}>
        {teslim.hazir ? (
          <GorusmeFormu key={konu} konu={konu} aydinlatma={teslim.ayar.aydinlatma.paragraflar} />
        ) : SUNUCUSUZ ? (
          <Suspense fallback={<FormOnizleme konu={konu} />}>
            <KonuluOnizleme />
          </Suspense>
        ) : (
          <FormOnizleme key={konu} konu={konu} />
        )}
      </div>
      <p className={s.hazirlik}>
        Yine de hazırlanmak isterseniz{" "}
        <Link href={`${hizmet.yol}#liste`}>beş soruluk listeye</Link> bakın.
      </p>
      <figure className={s.gorsel}>
        <Resim kaynak={kapi} oncelikli alt="Örnek apartmanın akşam ışığı yanan girişi" className={s.resim} sizes="(min-width: 900px) max(50vw, 132vh), 110vw" />
        <figcaption>{gorselNotu}</figcaption>
      </figure>
    </main>
  );
}
