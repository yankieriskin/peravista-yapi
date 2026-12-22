import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ok } from "@/components/Ok";
import { hizmetler } from "@/icerik/hizmetler";
import { yayindakiProjeler } from "@/icerik/projeler";
import { sayfaMeta } from "@/lib/meta";
import { SUNUCUSUZ, dosya } from "@/lib/yol";
import s from "../projeler.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  // Sunucusuz derleme en az bir sayfa ister; "yok" 404 içeriğidir ve araclar/pages.mjs onu siler.
  if (SUNUCUSUZ && yayindakiProjeler.length === 0) return [{ slug: "yok" }];
  return yayindakiProjeler.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projeler/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = yayindakiProjeler.find((x) => x.slug === slug);
  return p ? sayfaMeta({ yol: `/projeler/${p.slug}`, baslik: p.ad, aciklama: p.ozet }) : {};
}

export default async function ProjeSayfasi({ params }: PageProps<"/projeler/[slug]">) {
  const { slug } = await params;
  const p = yayindakiProjeler.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <main id="icerik" className={s.sayfa}>
      <h1>{p.ad}</h1>
      <p className={s.ozet}>{p.ozet}</p>
      <dl className={s.kunye}>
        {[
          ["Yer", p.yer],
          ["Durum", p.durum],
          ["PeraVista Yapı’nın rolü", p.firmaninRolu],
          ...p.kunye.map((k) => [k.baslik, k.deger]),
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {p.fotograflar.map((f, i) => (
        <figure key={f.yol}>
          <Image src={dosya(f.yol)} width={f.en} height={f.boy} alt={f.alt} sizes="(min-width: 900px) 88vw, 100vw" loading={i === 0 ? "eager" : "lazy"} />
          <figcaption>Saha fotoğrafı, {f.tarih}</figcaption>
        </figure>
      ))}
      <Link href={`/iletisim?konu=${p.hizmet}`} className="dugme">
        {hizmetler[p.hizmet].birincil}
        <Ok />
      </Link>
    </main>
  );
}
