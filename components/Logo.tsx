import { ISARET_KUTU, KAT, ORTA_P, ORTA_V, SERIT_P, SERIT_V, YAZI_KUTU, YAZI_VISTA, YAZI_YAPI } from "@/lib/logo";

type Ozellik = { /** Sayfada tekrar etmeyen ad */ kimlik: string; className?: string; ref?: React.Ref<SVGSVGElement>; /** Şerit ışıkla çizilir (CSS: .serit-p, .serit-v) */ cizilen?: boolean };

/** İşaret: iki kattan oluşan PV şeridi. */
export function Isaret({ kimlik, className, ref, cizilen }: Ozellik) {
  return (
    <svg ref={ref} viewBox={ISARET_KUTU} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${kimlik}-kat`} gradientUnits="userSpaceOnUse" x1={KAT.x1} y1={KAT.y1} x2={KAT.x2} y2={KAT.y2}>
          {KAT.tonlar.map(([k, t]) => (
            <stop key={k} offset={k} stopColor={`rgb(${t} ${t} ${t})`} />
          ))}
        </linearGradient>
        {cizilen && (
          <>
            <mask id={`${kimlik}-p`} maskUnits="userSpaceOnUse" x="380" y="240" width="510" height="520">
              <path className="serit-p" d={ORTA_P} pathLength={1} stroke="#fff" strokeWidth="112" fill="none" />
            </mask>
            <mask id={`${kimlik}-v`} maskUnits="userSpaceOnUse" x="380" y="240" width="510" height="520">
              <path className="serit-v" d={ORTA_V} pathLength={1} stroke="#fff" strokeWidth="112" fill="none" />
            </mask>
          </>
        )}
      </defs>
      <path d={SERIT_V} fill={`url(#${kimlik}-kat)`} mask={cizilen ? `url(#${kimlik}-v)` : undefined} />
      <path d={SERIT_P} fill="#fff" mask={cizilen ? `url(#${kimlik}-p)` : undefined} />
    </svg>
  );
}

/** Logonun yazısı: PERA VISTA, altında YAPI. */
export function LogoYazisi({ className }: { className?: string }) {
  return (
    <svg viewBox={YAZI_KUTU} className={className} aria-hidden="true">
      <path d={YAZI_VISTA} fill="currentColor" fillRule="evenodd" />
      <path d={YAZI_YAPI} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
