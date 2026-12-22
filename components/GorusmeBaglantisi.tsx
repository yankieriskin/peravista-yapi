"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { gorusmeAc } from "@/lib/gorusme/ac";
import type { Konu } from "@/lib/gorusme/tipler";

type Ozellik = { konu?: Konu; secim?: string; className?: string; children: ReactNode };

/** Görüşme penceresini açar. Betik yoksa ya da pencere yüklenmediyse /iletisim sayfasına giden sıradan bir bağlantıdır. */
export function GorusmeBaglantisi({ konu = "daire", secim, className = "dugme", children }: Ozellik) {
  return (
    <Link
      href={konu === "daire" ? "/iletisim" : `/iletisim?konu=${konu}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (gorusmeAc({ konu, secim })) e.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
