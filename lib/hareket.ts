"use client";

import { useSyncExternalStore } from "react";

/** İlk boyamadan önce çalışan betik (app/layout.tsx) html[data-hareket] değerini yazar; burası onu okur ve değiştirir. */
export const HAREKET_ANAHTARI = "pv-hareket";
const OLAY = "pv-hareket";
const sorgu = "(prefers-reduced-motion: reduce)";

export type Hareket = { az: boolean; cihaz: boolean };

const abone = (f: () => void) => {
  const mq = matchMedia(sorgu);
  const degisti = () => {
    uygula(tercih() === "az");
    f();
  };
  mq.addEventListener("change", degisti);
  addEventListener(OLAY, f);
  return () => {
    mq.removeEventListener("change", degisti);
    removeEventListener(OLAY, f);
  };
};

function tercih(): string | null {
  try {
    return localStorage.getItem(HAREKET_ANAHTARI);
  } catch {
    return null;
  }
}

function uygula(kullaniciAz: boolean) {
  document.documentElement.dataset.hareket = kullaniciAz || matchMedia(sorgu).matches ? "az" : "tam";
}

export function hareketiAyarla(az: boolean): void {
  try {
    if (az) localStorage.setItem(HAREKET_ANAHTARI, "az");
    else localStorage.removeItem(HAREKET_ANAHTARI);
  } catch {
    /* depolama kapalıysa tercih bu sayfa boyunca geçerli kalır */
  }
  uygula(az);
  dispatchEvent(new Event(OLAY));
}

/** Şu anki hareket durumu; React dışında da okunabilir. */
export const hareketAz = () => document.documentElement.dataset.hareket === "az";

const oku = () => (hareketAz() ? 1 : 0) | (matchMedia(sorgu).matches ? 2 : 0);

export function useHareket(): Hareket {
  const v = useSyncExternalStore(abone, oku, () => 0);
  return { az: (v & 1) === 1, cihaz: (v & 2) === 2 };
}
