import type { NextConfig } from "next";

const yayinda = process.env.SITE_ORTAM === "yayin";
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
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  async headers() {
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
      { source: "/peravista/:dosya*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default ayar;
