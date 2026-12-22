// Yayına hazırlık denetimi: npm run hazirlik
// Eksik kalan gerçek bilgileri listeler; engelleyici eksik varsa 1 koduyla çıkar. Gizli değerleri yazdırmaz.
import { aydinlatma } from "../icerik/belgeler.ts";
import { kurum } from "../icerik/kurum.ts";
import { yayindakiProjeler } from "../icerik/projeler.ts";

const env = process.env;
const adres = env.GORUSME_WEBHOOK_URL?.trim() ?? "";
const engel: string[] = [];
const not: string[] = [];

if (!/^https:\/\//.test(adres)) engel.push("GORUSME_WEBHOOK_URL yok ya da HTTPS değil: form önizlemede kalır, talep alınmaz.");
if ((env.GORUSME_WEBHOOK_SECRET?.trim() ?? "").length < 24) engel.push("GORUSME_WEBHOOK_SECRET yok ya da 24 karakterden kısa.");
if (!aydinlatma.onayli || aydinlatma.paragraflar.length === 0) engel.push("Şirketin onayladığı aydınlatma metni yok (icerik/belgeler.ts).");
if (env.SITE_ORTAM !== "yayin") engel.push("SITE_ORTAM=yayin değil: site arama motorlarına kapalı.");
if (env.PERAVISTA_TEST) engel.push("PERAVISTA_TEST tanımlı; yayın ortamından kaldırın.");
if (!kurum.ticariUnvan) engel.push("Ticari unvan doğrulanmadı (icerik/kurum.ts).");
if (!kurum.telefon && !kurum.eposta) engel.push("Doğrulanmış telefon ya da e-posta yok: form dışında iletişim yolu görünmüyor.");
if (!kurum.adres) not.push("Açık adres yok; altbilgide gösterilmiyor.");
if (!kurum.whatsapp) not.push("WhatsApp numarası yok; bağlantı gösterilmiyor.");
if (yayindakiProjeler.length === 0) not.push("Belgelenmiş proje yok; “Projelerimiz” menüde, haritada ve sayfa olarak kapalı.");
not.push("Logo geçici kimliktir: components/Imza.tsx, app/icon.svg, public/peravista/pv.svg.");

console.log(engel.length ? "YAYINDAN ÖNCE TAMAMLANMALI" : "Engelleyici eksik yok.");
for (const e of engel) console.log("  ✗ " + e);
console.log("\nBİLGİ");
for (const n of not) console.log("  · " + n);
process.exitCode = engel.length ? 1 : 0;
