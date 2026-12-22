import type { HizmetTuru } from "./hizmetler";

export type SikSorulan = { id: string; soru: string; yanit: string; sayfalar: readonly HizmetTuru[] };

/** Ana sayfa hepsini, hizmet sayfaları kendi işaretlediğini gösterir. */
export const sikSorulanlar: readonly SikSorulan[] = [
  {
    id: "ada-parsel",
    soru: "Ada ve parsel numaramı bilmiyorum, görüşebilir miyim?",
    yanit:
      "Evet. İlk görüşme için ada ve parsel numarası gerekmiyor. Arsanın ya da binanın hangi il ve ilçede olduğunu söylemeniz, konuşmaya başlamak için yeterli.",
    sayfalar: ["arsa"],
  },
  {
    id: "karsilastirma",
    soru: "Teklifleri hangi başlıklarda karşılaştırmalıyız?",
    yanit:
      "Dayanak alınan imar bilgisi, toplam daire sayısı ve payınız, net alanlar, kat ve cephe, masraflar, teslim kapsamı. Her teklif için aynı başlıkları aynı sırayla doldurun. Boş kalan satır, soracağınız ilk sorudur.",
    sayfalar: ["arsa", "bina"],
  },
  {
    id: "evde-oturmak",
    soru: "Tadilat sürerken evde oturabilir miyiz?",
    yanit:
      "Yapılacak işe bağlı. Tek oda boyanırken çoğu zaman evde kalınabilir. Su ve elektrik hattı değişirken ise bir süre kullanılamayan odalar olur. Görüşmede hangi günlerde neyin kapalı kalacağını sorun.",
    sayfalar: ["daire"],
  },
  {
    id: "duvar-kaldirmak",
    soru: "Duvarı kaldırıp mutfağı salona katabilir miyiz?",
    yanit:
      "Önce o duvarın taşıyıcı olup olmadığına bir inşaat mühendisi bakmalı. Taşıyıcı duvara, kolona ve kirişe dokunulmaz. Taşıyıcı olmayan bir duvar için de izin gerekip gerekmediğini belediyeye ve yönetime sorun.",
    sayfalar: ["daire"],
  },
  {
    id: "tek-oda",
    soru: "Yalnız mutfak ya da yalnız banyo için görüşebilir miyim?",
    yanit: "Evet. Tek oda için de bütün daire için de ön görüşme isteyebilirsiniz. Hangi işlerin birlikte yapılmasının mantıklı olduğunu görüşmede konuşuruz.",
    sayfalar: ["daire"],
  },
  {
    id: "riskli-yapi",
    soru: "Bu form resmî riskli yapı tespiti başlatır mı?",
    yanit:
      "Hayır. Bu form yalnızca PeraVista Yapı ile ön görüşme içindir. Resmî riskli yapı tespiti yerine geçmez ve böyle bir süreci başlatmaz.",
    sayfalar: ["bina"],
  },
  {
    id: "komsular",
    soru: "Komşularım karar vermeden tek başıma görüşebilir miyim?",
    yanit:
      "Evet. Ön araştırma için tek başınıza görüşebilirsiniz. Bu görüşme komşularınız adına verilmiş bir karar ya da bağlayıcı bir adım değildir.",
    sayfalar: ["bina"],
  },
  {
    id: "tapu",
    soru: "Görüşmeden önce tapu göndermem gerekir mi?",
    yanit:
      "Hayır. Formda tapu, kimlik ya da ada-parsel bilgisi istemiyoruz. Hangi belgenin ne zaman gerekeceğini görüşmede sorabilirsiniz.",
    sayfalar: ["arsa"],
  },
  {
    id: "gorseller",
    soru: "Görseller yapılmış bir projeye mi ait?",
    yanit:
      "Hayır. Gösterilen örnek apartman ve daire konsept çalışmasıdır. PeraVista Yapı’nın tamamladığı bir işi ya da teknik uygulama projesini göstermez.",
    sayfalar: ["arsa", "daire", "bina"],
  },
];
