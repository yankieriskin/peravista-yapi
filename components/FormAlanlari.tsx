import { metin as yazi } from "@/icerik/metin";
import { konuAdlari, konular, secimBul, type FormDegerleri } from "@/lib/gorusme/tipler";
import { Numune } from "./Numune";
import s from "./GorusmeFormu.module.css";

export type AlanHatalari = Partial<Record<keyof FormDegerleri, string>>;

type Ozellik = {
  /** Aynı sayfada iki form çakışmasın diye kimlik öneki */
  on: string;
  degerler: FormDegerleri;
  /** Sitede beğenilen malzeme; yalnız konusu o oda olarak kaldıkça görünür */
  secim?: string;
  hatalar?: AlanHatalari;
  kapali?: boolean;
  /** Kapalı alana dokunulunca: neden yazılamadığı söylenir */
  kapaliyaDokununca?: () => void;
  degistir?: (d: Partial<FormDegerleri>) => void;
};

/** Görüşme formunun alanları: konu, telefon, ad. Hem gerçek form hem önizleme bunu çizer. */
export function FormAlanlari({ on, degerler: d, secim, hatalar = {}, kapali, kapaliyaDokununca, degistir }: Ozellik) {
  const begendigi = secim?.startsWith(`${d.konu}-`) ? secimBul(secim) : null;
  const metin = (ad: "telefon" | "ad") => ({
    id: `${on}-${ad}`,
    name: ad,
    value: d[ad],
    readOnly: !degistir,
    disabled: kapali,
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
    <div className={s.alanlar}>
      <fieldset className={s.konu}>
        <legend className={s.etiket}>Neresi için?</legend>
        <div className={s.secenekler}>
          {konular.map((k) => (
            <label key={k}>
              <input type="radio" name="konu" value={k} checked={d.konu === k} readOnly={!degistir} onChange={() => degistir?.({ konu: k })} />
              <span>{konuAdlari[k]}</span>
            </label>
          ))}
        </div>
        {begendigi && (
          <p className={s.begendigi}>
            <Numune parca={begendigi.parca} className={s.numune!} />
            {begendigi.ad}
          </p>
        )}
        {hata("konu")}
      </fieldset>
      <div className={s.alan} onClick={kapali ? kapaliyaDokununca : undefined}>
        <label htmlFor={`${on}-telefon`} className={s.etiket}>
          Telefonunuz
        </label>
        <input
          {...metin("telefon")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="05xx xxx xx xx"
          required
          maxLength={32}
          aria-describedby={`${hatalar.telefon ? `${on}-telefon-hata ` : ""}${on}-telefon-not`}
        />
        {hata("telefon")}
        <p id={`${on}-telefon-not`} className={s.alanNotu}>
          {yazi.form.sonra}
        </p>
      </div>
      <div className={s.alan} onClick={kapali ? kapaliyaDokununca : undefined}>
        <label htmlFor={`${on}-ad`} className={s.etiket}>
          Adınız <span>isteğe bağlı</span>
        </label>
        <input {...metin("ad")} type="text" autoComplete="name" maxLength={80} aria-describedby={hatalar.ad ? `${on}-ad-hata` : undefined} />
        {hata("ad")}
      </div>
    </div>
  );
}
