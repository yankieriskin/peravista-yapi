// Odaların ortak parçaları: malzemeler, logo lambası, koltuk, sehpa, eşya.
import Foundation
import simd

struct Logo: Decodable { var P: String, V: String; struct Gr: Decodable { var x1: Float, y1: Float, x2: Float, y2: Float }; var G: Gr
  static let oku: Logo = { let y = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().appendingPathComponent("logo.json"); return try! JSONDecoder().decode(Logo.self, from: Data(contentsOf: y)) }()
  /// SVG yolunu noktalara açar.
  static func nokta(_ d: String, adim: Int = 14) -> [V2] { var o: [V2] = []; var i = d.startIndex; var k: Character = "M"; var s: [Float] = []; var p = V2.zero
    func islet() { switch k { case "M", "L": var j = 0; while j + 1 < s.count { p = V2(s[j], s[j + 1]); o.append(p); j += 2 }; case "H": for v in s { p.x = v; o.append(p) }; case "V": for v in s { p.y = v; o.append(p) }; case "C": var j = 0; while j + 5 < s.count { let a = p, b = V2(s[j], s[j + 1]), c = V2(s[j + 2], s[j + 3]), e = V2(s[j + 4], s[j + 5]); for n in 1...adim { let t = Float(n) / Float(adim), m = 1 - t; let q: V2 = a * (m * m * m) + b * (3 * m * m * t); o.append(q + c * (3 * m * t * t) + e * (t * t * t)) }; p = e; j += 6 }; default: break }; s = [] }
    while i < d.endIndex { let c = d[i]; if c.isLetter { islet(); k = c; i = d.index(after: i) } else if c == " " || c == "," { i = d.index(after: i) } else { var j = d.index(after: i); while j < d.endIndex, d[j].isNumber || d[j] == "." { j = d.index(after: j) }; s.append(Float(d[i..<j])!); i = j } }; islet()
    var t: [V2] = []; for q in o { if let l = t.last, simd_length(l - q) < 0.02 { continue }; t.append(q) }; if t.count > 1, simd_length(t[0] - t[t.count - 1]) < 0.02 { t.removeLast() }; return t }
}
struct LambaYeri { var x: Float, z: Float, y: Float, s: Float }  // logo (633, 256) noktası -> dünya (x, z); s: metre / logo birimi

extension Sahne {
  func malzemeler() {
    m("siva", V3(0.66, 0.625, 0.57), puruz: 0.82, kabartma: 0.8, .siva, V3(0.585, 0.55, 0.495))
    m("tavan", V3(0.80, 0.78, 0.74), puruz: 0.9, kabartma: 0.10, .siva, V3(0.77, 0.75, 0.71))
    m("ceviz", V3(0.330, 0.180, 0.092), puruz: 0.40, kabartma: 1, .ceviz, V3(0.105, 0.050, 0.025))
    m("cevizKoyu", V3(0.150, 0.080, 0.043), puruz: 0.38, kabartma: 1, .ceviz, V3(0.040, 0.020, 0.011))
    m("mese", V3(0.56, 0.390, 0.225), puruz: 0.46, kabartma: 1, .mese, V3(0.33, 0.200, 0.100))
    m("parke", V3(0.330, 0.200, 0.110), puruz: 0.34, kabartma: 1, .parke, V3(0.130, 0.070, 0.036))
    m("bukle", V3(0.78, 0.715, 0.615), puruz: 0.95, f0: 0.5, kabartma: 1, .bukle, kadife: 0.20)
    m("bukleKoyu", V3(0.30, 0.25, 0.20), puruz: 0.95, f0: 0.5, kabartma: 1, .bukle, kadife: 0.22)
    m("deri", V3(0.340, 0.135, 0.050), puruz: 0.42, kabartma: 1, .deri)
    m("ketenKrem", V3(0.76, 0.69, 0.58), puruz: 0.95, f0: 0.4, kabartma: 1, .keten, kadife: 0.14)
    m("ketenPas", V3(0.400, 0.150, 0.066), puruz: 0.95, f0: 0.4, kabartma: 1, .keten, kadife: 0.16)
    m("ketenKoyu", V3(0.115, 0.105, 0.090), puruz: 0.95, f0: 0.4, kabartma: 1, .keten, kadife: 0.16)
    m("ketenBej", V3(0.52, 0.435, 0.335), puruz: 0.95, f0: 0.4, kabartma: 1, .keten, kadife: 0.14)
    m("tul", V3(0.86, 0.84, 0.80), puruz: 0.95, f0: 0.2, gecirgen: 0.52, saydam: 0.34)
    m("fon", V3(0.46, 0.395, 0.325), puruz: 0.95, f0: 0.3, kabartma: 1, .keten, gecirgen: 0.10, kadife: 0.12)
    m("traverten", V3(0.78, 0.670, 0.530), puruz: 0.42, kabartma: 1, .traverten, V3(0.52, 0.395, 0.275))
    // Taş honludur (mat): cilalısında lambaların yansıması duvarda asılı ampul gibi durur
    m("mermer", V3(0.84, 0.825, 0.800), puruz: 0.36, .mermer, V3(0.235, 0.225, 0.225))
    m("siyahMermer", V3(0.020, 0.019, 0.020), puruz: 0.34, .koyuMermer, V3(0.62, 0.58, 0.52))
    m("pirinc", V3(0.86, 0.610, 0.300), puruz: 0.27, metal: 1, .metalCizik)
    m("siyahMetal", V3(0.022, 0.021, 0.020), puruz: 0.38)
    m("beyazMetal", V3(0.80, 0.79, 0.77), puruz: 0.35)
    m("krom", V3(0.86, 0.86, 0.86), puruz: 0.08, metal: 1)
    m("seramikBeyaz", V3(0.80, 0.765, 0.70), puruz: 0.55, kabartma: 0.5, .siva, V3(0.72, 0.68, 0.61), olcek: 0.4)
    m("seramikKoyu", V3(0.058, 0.050, 0.043), puruz: 0.5, kabartma: 0.6, .siva, V3(0.032, 0.028, 0.025), olcek: 0.4)
    m("seramikToprak", V3(0.42, 0.205, 0.110), puruz: 0.7, kabartma: 0.7, .siva, V3(0.30, 0.140, 0.075), olcek: 0.4)
    m("kagit", V3(0.80, 0.76, 0.68), puruz: 0.9)
    m("kapakA", V3(0.62, 0.55, 0.45), puruz: 0.6); m("kapakB", V3(0.055, 0.055, 0.058), puruz: 0.5); m("kapakC", V3(0.36, 0.115, 0.050), puruz: 0.6); m("kapakD", V3(0.16, 0.19, 0.155), puruz: 0.6)
    m("camInce", V3(0.965, 0.975, 0.97), puruz: 0, f0: 0.30, tur: 1)
    m("cam", V3(0.96, 0.98, 0.97), puruz: 0, .duz, V3(0.5, 0.5, 0.5), olcek: 4, tur: 2)
    m("yaprak", V3(0.090, 0.150, 0.055), puruz: 0.42, kabartma: 1, .yaprak, V3(0.25, 0.31, 0.15), gecirgen: 0.32)
    m("zeytin", V3(0.145, 0.185, 0.105), puruz: 0.5, kabartma: 1, .yaprak, V3(0.31, 0.33, 0.24), gecirgen: 0.25)
    m("dal", V3(0.130, 0.090, 0.060), puruz: 0.85); m("toprak", V3(0.030, 0.022, 0.016), puruz: 0.95)
    m("haliTaban", V3(0.40, 0.345, 0.275), puruz: 0.95); m("haliTel", V3(0.60, 0.525, 0.425), puruz: 0.95, f0: 0.3, gecirgen: 0.18, kadife: 0.10)
    m("tablo", V3(0.70, 0.635, 0.54), puruz: 0.85, .tablo, V3(0.52, 0.275, 0.150))
    m("ayna", V3(0.90, 0.91, 0.91), puruz: 0.03, metal: 1)
    m("dis", V3(0.02, 0.02, 0.02), puruz: 0.9)
  }
  /// Logo, tavandan sarkan ışıklı şerit olarak. Alt yüzü ışır; kıvrımın gölgesi logodakiyle aynıdır.
  func logoLamba(_ L: LambaYeri, grup: Int, guc: Float, renk: V3 = V3(1.0, 0.83, 0.62)) { let l = Logo.oku; m("lamba", V3(0.9, 0.9, 0.9), isima: renk * guc, grup: grup); m("lambaUst", V3(0.9, 0.9, 0.9), isima: renk * guc * 0.30, grup: grup)
    func yer(_ q: V2) -> V2 { V2(L.x + (q.x - 633) * L.s, L.z - (q.y - 256) * L.s) }; let P = Logo.nokta(l.P).map(yer), V = Logo.nokta(l.V).map(yer); let a = yer(V2(l.G.x1, l.G.y1)), b = yer(V2(l.G.x2, l.G.y2)); let d = (b - a) / simd_length_squared(b - a)
    prizma(P, y0: L.y, y1: L.y + 0.030, alt: "lamba", ust: "lambaUst", yan: "beyazMetal"); prizma(V, y0: L.y + 0.022, y1: L.y + 0.050, alt: "lamba", ust: "lambaUst", yan: "beyazMetal") { q in max(0, min(1, simd_dot(q - a, d))) } }
  /// Yumuşak blok (minder): köşeleri yuvarlak, üstü hafif kabarık.
  func minder(_ c: V3, _ s: V3, _ mt: String, us: Float = 0.24, kabar: Float = 0.018, tohum: Float = 0) { let h = s * 0.5
    func e(_ x: Float) -> Float { abs(x) < 1e-5 ? 0 : x < 0 ? -pow(-x, us) : pow(x, us) }
    yuzey(88, 44, mt, sarU: true) { u, v in let a = u * 2 * .pi, b = (v - 0.5) * .pi; let cb = e(cos(b)); var p = V3(-cb * e(cos(a)), e(sin(b)), cb * e(sin(a))); let ic = max(0, 1 - p.x * p.x) * max(0, 1 - p.z * p.z); p = p * h; p.y += (p.y > 0 ? 1 : -0.2) * kabar * ic; let n = fbm(V3(p.x * 4 + tohum, p.y * 4, p.z * 4), 3) * 0.007; return c + p + simd_normalize(p + V3(0, 1e-5, 0)) * n } }
  /// Koltuğun sarılan gövdesi: planda verilen yol boyunca yuvarlak kesitli sırt ve kol.
  func sarma(_ yol: [V2], kalin: Float, alt: Float, ust: (Float) -> Float, _ mt: String, us: Float = 0.42) { var uz: [Float] = [0]; for i in 1..<yol.count { uz.append(uz[i - 1] + simd_length(yol[i] - yol[i - 1])) }; let L = uz.last!
    func yer(_ s: Float) -> (V2, V2) { let d = min(L, max(0, s)); var i = 1; while i < yol.count - 1 && uz[i] < d { i += 1 }; let t = (d - uz[i - 1]) / max(1e-6, uz[i] - uz[i - 1]); let a = yol[max(0, i - 2)], b = yol[min(yol.count - 1, i + 1)]; return (yol[i - 1] + (yol[i] - yol[i - 1]) * t, simd_normalize(b - a)) }
    func e(_ x: Float) -> Float { abs(x) < 1e-5 ? 0 : x < 0 ? -pow(-x, us) : pow(x, us) }
    yuzey(220, 40, mt) { u, v in let s = u * L; let (p, t) = yer(s); let n = V2(-t.y, t.x); let uc = min(s, L - s) / (kalin * 0.62); let k = uc >= 1 ? Float(1) : sqrt(max(0, 1 - (1 - uc) * (1 - uc))); let a = v * 2 * .pi; let y1 = ust(u), h = (y1 - alt) / 2; let x = e(cos(a)) * kalin / 2 * k, y = e(sin(a)) * h * (0.55 + 0.45 * k); let q = p + n * x; let g = fbm(V3(q.x * 3.3, y * 3.3, q.y * 3.3 + 5), 3) * 0.010; return V3(q.x + n.x * g, alt + h + y + g * 0.6, q.y + n.y * g) } }
  static func uYolu(en: Float, der: Float, r: Float, on: Float) -> [V2] { var o: [V2] = []; for i in 0...10 { o.append(V2(-en / 2, on - (on + der - r) * Float(i) / 10)) }; for i in 1...12 { let a = Float(i) / 12 * .pi / 2; o.append(V2(-en / 2 + r - r * cos(a), -der + r - r * sin(a))) }; for i in 1...20 { o.append(V2(-en / 2 + r + (en - 2 * r) * Float(i) / 20, -der)) }; for i in 1...12 { let a = Float(i) / 12 * .pi / 2; o.append(V2(en / 2 - r + r * sin(a), -der + r - r * cos(a))) }; for i in 1...10 { o.append(V2(en / 2, -der + r + (on + der - r) * Float(i) / 10)) }; return o }
  func vazo(_ c: V3, _ p: [V2], _ mt: String, seg: Int = 72) { icinde(tasi(c)) { torna(p, mt, seg: seg, keskin: 50) } }
  static func egri(_ k: [V2], _ n: Int = 40) -> [V2] { var o: [V2] = []; for i in 0..<n { let t = Float(i) / Float(n - 1) * Float(k.count - 1); let j = min(k.count - 2, Int(t)); let f = t - Float(j); let a = k[max(0, j - 1)], b = k[j], c = k[j + 1], d = k[min(k.count - 1, j + 2)]; let q: V2 = b * 2 + (c - a) * f; let r: V2 = (a * 2 - b * 5 + c * 4 - d) * (f * f); let s: V2 = (b * 3 - a - c * 3 + d) * (f * f * f); o.append((q + r + s) * 0.5) }; return o }
}
