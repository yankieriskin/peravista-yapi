import { HizmetSayfasi } from "@/components/HizmetSayfasi";
import { hizmetler } from "@/icerik/hizmetler";
import { sayfaMeta } from "@/lib/meta";

const hizmet = hizmetler.bina;

export const metadata = sayfaMeta({ yol: hizmet.yol, ...hizmet.meta });

export default function KentselDonusum() {
  return <HizmetSayfasi hizmet={hizmet} />;
}
