import type { MetadataRoute } from "next";
import { hizmetler, hizmetSirasi } from "@/icerik/hizmetler";
import { kurum } from "@/icerik/kurum";
import { yayindakiProjeler } from "@/icerik/projeler";

export const dynamic = "force-static";

/** Yalnız hazır sayfalar. Proje sayfaları gerçek proje eklenince kendiliğinden girer. */
export default function sitemap(): MetadataRoute.Sitemap {
  const yollar = [
    "/",
    ...hizmetSirasi.map((t) => hizmetler[t].yol),
    "/iletisim",
    ...(yayindakiProjeler.length > 0 ? ["/projeler", ...yayindakiProjeler.map((p) => `/projeler/${p.slug}`)] : []),
  ];
  return yollar.map((y) => ({ url: `${kurum.kok}${y === "/" ? "" : y}` }));
}
