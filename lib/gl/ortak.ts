/** Gölgelendiricilerin ortak parçası: odanın kamerası, iki kat derinlik, gürültü ve film tonu. */
export const ORTAK = `
in vec2 v;out vec4 cikti;
uniform vec4 uKadraj,uMercek;uniform vec3 uGoz,uKay;uniform vec2 uUzak;uniform float uZaman,uDayanak;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hs3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float gr(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
  return mix(mix(mix(hs3(i),hs3(i+vec3(1,0,0)),f.x),mix(hs3(i+vec3(0,1,0)),hs3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs3(i+vec3(0,0,1)),hs3(i+vec3(1,0,1)),f.x),mix(hs3(i+vec3(0,1,1)),hs3(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
// Ekran noktasının odaya giden ışını (x sağ, y yukarı, z ileri; ileri bileşen 1).
// Göz yana kayınca 1/uDayanak uzaklığındaki yer ekranda sabit kalır: oda o noktanın çevresinde döner gibi görünür.
vec3 isin(vec2 u){return vec3((vec2(u.x*2.-1.,1.-u.y*2.)+uMercek.zw)*uMercek.xy-uKay.xy*uDayanak,1.);}
// Göz uKay kadar kayınca ekran noktasının hazır resimdeki karşılığı xy+zw/uzaklık çizgisindedir.
vec4 cizgi(vec3 i){vec2 a=i.xy/uMercek.xy-uMercek.zw,b=(uKay.xy-i.xy*uKay.z)/uMercek.xy;return vec4(a.x*.5+.5,.5-a.y*.5,b*vec2(.5,-.5));}
// Derinlik haritası iki kattır (R: arka plan, G: öndeki eşya) ve ikisi de yumuşaktır; üç adımda yerine oturur.
// uz: haritanın en uzak ve en yakın yeri (1/m). xy: resimdeki yer, z: uzaklık (m)
vec3 yer(sampler2D d,vec2 uz,vec4 c,vec2 kat){float s=mix(uz.x,uz.y,.35);
  for(int k=0;k<3;k++)s=mix(uz.x,uz.y,dot(textureLod(d,c.xy+c.zw*s,0.).rg,kat));
  return vec3(c.xy+c.zw*s,1./s);}
// Örtme payı: sıkıştırmanın bıraktığı küçük pürüzler sıfıra ve bire yaslanır
float pay(float a){return clamp(a*1.10-.05,0.,1.);}
// Örtme payı eşyanın kendi yerinde (x); arka planın yerinde bir eşya ya da birkaç piksel ötesinde kenarı var mı (y > 0). Dokunun küçültülmüş kopyası gerekir.
vec2 ortu(sampler2D kat,vec2 ua,vec2 uo){return vec2(pay(textureLod(kat,uo,0.).r),textureLod(kat,ua,2.).r-.01);}
vec3 yuzey(vec3 i,float z){return vec3(uKay.xy+i.xy*(z-uKay.z),z);}
vec3 dunya(vec3 r){return uGoz+vec3(r.xy,-r.z);}
// COZ: rengi özel saklanan resimler için (giris.ts)
#ifndef COZ
#define COZ(c) c
#endif
vec3 oku(sampler2D t,vec2 u,float g){return pow(COZ(textureLod(t,u,0.).rgb),vec3(g));}
// Eşyanın arkasında ne var: birkaç resim tek dosyada yan yana durur, p bu resmin dosyadaki yeridir (ölçek, kayma).
vec3 arkaOku(sampler2D t,vec4 p,vec2 u,float g){return oku(t,clamp(u,.004,.996)*p.xy+p.zw,g);}
// Arka plan ve öndeki eşya kendi yerlerinden okunup üst üste konur; kenarda hiçbir şey yırtılmaz.
// o.x: eşyanın kendi yerinde örttüğü pay, o.y: arka planın yerinde bir eşya var mı
// p: eşyanın arkası, q: öndeki lambanın çevresine düşen ışık (q.x sıfırsa yok). Ayrı saklanır: göz kayınca duvarda kalmaz, lambayla gider.
// Işık yüzeyin beyaza kalan yolundan pay alır (h: eklenecek yerde kalan yol, k: kendi yerindeki ışık çıkınca).
// İki resim yalnız eşyanın ince kenarında birbirinden çıkarılır: sıkıştırmanın pürüzü başka yere taşınmaz.
vec3 katla(sampler2D tam,sampler2D arka,vec4 p,vec4 q,vec2 ua,vec2 uo,vec2 o,float g){
  if(o.x>.996)return oku(tam,uo,g);
  bool isikli=q.x>0.;vec3 h=vec3(1.),k=h;
  if(isikli){h=k=1.-arkaOku(arka,q,uo,g);if(o.y<=0.)k/=1.-arkaOku(arka,q,ua,g);}
  vec3 c=max(vec3(0.),1.-(1.-(o.y>0.?arkaOku(arka,p,ua,g):oku(tam,ua,g)))*k);
  return o.x<.004?c:max(vec3(0.),oku(tam,uo,g)+(1.-o.x)*(c-1.+(1.-arkaOku(arka,p,uo,g))*h));}
const mat3 AI=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
const mat3 AO=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
// Son baskı: siyahlar derinleşir, lamba beyaza yaklaşır. gorsel-atolyesi/oda/paketle.mjs içindeki baski() ile aynı olmalı.
vec3 baski(vec3 c){vec3 a=.36*pow(c/.36,vec3(1.3)),b=1.-.64*pow((1.-c)/.64,vec3(1.3));c=mix(a,b,step(.36,c));
  float l=dot(c,vec3(.2126,.7152,.0722));return clamp(l+(c-l)*1.06,0.,1.);}
vec3 ton(vec3 c){
  vec3 x=clamp(log2(max(AI*c,1e-10)),-12.47393,4.026069);x=(x+12.47393)/16.5;vec3 a=x*x,b=a*a;
  x=15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;
  x=pow(max(x,0.),vec3(1.24));float l=dot(x,vec3(.2126,.7152,.0722));return baski(clamp(AO*(l+(x-l)*1.16),0.,1.));}
vec3 dogru(vec3 c){return pow(c,vec3(2.2));}
vec3 ekran(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
// Kanallar ayrı ayrı titrer: 8 bitlik ekranda koyu geçişler ne basamak ne renk şeridi gösterir
vec3 tane(){vec2 p=gl_FragCoord.xy+fract(uZaman)*61.;return (vec3(hs(p),hs(p+137.),hs(p+271.))-.5)/160.;}
`;
