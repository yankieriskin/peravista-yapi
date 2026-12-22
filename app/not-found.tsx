import { BosOda } from "@/components/BosOda";
import { kurum } from "@/icerik/kurum";

export const metadata = { title: `Sayfa bulunamadı | ${kurum.ad}`, robots: { index: false, follow: false } };

export default function Bulunamadi() {
  return (
    <main id="icerik">
      <BosOda />
    </main>
  );
}
