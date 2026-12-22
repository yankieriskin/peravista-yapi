// Malzeme kareleri: 11 cm'lik gerçek numune, yandan yumuşak ışık.
import Foundation
import simd

func numune(_ sec: [String: String]) -> Sahne { let s = Sahne(); s.malzemeler(); let ad = sec["malzeme"] ?? "ceviz"
  s.m("siyahMese", V3(0.046, 0.042, 0.038), puruz: 0.42, kabartma: 1, .mese, V3(0.016, 0.015, 0.014)); s.m("karoYesil", V3(0.105, 0.155, 0.110), puruz: 0.12, kabartma: 1, .cini, V3(0.165, 0.175, 0.145)); s.m("karoKrem", V3(0.66, 0.62, 0.545), puruz: 0.13, kabartma: 1, .cini, V3(0.50, 0.465, 0.40)); s.m("karoToprak", V3(0.36, 0.150, 0.078), puruz: 0.13, kabartma: 1, .cini, V3(0.33, 0.25, 0.19)); s.m("orguPas", V3(0.355, 0.140, 0.065), puruz: 0.95, f0: 0.3, kabartma: 1, .bukle, kadife: 0.18); s.m("orguYesil", V3(0.125, 0.150, 0.105), puruz: 0.95, f0: 0.3, kabartma: 1, .bukle, kadife: 0.18); s.m("orguKoyu", V3(0.075, 0.068, 0.060), puruz: 0.95, f0: 0.3, kabartma: 1, .bukle, kadife: 0.18)
  s.m("isik", V3(0.9, 0.9, 0.9), isima: V3(1.0, 0.90, 0.78) * 9, grup: 1); let b = Float(sec["buyut"] ?? "1")!, kx = Float(sec["kx"] ?? "0.31")!, ky = Float(sec["ky"] ?? "0.17")!; let tahta = ad == "ceviz" || ad == "mese" || ad == "siyahMese"
  s.dokulu({ p in tahta ? V3(p.y * b + kx, 0.04, p.x * b * 1.6 + ky) : V3(p.x * b + kx, p.y * b + ky, 0) }) { s.kutu(.zero, V3(0.5, 0.5, 0.02), ad, r: 0.001) }
  s.isikli(V3(-0.75, 0.15, 0.55), simd_normalize(V3(0.6, 0.0, 0.5)) * 0.5, V3(0.25, 0.6, 0.1), "isik"); s.isikli(V3(0.5, -0.8, 0.9), V3(-0.4, 0, 0.1), V3(0, 0.3, 0.3), "isik"); return s }
let numuneKam = Kamera(V3(0, 0, 1.2), bak: V3(0, 0, 0), tanEn: 0.055, odak: 1.19, mercek: 0)
