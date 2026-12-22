"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { metin } from "@/icerik/metin";
import { konuyuBildir } from "@/lib/gorusme/konu";
import { mesajlar, telefonMesaji, type FormDegerleri, type GorusmeYaniti, type Konu } from "@/lib/gorusme/tipler";
import { olay } from "@/lib/olay";
import { FormAlanlari, type AlanHatalari } from "./FormAlanlari";
import s from "./GorusmeFormu.module.css";

const ZAMAN_ASIMI = 12_000;

type Durum = { ad: "bos" } | { ad: "gidiyor" } | { ad: "hata"; mesaj: string } | { ad: "alindi" };

type Kisi = { telefon: string; ad: string };
type Ozellik = {
  konu: Konu;
  secim?: string;
  aydinlatma: readonly string[];
  /** Pencere kapanıp açılınca yazılanlar kaybolmasın; yalnız bellekte durur */
  kisi?: Kisi;
  kisiDegisti?: (k: Kisi) => void;
  /** Pencerenin içindeyse kapatır; sayfada yoktur */
  kapat?: () => void;
};

/** Yalnız teslim kanalı ve onaylı aydınlatma metni hazırken çizilir. */
export function GorusmeFormu({ konu, secim, aydinlatma, kisi, kisiDegisti, kapat }: Ozellik) {
  const [degerler, setDegerler] = useState<FormDegerleri>({ konu, telefon: "", ad: "", ...kisi });
  const [hatalar, setHatalar] = useState<AlanHatalari>({});
  const [durum, setDurum] = useState<Durum>({ ad: "bos" });
  const form = useRef<HTMLFormElement>(null);
  const sonuc = useRef<HTMLParagraphElement>(null);
  const mesgul = useRef(false);
  const basladi = useRef(false);
  const istekNo = useRef<string | null>(null);
  // Beğenilen malzeme yalnız konu o oda olarak kaldıkça gider.
  const gecerliSecim = secim?.startsWith(`${degerler.konu}-`) ? secim : "";

  useKonuIsigi(degerler.konu);
  useEffect(() => {
    if (durum.ad === "alindi") sonuc.current?.focus();
  }, [durum.ad]);

  const alanHatasi = (h: AlanHatalari) => {
    setHatalar(h);
    setDurum({ ad: "bos" });
    const ilk = (["konu", "telefon", "ad"] as const).find((a) => h[a]);
    if (ilk) requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`[name="${ilk}"]`)?.focus());
  };

  const gonder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mesgul.current) return; // çift gönderim
    const telefon = telefonMesaji(degerler.telefon);
    if (telefon) return alanHatasi({ telefon });

    mesgul.current = true;
    setHatalar({});
    setDurum({ ad: "gidiyor" });
    // Yanıt gelmeyen bir deneme yinelenirse alıcı taraf aynı talebi tanısın.
    istekNo.current ??= crypto.randomUUID?.() ?? null;
    const web = new FormData(e.currentTarget).get("web");
    try {
      const yanit = await fetch("/api/gorusme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...degerler, secim: gecerliSecim, istekNo: istekNo.current ?? undefined, web: typeof web === "string" ? web : "" }),
        signal: AbortSignal.timeout(ZAMAN_ASIMI),
      });
      const veri = (await yanit.json()) as GorusmeYaniti;
      if (yanit.ok && veri.durum === "alindi") {
        setDurum({ ad: "alindi" });
        olay("talep_kabul", degerler.konu);
      } else if (veri.durum === "hata" && veri.kod === "alan") alanHatasi(veri.alanlar);
      else setDurum({ ad: "hata", mesaj: veri.durum === "hata" && veri.kod === "sinir" ? mesajlar.sinir : mesajlar.dogrulanamadi });
    } catch {
      setDurum({ ad: "hata", mesaj: mesajlar.dogrulanamadi });
    } finally {
      mesgul.current = false;
    }
  };

  if (durum.ad === "alindi") return <Alindi ref={sonuc} kapat={kapat} />;

  const gidiyor = durum.ad === "gidiyor";
  return (
    <form
      ref={form}
      className={s.form}
      method="post"
      action="/api/gorusme"
      noValidate
      onSubmit={gonder}
      onFocus={() => {
        if (basladi.current) return;
        basladi.current = true;
        olay("form_baslangici", degerler.konu);
      }}
    >
      <FormAlanlari
        on="gorusme"
        degerler={degerler}
        secim={secim}
        hatalar={hatalar}
        degistir={(d) => {
          const yeni = { ...degerler, ...d };
          setDegerler(yeni);
          kisiDegisti?.({ telefon: yeni.telefon, ad: yeni.ad });
          const [alan] = Object.keys(d) as (keyof FormDegerleri)[];
          if (alan && hatalar[alan]) setHatalar((h) => ({ ...h, [alan]: undefined }));
        }}
      />
      <div className={s.tuzak} aria-hidden="true">
        <label>
          Bu alanı boş bırakın <input type="text" name="web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Gonder gidiyor={gidiyor} mesaj={durum.ad === "hata" ? durum.mesaj : ""} />
      <TapuNotu konu={degerler.konu} />
      <details className={s.aydinlatma}>
        <summary>Aydınlatma metni</summary>
        {aydinlatma.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </details>
    </form>
  );
}

/** Seçilen konuyu sayfadaki odaya bildirir. */
export function useKonuIsigi(konu: Konu) {
  useEffect(() => konuyuBildir(konu), [konu]);
  useEffect(() => () => konuyuBildir(null), []);
}

export function TapuNotu({ konu }: { konu: Konu }) {
  return konu === "arsa" && <p className={s.not}>Bu formda tapu ya da ada-parsel bilgisi istemiyoruz.</p>;
}

type GonderOzellik = {
  gidiyor: boolean;
  mesaj: string;
  /** Önizlemede düğme göndermez; bunu söyler */
  onizle?: () => void;
  bilgi?: string;
};
export function Gonder({ gidiyor, mesaj, onizle, bilgi }: GonderOzellik) {
  return (
    <div className={s.gonder}>
      <p role={onizle ? undefined : "alert"} className={s.genelHata}>
        {mesaj}
      </p>
      {onizle && (
        <p role="status" className={s.bilgi}>
          {bilgi}
        </p>
      )}
      <button type={onizle ? "button" : "submit"} className="dugme" aria-disabled={gidiyor || undefined} onClick={onizle}>
        {gidiyor ? "Gönderiliyor…" : mesaj ? "Tekrar dene" : metin.gorusme}
      </button>
    </div>
  );
}

/** Talep alındıktan sonra: ne olacağı ve geri dönüş yolu. Pencerede pencereyi kapatır, sayfada ana sayfaya götürür. */
export function Alindi({ ref, kapat }: { ref?: React.Ref<HTMLParagraphElement>; kapat?: () => void }) {
  return (
    <div className={s.alindi} data-alindi>
      <p ref={ref} tabIndex={-1} className="buyuk">
        {mesajlar.alindi}
      </p>
      <p>{metin.form.alindi}</p>
      {kapat ? (
        <button type="button" className="baglanti" onClick={kapat}>
          {metin.form.odalara}
        </button>
      ) : (
        <Link href="/" className="baglanti">
          {metin.form.anaSayfa}
        </Link>
      )}
    </div>
  );
}
