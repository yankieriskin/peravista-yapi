import type { MetadataRoute } from "next";
import { kurum } from "@/icerik/kurum";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/iletisim"].map((y) => ({ url: `${kurum.kok}${y}` }));
}
