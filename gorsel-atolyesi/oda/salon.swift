// Salon: akşam alacası, boydan pencere, tavanda logo.
import Foundation
import simd

struct SalonOlcu { static let en: Float = 4.6, boy: Float = 3.3, arka: Float = -5.8, on: Float = 1.9; static let lamba = LambaYeri(x: 0, z: -1.25, y: 3.07, s: 1.72 / 468) }

func salon(_ secim: [String: String] = [:]) -> Sahne { let s = Sahne(); s.malzemeler(); let W = SalonOlcu.en / 2, H = SalonOlcu.boy, ZA = SalonOlcu.arka, ZO = SalonOlcu.on
  let duvar = secim["duvar"] ?? "ceviz"
  s.m("serit", V3(0.9, 0.9, 0.9), isima: V3(1.0, 0.66, 0.36) * 26, grup: 2); s.m("ampul", V3(0.9, 0.9, 0.9), isima: V3(1.0, 0.60, 0.29) * 30, grup: 3)
  s.m("camInce", V3(0.965, 0.975, 0.97), puruz: 0, f0: 0, tur: 1) // Pencere lambayı yansıtmaz: gökte ikinci bir işaret okunmasın.
  // kabuk
  s.dokulu({ V3($0.x, $0.y, $0.z) }) { s.kutuA(V3(-W - 0.3, -0.2, ZA - 0.3), V3(W + 0.3, 0, ZO + 0.3), "parke", r: 0.001) }
  s.kutuA(V3(-W - 0.3, H + 0.14, ZA - 0.3), V3(W + 0.3, H + 0.34, ZO + 0.3), "tavan")   // üst döşeme
  s.kutuA(V3(-W + 0.17, H, ZA + 0.30), V3(W - 0.17, H + 0.05, ZO), "tavan", r: 0.004)   // asma tavan, kenarında ışık bandı
  s.kutuA(V3(W, 0, ZA - 0.3), V3(W + 0.2, H + 0.2, ZO + 0.3), "siva"); s.kutuA(V3(-W - 0.2, 0, ZA - 0.3), V3(-W - 0.03, H + 0.2, ZO + 0.3), "siva"); s.kutuA(V3(-W - 0.2, 0, ZO), V3(W + 0.2, H + 0.2, ZO + 0.2), "siva")
  // pencere duvarı
  let pw: Float = 2.02, ph: Float = 3.06; s.kutuA(V3(-W - 0.1, 0, ZA - 0.25), V3(-pw, H + 0.2, ZA), "siva"); s.kutuA(V3(pw, 0, ZA - 0.25), V3(W + 0.1, H + 0.2, ZA), "siva"); s.kutuA(V3(-pw, ph, ZA - 0.25), V3(pw, H + 0.2, ZA), "siva")
  let kz = ZA - 0.13; for x in [-pw + 0.02, -pw / 3, pw / 3, pw - 0.02] { s.kutuA(V3(x - 0.022, 0, kz - 0.035), V3(x + 0.022, ph, kz + 0.035), "siyahMetal", r: 0.003) }; s.kutuA(V3(-pw, 0, kz - 0.035), V3(pw, 0.05, kz + 0.035), "siyahMetal"); s.kutuA(V3(-pw, ph - 0.045, kz - 0.035), V3(pw, ph, kz + 0.035), "siyahMetal")
  s.isikli(V3(-pw, 0.05, kz), V3(2 * pw, 0, 0), V3(0, ph - 0.09, 0), "camInce")
  s.kapi = [KapiS(p: V4(-pw, 0.05, ZA - 0.26, 0), u: V4(2 * pw, 0, 0, 0), v: V4(0, ph - 0.1, 0, 0), n: V4(0, 0, 1, 0))]
  // sol duvar: dikey çıtalar ve ışıklı niş
  s.icinde(tasi(V3(-W, 0, ZO)) * don(90, Yk)) { s.citali(en: ZO - ZA, boy: H + 0.13, adim: 0.045, r: 0.0195, duvar, tohum: 4) }
  // sağ duvar: alçak konsol, tablo
  s.damar(2, V3(1.2, 0.4, 0)) { s.kutuA(V3(W - 0.42, 0.24, -4.55), V3(W, 0.60, -1.75), duvar, r: 0.004) }; for z in [Float(-3.62), -2.68] { s.kutuA(V3(W - 0.4225, 0.245, z - 0.0015), V3(W - 0.41, 0.595, z + 0.0015), "dis", r: 0.0005, seg: 1) }
  s.dokulu({ V3($0.x, $0.y, $0.z) + V3(3, 0, 1) }) { s.kutuA(V3(W - 0.44, 0.60, -4.57), V3(W, 0.625, -1.73), "traverten", r: 0.004) }
  s.icinde(tasi(V3(W - 0.012, 1.62, -3.35)) * don(-90, Yk)) { s.dokulu({ V3($0.x, $0.y, 0) }) { s.kutu(.zero, V3(1.18, 1.46, 0.022), "tablo", r: 0.002) }; for (a, b) in [(V3(-0.605, 0, 0), V3(0.022, 1.504, 0.045)), (V3(0.605, 0, 0), V3(0.022, 1.504, 0.045)), (V3(0, 0.741, 0), V3(1.188, 0.022, 0.045)), (V3(0, -0.741, 0), V3(1.188, 0.022, 0.045))] { s.damar(1) { s.kutu(a, b, "cevizKoyu", r: 0.002) } } }
  // tavan bandı: duvarları yukarıdan yıkayan ışık
  s.isikli(V3(-W + 0.165, H + 0.055, ZO - 0.1), V3(0, 0, ZA - ZO + 0.5), V3(0, 0.022, 0), "serit"); s.isikli(V3(W - 0.165, H + 0.055, ZA + 0.4), V3(0, 0, ZO - ZA - 0.5), V3(0, 0.022, 0), "serit")
  // perdeler
  let pz = ZA + 0.17; for (x0, en, t) in [(-W + 0.05, Float(0.52), 3), (W - 0.57, Float(0.52), 8)] { s.icinde(tasi(V3(x0, 0.012, pz + 0.075))) { s.perde(en: en, boy: H - 0.02, dalga: 7, gen: 0.050, "fon", tohum: t) } }
  for (x0, en, t, d) in [(Float(-1.86), Float(0.92), 13, 11), (Float(0.98), Float(0.88), 21, 10)] { s.icinde(tasi(V3(x0, 0.012, pz - 0.045))) { s.perde(en: en, boy: H - 0.02, dalga: d, gen: 0.036, "tul", tohum: t) } }
  // logo lambası ve askı telleri
  s.kat = 2; let L = SalonOlcu.lamba; s.logoLamba(L, grup: 1, guc: 13); for (lx, ly) in [(Float(420), Float(290)), (700, 330), (580, 640), (820, 450)] { let x = L.x + (lx - 633) * L.s, z = L.z - (ly - 256) * L.s; s.cubuk(V3(x, L.y + 0.03, z), V3(x, H + 0.01, z), r: 0.0011, "siyahMetal", seg: 6) }; s.kat = 0
  // halı
  s.icinde(tasi(V3(0, 0, -3.0))) { s.hali(en: 3.1, boy: 2.55, tel: 0.019, sik: secim["hizli"] != nil ? 30_000 : 130_000, "haliTaban", "haliTel") }
  // koltuk
  let kz0: Float = -4.42; s.icinde(tasi(V3(0.02, 0, kz0))) { let y = Sahne.uYolu(en: 2.62, der: 0.42, r: 0.40, on: 0.40); s.sarma(y, kalin: 0.25, alt: 0.085, ust: { u in 0.60 + 0.15 * yum(0.16, 0.34, u) * (1 - yum(0.66, 0.84, u)) }, "bukle")
    s.minder(V3(0, 0.215, 0.10), V3(2.42, 0.27, 0.98), "bukle", us: 0.16, kabar: 0.004, tohum: 3); s.minder(V3(-0.578, 0.385, 0.12), V3(1.145, 0.165, 0.90), "bukle", us: 0.20, kabar: 0.022, tohum: 1); s.minder(V3(0.578, 0.385, 0.12), V3(1.145, 0.165, 0.90), "bukle", us: 0.20, kabar: 0.022, tohum: 7)
    for x in [Float(-1.05), 1.05] { for z in [Float(-0.32), 0.40] { s.silindir(V3(x, 0, z), r: 0.022, h: 0.10, "siyahMetal") } } }
  let otur = engelKutu(V3(0.02, 0.385, kz0 + 0.12), V3(2.40, 0.185, 0.92), r: 0.05), sirt = engelKutu(V3(0.02, 0.42, kz0 - 0.42), V3(2.7, 0.66, 0.27), r: 0.12), solK = engelKutu(V3(-1.29, 0.35, kz0), V3(0.27, 0.52, 1.0), r: 0.12), sagK = engelKutu(V3(1.33, 0.35, kz0), V3(0.27, 0.52, 1.0), r: 0.12); let kolt = [otur, sirt, solK, sagK]
  s.yastik(tasi(V3(-0.86, 0.795, kz0 - 0.11)) * don(-20, X) * don(5, Z), en: 0.54, boy: 0.52, basinc: 60, "ketenPas", tohum: 11, biye: "ketenPas", kolt)
  s.yastik(tasi(V3(-0.42, 0.765, kz0 - 0.04)) * don(-23, X) * don(-4, Z), en: 0.50, boy: 0.46, basinc: 60, "ketenBej", tohum: 12, biye: "ketenBej", kolt + [engelElips(V3(-0.88, 0.78, kz0 - 0.11), V3(0.26, 0.25, 0.10))])
  s.yastik(tasi(V3(0.92, 0.795, kz0 - 0.11)) * don(-20, X) * don(-6, Z), en: 0.54, boy: 0.52, basinc: 60, "ketenKoyu", tohum: 13, biye: "ketenKoyu", kolt)
  // orta sehpalar
  s.kat = 1; let sx: Float = -0.10, sz: Float = -3.02; s.dokulu({ V3($0.x, $0.y + 0.3, $0.z) }) { s.silindir(V3(sx, 0.012, sz), r: 0.47, h: 0.325, "traverten", k: 0.012, seg: 120) }; s.dokulu({ V3($0.x, $0.y, $0.z) * 1.3 + V3(4, 2, 1) }) { s.silindir(V3(sx + 0.68, 0.012, sz + 0.24), r: 0.29, h: 0.235, "siyahMermer", k: 0.010, seg: 96) }
  s.kitap(V3(sx - 0.14, 0.337, sz + 0.10), V3(0.31, 0.034, 0.235), "kapakA", "kagit", don0: 14); s.kitap(V3(sx - 0.15, 0.371, sz + 0.095), V3(0.27, 0.026, 0.205), "kapakB", "kagit", don0: 24)
  s.vazo(V3(sx + 0.15, 0.337, sz - 0.12), Sahne.egri([V2(0.0, 0), V2(0.070, 0.0), V2(0.112, 0.055), V2(0.118, 0.115), V2(0.080, 0.185), V2(0.036, 0.215), V2(0.033, 0.245), V2(0.040, 0.258)], 36), "seramikKoyu"); s.icinde(tasi(V3(sx + 0.15, 0.55, sz - 0.12))) { s.bitki(boy: 0.62, dal: "dal", yap: "zeytin", tohum: 5, yBoy: 0.052, yEn: 0.013, sik: 3.2, aci: 0.55, kat: 3, kalin: 0.0042) }
  s.vazo(V3(sx + 0.66, 0.247, sz + 0.24), Sahne.egri([V2(0.0, 0.004), V2(0.045, 0.0), V2(0.100, 0.028), V2(0.128, 0.062), V2(0.124, 0.064), V2(0.094, 0.034), V2(0.040, 0.012), V2(0, 0.010)], 34), "seramikBeyaz")
  // sol koltuk: konyak deri
  s.icinde(tasi(V3(-1.44, 0, -2.95)) * don(68, Yk)) { s.sarma(Sahne.uYolu(en: 0.76, der: 0.32, r: 0.30, on: 0.30), kalin: 0.115, alt: 0.10, ust: { u in 0.58 + 0.14 * yum(0.18, 0.42, u) * (1 - yum(0.58, 0.82, u)) }, "deri"); s.minder(V3(0, 0.215, 0.04), V3(0.66, 0.20, 0.66), "deri", us: 0.22, kabar: 0.004); s.minder(V3(0, 0.375, 0.05), V3(0.64, 0.15, 0.64), "deri", us: 0.26, kabar: 0.030, tohum: 4); s.silindir(V3(0, 0, 0), r: 0.24, h: 0.11, "siyahMetal", k: 0.004) }
  // sağda puf
  s.icinde(tasi(V3(1.42, 0, -2.62))) { s.torna(Sahne.egri([V2(0.0, 0.012), V2(0.27, 0.012), V2(0.325, 0.07), V2(0.335, 0.20), V2(0.325, 0.33), V2(0.27, 0.395), V2(0.12, 0.412), V2(0, 0.414)], 48), "bukleKoyu", seg: 96, keskin: 70) }
  s.kat = 0
  // ayaklı lamba: keten başlık
  s.icinde(tasi(V3(-1.72, 0, -4.95))) { s.silindir(.zero, r: 0.145, h: 0.018, "siyahMetal"); s.cubuk(V3(0, 0.01, 0), V3(0, 1.62, 0), r: 0.0085, "siyahMetal"); s.m("abajur", V3(0.86, 0.74, 0.56), puruz: 0.95, f0: 0.2, kabartma: 1, .keten, gecirgen: 0.60); s.m("ampulKeten", V3(0.9, 0.9, 0.9), isima: V3(1.0, 0.62, 0.31) * 46, grup: 3); s.torna([V2(0.215, 1.36), V2(0.165, 1.70)], "abajur", seg: 72); s.kure(V3(0, 1.52, 0), r: 0.036, "ampulKeten", seg: 12) }
  // konsol üstü: mantar lamba, vazo, kitaplar
  s.icinde(tasi(V3(W - 0.22, 0.625, -4.15))) { s.torna(Sahne.egri([V2(0, 0), V2(0.075, 0.0), V2(0.078, 0.012), V2(0.030, 0.035), V2(0.020, 0.12), V2(0.022, 0.25)], 30), "pirinc", seg: 64); s.torna(Sahne.egri([V2(0.150, 0.235), V2(0.146, 0.275), V2(0.112, 0.335), V2(0.055, 0.365), V2(0, 0.370)], 30), "pirinc", seg: 72); s.torna(Sahne.egri([V2(0, 0.364), V2(0.055, 0.359), V2(0.108, 0.330), V2(0.142, 0.274), V2(0.1485, 0.2352)], 30), "seramikBeyaz", seg: 72); s.kure(V3(0, 0.275, 0), r: 0.030, "ampul", seg: 12) }
  s.vazo(V3(W - 0.23, 0.625, -2.22), Sahne.egri([V2(0, 0), V2(0.06, 0), V2(0.095, 0.08), V2(0.075, 0.20), V2(0.040, 0.29), V2(0.045, 0.36), V2(0.058, 0.38)], 36), "seramikToprak"); for (i, k) in ["kapakD", "kapakA", "kapakB", "kapakC"].enumerated() { s.icinde(tasi(V3(W - 0.20, 0.625, -2.72 + Float(i) * 0.036)) * don(90, X)) { s.kitap(V3(0, -0.017, -0.12), V3(0.20, 0.031, 0.24 - Float(i % 2) * 0.02), k, "kagit") } }
  // sağ arka: zeytin ağacı
  s.vazo(V3(1.72, 0, -4.98), Sahne.egri([V2(0, 0.0), V2(0.15, 0.0), V2(0.205, 0.10), V2(0.215, 0.26), V2(0.185, 0.36), V2(0.172, 0.36), V2(0.170, 0.32), V2(0, 0.315)], 36), "seramikBeyaz"); s.silindir(V3(1.72, 0.30, -4.98), r: 0.168, h: 0.02, "toprak"); s.icinde(tasi(V3(1.72, 0.31, -4.98))) { s.bitki(boy: 1.85, dal: "dal", yap: "zeytin", tohum: 23, yBoy: 0.062, yEn: 0.016, sik: 4.2, aci: 0.50, kat: 5, kalin: 0.021, egim: V3(-0.05, 0, 0.05)) }
  return s }
let salonDik = Kamera(V3(0, 1.28, 0.90), bak: V3(0, 1.28, -5), tanEn: 0.50, kayma: V2(0, 0.10), odak: 4.4, mercek: 0.009)
let salonYatay = Kamera(V3(0.0, 1.22, 1.62), bak: V3(0.0, 1.22, -5), tanEn: 0.90, kayma: V2(0, 0.30), odak: 5.0, mercek: 0.008)
