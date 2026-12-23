/* Piezas para construir lugares en 3D sin modelos descargados: se arman con
   formas simples y se juntan en una sola malla por lugar, que es lo que hace
   que la portada ande liviana en el celular. */
import { T, G, RUIDO, PENDIENTE } from './motor.js';
import { AMBIENTE } from './carta.js';
import { LUZ } from './efectos.js';

export const caja = (w, h, d) => new T.BoxGeometry(w, h, d);
export const cil = (r1, r2, h, lados = 24) => new T.CylinderGeometry(r1, r2, h, lados);
export const toro = (r, g, lados = 48) => new T.TorusGeometry(r, g, 8, lados);
export const bola = (r, n = 3) => new T.IcosahedronGeometry(r, n);

const M4 = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));

/* Una pieza: forma + color + metal (1 metal, 2 agua) + brillo propio + lugar. */
export function pieza(g, { c = [.5, .48, .5], m = 0, e = 0, ...lugar } = {}) { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(M4(lugar)); return { g: q, c, m, e }; }
// mueve un conjunto ya armado
export function mueve(piezas, lugar) { const m = M4(lugar); piezas.forEach(x => x.g.applyMatrix4(m)); return piezas; }
export function junta(piezas) {
  const n = piezas.reduce((s, x) => s + x.g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), X = new Float32Array(n * 2); let k = 0;
  for (const { g, c, m, e } of piezas) {
    const q = g.attributes.position.count; P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3);
    for (let i = 0; i < q; i++) { for (let j = 0; j < 3; j++) C[(k + i) * 3 + j] = c.length > 3 ? c[i * 3 + j] : c[j]; X[(k + i) * 2] = m; X[(k + i) * 2 + 1] = e; } k += q; g.dispose();
  }
  const g = new T.BufferGeometry, A = T.BufferAttribute; g.setAttribute('position', new A(P, 3)); g.setAttribute('normal', new A(N, 3)); g.setAttribute('aC', new A(C, 3)); g.setAttribute('aX', new A(X, 2)); return g;
}

// ruido suave en tres dimensiones, entre -1 y 1
const azarDe = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y, z) {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - a), v = f(y - b), w = f(z - c), l = (p, q, k) => p + (q - p) * k, h = (i, j, k) => azarDe(a + i, b + j, c + k);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
const capas = (x, y, z) => ruido(x, y, z) * .6 + ruido(x * 2.1, y * 2.1, z * 2.1) * .28 + ruido(x * 4.3, y * 4.3, z * 4.3) * .14;

/* Isla flotante de radio 1: arriba plana y con musgo, abajo una raíz de roca. */
export function isla({ semilla = 1, hondo = 1.5, pasto = [.13, .20, .12], piedra = [.30, .27, .35], hoyo = 0, detalle = 15 } = {}) {
  const g = new T.IcosahedronGeometry(1, detalle), P = g.attributes.position, n = P.count, N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = semilla * 17.3, suma = new Map, clave = [];
  for (let i = 0; i < n; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); clave[i] = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
    const h = Math.hypot(x, z) || 1e-5, dx = x / h, dz = z / h, orilla = 1 + .17 * capas(dx * 1.4 + S, 0, dz * 1.4);
    if (y >= 0) { const q = Math.min(1, Math.acos(Math.min(1, y)) / (Math.PI / 2)), r = q * orilla; x = dx * r; z = dz * r; y = .035 * capas(x * 3 + S, 1, z * 3) * (1 - hoyo) - .09 * q ** 7 - hoyo * .12 * (1 - q ** 8); }
    else { const k = -y, r = (1 - k) ** .62 * orilla * (1 + .55 * k * capas(dx * 2.2 + S, k * 3, dz * 2.2)); x = dx * r; z = dz * r; y = -.09 - hondo * k ** 1.15 * (1 + .55 * capas(x * 2.4 + S, 5, z * 2.4)); }
    P.setXYZ(i, x, y, z);
  }
  // normales suaves: se promedian las de las caras que comparten el punto
  const a = new T.Vector3, b = new T.Vector3, c = new T.Vector3;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); b.sub(a); c.sub(a); b.cross(c); for (let j = 0; j < 3; j++) { const s = suma.get(clave[i + j]); if (s) s.add(b); else suma.set(clave[i + j], b.clone()); } }
  for (let i = 0; i < n; i++) {
    a.copy(suma.get(clave[i])).normalize(); N.set([a.x, a.y, a.z], i * 3);
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), v = Math.min(1, Math.max(0, (a.y - .55 + .35 * capas(x * 4 + S, y * 4, z * 4)) * 4)), q = .75 + .45 * capas(x * 3, y * 6 + S, z * 3) + .25; for (let j = 0; j < 3; j++) C[i * 3 + j] = (piedra[j] * (1 - v) + pasto[j] * v) * q * (y < -.1 ? Math.max(.45, 1 + y * .35) : 1);
  }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return { g, c: C, m: 0, e: 0 };
}

const MARMOL = [.74, .70, .68];
export function columna(h, r, { c = MARMOL, rota = 1 } = {}) {
  const f = new T.CylinderGeometry(r * .84, r, h * rota, 32, 6), P = f.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = Math.hypot(x, z); if (q < r * .5) continue; const k = 1 - .09 * (Math.round(Math.atan2(z, x) / (Math.PI / 16)) & 1); P.setX(i, x * k); P.setZ(i, z * k); if (rota < 1 && P.getY(i) > h * rota * .49) P.setY(i, P.getY(i) + ruido(x * 30, 1, z * 30) * r * .7); }
  f.computeVertexNormals(); const L = [pieza(caja(r * 2.7, r * .5, r * 2.7), { c, p: [0, r * .25, 0] }), pieza(cil(r * 1.05, r * 1.25, r * .4), { c, p: [0, r * .7, 0] }), pieza(f, { c, p: [0, r * .9 + h * rota / 2, 0] })];
  if (rota === 1) L.push(pieza(cil(r * 1.35, r * .85, r * .6), { c, p: [0, r * 1.2 + h, 0] }), pieza(caja(r * 2.9, r * .5, r * 2.9), { c, p: [0, r * 1.75 + h, 0] }));
  return L;
}
export function cipres(h, x, z, y = 0, s = 1) {
  const g = new T.ConeGeometry(h * .15, h, 12, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = (1 + .5 * ruido(a * 26 / h + s * 9, b * 14 / h, c * 26 / h)) * (b < -h * .42 ? .55 : 1); P.setX(i, a * k); P.setZ(i, c * k); }
  g.computeVertexNormals(); return [pieza(g, { c: [.07, .13, .10], p: [x, y + h * .56, z] }), pieza(cil(h * .02, h * .03, h * .16, 6), { c: [.16, .11, .08], p: [x, y + h * .06, z] })];
}
// escalera cónica de `n` escalones, redonda o cuadrada
export const escalones = (n, r, alto, { c = MARMOL, w, d } = {}) => Array.from({ length: n }, (_, i) => { const k = 1 - i * .075; return pieza(w ? caja(w * (1 + (n - 1 - i) * .09), alto, d * (1 + (n - 1 - i) * .09)) : cil(r * k, r * k, alto, 48), { c, p: [0, alto * (i + .5), 0] }); });

// Nave griega: casco largo, espolón de bronce y ojo en la proa, popa alta que se curva hacia adentro
export function nave() {
  const g = new T.BoxGeometry(1, .16, .24, 28, 5, 6), P = g.attributes.position, MAD = [.30, .17, .10], ORO = [1, .70, .30], BRONCE = [.80, .50, .28]; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * 2, y = P.getY(i) / .16 + .5, z = P.getZ(i), k = Math.max(0, 1 - Math.abs(x) ** 3); P.setXYZ(i, x * .54, y * .15 + (x < 0 ? (-x) ** 3 * .20 : x ** 5 * .07), z * (.08 + .92 * k) * (.35 + .65 * y)); } g.computeVertexNormals();
  const tubo = (p, r, o) => pieza(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v => new T.Vector3(...v))), 16, r, 8), o), B = [pieza(g, { c: MAD }), tubo([[-.52, .30, 0], [-.62, .44, 0], [-.58, .58, 0], [-.46, .60, 0]], .017, { c: ORO, m: 1 }), tubo([[-.52, .28, .02], [-.58, .42, .03], [-.53, .51, .04], [-.44, .51, .05]], .010, { c: ORO, m: 1 }), tubo([[-.52, .28, -.02], [-.58, .42, -.03], [-.53, .51, -.04], [-.44, .51, -.05]], .010, { c: ORO, m: 1 }), tubo([[.53, .16, 0], [.57, .27, 0], [.55, .36, 0]], .017, { c: MAD }), pieza(new T.ConeGeometry(.035, .20, 10), { c: BRONCE, m: 1, p: [.62, .045, 0], r: [0, 0, -Math.PI / 2] }), pieza(cil(.011, .017, .86, 8), { c: MAD, p: [0, .50, 0] }), pieza(cil(.010, .010, .70, 8), { c: MAD, p: [0, .88, 0], r: [Math.PI / 2, 0, 0] })];
  for (const s of [-1, 1]) { B.push(pieza(bola(.026, 2), { c: [.95, .92, .85], p: [.45, .135, s * .040], s: [1.3, .8, .5], r: [0, s * .3, 0] }), pieza(bola(.012, 1), { c: [.05, .12, .30], p: [.455, .135, s * .054] })); for (let i = 0; i < 9; i++) B.push(pieza(cil(.005, .005, .30, 5), { c: [.42, .28, .17], p: [-.30 + i * .075, .06, s * .175], r: [s * .95, 0, 0] })); }
  const vg = new T.PlaneGeometry(.66, .50, 20, 20), Q = vg.attributes.position, cs = []; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i); Q.setXYZ(i, .17 * (1 - (x / .33) ** 2) * (1 - (y / .30) ** 2 * .8), y, x * (1 - (.25 - y) * .14)); } const vela = vg.toNonIndexed(); vela.computeVertexNormals();
  const V = vela.attributes.position; for (let i = 0; i < V.count; i += 3) { const y = (V.getY(i) + V.getY(i + 1) + V.getY(i + 2)) / 3, r = y > -.20 && y < -.15; for (let j = 0; j < 3; j++) cs.push(...(r ? [.14, .30, .50] : [.98, .92, .80])); }
  B.push({ g: vela.translate(.02, .62, 0), c: cs, m: 0, e: .10 });
  return junta(B);
}

/* ---------- El material: piedra, pasto, metal, agua y luz propia en uno solo ---------- */
const V_PIEDRA = `attribute vec3 aC;attribute vec2 aX;varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;void main(){vL=position;vN=normal;vC=aC;vX=aX;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNw=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const F_PIEDRA = `#define PEND ${PENDIENTE.toFixed(1)}\n` + RUIDO + AMBIENTE + /* glsl */`
varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;uniform vec3 uLp,uLc;uniform float uK,uEsc,uFx,uLuna,uGris;
uniform sampler2D uNP;uniform mat4 modelMatrix;
// altura (x) y hacia dónde sube (yzw), en una sola lectura por lado: el relieve sale liso, sin medirlo entre puntos vecinos de la pantalla
vec4 tri(vec3 p,vec3 w){vec3 a=texture2D(uNP,p.zy).rgb,b=texture2D(uNP,p.xz).rgb,c=texture2D(uNP,p.xy).rgb;a.gb=(a.gb-.50196)*PEND;b.gb=(b.gb-.50196)*PEND;c.gb=(c.gb-.50196)*PEND;
  return vec4(a.r*w.x+b.r*w.y+c.r*w.z,b.g*w.y+c.g*w.z,a.b*w.x+c.b*w.z,a.g*w.x+b.b*w.y);}
void main(){
  vec3 N=normalize(vNw),V=normalize(cameraPosition-vW),w=abs(normalize(vN));w=w*w;w/=w.x+w.y+w.z;
  float ag=step(1.5,vX.x),me=step(.5,vX.x)*(1.-ag);
  vec4 h1=tri(vL*.55,w),h2=tri(vL*2.1,w);float h=h1.x*.7+h2.x*.3;if(ag>.5)h=fb(vL.xz*.8+uT*vec2(.02,.013))*.6+fb(vL.xz*1.9-uT*vec2(.03,.02))*.4;
  mat3 M=mat3(modelMatrix);vec3 g=M*(h1.yzw*.385+h2.yzw*(.63-.5*me))/dot(M[0],M[0]);g-=N*dot(g,N);if(ag<.5)N=normalize(N-g*uEsc*mix(.085-.04*smoothstep(.45,.70,vC.g),.03,me));
  else{vec2 q=vL.xz*.55,e=vec2(.012,0.);vec2 v=uT*vec2(.010,.007);
#define OLA(p) (fb((p)+v)+fb((p)*1.7-v*1.6+.4)*.6)
  float o=OLA(q);N=normalize(N+vec3(o-OLA(q+e.xy),0.,o-OLA(q+e.yx))*7.);}
  float cl=smoothstep(.45,.70,vC.g);vec3 al=vC*mix(.42+1.05*h,.82+.32*h,cl);
  vec3 l=uLp-vL;float r=dot(l,l);l/=sqrt(r+1e-4);vec3 nl=normalize(vN+(N-normalize(vNw))*.8);float pt=max(0.,dot(nl,l)*.75+.25)/(1.+r*2.6)*uK;
  float lu=max(0.,dot(N,normalize(vec3(-.52,.62,.42))));float cielo=N.y*.5+.5;
  vec3 c=al*(mix(vec3(.045,.030,.095),vec3(.17,.17,.34),cielo)+vec3(.62,.70,1.05)*lu*.95*uLuna+uLc*pt*2.3);
  c+=vec3(.36,.40,.85)*pow(1.-max(dot(N,V),0.),3.5)*.34*(.4+.6*cielo);
  if(me>.5){c=metalico(N,V,vC,.85)*.62+al*uLc*pt*2.6+vC*pow(max(0.,dot(reflect(-V,N),normalize(mat3(1.)*l))),12.)*uLc*uK*.8;c=mix(c,.85+.75*(1.-exp(-(c-.85)*.9)),step(vec3(.85),c));} // el metal brilla sin quemarse
  if(ag>.5){vec3 R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),3.);c=mix(vec3(.012,.085,.16),vec3(.20,.27,.55),f)*(.8+.6*h)+vC*pt*2.+uLc*uK*pow(max(0.,dot(R,normalize(uLp-vL))),40.)*1.1+vec3(.8,.9,1.2)*pow(max(0.,dot(R,normalize(vec3(-.4,.7,.5)))),50.);}
  c+=vC*vX.y*(.22+uK*1.5);
  // la bruma de abajo se come la raíz de la isla
  c=mix(c,vec3(.17,.12,.30),smoothstep(-.35,-1.55,vL.y)*.72);
  c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(1.85,1.88,2.15)+.022,uGris);
  gl_FragColor=vec4(c*uFx,1.);}
`;
const V_PLANO = `varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const V_CARTEL = `varying vec2 vP;uniform vec2 uTa;void main(){vP=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float e=length(modelMatrix[1].xyz);c.xy+=vec2(position.x,position.y)*uTa*e;gl_Position=projectionMatrix*c;}`;
// `uniforms` propios: uLp y uLc (dónde está la luz del lugar y de qué color), uK (cuánta), uEsc (tamaño), uFx (fundido) uLuna (la luz de afuera) y uGris (1: todavía en construcción)
export const materialPiedra = u => new T.ShaderMaterial({ vertexShader: V_PIEDRA, fragmentShader: F_PIEDRA, uniforms: { uT: G.uT, uN: G.uN, uNP: G.uNP, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, uLuna: { value: 1 }, uGris: { value: 0 }, ...u } });
export const malla = (g, m) => { const q = new T.Mesh(g, m); q.frustumCulled = false; return q; };

/* ---------- Luces: siempre de frente a la cámara, paradas sobre su base ---------- */
export const plano = (frag, u, extra, vert = V_PLANO) => new T.ShaderMaterial({ vertexShader: vert, fragmentShader: RUIDO + 'varying vec2 vP;' + frag, uniforms: { uT: G.uT, uN: G.uN, uK: { value: 1 }, ...u }, ...LUZ, ...extra });
export const cartel = (frag, c, w, h, y = 0) => { const g = new T.PlaneGeometry(1, 1); g.translate(0, y, 0); const m = new T.Mesh(g, plano('uniform vec3 uC;uniform float uK;' + frag, { uC: { value: new T.Vector3(...c) }, uTa: { value: new T.Vector2(w, h) } }, {}, V_CARTEL)); m.frustumCulled = false; m.renderOrder = 12; return m; };
export const resplandor = (c, t) => cartel(`void main(){float r=length(vP)*2.;gl_FragColor=vec4(uC*uK*(exp(-r*5.)*.55+exp(-r*18.)*.9)*smoothstep(1.,.6,r),0.);}`, c, t, t);
export const rayo = (c, w, h) => cartel(`void main(){float y=vP.y+.0;float x=abs(vP.x)*2.;float n=fb(vec2(vP.x*.6+uT*.01,y*.25-uT*.05));float k=exp(-x*x*(9.+y*6.))*(.35+n)+exp(-x*24.)*.7;gl_FragColor=vec4(uC*uK*k*smoothstep(0.,.05,y)*pow(1.-y,1.5),0.);}`, c, w, h, .5);
export const fuego = (c, w, h) => cartel(`void main(){float y=vP.y;float n=fb(vec2(vP.x*.5,y*.35-uT*.42))-.5,m=fb(vec2(vP.x*1.3+.4,y*.8-uT*.75))-.5;float x=vP.x*2.+(n*1.5+m*.7)*y*1.3;float an=mix(.62,.0,pow(y,.75))*smoothstep(-.02,.16,y);float k=smoothstep(an,an*.25,abs(x))*smoothstep(1.,.35,y+m*.5);gl_FragColor=vec4((uC*k+vec3(1.,.85,.5)*pow(k,3.)*(1.-y)*1.6)*uK,0.);}`, c, w, h, .5);
