/** Sitedeki bütün yazılar burada. Kısa tutun: telefonda her satır bir bakışta okunmalı. */
export const metin = {
  baslik: "Daire içi tasarım",
  alt: "Salondan banyoya, tasarımdan uygulamaya.",
  gorusme: "Görüşme iste",
  konsept: "Konsept görselleştirme",
  isik: { kapat: "Işığı kapat", yak: "Işığı yak" },
  odalar: { baslik: "Odalar", istiyorum: "Bunu istiyorum", malzeme: "Malzeme" },
  onceSonra: { baslik: "Aynı mutfak.", ipucu: "Işığı çekin", once: "Önce", sonra: "Sonra" },
  adimlar: {
    baslik: "Nasıl çalışırız",
    liste: [
      ["Konuşuruz.", "Neyi değiştirmek istediğinizi dinleriz."],
      ["Ölçeriz.", "Dairenize gelir, odaları yerinde ölçeriz."],
      ["Tasarlarız.", "Odanızı malzemesi ve ışığıyla görürsünüz."],
      ["Uygularız.", "Sökümden boyaya, onayladığınızı kurarız."],
    ],
  },
  kapanis: {
    baslik: "Dairenizi konuşalım.",
    arsa: "Arsanız ya da binanız mı var?",
    arsaBag: "Kat karşılığı için görüşelim",
  },
  form: {
    yeterli: "Telefon numaranız yeterli.",
    sonra: "Sizi bu numaradan arar, ne istediğinizi dinleriz.",
    alindi: "Sizi verdiğiniz numaradan ararız.",
    odalara: "Odalara dön",
    anaSayfa: "Ana sayfaya dön",
    onizleme: "Önizleme · Bu form veri göndermiyor.",
    denenince: "Bu bir önizleme: form henüz veri göndermiyor. Nasıl işleyeceğini “Örnek akışı gör” ile görebilirsiniz.",
  },
  formOlmadi: "Form açılamadı. Bağlantınızı kontrol edip tekrar deneyin.",
  whatsapp: "Merhaba, dairem için iç tasarım görüşmesi istiyorum.",
  altNot: "Görseller konsept çalışmasıdır, tamamlanmış proje değildir.",
} as const;
