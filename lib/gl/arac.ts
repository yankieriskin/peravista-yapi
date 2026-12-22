/** WebGL2 için küçük araçlar: program derleme, doku yükleme, tuval boyu. */
import { ekranAraligi } from "@/lib/saat";

export type Yerler = Record<string, WebGLUniformLocation | null>;
export type Alet = { gl: WebGL2RenderingContext; program: WebGLProgram; yer: Yerler };

const KOSE = `#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`;

export const kareBekle = () => new Promise<number>((r) => requestAnimationFrame(r));

export function baglam(tuval: HTMLCanvasElement): WebGL2RenderingContext | null {
  return tuval.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
}

/** Derleme ana işi durdurmasın diye sonucu kare kare sorar. Olmazsa null. */
export async function programKur(gl: WebGL2RenderingContext, parca: string): Promise<Alet | null> {
  const p = gl.createProgram();
  for (const [tur, kod] of [[gl.VERTEX_SHADER, KOSE], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${parca}`]] as const) {
    const s = gl.createShader(tur)!;
    gl.shaderSource(s, kod);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const ek = gl.getExtension("KHR_parallel_shader_compile");
  if (ek) while (!gl.isContextLost() && !gl.getProgramParameter(p, ek.COMPLETION_STATUS_KHR)) await kareBekle();
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.error(gl.getAttachedShaders(p)?.map((s) => gl.getShaderInfoLog(s)).join("\n"), gl.getProgramInfoLog(p));
    return null;
  }
  gl.useProgram(p);
  const yer: Yerler = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  let birim = 0;
  for (let i = 0; i < n; i++) {
    const u = gl.getActiveUniform(p, i)!, ad = u.name.replace("[0]", "");
    yer[ad] = gl.getUniformLocation(p, ad);
    if (u.type === gl.SAMPLER_2D) gl.uniform1i(yer[ad], (birimler(yer)[ad] = birim++));
  }
  return { gl, program: p, yer };
}

/** Her örnekleyicinin doku birimi; programKur sırayla dağıtır. */
const birimKaydi = new WeakMap<Yerler, Record<string, number>>();
export function birimler(yer: Yerler): Record<string, number> {
  let b = birimKaydi.get(yer);
  if (!b) birimKaydi.set(yer, (b = {}));
  return b;
}

export function dokuBagla({ gl, yer }: Alet, ad: string, doku: WebGLTexture | null) {
  const b = birimler(yer)[ad];
  if (b === undefined) return;
  gl.activeTexture(gl.TEXTURE0 + b);
  gl.bindTexture(gl.TEXTURE_2D, doku);
}

export function dokuKur(gl: WebGL2RenderingContext, kaynak: TexImageSource, kucult = false): WebGLTexture {
  const d = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15); // çizimde kullanılan birimlere dokunma
  gl.bindTexture(gl.TEXTURE_2D, d);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, kaynak);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, kucult ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (kucult) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const ek = gl.getExtension("EXT_texture_filter_anisotropic");
    if (ek) gl.texParameterf(gl.TEXTURE_2D, ek.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  return d;
}

export const cevir = (kaynak: Blob | HTMLImageElement) => createImageBitmap(kaynak, { colorSpaceConversion: "none", premultiplyAlpha: "none" });

/** Resmi indirir, kod çözümünü arka planda yapar. */
export async function resimGetir(adres: string): Promise<ImageBitmap> {
  const y = await fetch(adres);
  if (!y.ok) throw new Error(`doku yok: ${adres}`);
  return cevir(await y.blob());
}

/** Resimleri ekran kartına kare başına bir tane gönderir. */
export async function dokuGetir(gl: WebGL2RenderingContext, adres: string, kucult = false): Promise<WebGLTexture> {
  const r = await resimGetir(adres);
  await kareBekle();
  const d = dokuKur(gl, r, kucult);
  r.close();
  return d;
}

/** Dokunun bir köşesine başka bir resim koyar (piksel). */
export function yama(gl: WebGL2RenderingContext, d: WebGLTexture, r: ImageBitmap, x: number, y: number): void {
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, d);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, r);
  r.close();
}

/** Tuvali kutusuna eşitler; en fazla `sinir` kat keskinlik ve 3 milyon piksel. */
export function boyutla(t: HTMLCanvasElement, sinir = 2): void {
  const a = t.clientWidth * t.clientHeight || 1, o = Math.min(devicePixelRatio || 1, sinir, Math.sqrt(3e6 / a));
  const en = Math.max(2, Math.round(t.clientWidth * o)), boy = Math.max(2, Math.round(t.clientHeight * o));
  if (t.width !== en || t.height !== boy) {
    t.width = en;
    t.height = boy;
  }
}

/** `object-fit: cover` hesabı: tuvalin resimde gösterdiği pencere (x0, y0, en, boy; 0 ile 1 arası). `yakin` hafif büyütür. */
export function kadraj(W: number, H: number, en: number, boy: number, odakX: number, odakY: number, yakin = 1): [number, number, number, number] {
  const o = Math.max(W / en, H / boy) * yakin, fx = W / (en * o), fy = H / (boy * o);
  return [(1 - fx) * odakX, (1 - fy) * odakY, fx, fy];
}

/** Kareler ekranın kendi hızının belirgin altına iner ve orada kalırsa keskinliği bir basamak azaltır. */
export class Hiz {
  #sure = 0;
  #say = 0;
  #yavas = 0;
  sinir = 2;
  /** `aralik`: son iki kare arası (ms) */
  olc(aralik: number): void {
    if (aralik <= 0 || aralik > 100) return;
    this.#sure += aralik;
    if (++this.#say < 45) return;
    const ort = this.#sure / this.#say;
    this.#say = this.#sure = 0;
    this.#yavas = ort > Math.max(21, ekranAraligi() * 1.35) ? this.#yavas + 1 : 0;
    if (this.#yavas < 2) return;
    this.#yavas = 0;
    this.sinir = Math.max(1.25, this.sinir * 0.8);
  }
}
