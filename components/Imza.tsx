import s from "./Imza.module.css";

/**
 * Geçici kimlik. Gerçek logo gelince yalnız bu dosyayı, app/icon.svg ve public/peravista/pv.svg’yi değiştirin.
 * İşaret: P’nin karnı, yuvarlatılmış balkonun kavisidir; aynı çizgi V’ye iner.
 */
export function Isaret({ boy = 38 }: { boy?: number }) {
  return (
    <svg width={boy} height={boy} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={s.isaret}>
      <path d="M8 34V7h9.5C24 7 27 11 27 15.5S24 24 17.5 24H8" stroke="currentColor" strokeWidth="1.7" />
      <path d="m17.5 24 6.5 10L34 7" stroke="var(--isaret-kavis, var(--bronz))" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function Imza() {
  return (
    <span className={s.imza}>
      <Isaret />
      <span className={s.ad}>
        PeraVista
        <svg className={s.kavis} viewBox="0 0 108 9" fill="none" aria-hidden="true">
          <path d="M.5.7H99q8 0 8 7.8" pathLength={1} stroke="var(--bronz)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>
      <span className={s.yapi}>YAPI</span>
    </span>
  );
}
