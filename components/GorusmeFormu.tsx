"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hizmetler, hizmetSirasi } from "@/icerik/hizmetler";
import { mesajlar, type FormDegerleri, type GorusmeYaniti, type Konu } from "@/lib/gorusme/tipler";
import { olay } from "@/lib/olay";
import { telefonuDuzelt } from "@/lib/telefon";
import { FormAlanlari, type AlanHatalari } from "./FormAlanlari";
import { Ok } from "./Ok";
import s from "./GorusmeFormu.module.css";

const ZAMAN_ASIMI = 12_000;

type Durum = { ad: "bos" } | { ad: "gidiyor" } | { ad: "hata"; mesaj: string } | { ad: "alindi" };

/** Yalnız teslim kanalı ve onaylı aydınlatma metni hazırken çizilir. */
export function GorusmeFormu({ konu, aydinlatma }: { konu: Konu; aydinlatma: readonly string[] }) {
  const [degerler, setDegerler] = useState<FormDegerleri>({ konu, telefon: "", ad: "", yer: "" });
  const [hatalar, setHatalar] = useState<AlanHatalari>({});
  const [durum, setDurum] = useState<Durum>({ ad: "bos" });
  const form = useRef<HTMLFormElement>(null);
  const sonuc = useRef<HTMLHeadingElement>(null);
  const mesgul = useRef(false);
  const basladi = useRef(false);
  const istekNo = useRef<string | null>(null);

  useEffect(() => {
    if (durum.ad === "alindi") sonuc.current?.focus();
  }, [durum.ad]);

  const alanHatasi = (h: AlanHatalari) => {
    setHatalar(h);
    setDurum({ ad: "bos" });
    const ilk = (["konu", "telefon", "ad", "yer"] as const).find((a) => h[a]);
    if (ilk) requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`[name="${ilk}"]`)?.focus());
  };

  const gonder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mesgul.current) return; // çift gönderim
    if (!degerler.telefon.trim()) return alanHatasi({ telefon: mesajlar.telefonBos });
    if (!telefonuDuzelt(degerler.telefon)) return alanHatasi({ telefon: mesajlar.telefonHatali });

    mesgul.current = true;
    setHatalar({});
    setDurum({ ad: "gidiyor" });
    // Yanıt gelmeyen bir deneme yinelenirse alıcı taraf aynı talebi tanısın.
    istekNo.current ??= crypto.randomUUID();
    const web = new FormData(e.currentTarget).get("web");
    try {
      const yanit = await fetch("/api/gorusme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...degerler, istekNo: istekNo.current, web: typeof web === "string" ? web : "" }),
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

  if (durum.ad === "alindi") return <Alindi baslikRef={sonuc} />;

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
        hatalar={hatalar}
        degistir={(d) => {
          setDegerler((o) => ({ ...o, ...d }));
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
      <p className={s.not}>Bu formda tapu ya da ada-parsel bilgisi istemiyoruz.</p>
      <details className={s.aydinlatma}>
        <summary>Aydınlatma metni</summary>
        {aydinlatma.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </details>
    </form>
  );
}

export function Gonder({ gidiyor, mesaj, ornek }: { gidiyor: boolean; mesaj: string; ornek?: boolean }) {
  return (
    <div className={s.gonder}>
      <button type={ornek ? "button" : "submit"} className="dugme" aria-disabled={gidiyor || undefined} disabled={ornek}>
        <span>{gidiyor ? "Gönderiliyor…" : mesaj ? "Tekrar dene" : "Görüşme iste"}</span>
        {!gidiyor && <Ok />}
      </button>
      <p role={ornek ? undefined : "alert"} className={s.genelHata}>
        {mesaj}
      </p>
    </div>
  );
}

export function Alindi({ baslikRef, ornek }: { baslikRef?: React.Ref<HTMLHeadingElement>; ornek?: boolean }) {
  return (
    <div className={s.alindi} data-alindi>
      <h2 ref={baslikRef} tabIndex={-1}>
        {mesajlar.alindi}
      </h2>
      <p>Görüşmeden önce soru listesine bir kez daha bakabilirsiniz.</p>
      {!ornek && (
        <p className={s.baglantilar}>
          {hizmetSirasi.map((t) => (
            <Link key={t} href={`${hizmetler[t].yol}#liste`} className="metin-baglanti">
              {{ arsa: "Arsa soruları", daire: "Tadilat soruları", bina: "Bina soruları" }[t]}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}
