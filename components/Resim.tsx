import { kareYolu, kaynaklar, type Kare } from "@/lib/gorsel";

type Ozellik = {
  /** Varsayılan (telefon) kare */
  kare: Kare;
  sizes: string;
  /** Başka ekran biçiminde kullanılacak kare */
  genis?: { kare: Kare; kosul: string; sizes: string };
  oncelikli?: boolean;
  alt: string;
  className?: string;
  ref?: React.Ref<HTMLImageElement>;
  /** Resim çizilmeye hazır olunca */
  geldi?: () => void;
};

/** Hazır oda karesi: AVIF ve WebP, telefona ve geniş ekrana ayrı kadraj. */
export function Resim({ kare, sizes, genis, oncelikli, alt, className, ref, geldi }: Ozellik) {
  return (
    <picture>
      {genis &&
        (["avif", "webp"] as const).map((u) => (
          <source key={u} media={genis.kosul} type={`image/${u}`} srcSet={kaynaklar(genis.kare, u)} sizes={genis.sizes} width={genis.kare.en} height={genis.kare.boy} />
        ))}
      <source type="image/avif" srcSet={kaynaklar(kare, "avif")} sizes={sizes} />
      <img
        ref={ref}
        src={kareYolu(kare.ad, kare.enler[1] ?? kare.enler[0]!, "webp")}
        srcSet={kaynaklar(kare, "webp")}
        sizes={sizes}
        width={kare.en}
        height={kare.boy}
        alt={alt}
        className={className}
        loading={oncelikli ? "eager" : "lazy"}
        fetchPriority={oncelikli ? "high" : "auto"}
        decoding={oncelikli ? "sync" : "async"} // büyük oda yazıyla aynı karede gelir
        onLoad={geldi}
        draggable={false}
      />
    </picture>
  );
}
