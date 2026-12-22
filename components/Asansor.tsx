"use client";

import { useEffect, useRef } from "react";
import s from "./Asansor.module.css";

/**
 * Sayfanın kenarındaki asansör göstergesi. Kabin kaydırmayla iner; bunu tarayıcı kendi zaman çizelgesiyle yapar.
 * Betik yalnız durakların yerini ölçer. Desteklenmeyen tarayıcıda hiç görünmez.
 */
export function Asansor({ duraklar }: { duraklar: readonly { id: string; ad: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const olc = () => {
      const yol = document.documentElement.scrollHeight - innerHeight;
      el.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
        const h = document.getElementById(duraklar[i]!.id);
        if (h) li.style.setProperty("--y", String(Math.min(1, (h.getBoundingClientRect().top + scrollY) / yol)));
      });
    };
    const g = new ResizeObserver(olc);
    g.observe(document.body);
    return () => g.disconnect();
  }, [duraklar]);
  return (
    <nav ref={ref} className={s.asansor} aria-label="Bölümler" data-yazdirma="gizle" data-js-gerek>
      <span className={s.kabin} aria-hidden="true" />
      <ol>
        {duraklar.map((d) => (
          <li key={d.id}>
            <a href={`#${d.id}`}>
              <span>{d.ad}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
