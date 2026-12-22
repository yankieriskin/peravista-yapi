import { Suspense } from "react";
import { FormOnizleme } from "@/components/FormOnizleme";
import { GorusmeFormu } from "@/components/GorusmeFormu";
import { KonuluOnizleme } from "@/components/KonuluOnizleme";
import { OdaIsigi } from "@/components/OdaIsigi";
import { kurum } from "@/icerik/kurum";
import { metin } from "@/icerik/metin";
import { konular, type Konu } from "@/lib/gorusme/tipler";
import { sayfaMeta } from "@/lib/meta";
import { teslimDurumu } from "@/lib/ortam";
import { SUNUCUSUZ } from "@/lib/yol";
import s from "./page.module.css";

export const metadata = sayfaMeta({
  yol: "/iletisim",
  baslik: metin.gorusme,
  aciklama: "Daireniz için PeraVista Yapı ile görüşme isteyin. Telefon numaranız yeterli; odanızı seçin, sizi arayalım.",
});

/** Pencerenin sayfa hâli: betik çalışmadığında ya da bağlantı yeni sekmede açıldığında. */
export default async function Iletisim({ searchParams }: PageProps<"/iletisim">) {
  const ham = SUNUCUSUZ ? undefined : (await searchParams).konu;
  const konu: Konu = konular.find((k) => k === ham) ?? "daire";
  const teslim = teslimDurumu();

  return (
    <main id="icerik" className={s.sayfa} data-yarim>
      <div className={s.sol} data-tepe>
        <OdaIsigi ilk={konu} />
        <div className={s.baslik} data-gecis="yazi">
          <h1>{metin.gorusme}</h1>
          <p className={s.yeterli}>{metin.form.yeterli}</p>
        </div>
      </div>
      <div className={s.sag} data-gecis="form">
        {(kurum.telefon || kurum.whatsapp) && (
          <p className={s.kanallar}>
            {kurum.telefon && <a href={`tel:${kurum.telefon}`}>{kurum.telefon}</a>}
            {kurum.whatsapp && (
              <a href={`https://wa.me/${kurum.whatsapp}?text=${encodeURIComponent(metin.whatsapp)}`} rel="noopener noreferrer" target="_blank">
                WhatsApp’tan yazın
              </a>
            )}
          </p>
        )}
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
    </main>
  );
}
