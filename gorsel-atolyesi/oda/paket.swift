// Sitede kullanılacak dosyaları hazırlar: açık/kapalı görüntü, derinlik, giriş sahnesinin ışık katmanları.
import Foundation
import simd

func gurultu(_ i: Int, _ k: Int) -> Float { kari(i, k, 77) - kari(i, k, 131) }  // bantlaşmaya karşı üçgen dağılımlı titreşim
struct Tonla { var poz: Float = 1, kon: Float = 1.18, doy: Float = 1.14 }

extension Motor.Sonuc {
  var n: Int { en * boy }
  func topla(_ w: [V3]) -> [Float] { var o = [Float](repeating: 0, count: n * 3); o.withUnsafeMutableBufferPointer { q in let q0 = q.baseAddress!; DispatchQueue.concurrentPerform(iterations: boy) { y in for i in (y * en)..<((y + 1) * en) { for c in 0..<3 { var s: Float = 0; for k in 0..<GRUP { s += g[k][i * 3 + c] * w[k][c] }; q0[i * 3 + c] = s } } } }; return o }
}
func resimYaz(_ yol: String, _ a: [Float], _ en: Int, _ boy: Int, _ t: Tonla) { png(yol, en, boy) { i in let c = ton(V3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]) * t.poz, kon: t.kon, doy: t.doy); return c + V3(gurultu(i, 1), gurultu(i, 2), gurultu(i, 3)) * (0.7 / 255) } }

/// Bilinen piksellerden bilinmeyenlere yumuşakça yayar (küçülterek topla, büyüterek doldur).
func yay(_ d: [Float], _ var_: [Bool], _ en: Int, _ boy: Int) -> [Float] { var kat: [(Int, Int, [V2])] = [(en, boy, (0..<(en * boy)).map { var_[$0] ? V2(d[$0], 1) : .zero })]
  while kat.last!.0 > 2 || kat.last!.1 > 2 { let (w, h, p) = kat.last!; let w2 = (w + 1) / 2, h2 = (h + 1) / 2; var q = [V2](repeating: .zero, count: w2 * h2); for y in 0..<h2 { for x in 0..<w2 { var s = V2.zero; for dy in 0..<2 { for dx in 0..<2 where x * 2 + dx < w && y * 2 + dy < h { s += p[(y * 2 + dy) * w + x * 2 + dx] } }; q[y * w2 + x] = s.y > 1 ? s / s.y : s } }; kat.append((w2, h2, q)) }
  for l in stride(from: kat.count - 2, through: 0, by: -1) { let (w, h, _) = kat[l]; let (w2, h2, c) = kat[l + 1]; for y in 0..<h { for x in 0..<w { let i = y * w + x; let m = kat[l].2[i]; if m.y >= 0.999 { continue }
    let fx = max(0, min(Float(w2 - 1), (Float(x) - 0.5) / 2)), fy = max(0, min(Float(h2 - 1), (Float(y) - 0.5) / 2)); let x0 = Int(fx), y0 = Int(fy), x1 = min(w2 - 1, x0 + 1), y1 = min(h2 - 1, y0 + 1); let tx = fx - Float(x0), ty = fy - Float(y0)
    let s = (c[y0 * w2 + x0] * (1 - tx) + c[y0 * w2 + x1] * tx) * (1 - ty) + (c[y1 * w2 + x0] * (1 - tx) + c[y1 * w2 + x1] * tx) * ty; let sn: Float = s.y > 1e-6 ? s.x / s.y : 0; kat[l].2[i] = V2(m.x + sn * (1 - m.y), 1) } } }
  return kat[0].2.map { $0.x } }

/// Derinlik haritası, ters uzaklık (yakın 1, uzak 0). Kırmızı: arka plan, yeşil: öndeki eşya, kendi sınırının dışına da yayılmış.
/// İkisi de yumuşatılır; düzlemler ters uzaklıkta doğru orantılı değiştiği için duvar ve zemin yine dümdüz kalır.
func derinlikYaz(_ yol: String, _ s: Motor.Sonuc) -> (Float, Float) { let arka = s.konum.map { min(14, max(0.5, $0.x)) }, on = s.konum.map { $0.y > 0 ? min(14, max(0.5, $0.y)) : -1 }; let hep = (arka + on.filter { $0 > 0 }).sorted()
  let yak = hep[Int(Float(hep.count) * 0.002)], uz = min(14, hep[Int(Float(hep.count - 1) * 0.998)]); let a = 1 / uz, b = 1 / yak; let f = on.contains { $0 > 0 } ? yay(on.map { $0 > 0 ? 1 / $0 : 0 }, on.map { $0 > 0 }, s.en, s.boy) : arka.map { 1 / $0 }
  var d = [Float](repeating: 0, count: s.n * 3); for i in 0..<s.n { d[i * 3] = (1 / arka[i] - a) / (b - a); d[i * 3 + 1] = (f[i] - a) / (b - a) }; bulanik(&d, s.en, s.boy, Float(s.en) * 0.009)
  png(yol, s.en, s.boy) { i in V3(min(1, max(0, d[i * 3])), min(1, max(0, d[i * 3 + 1])), 0) }; return (yak, uz) }

/// Eşyanın arkasına düşen parıltı, kenarındaki parıltının düz devamıdır: lamba kayınca ya da kesilince yerinde parlak leke kalmaz.
func arkaHale(_ h: [Float], _ s: Motor.Sonuc) -> [Float] { let bos = s.onde.map { $0.x < 0.02 }, W = s.en; var c = [Bool](repeating: false, count: s.n), cit = c
  for i in 0..<s.n where !bos[i] { for x in max(0, i % W - 3)...min(W - 1, i % W + 3) { c[i - i % W + x] = true } }; for i in 0..<s.n where c[i] { for y in max(0, i / W - 3)...min(s.boy - 1, i / W + 3) { cit[y * W + i % W] = true } }; for i in 0..<s.n where !bos[i] { cit[i] = false }  // cit: eşyanın hemen dışındaki ince şerit
  var o = h; for k in 0..<3 { let d = yay((0..<s.n).map { h[$0 * 3 + k] }, cit, s.en, s.boy); for i in 0..<s.n where !bos[i] { o[i * 3 + k] = d[i] } }; return o }

/// Pikselde kim ne kadar örtüyor? Kırmızı: öndeki eşya, yeşil: arka plandan dışarısının göründüğü pay, mavi: logo lamba.
func katYaz(_ yol: String, _ s: Motor.Sonuc, _ gecen: Motor.Sonuc? = nil) { png(yol, s.en, s.boy) { i in V3(s.onde[i].x, gecen.map { $0.disari[i].w } ?? 0, s.onde[i].y) } }

/// Işık katmanı: 8 bite sığsın diye gama ile sıkıştırılır; sitede geri açılıp toplanır. Tavan değeri döner.
/* `pay`: tavanın altında kalan piksel payı. Tavanı aşan parlaklık üç kanalda birlikte kısılır: abajur sarıya ya da yeşile dönmez, kendi renginde kalır. */
func katmanYaz(_ yol: String, _ a: [Float], _ en: Int, _ boy: Int, gama: Float = 2.6, pay: Double = 0.9985, tavan: Float? = nil) -> Float { let r = tavan == nil ? a.sorted() : []; let M = tavan ?? max(0.02, r[min(r.count - 1, Int(Double(r.count) * pay))]); png(yol, en, boy) { i in var c = V3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]) / M; let b = max(c.x, max(c.y, c.z)); if b > 1 { c = c / b }; let e = V3(pow(min(1, max(0, c.x)), 1 / gama), pow(min(1, max(0, c.y)), 1 / gama), pow(min(1, max(0, c.z)), 1 / gama)); return e + V3(gurultu(i, 1), gurultu(i, 2), gurultu(i, 3)) * (0.7 / 255) }; return M }
