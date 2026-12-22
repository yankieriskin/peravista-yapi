import type { MetadataRoute } from "next";
import { kurum } from "@/icerik/kurum";
import { yayinda } from "@/lib/ortam";

export const dynamic = "force-static";

/** Önizlemede tarama açık kalır ki arama motoru noindex başlığını görebilsin; site haritası yalnız yayında bildirilir. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    ...(yayinda ? { sitemap: `${kurum.kok}/sitemap.xml` } : {}),
  };
}
