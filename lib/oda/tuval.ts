import { dosya } from "@/lib/yol";
import type { OdaAni } from "./an";

/**
 * Odanın hareket motoru. Her işin öncesi ve sonrası hazır karedir; gölgelendirici aradaki işi yapar.
 * Oda gerçek ölçülü bir kutudur: kamera kıpırdayınca duvar, zemin ve tavan doğru perspektifle kayar.
 */
const KOK = dosya("/peravista/daire");
/** Kare 1800 x 1200 birimdir, sol üst köşesi (-1000, -540). `dikey` aynı karenin telefon kesiti. */
const KARE = { genis: { x0: -1000, en: 1800 }, dikey: { x0: -620, en: 1000 } } as const;
const [Y0, BOY] = [-540, 1200];
const PAY = 1.05; // kamera kıpırdarken kenar açılmasın

const KOSE = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const PARCA = `precision highp float;
varying vec2 v;
uniform sampler2D A,B,M,D,Y;
uniform vec2 merkez,gorus,kare,olcek;uniform vec3 kam,kanal;uniform vec3 is;
const vec3 KO=vec3(2.05,-2.1,1.5),ON=vec3(.139173,.990268,0.),SG=vec3(.990268,-.139173,0.);
const float F=1560.;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),f.x),f.y);}
float rulo(float u,float gen,float uz,float z){u+=(gr(vec2(z*7.,u*3.))-.5)*.02;float i=floor(u/gen),f=clamp(z,0.,1.);if(mod(i,2.)>.5)f=1.-f;return (i+f)*gen/uz;}
float yuzey(vec3 P){
  if(P.z<.02){float r=floor(P.x/.185),y=(5.-P.y+hh(vec2(r,7.))*.6)/6.2;return .02+.93*((r+.5)/26.*.62+.38*clamp(y,0.,1.));}
  if(P.z>2.73)return .05+.8*rulo(P.x,.3,4.8,(5.-P.y)/5.5);
  float z=P.z/2.75;
  if(P.x<.02)return .10+.62*rulo(5.-P.y,.24,4.5,z);
  if(P.x>4.78)return .32+.6*rulo(5.-P.y,.24,4.5,z);
  return .02+.74*rulo(P.x,.24,4.8,z);
}
vec3 karanlik(vec3 c,float w){return mix(c*vec3(.085,.125,.165),c,w);}
float yan(float s){return s<=0.?0.:s<.12?1.12*smoothstep(0.,.12,s):s<.26?mix(1.12,.5,smoothstep(.12,.26,s)):mix(.5,1.,1.-pow(1.-min(1.,(s-.26)/.6),4.));}
vec3 oda(vec2 q){
  vec3 d=ON*F+SG*q.x-vec3(0.,0.,q.y),o=KO+SG*kam.x+ON*kam.y+vec3(0.,0.,kam.z);
  float t=min(min(((d.x>0.?4.8:0.)-o.x)/d.x,(5.-o.y)/d.y),((d.z>0.?2.75:0.)-o.z)/d.z);
  vec3 P=o+d*t,r=P-KO;float z=dot(r,ON);vec2 k=vec2(dot(r,SG),-r.z)*F/z;
  vec2 u=vec2((k.x-kare.x)/kare.y,(k.y+540.)/1200.),mu=vec2((k.x+1000.)/1800.,u.y);
  float n=is.x,p=is.y;vec3 a=texture2D(A,u).rgb;
  if(p<=0.)return a;
  vec3 b=texture2D(B,u).rgb;
  if(n>5.5&&n<6.5){
    float cam=step(4.78,P.x)*step(1.24,P.y)*step(P.y,4.26)*step(.08,P.z)*step(P.z,2.36);
    float l=min(length(P-vec3(2.13,2.98,1.62)),length(P-vec3(2.97,2.98,1.62)));
    float sonuk=1.-smoothstep(.02,.2,p),w=yan((p-.36)*1.75-l*.035);
    vec3 c=mix(karanlik(a,sonuk),karanlik(b,w),smoothstep(.2,.3,p));
    c=mix(c,mix(a,b,smoothstep(.2,.3,p)),cam);
    return c*(1.-is.z*.05*exp(-l*.55)*(1.-cam));
  }
  if(p>=1.)return b;
  float m=dot(texture2D(M,mu).rgb,kanal)*255.;
  if(m<.5)return mix(a,b,smoothstep(.08,.92,p));
  float s=(m-1.)/254.;bool duz=s<.004;if(duz)s=yuzey(P);
  vec3 c=b;float x;
  if(n<1.5){ // dökülür
    x=clamp((p*1.13-s)/.13,0.,1.);
    vec2 g=vec2((hh(vec2(floor(s*127.),3.))-.5)*.02*x,x*x*.06);
    c=mix(texture2D(A,u-g).rgb,b,smoothstep(.55,.9,x));
    c+=(1.-abs(2.*x-1.))*gr(k*.05+vec2(0.,p*30.))*vec3(.12,.11,.09);
  }else if(n<2.5){ // çizilir
    x=(p*1.04-s)/.04;c=mix(a,b,clamp(x,0.,1.));
    c+=vec3(1.,.74,.42)*exp(-pow((x-.6)*.55,2.))*.9*step(.04,s); // yalnız borunun ucu parlar
  }else if(n<3.5||(n>6.5&&duz&&P.z>.02)){ // sürülür
    float e=p*1.02-s+(gr(vec2((P.x+P.y)*46.,P.z*2.5))-.5)*.005;
    c=mix(a,b*(1.-.3*exp(-max(e,0.)/.03)),smoothstep(0.,.0022,e));
    c+=.07*exp(-pow((e-.001)/.0022,2.));
  }else if(n<4.5&&!duz){ // parke altına gelince merdiven ve kovalar kaldırılır
    c=mix(a,b,smoothstep(-.012,.012,p*1.03-s));
  }else if(n<4.5||(n>6.5&&duz)){ // döşenir
    float e=p*1.03-s,l=clamp(e/.03,0.,1.);
    c=mix(a*(1.-.5*exp(min(e,0.)/.012)),texture2D(B,u-vec2(0.,(1.-l)*.012)).rgb,smoothstep(0.,.0015,e));
    c+=vec3(1.,.72,.42)*.22*exp(-pow((e-.012)/.01,2.));
  }else{ // yerine oturur
    x=clamp((p*1.1-s)/.1,0.,1.);float y=1.-pow(1.-x,3.);
    c=mix(a,texture2D(B,u+vec2(0.,(1.-y)*.035)).rgb,smoothstep(0.,.35,x));
    c*=1.-.35*(1.-y)*step(.001,x);
  }
  return c;
}
void main(){
  vec2 e=(v-.5)*gorus;vec3 c=vec3(0.);vec4 dis=vec4(0.);
  if(olcek.x>0.){
    vec2 g=e/olcek.x+vec2(0.,5.);
    dis=texture2D(D,vec2(g.x/1800.,g.y/1200.)+.5);
    vec2 y=abs(g)/vec2(320.,270.);float m=max(y.x,y.y);
    if(m<1.)dis=mix(dis,texture2D(Y,vec2(g.x/640.,g.y/540.)+.5),smoothstep(1.,.94,m));
    // Pencerenin korkuluğu yaklaşınca netliğini yitirir; kamera içinden geçer.
    if(abs(g.x)<141.&&g.y>-123.&&g.y<130.)dis.a*=1.-smoothstep(2.4,5.,olcek.x);
  }
  if(dis.a<.996)c=oda(merkez+e/olcek.y);
  c=mix(c,dis.rgb,dis.a);
  gl_FragColor=vec4(c+(hh(gl_FragCoord.xy)-.5)/255.,1.);
}`;

/** Aşamanın haritası: hangi resim, hangi renk kanalı. */
const HARITA: Record<number, readonly [0 | 1, readonly [number, number, number]]> = {
  1: [0, [1, 0, 0]], 2: [0, [0, 1, 0]], 3: [0, [0, 0, 1]], 4: [1, [1, 0, 0]], 5: [1, [0, 1, 0]], 6: [1, [0, 1, 0]], 7: [1, [0, 0, 1]],
};
const kareyiBekle = () => new Promise((r) => requestAnimationFrame(r));
const YERLER = ["merkez", "gorus", "kare", "olcek", "kam", "kanal", "is"] as const;

/** Tuvalin göstereceği kareler sırayla: `["0","1",…]`. n. aşama n-1. kareden n. kareye geçer. */
export type OdaKaynagi = { kareler: readonly string[]; pencere?: boolean };

type Yerler = Record<(typeof YERLER)[number], WebGLUniformLocation | null>;

export class OdaTuvali {
  #gl: WebGLRenderingContext;
  #tuval: HTMLCanvasElement;
  #yer: Yerler;
  #doku = new Map<string, WebGLTexture>();
  #bagli: (WebGLTexture | undefined)[] = [];
  #kare: "genis" | "dikey" = "genis";
  #birakildi = false;

  private constructor(tuval: HTMLCanvasElement, gl: WebGLRenderingContext, yer: Yerler) {
    this.#tuval = tuval;
    this.#gl = gl;
    this.#yer = yer;
  }

  /** Tarayıcı ya da ağ izin vermezse null döner; hazır resimler kalır. */
  static async kur(tuval: HTMLCanvasElement, kaynak: OdaKaynagi): Promise<OdaTuvali | null> {
    const gl = tuval.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
    if (!gl) return null;
    const p = gl.createProgram();
    for (const [tur, kod] of [[gl.VERTEX_SHADER, KOSE], [gl.FRAGMENT_SHADER, PARCA]] as const) {
      const s = gl.createShader(tur)!;
      gl.shaderSource(s, kod);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(p, "p"), 2, gl.FLOAT, false, 0, 0);
    ["A", "B", "M", "D", "Y"].forEach((ad, i) => gl.uniform1i(gl.getUniformLocation(p, ad), i));
    const o = new OdaTuvali(tuval, gl, Object.fromEntries(YERLER.map((ad) => [ad, gl.getUniformLocation(p, ad)])) as Yerler);
    o.boyutla();
    return (await o.#yukle(kaynak).catch(() => false)) && !o.#birakildi ? o : null;
  }

  async #yukle({ kareler, pencere }: OdaKaynagi): Promise<boolean> {
    const { width: en, height: boy } = this.#tuval;
    this.#kare = en / boy < 0.8 ? "dikey" : "genis";
    const son = this.#kare === "dikey" ? "dikey-1100" : en > 1500 ? "genis-2160" : "genis-1440";
    const liste: [string, string, boolean][] = [
      ...kareler.map((k): [string, string, boolean] => [k, `${KOK}/oda${k}-${son}.avif`, false]),
      ["ha", `${KOK}/harita-a.webp`, true],
      ["hb", `${KOK}/harita-b.webp`, true],
      ...(pencere ? ([["D", `${KOK}/pencere-genis-${en > 1500 ? 2070 : 1400}.avif`, false], ["Y", `${KOK}/pencere-yakin-1500.avif`, false]] as [string, string, boolean][]) : []),
    ];
    const resimler = await Promise.all(
      liste.map(async ([ad, adres, keskin]) => {
        const y = await fetch(adres);
        if (!y.ok) throw new Error("kare yok");
        return [ad, await createImageBitmap(await y.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), keskin] as const;
      }),
    );
    const gl = this.#gl;
    for (const [ad, r, keskin] of resimler) {
      await kareyiBekle();
      if (this.#birakildi) return false;
      const d = gl.createTexture(), bicim = ad === "D" || ad === "Y" ? gl.RGBA : gl.RGB, suzgec = keskin ? gl.NEAREST : gl.LINEAR;
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, d);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, bicim, bicim, gl.UNSIGNED_BYTE, r);
      for (const [k, deger] of [[gl.TEXTURE_MIN_FILTER, suzgec], [gl.TEXTURE_MAG_FILTER, suzgec], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, deger);
      this.#doku.set(ad, d);
      r.close();
    }
    return true;
  }

  /** Tuvali kutusuna eşitler. Kare seti değişmesi gerekirse true döner. */
  boyutla(): boolean {
    const t = this.#tuval, o = Math.min(devicePixelRatio, 2, 2560 / Math.max(1, t.offsetWidth));
    const en = Math.max(2, Math.round(t.offsetWidth * o)), boy = Math.max(2, Math.round(t.offsetHeight * o));
    if (t.width !== en || t.height !== boy) {
      t.width = en;
      t.height = boy;
    }
    return this.#doku.size > 0 && (en / boy < 0.8) !== (this.#kare === "dikey");
  }

  #bagla(birim: number, ad: string) {
    const d = this.#doku.get(ad);
    if (!d || this.#bagli[birim] === d) return;
    this.#gl.activeTexture(this.#gl.TEXTURE0 + birim);
    this.#gl.bindTexture(this.#gl.TEXTURE_2D, d);
    this.#bagli[birim] = d;
  }

  /** `once` ve `sonra` kare adlarıdır; `kisik` lambaların nefesi (0–1). */
  ciz(an: OdaAni, once: string, sonra: string, kisik = 0): boolean {
    const gl = this.#gl, { width: W, height: H } = this.#tuval, y = this.#yer, k = KARE[this.#kare];
    if (gl.isContextLost()) return false;
    const birim = Math.min(k.en / W, BOY / H) / PAY, en = W * birim, boy = H * birim;
    const mx = Math.min(k.x0 + k.en - en * 0.5 * 1.02, Math.max(k.x0 + en * 0.5 * 1.02, en > 1300 ? -100 : an.odak));
    const [h, kanal] = HARITA[an.asama]!;
    this.#bagla(0, once);
    this.#bagla(1, sonra);
    this.#bagla(2, h ? "hb" : "ha");
    if (an.uzak) {
      this.#bagla(3, "D");
      this.#bagla(4, "Y");
    }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(y.gorus, en, boy);
    // Kısa kadrajda tavan değil zemin görünür.
    gl.uniform2f(y.merkez, mx, Y0 + BOY / 2 + Math.max(0, BOY / PAY - boy) * (an.asama === 7 ? 0.17 : 0.32));
    gl.uniform2f(y.kare, k.x0, k.en);
    gl.uniform2f(y.olcek, an.uzak ? 13.5 / an.uzak : 0, an.uzak ? 7 / (Math.max(0, an.uzak - 2.02) + 7) : 1);
    gl.uniform3fv(y.kam, an.kam as unknown as number[]);
    gl.uniform3fv(y.kanal, kanal as unknown as number[]);
    gl.uniform3f(y.is, an.asama, an.p, kisik);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  birak() {
    this.#birakildi = true;
    for (const d of this.#doku.values()) this.#gl.deleteTexture(d);
    this.#doku.clear();
  }
}
