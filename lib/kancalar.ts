import { useEffect, useState, type KeyboardEvent, type RefObject } from "react";

/** Sekme listesinde ok tuşları, Home ve End. */
export function sekmeTuslari(e: KeyboardEvent<HTMLElement>, sira: number, adet: number, sec: (i: number) => void) {
  const hedef = {
    ArrowRight: (sira + 1) % adet,
    ArrowDown: (sira + 1) % adet,
    ArrowLeft: (sira - 1 + adet) % adet,
    ArrowUp: (sira - 1 + adet) % adet,
    Home: 0,
    End: adet - 1,
  }[e.key];
  if (hedef === undefined) return;
  e.preventDefault();
  sec(hedef);
  e.currentTarget.closest("[role=tablist]")?.querySelectorAll<HTMLElement>("[role=tab]")[hedef]?.focus();
}

/**
 * Telefon arka plandayken ekran kartı sahneyi bırakabilir. Dönen sayı tekse sahne düşmüştür ve hazır resim görünür;
 * çift olunca sahne yeniden kurulur. Sahneyi kuran etki bu sayıya bağlanır.
 */
export function useSahneNo(tuval: RefObject<HTMLCanvasElement | null>): number {
  const [no, setNo] = useState(0);
  useEffect(() => {
    const t = tuval.current!, sil = new AbortController();
    t.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // tarayıcı sahneyi geri verebilsin
      setNo((n) => n | 1);
    }, { signal: sil.signal });
    t.addEventListener("webglcontextrestored", () => setNo((n) => (n | 1) + 1), { signal: sil.signal });
    return () => sil.abort();
  }, [tuval]);
  return no;
}
