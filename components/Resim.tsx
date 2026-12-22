import type { Gorsel, Ikili } from "@/icerik/gorseller";
import { DIKEY, dizi, yedek } from "@/lib/gorsel";

type Ozellik = {
  kaynak: Ikili | Gorsel;
  /** Hareketi azaltan cihazlarda bunun yerine görünür */
  sakin?: Ikili;
  sizes: string;
  sizesDikey?: string;
  /** Dikey karenin kullanılacağı ekranlar */
  dikey?: string;
  oncelikli?: boolean;
  alt: string;
  className?: string;
  katman?: string;
  imgRef?: React.Ref<HTMLImageElement>;
  onError?: () => void;
};

const Kaynaklar = ({ g, media, sizes }: { g: Gorsel; media?: string; sizes: string }) => (
  <>
    <source media={media} type="image/avif" srcSet={dizi(g, "avif")} sizes={sizes} width={g.en} height={g.boy} />
    <source media={media} type="image/webp" srcSet={dizi(g, "webp")} sizes={sizes} width={g.en} height={g.boy} />
  </>
);

/** Hazır akşam karesi. Yatay ve dikey ekran için ayrı kadraj seçer. */
export function Resim({ kaynak, sakin, sizes, sizesDikey = "100vw", dikey = DIKEY, oncelikli, alt, className, katman, imgRef, onError }: Ozellik) {
  const genis = "genis" in kaynak ? kaynak.genis : kaynak;
  const SAKIN = "(prefers-reduced-motion: reduce)";
  return (
    <picture>
      {sakin && (
        <>
          <Kaynaklar g={sakin.dikey} media={`${SAKIN} and ${dikey}`} sizes={sizesDikey} />
          <Kaynaklar g={sakin.genis} media={SAKIN} sizes={sizes} />
        </>
      )}
      {"dikey" in kaynak && <Kaynaklar g={kaynak.dikey} media={dikey} sizes={sizesDikey} />}
      <Kaynaklar g={genis} sizes={sizes} />
      <img
        ref={imgRef}
        src={yedek(genis)}
        width={genis.en}
        height={genis.boy}
        alt={alt}
        className={className}
        loading={oncelikli ? "eager" : "lazy"}
        fetchPriority={oncelikli ? "high" : "auto"}
        decoding="async"
        draggable={false}
        data-katman={katman}
        onError={onError}
      />
    </picture>
  );
}
