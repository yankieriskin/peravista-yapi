import type { Metadata, Viewport } from "next";
import { Alt } from "@/components/Alt";
import { GorusmePenceresi } from "@/components/GorusmePenceresi";
import { Ust } from "@/components/Ust";
import { YazilariYak } from "@/components/YazilariYak";
import { kurum } from "@/icerik/kurum";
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

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", viewportFit: "cover" };

/**
 * İlk boyamadan önce: hareket tercihini uygular; ana sayfa yeni açılıyorsa açılış animasyonunu başlatır (html[data-giris]).
 * Sayfa yenilenince işaret yeniden çizilmez: oda lambasından yanar, yazı ardından gelir (data-giris="yan").
 * Sitenin başka sayfasından gelince oda zaten aydınlıktır, yalnız yazı yanar (data-giris="yazi").
 * Site betiği 4 saniyede gelmezse oda kendiliğinden yanar.
 * Tarayıcı bir AVIF resmini açamazsa o resim WebP ile gelir.
 */
const ilkBetik = `(function(d,w){var h=d.documentElement,t=null;
d.addEventListener('error',function(e){var r=e.target;if(r.tagName==='IMG'&&/[.]avif/.test(r.currentSrc))r.parentNode.querySelectorAll('[type="image/avif"]').forEach(function(s){s.type='image/x-avif'})},true);
try{t=localStorage.getItem('pv-hareket')}catch(e){}
var az=t==='az'||w.matchMedia('(prefers-reduced-motion: reduce)').matches;h.dataset.hareket=az?'az':'tam';if(az)return;
var g=w.performance&&performance.getEntriesByType('navigation')[0];
if(!d.currentScript.dataset.kok||location.pathname.replace(/\\/$/,'')!==d.currentScript.dataset.kok.replace(/\\/$/,'')||location.hash||(g&&g.type==='back_forward'))return;
var kisa=g&&g.type==='reload'?'yan':d.referrer.indexOf(location.origin+'/')===0?'yazi':'';
h.dataset.giris=kisa;setTimeout(function(){delete h.dataset.giris},kisa?1000:4000)})(document,window)`;

/** Betik yoksa çubuk sayfayla birlikte kayar: zemini betik getirir. */
const betiksiz = `[data-js-gerek]{display:none!important}body>header{position:absolute!important}`;

const kurumsalVeri = { "@context": "https://schema.org", "@type": "Organization", name: kurum.ad, url: kurum.kok, logo: `${kurum.kok}/icon.svg` };

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={yaziDegiskenleri} suppressHydrationWarning>
      <head>
        <script data-kok={`${process.env.NEXT_PUBLIC_KOK_YOL ?? ""}/`} dangerouslySetInnerHTML={{ __html: ilkBetik }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: betiksiz }} />
        </noscript>
      </head>
      <body>
        <a href="#icerik" className="icerige-gec">
          Ana içeriğe geç
        </a>
        <Ust />
        {children}
        <Alt />
        <YazilariYak />
        <GorusmePenceresi />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(kurumsalVeri) }} />
      </body>
    </html>
  );
}
