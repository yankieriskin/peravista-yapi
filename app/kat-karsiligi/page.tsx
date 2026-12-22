import { HizmetSayfasi } from "@/components/HizmetSayfasi";
import { KatAyrimi } from "@/components/KatAyrimi";
import { hizmetler } from "@/icerik/hizmetler";
import { sayfaMeta } from "@/lib/meta";

const hizmet = hizmetler.arsa;

export const metadata = sayfaMeta({ yol: hizmet.yol, ...hizmet.meta });

export default function KatKarsiligi() {
  return (
    <HizmetSayfasi hizmet={hizmet}>
      <KatAyrimi yol={`/iletisim?konu=${hizmet.tur}`} />
    </HizmetSayfasi>
  );
}
