import Link from "next/link";
import { notFound } from "next/navigation";
import { yayindakiProjeler } from "@/icerik/projeler";
import { sayfaMeta } from "@/lib/meta";
import s from "./projeler.module.css";

export const metadata = sayfaMeta({ yol: "/projeler", baslik: "Projelerimiz", aciklama: "PeraVista Yapı’nın belgelenmiş projeleri: yer, durum, firmanın rolü ve tarihli saha fotoğrafları." });

/** Gerçek proje eklenene kadar bu adres 404 verir. */
export default function Projeler() {
  if (yayindakiProjeler.length === 0) notFound();
  return (
    <main id="icerik" className={s.sayfa}>
      <h1>Projelerimiz</h1>
      <ul className={s.liste}>
        {yayindakiProjeler.map((p) => (
          <li key={p.slug}>
            <Link href={`/projeler/${p.slug}`}>
              <h2>{p.ad}</h2>
              <p>
                {p.yer} · {p.durum}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
