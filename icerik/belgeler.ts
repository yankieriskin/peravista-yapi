/**
 * Görüşme formundaki aydınlatma metni.
 * Şirketin onayladığı ve gerçek veri akışına uyan metin gelene kadar `onayli: false` kalır; form da önizlemede kalır.
 * Bu yalnızca bilgilendirmedir: açık rıza ya da pazarlama izniyle birleştirilmez.
 */
export type Aydinlatma = { onayli: boolean; surum: string | null; paragraflar: readonly string[] };

export const aydinlatma: Aydinlatma = { onayli: false, surum: null, paragraflar: [] };
