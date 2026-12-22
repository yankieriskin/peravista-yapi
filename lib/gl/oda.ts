import { ALEV } from "./alev";
import { baglam, boyutla, cevir, dokuBagla, dokuGetir, dokuKur, Hiz, kadraj, kareBekle, programKur, resimGetir, yama, type Alet } from "./arac";
import { ORTAK } from "./ortak";
import type { Oda, Olcu } from "@/icerik/odalar";

/**
 * Odalar tek tuvalde çizilir. Her oda iki kattır: arka plan ve öndeki eşyalar kendi derinliğinde kayar, oda parmakla dönüyor gibi olur.
 * Işık lambasından yayılır, yeni malzeme zeminden başlayıp odaya yürür.
 */
const PARCA = `${ORTAK}${ALEV}
uniform sampler2D uA,uAk,uB,uBk,uArka,uArkaB,uKat,uDerin;
uniform vec4 uKaynak;   // ışığın başladığı yer, iki yanda aynı lamba varsa w=1
uniform vec2 uIsik;     // dalganın süresi, güç
uniform vec4 uDegis;    // yeni malzemenin başladığı yer, yarıçapı (0: yok)
uniform float uAtes,uOn,uBoy; // uBoy: panelin boyu (CSS piksel)
const vec4 ACIK=vec4(1.,1./3.,0.,0.),KAPALI=vec4(1.,1./3.,0.,1./3.),PARILTI=vec4(1.,1./3.,0.,2./3.);
void main(){
  vec2 u0=uKadraj.xy+v*uKadraj.zw,o=vec2(0.);vec3 i=isin(u0);vec4 hat=cizgi(i);
  vec3 ra=yer(uDerin,uUzak,hat,vec2(1.,0.)),ro=ra;
  if(uOn>.5){ro=yer(uDerin,uUzak,hat,vec2(0.,1.));o=ortu(uKat,ra.xy,ro.xy);}
  vec3 P=dunya(yuzey(i,o.x>.5?ro.z:ra.z)),q=P;if(uKaynak.w>.5)q.x=abs(q.x);
  float m=length(q-uKaynak.xyz),k=smoothstep(m*.105,m*.105+.34,uIsik.x)*uIsik.y,w=0.,dalga=0.;
  if(uDegis.w>0.){
    float d=length(P-uDegis.xyz)+.09*gr(P*2.1),e=(d-uDegis.w+.18)/.32;
    w=smoothstep(uDegis.w,uDegis.w-.30,d);dalga=exp(-e*e);}
  vec3 a=vec3(0.),b=a;vec4 hale=PARILTI*uOn;
  // Görünmeyecek resim okunmaz: ışık açıkken karanlık hâli, malzeme değişmiyorken yenisi
  if(k>0.||dalga>.01){
    if(w<1.)a=katla(uA,uArka,ACIK,hale,ra.xy,ro.xy,o,2.2);
    if(w>0.)a=mix(a,katla(uB,uArkaB,ACIK,hale,ra.xy,ro.xy,o,2.2),w);}
  if(k<1.){if(w<1.)b=katla(uAk,uArka,KAPALI,vec4(0.),ra.xy,ro.xy,o,2.2);if(w>0.)b=mix(b,katla(uBk,uArkaB,KAPALI,vec4(0.),ra.xy,ro.xy,o,2.2),w);}
  vec3 c=mix(b,a,k);
  if(uAtes>0.){
    float yakin=exp(-length((P-vec3(clamp(P.x,-.6,.6),.76,-3.1))*vec3(1.,1.2,1.))*1.5);
    c*=1.+k*yakin*(.13*gr(vec3(uZaman*4.6,1.,2.))+.07*gr(vec3(uZaman*11.,5.,2.)));
    c=ates(c,uGoz+vec3(uKay.xy,-uKay.z),i,uZaman,k*(1.-o.x));}
  // Yürüyen ışık: duvarı yalayan bir lamba gibi yüzeyin kendi rengini aydınlatır
  c+=dalga*(a*1.15+vec3(.006,.0052,.0042))*(1.-.55*max(c.r,max(c.g,c.b)));
  // Yazıların arkası. Odalar.module.css'teki karartmanın aynısı: burada çizilince resimle birlikte kayar, kenarda kalmaz.
  float ust=v.y*uBoy,alt=(1.-v.y)*uBoy;
  ust=ust<36.?mix(.5,.36,ust/36.):.36*max(0.,1.-(ust-36.)/64.);alt=alt<60.?mix(.42,.3,alt/60.):.3*(1.-smoothstep(60.,150.,alt));
  cikti=vec4((ekran(c)+tane())*(1.-ust)*(1.-alt),1.);
}`;

export type OdaKaresi = {
  sira: number;
  /** Panelin tuvaldeki yeri ve eni (CSS piksel) */
  x: number;
  en: number;
  /** Gözün kayması (metre) */
  goz: readonly [number, number, number];
  dalga: number;
  guc: number;
  yaricap: number;
};

type Dokular = { acik: WebGLTexture; kapali: WebGLTexture; arka: WebGLTexture | null };
type Kayit = {
  oda: Oda;
  olcu: Olcu;
  /** Dosya adını üretir: malzeme, tür, en */
  ad: (no: number, tur: string, en: number) => string;
  /** Sayfadaki resmin eni: öteki malzemeler de bu boyda iner */
  en: number;
  dik: boolean;
  derinlik: WebGLTexture;
  kat: WebGLTexture | null;
  secenek: Map<number, Dokular>;
  simdi: number;
  yeni: number;
};

const BASLANGIC = [0, 0.02, -1.3] as const;

export class OdaTuvali {
  #t: HTMLCanvasElement;
  #a: Alet;
  #k: (Kayit | undefined)[] = [];
  #yukleyen = new Map<string, Promise<Dokular>>();
  hiz = new Hiz();

  private constructor(t: HTMLCanvasElement, a: Alet) {
    this.#t = t;
    this.#a = a;
  }

  static async kur(t: HTMLCanvasElement): Promise<OdaTuvali | null> {
    const gl = baglam(t), a = gl && (await programKur(gl, PARCA));
    return a ? new OdaTuvali(t, a) : null;
  }

  /** Bir malzemenin dokuları. Hazır resimde alev çizilidir; canlı alev için kutunun içi alevsiz hâliyle değiştirilir. */
  async #dokular(k: Pick<Kayit, "ad" | "en" | "dik" | "olcu">, no: number, resim: Promise<ImageBitmap>): Promise<Dokular> {
    const gl = this.#a.gl, { ad, en, dik, olcu } = k, oyuk = olcu.oyuk;
    const [r, ic, kapali, arka] = await Promise.all([
      resim,
      oyuk ? resimGetir(ad(no, "-oyuk", en)) : null,
      dokuGetir(gl, ad(no, "-kapali", dik ? 810 : 1120)),
      olcu.on ? dokuGetir(gl, ad(no, "-arka", dik ? 540 : 840)) : null,
    ]);
    await kareBekle();
    const acik = dokuKur(gl, r);
    r.close();
    if (ic) yama(gl, acik, ic, Math.round((oyuk![0]! * en) / olcu.en), Math.round((oyuk![1]! * en) / olcu.en));
    return { acik, kapali, arka };
  }

  /** Odanın ilk hâli sayfadaki resimden, geri kalanı ağdan gelir. */
  async odaKur(sira: number, oda: Oda, olcu: Olcu, resim: HTMLImageElement, secenek: number, yon: "dik" | "yatay"): Promise<void> {
    const gl = this.#a.gl, dik = yon === "dik";
    resim.loading = "eager";
    await resim.decode();
    const [, kok, , en, ek] = /^(.*\/)([a-z]+-\d-[a-z]+)-(\d+)\.(\w+)$/.exec(resim.currentSrc)!;
    const ad = (no: number, tur: string, e: number) => `${kok}${oda.sahne}-${no + 1}-${yon}${tur}-${e}.${ek}`;
    const ortak = { oda, olcu, ad, en: Number(en), dik };
    const [ilk, derinlik, kat] = await Promise.all([
      this.#dokular(ortak, secenek, cevir(resim)),
      dokuGetir(gl, ad(0, "-derinlik", dik ? 360 : 560)),
      olcu.on ? dokuGetir(gl, ad(0, "-kat", dik ? 1080 : 1680), true) : null,
    ]);
    this.#k[sira] = { ...ortak, derinlik, kat, secenek: new Map([[secenek, ilk]]), simdi: secenek, yeni: secenek };
  }

  hazir = (sira: number) => this.#k[sira] !== undefined;

  /** Başka bir malzemenin dokularını getirir; ikinci istek aynı işi bekler. */
  secenekGetir(sira: number, no: number): Promise<Dokular> {
    const k = this.#k[sira]!, var_ = k.secenek.get(no), anahtar = `${sira}-${no}`;
    if (var_) return Promise.resolve(var_);
    let p = this.#yukleyen.get(anahtar);
    if (!p) {
      p = this.#dokular(k, no, resimGetir(k.ad(no, "", k.en))).then((d) => {
        k.secenek.set(no, d);
        return d;
      });
      p.finally(() => this.#yukleyen.delete(anahtar)).catch(() => {});
      this.#yukleyen.set(anahtar, p);
    }
    return p;
  }

  /** Yeni malzemeyi sıraya koyar; `bitir` çağrılınca yerleşir. */
  sec(sira: number, no: number) {
    this.#k[sira]!.yeni = no;
  }
  bitir(sira: number) {
    const k = this.#k[sira]!;
    k.simdi = k.yeni;
  }
  /** Ekrandan uzaklaşan odanın yalnız seçili malzemesi bellekte kalır. */
  hafiflet(sira: number) {
    const k = this.#k[sira];
    if (!k) return;
    for (const [no, d] of k.secenek) {
      if (no === k.simdi || no === k.yeni) continue;
      for (const doku of [d.acik, d.kapali, d.arka]) this.#a.gl.deleteTexture(doku);
      k.secenek.delete(no);
    }
  }

  ciz(kareler: readonly OdaKaresi[], simdi: number) {
    const { gl, yer: y, program } = this.#a, t = this.#t;
    if (gl.isContextLost()) return;
    boyutla(t, this.hiz.sinir);
    const o = t.width / (t.clientWidth || 1), H = t.clientHeight;
    gl.useProgram(program);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    gl.uniform1f(y.uZaman!, (simdi / 1000) % 600);
    for (const n of kareler) {
      const k = this.#k[n.sira];
      if (!k) continue;
      const a = k.secenek.get(k.simdi)!, b = k.secenek.get(k.yeni) ?? a, c = k.olcu;
      gl.viewport(Math.round(n.x * o), 0, Math.round(n.en * o), t.height);
      gl.scissor(Math.round(n.x * o), 0, Math.round(n.en * o), t.height);
      dokuBagla(this.#a, "uA", a.acik);
      dokuBagla(this.#a, "uAk", a.kapali);
      dokuBagla(this.#a, "uB", b.acik);
      dokuBagla(this.#a, "uBk", b.kapali);
      dokuBagla(this.#a, "uArka", a.arka ?? a.acik);
      dokuBagla(this.#a, "uArkaB", b.arka ?? b.acik);
      dokuBagla(this.#a, "uKat", k.kat ?? k.derinlik);
      dokuBagla(this.#a, "uDerin", k.derinlik);
      gl.uniform4f(y.uKadraj!, ...kadraj(n.en, H, c.en, c.boy, 0.5, 0.5, 1.045));
      gl.uniform4f(y.uMercek!, c.tan[0]!, c.tan[1]!, c.kayma[0]!, c.kayma[1]!);
      gl.uniform3f(y.uGoz!, c.konum[0]!, c.konum[1]!, c.konum[2]!);
      gl.uniform3f(y.uKay!, ...n.goz);
      gl.uniform2f(y.uUzak!, 1 / c.uzak, 1 / c.yakin);
      gl.uniform1f(y.uDayanak!, 1 / 3.2);
      gl.uniform4f(y.uKaynak!, ...k.oda.isik, k.oda.ayna ? 1 : 0);
      gl.uniform2f(y.uIsik!, n.dalga, n.guc);
      gl.uniform4f(y.uDegis!, ...BASLANGIC, k.yeni === k.simdi ? 0 : n.yaricap);
      gl.uniform1f(y.uAtes!, k.oda.ates ? 1 : 0);
      gl.uniform1f(y.uOn!, c.on ? 1 : 0);
      gl.uniform1f(y.uBoy!, H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
}
