/** Sitenin tek saati. İş yokken durur. */
type Is = (simdi: number) => void;

const isler = new Set<Is>();
let kare = 0, once = 0, aralik = 1000;

const vur = (simdi: number) => {
  const d = simdi - once;
  once = simdi;
  if (d > 4 && d < aralik) aralik = d;
  kare = isler.size ? requestAnimationFrame(vur) : 0;
  for (const f of isler) f(simdi);
};

export function saate(f: Is): () => void {
  isler.add(f);
  kare ||= requestAnimationFrame(vur);
  return () => isler.delete(f);
}

/** Ekranın kendi kare aralığı (ms). Pil tasarrufunda telefon saniyede 30 kareye iner; bu, yavaşlık sayılmaz. */
export const ekranAraligi = () => aralik;

// Aralık, ağır iş başlamadan ölçülür.
if (typeof window !== "undefined") {
  let n = 0;
  const birak = saate(() => ++n > 24 && birak());
}
