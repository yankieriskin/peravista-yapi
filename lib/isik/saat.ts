/** Sitenin tek saati. İş yokken durur. */
type Is = (simdi: number) => void;

const isler = new Set<Is>();
let kare = 0;

const vur = (simdi: number) => {
  kare = isler.size ? requestAnimationFrame(vur) : 0;
  for (const f of isler) f(simdi);
};

export function saate(f: Is): () => void {
  isler.add(f);
  kare ||= requestAnimationFrame(vur);
  return () => isler.delete(f);
}
