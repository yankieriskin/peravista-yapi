/** Yalnızca doğrulanmış şirket bilgisi. `null` olan alan sitede hiç görünmez. */
export type Kurum = {
  ad: string;
  kok: string;
  /** Uluslararası biçim, örn. +902120000000 */
  telefon: string | null;
  /** Yalnız rakam, ülke koduyla, örn. 905000000000 */
  whatsapp: string | null;
  eposta: string | null;
  adres: string | null;
  ticariUnvan: string | null;
};

export const kurum: Kurum = {
  ad: "PeraVista Yapı",
  kok: "https://peravistayapi.com",
  telefon: null,
  whatsapp: null,
  eposta: null,
  adres: null,
  ticariUnvan: null,
};
