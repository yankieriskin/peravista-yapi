/** Kat karşılığı sayfasının çizimli bölümü. Oran, hesap ya da vaat içermez; yalnız farkları gösterir. */
export type KatKonusu = "kat" | "cephe" | "net" | "ortak";

export const farkBolumu = {
  baslik: "Aynı binada iki daire neden aynı değil?",
  giris: "Paylaşımda yalnız daire sayısı konuşulursa dört fark gözden kaçar. Birini seçin, çizimde yerini görün.",
  cizimAciklamasi: "Beş katlı örnek bir binanın çizimi. Katlar birbirinden ayrılmış, içleri görünüyor.",
  not: "Bu çizim bir proje değildir ve paylaşım oranı göstermez.",
  sorBasligi: "Teklifte sorun",
  konular: {
    kat: {
      ad: "Kat",
      metin: "Alt katın önünü komşu bina kapatabilir, üst kat onun üstünden bakar. Işık, ses ve merdiven de kattan kata değişir.",
      sor: "Bize düşen daireler hangi katlarda?",
    },
    cephe: {
      ad: "Cephe",
      metin: "Ön daire sokağa, arka daire binanın arkasına bakar. İkisinin gün içinde aldığı ışık ve duyduğu ses farklıdır.",
      sor: "Bu dairenin pencereleri nereye bakıyor?",
    },
    net: {
      ad: "Net alan",
      metin: "Net alan duvarların içinde kalan, eşyanızı koyduğunuz yerdir. Brüt alana duvarlar da girer. İki teklifi aynı ölçüyle karşılaştırın.",
      sor: "Yazılan metrekare net mi, brüt mü?",
    },
    ortak: {
      ad: "Ortak alan",
      metin: "Giriş, merdiven, asansör ve bahçe bütün dairelerindir. Bu alanların daire metrekaresine eklenip eklenmediği teklifte yazmalı.",
      sor: "Ortak alanlar bu metrekarenin içinde mi?",
    },
  } satisfies Record<KatKonusu, { ad: string; metin: string; sor: string }>,
} as const;
