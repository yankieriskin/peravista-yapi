"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { sade } from "@/lib/yol";

const bos = () => () => {};

/** Sunucuda ve ilk çizimde false, tarayıcıda true. */
export const useTarayicida = () => useSyncExternalStore(bos, () => true, () => false);

export const usePaylasimVar = () =>
  useSyncExternalStore(bos, () => typeof navigator.share === "function", () => false);

/** Öğe ilk kez görünür olunca data-gorundu yazar. İçeriği saklamaz; yalnız çizgi hareketini başlatır. */
export function useGorundu<T extends Element>(oran = 0.35) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const g = new IntersectionObserver(
      ([k]) => {
        if (!k?.isIntersecting) return;
        el.setAttribute("data-gorundu", "");
        g.disconnect();
      },
      { threshold: oran },
    );
    g.observe(el);
    return () => g.disconnect();
  }, [oran]);
  return ref;
}

type Gecmis = { navigation?: { currentEntry?: { key?: string } | null } };
const kayit = () => (window as Gecmis).navigation?.currentEntry?.key ?? location.pathname;

/**
 * Geri tuşunda konumu tarayıcı getirir. Sayfa geçişi sürerken hemen geri basılırsa eski sayfa daha kısadır ve
 * konum kırpılır; o durumda çıkarken not edilen yere dönülür. Not yalnız bellekte durur.
 */
export function useKonumuKoru(yol: string) {
  const not = useRef({ yerler: new Map<string, number>(), kayit: "", yol, donus: undefined as number | undefined });
  useEffect(() => {
    const n = not.current;
    n.kayit = kayit();
    const tik = () => n.yerler.set(n.kayit, scrollY);
    const geri = () => {
      n.kayit = kayit();
      n.donus = sade(location.pathname) === n.yol ? undefined : n.yerler.get(n.kayit);
    };
    addEventListener("click", tik, true);
    addEventListener("popstate", geri);
    return () => {
      removeEventListener("click", tik, true);
      removeEventListener("popstate", geri);
    };
  }, []);
  useLayoutEffect(() => {
    const n = not.current, y = n.donus;
    n.yol = yol;
    n.kayit = kayit();
    n.donus = undefined;
    if (y !== undefined && Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: "instant" });
  }, [yol]);
}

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
