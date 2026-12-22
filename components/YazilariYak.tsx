"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { hareketAz } from "@/lib/hareket";

/**
 * Ekranın altında kalan yazılar görününce ışıkla gelir. İçerik baştan görünürdür;
 * bekleme yalnız burada, betik çalışınca ve yalnız ekran dışındaki yazılara verilir.
 */
export function YazilariYak() {
  const yol = usePathname();
  useEffect(() => {
    if (hareketAz()) return;
    const g = new IntersectionObserver(
      (kayitlar) => {
        for (const k of kayitlar) {
          if (!k.isIntersecting) continue;
          k.target.removeAttribute("data-bekle");
          g.unobserve(k.target);
        }
      },
      { rootMargin: "0px 0px -14% 0px", threshold: 0.2 },
    );
    const ogeler = [...document.querySelectorAll<HTMLElement>("main .yanar, [data-yanar]")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    for (const el of ogeler) {
      el.setAttribute("data-bekle", "");
      g.observe(el);
    }
    return () => {
      g.disconnect();
      for (const el of ogeler) el.removeAttribute("data-bekle");
    };
  }, [yol]);
  return null;
}
