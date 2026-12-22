// PeraVista oda atölyesi: ekran kartında çalışan ışın izleyici.
// Her lamba grubu ayrı katmana birikir; sitede tek tek yakılıp söndürülebilir.
#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal;
using namespace raytracing;

constant float PI = 3.14159265358979f;
constant uint GRUP = 4;
constant uint ADAY = 8;  // doğrudan ışık için denenen aday sayısı

struct Kose { packed_float3 p; packed_float3 n; packed_float3 t; };
struct Malz {
  float4 renk;   // rgb, a: doku türü
  float4 renk2;  // rgb, a: doku ölçeği
  float4 yuzey;  // pürüz, metal, F0, kabartma
  float4 gecis;  // dağınık geçirgenlik, saydamlık, tür (0 yüzey, 1 ince cam, 2 dolu cam), kadife
  float4 isima;  // rgb, a: grup
};
struct IsikU {
  packed_float3 a; float cdf;
  packed_float3 b; float olasilik;  // seçilme olasılığı
  packed_float3 c; float alan;
  packed_float3 L; uint grup;
  packed_float3 carpan; float ikiYuz;
};
struct Kapi { float4 p, u, v, n; };  // pencere boşluğu: köşe, iki kenar, içeri bakan normal
struct Ayar {
  float4 konum, sag, yukari, ileri;
  float4 mercek;   // tan yarı en, tan yarı boy, kayma x, kayma y
  float4 odak;     // odak uzaklığı, mercek yarıçapı, gökyüzü parlaklığı, şehir parlaklığı
  uint4 boyut;     // en, boy, ilk örnek, örnek sayısı
  uint4 sayilar;   // ışık üçgeni, kapı, saydam üçgen başlangıcı, en çok sekme
  float4 gok;      // ufuk rengi karışımı, ton, bulut, sıkıştırma eşiği
  uint4 taban;     // her parçanın ilk üçgeni, w: logo lambanın ilk üçgeni
  uint4 kat;       // öndeki eşyaların ilk ve son üçgeni, kip (0 tam, 1 öndekiler olmadan, 2 yalnız dışarısı, 3 yalnız arka planın geçirgenliği), dışarısı ayrı mı
};

/// Tek tük aşırı parlak ışınlar kısılır; rengi değişmez.
static float3 kis(float3 k, float en) { return k * min(1.f, en / max(1e-6f, max(k.x, max(k.y, k.z)))); }
static float lum(float3 c) { return dot(c, float3(.2126f, .7152f, .0722f)); }

// ---------- rastgele ----------
static uint4 pcg4d(uint4 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  v ^= v >> 16u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  return v;
}
struct Zar { uint4 s; };
static float4 at(thread Zar &z) { z.s.w += 1u; return float4(pcg4d(z.s) >> 8u) * (1.f / 16777216.f); }
static float hash1(int3 p) { uint4 h = pcg4d(uint4(uint3(p + 32768), 7u)); return float(h.x >> 8u) / 16777216.f; }
static float3 hash3(int3 p) { uint4 h = pcg4d(uint4(uint3(p + 32768), 19u)); return float3(h.xyz >> 8u) / 16777216.f; }

// ---------- gürültü ----------
static float gur(float3 p) {
  float3 i = floor(p), f = p - i; int3 q = int3(i);
  float3 u = f * f * f * (f * (f * 6.f - 15.f) + 10.f);
  float n = 0.f;
  for (int k = 0; k < 8; k++) {
    int3 o = int3(k & 1, (k >> 1) & 1, (k >> 2) & 1);
    float3 g = hash3(q + o) * 2.f - 1.f;
    float w = mix(1.f - u.x, u.x, float(o.x)) * mix(1.f - u.y, u.y, float(o.y)) * mix(1.f - u.z, u.z, float(o.z));
    n += w * dot(g, f - float3(o));
  }
  return n * 1.6f;
}
static float fbm(float3 p, int okt) {
  float a = .5f, s = 0.f;
  for (int i = 0; i < okt; i++) { s += a * gur(p); p = p * 2.03f + float3(17.1f, 9.2f, 4.7f); a *= .5f; }
  return s;
}
static float hucre(float3 p, thread float3 &kim) {  // en yakın hücre merkezine uzaklık
  int3 q = int3(floor(p)); float e = 9.f;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    int3 o = q + int3(x, y, z); float3 h = hash3(o); float d = length_squared(float3(o) + h - p);
    if (d < e) { e = d; kim = h; }
  }
  return sqrt(e);
}

// ---------- malzemeler ----------
// t: dokunun kendi uzayı (metre). Ahşapta z damar yönüdür.
struct Doku { float3 renk; float puruz; float metal; };

static float ahsapHalka(float3 t) {
  float3 q = t * float3(1.f, 1.f, .10f);
  float w = fbm(q * 2.6f, 4);
  float r = length(float2(t.x * .9f + w * .22f + .11f, t.y * .7f + w * .16f + .37f));
  return r * 46.f + fbm(t * float3(9.f, 9.f, .8f), 3) * 1.6f;
}
static float3 ahsap(float3 t, float3 acik, float3 koyu, thread float &gozenek) {
  float h = ahsapHalka(t);
  float s = fract(h); float bant = smoothstep(0.f, .75f, s) * (1.f - smoothstep(.86f, 1.f, s));
  float lif = fbm(t * float3(260.f, 260.f, 5.f), 3);
  float genis = fbm(t * float3(5.f, 5.f, .35f), 3);
  gozenek = smoothstep(.18f, .55f, gur(t * float3(900.f, 900.f, 26.f)));
  float k = saturate(.52f - bant * .42f + lif * .55f + genis * .62f);
  float3 c = mix(koyu, acik, k);
  return c * (1.f - gozenek * .28f);
}
// Taşın içinde aynı yöne akan damar takımı. Kapalı halka çizmez: her damar bir tabakadır, kalınlaşır, incelir, yer yer söner.
// q.x damar boyunca, q.y damara dik (metre). Bir yanı keskin, öbür yanı dumanlıdır.
static float tabaka(float3 q, float sik, float tohum, float kalin, float seyrek) {
  float x = q.y * sik + fbm(q * float3(.7f, 1.0f, 1.0f) + tohum, 3) * 1.25f + fbm(q * 6.f + tohum, 3) * .15f;
  float i = floor(x), f = x - i; float3 h = hash3(int3(int(i), int(tohum), 5)); if (h.z < seyrek) return 0.f;
  float d = (f - .3f - h.x * .4f) / sik, en = kalin * mix(.35f, 1.f, h.y * h.y) * (.55f + .9f * saturate(.5f + gur(q * float3(2.4f, 5.f, 5.f) + tohum * 2.f)));
  float g = d < 0.f ? smoothstep(-en * .55f, 0.f, d) : exp(-d / en * 1.5f);
  return g * smoothstep(-.34f, .12f, fbm(q * float3(1.3f, 2.2f, 2.2f) + tohum + 50.f, 3));
}
// Taşın kendi eksenleri: damar duvarda sol alttan sağ üste çıkar
static float3 tasEkseni(float3 t) { return float3(dot(t, float3(.594f, .772f, .226f)), dot(t, float3(-.792f, .610f, .0f)), dot(t, float3(-.138f, -.179f, .974f))); }
static float3 mermer(float3 t, float3 zemin, float3 iz, float3 yaldiz, thread float &pz) {
  float3 q = tasEkseni(t); float a = tabaka(q, 1.9f, 3.f, .062f, .0f), b = tabaka(q, 5.2f, 17.f, .013f, .20f), c = tabaka(float3(q.x * .8f - q.y * .6f, q.y * .8f + q.x * .6f, q.z), 3.1f, 29.f, .0085f, .35f);
  float bulut = fbm(q * float3(1.2f, 2.6f, 2.6f), 5) * .5f + .5f; float v = saturate(a * .80f + b * .60f + c * .46f);
  float3 r = mix(zemin, zemin * .84f + iz * .16f, bulut * .80f); r = mix(r, iz * 1.35f, v * .74f);
  r = mix(r, yaldiz, saturate(a * smoothstep(.0f, .4f, fbm(q * 2.f + 90.f, 3))) * .38f); pz = v; return r;
}
static float3 koyuMermer(float3 t, float3 zemin, float3 iz, thread float &pz) {
  float3 q = tasEkseni(t); float a = tabaka(q, 1.6f, 7.f, .0185f, .0f), b = tabaka(q, 4.2f, 41.f, .0070f, .22f), c = tabaka(float3(q.x * .8f - q.y * .6f, q.y * .8f + q.x * .6f, q.z), 3.f, 53.f, .0055f, .35f);
  float v = saturate(a * .95f + b * .62f + c * .45f); pz = v; return mix(zemin * (1.f + fbm(q * float3(3.f, 6.f, 6.f), 4) * 1.3f), iz, v * .80f);
}
static float traGozenek(float3 t) {
  float w = fbm(t * float3(2.f, 5.f, 2.f), 3) * .06f;
  float bant = fbm(float3(t.x * .5f, (t.y + w) * 16.f, t.z * .5f), 3);
  float g = gur(float3(t.x * 95.f, (t.y + w) * 330.f, t.z * 95.f)), g2 = gur(float3(t.x * 34.f, (t.y + w) * 150.f, t.z * 34.f) + 5.f);
  return max(smoothstep(.40f, .60f, g + bant * .50f), smoothstep(.52f, .66f, g2 + bant * .34f));
}
static float3 traverten(float3 t, float3 a, float3 b, thread float &goz) {
  float w = fbm(t * float3(1.6f, 4.f, 1.6f), 4) * .09f;
  float y = t.y + w;
  float s1 = fbm(float3(t.x * .4f, y * 11.f, t.z * .4f), 4), s2 = fbm(float3(t.x * 1.2f, y * 46.f, t.z * 1.2f), 3);
  float k = saturate(.5f + s1 * .95f + s2 * .38f);
  goz = traGozenek(t);
  return mix(b, a, k) * (1.f - goz * .45f) * (1.f + fbm(t * 90.f, 2) * .07f);
}
// balıksırtı: hangi tahta, tahtanın içinde nerede
static void balik(float2 p, float en, float n, thread float2 &ic, thread int2 &kim, thread bool &dik) {
  float2 q = p / en; float2 i = floor(q); float2 f = q - i;
  float k = i.x - i.y; k = k - 2.f * n * floor(k / (2.f * n));
  if (k < n) { dik = false; ic = float2(f.x + k, f.y) * en; kim = int2(int(i.x - k), int(i.y)); }
  else { float m = 2.f * n - 1.f - k; dik = true; ic = float2(f.y + m, f.x) * en; kim = int2(int(i.x), int(i.y - m)); }
}

static float yukseklik(uint tur, float3 t, float o) {
  switch (tur) {
    case 1: case 2: return -smoothstep(.18f, .55f, gur(t * float3(900.f, 900.f, 26.f))) * .00010f + fbm(t * float3(260.f, 260.f, 5.f), 2) * .00006f;
    case 4: return -traGozenek(t) * .0011f + fbm(t * 60.f, 2) * .00012f;
    case 7: { float a = sin(t.x * 2100.f + gur(t * 40.f) * 3.f) * sin(t.y * 2100.f + gur(t * 40.f + 9.f) * 3.f);
              return a * .00010f + gur(t * float3(700.f, 26.f, 60.f)) * .00016f + gur(t * float3(26.f, 700.f, 60.f)) * .00016f + fbm(t * 9.f, 2) * .0012f; }
    case 8: { float3 k; float a = hucre(t * 150.f / o + fbm(t * 60.f, 2) * .9f, k); float b = hucre(t * 330.f / o + 7.f, k);
              return -(a * .0030f + b * .0011f) * o + fbm(t * 14.f, 2) * .0016f; }
    case 9: return (fbm(t * 5.f, 5) * .0024f + fbm(t * 42.f, 3) * .00022f) * o;
    case 10: { float3 k; float s = sin(t.x * 420.f / o) * .5f + .5f; float a = hucre(float3(t.x * 95.f, t.y * 70.f, t.z * 70.f) / o, k);
               return s * .0016f - a * .0042f + fbm(t * 6.f, 2) * .003f; }
    case 11: { float2 ic; int2 kim; bool d; balik(float2(t.x + t.z, t.z - t.x) * .70710678f, .095f * o, 6.f, ic, kim, d);
               float2 u = float2(min(ic.x, .57f * o - ic.x), min(ic.y, .095f * o - ic.y)); float k = min(u.x, u.y);
               return -(1.f - smoothstep(0.f, .0016f, k)) * .0010f + (hash1(int3(kim, d)) - .5f) * .0f; }
    case 12: { float2 q = t.xy / float2(o, o); float2 f = abs(fract(q) - .5f); float k = (.5f - max(f.x, f.y)) * o;
               return -(1.f - smoothstep(.0010f, .0030f, k)) * .0014f + fbm(t * 9.f + hash1(int3(int2(floor(q)), 3)) * 50.f, 2) * .0012f; }
    case 13: return gur(t * float3(3.f, 900.f, 900.f)) * .000022f;
    case 14: { float3 k; float a = hucre(t * 420.f, k); return -a * .00022f + fbm(t * 11.f, 3) * .0012f; }
    case 15: return -abs(t.x) * .02f * 0.f + sin(t.y * 90.f + abs(t.x) * 120.f) * .00035f;
    case 18: { float2 q = t.xy / float2(.075f, .30f) / o; q.x += .5f * fmod(abs(floor(q.y)), 2.f) * 0.f; float2 f = abs(fract(q) - .5f); float2 k = (.5f - f) * float2(.075f, .30f) * o; float m = min(k.x, k.y);
               return -(1.f - smoothstep(.0008f, .0040f, m)) * .0016f + fbm(float3(t.xy * float2(16.f, 9.f), hash1(int3(int2(floor(q)), 5)) * 60.f), 2) * .0024f; }
    case 21: { float2 q = t.xz / o; float2 f = abs(fract(q) - .5f); float k = (.5f - max(f.x, f.y)) * o; return -(1.f - smoothstep(.0005f, .0022f, k)) * .0009f; }
    default: return 0.f;
  }
}

static Doku doku(uint tur, float3 t, constant Malz &m) {
  Doku d; d.renk = m.renk.rgb; d.puruz = m.yuzey.x; d.metal = m.yuzey.y; float o = m.renk2.a;
  float3 a = m.renk.rgb, b = m.renk2.rgb;
  switch (tur) {
    case 1: case 2: { float g; d.renk = ahsap(t, a, b, g); d.puruz = saturate(m.yuzey.x + g * .16f - fbm(t * float3(5.f, 5.f, .35f), 2) * .10f); break; }
    case 3: { float v; d.renk = mermer(t / o, a, b, float3(.56f, .40f, .22f), v); d.puruz = m.yuzey.x + v * .05f; break; }
    case 4: { float g; d.renk = traverten(t / o, a, b, g); d.puruz = saturate(m.yuzey.x + g * .3f); break; }
    case 5: { float v; d.renk = koyuMermer(t / o + 9.f, a, b, v); d.puruz = m.yuzey.x; break; }
    case 7: { float s = gur(t * float3(700.f, 20.f, 60.f)) + gur(t * float3(20.f, 700.f, 60.f)); d.renk = a * (1.f + s * .20f + fbm(t * 3.f, 3) * .10f); break; }
    case 8: { float3 k; float h = hucre(t * 150.f / o + fbm(t * 60.f, 2) * .9f, k); d.renk = a * (1.16f - h * .46f) * (.95f + k.x * .10f); break; }
    case 9: { float n = fbm(t * 1.7f / o, 5), k = fbm(t * 9.f / o + 5.f, 4); d.renk = mix(a, b, saturate(.5f + n * .9f + k * .35f)); d.puruz = saturate(m.yuzey.x + k * .12f); break; }
    case 10: { float3 k; float h = hucre(float3(t.x * 95.f, t.y * 70.f, t.z * 70.f) / o, k); d.renk = mix(a, b, saturate(.5f + fbm(t * float3(3.f, 3.f, 3.f), 4) * .8f)) * (1.14f - h * .5f) * (.92f + k.y * .16f); break; }
    case 11: { float2 ic; int2 kim; bool dk; balik(float2(t.x + t.z, t.z - t.x) * .70710678f, .095f * o, 6.f, ic, kim, dk);
               float3 h = hash3(int3(kim, dk ? 1 : 0)); float g;
               float3 r = ahsap(float3(ic.y + h.x * 3.f, h.y * 5.f, ic.x + h.z * 9.f), a, b, g);
               float2 u = float2(min(ic.x, .57f * o - ic.x), min(ic.y, .095f * o - ic.y)); float k = smoothstep(0.f, .0011f, min(u.x, u.y));
               d.renk = r * (.74f + h.x * .52f) * mix(.18f, 1.f, k); d.puruz = saturate(m.yuzey.x + g * .12f + (h.y - .5f) * .10f); break; }
    case 12: { float2 q = t.xy / float2(o, o); float2 f = abs(fract(q) - .5f); float k = (.5f - max(f.x, f.y)) * o; float h = hash1(int3(int2(floor(q)), 11));
               float der = 1.f - smoothstep(.0014f, .0026f, k); d.renk = mix(a * (.94f + h * .10f), b, der); d.puruz = mix(m.yuzey.x, .85f, der); break; }
    case 13: { d.puruz = saturate(m.yuzey.x + gur(t * float3(3.f, 700.f, 700.f)) * .10f); d.renk = a * (1.f + fbm(t * 6.f, 3) * .10f); break; }
    case 14: { d.renk = a * (1.f + fbm(t * 5.f, 4) * .30f); d.puruz = saturate(m.yuzey.x + fbm(t * 20.f, 2) * .2f); break; }
    case 15: { float orta = smoothstep(.0f, .06f, abs(t.x)); d.renk = mix(b, a, saturate(orta * .7f + .3f + t.z * .5f)) * (.80f + .40f * fract(t.z * 7.31f)); break; }
    case 16: { float2 p = t.xy; float3 r = a; float n = fbm(float3(p * 7.f, 1.f), 4) * .02f;
               if (o < 1.5f) { float r1 = length(p - float2(-.12f, -.22f)), r2 = length(p - float2(.20f, .28f)); r = mix(r, b, smoothstep(.003f, -.003f, r1 - .40f + n)); r = mix(r, float3(.045f, .040f, .036f), smoothstep(.003f, -.003f, r2 - .25f + n)); }
               else if (o < 2.5f) { // tek nefeste çekilmiş geniş fırça
                 float x = p.x + .02f, y0 = .16f * sin(x * 5.1f + .7f) - .03f, kal = .085f * (1.f - .35f * sin(x * 3.f + 1.f)); float e = abs(p.y - y0 + n) - kal; float kil = fbm(float3(x * 3.f, (p.y - y0) * 90.f, 2.f), 4); float ince = smoothstep(.44f, .30f, abs(x)); float m2 = smoothstep(.004f, -.004f, e) * step(abs(x), .47f + n * 2.f) * smoothstep(-.42f, -.05f, kil + ince * .55f); r = mix(r, float3(.040f, .036f, .033f), m2);
                 float g2 = length(p - float2(.27f, .205f)); r = mix(r, b, smoothstep(.003f, -.003f, g2 - .072f + n * .5f)); }
               else { float3 k0 = a, k1 = b, k2 = float3(.215f, .175f, .125f), k3 = float3(.075f, .072f, .055f); float g = length(p - float2(.16f, .15f)); r = mix(k0, float3(.72f, .42f, .20f), smoothstep(.003f, -.003f, g - .085f + n * .4f));
                 r = mix(r, k1, smoothstep(.003f, -.003f, p.y - .06f - .06f * sin(p.x * 4.2f + .4f) + n)); r = mix(r, k2, smoothstep(.003f, -.003f, p.y + .07f - .07f * sin(p.x * 3.1f + 2.2f) + n)); r = mix(r, k3, smoothstep(.003f, -.003f, p.y + .20f - .05f * sin(p.x * 5.3f + 4.f) + n)); }
               d.renk = r * (1.f + fbm(float3(p * 60.f, 3.f), 3) * .16f); break; }
    case 18: { float2 q = t.xy / float2(.075f, .30f) / o; float2 f = abs(fract(q) - .5f); float2 k = (.5f - f) * float2(.075f, .30f) * o; float m2 = min(k.x, k.y); float h = hash1(int3(int2(floor(q)), 11));
               float der = 1.f - smoothstep(.0009f, .0019f, m2); float ac = lum(a) > .35f ? .34f : 1.f; float3 c = a * (1.f + (h * .62f - .30f) * ac) * (1.f + fbm(float3(t.xy * 20.f, h * 40.f), 3) * .5f * ac); d.renk = mix(c, b, der); d.puruz = mix(m.yuzey.x, .8f, der); break; }
    case 19: { // eski muşamba: kareli, lekeli
               float2 q = t.xz / o; float2 c = floor(q); float ch = fmod(abs(c.x + c.y), 2.f); float leke = fbm(t * 1.9f, 5); d.renk = mix(a, b, ch) * (.84f + leke * .5f); float2 f = abs(fract(q) - .5f); float k = (.5f - max(f.x, f.y)) * o;
               d.renk *= mix(.55f, 1.f, smoothstep(.0f, .003f, k)); d.puruz = saturate(m.yuzey.x + leke * .4f); break; }
    case 20: { // sararmış duvar
               float leke = fbm(t * 1.1f, 5), k = fbm(t * 6.f, 4); d.renk = mix(a, b, saturate(.42f + leke * 1.1f + k * .3f)); break; }
    case 21: { // büyük ebat taş karo: ince derz, her karoda başka damar
               float2 q = t.xz / o; float2 f = abs(fract(q) - .5f); float k = (.5f - max(f.x, f.y)) * o; float h = hash1(int3(int2(floor(q)), 21)); float der = 1.f - smoothstep(.0008f, .0020f, k);
               float n = fbm(float3(t.xz * 1.6f, h * 40.f), 5), n2 = fbm(float3(t.xz * float2(2.f, 14.f), h * 40.f + 9.f), 4); d.renk = mix(mix(a, b, saturate(.5f + n * .8f + n2 * .45f)) * (.95f + h * .08f), b * .55f, der); d.puruz = mix(saturate(m.yuzey.x + n * .10f), .8f, der); break; }
    case 22: { float3 k1; float h = hucre(t * 210.f, k1); d.renk = mix(a, b, step(.62f, k1.x) * step(h, .55f)) * (.9f + .2f * fbm(t * 5.f, 3)); break; }
    default: break;
  }
  d.renk = clamp(d.renk, 0.f, .96f); return d;
}

// ---------- gökyüzü ve şehir ----------
static float3 gokYumusak(float3 d, constant Ayar &A) {
  float y = d.y; float3 tepe = float3(.030f, .060f, .160f), orta = float3(.115f, .155f, .300f), ufuk = mix(float3(.42f, .36f, .42f), float3(.98f, .50f, .24f), A.gok.x);
  float3 c = mix(orta, tepe, smoothstep(.10f, .75f, y)); c = mix(ufuk, c, smoothstep(-.02f, .24f, y));
  if (y < 0.f) c = mix(ufuk * .30f, float3(.018f, .026f, .050f), smoothstep(0.f, -.22f, y));
  return c * A.odak.z;
}
static float3 bokeh(float2 p, float izgara, float yogun, float tohum, float cap) {
  float2 g = p * izgara; int2 q = int2(floor(g)); float3 s = 0.f;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    int2 o = q + int2(x, y); float3 h = hash3(int3(o, int(tohum))); if (h.z > yogun) continue;
    float2 m = float2(o) + .5f + (h.xy - .5f) * .7f; float r = cap * (.75f + .5f * fract(h.z * 91.7f)); float e = length(g - m);
    float disk = smoothstep(r, r * .90f, e) * (.72f + .28f * smoothstep(r * .55f, r, e));
    float sic = fract(h.x * 57.3f); float3 c = sic < .62f ? float3(1.f, .62f, .28f) : sic < .88f ? float3(1.f, .84f, .62f) : sic < .95f ? float3(.72f, .86f, 1.f) : float3(1.f, .26f, .16f);
    s += c * disk * (.35f + 1.3f * h.y * h.y);
  }
  return s;
}
static float3 ufukSu(float u) { return mix(float3(.34f, .21f, .17f), float3(.018f, .026f, .050f), smoothstep(0.f, .20f, u)); }
static float3 gok(float3 d, constant Ayar &A) {
  float3 c = gokYumusak(d, A); float az = atan2(d.x, -d.z), el = d.y;
  float bul = fbm(float3(az * 3.f, el * 16.f, 2.f), 4); c *= 1.f + bul * .35f * smoothstep(.0f, .12f, el) * smoothstep(.6f, .15f, el);
  float tepe1 = .034f + fbm(float3(az * 2.1f, 1.f, 0.f), 4) * .040f, tepe2 = .010f + fbm(float3(az * 3.7f, 6.f, 0.f), 4) * .022f;
  float3 L = 0.f; float s1 = smoothstep(.006f, -.006f, el - tepe1), s2 = smoothstep(.005f, -.005f, el - tepe2);
  c = mix(c, float3(.030f, .040f, .070f) * A.odak.z * 1.9f, s1 * .86f); c = mix(c, float3(.012f, .016f, .030f) * A.odak.z * 2.f, s2);
  if (el > -.004f) { L += bokeh(float2(az, el), 78.f, .62f, 3.f, .30f) * s1 * .8f; L += bokeh(float2(az + .3f, el), 46.f, .55f, 9.f, .34f) * s2 * 1.5f; }
  else { // su: ışıkların dikey uzayan yansıması
    float d2 = -el; float dal = fbm(float3(az * 24.f, d2 * 210.f, 1.f), 3) * .012f;
    float3 y = 0.f; for (int k = 0; k < 7; k++) y += bokeh(float2(az + .3f + dal * .6f, .002f + float(k) * .0145f), 46.f, .55f, 9.f, .36f) * .30f; y *= .62f + .62f * fbm(float3(az * 46.f, d2 * 150.f, 4.f), 3);
    c = mix(ufukSu(d2) * A.odak.z, c * .8f, .5f); L += y * smoothstep(.16f, .0f, d2) * .55f; }
  return c + L * A.odak.w;
}

// ---------- yüzey ----------
struct Yuzey { float3 N, Ng, V, alb, F0; float a, metal, gec, kad, ps; };
static float bes(float x) { float y = saturate(1.f - x); float q = y * y; return q * q * y; }
static float isikCarpan(float x) { x = saturate(x); return .12f + .88f * (1.f - pow(1.f - x, 1.6f)); }  // logonun kıvrım gölgesi
static void olasilik(thread Yuzey &y) {
  float nv = max(1e-3f, dot(y.N, y.V)); float3 F = y.F0 + (1.f - y.F0) * bes(nv); float s = lum(F), d = lum(y.alb) * (1.f - y.metal) * (1.f - s);
  y.ps = y.metal > .99f ? 1.f : clamp(s / max(1e-4f, s + d), .08f, .92f);
}
static float3 degerle(thread const Yuzey &y, float3 L, thread float &pdf) {
  float nl = dot(y.N, L), nv = max(1e-3f, dot(y.N, y.V)); float ngl = dot(y.Ng, L); pdf = 0.f;
  float3 Fv = y.F0 + (1.f - y.F0) * bes(nv);
  if (nl > 0.f && ngl > 0.f) {
    float3 H = normalize(L + y.V); float nh = saturate(dot(y.N, H)), vh = saturate(dot(y.V, H)); float a2 = y.a * y.a;
    float q = nh * nh * (a2 - 1.f) + 1.f; float D = a2 / (PI * q * q);
    float gv = 2.f * nv / (nv + sqrt(a2 + (1.f - a2) * nv * nv)), gl = 2.f * nl / (nl + sqrt(a2 + (1.f - a2) * nl * nl));
    float3 F = y.F0 + (1.f - y.F0) * bes(vh); float3 s = F * (D * gv * gl / (4.f * nv));
    float3 dg = y.alb * (1.f - y.metal) * (1.f - y.gec) * (1.f - F) * (nl / PI);
    if (y.kad > 0.f) dg += mix(float3(1.f), y.alb, .55f) * (y.kad * pow(1.f - saturate(vh), 4.f) * nl * .5f);
    pdf = y.ps * D * gv / (4.f * nv) + (1.f - y.ps) * (1.f - y.gec) * nl / PI;
    return s + dg;
  }
  if (nl < 0.f && ngl < 0.f && y.gec > 0.f) { pdf = (1.f - y.ps) * y.gec * -nl / PI; return y.alb * (1.f - y.metal) * y.gec * (1.f - Fv) * (-nl / PI); }
  return 0.f;
}
static void cat(float3 n, thread float3 &u, thread float3 &v) { float s = n.z >= 0.f ? 1.f : -1.f; float a = -1.f / (s + n.z), b = n.x * n.y * a; u = float3(1.f + s * n.x * n.x * a, s * b, -s * n.x); v = float3(b, s + n.y * n.y * a, -n.y); }
static bool ornekle(thread const Yuzey &y, float4 r, thread float3 &L) {
  float3 u, v; cat(y.N, u, v);
  if (r.x < y.ps) { // görünen normallerden GGX
    float3 w = normalize(float3(dot(y.V, u) * y.a, dot(y.V, v) * y.a, max(1e-3f, dot(y.V, y.N)))); float ph = 2.f * PI * r.y;
    float z = (1.f - r.z) * (1.f + w.z) - w.z; float st = sqrt(saturate(1.f - z * z)); float3 h = float3(st * cos(ph), st * sin(ph), z) + w;
    h = normalize(float3(h.x * y.a, h.y * y.a, max(0.f, h.z))); float3 H = u * h.x + v * h.y + y.N * h.z; L = reflect(-y.V, H); return dot(L, y.N) > 0.f && dot(L, y.Ng) > 0.f;
  }
  float q = (r.x - y.ps) / (1.f - y.ps); float rr = sqrt(r.y), ph = 2.f * PI * r.z; float3 l = float3(rr * cos(ph), rr * sin(ph), sqrt(1.f - r.y)); float s = q < y.gec ? -1.f : 1.f;
  L = normalize(u * l.x + v * l.y + y.N * (l.z * s)); return dot(L, y.Ng) * s > 0.f;
}
static float3 alev(float2 t, thread float &ort) {  // t: x metre, y 0..1 yükseklik
  float x = t.x * 26.f; float s = gur(float3(x * .55f, t.y * 1.7f, 3.f)) * .55f + gur(float3(x * 1.3f, t.y * 3.4f, 8.f)) * .30f; float boy = .52f + .40f * gur(float3(x * .42f, 1.f, 5.f)) + .16f * gur(float3(x * 1.7f, 2.f, 5.f));
  float g = boy - t.y + s * (.25f + t.y * .75f); ort = smoothstep(.0f, .30f, g) * smoothstep(0.f, .05f, t.y); float ic = smoothstep(.10f, .85f, g); return mix(float3(1.f, .20f, .030f), float3(1.f, .56f, .17f), ic) * (.55f + 1.5f * ic);
}
static float3 kaydir(float3 p, float3 n, float3 d) { return p + n * (dot(n, d) >= 0.f ? 1.f : -1.f) * 2.5e-4f; }

struct Ucgen { float3 p, Ng, Ns, t, t1, t2, e1, e2; };
static Ucgen oku(uint pr, float2 b, device const Kose *K, device const packed_uint3 *D) {
  uint3 i = D[pr]; Kose A = K[i.x], B = K[i.y], C = K[i.z]; float w = 1.f - b.x - b.y; Ucgen u;
  float3 a = A.p, bb = B.p, c = C.p; u.e1 = bb - a; u.e2 = c - a; u.Ng = normalize(cross(u.e1, u.e2)); u.p = a * w + bb * b.x + c * b.y;
  u.Ns = normalize(float3(A.n) * w + float3(B.n) * b.x + float3(C.n) * b.y); u.t = float3(A.t) * w + float3(B.t) * b.x + float3(C.t) * b.y; u.t1 = float3(B.t) - float3(A.t); u.t2 = float3(C.t) - float3(A.t); return u;
}
static float3 kabart(thread const Ucgen &u, float3 N, uint tur, float o, float guc, float uz) {
  float e = max(.00012f, uz * .00022f); float h0 = yukseklik(tur, u.t, o);
  float3 g = float3(yukseklik(tur, u.t + float3(e, 0, 0), o) - h0, yukseklik(tur, u.t + float3(0, e, 0), o) - h0, yukseklik(tur, u.t + float3(0, 0, e), o) - h0) / e;
  float d1 = dot(g, u.t1), d2 = dot(g, u.t2); float a = dot(u.e1, u.e1), b = dot(u.e1, u.e2), c = dot(u.e2, u.e2); float q = a * c - b * b; if (q < 1e-20f) return N;
  float3 G = u.e1 * ((c * d1 - b * d2) / q) + u.e2 * ((a * d2 - b * d1) / q); float l = length(G); if (l > 1.6f) G *= 1.6f / l; return normalize(N - G * guc);
}

kernel void izle(uint2 px [[thread_position_in_grid]], constant Ayar &A [[buffer(0)]], device const Kose *K [[buffer(1)]], device const packed_uint3 *D [[buffer(2)]],
                 device const ushort *MD [[buffer(3)]], constant Malz *M [[buffer(4)]], device const IsikU *I [[buffer(5)]], device const int *ID [[buffer(6)]], constant Kapi *P [[buffer(7)]],
                 device float4 *B [[buffer(8)]], device float4 *V [[buffer(9)]], instance_acceleration_structure Y [[buffer(10)]]) {
  if (px.x >= A.boyut.x || px.y >= A.boyut.y) return;
  uint n = px.y * A.boyut.x + px.x, NP = A.boyut.x * A.boyut.y;
  intersector<triangle_data, instancing> K1; K1.assume_geometry_type(geometry_type::triangle); K1.force_opacity(forced_opacity::opaque);
  intersector<triangle_data, instancing> K2 = K1; K2.accept_any_intersection(true);
  float3 top[GRUP]; for (uint g = 0; g < GRUP; g++) top[g] = 0.f; float3 vAlb = 0.f, vNor = 0.f; float vDer = 0.f, vMal = 0.f; float lam = 0.f, lak = 0.f, onde = 0.f, lkap = 0.f; float4 disari = 0.f;
  for (uint s = 0; s < A.boyut.w; s++) {
    Zar z; z.s = uint4(px.x, px.y, A.boyut.z + s, 0u); float4 r = at(z), r2 = at(z);
    // süzgeç: çadır
    float2 j = float2(r.x < .5f ? sqrt(2.f * r.x) - 1.f : 1.f - sqrt(2.f - 2.f * r.x), r.y < .5f ? sqrt(2.f * r.y) - 1.f : 1.f - sqrt(2.f - 2.f * r.y)) * .82f;
    float2 q = ((float2(px) + .5f + j) / float2(A.boyut.xy) * 2.f - 1.f) * float2(1.f, -1.f) + A.mercek.zw;
    float3 yon = A.ileri.xyz + A.sag.xyz * (q.x * A.mercek.x) + A.yukari.xyz * (q.y * A.mercek.y); float3 o = A.konum.xyz; float3 od = o + yon * A.odak.x;
    float la = 2.f * PI * r2.x, lr = A.odak.y * sqrt(r2.y); o += A.sag.xyz * (cos(la) * lr) + A.yukari.xyz * (sin(la) * lr); float3 d = normalize(od - o);
    float3 T = 1.f; bool ozgul = true, ilk = true, dogru = true; float sonPdf = 0.f; float uz = 0.f; uint daginik = 0; uint gorur = A.kat.z == 0u ? 7u : A.kat.z == 2u ? 0u : 3u;
    for (uint b = 0; b < A.sayilar.w + 6u; b++) {
      ray R; R.origin = o; R.direction = d; R.min_distance = 0.f; R.max_distance = 1000.f;
      auto h = K1.intersect(R, Y, gorur);
      if (h.type == intersection_type::none) {
        float3 L = ozgul || daginik == 0u ? gok(d, A) : gokYumusak(d, A);
        if (!ozgul && A.sayilar.y > 0u) { float pk = 0.f; for (uint k = 0; k < A.sayilar.y; k++) { float c = dot(P[k].n.xyz, d); if (c >= -1e-4f) continue; float t = dot(P[k].p.xyz - o, P[k].n.xyz) / c; if (t <= 0.f) continue; float3 w = o + d * t - P[k].p.xyz; float lu = dot(P[k].u.xyz, P[k].u.xyz), lv = dot(P[k].v.xyz, P[k].v.xyz); float uu = dot(w, P[k].u.xyz) / lu, vv = dot(w, P[k].v.xyz) / lv; if (uu < 0.f || uu > 1.f || vv < 0.f || vv > 1.f) continue; pk += t * t / (-c * sqrt(lu * lv)) / float(A.sayilar.y); }
          pk *= A.sayilar.x > 0u ? .35f : 1.f; L *= sonPdf * sonPdf / (sonPdf * sonPdf + pk * pk); }
        float3 k = T * L; if (daginik > 0u) k = kis(k, A.gok.w); if (ilk && dogru) disari += float4(k, lum(T)); if (!(ilk && dogru && A.kat.w > 0u)) top[0] += k; if (ilk) { vNor += -d; vAlb += 1.f; vDer += 60.f; } break;
      }
      uint pr = h.primitive_id + A.taban[h.instance_id]; if (ilk && dogru && pr >= A.kat.x && pr < A.kat.y) { if (pr < A.taban.w) onde += 1.f; else lkap += 1.f; } Ucgen u = oku(pr, h.triangle_barycentric_coord, K, D); constant Malz &m = M[MD[pr]]; uz += h.distance;
      float3 dv = -d; bool on = dot(u.Ng, dv) > 0.f; int isik = ID[pr];
      if (isik >= 0) {
        if (M[MD[pr]].yuzey.w > 8.f && dogru && daginik == 0u) { o = kaydir(u.p, u.Ng, d); continue; }
        if (M[MD[pr]].yuzey.w > 8.f && ozgul) { float or0; float3 ka = alev(u.t.xy, or0); float4 qe = at(z); if (qe.x < or0) { top[3] += T * ka * .85f; if (ilk) { vNor += u.Ng; vAlb += 1.f; vDer += uz; } break; } o = kaydir(u.p, u.Ng, d); continue; }
        device const IsikU &l = I[isik]; if (on || l.ikiYuz > .5f) { float2 bc = h.triangle_barycentric_coord; float w0 = isikCarpan(dot(float3(l.carpan), float3(1.f - bc.x - bc.y, bc.x, bc.y))); float3 L = float3(l.L) * w0; float w = 1.f; if (dogru && daginik == 0u && l.L[0] > 150.f) L *= .0045f;
          if (!ozgul) { float c = abs(dot(u.Ng, d)); float pl = l.olasilik / l.alan * h.distance * h.distance / max(1e-5f, c) * (A.sayilar.y > 0u ? .65f : 1.f) * 4.f; w = sonPdf * sonPdf / (sonPdf * sonPdf + pl * pl); }
          float3 k = T * L * w; if (daginik > 0u) k = kis(k, l.grup > 1u ? A.gok.w * .22f : A.gok.w); if (ilk && b == 0u && l.grup == 1u) { lam += w0; lak += 1.f; } else top[min(l.grup, GRUP - 1u)] += k; }
        if (ilk) { vNor += u.Ng; vAlb += 1.f; vDer += uz; vMal += 200.f; } break;
      }
      uint tur = uint(m.gecis.z);
      if (tur == 1u) { // ince cam: yansır ya da düz geçer
        float c = abs(dot(u.Ng, d)); float F = .04f + .96f * bes(c); F = 2.f * F / (1.f + F) * m.yuzey.z; float4 q4 = at(z); float Pr = b < 2u ? max(F, .18f) : F;
        if (q4.x < Pr) { T *= F / Pr; d = reflect(d, on ? u.Ng : -u.Ng); o = kaydir(u.p, u.Ng, d); gorur = 7u; dogru = false; } else { T *= m.renk.rgb * ((1.f - F) / (1.f - Pr)); o = kaydir(u.p, u.Ng, d); }
        continue;
      }
      if (tur == 2u) { // dolu cam
        float3 N = normalize(on ? u.Ns : -u.Ns); if (dot(N, dv) <= 0.f) N = on ? u.Ng : -u.Ng; float eta = on ? 1.f / 1.5f : 1.5f; float c = dot(N, dv); float s2 = eta * eta * (1.f - c * c); float F = 1.f; float ct = 0.f; if (s2 < 1.f) { ct = sqrt(1.f - s2); float r0 = .04f; F = r0 + (1.f - r0) * bes(on ? c : ct); }
        float4 q4 = at(z); if (!on) T *= exp(-(1.f - m.renk.rgb) * h.distance * m.renk2.a); if (q4.x < F) { d = reflect(d, N); gorur = 7u; dogru = false; } else d = normalize(d * eta + N * (eta * c - ct)); o = kaydir(u.p, u.Ng, d); continue;
      }
      if (m.gecis.y > 0.f) { float4 q4 = at(z); if (q4.x < m.gecis.y) { o = kaydir(u.p, u.Ng, d); continue; } }
      if (A.kat.z == 3u) break;
      Doku dk = doku(uint(m.renk.a), u.t, m); Yuzey y; y.V = dv; y.Ng = on ? u.Ng : -u.Ng; float3 N = dot(u.Ns, y.Ng) < 0.f ? -u.Ns : u.Ns;
      if (m.yuzey.w > 0.f && daginik < 2u) { float3 Nk = kabart(u, on ? N : -N, uint(m.renk.a), m.renk2.a, m.yuzey.w, uz); N = on ? Nk : -Nk; }
      if (dot(N, dv) < .02f) N = normalize(N + y.Ng * (.04f - min(0.f, dot(N, dv)) * 1.02f)); if (dot(N, dv) <= 0.f) N = y.Ng;
      y.N = N; y.alb = dk.renk; y.metal = dk.metal; y.a = max(.0016f, dk.puruz * dk.puruz); if (daginik > 0u) y.a = max(y.a, .02f); y.F0 = mix(float3(.04f * m.yuzey.z), dk.renk, dk.metal); y.gec = m.gecis.x; y.kad = m.gecis.w; olasilik(y);
      if (ilk) { vAlb += mix(y.alb, float3(.5f), y.metal * .5f); vNor += y.N; vDer += uz; vMal += float(MD[pr]); ilk = false; }
      // doğrudan ışık
      { float4 q1 = at(z); bool kapi = A.sayilar.y > 0u && (A.sayilar.x == 0u || q1.x < .35f); float3 L = 0.f; float uzak = 0.f; float pl = 0.f; float3 Le = 0.f; uint grp = 0u; bool ris = false; float agir = 0.f;
        if (kapi) { uint k = min(uint(q1.w * float(A.sayilar.y)), A.sayilar.y - 1u); float3 p = P[k].p.xyz + P[k].u.xyz * q1.y + P[k].v.xyz * q1.z; L = p - u.p; float d2 = dot(L, L); uzak = sqrt(d2); L /= uzak; float c = -dot(P[k].n.xyz, L); if (c > 1e-4f) { float al = length(P[k].u.xyz) * length(P[k].v.xyz); pl = d2 / (c * al) / float(A.sayilar.y) * (A.sayilar.x > 0u ? .35f : 1.f); Le = gokYumusak(L, A); } }
        else if (A.sayilar.x > 0u) { ris = true; float wt = 0.f, sec = 0.f; for (uint ad = 0; ad < ADAY; ad++) { float4 qa = at(z), qb = at(z); float kes = qa.x; uint a = 0u, c = A.sayilar.x - 1u; while (a < c) { uint o2 = (a + c) >> 1; if (I[o2].cdf < kes) a = o2 + 1u; else c = o2; } device const IsikU &l = I[a]; float sq = sqrt(qa.y); float2 bc = float2(sq * (1.f - qa.z), sq * qa.z); float w0 = 1.f - bc.x - bc.y; float3 p = float3(l.a) * w0 + float3(l.b) * bc.x + float3(l.c) * bc.y; float3 nn = normalize(cross(float3(l.b) - float3(l.a), float3(l.c) - float3(l.a))); float3 La = p - u.p; float d2 = dot(La, La); float ua = sqrt(d2); La /= ua; float c2 = -dot(nn, La); if (l.ikiYuz > .5f) c2 = abs(c2); if (c2 < 1e-4f) continue;
            float pa = l.olasilik / l.alan * d2 / c2 * (A.sayilar.y > 0u ? .65f : 1.f); float3 Lea = float3(l.L) * isikCarpan(dot(float3(l.carpan), float3(w0, bc.x, bc.y))); float pq; float he = lum(degerle(y, La, pq) * Lea); if (!(he > 0.f)) continue; float wa = he / pa; wt += wa; if (qb.x * wt < wa) { L = La; uzak = ua; pl = pa; Le = Lea; grp = l.grup; sec = he; } }
          if (sec > 0.f) agir = wt / (float(ADAY) * sec); }
        if (pl > 0.f) { float pb; float3 f = degerle(y, L, pb); if (any(f > 0.f)) { ray S; S.origin = kaydir(u.p, y.Ng, L); S.direction = L; S.min_distance = 0.f; S.max_distance = uzak - 8e-4f;
            if (K2.intersect(S, Y, 5u).type == intersection_type::none) { float3 G = 1.f; if (A.sayilar.z != 0xffffffffu) { for (int k = 0; k < 6; k++) { auto g = K1.intersect(S, Y, 2u); if (g.type == intersection_type::none) break; constant Malz &gm = M[MD[g.primitive_id + A.sayilar.z]]; uint gt = uint(gm.gecis.z); if (gt == 0u) G *= gm.gecis.y; else G *= gm.renk.rgb * (gt == 2u ? .94f : .92f); float ile = g.distance + 3e-4f; S.origin += L * ile; S.max_distance -= ile; if (S.max_distance <= 0.f || all(G < 1e-3f)) break; } }
              float pm = ris ? pl * 4.f : pl; float w = pm * pm / (pm * pm + pb * pb); float3 k = T * f * Le * G * (w * (ris ? agir : 1.f / pl)); if (daginik > 0u) k = kis(k, grp > 1u ? A.gok.w * .22f : A.gok.w); top[min(grp, GRUP - 1u)] += k; } } } }
      if (daginik + 1u >= A.sayilar.w) break;
      float3 L; if (!ornekle(y, at(z), L)) break; float pb; float3 f = degerle(y, L, pb); if (pb <= 1e-7f) break; T *= f / pb; sonPdf = pb; ozgul = false; daginik++; gorur = 7u; o = kaydir(u.p, y.Ng, L); d = L;
      float em = max(T.x, max(T.y, T.z)); if (daginik > 2u) { float4 q4 = at(z); float pr2 = min(.95f, em); if (q4.x > pr2) break; T /= pr2; }
    }
  }
  for (uint g = 0; g < GRUP; g++) { float3 t = top[g]; if (any(isnan(t)) || any(isinf(t))) t = 0.f; B[n + g * NP] += float4(t, float(A.boyut.w)); }
  V[n] += float4(vAlb, vDer); V[n + NP] += float4(vNor, vMal); V[n + 2u * NP] += float4(onde, lak, lam, lkap); V[n + 3u * NP] += disari;
}

// ---------- kumlanma temizliği: yüzeye saygılı, delikli bulanıklık ----------
struct Temiz { uint4 boyut; float4 guc; };  // en, boy, adım, grup sayısı ; renk, normal, derinlik, -
kernel void temizle(uint2 px [[thread_position_in_grid]], constant Temiz &A [[buffer(0)]], device const float4 *G [[buffer(1)]], device float4 *C [[buffer(2)]], device const float4 *V [[buffer(3)]]) {
  if (px.x >= A.boyut.x || px.y >= A.boyut.y) return; uint W = A.boyut.x, H = A.boyut.y, NP = W * H; uint n = px.y * W + px.x; float4 v0 = V[n], v1 = V[n + NP]; int ad = int(A.boyut.z);
  constexpr float ker[3] = { .375f, .25f, .0625f };
  for (uint g = 0; g < A.boyut.w; g++) { float4 c0 = G[n + g * NP]; float l0 = lum(c0.rgb); float sg = sqrt(max(1e-10f, c0.a)); float3 s = 0.f; float w = 0.f, va = 0.f;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { int2 q = int2(px) + int2(x, y) * ad; if (q.x < 0 || q.y < 0 || q.x >= int(W) || q.y >= int(H)) continue; uint k = uint(q.y) * W + uint(q.x); float4 u0 = V[k], u1 = V[k + NP], c = G[k + g * NP];
      float wn = pow(saturate(dot(v1.xyz, u1.xyz)), A.guc.y), wd = exp(-abs(v0.w - u0.w) / (A.guc.z * v0.w * float(ad) + 1e-4f)), wm = abs(v1.w - u1.w) < .5f ? 1.f : 0.f, wa = exp(-length(v0.rgb - u0.rgb) * 14.f);
      float wl = exp(-abs(l0 - lum(c.rgb)) / (A.guc.x * sg + 1e-5f)); float kk = ker[abs(x)] * ker[abs(y)] * wn * wd * wm * wa * wl; s += c.rgb * kk; va += c.a * kk * kk; w += kk; }
    C[n + g * NP] = w > 1e-6f ? float4(s / w, va / (w * w)) : c0; }
}

// ---------- piksel başına konum: sitedeki derinlik ve ışık yürüyüşü için ----------
kernel void haritala(uint2 px [[thread_position_in_grid]], constant Ayar &A [[buffer(0)]], device const ushort *MD [[buffer(3)]], constant Malz *M [[buffer(4)]], device float4 *B [[buffer(8)]], instance_acceleration_structure Y [[buffer(10)]]) {
  if (px.x >= A.boyut.x || px.y >= A.boyut.y) return;
  intersector<triangle_data, instancing> K1; K1.assume_geometry_type(geometry_type::triangle); K1.force_opacity(forced_opacity::opaque);
  float2 q = ((float2(px) + .5f) / float2(A.boyut.xy) * 2.f - 1.f) * float2(1.f, -1.f) + A.mercek.zw; float3 yon = A.ileri.xyz + A.sag.xyz * (q.x * A.mercek.x) + A.yukari.xyz * (q.y * A.mercek.y);
  ray R; R.origin = A.konum.xyz; R.direction = normalize(yon); R.min_distance = 0.f; R.max_distance = 1000.f; float iz = dot(R.direction, A.ileri.xyz);
  // arka plan: ilk dolu yüzey; orada dışarısı görünüyorsa önündeki cam ya da tül. Öndeki eşya ayrı.
  auto h = K1.intersect(R, Y, 1u); if (h.type == intersection_type::none) h = K1.intersect(R, Y, 3u); auto e = K1.intersect(R, Y, 4u);
  B[px.y * A.boyut.x + px.x] = float4(h.type == intersection_type::none ? 60.f : h.distance * iz, e.type == intersection_type::none ? -1.f : e.distance * iz, 0.f, 0.f);
}
