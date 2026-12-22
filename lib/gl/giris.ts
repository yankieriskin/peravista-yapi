import olculer from "@/icerik/olculer.json";
import { sikistir } from "@/lib/egri";
import { ORTA } from "@/lib/logo";
import { dosya } from "@/lib/yol";
import { baglam, boyutla, dokuBagla, dokuGetir, Hiz, kadraj, programKur, type Alet } from "./arac";
import { ORTAK } from "./ortak";
import { seritKur, YARI } from "./serit";

/**
 * Açılış odası. Akşam ışığı, tavandaki logo lamba, öteki lambalar ve pencerenin ardındaki şehir ayrı katmanlardır; burada toplanıp film tonundan geçer.
 * Öndeki koltuk ve sehpalar, pencere ve şehir kendi uzaklığında kayar.
 * Logo her karede odanın gerçek kamerasıyla çizilir: ekranda düz duran işaret aynı şeritle tavana çıkar.
 */
const PARCA = `vec2 renk;
// Yeşil ve mavi, kırmızıya oranının karesiyle saklıdır (gorsel-atolyesi/oda/paketle.mjs, renkSakla)
vec3 coz(vec3 c){return vec3(c.r,renk*sqrt(c.r*c.gb));}
#define COZ(c) coz(c)
${ORTAK}
uniform vec2 uRenk[3]; // katman başına yeşilin ve mavinin payı
uniform sampler2D uAlaca,uLamba,uDiger,uArka,uKat,uDerin,uSehir,uSekil,uYol;
uniform vec4 uTavan;uniform vec3 uSO,uSW,uSN;uniform float uSS,uPoz;
uniform vec2 uCizim;   // P ve V'nin ne kadarı çizildi
uniform float uDuz;    // 1: ekranda düz beyaz işaret, 0: tavandaki lamba
uniform float uYan;    // şeridin parlaklığı
uniform float uVaris;  // lamba tavana vardı mı: kenarı ve askıları o zaman görünür
uniform vec4 uIsik;    // alaca, lambanın dalga süresi, lambanın gücü, öteki lambalar
const float G=2.6,U3=1./3.;
vec2 serit(vec3 g,vec3 d,float kat){vec3 o=uSO+uSN*kat,U=vec3(1,0,0);float t=dot(o-g,uSN)/dot(d,uSN);vec3 h=g+d*t-o;return .5+vec2(dot(h,U),dot(h,uSW))/uSS/${(2 * YARI).toFixed(1)};}
void main(){
  vec2 u0=uKadraj.xy+v*uKadraj.zw;vec3 i=isin(u0);vec4 hat=cizgi(i);
  vec3 ra=yer(uDerin,uUzak,hat,vec2(1.,0.)),ro=yer(uDerin,uUzak,hat,vec2(0.,1.));
  vec3 ka=textureLod(uKat,ra.xy,0.).rgb,ko=textureLod(uKat,ro.xy,0.).rgb;
  vec2 o=vec2(max(pay(ko.r),pay(ko.b)*uVaris),max(pay(ka.r),pay(ka.b)));
  vec3 P=dunya(yuzey(i,o.x>.5?ro.z:ra.z));
  // lamba yanınca ışık odaya oradan yayılır
  float m=length(P-uSO),k=smoothstep(m*.095,m*.095+.32,uIsik.y)*uIsik.z,k2=smoothstep(m*.095+.22,m*.095+.75,uIsik.y)*uIsik.w;
  vec3 c=vec3(0.);
  if(uIsik.x>0.){renk=uRenk[0];c=katla(uAlaca,uArka,vec4(U3,1.,0.,0.),vec4(0.),ra.xy,ro.xy,o,G)*uTavan.x*uIsik.x;}
  if(k>0.){renk=uRenk[1];c+=katla(uLamba,uArka,vec4(U3,1.,U3,0.),vec4(0.),ra.xy,ro.xy,o,G)*uTavan.y*k;}
  if(k2>0.){renk=uRenk[2];c+=katla(uDiger,uArka,vec4(U3,1.,2.*U3,0.),vec4(0.),ra.xy,ro.xy,o,G)*uTavan.z*k2;}
  // dışarısı: pencereden ve tülden geçen pay kadar şehir. Su kıpırdar, ışıklar kırpışır.
  float cam=ka.g*(1.-o.x)*uIsik.x;
  if(cam>.004){
    vec2 s=hat.xy+hat.zw*.016;float y=s.y-.5-.5*uMercek.w,su=smoothstep(.004,.03,y);
    s.x+=su*(sin(y*620.+uZaman*1.5)+.7*sin(y*270.-uZaman*.9+s.x*9.))*(.00018+y*.004);
    vec3 e=pow(textureLod(uSehir,s,0.).rgb,vec3(G))*uTavan.w;
    // yalnız ışıklar kırpışır: tepelerin üstünde gökyüzü de parlaktır, orada eşik yükselir
    float pr=dot(e,vec3(.4,.4,.2)),esik=mix(.29,.06,smoothstep(-.017,-.009,y)),isilti=smoothstep(esik,esik+.09,pr)*smoothstep(.032,.014,abs(y));
    e*=1.+isilti*.5*gr(vec3(s*vec2(150.,170.),uZaman*.8))+su*.10*gr(vec3(s.x*30.,y*260.,uZaman*.7));
    c+=e*cam;}
  // şerit
  vec3 g=uGoz+vec3(uKay.xy,-uKay.z),d=vec3(i.xy,-1.);
  vec2 sp=serit(g,d,0.),sv=serit(g,d,.022);
  vec4 q=texture(uSekil,sp),w=texture(uSekil,sv);vec4 yp=texture(uYol,sp),yv=texture(uYol,sv);
  vec2 ic=step(abs(sp-.5),vec2(.5));float var=ic.x*ic.y;
  float kp=q.r*smoothstep(yp.r-.012,yp.r+.012,uCizim.x*1.05-.02)*var,kv=w.g*smoothstep(yv.g-.012,yv.g+.012,uCizim.y*1.05-.02)*var;
  float golge=w.b,cz=min(uCizim.x,uCizim.y);
  vec2 kn=abs(sp-.5)*2.;float hl=yp.b*var*smoothstep(1.,.7,max(kn.x,kn.y));
  vec3 isikRengi=vec3(1.,.955,.89);
  c+=isikRengi*hl*uYan*mix(.10,.055,1.-uDuz)*cz;
  vec3 s=ton(c*uPoz);
  vec3 lam=ton(isikRengi*3.4*uYan*uPoz),lamV=ton(isikRengi*3.4*uYan*uPoz*mix(1.,golge*golge,.92));
  vec3 sonuk=ton(vec3(.030,.034,.046)*uIsik.x*uPoz);
  lam=mix(max(lam,sonuk),vec3(1.),uDuz);lamV=mix(max(lamV,sonuk*.8),vec3(golge),uDuz);
  s=mix(s,lamV,kv);s=mix(s,lam,kp);
  cikti=vec4(s+tane(),1.);
}`;

type Olcu = { en: number; boy: number; konum: number[]; tan: number[]; kayma: number[]; yakin: number; uzak: number; poz: number; tavan: number[]; lamba: number[]; renk: number[][] };
const olcu = (ad: "giris-dik" | "giris-yatay") => (olculer as unknown as Record<string, Olcu>)[ad];

export type GirisAni = {
  cizim: [number, number];
  /** 0: işaret ekranın ortasında düz, 1: tavanda */
  ucus: number;
  /** İşaretin ekrandaki yeri ve bir logo biriminin kaç piksel olduğu (uçuş 0 iken) */
  yer: { x: number; y: number; birim: number };
  duz: number;
  yan: number;
  alaca: number;
  dalga: number;
  lamba: number;
  diger: number;
  goz: readonly [number, number, number];
  zaman: number;
};

const TAVAN_ORTA = (l: number[]) => [l[0]! + (ORTA[0] - 633) * l[3]!, l[1]!, l[2]! - (ORTA[1] - 256) * l[3]!] as const;
const kar = (a: number, b: number, k: number) => a + (b - a) * k;

export class GirisTuvali {
  #t: HTMLCanvasElement;
  #a: Alet;
  #o: Olcu;
  hiz = new Hiz();
  readonly dik: boolean;

  private constructor(t: HTMLCanvasElement, a: Alet, o: Olcu, dik: boolean) {
    this.#t = t;
    this.#a = a;
    this.#o = o;
    this.dik = dik;
  }

  static dikMi = (t: HTMLElement) => t.clientWidth <= t.clientHeight;

  /** Tarayıcı ya da ağ izin vermezse null; hazır resim yerinde kalır. */
  static async kur(t: HTMLCanvasElement, bicim: "avif" | "webp"): Promise<GirisTuvali | null> {
    const dik = GirisTuvali.dikMi(t), ad = dik ? "giris-dik" : "giris-yatay", o = olcu(ad), gl = o && baglam(t);
    if (!gl) return null;
    const yol = (k: string, en: number) => dosya(`/pv/${ad}-${k}-${en}.${bicim}`), en = dik ? 1080 : 1680;
    try {
      const [a, ...d] = await Promise.all([
        programKur(gl, PARCA),
        dokuGetir(gl, yol("alaca", en)),
        dokuGetir(gl, yol("lamba", en)),
        dokuGetir(gl, yol("diger", en)),
        dokuGetir(gl, yol("arka", dik ? 1620 : 2160)),
        dokuGetir(gl, yol("kat", dik ? 1080 : 1920)),
        dokuGetir(gl, yol("derinlik", dik ? 360 : 640)),
        dokuGetir(gl, yol("sehir", dik ? 810 : 1200)),
      ]);
      if (!a || gl.isContextLost()) return null;
      gl.useProgram(a.program);
      const s = seritKur(gl);
      ["uAlaca", "uLamba", "uDiger", "uArka", "uKat", "uDerin", "uSehir"].forEach((n, i) => dokuBagla(a, n, d[i]!));
      dokuBagla(a, "uSekil", s.sekil);
      dokuBagla(a, "uYol", s.yol);
      const y = a.yer;
      gl.uniform4f(y.uMercek!, o.tan[0]!, o.tan[1]!, o.kayma[0]!, o.kayma[1]!);
      gl.uniform3fv(y.uGoz!, o.konum);
      gl.uniform2f(y.uUzak!, 1 / o.uzak, 1 / o.yakin);
      gl.uniform4fv(y.uTavan!, o.tavan);
      gl.uniform2fv(y.uRenk!, o.renk.flat());
      gl.uniform1f(y.uSS!, o.lamba[3]!);
      gl.uniform1f(y.uPoz!, o.poz);
      gl.uniform1f(y.uDayanak!, 1 / 4);
      return new GirisTuvali(t, a, o, dik);
    } catch {
      return null;
    }
  }

  #kadraj(yakin: number) {
    const { clientWidth: W, clientHeight: H } = this.#t;
    return kadraj(W, H, this.#o.en, this.#o.boy, this.dik ? 0.36 : 0.5, this.dik ? 0.12 : W >= H * 2 ? 0.14 : 0.3, yakin);
  }

  /** Lambanın ekrandaki kutusu (0 ile 1 arası): dokunma alanı için. */
  lambaKutusu(): { x0: number; y0: number; x1: number; y1: number } {
    const o = this.#o, k = this.#kadraj(1.03), L = o.lamba, xs: number[] = [], ys: number[] = [];
    for (const [lx, ly] of [[399, 256], [868, 256], [399, 745], [868, 745]] as const) {
      const X = L[0]! + (lx - 633) * L[3]! - o.konum[0]!, Y = L[1]! - o.konum[1]!, Z = o.konum[2]! - (L[2]! - (ly - 256) * L[3]!);
      const qx = X / Z / o.tan[0]! - o.kayma[0]!, qy = Y / Z / o.tan[1]! - o.kayma[1]!;
      xs.push((qx * 0.5 + 0.5 - k[0]) / k[2]);
      ys.push((0.5 - qy * 0.5 - k[1]) / k[3]);
    }
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }

  ciz(n: GirisAni) {
    const { gl, yer: y } = this.#a, o = this.#o, t = this.#t;
    if (gl.isContextLost()) return;
    gl.useProgram(this.#a.program);
    boyutla(t, this.hiz.sinir);
    gl.viewport(0, 0, t.width, t.height);
    const k = this.#kadraj(1.03), W = t.clientWidth, H = t.clientHeight;
    gl.uniform4f(y.uKadraj!, ...k);
    gl.uniform3f(y.uKay!, ...n.goz);

    // İşaretin duruşu: ekranın ortasında göze dik, tavanda yere paralel.
    const D = TAVAN_ORTA(o.lamba), s = o.lamba[3]!, u = n.ucus;
    let O: readonly number[] = D, aci = Math.PI / 2;
    if (u !== 1) {
      const uzak = (s * W) / k[2] / (2 * o.tan[0]! * n.yer.birim);
      const ex = k[0] + (n.yer.x / W) * k[2], ey = k[1] + (n.yer.y / H) * k[3];
      const dx = (ex * 2 - 1 + o.kayma[0]!) * o.tan[0]!, dy = (1 - ey * 2 + o.kayma[1]!) * o.tan[1]!;
      const B = [o.konum[0]! + dx * uzak, o.konum[1]! + dy * uzak, o.konum[2]! - uzak];
      O = [0, 1, 2].map((i) => kar(B[i]!, D[i]!, u));
      aci = (Math.PI / 2) * u;
    }
    gl.uniform3f(y.uSO!, O[0]!, O[1]!, O[2]!);
    gl.uniform3f(y.uSW!, 0, -Math.cos(aci), -Math.sin(aci));
    gl.uniform3f(y.uSN!, 0, Math.sin(aci), -Math.cos(aci));
    gl.uniform2f(y.uCizim!, ...n.cizim);
    gl.uniform1f(y.uDuz!, n.duz);
    gl.uniform1f(y.uYan!, n.yan);
    gl.uniform1f(y.uVaris!, sikistir((u - 0.985) / 0.015));
    gl.uniform4f(y.uIsik!, n.alaca, n.dalga, n.lamba, n.diger);
    gl.uniform1f(y.uZaman!, n.zaman);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

}
