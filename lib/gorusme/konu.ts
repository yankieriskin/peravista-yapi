import { useSyncExternalStore } from "react";
import type { Konu } from "./tipler";

/** Formda seçili konu. /iletisim sayfasındaki oda bunun ışığını yakar. */
let secili: Konu | null = null;
const dinleyenler = new Set<() => void>();

export function konuyuBildir(k: Konu | null) {
  if (k === secili) return;
  secili = k;
  for (const f of dinleyenler) f();
}
const abone = (f: () => void) => {
  dinleyenler.add(f);
  return () => void dinleyenler.delete(f);
};
export const useSeciliKonu = (ilk: Konu): Konu => useSyncExternalStore(abone, () => secili ?? ilk, () => ilk);
