import type { Metadata } from "next";
import { kurum } from "@/icerik/kurum";
import { dosya } from "@/lib/yol";

/** Her sayfa kendi başlığını, açıklamasını, canonical adresini ve paylaşım bilgisini tek yerden alır. */
export function sayfaMeta({ yol, baslik, aciklama }: { yol: string; baslik?: string; aciklama: string }): Metadata {
  const tam = baslik ? `${baslik} | ${kurum.ad}` : `${kurum.ad} | Kat karşılığı inşaat ve daire içi tadilat`;
  return {
    title: { absolute: tam },
    description: aciklama,
    alternates: { canonical: dosya(yol) },
    openGraph: { type: "website", locale: "tr_TR", siteName: kurum.ad, url: dosya(yol), title: tam, description: aciklama },
  };
}
