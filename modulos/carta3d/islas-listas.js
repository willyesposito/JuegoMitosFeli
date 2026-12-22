/* Las islas de la portada, con la piedra, las sombras y la luz ya calculadas de
   antemano (herramientas/islas/). Cada una son tres archivos en imagenes/islas/:
   la malla (.bin), cómo se ve de noche (-noche) y qué le suma su propia luz
   (-luz). Dibujarlas así cuesta menos que calcular la piedra en cada cuadro. */
import { T, G, RUIDO, EQUIPO } from './motor.js';
import { AMBIENTE } from './carta.js';

const RAIZ = new URL('../../imagenes/islas/', import.meta.url).href;

async function trae(ruta) { const r = await fetch(RAIZ + ruta); if (!r.ok) throw new Error(ruta); return r; }
// en un equipo lento van a la mitad
async function imagen(ruta) {
  const b = await (await trae(ruta)).blob(); let i = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  if (EQUIPO.liviano) { const c = document.createElement('canvas'); c.width = i.width >> 1; c.height = i.height >> 1; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); i.close(); i = c; }
  const t = new T.Texture(i); t.flipY = false; t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = EQUIPO.liviano ? 2 : 8; t.needsUpdate = true; return t;
}
// La malla viaja comprimida: cada número es la diferencia con el anterior, con los bytes bajos y altos por separado
async function malla(ruta) {
  const b = new Uint8Array(await new Response((await trae(ruta)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), [n, k] = new Uint32Array(b.buffer, 0, 2); let d = 8;
  const suma = (a, j, paso, largo) => { let v = 0; for (let i = 0; i < largo; i++) { v += b[d + i] | b[d + largo + i] << 8; a[j + i * paso] = v; } d += largo * 2; };
  const p = new Int16Array(n * 4), u = new Uint16Array(n * 2), q = new Int8Array(n * 4), x = new Uint16Array(k);
  for (let j = 0; j < 4; j++) suma(p, j, 4, n); for (let j = 0; j < 2; j++) suma(u, j, 2, n); for (let j = 0; j < 4; j++, d += n) for (let i = 0; i < n; i++) q[i * 4 + j] = b[d + i]; suma(x, 0, 1, k);
  const g = new T.BufferGeometry, A = T.BufferAttribute; g.setAttribute('aP', new A(p, 4, true)); g.setAttribute('uv', new A(u, 2, true)); g.setAttribute('normal', new A(q, 4, true)); g.setIndex(new A(x, 1)); return g;
}
export async function traeIsla(id) {
  const [g, noche, luz] = await Promise.all([malla(id + '.bin'), imagen(id + '-noche.webp'), imagen(id + '-luz.webp')]); return { g, noche, luz };
}

const VERT = `attribute vec4 aP;varying vec2 vU;varying vec3 vW,vN;varying float vM,vY;void main(){vU=uv;vM=step(.00001,aP.w);vec3 p=aP.xyz*3.2;vY=p.y;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = RUIDO + AMBIENTE + /* glsl */`
varying vec2 vU;varying vec3 vW,vN;varying float vM,vY;uniform sampler2D tNoche,tLuz;uniform float uK,uFx,uGris;
void main(){
  vec3 c=texture2D(tNoche,vU).rgb,l=texture2D(tLuz,vU).rgb;c*=c*4.;l*=l*4.;
  vec3 x=c+l*uK*1.3;
  if(vM>.5){vec3 m=metalico(normalize(vN),normalize(cameraPosition-vW),c,1.)*.62;c=mix(m,.85+.75*(1.-exp(-(m-.85)*.9)),step(vec3(.85),m))+l*uK*1.6;}
  else c=pow(x,vec3(.74))*1.02;
  // la bruma de abajo se come la raíz de la isla
  c=mix(c,vec3(.17,.12,.30),smoothstep(-.45,-1.75,vY)*.66);
  c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(1.85,1.88,2.15)+.022,uGris);
  gl_FragColor=vec4(c*uFx,1.);}`;
export function mallaIsla({ g, noche, luz }, u) {
  const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uT: G.uT, uN: G.uN, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, tNoche: { value: noche }, tLuz: { value: luz }, ...u } }));
  m.frustumCulled = false; return m;
}
