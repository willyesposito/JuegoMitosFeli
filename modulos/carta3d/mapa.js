/* El Mapa del Héroe: el Mediterráneo visto desde arriba, al atardecer. Las costas
   son las reales (mapa-geo.js) y las cordilleras están donde van; el resto del
   relieve es ruido. Un barco griego sigue la ruta esquivando la tierra, y en cada
   parada se prende un fuego. No sabe de reglas ni de paradas correctas: muestra lo
   que el módulo le dice. Si no hay 3D, abrirMapa rechaza y queda el mapa SVG.

   «Mundo» son las unidades del mapa (100 = el ancho con la cámara en reposo), con
   la `y` hacia el norte. El módulo manda la cámara y pregunta dónde cae cada punto. */
import { T, G, RUIDO } from './motor.js';
import { Base, vivir } from './base.js';
import { Particulas, Anillo, LUZ } from './efectos.js';
import { nave, columna, cil, toro, pieza, junta, mueve, materialPiedra, malla, resplandor, rayo, fuego } from './formas.js';

const ORO = [2.4, 1.5, .5], MAX = 7, N = 48, INCLINA = .66, por = (a, k) => a.map(x => x * k);

/* ---------- La tierra como un campo de distancias a la costa ---------- */

function distancias(d, W, H) {
  const m = Math.max(W, H), f = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
  const linea = (o, paso, n) => {
    v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = d[o]; let k = 0;
    for (let q = 1; q < n; q++) { f[q] = d[o + q * paso]; let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, i = 0; q < n; q++) { while (z[i + 1] < q) i++; const r = v[i]; d[o + q * paso] = f[r] + (q - r) * (q - r); }
  };
  for (let x = 0; x < W; x++) linea(x, W, H); for (let y = 0; y < H; y++) linea(y * W, 1, W);
}
// distancia con signo a la costa (positiva en tierra) para una ventana del mundo, en unidades del mundo
function campoDe(anillos, x0, y0, an, al, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), kx = W / an, ky = H / al; g.beginPath();
  for (const a of anillos) { for (let i = 0; i < a.length; i += 2) { const x = (a[i] - x0) * kx, y = (a[i + 1] - y0) * ky; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); } g.fill();
  const D = g.getImageData(0, 0, W, H).data, n = W * H, fu = new Float64Array(n), de = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = D[i * 4 + 3] / 255, q = .5 - a; fu[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, q) ** 2; de[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, -q) ** 2; }
  distancias(fu, W, H); distancias(de, W, H); const r = new Float32Array(n), e = 1 / kx; for (let i = 0; i < n; i++) r[i] = Math.max(-40, Math.min(40, (Math.sqrt(de[i]) - Math.sqrt(fu[i])) * e)); return r;
}
const enTextura = (canales, W, H) => { const k = canales.length, d = new Uint16Array(W * H * k); canales.forEach((c, j) => { for (let i = 0; i < W * H; i++) d[i * k + j] = T.DataUtils.toHalfFloat(c[i]); }); const t = new T.DataTexture(d, W, H, k === 1 ? T.RedFormat : T.RGFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };

// Las cordilleras de verdad: [alto, ancho en grados, lon,lat, lon,lat, …]
const SIERRAS = [
  [1, 1.1, 6.6, 44.2, 7, 45.9, 10, 46.6, 13.5, 47], [.75, .7, -1.5, 43, 2.4, 42.5], [.55, .55, 8.6, 44.5, 11, 44.1, 13.6, 42.5, 16, 40.2], [.35, .5, 14.2, 37.8, 15, 37.75],
  [.8, 1.1, -9, 30.6, -5, 32.3, 0, 34, 8, 35.6], [.5, .7, -4, 37.1, -2.6, 37.3], [.6, .6, 20.6, 41.2, 21.4, 39.6, 22.2, 38.4], [.45, .35, 22.3, 37.2, 22.3, 37.9], [.4, .25, 23.9, 35.25, 24.9, 35.2],
  [.75, .9, 29.6, 36.9, 33, 37.2, 36, 37.8, 40, 38.6], [.65, .8, 34, 41, 41, 40.7], [1, .8, 38, 44.3, 43, 43, 48, 41.4], [.6, .8, 14.6, 45.3, 19.4, 42.6], [.55, .7, 23, 43, 27, 42.7], [.7, .8, 24, 48, 25.6, 45.6, 22.6, 45.3], [.5, .4, 35.8, 33, 36.3, 34.5], [.55, .9, 44, 39, 47, 38],
];

/* ---------- La ruta por mar: el camino más corto que evita la tierra ---------- */

function porMar(anillos, a, b) {
  const L = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), .6) * 1.9, n = 120, x0 = (a[0] + b[0]) / 2 - L / 2, y0 = (a[1] + b[1]) / 2 - L / 2, d = campoDe(anillos, x0, y0, L, L, n, n), u = L / n;
  const celda = p => Math.floor((p[0] - x0) / u) + Math.floor((p[1] - y0) / u) * n, A = celda(a), B = celda(b), cu = new Float32Array(n * n).fill(1e9), de = new Int32Array(n * n).fill(-1), pila = [], bx = B % n, by = Math.floor(B / n);
  const mete = (i, f) => { let k = pila.push([f, i]) - 1; while (k) { const p = k - 1 >> 1; if (pila[p][0] <= pila[k][0]) break; [pila[p], pila[k]] = [pila[k], pila[p]]; k = p; } };
  const saca = () => { const r = pila[0], u2 = pila.pop(); if (pila.length) { pila[0] = u2; let k = 0; for (; ;) { let m = k; for (const h of [2 * k + 1, 2 * k + 2]) if (h < pila.length && pila[h][0] < pila[m][0]) m = h; if (m === k) break; [pila[m], pila[k]] = [pila[k], pila[m]]; k = m; } } return r[1]; };
  cu[A] = 0; mete(A, 0);
  while (pila.length) {
    const i = saca(); if (i === B) break; const x = i % n, y = Math.floor(i / n);
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= n || Y >= n) continue; const j = Y * n + X, s = d[j] / u, c = cu[i] + Math.hypot(dx, dy) * (s > -.3 ? 16 : 1 + 2.2 * Math.exp(s * .45)); if (c < cu[j]) { cu[j] = c; de[j] = i; mete(j, c + Math.hypot(X - bx, Y - by)); } }
  }
  let P = []; for (let i = B; i !== -1; i = de[i]) P.unshift([x0 + (i % n + .5) * u, y0 + (Math.floor(i / n) + .5) * u]); P[0] = a; P[P.length - 1] = b; return P;
}
// deja la línea suave y con N puntos parejos
function alisa(P) {
  for (let v = 0; v < 5; v++) P = P.map((p, i) => i && i < P.length - 1 ? [0, 1].map(j => (P[i - 1][j] + 2 * p[j] + P[i + 1][j]) / 4) : p);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S.at(-1) || 1e-6; let k = 0;
  return Array.from({ length: N }, (_, i) => { const s = i / (N - 1) * L; while (k < P.length - 2 && S[k + 1] < s) k++; const t = Math.min(1, (s - S[k]) / Math.max(1e-6, S[k + 1] - S[k])); return [0, 1].map(j => P[k][j] + (P[k + 1][j] - P[k][j]) * t); });
}
const arco = (a, b) => Array.from({ length: 24 }, (_, i) => { const t = i / 23, q = Math.sin(t * Math.PI) * .13; return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * q, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * q]; });

/* ---------- Tierra y mar ---------- */

const TERRENO = RUIDO + /* glsl */`
uniform sampler2D tG,tL;uniform vec4 uG,uL;uniform vec2 uC;uniform float uE,uAlt,uLk;
vec2 lejos(vec2 p){return textureLod(tG,(p-uG.xy)/uG.zw,0.).rg;}
float costa(vec2 p){vec2 l=(p-uL.xy)/uL.zw;vec2 b=min(l,1.-l);float m=smoothstep(0.,.06,min(b.x,b.y))*uLk;return mix(lejos(p).r,textureLod(tL,clamp(l,0.,1.),0.).r,m);}
float alto(vec2 p,float s,float gr){
  if(s<=0.)return 0.;float r=lejos(p).g;float n=fb(p*.047),m=fb(p*.13+n*.2),k=fb(p*.41);float cr=1.-abs(m*2.-1.);cr*=cr;
  float h=(1.-exp(-s*1.3))*(.10+r*(.30+.95*cr)+.30*n*m+.10*k*(.3+r));
  // al acercarse, el relieve gana detalle propio
  return h+(1.-exp(-s*3.*gr))*(fb(p*gr*.10)-.35)*.14*(.4+r*1.4);}
`;
const V_TIERRA = TERRENO + /* glsl */`uniform mat4 uInv;uniform float uGr;varying vec2 vW,vS;varying vec3 vP;void main(){vS=position.xy;vec4 a=uInv*vec4(position.xy,1.,1.);vec3 d=a.xyz/a.w-cameraPosition;vec3 p=cameraPosition+d*(-cameraPosition.z/min(d.z,-.02));vW=uC+p.xy/uE;p.z=alto(vW,costa(vW),uGr)*uAlt;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z=gl_Position.w*.999;}`;
const F_TIERRA = TERRENO + /* glsl */`uniform float uGr,uK,uLuz2;uniform vec4 uZona;varying vec2 vW,vS;varying vec3 vP;
// ruido que se mantiene del mismo tamaño en pantalla a cualquier distancia
float olas(vec2 p,vec2 v){float l=log2(uE*9.),f=fract(l),s=exp2(floor(l));return mix(fb(p*s*.12+v),fb(p*s*.24+v),f);}
void main(){
  vec2 p=vW;float s=costa(p),px=fwidth(p.x)+fwidth(p.y);vec3 V=normalize(cameraPosition-vP),L=normalize(vec3(-.62,.50,.52));vec3 c;
  float tierra=smoothstep(-px*.35,px*.35,s);
  float t=uT;
  // mar
  if(tierra<1.){vec2 e=vec2(.035/uE,0.);
  #define OLA(q) (olas(q,vec2(t*.006,t*.004))+olas((q)*1.9+7.,vec2(-t*.008,t*.005))*.55)
  float o=OLA(p);vec3 n=normalize(vec3((o-OLA(p+e.xy))*1.1,(o-OLA(p+e.yx))*1.1,1.));
  float ho=max(0.,-s)*pow(uGr,.55);vec3 mar=mix(vec3(.10,.44,.46),vec3(.030,.17,.30),smoothstep(0.,.9,ho));mar=mix(mar,vec3(.012,.062,.165),smoothstep(.5,5.,ho));mar*=.62+.75*o;
  vec3 R=reflect(-V,n);float fr=pow(1.-max(dot(n,V),0.),4.);mar+=mix(vec3(.10,.12,.30),vec3(.95,.52,.34),smoothstep(-.2,.9,-R.x*.6+R.y*.5))*fr*1.3;
  // los destellos salen de ondas chicas: muchos puntos finos en vez de manchas
  float sol=max(dot(R,normalize(vec3(-.42,.62,.66))),0.),so2=sol*.995;
  #ifndef LIVIANO
  vec2 ec=e*.32;
  #define ONDA(q) (fb((q)*uE*9.+vec2(t*.022,-t*.016))*1.35)
  float o2=ONDA(p);vec3 n2=normalize(n+vec3(o2-ONDA(p+ec.xy),o2-ONDA(p+ec.yx),0.)*1.3);so2=max(dot(reflect(-V,n2),normalize(vec3(-.42,.62,.66))),0.);mar*=.82+.36*o2;
  #endif
  mar+=vec3(1.7,1.02,.52)*(pow(so2,190.)*.85+pow(sol,10.)*.13)*(.35+.65*smoothstep(-1.,1.,vS.y-vS.x));
  // la espuma llega a la costa en tandas
  float es=fb(p*uGr*.35+vec2(t*.01,0.));float on=ho*7.-es*1.1;mar+=vec3(.75,.85,.90)*(exp(-ho*30.)*.55+smoothstep(.75,1.,sin(on*5.+t*.9))*exp(-ho*5.5)*.30*es*1.6);
  c=mar;}
  if(tierra>0.){
    float a=alto(p,s,uGr);vec2 d=vec2(max(px*1.4,.016/uE),0.);vec3 N=normalize(vec3(-(alto(p+d.xy,costa(p+d.xy),uGr)-a),-(alto(p+d.yx,costa(p+d.yx),uGr)-a),d.x*uE/uAlt*1.0));
    float r=lejos(p).g,m=fb(p*.09+.2),f=fb(p*uGr*.16+.6);
    #ifndef LIVIANO
    float g2=fb(p*uGr*.24+1.),g3=fb((p+vec2(.0022,-.0017)/uE)*uGr*.24+1.);f=mix(f,g2,.35);N=normalize(N+vec3(-.62,.50,0.)*(g2-g3)*2.6);
    #endif
    float seco=clamp(smoothstep(62.,49.,p.y+(m-.5)*9.)+smoothstep(80.,92.,p.x)*smoothstep(66.,58.,p.y),0.,1.);
    vec3 v=mix(vec3(.115,.185,.075),vec3(.30,.27,.115),smoothstep(.30,.68,m*.6+f*.4));v=mix(v,vec3(.58,.43,.27)*(.72+.45*f),seco);
    v=mix(v,vec3(.30,.225,.20)*(.6+.8*f),smoothstep(.34,.62,a+(f-.5)*.2));float ni=smoothstep(.70,.86,a+(f-.5)*.25)*smoothstep(58.,64.,p.y);v=mix(v,vec3(.92,.93,1.04),ni);
    v=mix(v,vec3(.78,.62,.40),exp(-s*pow(uGr,.55)*15.)*.75);
    float lu=max(dot(N,L),0.);
    #ifndef LIVIANO
    vec2 ps=p+L.xy*.11/uE;float so=smoothstep(.02,.16,(alto(ps,costa(ps),uGr)-a)*uAlt/.11-.18);lu*=1.-.6*so;
    #endif
    vec3 q=v*(vec3(.24,.25,.50)*(.55+.45*N.z)+vec3(2.25,1.48,.86)*lu);q+=vec3(.9,.5,.3)*pow(1.-max(dot(N,V),0.),4.)*.12;c=mix(c,q,tierra);
  }
  // una línea de luz recorre la costa, como el filo de un mapa grabado
  c+=vec3(1.1,.74,.34)*exp(-abs(s)/px*1.1)*.30;
  // sombras de nubes que pasan
  float nu=smoothstep(.52,.72,fb(vP.xy*.10+uC*uE*.06+vec2(t*.004,t*.002)));c*=1.-.32*nu;c+=uLuz2*vec3(.55,.34,.12)*.35;
  c=min(c,vec3(3.));
  // la bruma de la noche rodea el mapa y deja leer lo de arriba y lo de abajo
  vec2 w=vS*.5+.5;vec2 b=(w-uZona.xy)/uZona.zw;float g=max(abs(b.x)*.86,abs(b.y));float br=fb(vec2(w.x*.5,w.y*1.1)+vec2(t*.004,-t*.002)),b2=fb(vec2(w.x*1.4,w.y*2.8)-vec2(t*.007,0.));float ni=smoothstep(.86,1.30,g+(br-.5)*.75+(b2-.5)*.22);
  c=mix(c,vec3(.050,.036,.12)+vec3(.26,.17,.36)*b2*b2*smoothstep(1.,.35,ni)*1.3,ni*.97);
  gl_FragColor=vec4(c*uK,1.);}
`;

/* ---------- La ruta: una cinta de luz apoyada en el agua ---------- */

class Ruta extends T.Mesh {
  constructor(u) {
    const g = new T.BufferGeometry, n = (MAX - 1) * N * 2, A = (k, q) => { const a = new T.BufferAttribute(new Float32Array(n * q), q); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }, ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const P = A('aP', 2), D = A('aD', 2), S = A('aS', 3);
    for (let s = 0; s < MAX - 1; s++) for (let i = 0; i < N - 1; i++) { const a = (s * N + i) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setIndex(ix);
    super(g, new T.ShaderMaterial({ ...LUZ, depthTest: false, uniforms: { uT: G.uT, uN: G.uN, uC: u.uC, uE: u.uE, uOff: { value: Array.from({ length: MAX }, () => new T.Vector2) }, uVa: { value: 0 }, uGuia: { value: -1 }, uGuiaK: { value: 0 }, uPulso: { value: -9 }, uTramos: { value: 0 }, uFin: { value: 0 } },
      vertexShader: `attribute vec2 aP,aD;attribute vec3 aS;uniform vec2 uC,uOff[${MAX}];uniform float uE;varying vec3 vS;void main(){vS=aS;int i=int(aS.x+.01);float f=aS.y;vec2 p=(aP+mix(uOff[i],uOff[i+1],f)-uC)*uE;vec2 n=normalize(vec2(-aD.y,aD.x)+1e-6);gl_Position=projectionMatrix*viewMatrix*vec4(p+n*aS.z*.085,.02,1.);}`,
      fragmentShader: RUIDO + `varying vec3 vS;uniform float uVa,uGuia,uGuiaK,uPulso,uTramos,uFin;uniform float uE;uniform float uLa[${MAX}];void main(){float u=vS.x+vS.y;if(vS.x>=uTramos-.5)discard;float y=abs(vS.z);float la=uLa[int(vS.x+.01)]*uE;float x=vS.y*la;
        float ya=smoothstep(.012,-.004,u-uVa);float co=exp(-y*7.)*.95+exp(-y*2.3)*.20;float pt=.55+.45*smoothstep(-.2,.5,sin(x*46.));vec3 c=vec3(1.75,1.10,.40)*co*(mix(pt,1.,uFin*.6)+.25*fl(vec2(x*.12-uT*.10,.3)));
        c+=vec3(1.7,1.4,.9)*exp(-abs(u-uPulso)*5.)*co*3.;vec3 o=c*ya;
        // lo que falta para la próxima: puntos que caminan hacia ella
        float q=fract(x*7.5-uT*.55)-.5;float gu=step(abs(vS.x-uGuia),.4)*(1.-ya)*uGuiaK*smoothstep(.30,.12,length(vec2(q,vS.z*.62)));o+=vec3(1.5,1.15,.62)*gu*.85;gl_FragColor=vec4(o*smoothstep(1.,.75,y),0.);}` }));
    this.material.uniforms.uLa = { value: new Float32Array(MAX) }; Object.assign(this, { P, D, S, tramos: [] }); this.frustumCulled = false; this.renderOrder = 6;
  }
  pon(s, L) {
    this.tramos[s] = L; let la = 0; for (let i = 0; i < N; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(N - 1, i + 1)]; if (i) la += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); for (let k = 0; k < 2; k++) { const j = (s * N + i) * 2 + k; this.P.array.set(L[i], j * 2); this.D.array.set([b[0] - a[0], b[1] - a[1]], j * 2); this.S.array.set([s, i / (N - 1), k * 2 - 1], j * 3); } }
    this.material.uniforms.uLa.value[s] = la; this.P.needsUpdate = this.D.needsUpdate = this.S.needsUpdate = true;
  }
  // dónde está quien viaja, y hacia dónde mira
  en(u) { const s = Math.min(this.tramos.length - 1, Math.max(0, Math.floor(u - 1e-4))), L = this.tramos[s]; if (!L) return null; const f = Math.min(1, Math.max(0, u - s)), x = f * (N - 1), i = Math.min(N - 2, Math.floor(x)), t = x - i, O = this.material.uniforms.uOff.value, a = L[Math.max(0, i - 2)], b = L[Math.min(N - 1, i + 4)]; return { x: L[i][0] + (L[i + 1][0] - L[i][0]) * t + O[s].x + (O[s + 1].x - O[s].x) * f, y: L[i][1] + (L[i + 1][1] - L[i][1]) * t + O[s].y + (O[s + 1].y - O[s].y) * f, rumbo: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
}

class Mapa extends Base {
  constructor(M, anillos, enMundo) {
    super(M); const { esc, s, tl } = this; this.anillos = anillos; Object.assign(s, { vin: .30, brillo: .55, croma: .0008, pulso: -9, luz2: 0, a: 0 }); this.flashC = [1, .92, .76];
    const x0 = -17, y0 = 28, an = 136, al = 88, W = 1024, H = 663, sd = campoDe(anillos, x0, y0, an, al, W, H), si = new Float32Array(W * H);
    for (const [h, ancho, ...pts] of SIERRAS) { const q = []; for (let i = 0; i < pts.length; i += 2) q.push(enMundo(pts[i], pts[i + 1])); const r = ancho * 1.64, R = r * 2.4; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], X0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R - x0) / an * W)), X1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0]) + R - x0) / an * W)), Y0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R - y0) / al * H)), Y1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1]) + R - y0) / al * H)), dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const px = x0 + (x + .5) / W * an - a[0], py = y0 + (y + .5) / H * al - a[1], t = Math.min(1, Math.max(0, (px * dx + py * dy) / l2)), d = Math.hypot(px - dx * t, py - dy * t) / r, k = y * W + x; si[k] = Math.max(si[k], h * Math.exp(-d * d * 1.2)); } } }
    const tG = enTextura([sd, si], W, H); this.u = { uT: G.uT, uN: G.uN, tG: { value: tG }, tL: { value: tG }, uG: { value: new T.Vector4(x0, y0, an, al) }, uL: { value: new T.Vector4(0, 0, 1, 1) }, uC: { value: new T.Vector2(50, 60) }, uE: { value: .03 }, uGr: { value: 1 }, uAlt: { value: .3 }, uLk: { value: 0 }, uInv: { value: new T.Matrix4 }, uZona: { value: new T.Vector4(.5, .5, .5, .5) }, uK: { value: 0 }, uLuz2: { value: 0 } };
    this.tierra = malla(new T.PlaneGeometry(2.3, 2.3, 110, 190), new T.ShaderMaterial({ vertexShader: V_TIERRA, fragmentShader: F_TIERRA, uniforms: this.u, depthTest: false, depthWrite: false })); this.tierra.renderOrder = -10; this.tierra.userData.fondo = .7;
    this.ruta = new Ruta(this.u); esc.add(this.tierra, this.ruta);
    const luz = (c, p) => ({ uLp: { value: new T.Vector3(...p) }, uLc: { value: new T.Vector3(...c) }, uK: { value: 0 }, uEsc: { value: 1 }, uFx: { value: 1 } });
    // los pebeteros: una columna baja con su cuenco de bronce
    const geo = junta([...columna(.34, .085), pieza(cil(.20, .09, .11, 28), { c: [1, .70, .30], m: 1, p: [0, .56, 0] }), pieza(toro(.20, .018), { c: [1, .70, .30], m: 1, p: [0, .615, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.18, .18, .02, 20), { c: [.10, .07, .06], p: [0, .60, 0] })]);
    this.pie = Array.from({ length: MAX }, () => { const g = new T.Group, u = luz([1.9, 1.05, .45], [0, .85, .1]), f = fuego([2.6, 1.05, .32], .46, .72), h = resplandor([2.0, 1.05, .40], 1.9), r = rayo([2.1, 1.5, .65], .75, 3.2); f.position.y = .58; h.position.y = .72; r.position.y = .1; g.add(malla(geo, materialPiedra(u)), h, r, f); for (const x of [f, h, r]) x.material.depthTest = false; g.rotation.x = 1.16; g.visible = false; esc.add(g); return { g, u, f, h, r, on: 0, onM: 0, k: 0, kM: 0, gu: 0, guM: 0, err: 0, errM: 0, pul: 0 }; });
    const ub = luz([1.6, 1.1, .6], [-.3, 1.1, .6]); ub.uK.value = .75; const mb = materialPiedra(ub); mb.side = T.DoubleSide; this.barco = malla(nave(), mb); this.barco.visible = false; this.barco.renderOrder = 7; this.astro = resplandor([2.8, 1.9, .8], .85); this.astro.material.depthTest = false; this.astro.visible = false; this.ub = ub; esc.add(this.barco, this.astro);
    this.estela = new Particulas({ tipo: 'polvo', n: 70, semilla: 4, orden: 8, prof: false, gen: r => ({ p: [(r() - .5) * .12, (r() - .5) * .08, .02], v: [(r() - .5) * .16, (r() - .5) * .12, .02], t0: -r() * 2, vida: 1.2 + r() * .8, tam: .010 + r() * .018 }), arr: .4, bucle: 2, c0: [1.2, .95, .60], c1: [.7, .85, 1.0] }); esc.add(this.estela);
    const chispa = o => new Particulas({ reloj: true, tipo: 'chispa', orden: 21, estira: .02, c0: por(ORO, 1.5), c1: ORO, prof: false, ...o });
    this.soplos = [0, 1].map(i => chispa({ n: 110, semilla: 3 + i, arr: 1.6, grav: [0, -.9, 0], turb: .6, gen: r => ({ p: [(r() - .5) * .08, .16, .1], v: [(r() - .5) * 1.6, .4 + r() * 2.0, .2], t0: r() * .10, vida: .5 + r() * .9, tam: .006 + r() * .010 }) })); this.is = 0; this.t0 = [-99, -99];
    this.an = new Anillo(por(ORO, .7), { tam: 3.4 }); this.an.position.z = .02; esc.add(this.an, ...this.soplos);
    tl.fromTo(s, { pulso: -.4 }, { pulso: MAX + 1, duration: 1.7, ease: 'power1.inOut' }, .1).to(s, { luz2: 1, duration: .5 }, .1).to(s, { luz2: 0, duration: 1.2 }, .6).fromTo(s, { a: 0 }, { a: 1, duration: 1.3, ease: 'none' }, .1); this.golpe(.12, { flash: .10, temblor: 0, onda: .03, zoom: 0, expo: 1.08 }); this.final = 2.2;
    this.va = 1e9; this.k = 0; this.viaje = this.meta = 0; this.barcoK = 0; this.conBarco = true; this.P = []; this.cam3 = { x: 50, y: 60, k: 1 }; this.zona = () => [M.w / 2, M.h / 2, M.w, M.h]; this.hasta = 15; for (const x of ['pointerdown', 'focusin']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 15; });
  }
  // en los equipos lentos, las montañas quedan sin sombra propia
  alLiviano() { const m = this.tierra.material; m.defines = { LIVIANO: 1 }; m.needsUpdate = true; }
  get activa() { return !!this.fin || Math.abs(this.meta - this.viaje) > .01 || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  alMedir() { const { M } = this, z = this.Z = this.zona(); M.cam.setViewOffset(M.w, M.h, M.w / 2 - z[0], M.h / 2 - z[1], M.w, M.h); this.coloca(); }
  coloca() {
    const { M, u, cam3: c, Z } = this, m = M.cam, q = M.reducido ? 0 : 1; u.uC.value.set(c.x, c.y); u.uE.value = M.anchoVista * Z[2] / M.w * c.k / 100; u.uGr.value = c.k; u.uAlt.value = .34 * Math.pow(c.k, .30); u.uZona.value.set(Z[0] / M.w, 1 - Z[1] / M.h, Z[2] / M.w / 2, Z[3] / M.h / 2);
    m.position.set(M.incl.x * .22 * q, -Math.sin(INCLINA) * M.dist + M.incl.y * .16 * q, Math.cos(INCLINA) * M.dist); m.up.set(0, 1, 0); m.lookAt(0, 0, 0); m.updateMatrixWorld(); u.uInv.value.multiplyMatrices(m.matrixWorld, m.projectionMatrixInverse);
  }
  // de mundo a escena
  aca(x, y) { const { uC, uE } = this.u; return [(x - uC.value.x) * uE.value, (y - uC.value.y) * uE.value]; }
  // de mundo a píxeles
  donde(x, y) { const [a, b] = this.aca(x, y), v = this.M.pantalla(new T.Vector3(a, b, 0)); return [v.x * this.M.w, (1 - v.y) * this.M.h]; }
  // el detalle de costa para donde va a quedar la cámara
  detalle(c) {
    const Z = this.Z, a = 100 / c.k, L = a * Math.max(1, Z[3] / Z[2] * 1.35) * 1.5, k = `${c.x.toFixed(1)},${c.y.toFixed(1)},${c.k.toFixed(1)}`; if (k === this.det || c.k < 1.6) { if (c.k < 1.6) this.u.uLk.value = 0; return; } this.det = k;
    const n = 512, x0 = c.x - L / 2, y0 = c.y - L / 2, t = enTextura([campoDe(this.anillos, x0, y0, L, L, n, n)], n, n); this.tL?.dispose(); this.tL = this.u.tL.value = t; this.u.uL.value.set(x0, y0, L, L); this.u.uLk.value = 1;
  }
  cada(t) {
    const { M, s, u, ruta } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = v => q ? 1 - Math.exp(-dt * v) : 1, tr = t - this.va; this.tA = t; this.Z ??= this.zona(); this.coloca(); this.k += (1 - this.k) * va(3); u.uK.value = this.k; u.uLuz2.value = s.luz2;
    const f = this.meta - this.viaje; this.viaje = q ? this.viaje + Math.sign(f) * Math.min(Math.abs(f), dt * Math.min(3, Math.max(.42, Math.abs(f) * 1.5))) : this.meta;
    const ru = ruta.material.uniforms; ru.uVa.value = this.viaje; ru.uTramos.value = ruta.tramos.length; ru.uPulso.value = tr >= 0 && q ? s.pulso : -9; ru.uGuiaK.value += ((this.guia ? 1 : 0) - ru.uGuiaK.value) * va(4); ru.uFin.value = this.hecha ? 1 : 0;
    this.pie.forEach((p, i) => {
      const w = this.P[i]; p.g.visible = !!w; if (!w) return; const [x, y] = this.aca(...w); for (const [a, b, v] of [['on', 'onM', 5], ['k', 'kM', 5], ['gu', 'guM', 4], ['err', 'errM', 12]]) p[a] += (p[b] - p[a]) * va(v); p.pul *= Math.exp(-dt * 2.2);
      const pu = p.pul + (tr >= 0 && q ? Math.exp(-Math.abs(i - s.pulso) * 2.4) * 1.3 : 0), e = .40 * p.k * (1 + pu * .10); p.g.position.set(x + p.err * Math.sin(t * 46) * .03 * q, y, 0); p.g.scale.setScalar(Math.max(.001, e)); p.g.rotation.y = 0;
      const ti = q ? .9 + .1 * Math.sin(t * 9 + i * 2) : 1; p.u.uK.value = p.on * ti * (1 + pu); p.u.uLc.value.set(1.9, 1.05 - p.err * .5, .45); p.u.uEsc.value = e; p.f.material.uniforms.uK.value = p.on * (1 + pu * .6); p.f.scale.setScalar(.5 + .5 * p.on + pu * .25); p.h.material.uniforms.uK.value = p.on * (.36 + pu * .8) * ti + p.gu * (.30 + .14 * Math.sin(t * 3.2)) + p.err * .8; p.h.material.uniforms.uC.value.set(2.0, 1.05 - p.err * .55, .40 - p.err * .2); p.r.material.uniforms.uK.value = p.gu * (.42 + .10 * Math.sin(t * 2.1)) + pu * .35;
    });
    // quien viaja: el barco, o una luz si el viaje no es por mar
    const v = ruta.en(this.viaje), hay = v && this.sale; this.barcoK += ((hay ? 1 : 0) - this.barcoK) * va(5); const b = this.barco, a = this.astro, es = this.estela;
    if (v) {
      const [x, y] = this.aca(v.x, v.y), quieto = Math.abs(f) < .02, mo = q ? Math.min(1, Math.abs(f) * 4) : 0; this.mo = (this.mo ?? 0) + (mo - (this.mo ?? 0)) * va(4); let dr = v.rumbo - (this.rumbo ?? v.rumbo); dr = Math.atan2(Math.sin(dr), Math.cos(dr)); this.rumbo = (this.rumbo ?? v.rumbo) + dr * va(5);
      const arriba = new T.Vector3(0, .62, .78), r = this.rumbo, X = new T.Vector3(Math.cos(r), Math.sin(r), 0); X.addScaledVector(arriba, -X.dot(arriba)).normalize(); const Zz = X.clone().cross(arriba), m4 = new T.Matrix4().makeBasis(X, arriba, Zz); b.quaternion.setFromRotationMatrix(m4); b.rotateX(Math.sin(t * 1.3) * .07 * q); b.rotateZ(Math.sin(t * 1.7) * .045 * q * (1 + this.mo));
      // parado, se corre a un costado para no tapar el fuego
      const lado = (1 - this.mo) * .17; b.position.set(x - Math.cos(r) * lado * 1.3 + .02, y - Math.sin(r) * lado - lado * .55, .02); b.scale.setScalar(Math.max(.001, .43 * this.barcoK)); this.ub.uEsc.value = .43; b.visible = this.conBarco && this.barcoK > .02; a.visible = !this.conBarco && this.barcoK > .02; a.position.set(x, y + .12 + Math.sin(t * 2) * .02 * q, .12); a.material.uniforms.uK.value = this.barcoK * (.8 + .2 * Math.sin(t * 5)) * (quieto ? .55 : 1.2);
      es.visible = this.barcoK > .1 && this.mo > .03; es.position.set(b.position.x - Math.cos(r) * .18, b.position.y - Math.sin(r) * .18, .03); es.material.uniforms.uK.value = this.mo;
    } else b.visible = a.visible = es.visible = false;
    this.an.pone(q * s.a); this.soplos.forEach((p, i) => p.u.uT.value = q ? t - this.t0[i] : -9);
  }
  despues(t) {
    // la fiesta empieza cuando el barco llega
    if (this.espera && Math.abs(this.meta - this.viaje) < .02) { this.espera = false; this.va = this.M.reducido ? t - this.final : t; const l = this.P[this.P.length - 1]; if (l) this.an.position.set(...this.aca(...l), .02); const c = this.choque; this.choque = null; c?.(); }
    if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); }
  }
}

/* Arranca el mapa en `lienzo`. `costas` son los anillos [lon,lat,…] y `enMundo(lon, lat)` los pasa al mundo. */
export async function abrirMapa(lienzo, costas, enMundo) {
  const anillos = costas.map(a => { const r = new Float64Array(a.length); for (let i = 0; i < a.length; i += 2) { const [x, y] = enMundo(a[i], a[i + 1]); r[i] = x; r[i + 1] = y; } return r; });
  const v = await vivir(lienzo, M => new Mapa(M, anillos, enMundo), { inclina: true }), { M, E } = v; let pedido = 0;
  return {
    alCortarse(f) { v.alCortarse(() => { const c = E.choque, g = E.fin; E.choque = E.fin = null; f(); c?.(); g?.(); }); },
    // el recuadro del mapa en la pantalla: centro, ancho y alto en píxeles
    zona(f) { E.zona = f; E.alMedir(); },
    // la cámara: centro en el mundo y cuánto se acerca. `destino`, adónde va a llegar
    camara(c, destino) { E.cam3 = c; if (destino) E.detalle(destino); E.coloca(); },
    donde: (x, y) => E.donde(x, y),
    // otro viaje: sus paradas en el mundo y si va en barco. Traza las rutas de a una para no trabar
    async pon({ paradas, barco, hecho }) {
      const yo = ++pedido; E.ruta.tramos = []; E.viaje = E.meta = hecho ? paradas.length - 1 : 0; E.va = 1e9; E.sale = false; E.barcoK = 0; E.rumbo = undefined; E.conBarco = barco; E.hecha = hecho; E.pie.forEach((p, i) => { p.k = 0; p.kM = i < paradas.length ? 1 : 0; p.on = p.onM = 0; p.gu = p.guM = 0; });
      for (let i = 1; i < paradas.length; i++) { E.ruta.pon(i - 1, alisa(barco ? porMar(anillos, paradas[i - 1], paradas[i]) : arco(paradas[i - 1], paradas[i]))); await new Promise(ok => setTimeout(ok)); if (yo !== pedido) return; }
    },
    // dónde se dibujan las paradas (pueden estar apenas corridas) respecto del lugar real
    paradas(P, reales) { E.P = P; P.forEach((p, i) => { if (i < MAX) E.ruta.material.uniforms.uOff.value[i].set(p[0] - reales[i][0], p[1] - reales[i][1]); }); },
    muestra({ paso, error, pista, guia, completo }) { E.sale = paso > 0; E.meta = Math.max(0, paso - 1); E.guia = guia && paso > 0; E.ruta.material.uniforms.uGuia.value = paso - 1; E.hecha = completo; E.pie.forEach((p, i) => { p.onM = i < paso ? 1 : 0; p.guM = pista && i === paso ? 1 : 0; p.errM = error === 'e' + i ? 1 : 0; }); },
    toca(i) { E.pie[i].pul = 1; const w = E.P[i], j = E.is++ % 2; if (w) { E.soplos[j].position.set(...E.aca(...w), 0); E.t0[j] = v.t; } },
    completa(alLlegar) { E.choque = alLlegar; E.espera = true; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) { E.viaje = E.meta; if (E.va < 1e8) E.va = Math.min(E.va, v.t - E.final); } },
    prueba: v,
  };
}
