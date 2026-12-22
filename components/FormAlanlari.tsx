import type { ReactNode } from "react";
import { konuAdlari, konular, type FormDegerleri } from "@/lib/gorusme/tipler";
import s from "./GorusmeFormu.module.css";

export type AlanHatalari = Partial<Record<keyof FormDegerleri, string>>;

type Ozellik = {
  /** Aynı sayfada iki form (gerçek ve örnek) çakışmasın diye kimlik öneki */
  on: string;
  degerler: FormDegerleri;
  hatalar?: AlanHatalari;
  kapali?: boolean;
  degistir?: (d: Partial<FormDegerleri>) => void;
  children?: ReactNode;
};

/** Görüşme formunun alanları. Hem gerçek form hem örnek akış bunu çizer. */
export function FormAlanlari({ on, degerler: d, hatalar = {}, kapali, degistir, children }: Ozellik) {
  const metin = (ad: "telefon" | "ad" | "yer") => ({
    id: `${on}-${ad}`,
    name: ad,
    value: d[ad],
    readOnly: !degistir,
    "aria-invalid": hatalar[ad] ? true : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => degistir?.({ [ad]: e.target.value }),
  });
  const hata = (ad: keyof FormDegerleri) =>
    hatalar[ad] && (
      <p id={`${on}-${ad}-hata`} className={s.hata}>
        {hatalar[ad]}
      </p>
    );
  return (
    <fieldset className={s.alanlar} disabled={kapali}>
      <legend className="yalniz-okuyucu">Görüşme talebi</legend>
      <div role="radiogroup" aria-labelledby={`${on}-konu`} className={s.konu}>
        <p id={`${on}-konu`} className={s.etiket}>
          Ne hakkında konuşalım?
        </p>
        <div className={s.secenekler}>
          {konular.map((k) => (
            <label key={k}>
              <input type="radio" name="konu" value={k} checked={d.konu === k} readOnly={!degistir} onChange={() => degistir?.({ konu: k })} />
              <span>{konuAdlari[k]}</span>
            </label>
          ))}
        </div>
        {hata("konu")}
      </div>

      <div className={s.alan}>
        <label htmlFor={`${on}-telefon`} className={s.etiket}>
          Geri aranacak telefon
        </label>
        <input
          {...metin("telefon")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={32}
          aria-describedby={`${on}-telefon-ornek${hatalar.telefon ? ` ${on}-telefon-hata` : ""}`}
        />
        <p id={`${on}-telefon-ornek`} className={s.yardim}>
          Örnek: <span>05xx xxx xx xx</span> ya da <span>+90 5xx xxx xx xx</span>
        </p>
        {hata("telefon")}
      </div>

      <div className={s.ikili}>
        <div className={s.alan}>
          <label htmlFor={`${on}-ad`} className={s.etiket}>
            Adınız <span>isteğe bağlı</span>
          </label>
          <input {...metin("ad")} type="text" autoComplete="name" maxLength={80} aria-describedby={hatalar.ad ? `${on}-ad-hata` : undefined} />
          {hata("ad")}
        </div>
        <div className={s.alan}>
          <label htmlFor={`${on}-yer`} className={s.etiket}>
            İl / ilçe <span>isteğe bağlı</span>
          </label>
          <input {...metin("yer")} type="text" autoComplete="address-level2" maxLength={80} aria-describedby={hatalar.yer ? `${on}-yer-hata` : undefined} />
          {hata("yer")}
        </div>
      </div>
      {children}
    </fieldset>
  );
}
