// Kumaş benzetimi: gerçek kırışıklar için parçacıklar, uzunluk bağları, iç basınç ve çarpışma (XPBD).
import Foundation
import simd

final class Kumas {
  var p: [V3], o: [V3], w: [Float], bag: [(Int32, Int32, Float, Float)] = [], ucg: [(Int32, Int32, Int32)] = []
  var basinc: Float = 0, hacim0: Float = 0, surtunme: Float = 0.6, kalin: Float = 0.006
  var engel: [(V3) -> (Float, V3)] = []  // işaretli uzaklık ve dışa bakan yön
  init(_ q: [V3]) { p = q; o = q; w = [Float](repeating: 1, count: q.count) }
  func bagla(_ a: Int, _ b: Int, esnek: Float = 0) { bag.append((Int32(a), Int32(b), simd_length(p[a] - p[b]), esnek)) }
  func hacim() -> Float { var v: Float = 0; for t in ucg { v += simd_dot(p[Int(t.0)], simd_cross(p[Int(t.1)], p[Int(t.2)])) }; return v / 6 }
  /// basinc: kumaşın her noktasına dışarı doğru ivme (m/s²); yerçekimiyle aynı ölçüde düşün.
  func yurut(kare: Int, alt: Int = 12, dt: Float = 1 / 60, yercekimi: V3 = V3(0, -9.8, 0), sonum: Float = 0.004) { var alan0: Float = 1e-9; for t in ucg { alan0 += simd_length(simd_cross(p[Int(t.1)] - p[Int(t.0)], p[Int(t.2)] - p[Int(t.0)])) / 2 }; let h = dt / Float(alt); var hiz = [V3](repeating: .zero, count: p.count); var f = [V3](repeating: .zero, count: p.count); var rs = Rast(p.count)
    for kr in 0..<kare { bag.shuffle(using: &rs); for _ in 0..<alt {
        for i in 0..<f.count { f[i] = .zero }
        if basinc > 0 { let ks = basinc / 6 * Float(p.count) / alan0; for t in ucg { let a = Int(t.0), b = Int(t.1), c = Int(t.2); let g = simd_cross(p[b] - p[a], p[c] - p[a]) * ks; f[a] += g; f[b] += g; f[c] += g } }
        let sn = kr > kare * 2 / 3 ? 0.03 : sonum
        for i in 0..<p.count where w[i] > 0 { hiz[i] += (yercekimi + f[i] * w[i]) * h; hiz[i] *= (1 - sn); let l = simd_length(hiz[i]); if l > 6 { hiz[i] *= 6 / l }; o[i] = p[i]; p[i] += hiz[i] * h }
        for (a0, b0, l0, es) in bag { let a = Int(a0), b = Int(b0); let d = p[b] - p[a]; let l = simd_length(d); if l < 1e-9 { continue }; let wt = w[a] + w[b]; if wt == 0 { continue }; let al = es / (h * h); let s = (l - l0) / (l * (wt + al)); p[a] += d * (s * w[a]); p[b] -= d * (s * w[b]) }
        for i in 0..<p.count where w[i] > 0 { for e in engel { let (u, n) = e(p[i]); if u < kalin { p[i] += n * (kalin - u); let v = p[i] - o[i]; let t = v - n * simd_dot(v, n); p[i] -= t * surtunme } } }
        for i in 0..<p.count { hiz[i] = (p[i] - o[i]) / h } } } }
}
extension Rast: RandomNumberGenerator { mutating func next() -> UInt64 { s ^= s << 13; s ^= s >> 7; s ^= s << 17; return s &* 0x2545F4914F6CDD1D } }

func engelKutu(_ c: V3, _ s: V3, r: Float) -> (V3) -> (Float, V3) { let h = s * 0.5 - r; return { p in let q = p - c; let d = simd_abs(q) - h; let ds = simd_max(d, .zero); let l = simd_length(ds); if l > 1e-7 { let n = V3(q.x < 0 ? -ds.x : ds.x, q.y < 0 ? -ds.y : ds.y, q.z < 0 ? -ds.z : ds.z) / l; return (l - r, n) }; if d.x > d.y && d.x > d.z { return (d.x - r, V3(q.x < 0 ? -1 : 1, 0, 0)) }; if d.y > d.z { return (d.y - r, V3(0, q.y < 0 ? -1 : 1, 0)) }; return (d.z - r, V3(0, 0, q.z < 0 ? -1 : 1)) } }
func engelDuzlem(_ n: V3, _ k: Float) -> (V3) -> (Float, V3) { { p in (simd_dot(p, n) - k, n) } }
func engelElips(_ c: V3, _ r: V3) -> (V3) -> (Float, V3) { { p in let q = (p - c) / r; let l = simd_length(q); let g = simd_normalize(q / r); return ((l - 1) * min(r.x, min(r.y, r.z)), g) } }

extension Sahne {
  /// Şişirilmiş yastık: iki kumaş kenarından dikilir, içine hava basılır, yerçekimiyle yerine oturur.
  /// Benzetim dünya konumunda yapılır; M yastığın ilk duruşudur.
  func yastik(_ M: float4x4, en: Float, boy: Float, basinc: Float, _ mt: String, n: Int = 44, kare: Int = 46, tohum: Int = 1, bukum: Float = 2e-7, biye: String? = nil, _ engel: [(V3) -> (Float, V3)]) { let st = n + 1; var P: [V3] = []; var rs = Rast(tohum)
    let kose0: Float = 0.035; func d(_ i: Int, _ j: Int, _ z: Float) -> V3 { let u = Float(i) / Float(n) * 2 - 1, v = Float(j) / Float(n) * 2 - 1; let k = 1 - kose0 * u * u * v * v; let kn: Float = (i == 0 || j == 0 || i == n || j == n) ? 0 : 1; return V3(u * en / 2 * k, v * boy / 2 * k, z * kn * 0.012 * (1 - u * u) * (1 - v * v) + rs.a(-0.0006, 0.0006)) }
    for j in 0...n { for i in 0...n { P.append(d(i, j, 1)) } }; for j in 0...n { for i in 0...n { P.append(d(i, j, -1)) } }
    let W = P.map { q -> V3 in let r = M * V4(q, 1); return V3(r.x, r.y, r.z) }; let K = Kumas(W); K.engel = engel; K.basinc = basinc; let N2 = st * st
    func kim(_ i: Int, _ j: Int, _ s: Int) -> Int { (s == 1 && !(i == 0 || j == 0 || i == n || j == n) ? N2 : 0) + j * st + i }
    for s in 0..<2 { for j in 0...n { for i in 0...n { let kn = i == 0 || j == 0 || i == n || j == n; let a = kim(i, j, s); if i < n && !(s == 1 && kn && (j == 0 || j == n)) { K.bagla(a, kim(i + 1, j, s)) }; if j < n && !(s == 1 && kn && (i == 0 || i == n)) { K.bagla(a, kim(i, j + 1, s)) }; if i < n && j < n { K.bagla(a, kim(i + 1, j + 1, s), esnek: 1e-8); K.bagla(kim(i + 1, j, s), kim(i, j + 1, s), esnek: 1e-8) }; if i < n - 1 { K.bagla(a, kim(i + 2, j, s), esnek: bukum) }; if j < n - 1 { K.bagla(a, kim(i, j + 2, s), esnek: bukum) } } }
      for j in 0..<n { for i in 0..<n { let a = Int32(kim(i, j, s)), b = Int32(kim(i + 1, j, s)), c = Int32(kim(i + 1, j + 1, s)), e = Int32(kim(i, j + 1, s)); if s == 0 { K.ucg += [(a, b, c), (a, c, e)] } else { K.ucg += [(a, c, b), (a, e, c)] } } } }
    for i in 0..<K.w.count { K.w[i] = 1 }; K.yurut(kare: kare)
    let e = T; T = matrix_identity_float4x4; for s in 0..<2 { var Q: [V3] = []; for j in 0...n { for i in 0...n { Q.append(K.p[kim(s == 0 ? i : n - i, j, s)]) } }; ag(Q, n, n, no(mt), false) { u, v, _ in V3(u * en + Float(s) * 1.3 + Float(tohum), v * boy, 0) } }
    if let b = biye { var h: [V3] = []; for i in 0..<n { h.append(K.p[kim(i, 0, 0)]) }; for j in 0..<n { h.append(K.p[kim(n, j, 0)]) }; for i in stride(from: n, to: 0, by: -1) { h.append(K.p[kim(i, n, 0)]) }; for j in stride(from: n, to: 0, by: -1) { h.append(K.p[kim(0, j, 0)]) }; h.append(h[0]); boru(h, b, seg: 8, kapak: false) { _ in 0.0034 } }; T = e }

  /// Serilen kumaş (örtü, yorgan): nu x nv ağ, başlangıç konumunu f verir.
  func serili(_ nu: Int, _ nv: Int, _ mt: String, kare: Int, kalin: Float = 0.006, bukum: Float = 1e-7, surtunme: Float = 0.5, cift: Float = 0, sabit: ((Int, Int) -> Bool)? = nil, olcekU: Float, olcekV: Float, engel: [(V3) -> (Float, V3)], rest: ((Int, Int) -> V3)? = nil, _ f: (Float, Float) -> V3) { let st = nu + 1; var P: [V3] = [], R: [V3] = []; for j in 0...nv { for i in 0...nu { P.append(f(Float(i) / Float(nu), Float(j) / Float(nv))); R.append(rest?(i, j) ?? P[P.count - 1]) } }
    let K = Kumas(R); K.engel = engel; K.kalin = kalin; K.surtunme = surtunme
    for j in 0...nv { for i in 0...nu { let a = j * st + i; if i < nu { K.bagla(a, a + 1) }; if j < nv { K.bagla(a, a + st) }; if i < nu && j < nv { K.bagla(a, a + st + 1, esnek: 2e-8); K.bagla(a + 1, a + st, esnek: 2e-8) }; if i < nu - 1 { K.bagla(a, a + 2, esnek: bukum) }; if j < nv - 1 { K.bagla(a, a + 2 * st, esnek: bukum) }; if let s = sabit, s(i, j) { K.w[a] = 0 } } }
    K.p = P; K.o = P; K.yurut(kare: kare); let e = T; T = matrix_identity_float4x4; let tx: (Float, Float, V3) -> V3 = { u, v, _ in V3(u * olcekU, v * olcekV, 0) }; ag(K.p, nu, nv, no(mt), false, tx)
    if cift > 0 { var nr = [V3](repeating: .zero, count: K.p.count); for j in 0...nv { for i in 0...nu { let du = K.p[j * st + min(nu, i + 1)] - K.p[j * st + max(0, i - 1)], dv = K.p[min(nv, j + 1) * st + i] - K.p[max(0, j - 1) * st + i]; nr[j * st + i] = simd_normalize(simd_cross(du, dv)) } }; var Q: [V3] = []; for j in 0...nv { for i in 0...nu { let q = j * st + nu - i; Q.append(K.p[q] - nr[q] * cift) } }; ag(Q, nu, nv, no(mt), false, tx) }; T = e }
}
