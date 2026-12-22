"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { HizmetTuru } from "@/icerik/hizmetler";
import { useKonumuKoru } from "@/lib/kancalar";
import { sade } from "@/lib/yol";
import { HareketDugmesi } from "./HareketDugmesi";
import { Imza } from "./Imza";
import { Ok } from "./Ok";
import s from "./Ust.module.css";

export type MenuOgesi = { ad: string; yol: string; konu?: HizmetTuru };

export function Ust({ menu }: { menu: readonly MenuOgesi[] }) {
  const yol = sade(usePathname());
  useKonumuKoru(yol);
  const [acik, setAcik] = useState(false);
  const dugme = useRef<HTMLButtonElement>(null);
  const konu = menu.find((m) => m.yol === yol)?.konu;
  const gorusme = konu ? `/iletisim?konu=${konu}` : "/iletisim";
  const iletisimde = yol === "/iletisim";

  // Menü açıkken arkadaki içerik odak almaz; Escape kapatır ve odağı düğmeye geri verir.
  useEffect(() => {
    if (!acik) return;
    const arka = document.querySelectorAll<HTMLElement>("main, footer");
    arka.forEach((e) => (e.inert = true));
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAcik(false);
      dugme.current?.focus();
    };
    const genis = matchMedia("(min-width: 1220px)");
    const kapat = () => genis.matches && setAcik(false);
    addEventListener("keydown", tus);
    genis.addEventListener("change", kapat);
    return () => {
      arka.forEach((e) => (e.inert = false));
      removeEventListener("keydown", tus);
      genis.removeEventListener("change", kapat);
    };
  }, [acik]);

  const secili = (hedef: string) => (hedef === yol ? ("page" as const) : undefined);

  return (
    <header className={s.ust} data-acik={acik || undefined} data-yazdirma="gizle">
      <div className={s.ic}>
        <Link href="/" className={s.logo} onClick={() => setAcik(false)}>
          <Imza />
          <span className="yalniz-okuyucu">, ana sayfa</span>
        </Link>

        <nav className={s.menu} aria-label="Ana menü">
          <ul>
            {menu.map((m) => (
              <li key={m.yol}>
                <Link href={m.yol} aria-current={secili(m.yol)}>
                  {m.ad}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href={gorusme} className={`dugme ${s.gorusme}`} aria-current={iletisimde ? "page" : undefined} onClick={() => setAcik(false)}>
          <span className={s.uzun}>Ön görüşme iste</span>
          <span className={s.kisa}>Görüşme iste</span>
        </Link>

        <button
          ref={dugme}
          type="button"
          className={s.dugme}
          aria-expanded={acik}
          aria-controls="dar-menu"
          data-js-gerek
          onClick={() => setAcik((a) => !a)}
        >
          <span className="yalniz-okuyucu">{acik ? "Menüyü kapat" : "Menüyü aç"}</span>
          <span className={s.cizgiler} aria-hidden="true" />
        </button>
      </div>

      <div id="dar-menu" className={s.dar} hidden={!acik}>
        <nav aria-label="Menü">
          <ul>
            {menu.map((m) => (
              <li key={m.yol}>
                <Link href={m.yol} aria-current={secili(m.yol)} onClick={() => setAcik(false)}>
                  {m.ad}
                  <Ok />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <HareketDugmesi />
      </div>
    </header>
  );
}
