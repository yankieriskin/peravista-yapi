import { Adimlar } from "@/components/Adimlar";
import { Giris } from "@/components/Giris";
import { Kapanis } from "@/components/Kapanis";
import { Odalar } from "@/components/Odalar";
import { OnceSonra } from "@/components/OnceSonra";
import { sayfaMeta } from "@/lib/meta";

export const metadata = sayfaMeta({
  yol: "/",
  aciklama: "Salon, mutfak, banyo ve yatak odası için daire içi tasarım ve uygulama. Odaları gezin, malzemeyi değiştirin, görüşme isteyin.",
});

export default function AnaSayfa() {
  return (
    <main id="icerik">
      <Giris />
      <Odalar />
      <OnceSonra />
      <Adimlar />
      <Kapanis />
    </main>
  );
}
