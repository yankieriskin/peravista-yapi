import type { Olcu } from "@/icerik/odalar";
import { baglam, boyutla, cevir, dokuBagla, dokuGetir, dokuKur, Hiz, kadraj, programKur, type Alet } from "./arac";
import { ORTAK } from "./ortak";

/**
 * Önce / Sonra: aynı kameradan iki mutfak. Arada bir ışık perdesi durur; solunda eski, sağında yeni mutfak vardır.
 * Perde gözün hizasından geçen bir düzlemdir: duvarı da adayı da lambayı da ekranda aynı dik çizgide keser.
 * Işığı ise her yüzeye kendi uzaklığına göre düşer. Göz kayınca eşyanın arkasında boş oda görünür, parıltısı lambayla birlikte gider.
 */
const PARCA = `${ORTAK}
uniform sampler2D uOnce,uSonra,uOnceArka,uSonraArka,uOnceKat,uSonraKat,uOnceD,uSonraD;
uniform vec2 uUzakO;
uniform float uYer,uPiksel,uKalem;  // perdenin yeri (0–1), bir tuval pikseli ve bir ekran pikseli (perdeye dik doğrultuda, 1 m uzakta metre)
const vec3 ISIK=vec3(1.,.955,.89);
// Perdeye yakın yüzey ışığından pay alır; d: perdeye uzaklık (m)
vec3 aydinlat(vec3 c,float d){return c+ISIK*(exp(-d*9.)*.17+exp(-d*2.6)*.055)*(.06+1.7*c)*(1.-.5*max(c.r,max(c.g,c.b)));}
const vec4 ACIK=vec4(1.,.5,0.,0.),PARILTI=vec4(1.,.5,0.,.5);
vec3 mutfak(sampler2D tam,sampler2D arka,sampler2D kat,sampler2D derin,vec2 uz,vec4 hat,float x){
  vec3 a=yer(derin,uz,hat,vec2(1.,0.)),o=yer(derin,uz,hat,vec2(0.,1.));
  vec2 p=ortu(kat,a.xy,o.xy);
  return aydinlat(katla(tam,arka,ACIK,PARILTI,a.xy,o.xy,p,2.2),x*mix(a.z,o.z,p.x));}
void main(){
  vec4 hat=cizgi(isin(uKadraj.xy+v*uKadraj.zw));
  float x=(v.x-uYer)*uKadraj.z*2.*uMercek.x,d=abs(x),k=smoothstep(-uPiksel,uPiksel,x);
  vec3 c=vec3(0.);
  if(k<1.)c=mutfak(uOnce,uOnceArka,uOnceKat,uOnceD,uUzakO,hat,d);
  if(k>0.)c=mix(c,mutfak(uSonra,uSonraArka,uSonraKat,uSonraD,uUzak,hat,d),k);
  c+=ISIK*.30*exp(-d/(uKalem*3.2));
  c=mix(c,vec3(1.,.985,.965),smoothstep(uKalem+uPiksel*.6,uKalem-uPiksel*.6,d));
  cikti=vec4(ekran(min(c,1.))+tane(),1.);
}`;

type Adresler = { arka: string; kat: string; derinlik: string };

export class PerdeTuvali {
  #t: HTMLCanvasElement;
  #a: Alet;
  #o: Olcu;
  hiz = new Hiz();

  private constructor(t: HTMLCanvasElement, a: Alet, o: Olcu) {
    this.#t = t;
    this.#a = a;
    this.#o = o;
  }

  static async kur(t: HTMLCanvasElement, once: Olcu, o: Olcu, resimler: readonly [HTMLImageElement, HTMLImageElement], adresler: readonly [Adresler, Adresler]): Promise<PerdeTuvali | null> {
    const gl = baglam(t);
    if (!gl) return null;
    const hazirla = async (r: HTMLImageElement) => {
      r.loading = "eager";
      await r.decode();
      return cevir(r);
    };
    const [a, r, ...d] = await Promise.all([
      programKur(gl, PARCA),
      Promise.all(resimler.map(hazirla)),
      ...adresler.flatMap((y) => [dokuGetir(gl, y.arka), dokuGetir(gl, y.kat, true), dokuGetir(gl, y.derinlik)]),
    ]);
    if (!a || gl.isContextLost()) return null;
    gl.useProgram(a.program);
    ["uOnceArka", "uOnceKat", "uOnceD", "uSonraArka", "uSonraKat", "uSonraD"].forEach((n, i) => dokuBagla(a, n, d[i]!));
    ["uOnce", "uSonra"].forEach((n, i) => {
      dokuBagla(a, n, dokuKur(gl, r[i]!));
      r[i]!.close();
    });
    const y = a.yer;
    gl.uniform4f(y.uMercek!, o.tan[0]!, o.tan[1]!, o.kayma[0]!, o.kayma[1]!);
    gl.uniform2f(y.uUzak!, 1 / o.uzak, 1 / o.yakin);
    gl.uniform2f(y.uUzakO!, 1 / once.uzak, 1 / once.yakin);
    gl.uniform1f(y.uDayanak!, DAYANAK);
    return new PerdeTuvali(t, a, o);
  }

  ciz(yer: number, goz: readonly [number, number, number], simdi: number) {
    const { gl, yer: y, program } = this.#a, t = this.#t, o = this.#o;
    if (gl.isContextLost()) return;
    boyutla(t, this.hiz.sinir);
    gl.useProgram(program);
    gl.viewport(0, 0, t.width, t.height);
    const k = kadraj(t.clientWidth, t.clientHeight, o.en, o.boy, 0.5, 0.5, 1.03);
    gl.uniform4f(y.uKadraj!, ...k);
    gl.uniform3f(y.uKay!, ...goz);
    gl.uniform1f(y.uYer!, yer);
    gl.uniform1f(y.uPiksel!, (2 * o.tan[0]! * k[2]!) / t.width);
    gl.uniform1f(y.uKalem!, (2 * o.tan[0]! * k[2]!) / t.clientWidth);
    gl.uniform1f(y.uZaman!, (simdi / 1000) % 600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/** Göz kayınca ekranda sabit kalan uzaklığın tersi (1/m) */
const DAYANAK = 1 / 3.4;
