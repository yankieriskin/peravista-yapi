import type { Metadata, Viewport } from "next";
import { Alt } from "@/components/Alt";
import { Ust, type MenuOgesi } from "@/components/Ust";
import { hizmetler, hizmetSirasi } from "@/icerik/hizmetler";
import { kurum } from "@/icerik/kurum";
import { yayindakiProjeler } from "@/icerik/projeler";
import { yayinda } from "@/lib/ortam";
import { SUNUCUSUZ } from "@/lib/yol";
import { yaziDegiskenleri } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL((SUNUCUSUZ && process.env.PERAVISTA_KOK) || kurum.kok),
  title: kurum.ad,
  applicationName: kurum.ad,
  twitter: { card: "summary_large_image" },
  robots: yayinda ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = { themeColor: "#13211f", colorScheme: "dark" };

const menu: readonly MenuOgesi[] = [
  ...hizmetSirasi.map((t) => ({ ad: hizmetler[t].ad, yol: hizmetler[t].yol, konu: t })),
  // Gerçek proje eklenene kadar menüde yer almaz.
  ...(yayindakiProjeler.length > 0 ? [{ ad: "Projelerimiz", yol: "/projeler" }] : []),
  { ad: "Süreç", yol: "/#surec" },
  { ad: "Sık Sorulanlar", yol: "/#sorular" },
];

/** İlk boyamadan önce hareket tercihini uygular; açılış yazısı yalnız ilk yüklemede bir kez yanar. */
const ilkBetik = `(function(d,w){var h=d.documentElement,t=null;try{t=localStorage.getItem('pv-hareket')}catch(e){}
var az=t==='az'||w.matchMedia('(prefers-reduced-motion: reduce)').matches;h.dataset.hareket=az?'az':'tam';if(az)return;
h.dataset.giris='';setTimeout(function(){delete h.dataset.giris},1600)})(document,window)`;

const betiksiz = `[data-js-gerek]{display:none!important}[data-js-yok][hidden]{display:block!important}`;

const kurumsalVeri = { "@context": "https://schema.org", "@type": "Organization", name: kurum.ad, url: kurum.kok };

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={yaziDegiskenleri} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ilkBetik }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: betiksiz }} />
        </noscript>
      </head>
      <body>
        <a href="#icerik" className="icerige-gec">
          Ana içeriğe geç
        </a>
        <Ust menu={menu} />
        {children}
        <Alt menu={menu} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(kurumsalVeri) }} />
      </body>
    </html>
  );
}
