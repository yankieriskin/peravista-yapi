import type { NextConfig } from "next";

const yayinda = process.env.SITE_ORTAM === "yayin";
// GitHub Pages kopyası (`npm run pages`): sunucusuz ve alt klasörde. Boşsa olağan site.
const pages = process.env.PERAVISTA_PAGES ? new URL(process.env.PERAVISTA_PAGES) : null;
const gelistirme = process.env.NODE_ENV === "development";

// Üçüncü taraf hiçbir kaynağa izin yok: yazı tipi, betik ve görseller yalnız bu alan adından gelir.
const icerikIlkesi = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${gelistirme ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${gelistirme ? " ws:" : ""}`,
  "form-action 'self'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join("; ");

const ayar: NextConfig = {
  distDir: process.env.PERAVISTA_DERLEME ?? ".next",
  // `*.sunucu.ts` dosyaları yalnız sunuculu sitede derlenir.
  pageExtensions: pages ? ["tsx", "ts"] : ["sunucu.ts", "tsx", "ts"],
  ...(pages ? { output: "export" as const, basePath: pages.pathname, trailingSlash: true, images: { unoptimized: true } } : {}),
  env: { NEXT_PUBLIC_KOK_YOL: pages?.pathname ?? "", PERAVISTA_KOK: pages?.origin ?? "" },
  poweredByHeader: false,
  devIndicators: false,
  // Geliştirirken aynı ev ağındaki telefondan da bakılabilsin (son satır iPhone kişisel erişim noktası).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.20.10.*"],
  turbopack: { root: import.meta.dirname },
  // Önceki sürümün sayfaları tek sayfada toplandı.
  redirects: pages ? undefined : async () => ["/kat-karsiligi", "/daire-ici-tadilat", "/kentsel-donusum", "/projeler"].map((source) => ({ source, destination: "/", permanent: false })),
  // Sunucusuz kopyada başlık gönderilemez.
  headers: pages ? undefined : async () => {
    return [
      {
        source: "/:yol*",
        headers: [
          { key: "Content-Security-Policy", value: icerikIlkesi },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Önizleme arama motorlarına kapalı kalır.
          ...(yayinda ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      { source: "/pv/:dosya*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default ayar;
