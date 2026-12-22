import { randomUUID } from "node:crypto";
import { teslimDurumu } from "@/lib/ortam";
import { gorusmeyiTeslimEt } from "@/lib/gorusme/gonder";
import { gorusmeSemasi } from "@/lib/gorusme/sema";
import { sinirdaMi } from "@/lib/gorusme/sinir";
import { mesajlar, type FormDegerleri, type FormDurumu, type GorusmeYaniti } from "@/lib/gorusme/tipler";

export const dynamic = "force-dynamic";

const EN_FAZLA = 4_096;

function ayniKaynak(istek: Request): boolean {
  const kaynak = istek.headers.get("origin");
  const ev = istek.headers.get("x-forwarded-host") ?? istek.headers.get("host");
  if (!kaynak || !ev) return false;
  try {
    return new URL(kaynak).host === ev;
  } catch {
    return false;
  }
}

/** JavaScript çalışmadan gönderilen form için sade bir yanıt sayfası. Form verisi sayfaya yazılmaz. */
function sayfa(yanit: GorusmeYaniti, kod: number): Response {
  const metin =
    yanit.durum === "alindi"
      ? mesajlar.alindi
      : yanit.kod === "alan"
        ? Object.values(yanit.alanlar).join(" ")
        : yanit.kod === "sinir"
          ? mesajlar.sinir
          : mesajlar.dogrulanamadi;
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Ön görüşme | PeraVista Yapı</title><style>body{margin:0;background:#000;color:#fff;font:18px/1.55 system-ui,sans-serif;padding:12vh 20px}h1{font-size:34px;line-height:1.1;max-width:20ch}a{color:#fff}</style></head><body><h1>${metin}</h1><p><a href="${yanit.durum === "alindi" ? "/" : "/iletisim"}">${yanit.durum === "alindi" ? "Ana sayfaya dön" : "Forma dön"}</a></p></body></html>`;
  return new Response(html, { status: kod, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

/** Form açık mı? Pencere açılmadan önce sorulur; ayarların kendisi dışarı çıkmaz. */
export function GET(): Response {
  const t = teslimDurumu();
  const d: FormDurumu = { hazir: t.hazir, aydinlatma: t.hazir ? t.ayar.aydinlatma.paragraflar : [] };
  return Response.json(d, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(istek: Request): Promise<Response> {
  const tur = istek.headers.get("content-type") ?? "";
  const formMu = tur.startsWith("application/x-www-form-urlencoded");
  const don = (yanit: GorusmeYaniti, kod: number) =>
    formMu ? sayfa(yanit, kod) : Response.json(yanit, { status: kod, headers: { "Cache-Control": "no-store" } });

  if (!ayniKaynak(istek)) return don({ durum: "hata", kod: "istek" }, 403);
  if (!formMu && !tur.startsWith("application/json")) return don({ durum: "hata", kod: "istek" }, 415);

  const teslim = teslimDurumu();
  if (!teslim.hazir) return don({ durum: "hata", kod: "kapali" }, 503);

  const ip = istek.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "bilinmeyen";
  if (sinirdaMi(ip)) return don({ durum: "hata", kod: "sinir" }, 429);

  if (Number(istek.headers.get("content-length") ?? 0) > EN_FAZLA) return don({ durum: "hata", kod: "istek" }, 413);
  let ham: unknown;
  try {
    const metin = await istek.text();
    if (metin.length > EN_FAZLA) return don({ durum: "hata", kod: "istek" }, 413);
    ham = formMu ? Object.fromEntries(new URLSearchParams(metin)) : JSON.parse(metin);
  } catch {
    return don({ durum: "hata", kod: "istek" }, 400);
  }

  const sonuc = gorusmeSemasi.safeParse(ham);
  if (!sonuc.success) {
    const alanlar: Partial<Record<keyof FormDegerleri, string>> = {};
    for (const h of sonuc.error.issues) {
      const alan = h.path[0];
      if (alan === "konu" || alan === "telefon" || alan === "ad") alanlar[alan] ??= h.message;
    }
    if (Object.keys(alanlar).length === 0) return don({ durum: "hata", kod: "istek" }, 400);
    return don({ durum: "hata", kod: "alan", alanlar }, 422);
  }

  const { web, istekNo, ...talep } = sonuc.data;
  // Tuzak alan dolduysa talep iletilmez; başarı da söylenmez.
  if (web) return don({ durum: "hata", kod: "istek" }, 400);

  const alindi = await gorusmeyiTeslimEt({ ...talep, istekNo: istekNo ?? randomUUID() }, teslim.ayar);
  return alindi ? don({ durum: "alindi" }, 200) : don({ durum: "hata", kod: "teslim" }, 502);
}
