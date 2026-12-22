// Sahte teslim kanalı. Davranış telefonun son iki hanesinden seçilir; paralel testler birbirini etkilemez.
//   …02: ilk istek 500, sonraki 200   …03: hiç yanıt vermez   …04: 700 ms gecikmeli 200   diğerleri: 200
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
const [, , port, sir] = process.argv;
const kayit = [];
createServer((q, s) => {
  if (q.url === "/saglik") return s.end("tamam");
  if (q.url?.startsWith("/kayit/")) {
    s.setHeader("content-type", "application/json");
    return s.end(JSON.stringify(kayit.filter((k) => k.govde.telefon === decodeURIComponent(q.url.slice(7)))));
  }
  let ham = "";
  q.on("data", (d) => (ham += d));
  q.on("end", () => {
    const beklenen = "sha256=" + createHmac("sha256", sir).update(`${q.headers["x-peravista-zaman"]}.${ham}`).digest("hex");
    if (q.headers["x-peravista-imza"] !== beklenen) return void s.writeHead(401).end();
    const govde = JSON.parse(ham), son = govde.telefon.slice(-2);
    const once = kayit.some((k) => k.govde.telefon === govde.telefon);
    kayit.push({ govde, anahtar: q.headers["idempotency-key"] });
    if (son === "03") return;
    if (son === "02" && !once) return void s.writeHead(500).end();
    setTimeout(() => s.writeHead(200).end("{}"), son === "04" ? 700 : 0);
  });
}).listen(Number(port), "127.0.0.1");
