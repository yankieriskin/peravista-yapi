import { HizmetSayfasi } from "@/components/HizmetSayfasi";
import { Malzemeler } from "@/components/Malzemeler";
import { OdaPlani } from "@/components/OdaPlani";
import { hizmetler } from "@/icerik/hizmetler";
import { sayfaMeta } from "@/lib/meta";

const hizmet = hizmetler.daire;

export const metadata = sayfaMeta({ yol: hizmet.yol, ...hizmet.meta });

export default function DaireIciTadilat() {
  return (
    <HizmetSayfasi hizmet={hizmet}>
      <OdaPlani yol={`/iletisim?konu=${hizmet.tur}`} />
      <Malzemeler />
    </HizmetSayfasi>
  );
}
