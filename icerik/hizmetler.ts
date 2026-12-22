export type HizmetTuru = "arsa" | "daire" | "bina";

export type Soru = { soru: string; aciklama: string };

export type Hizmet = {
  tur: HizmetTuru;
  yol: "/kat-karsiligi" | "/daire-ici-tadilat" | "/kentsel-donusum";
  ad: string;
  /** Açılıştaki yol adı */
  yolAdi: string;
  sekme: string;
  meta: { baslik: string; aciklama: string };
  /** H1. `vurgu` ışık renginde yanar. */
  baslik: { once: string; vurgu: string; sonra: string };
  ilkYanit: string;
  birincil: string;
  ikincil: string;
  /** Sayfanın son çağrısı */
  kapanis: string;
  liste: { baslik: string; giris: string; kopyaBasligi: string; sorular: readonly [Soru, Soru, Soru, Soru, Soru] };
  whatsappMesaji: string;
};

export const hizmetler: Record<HizmetTuru, Hizmet> = {
  arsa: {
    tur: "arsa",
    yol: "/kat-karsiligi",
    ad: "Kat Karşılığı",
    yolAdi: "Arsam var",
    sekme: "Arsam için",
    meta: {
      baslik: "Arsama kaç daire yapılabilir? Kat karşılığı inşaat",
      aciklama:
        "Kat karşılığı teklifleri karşılaştırmak için beş soru: imar bilgisi, daire payı, net alan, masraflar ve teslim kapsamı. Kopyalayın, yazdırın ya da paylaşın.",
    },
    baslik: { once: "Arsama kaç", vurgu: "daire", sonra: "yapılabilir?" },
    ilkYanit:
      "Tek başına metrekare bu soruyu yanıtlamaz. Parselin konumu, imar koşulları ve yerleşim seçenekleri birlikte incelenir. Payınıza düşebilecek daireler ise ayrıca görüşülür.",
    birincil: "Arsam için görüşme iste",
    ikincil: "Görüşme sorularını gör",
    kapanis: "Şimdi sizin arsanızı konuşalım.",
    liste: {
      baslik: "Teklifleri karşılaştırmak için beş soru",
      giris: "Her firmaya aynı soruları, aynı sırayla sorun. Yanıtları yan yana yazdığınızda farklar ortaya çıkar.",
      kopyaBasligi: "Kat karşılığı teklif için beş soru",
      sorular: [
        {
          soru: "Hangi imar bilgileriyle hesap yapıldı?",
          aciklama:
            "Hesabın hangi belgeye dayandığını ve belgenin tarihini sorun. İki teklif farklı imar bilgisiyle hazırlandıysa daire sayılarını yan yana koymak yanıltır.",
        },
        {
          soru: "Toplam daire sayısı ile arsa sahibinin payı nasıl ayrılıyor?",
          aciklama:
            "Yalnız orana bakmayın. Binada toplam kaç daire olduğunu, size hangilerinin düştüğünü ve ortak alanların nasıl sayıldığını aynı satıra yazdırın.",
        },
        {
          soru: "Paylaşımda kat, cephe ve net alan nasıl dikkate alınıyor?",
          aciklama:
            "İki teklifi kıyaslarken birinde brüt, diğerinde net alan yazıp yazmadığını kontrol edin. Aynı sayıda daire, farklı kat ve cephede aynı değeri taşımayabilir.",
        },
        {
          soru: "Hangi masraflar teklifin içinde, hangileri ayrıca ödeniyor?",
          aciklama:
            "Proje, harç, vergi ve abonelik gibi kalemleri tek tek sorun. Teklifte açıkça yazmayan her kalem için kimin ödeyeceğini not edin.",
        },
        {
          soru: "Teslim kapsamı ve takvim hangi belgede yer alacak?",
          aciklama:
            "Sözlü anlatılan malzeme, kat planı ve tarihlerin hangi ekte yazacağını sorun. İmzadan önce bu belgeleri kendi hukuk danışmanınızla okuyabilirsiniz.",
        },
      ],
    },
    whatsappMesaji: "Merhaba, arsam için kat karşılığı inşaat hakkında görüşmek istiyorum.",
  },
  daire: {
    tur: "daire",
    yol: "/daire-ici-tadilat",
    ad: "Daire İçi Tadilat",
    yolAdi: "Dairemi yenilemek istiyorum",
    sekme: "Dairem için",
    meta: {
      baslik: "Daire içi tadilat hangi sırayla yapılır?",
      aciklama:
        "Söküm, tesisat, sıva ve boya, zemin, mutfak, ışık: altı işi sırayla izleyin. Tadilat tekliflerini karşılaştırmak için beş soruyu kopyalayın ya da yazdırın.",
    },
    baslik: { once: "Eski daire hangi sırayla", vurgu: "yenilenir?", sonra: "" },
    ilkYanit:
      "Söküm, tesisat, sıva ve boya, zemin, mutfak, ışık. İşler çoğu dairede bu sırayla ilerler. Sizin dairenizde neyin kalacağını, neyin değişeceğini ilk görüşmede konuşuruz.",
    birincil: "Dairem için görüşme iste",
    ikincil: "Teklif sorularını gör",
    kapanis: "Şimdi sizin dairenizi konuşalım.",
    liste: {
      baslik: "Tadilat teklifi için beş soru",
      giris: "Her ustaya ve her firmaya aynı beş soruyu sorun. Yanıtları yazılı alırsanız iş sürerken geri dönüp bakabilirsiniz.",
      kopyaBasligi: "Tadilat teklifi için beş soru",
      sorular: [
        {
          soru: "Hangi işler bu teklifin içinde, hangileri dışında?",
          aciklama:
            "Söküm, moloz taşıma, tesisat, sıva, boya, zemin, dolap ve aydınlatmayı ayrı satırlara yazdırın. Listede olmayan iş, sonradan ek ödeme olarak karşınıza çıkabilir.",
        },
        {
          soru: "Su, gider ve elektrik hatları yenilenecek mi?",
          aciklama:
            "Bu karar duvar kapanmadan verilir. Hangi hattın değişeceğini, hangisinin kalacağını ve duvar açılınca beklenmeyen bir durum çıkarsa ne yapılacağını sorun.",
        },
        {
          soru: "Malzemenin markası, modeli ve miktarı yazılı mı?",
          aciklama:
            "“Birinci sınıf malzeme” sözü iki teklifi karşılaştırmaya yetmez. Seramik, parke, dolap ve bataryanın marka ve modelini teklifin yanına ekletin.",
        },
        {
          soru: "İşler hangi sırayla yapılacak, bu sürede evde oturabilecek miyiz?",
          aciklama:
            "Su ve elektriğin kesik olacağı günleri, odaların hangi sırayla kapanacağını ve eşyaların nereye alınacağını takvime yazın.",
        },
        {
          soru: "Taşıyıcı duvara dokunuluyor mu, yönetime kim haber verecek?",
          aciklama:
            "Kolona, kirişe ve taşıyıcı duvara dokunulmaz. Kaldırılacak duvarın taşıyıcı olmadığını kimin belgeleyeceğini, çalışma saatlerini ve asansör kullanımını baştan konuşun.",
        },
      ],
    },
    whatsappMesaji: "Merhaba, dairemin tadilatı hakkında görüşmek istiyorum.",
  },
  bina: {
    tur: "bina",
    yol: "/kentsel-donusum",
    ad: "Kentsel Dönüşüm",
    yolAdi: "Binamı yenilemek istiyorum",
    sekme: "Binamız için",
    meta: {
      baslik: "Binamızı nasıl yenileriz? Kentsel dönüşüm",
      aciklama:
        "İlk apartman toplantısında konuşulacak beş soru: eldeki bilgiler, net alan, ek ödeme, taşınma ve teklif toplama. Komşularınızla paylaşın ya da yazdırın.",
    },
    baslik: { once: "Binamızı", vurgu: "yenilemek", sonra: "istiyoruz. Nereden başlayalım?" },
    ilkYanit:
      "İlk apartman toplantısında herkesin aynı soruları konuşması iyi bir başlangıç. Aşağıdaki beş soruyu komşularınızla paylaşabilirsiniz.",
    birincil: "Binamız için görüşme iste",
    ikincil: "Toplantı sorularını paylaş",
    kapanis: "Şimdi sizin binanızı konuşalım.",
    liste: {
      baslik: "İlk apartman toplantısı için beş soru",
      giris: "Listeyi toplantıdan önce gönderin. Herkes kendi dairesi için yanıtını yazarak gelsin.",
      kopyaBasligi: "İlk apartman toplantısı için beş soru",
      sorular: [
        {
          soru: "Binamızla ilgili hangi bilgiler elimizde, hangileri eksik?",
          aciklama:
            "Tapu kayıtları, mimari proje ve daha önce yapılmış bir inceleme varsa tek dosyada toplayın. Eksikleri baştan yazmak, toplantıda aynı konuya dönmeyi azaltır.",
        },
        {
          soru: "Yeni dairelerin net alanı ve yerleşimi nasıl karşılaştırılacak?",
          aciklama:
            "Bugünkü dairenizin net alanını ölçüp yazın. Öneri planında ölçünün net mi brüt mü verildiğini, oda düzenini ve cepheyi birlikte karşılaştırın.",
        },
        {
          soru: "Daire sahiplerinden ek ödeme istenebilir mi, hangi koşullarda?",
          aciklama:
            "Yanıt “hayır” ise bunun hangi koşulda değişebileceğini de sorun. “Evet” ise tutarın nasıl hesaplandığını ve ne zaman ödeneceğini yazılı isteyin.",
        },
        {
          soru: "Taşınma, geçici konut ve olası gecikmeler nasıl ele alınacak?",
          aciklama:
            "Taşınma tarihi, geçici konut ve kira konusunda kimin neyi üstleneceğini ayrı ayrı not edin. Takvim uzarsa ne olacağı da aynı listede yer alsın.",
        },
        {
          soru: "Teklifleri kim toplayacak, hangi belgeleri birlikte inceleyeceğiz?",
          aciklama:
            "Tek bir iletişim kişisi belirleyin ve bütün firmalara aynı soruları gönderin. Belgeleri herkesin açabileceği ortak bir klasörde tutun.",
        },
      ],
    },
    whatsappMesaji: "Merhaba, binamızın yenilenmesi hakkında görüşmek istiyorum.",
  },
};

export const hizmetSirasi = ["arsa", "daire", "bina"] as const satisfies readonly HizmetTuru[];

/** Kopyalanan ve paylaşılan düz metin. Bağlantı yalnız yayındayken eklenir; kişisel veri ve izleme parametresi içermez. */
export function listeMetni(hizmet: Hizmet, kok: string, yayinda: boolean): string {
  const satirlar = hizmet.liste.sorular.map((s, i) => `${i + 1}. ${s.soru}`);
  return [hizmet.liste.kopyaBasligi, "", ...satirlar, ...(yayinda ? ["", `${kok}${hizmet.yol}`] : [])].join("\n");
}
