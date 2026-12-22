// Oda atölyesi
//   ./oda <salon|ocak|mutfak|eski|banyo|yatak> <dik|yatay> tur=<bak|oda|giris> en=660 boy=880 ornek=128 cikti=/yol/ad [poz=1.6 kon= doy=] [malzeme=değer ...]
//   bak: tek deneme görüntüsü · oda: ışık açık, ışık kapalı, derinlik, öndeki eşya katı ve arkası · giris: ayrı ışık katmanları, dışarısı, derinlik, durağan görüntü
import Foundation
import simd
setbuf(stdout, nil)
let arg = Array(CommandLine.arguments.dropFirst()); guard arg.count >= 2 else { print("oda <sahne> <dik|yatay> ..."); exit(1) }
var sec: [String: String] = [:]; for a in arg.dropFirst(2) { let p = a.split(separator: "=", maxSplits: 1).map(String.init); if p.count == 2 { sec[p[0]] = p[1] } }
func sayi(_ a: String, _ v: Float) -> Float { sec[a].flatMap(Float.init) ?? v }
func uclu(_ a: String, _ v: V3) -> V3 { guard let s = sec[a] else { return v }; let p = s.split(separator: ",").map { Float($0)! }; return V3(p[0], p[1], p[2]) }
let t0 = Date(); let motor = Motor(URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().path + "/isin.metal")
let dik = arg[1] == "dik"; let sahne: Sahne; var kam: Kamera
switch arg[0] {
case "salon": sahne = salon(sec); kam = dik ? salonDik : salonYatay
case "ocak": sahne = ocak(sec); kam = dik ? ocakDik : ocakYatay
case "mutfak": sahne = mutfak(sec); kam = dik ? mutfakDik : mutfakYatay
case "eski": sahne = eskiMutfak(); kam = dik ? mutfakDik : mutfakYatay
case "banyo": sahne = banyo(sec); kam = dik ? banyoDik : banyoYatay
case "yatak": sahne = yatak(sec); kam = dik ? yatakDik : yatakYatay
case "numune": sahne = numune(sec); kam = numuneKam
default: print("bilinmeyen sahne"); exit(1) }
if sec["kam"] == "kose" { kam = dik ? mutfakKoseDik : mutfakKoseYatay }
if let k = sec["kamera"] { let p = k.split(separator: ",").map { Float($0)! }; kam = Kamera(V3(p[0], p[1], p[2]), bak: V3(p[3], p[1], p[4]), tanEn: p[5], kayma: V2(0, p[6]), odak: 4.1, mercek: 0.007) } // deneme: konum, bakılan yer (x, z), açı, kayma
motor.gokIsik = sayi("gok", 0.55); motor.sehir = sayi("sehir", 1.0); motor.ufuk = sayi("ufuk", 0.55); motor.kur(sahne)
let en = Int(sayi("en", 660)), boy = Int(sayi("boy", 880)), N = Int(sayi("ornek", 128)), tm = Int(sayi("temiz", 3)), tur = sec["tur"] ?? "bak", ck = sec["cikti"] ?? "/tmp/oda", giris = tur == "giris"
let s = motor.ciz(kam, en, boy, ornek: N, temiz: tm, harita: tur != "bak", disariAyri: giris); let wb = uclu("wb", V3(0.90, 1, 1.20)); let G = (sec["g"] ?? "1,1,1,1").split(separator: ",").map { Float($0)! }; let T = Tonla(poz: sayi("poz", 1.6), kon: sayi("kon", 1.24), doy: sayi("doy", 1.16)); let lam = sayi("lamba", 3.4), lr = V3(1, 0.955, 0.89)
func lambaEkle(_ a: inout [Float], _ g: Float) { for i in 0..<(en * boy) where s.lamba[i].y > 0 { let q = lr * s.lamba[i].y * g; a[i * 3] += q.x; a[i * 3 + 1] += q.y; a[i * 3 + 2] += q.z } }
func disariEkle(_ a: inout [Float]) { for i in 0..<(en * boy) { let q = V3(s.disari[i].x, s.disari[i].y, s.disari[i].z) * wb * G[0]; a[i * 3] += q.x; a[i * 3 + 1] += q.y; a[i * 3 + 2] += q.z } }
var K = s.topla(G.map { wb * $0 }); var bilgi: [String: Any] = ["en": en, "boy": boy, "konum": [kam.konum.x, kam.konum.y, kam.konum.z], "ileri": [kam.yon.x, kam.yon.y, kam.yon.z], "tan": [kam.tanEn, kam.tanEn * Float(boy) / Float(en)], "kayma": [kam.kayma.x, kam.kayma.y], "poz": T.poz, "kon": T.kon, "doy": T.doy]
let hepsi = sec["yalniz"] != "arka"  // yalniz=arka: öbür dosyalara dokunmadan yalnız eşyanın arkasını yeniden çizer
if giris { disariEkle(&K) }; lambaEkle(&K, lam * G[1]); let hk = haleAlani(K, en, boy); if hepsi { resimYaz(ck + (tur == "bak" ? ".png" : "-acik.png"), hale(K, hk), en, boy, T) }
if tur != "bak", hepsi { let (y, u) = derinlikYaz(ck + "-derinlik.png", s); bilgi["yakin"] = y; bilgi["uzak"] = u; bilgi["on"] = motor.onVar }
if tur == "oda" { let a = sayi("alaca", 2.6), z = sayi("sizinti", 0.035), kis = [wb * a, wb * z, wb * z, wb * z], kapali = sec["kapali"] != "yok" && hepsi; var F = s.topla(kis); lambaEkle(&F, lam * z); let hf = haleAlani(F, en, boy); if kapali { resimYaz(ck + "-kapali.png", hale(F, hf), en, boy, T) }
  // Öndeki eşyaların arkasında kalan yerler: yalnız ince şeritler hâlinde görünür, yarı ölçü yeter.
  // acik: eşyanın parıltısıyla, yalin: onsuz. İkisinin farkı öndeki lambanın çevresine düşen ışıktır; sitede lambayla birlikte kayar.
  if motor.onVar { if hepsi { katYaz(ck + "-kat.png", s) }; let w = en / 2, h = boy / 2, r = motor.ciz(kam, w, h, ornek: Int(sayi("arkaOrnek", Float(max(64, N * 2 / 3)))), temiz: tm, kip: 1); let A = r.topla(G.map { wb * $0 })
    resimYaz(ck + "-arka-acik.png", hale(A, yari(arkaHale(hk, s), en, boy)), w, h, T); resimYaz(ck + "-arka-yalin.png", hale(A, haleAlani(A, w, h)), w, h, T); if kapali { resimYaz(ck + "-arka-kapali.png", hale(r.topla(kis), yari(arkaHale(hf, s), en, boy)), w, h, T) } } }
if giris { let r = motor.ciz(kam, en, boy, ornek: max(64, N / 3), temiz: tm, kip: 1, disariAyri: true), d = motor.ciz(kam, en, boy, ornek: 48, kip: 2), g = motor.ciz(kam, en, boy, ornek: max(256, N * 2), kip: 3); katYaz(ck + "-kat.png", s, g); var M: [Float] = []
  for (ad, w) in [("alaca", [Float(1), 0, 0, 0]), ("lamba", [0, 1, 0, 0]), ("diger", [0, 0, 1, 1])] { let c = w.map { wb * $0 }; var L = s.topla(c); let A = r.topla(c); for i in 0..<(en * boy) where s.lamba[i].x > 0 { for k in 0..<3 { L[i * 3 + k] += A[i * 3 + k] * s.lamba[i].x } }; let hl = haleAlani(L, en, boy); let t = katmanYaz(ck + "-" + ad + ".png", hale(L, hl), en, boy, pay: ad == "diger" ? 0.9998 : 0.9985); M.append(t); _ = katmanYaz(ck + "-arka-" + ad + ".png", hale(A, hl), en, boy, tavan: t) }
  var B = s.topla([wb, .zero, .zero, .zero]); disariEkle(&B); for i in 0..<(en * boy) where s.lamba[i].x > 0 { let q = V3(0.030, 0.034, 0.046) * s.lamba[i].x; B[i * 3] += q.x; B[i * 3 + 1] += q.y; B[i * 3 + 2] += q.z }; resimYaz(ck + "-kapali.png", hale(B, haleAlani(B, en, boy)), en, boy, T)  // bütün lambalar kapalı, yalnız akşam ışığı
  let S = d.topla([wb, .zero, .zero, .zero]); M.append(katmanYaz(ck + "-sehir.png", hale(S, en, boy), en, boy, pay: 0.9997)); bilgi["tavan"] = M; bilgi["gama"] = 2.6; let L = SalonOlcu.lamba; bilgi["lamba"] = [L.x, L.y, L.z, L.s] }
if tur != "bak", hepsi { try! JSONSerialization.data(withJSONObject: bilgi, options: [.prettyPrinted, .sortedKeys]).write(to: URL(fileURLWithPath: ck + ".json")) }
print(String(format: "%@ bitti, toplam %.1f sn", (ck as NSString).lastPathComponent, -t0.timeIntervalSinceNow))
