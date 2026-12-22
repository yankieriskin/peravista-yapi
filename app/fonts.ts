import localFont from "next/font/local";

// Yazı yükleyici yalnız sabit değer kabul eder; aralıklar bu yüzden yerinde yazılı.
// Latin ve Latin Extended kesimleri ayrı dosyalarda; unicode-range ile yalnız gereken iner.

const baslik = localFont({
  src: "./fonts/funnel-display-latin.woff2",
  weight: "300 800",
  variable: "--yazi-baslik-latin",
  display: "swap",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215" }],
});
const baslikExt = localFont({
  src: "./fonts/funnel-display-latin-ext.woff2",
  weight: "300 800",
  variable: "--yazi-baslik-ext",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0" }],
});
const govde = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--yazi-govde-latin",
  display: "swap",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215" }],
});
const govdeExt = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--yazi-govde-ext",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0" }],
});

export const yaziDegiskenleri = [baslik, baslikExt, govde, govdeExt].map((f) => f.variable).join(" ");
