import { dosya } from "@/lib/yol";
import type { Durum } from "./film";
import sabit from "./sabitler.json";

/**
 * Binanın ışığını yeniden kuran küçük gölgelendirici. Gök ışığı ve dokuz lamba ayrı dokulardadır;
 * formül gorsel-atolyesi/isik.mjs ile aynıdır, bu yüzden hazır resimden tuvale geçiş görünmez.
 * Bütün sahneler tek WebGL bağlamını paylaşır.
 */
export type KareAdi = keyof typeof sabit.kareler;
export type Kaynak = { ad: KareAdi; en: number; boy: number; dokular: readonly WebGLTexture[] };

const n = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const v3 = (l: readonly number[]) => `vec3(${l.map(n).join(",")})`;
const { renk, poz, kareler } = sabit;

const KOSE = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const PARCA = `precision highp float;
varying vec2 v;uniform sampler2D A,L0,L1,L2;uniform float w[9];uniform vec2 kadraj;uniform vec2 ab;
vec3 ac(sampler2D t,float tavan){return pow(texture2D(t,v).rgb,vec3(${n(sabit.gama)}))*tavan;}
void main(){
  vec3 a=ac(L0,${n(sabit.lmax)}),b=ac(L1,${n(sabit.lmax)}),c=ac(L2,${n(sabit.lmax)});
  float x=kadraj.x+v.x*kadraj.y,s=${n(sabit.tek.yumusaklik)};
  a*=vec3(w[0],w[1],w[2]);
  b*=vec3(w[3]*smoothstep(ab.x-s,ab.x,x)*(1.-smoothstep(ab.y,ab.y+s,x)),w[4],w[5]);
  c*=vec3(w[6],w[7],w[8]);
  vec3 d=ac(A,${n(sabit.amax)})*${v3(sabit.ortamRenk.map((r) => r * poz.ortam))}
    +${n(poz.isik)}*(${["a.x", "a.y", "a.z", "b.x", "b.y", "b.z", "c.x", "c.y", "c.z"].map((k, i) => `${k}*${v3(renk[i]!)}`).join("+")});
  d=clamp(d*(2.51*d+.03)/(d*(2.43*d+.59)+.14),0.,1.);
  d=mix(12.92*d,1.055*pow(max(d,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),d));
  d+=${n(sabit.kontrast)}*(d*d*(3.-2.*d)-d);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(d+(g-.5)/255.,1.);
}`;

type Alet = { gl: WebGLRenderingContext; tuval: HTMLCanvasElement; yer: Record<"w" | "kadraj" | "ab", WebGLUniformLocation | null> };
let alet: Alet | null | undefined;
let bagli: Kaynak | null = null;
const raf = new Map<string, Promise<Kaynak | null>>();

function kur(): Alet | null {
  if (alet !== undefined) return alet;
  alet = null;
  const tuval = document.createElement("canvas");
  const gl = tuval.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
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
  ["A", "L0", "L1", "L2"].forEach((ad, i) => gl.uniform1i(gl.getUniformLocation(p, ad), i));
  tuval.addEventListener("webglcontextlost", () => {
    alet = null;
    raf.clear();
    dispatchEvent(new Event("pv-isik-koptu"));
  });
  alet = { gl, tuval, yer: { w: gl.getUniformLocation(p, "w"), kadraj: gl.getUniformLocation(p, "kadraj"), ab: gl.getUniformLocation(p, "ab") } };
  return alet;
}

const sonrakiKare = () => new Promise((r) => requestAnimationFrame(r));

/** Dört dokuyu indirir. Kod çözümü ana işi durdurmaz; ekran kartına kare başına bir doku gider. */
export function yukle(ad: KareAdi, ekranEni: number): Promise<Kaynak | null> {
  const boylar = kareler[ad].doku;
  const en = boylar.find((b) => b >= ekranEni * 0.9) ?? boylar.at(-1)!;
  const anahtar = `${ad}-${en}`;
  let is = raf.get(anahtar);
  if (!is) {
    is = (async () => {
      const a = kur();
      if (!a || en > a.gl.getParameter(a.gl.MAX_TEXTURE_SIZE)) return null;
      const resimler = await Promise.all(
        [0, 1, 2, 3].map(async (i) => {
          const y = await fetch(dosya(`/peravista/aksam/${ad}-doku${i}-${en}.avif`));
          if (!y.ok) throw new Error("doku yok");
          return createImageBitmap(await y.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
        }),
      );
      const { gl } = a;
      const dokular: WebGLTexture[] = [];
      for (const r of resimler) {
        await sonrakiKare();
        const d = gl.createTexture();
        gl.activeTexture(gl.TEXTURE7); // çizimde kullanılan birimlere dokunma
        gl.bindTexture(gl.TEXTURE_2D, d);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, r);
        for (const [k, deger] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
          gl.texParameteri(gl.TEXTURE_2D, k, deger);
        dokular.push(d);
        r.close();
      }
      return { ad, en, boy: Math.round((en * kareler[ad].boy) / kareler[ad].en), dokular };
    })().catch(() => null);
    raf.set(anahtar, is);
  }
  return is;
}

/** Verilen anı hedef tuvale çizer. */
export function ciz(k: Kaynak, hedef: CanvasRenderingContext2D, d: Durum): boolean {
  const a = alet;
  if (!a || a.gl.isContextLost()) return false;
  const { gl, tuval, yer } = a, { width: en, height: boy } = hedef.canvas, kare = kareler[k.ad];
  if (tuval.width !== en || tuval.height !== boy) {
    tuval.width = en;
    tuval.height = boy;
  }
  gl.viewport(0, 0, en, boy);
  if (bagli !== k) {
    k.dokular.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    bagli = k;
  }
  gl.uniform1fv(yer.w, d.w as number[]);
  gl.uniform2f(yer.kadraj, kare.x0, kare.en);
  gl.uniform2f(yer.ab, d.a, d.b);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  hedef.drawImage(tuval, 0, 0);
  return true;
}
