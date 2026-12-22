import type { Metadata } from "next";
import { kurum } from "@/icerik/kurum";
import { dosya } from "@/lib/yol";

/** app/opengraph-image.jpg: `npm run simgeler` üretir */
const GORSEL = { url: dosya("/opengraph-image.jpg"), width: 1200, height: 630, alt: "Daire içi tasarım. Akşam ışığında salon; tavanda PeraVista işareti biçiminde büyük bir lamba yanıyor. Konsept görselleştirme." };

/** Her sayfa kendi başlığını, açıklamasını, canonical adresini ve paylaşım bilgisini tek yerden alır. */
export function sayfaMeta({ yol, baslik, aciklama }: { yol: string; baslik?: string; aciklama: string }): Metadata {
  const tam = baslik ? `${baslik} | ${kurum.ad}` : `Daire içi tasarım ve uygulama | ${kurum.ad}`;
  return {
    title: { absolute: tam },
    description: aciklama,
    alternates: { canonical: dosya(yol) },
    openGraph: { type: "website", locale: "tr_TR", siteName: kurum.ad, url: dosya(yol), title: tam, description: aciklama, ...(yol === "/" ? {} : { images: [GORSEL] }) },
  };
}
