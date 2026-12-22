import { defineConfig } from "@playwright/test";

const crm = 3199;
const sir = "yerel-test-anahtari-0123456789"; // yalnız sahte sunucu için
const sunucu = (port: number, env: Record<string, string>) => ({
  command: `node node_modules/next/dist/bin/next start -p ${port}`,
  url: `http://localhost:${port}/robots.txt`,
  env: { SITE_ORTAM: "", GORUSME_WEBHOOK_URL: "", GORUSME_WEBHOOK_SECRET: "", ...env },
  reuseExistingServer: false,
  stdout: "pipe" as const,
});

export const adres = { onizleme: "http://localhost:3101", canli: "http://localhost:3102", yayin: "http://localhost:3103", crm: `http://127.0.0.1:${crm}` };

/** Önce `npm run test:derle`. Yüklü Chrome’u kullanmak için: CHROME_YOLU="/…/Google Chrome" npm test */
export default defineConfig({
  testDir: "testler",
  outputDir: "test-sonuclari",
  fullyParallel: true,
  workers: 6,
  timeout: 40_000,
  reporter: [["list"]],
  use: {
    baseURL: adres.onizleme,
    locale: "tr-TR",
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      ...(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}),
      // Odalar ekran kartında çizilir; Mac’te testler de gerçek kartı kullanır.
      args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : [],
    },
  },
  webServer: [
    { command: `node testler/sahte-crm.mjs ${crm} ${sir}`, url: `http://127.0.0.1:${crm}/saglik`, reuseExistingServer: false },
    sunucu(3101, {}),
    sunucu(3102, { GORUSME_WEBHOOK_URL: `http://127.0.0.1:${crm}/talep`, GORUSME_WEBHOOK_SECRET: sir, PERAVISTA_TEST: "1" }),
    sunucu(3103, { SITE_ORTAM: "yayin", PERAVISTA_DERLEME: ".next-yayin" }),
  ],
});
