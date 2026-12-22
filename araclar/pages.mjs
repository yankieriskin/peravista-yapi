// Sitenin GitHub Pages kopyası: sunucusuz, form kapalı, arama motorlarına kapalı.
//   npm run pages            -> .next-pages klasörüne derler
//   npm run pages -- --yukle -> derler ve gh-pages dalına gönderir (önce `gh auth login` gerekir)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ADRES = "https://yankieriskin.github.io/peravista-yapi";
const DAL = "gh-pages";
const kok = path.resolve(import.meta.dirname, "..");
const cikti = path.join(kok, ".next-pages");
const kos = (komut, girdi, ek = {}) => execFileSync(komut, girdi, { cwd: kok, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, ...ek } }).trim();

rmSync(cikti, { recursive: true, force: true });
execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  cwd: kok,
  stdio: "inherit",
  env: { ...process.env, PERAVISTA_PAGES: ADRES, PERAVISTA_DERLEME: ".next-pages", SITE_ORTAM: "", GORUSME_WEBHOOK_URL: "", GORUSME_WEBHOOK_SECRET: "" },
});
if (!existsSync(path.join(cikti, "index.html"))) throw new Error("Derleme çıktısı yok: .next-pages/index.html");
// Gerçek proje yokken "Projelerimiz" adresi 404 vermeli.
if (existsSync(path.join(cikti, "projeler/yok"))) rmSync(path.join(cikti, "projeler"), { recursive: true });
for (const f of readdirSync(cikti, { recursive: true })) if (path.basename(f) === ".DS_Store") rmSync(path.join(cikti, f));
// Pages, _next klasörünü bu dosya olmadan atlar.
writeFileSync(path.join(cikti, ".nojekyll"), "");

if (process.argv.includes("--yukle")) {
  // Çalışma klasörüne ve main dalına dokunmadan, çıktıyı ayrı bir dizinle gh-pages dalına yazar.
  const gecici = mkdtempSync(path.join(tmpdir(), "pages-"));
  const git = (...g) => kos("git", ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", ...g], { GIT_INDEX_FILE: path.join(gecici, "dizin") });
  try {
    git("--work-tree", cikti, "add", "-A", "-f", ".");
    const agac = git("write-tree");
    const uzak = git("ls-remote", "origin", `refs/heads/${DAL}`).split("\t")[0];
    if (uzak) git("fetch", "-q", "origin", DAL);
    const kayit = git("commit-tree", agac, ...(uzak ? ["-p", uzak] : []), "-m", `Pages kopyası: ${kos("git", ["rev-parse", "--short", "HEAD"])}`);
    git("push", "-q", "origin", `${kayit}:refs/heads/${DAL}`);
    console.log(`Gönderildi: ${ADRES}/ (yenilenmesi bir iki dakika sürebilir)`);
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
}
