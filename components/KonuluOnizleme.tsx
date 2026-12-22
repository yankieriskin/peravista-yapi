"use client";

import { useSearchParams } from "next/navigation";
import { konular } from "@/lib/gorusme/tipler";
import { FormOnizleme } from "./FormOnizleme";

/** Sunucusuz kopyada adresteki konuyu (?konu=arsa) tarayıcı okur. */
export function KonuluOnizleme() {
  const ham = useSearchParams().get("konu");
  const konu = konular.find((k) => k === ham) ?? "belirsiz";
  return <FormOnizleme key={konu} konu={konu} />;
}
