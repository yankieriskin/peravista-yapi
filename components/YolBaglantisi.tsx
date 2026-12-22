"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { HizmetTuru } from "@/icerik/hizmetler";
import { olay } from "@/lib/olay";
import { onizle } from "@/lib/onizleme";

type Ozellik = {
  href: string;
  tur: HizmetTuru;
  className?: string;
  /** Üstüne gelinince ana sahne bu yolu gösterir */
  onizlemeli?: boolean;
  children: ReactNode;
};

export function YolBaglantisi({ href, tur, className, onizlemeli, children }: Ozellik) {
  const sahne = onizlemeli && {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && onizle(tur),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && onizle(null),
    onFocus: (e: React.FocusEvent) => e.currentTarget.matches(":focus-visible") && onizle(tur),
    onBlur: () => onizle(null),
  };
  return (
    <Link href={href} className={className} onClick={() => olay("hizmet_secimi", tur)} {...sahne}>
      {children}
    </Link>
  );
}
