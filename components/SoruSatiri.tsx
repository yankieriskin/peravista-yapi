"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Hizmet sayfasındaki soru satırı: okuma hizasına gelince numarasının penceresi yanar. Betiksiz hepsi yanıktır. */
export function SoruSatiri({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const [yanik, setYanik] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const g = new IntersectionObserver(([k]) => k && setYanik(k.isIntersecting || k.boundingClientRect.top < 0), { rootMargin: "0px 0px -30% 0px" });
    g.observe(ref.current);
    return () => g.disconnect();
  }, []);
  return (
    <li ref={ref} data-yanik={yanik || undefined}>
      {children}
    </li>
  );
}
