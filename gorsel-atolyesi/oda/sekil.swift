// Biçim kitaplığı: odaları kuran yuvarlatılmış kutular, tornalar, borular, kumaşlar, perdeler, bitkiler.
import Foundation
import simd

typealias V2 = SIMD2<Float>
typealias V3 = SIMD3<Float>
typealias V4 = SIMD4<Float>

func kar(_ a: Float, _ b: Float, _ t: Float) -> Float { a + (b - a) * t }
func yum(_ a: Float, _ b: Float, _ x: Float) -> Float { let t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
struct Rast { var s: UInt64; init(_ t: Int) { s = UInt64(bitPattern: Int64(t)) &* 0x9E3779B97F4A7C15 &+ 0x1234567 }
  mutating func u() -> Float { s ^= s << 13; s ^= s >> 7; s ^= s << 17; return Float(s >> 40) / Float(1 << 24) }
  mutating func a(_ x: Float, _ y: Float) -> Float { x + (y - x) * u() } }
func kari(_ x: Int, _ y: Int, _ z: Int) -> Float { var h = UInt32(truncatingIfNeeded: x &* 374761393 &+ y &* 668265263 &+ z &* 1274126177); h = (h ^ (h >> 13)) &* 1274126177; h ^= h >> 16; return Float(h & 0xFFFFFF) / Float(0xFFFFFF) }
func gur(_ p: V3) -> Float { let f0 = p.rounded(.down); let f = p - f0; let u = f * f * (3 - 2 * f); let i = (Int(f0.x), Int(f0.y), Int(f0.z)); var n: Float = 0
  for k in 0..<8 { let o = (k & 1, (k >> 1) & 1, (k >> 2) & 1); n += (o.0 == 1 ? u.x : 1 - u.x) * (o.1 == 1 ? u.y : 1 - u.y) * (o.2 == 1 ? u.z : 1 - u.z) * kari(i.0 + o.0, i.1 + o.1, i.2 + o.2) }; return n * 2 - 1 }
func fbm(_ p: V3, _ n: Int = 4) -> Float { var a: Float = 0.5, s: Float = 0, q = p; for _ in 0..<n { s += a * gur(q); q = q * 2.03 + V3(5.1, 1.7, 9.3); a *= 0.5 }; return s }

func tasi(_ v: V3) -> float4x4 { float4x4(V4(1, 0, 0, 0), V4(0, 1, 0, 0), V4(0, 0, 1, 0), V4(v, 1)) }
func olcek(_ v: V3) -> float4x4 { float4x4(diagonal: V4(v, 1)) }
func don(_ derece: Float, _ e: V3) -> float4x4 { float4x4(simd_quatf(angle: derece * .pi / 180, axis: simd_normalize(e))) }
let X = V3(1, 0, 0), Yk = V3(0, 1, 0), Z = V3(0, 0, 1)

struct MalzS { var renk: V4, renk2: V4, yuzey: V4, gecis: V4, isima: V4 }
struct KapiS { var p: V4, u: V4, v: V4, n: V4 }
enum Dk: Int { case duz = 0, ceviz = 1, mese = 2, mermer = 3, traverten = 4, koyuMermer = 5, keten = 7, bukle = 8, siva = 9, hali = 10, parke = 11, fayans = 12, metalCizik = 13, deri = 14, yaprak = 15, tablo = 16, cini = 18, musamba = 19, sararmis = 20, tasKaro = 21, laminat = 22 }

final class Sahne {
  var k: [Float] = [], opak: [UInt32] = [], opakM: [UInt16] = [], say: [UInt32] = [], sayM: [UInt16] = [], malz: [MalzS] = [], adlar: [String: Int] = [:], kapi: [KapiS] = []
  var T = matrix_identity_float4x4, doku: (V3) -> V3 = { $0 }
  var opakKat: [UInt8] = [], kat: UInt8 = 0  // 0 arka plan, 1 öndeki eşya, 2 logo lamba: sitede her biri ayrı kayar
  var carpan: [UInt32: Float] = [:]  // ışıyan köşelerin parlaklık çarpanı
  init() { k.reserveCapacity(20_000_000); opak.reserveCapacity(9_000_000) }

  @discardableResult func m(_ ad: String, _ r: V3, puruz: Float = 0.6, metal: Float = 0, f0: Float = 1, kabartma: Float = 0, _ d: Dk = .duz, _ r2: V3 = V3(0.5, 0.5, 0.5), olcek o: Float = 1, gecirgen: Float = 0, saydam: Float = 0, tur: Float = 0, kadife: Float = 0, isima: V3 = .zero, grup: Int = 0) -> String {
    let y = MalzS(renk: V4(r, Float(d.rawValue)), renk2: V4(r2, o), yuzey: V4(puruz, metal, f0, kabartma), gecis: V4(gecirgen, saydam, tur, kadife), isima: V4(isima, Float(grup)))
    if let i = adlar[ad] { malz[i] = y } else { adlar[ad] = malz.count; malz.append(y) }; return ad }
  func no(_ ad: String) -> UInt16 { guard let i = adlar[ad] else { fatalError("malzeme yok: \(ad)") }; return UInt16(i) }
  func icinde(_ m: float4x4, _ f: () -> Void) { let e = T; T = T * m; f(); T = e }
  func dokulu(_ d: @escaping (V3) -> V3, _ f: () -> Void) { let e = doku; doku = d; f(); doku = e }
  /// Damar yönü: 0 x, 1 y, 2 z; kay: her parçaya başka damar düşsün diye kaydırma.
  func damar(_ e: Int, _ kay: V3 = .zero, _ f: () -> Void) { dokulu({ p in let q = e == 0 ? V3(p.y, p.z, p.x) : e == 1 ? V3(p.x, p.z, p.y) : p; return q + kay }, f) }

  @inline(__always) func kose(_ p: V3, _ n: V3, _ t: V3? = nil) -> UInt32 { let i = UInt32(k.count / 9); let w = T * V4(p, 1), q = simd_normalize(simd_mul(simd_float3x3(V3(T[0].x, T[0].y, T[0].z), V3(T[1].x, T[1].y, T[1].z), V3(T[2].x, T[2].y, T[2].z)), n)); let d = t ?? doku(p)
    k.append(w.x); k.append(w.y); k.append(w.z); k.append(q.x); k.append(q.y); k.append(q.z); k.append(d.x); k.append(d.y); k.append(d.z); return i }
  @inline(__always) func uc(_ a: UInt32, _ b: UInt32, _ c: UInt32, _ m: UInt16) { let g = malz[Int(m)].gecis; if g.z > 0 || g.y > 0 { say.append(a); say.append(b); say.append(c); sayM.append(m) } else { opak.append(a); opak.append(b); opak.append(c); opakM.append(m); opakKat.append(kat) } }
  func dort(_ a: UInt32, _ b: UInt32, _ c: UInt32, _ d: UInt32, _ m: UInt16) { uc(a, b, c, m); uc(a, c, d, m) }

  /// Kenarları yuvarlatılmış kutu. Işık kenarda yakalansın diye hiçbir kenar keskin bırakılmaz.
  func kutu(_ c: V3, _ s: V3, _ mt: String, r: Float = 0.003, seg: Int = 2) { let h = s * 0.5, m = no(mt); let r = min(r, min(h.x, min(h.y, h.z)) * 0.999)
    func liste(_ h: Float) -> [Float] { var a: [Float] = []; for i in 0...seg { a.append(-h + r - r * tan(.pi / 4 * (1 - Float(i) / Float(seg)))) }; return a + a.reversed().map { -$0 } }
    let ek: [(Int, Int, Int, Float)] = [(0, 1, 2, 1), (1, 0, 2, -1), (1, 2, 0, 1), (2, 1, 0, -1), (2, 0, 1, 1), (0, 2, 1, -1)]
    for (a, b, w, sg) in ek { let U = liste(h[a]), W = liste(h[b]); var g: [[UInt32]] = []
      for v in W { var st: [UInt32] = []; for u in U { var p = V3.zero; p[a] = u; p[b] = v; p[w] = sg * h[w]; let ic = simd_clamp(p, -h + r, h - r); let d = simd_normalize(p - ic); st.append(kose(c + ic + d * r, d, doku(c + ic + d * r))) }; g.append(st) }
      for j in 0..<(W.count - 1) { for i in 0..<(U.count - 1) { dort(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i], m) } } } }
  func kutuA(_ a: V3, _ b: V3, _ mt: String, r: Float = 0.003, seg: Int = 2) { kutu((a + b) * 0.5, simd_abs(b - a), mt, r: r, seg: seg) }

  /// Genel eğri yüzey; normaller ağdan hesaplanır.
  func yuzey(_ nu: Int, _ nv: Int, _ mt: String, sarU: Bool = false, tex: ((Float, Float, V3) -> V3)? = nil, _ f: (Float, Float) -> V3) { let m = no(mt); var P = [V3](repeating: .zero, count: (nu + 1) * (nv + 1))
    for j in 0...nv { for i in 0...nu { P[j * (nu + 1) + i] = f(Float(i) / Float(nu), Float(j) / Float(nv)) } }; ag(P, nu, nv, m, sarU, tex) }
  func ag(_ P: [V3], _ nu: Int, _ nv: Int, _ m: UInt16, _ sarU: Bool = false, _ tex: ((Float, Float, V3) -> V3)? = nil) { let st = nu + 1; var ids = [UInt32](); ids.reserveCapacity(P.count)
    for j in 0...nv { for i in 0...nu { let i0 = i > 0 ? i - 1 : (sarU ? nu - 1 : 0), i1 = i < nu ? i + 1 : (sarU ? 1 : nu); let j0 = max(0, j - 1), j1 = min(nv, j + 1); let du = P[j * st + i1] - P[j * st + i0], dv = P[j1 * st + i] - P[j0 * st + i]; var n = simd_cross(du, dv); let l = simd_length(n); n = l > 1e-12 ? n / l : Yk; let p = P[j * st + i]; ids.append(kose(p, n, tex.map { $0(Float(i) / Float(nu), Float(j) / Float(nv), p) } ?? doku(p))) } }
    for j in 0..<nv { for i in 0..<nu { let a = ids[j * st + i], b = ids[j * st + i + 1], c = ids[(j + 1) * st + i + 1], d = ids[(j + 1) * st + i]; dort(a, b, c, d, m) } } }

  /// Torna: (yarıçap, yükseklik) kesiti y ekseni çevresinde döner.
  func torna(_ pr: [V2], _ mt: String, seg: Int = 64, keskin: Float = 32) { let m = no(mt); let n = pr.count; var yon: [V2] = []; for i in 0..<(n - 1) { let d = pr[i + 1] - pr[i]; let l = max(1e-9, simd_length(d)); yon.append(V2(d.y, -d.x) / l) }
    for i in 0..<(n - 1) { var a = yon[i], b = yon[i]; if i > 0 && acos(min(1, max(-1, simd_dot(yon[i - 1], yon[i])))) * 57.3 < keskin { a = simd_normalize(yon[i - 1] + yon[i]) }; if i < n - 2 && acos(min(1, max(-1, simd_dot(yon[i + 1], yon[i])))) * 57.3 < keskin { b = simd_normalize(yon[i + 1] + yon[i]) }
      var on: (UInt32, UInt32)? = nil; for s in 0...seg { let t = Float(s) / Float(seg) * 2 * .pi, c = cos(t), q = sin(t); let p0 = V3(pr[i].x * c, pr[i].y, pr[i].x * q), p1 = V3(pr[i + 1].x * c, pr[i + 1].y, pr[i + 1].x * q); let v = (kose(p0, V3(a.x * c, a.y, a.x * q)), kose(p1, V3(b.x * c, b.y, b.x * q))); if let o = on { uc(o.0, v.1, v.0, m); uc(o.0, o.1, v.1, m) }; on = v } } }
  /// Köşeleri yumuşatılmış silindir
  func silindir(_ c: V3, r: Float, h: Float, _ mt: String, k kb: Float = 0.004, seg: Int = 72) { icinde(tasi(c)) { let k = min(kb, min(r, h * 0.5) * 0.99); var p: [V2] = [V2(0, 0)]; for i in 0...4 { let t = Float(i) / 4 * .pi / 2; p.append(V2(r - k + k * sin(t), k - k * cos(t))) }; for i in 0...4 { let t = Float(i) / 4 * .pi / 2; p.append(V2(r - k + k * cos(t), h - k + k * sin(t))) }; p.append(V2(0, h)); torna(p, mt, seg: seg, keskin: 60) } }

  func boru(_ yol: [V3], _ mt: String, seg: Int = 12, kapak: Bool = true, _ r: (Float) -> Float) { let m = no(mt), n = yol.count; var t = simd_normalize(yol[1] - yol[0]); var u = simd_normalize(simd_cross(t, abs(t.y) < 0.9 ? Yk : X)); var on: [UInt32] = []
    for i in 0..<n { let yeni = simd_normalize(yol[min(n - 1, i + 1)] - yol[max(0, i - 1)]); let q = simd_quatf(from: t, to: yeni); if simd_length(t - yeni) > 1e-6 { u = simd_normalize(q.act(u)) }; t = yeni; let v = simd_cross(t, u); let rr = r(Float(i) / Float(n - 1)); var st: [UInt32] = []; for s in 0...seg { let a = Float(s) / Float(seg) * 2 * .pi; let d = u * cos(a) + v * sin(a); st.append(kose(yol[i] + d * rr, d)) }
      if i > 0 { for s in 0..<seg { dort(on[s], on[s + 1], st[s + 1], st[s], m) } }; on = st
      if kapak && (i == 0 || i == n - 1) { let sg: Float = i == 0 ? -1 : 1; let o = kose(yol[i] + t * sg * rr * 0.35, t * sg); var h: [UInt32] = []; for s in 0...seg { let a = Float(s) / Float(seg) * 2 * .pi; let d = u * cos(a) + v * sin(a); h.append(kose(yol[i] + d * rr, simd_normalize(t * sg + d * 0.6))) }; for s in 0..<seg { if i == 0 { uc(o, h[s + 1], h[s], m) } else { uc(o, h[s], h[s + 1], m) } } } } }
  func cubuk(_ a: V3, _ b: V3, r: Float, _ mt: String, seg: Int = 12) { boru([a, a + (b - a) * 0.5, b], mt, seg: seg) { _ in r } }
  func kure(_ c: V3, r: Float, _ mt: String, seg: Int = 32) { icinde(tasi(c)) { yuzey(seg * 2, seg, mt, sarU: true) { u, v in let a = u * 2 * .pi, b = v * .pi; return V3(-sin(b) * cos(a), -cos(b), sin(b) * sin(a)) * r } } }

  /// Çokgeni kulak kırparak üçgenler (saat yönü önemsiz).
  static func ucgenle(_ p: [V2]) -> [(Int, Int, Int)] { var ix = Array(0..<p.count); var al: Float = 0; for i in 0..<p.count { let a = p[i], b = p[(i + 1) % p.count]; al += a.x * b.y - b.x * a.y }; if al < 0 { ix.reverse() }; var o: [(Int, Int, Int)] = []
    func cap(_ a: V2, _ b: V2, _ c: V2) -> Float { (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) }
    var dur = 0; var i = 0; while ix.count > 3 && dur < ix.count * 2 { let n = ix.count; let a = ix[(i + n - 1) % n], b = ix[i % n], c = ix[(i + 1) % n]; let A = p[a], B = p[b], C = p[c]; var ok = cap(A, B, C) > 1e-12
      if ok { for q in ix where q != a && q != b && q != c { let P = p[q]; if cap(A, B, P) >= 0 && cap(B, C, P) >= 0 && cap(C, A, P) >= 0 { ok = false; break } } }
      if ok { o.append((a, b, c)); ix.remove(at: i % n); dur = 0 } else { dur += 1; i += 1 }; if i >= ix.count { i = 0 } }
    if ix.count == 3 { o.append((ix[0], ix[1], ix[2])) }; return o }
  /// Çokgeni y0..y1 arasında kalınlaştırır; alt, üst ve yan ayrı malzeme alabilir. P: (x, z)
  func prizma(_ p: [V2], y0: Float, y1: Float, alt: String?, ust: String?, yan: String?, altCarpan: ((V2) -> Float)? = nil) { let u = Sahne.ucgenle(p)
    if let a = alt { let m = no(a); let v = p.map { q -> UInt32 in let i = kose(V3(q.x, y0, q.y), -Yk); if let f = altCarpan { carpan[i] = f(q) }; return i }; for t in u { yonlu(v[t.0], v[t.1], v[t.2], -Yk, m) } }
    if let a = ust { let m = no(a); let v = p.map { kose(V3($0.x, y1, $0.y), Yk) }; for t in u { yonlu(v[t.0], v[t.1], v[t.2], Yk, m) } }
    if let a = yan { let m = no(a); var al: Float = 0; for i in 0..<p.count { let a = p[i], b = p[(i + 1) % p.count]; al += a.x * b.y - b.x * a.y }; let sg: Float = al > 0 ? 1 : -1
      for i in 0..<p.count { let a = p[i], b = p[(i + 1) % p.count]; let d = b - a; if simd_length(d) < 1e-7 { continue }; let n = simd_normalize(V3(d.y, 0, -d.x)) * sg; let q = [kose(V3(a.x, y0, a.y), n), kose(V3(b.x, y0, b.y), n), kose(V3(b.x, y1, b.y), n), kose(V3(a.x, y1, a.y), n)]; yonlu(q[0], q[1], q[2], n, m); yonlu(q[0], q[2], q[3], n, m) } } }
  func yer(_ i: UInt32) -> V3 { let j = Int(i) * 9; return V3(k[j], k[j + 1], k[j + 2]) }
  func yonlu(_ a: UInt32, _ b: UInt32, _ c: UInt32, _ n: V3, _ m: UInt16) { let g = simd_cross(yer(b) - yer(a), yer(c) - yer(a)); let w = simd_mul(simd_float3x3(V3(T[0].x, T[0].y, T[0].z), V3(T[1].x, T[1].y, T[1].z), V3(T[2].x, T[2].y, T[2].z)), n); if simd_dot(g, w) >= 0 { uc(a, b, c, m) } else { uc(a, c, b, m) } }
  /// Işıyan dikdörtgen: a köşesi, u ve v kenarları; u x v yönüne bakar.
  func isikli(_ a: V3, _ u: V3, _ v: V3, _ mt: String) { let m = no(mt), n = simd_normalize(simd_cross(u, v)); let q = [kose(a, n), kose(a + u, n), kose(a + u + v, n), kose(a + v, n)]; dort(q[0], q[1], q[2], q[3], m) }

  /// Dikey çıtalı panel: x boyunca, z yönüne bakar.
  func citali(en: Float, boy: Float, adim: Float, r: Float, _ mt: String, tohum: Int = 1) { let n = Int((en / adim).rounded()); var rs = Rast(tohum); let a = en / Float(n)
    for i in 0..<n { let x0 = (Float(i) + 0.5) * a; let kay = V3(rs.u() * 9, rs.u() * 9, rs.u() * 9); damar(1, kay) { yuzey(10, 1, mt) { u, v in let t = .pi * (1 - u); return V3(x0 + cos(t) * r, v * boy, sin(t) * r * 0.86) } } }
    damar(1) { kutuA(V3(0, 0, -0.02), V3(en, boy, 0.0005), mt, r: 0.0005) } }

  /// Perde: üstten asılı, dalgalı kumaş. x boyunca en, z'de dalga.
  func perde(en: Float, boy: Float, dalga: Int, gen: Float, _ mt: String, tohum: Int = 3, etek: Float = 0) { var rs = Rast(tohum); let f = (0..<6).map { _ in rs.u() * 6.28 }; let nu = dalga * 14
    yuzey(nu, 40, mt, tex: { u, v, p in V3(u * en * 1.9, v * boy, 0) }) { u, v in let y = v * boy; let s = u + 0.010 * sin(u * 21 + f[0]) + 0.012 * sin(u * 9 + f[1]) * (1 - v); let ph = s * Float(dalga) * 2 * .pi; let g = gen * (0.82 + 0.18 * sin(u * 13 + f[2])) * (0.80 + 0.20 * (1 - v) + 0.10 * sin(v * 3 + f[3]))
      return V3(u * en + 0.35 * gen * sin(2 * ph + f[4]) * 0.6, y, gen * 0 + g * sin(ph) + (1 - v) * (1 - v) * etek) } }

  /// Halı: tabanı ve tek tek telleri olan yumuşak yüzey (x en, z boy; merkez 0).
  func hali(en: Float, boy: Float, tel: Float, sik: Float, _ taban: String, _ tl: String, tohum: Int = 5, yuvarlak: Float = 0.02) { kutu(V3(0, 0.006, 0), V3(en, 0.012, boy), taban, r: 0.005); let m = no(tl); var rs = Rast(tohum); let n = Int(en * boy * sik)
    for _ in 0..<n { let x = (rs.u() - 0.5) * en, z = (rs.u() - 0.5) * boy; let b = V3(x, 0.010, z); let ak = V2(gur(V3(x * 1.7, 0, z * 1.7)), gur(V3(x * 1.7, 9, z * 1.7))) * 0.45; let l = tel * (0.72 + 0.5 * rs.u()); let e = V3(ak.x + rs.a(-0.55, 0.55), 1.05, ak.y + rs.a(-0.55, 0.55)); let y = simd_normalize(e); let a = rs.u() * 6.283; let g = V3(cos(a), 0, sin(a)) * 0.0011; let o = b + y * l * 0.62, u = b + y * l + V3(ak.x, -0.12, ak.y) * l * 0.38; let t = V3(x, rs.u() * 0.03, z); let nn = simd_normalize(V3(rs.a(-0.5, 0.5), 1, rs.a(-0.5, 0.5)))
      let i0 = kose(b - g, nn, t), i1 = kose(b + g, nn, t), i2 = kose(o + g * 0.95, nn, t), i3 = kose(o - g * 0.95, nn, t), i4 = kose(u, nn, t); uc(i0, i1, i2, m); uc(i0, i2, i3, m); uc(i3, i2, i4, m) } }

  /// Yaprak: kök, yön, yüz; hafif kıvrık, orta damarlı.
  func yaprakCiz(_ k0: V3, _ yon: V3, _ yuz: V3, boy: Float, en: Float, _ mt: String, bukum: Float, tohum: Float) { let m = no(mt); let y = simd_normalize(yon), s = simd_normalize(simd_cross(y, yuz)), n = simd_cross(s, y); let N = 5; var on: [UInt32] = []
    for i in 0...N { let t = Float(i) / Float(N); let g = en * 0.5 * pow(sin(.pi * pow(t, 0.72)), 0.85); let c = k0 + y * boy * t - n * bukum * boy * t * t; let q = [c - s * g + n * g * 0.28, c, c + s * g + n * g * 0.28]; let nn = simd_normalize(n + y * bukum * t); let st = [kose(q[0], simd_normalize(nn + s * 0.3), V3(-g, t * boy, tohum)), kose(q[1], nn, V3(0, t * boy, tohum)), kose(q[2], simd_normalize(nn - s * 0.3), V3(g, t * boy, tohum))]
      if i > 0 { for j in 0..<2 { dort(on[j], on[j + 1], st[j + 1], st[j], m) } }; on = st } }
  /// Dallanan bitki; zeytin, fikus ya da kuru dal.
  func bitki(boy: Float, dal: String, yap: String?, tohum: Int, yBoy: Float, yEn: Float, sik: Float, aci: Float = 0.62, kat: Int = 4, kalin: Float = 0.014, egim: V3 = .zero) { var rs = Rast(tohum)
    func buyut(_ p: V3, _ d: V3, _ l: Float, _ r: Float, _ s: Int) { var y: [V3] = [p], yo = d, q = p; let n = 6; for _ in 0..<n { yo = simd_normalize(yo + V3(rs.a(-0.16, 0.16), rs.a(-0.04, 0.10), rs.a(-0.16, 0.16)) + egim * 0.1); q += yo * l / Float(n); y.append(q) }; let r2 = r * 0.66; boru(y, dal, seg: s >= kat - 1 ? 10 : 6, kapak: false) { t in r + (r2 - r) * t }
      if let yp = yap, s <= 2 { let ad = Int(sik * l / 0.05 * (s == 0 ? 1.4 : 0.7)); for _ in 0..<max(1, ad) { let t = rs.a(0.12, 1); let i = min(n - 1, Int(t * Float(n))); let o = y[i] + (y[i + 1] - y[i]) * (t * Float(n) - Float(i)); let a = rs.u() * 6.283; var g = simd_normalize(simd_cross(yo, V3(cos(a), 0.2, sin(a)))); g = simd_normalize(g + yo * rs.a(0.2, 0.9) + V3(0, rs.a(-0.25, 0.35), 0)); yaprakCiz(o, g, simd_normalize(Yk + V3(rs.a(-0.7, 0.7), 0, rs.a(-0.7, 0.7))), boy: yBoy * rs.a(0.7, 1.15), en: yEn * rs.a(0.8, 1.1), yp, bukum: rs.a(0.05, 0.42), tohum: rs.u()) } }
      if s > 0 { let c = s == kat ? 3 : 2 + (rs.u() > 0.55 ? 1 : 0); let a0 = rs.u() * 6.283; for j in 0..<c { let a = a0 + Float(j) / Float(c) * 6.283 + rs.a(-0.4, 0.4); let u = simd_normalize(simd_cross(yo, abs(yo.y) < 0.9 ? Yk : X)), v = simd_cross(yo, u); let sp = aci * rs.a(0.7, 1.25); let nd = simd_normalize(yo + (u * cos(a) + v * sin(a)) * sp); buyut(q, nd, l * rs.a(0.62, 0.84), r2, s - 1) } } }
    let top = (0..<kat).reduce(Float(1)) { $0 + pow(0.73, Float($1 + 1)) }; buyut(.zero, simd_normalize(Yk + egim), boy / top * 1.12, kalin, kat) }

  func kitap(_ c: V3, _ s: V3, _ kapak: String, _ kagit: String, don0: Float = 0) { icinde(tasi(c) * don(don0, Yk)) { kutuA(V3(-s.x / 2, 0, -s.z / 2), V3(s.x / 2, 0.0022, s.z / 2), kapak, r: 0.0008, seg: 1); kutuA(V3(-s.x / 2, s.y - 0.0022, -s.z / 2), V3(s.x / 2, s.y, s.z / 2), kapak, r: 0.0008, seg: 1); kutuA(V3(-s.x / 2, 0, -s.z / 2), V3(-s.x / 2 + 0.003, s.y, s.z / 2), kapak, r: 0.001, seg: 1); kutuA(V3(-s.x / 2 + 0.003, 0.0022, -s.z / 2 + 0.003), V3(s.x / 2 - 0.004, s.y - 0.0022, s.z / 2 - 0.003), kagit, r: 0.0003, seg: 1) } }
}
