/* El Viaje al Mictlán: el camino suspendido sobre el abismo, sus cinco peligros y la
   llegada ante Mictlantecuhtli. No decide nada: el módulo le pasa el tablero, el turno
   y las marcas, y las reglas (mictlan-reglas.js) le dicen dónde está cada peligro.

   La casilla (x, y) está en el mundo en X = x - 2, Z = -y. `tv` es el turno que se ve:
   corre suave de un turno al otro, y para atrás cuando se deshace un paso. */
import { T, G, azar } from './motor.js';
import { Base, vivir, paso, mezcla } from './base.js';
import { Particulas, Humo, Fondo, Anillo } from './efectos.js';
import { traeLugar, mallaLugar, juego } from './islas-listas.js';
import { caja, cil, toro, bola, pieza, mueve, junta, ruido, materialPiedra, malla, resplandor, rayo, fuego } from './formas.js';

const TAU = Math.PI * 2, ANCHO = 5, ALTO = 8, ORO = [1, .70, .30], TURQ = [.10, .52, .50], HUESO = [.96, .86, .66], BERMEJO = [.70, .25, .11], NARANJA = [1.0, .42, .06], NEGRO = [.05, .05, .07], ROJO = [.62, .12, .07];
const por = (a, k) => a.map(x => x * k), curva = p => new T.CatmullRomCurve3(p.map(v => new T.Vector3(...v)));
const tubo = (p, r, o, n = 14, lados = 8) => pieza(new T.TubeGeometry(curva(p), n, r, lados), o);
const torno = (pts, lados = 32) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), lados);

const F_ABISMO = /* glsl */`uniform float uK,uRio,uFinal,uCor[8];
vec3 niebla(vec3 d){
  // hacia abajo: capas de bruma turquesa y, muy lejos, las luces de otras ofrendas
  float h=max(.06,-d.y);vec2 p=cameraPosition.xz+d.xz/h*(cameraPosition.y+4.);float n=fb(p*.021+uT*vec2(.0016,.0022)),m=fb(p*.053-uT*vec2(.003,.0012)+n*.3),g=fb(p*.13+n*.5+uT*.004);
  float v=smoothstep(.30,.72,n*.55+m*.35+g*.12);vec3 c=mix(vec3(.004,.020,.040),vec3(.018,.20,.235),v);c+=vec3(.05,.34,.33)*pow(v,4.)*.75;c+=vec3(.42,.15,.05)*smoothstep(.55,.82,fb(p*.017+4.3))*(1.-v)*.42;
  vec2 q=p*.42,i=floor(q);float s=hash(i);vec2 u=fract(q)-.5-(vec2(hash(i+7.),hash(i+13.))-.5)*.6;c+=vec3(1.6,.70,.18)*step(.86,s)*(exp(-dot(u,u)*260.)+.10*exp(-dot(u,u)*24.))*(.65+.35*sin(uT*(1.+s*2.)+s*50.))*(1.-v*.7);
  return c;}
vec3 fondo(vec3 d){
  float h=max(0.,d.y);float n=fb(vec2(d.x*.45+uT*.002,h*.9)),m=fb(vec2(d.x*1.1-uT*.003,h*2.2+.4));vec3 c=mix(vec3(.030,.26,.28),vec3(.006,.030,.065),smoothstep(-.05,.62,h+(n-.5)*.5));
  c+=vec3(.10,.46,.42)*smoothstep(.50,.80,m)*exp(-h*3.)*.5;c+=vec3(1.10,.44,.10)*exp(-pow(length(vec2(d.x*.95,(h-.10)*1.05))*2.9,2.))*.62*uFinal*(.55+.7*n);
  vec2 e=vec2(d.x/max(.2,-d.z),d.y)*70.;float s=step(.980,hash(floor(e)));c+=vec3(.75,1.,.95)*s*smoothstep(.30,0.,length(fract(e)-.5))*smoothstep(.10,.5,h)*(.5+.5*sin(uT*1.4+hash(floor(e)+3.)*300.));return c;}
// el río: seis ondas y vetas de espuma que corren para donde va cada fila
vec3 rio(vec3 d,vec3 c0){
  float t=(-.10-cameraPosition.y)/d.y;vec3 p=cameraPosition+d*t;float y=-p.z,f=floor(y+.5);float dentro=smoothstep(1.42,1.62,y+(fb(p.xz*.3)-.5)*.12)*smoothstep(6.62,6.42,y+(fb(p.xz*.3+.4)-.5)*.12);
  int i=int(clamp(f,0.,7.));float c=uCor[i],b=y+.5-f,cos_=max(b<.5&&i>0?abs(c-uCor[i-1])*smoothstep(.20,0.,b):0.,b>.5&&i<7?abs(c-uCor[i+1])*smoothstep(.80,1.,b):0.);
  float s=c*uT*.62;vec2 q=vec2(p.x-s,p.z);float a=fb(q*vec2(.11,.27)),e=fb(q*vec2(.23,.55)+a*.5),g=fb(vec2(p.x-s*1.5,p.z)*vec2(.37,1.05)+.3);
  vec3 n=normalize(vec3((e-.5)*.7,1.,(a-.5)*.9+(g-.5)*.5));vec3 r=reflect(d,n);r.y=abs(r.y);float fr=.05+.8*pow(1.-max(0.,dot(-d,n)),4.);
  vec3 w=mix(vec3(.006,.085,.115),vec3(.03,.40,.40),smoothstep(.32,.70,a*.6+e*.4));w=mix(w,vec3(.03,.26,.28),fr);w+=vec3(.9,.95,.80)*pow(max(0.,dot(normalize(r),normalize(vec3(-.3,.75,-.5)))),50.)*.7;
  // vetas y puntas de flecha: se lee la corriente aun con el juego quieto
  float ve=smoothstep(.60,.78,g*.6+e*.42);w+=vec3(.55,.85,.80)*ve*.42;
  vec2 k=vec2(fract((p.x-s)*.5)*2.-1.,(fract(y+.5)-.5)*2.);float fl=abs(k.x*sign(c)*.9+abs(k.y)*.75-.25);w+=vec3(.55,.95,.90)*smoothstep(.13,.03,fl)*smoothstep(.72,.45,abs(k.y))*abs(c)*.50*smoothstep(3.4,2.6,abs(p.x));
  w=mix(w,vec3(.16,.46,.45)*(.7+e*.7),min(1.,cos_)*.75);
  float or=max(smoothstep(1.9,1.5,y),smoothstep(6.1,6.6,y));w+=vec3(.6,.75,.70)*or*smoothstep(.40,.65,e)*.5;
  return mix(c0,w,dentro*smoothstep(13.,6.,abs(p.x))*uRio);}
void main(){vec3 d=normalize(vR),c=mix(niebla(d),fondo(d),smoothstep(-.10,.0,d.y));if(uRio>0.&&d.y<-.02)c=rio(d,c);gl_FragColor=vec4(c*uK,1.);}`;

/* Las marcas sobre las casillas: rojo donde va a haber peligro, dorado donde se puede
   pisar, huella donde conviene y la luz del peligro que está pasando ahora. */
const F_MARCAS = /* glsl */`varying vec2 vC;uniform sampler2D tM;uniform float uT,uK;uniform vec3 uAhora;
void main(){vec2 i=floor(vC),u=abs(fract(vC)-.5);vec4 m=texelFetch(tM,ivec2(i),0);float b=max(u.x,u.y),px=fwidth(vC.y)*1.3+.008;
  float r=length(max(u-.30,0.))+min(max(u.x-.30,u.y-.30),0.);float marco=smoothstep(px,0.,abs(r-.125)),den=smoothstep(.125,.105,r),es=smoothstep(.12,.30,min(u.x,u.y));
  float raya=smoothstep(.40,.60,abs(fract((vC.x+vC.y)*2.5-uT*.25)-.5)*2.);
  vec4 c=vec4(0.);float la=.80+.20*sin(uT*4.);
  c+=vec4(vec3(1.9,.30,.10)*(marco*.95+den*(.05+.15*raya)),marco*.6+den*.22)*m.r*la;
  c+=vec4(vec3(1.7,1.15,.45)*marco*es,marco*es*.5)*m.g*(1.-m.b);
  float pu=.5+.5*sin(uT*5.);c+=vec4(vec3(2.1,1.35,.42)*(marco+den*.22*(1.+pu)+smoothstep(.05,0.,abs(r-.02+pu*.12))*.35),marco*.6)*m.b;
  c+=vec4(uAhora*(den*(.30+.25*raya)+marco*.5),den*.15)*m.a;gl_FragColor=c*uK;}`;

/* ---------- Piezas ---------- */

const suave = g => { g.computeVertexNormals(); return g; };
// un bloque de piedra de cantos gastados, centrado en x y z, con la tapa en y = 0
function bloque(w, h, d, S, { n = 6, r = .07, baja = 1, afina = .0 } = {}) {
  const g = new T.BoxGeometry(w, h, d, n, Math.max(2, Math.round(n * .7)), n), P = g.attributes.position, m = new T.Vector3, q = new T.Vector3;
  for (let i = 0; i < P.count; i++) {
    m.fromBufferAttribute(P, i); q.set(Math.sign(m.x) * Math.max(0, Math.abs(m.x) - w / 2 + r), Math.sign(m.y) * Math.max(0, Math.abs(m.y) - h / 2 + r), Math.sign(m.z) * Math.max(0, Math.abs(m.z) - d / 2 + r)); const l = q.length(); if (l > r) m.sub(q).add(q.multiplyScalar(r / l));
    const k = (h / 2 - m.y) / h, f = 1 - afina * k * k; m.x *= f; m.z *= f; const e = .018 + .07 * k * baja; m.x += ruido(m.x * 3 + S, m.y * 3, m.z * 3) * e; m.z += ruido(m.x * 3, m.y * 3 + S, m.z * 3) * e; m.y += ruido(m.x * 2.6 + S, S, m.z * 2.6) * .014 + (k > .5 ? ruido(m.x * 4 + S, 3, m.z * 4) * .16 * baja : 0); P.setXYZ(i, m.x, m.y - h / 2, m.z);
  }
  return suave(g);
}
// la greca escalonada, tallada y con un hilo de luz
function greca(x, z, e, giro, brillo) { const t = .035 * e, L = [[0, 0, 8, 1], [7, 1, 1, 6], [2, 6, 6, 1], [2, 3, 1, 4], [3, 3, 2, 1]].map(([a, b, w, h]) => pieza(caja(w * t, .012, h * t), { c: TURQ, e: brillo, p: [(a + w / 2 - 4) * t, .006, (b + h / 2 - 3.5) * t] })); return mueve(L, { p: [x, 0, z], r: [0, giro, 0] }); }
function losa(x, y, S) {
  const v = .82 + .36 * azar(S * 91 + 7)(), L = [pieza(bloque(.95, .62, .95, S * 3.7, { afina: .35 }), { c: [.40 * v, .48 * v, .47 * v], p: [0, -.01 - .03 * azar(S * 17)(), 0] })];
  if (S % 3 === 0) L.push(...greca(0, 0, 1.15, Math.floor(S / 3) % 4 * Math.PI / 2, .22)); return mueve(L, { p: [x - 2, 0, -y] });
}
// piedra de reparo: una estela baja con un rostro geométrico tallado
function estela(x, y, S, agua) {
  const a = azar(S * 7 + 3), L = [pieza(bloque(.78, .80 + a() * .16, .62, S * 2.3, { r: .14, baja: .35 }), { c: agua ? [.42, .44, .44] : [.66, .50, .36], p: [0, agua ? .48 : .74, 0], r: [0, (a() - .5) * .3, 0] })];
  if (!agua) L.push(pieza(bloque(.92, .22, .84, S + 5, { r: .06, baja: .2 }), { c: [.52, .40, .30], p: [0, .14, 0] }), ...[-1, 1].map(k => pieza(caja(.15, .07, .05), { c: [.12, .08, .06], p: [k * .16, .50, .30] })), pieza(caja(.34, .06, .05), { c: [.12, .08, .06], p: [0, .30, .315] }), pieza(caja(.07, .16, .06), { c: [.60, .45, .32], p: [0, .42, .32] }), pieza(caja(.56, .07, .06), { c: TURQ, e: .16, p: [0, .63, .29] })); else L.push(pieza(bola(.40, 3), { c: [.20, .27, .28], p: [.05, -.06, .02], s: [1.2, .55, 1.05] }));
  return mueve(L, { p: [x - 2, 0, -y] });
}
function ladera(S) {
  // una tajada de montaña: el diente queda en x = 0 y la masa crece hacia -x
  const w = 6, g = new T.BoxGeometry(w, 1, .99, 22, 4, 6), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = .5 - P.getX(i) / w, y = P.getY(i) + .5, z = P.getZ(i), x = -u * w, q = Math.abs(z) / .495;
    // una cadena de picos con el filo al medio: alta, pero sin tapar la fila de atrás
    const pico = .34 + .62 * Math.abs(((x * .83 + S * .37) % 1 + 1) % 1 - .5) * 1.6 + .20 * ruido(x * 2.4 + S, 1, 4), h = Math.max(.10, pico * Math.pow(Math.max(0, 1 - q), .85) + .12 + .20 * ruido(x * 3.2 + S, 2, z * 6) * (1 - q * q)), f = u < .5 / 22 ? -.06 - .30 * y * y + .10 * ruido(y * 6 + S, z * 6, 1) : 0;
    P.setXYZ(i, x + f + ruido(y * 4 + S, z * 6, x * 3) * .13, y * (h + .60) - .60, z);
  }
  const p = suave(g.toNonIndexed()), Q = p.attributes.position, C = []; for (let i = 0; i < Q.count; i++) { const y = Q.getY(i), v = .75 + .35 * ruido(Q.getX(i) * 2 + S, y * 7, Q.getZ(i) * 2), b = Math.max(0, 1 - Math.abs((y * 3.2 + 10) % 1 - .5) * 6); const al = paso(.42, .74, y); C.push(mezcla((.50 - .16 * b) * v, .98, al), mezcla((.36 + .10 * b) * v, .80, al), mezcla((.32 + .12 * b) * v, .56, al)); } return { g: p, c: C, m: 0, e: 0 };
}

/* El perro bermejo, mirando al fondo (-z). Se arma en partes para que camine. */
function perro(mat, c = BERMEJO, hilo = 1) {
  const g = new T.Group, cu = new T.Group, cl = c.map(x => Math.min(1, x * 1.35 + .03)), pone = (L, p, a = cu) => { const m = malla(junta(L), mat); m.position.set(...p); a.add(m); return m; }; g.add(cu);
  pone([pieza(bola(.115, 3), { c, p: [0, .30, -.13], s: [.92, 1.08, 1.15] }), pieza(bola(.095, 3), { c, p: [0, .30, .03], s: [.85, .95, 1.5] }), pieza(bola(.100, 3), { c, p: [0, .30, .17], s: [.92, 1.0, 1.05] }), pieza(bola(.07, 3), { c: cl, p: [0, .245, -.15], s: [.8, .9, 1.1] }), tubo([[0, .34, -.18], [0, .42, -.23], [0, .50, -.27]], .062, { c }), ...(hilo ? [pieza(toro(.070, .016, 28), { c: [.95, .92, .84], p: [0, .40, -.225], r: [1.15, 0, 0] }), pieza(bola(.028, 2), { c: [.95, .92, .84], p: [0, .335, -.285] })] : [])], [0, 0, 0]);
  const ca = new T.Group; ca.position.set(0, .50, -.27); cu.add(ca); const o = []; for (const s of [-1, 1]) { const k = new T.ConeGeometry(.048, .17, 10); k.scale(1, 1, .45); o.push(pieza(k, { c, p: [s * .062, .115, .035], r: [.12, s * -.3, s * -.24] }), pieza(bola(.0165, 2), { c: NEGRO, p: [s * .050, .035, -.080] }), pieza(bola(.006, 1), { c: [2, 1.7, 1.2], e: .8, p: [s * .052, .042, -.094] })); }
  pone([pieza(bola(.088, 3), { c, s: [.95, .92, 1.05] }), pieza(bola(.052, 3), { c: cl, p: [0, -.022, -.105], s: [.82, .74, 1.35] }), pieza(bola(.020, 2), { c: NEGRO, p: [0, -.005, -.172] }), ...o], [0, 0, 0], ca);
  const pa = [[-.065, -.15], [.065, -.15], [-.065, .18], [.065, .18]].map(([x, z]) => pone([tubo([[0, 0, 0], [0, -.11, z > 0 ? .035 : .0], [0, -.235, 0]], .028, { c }), pieza(bola(.036, 2), { c: cl, p: [0, -.240, -.018], s: [.9, .6, 1.25] })], [x, .255, z]));
  const co = pone([tubo([[0, 0, 0], [0, .09, .09], [0, .20, .10], [0, .26, .03]], .021, { c }), pieza(bola(.021, 1), { c, p: [0, .26, .03] })], [0, .35, .25]); g.scale.setScalar(1.38); g.userData = { cu, ca, pa, co }; return g;
}
/* Quien viaja: una manta clara con guarda turquesa y el atado de papeles en las manos. */
function viajero(mat) {
  const manta = torno([[.0, .66], [.075, .655], [.125, .60], [.150, .50], [.165, .34], [.205, .12], [.215, .05], [.19, .045], [.0, .06]]), L = [pieza(manta, { c: [.90, .85, .74] })], g = new T.Group;
  L.push(pieza(toro(.205, .020, 40), { c: TURQ, e: .10, p: [0, .115, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.186, .009, 40), { c: ROJO, p: [0, .185, 0], r: [Math.PI / 2, 0, 0] }), pieza(bola(.038, 2), { c: [.90, .85, .74], p: [.085, .62, -.075] }), pieza(bola(.026, 2), { c: [.10, .55, .38], e: .15, p: [0, .565, -.148] }));
  L.push(pieza(bola(.105, 3), { c: [.60, .36, .22], p: [0, .765, 0], s: [.92, 1.05, .95] }), pieza(bola(.115, 3), { c: [.045, .035, .04], p: [0, .795, .022], s: [1.0, 1.02, 1.0] }), pieza(bola(.10, 3), { c: [.045, .035, .04], p: [0, .70, .055], s: [1.05, 1.0, .7] }), pieza(toro(.107, .012, 32), { c: ROJO, p: [0, .815, .008], r: [Math.PI / 2 + .1, 0, 0] }));
  for (const s of [-1, 1]) L.push(pieza(bola(.0135, 2), { c: NEGRO, p: [s * .037, .760, -.094] }), pieza(bola(.034, 2), { c: [.60, .36, .22], p: [s * .075, .43, -.180] }));
  L.push(pieza(caja(.20, .13, .05), { c: [.95, .88, .70], p: [0, .455, -.20], r: [-.25, 0, 0] }), pieza(caja(.022, .134, .054), { c: ROJO, p: [0, .455, -.20], r: [-.25, 0, 0] })); for (const s of [-1, 1]) L.push(pieza(bola(.013, 1), { c: NEGRO, p: [s * .055, .462, -.228], s: [1, 1, .3] }));
  const m = malla(junta(L), mat); g.add(m); const h = resplandor([.75, .95, .80], 1.5); h.position.y = .45; h.material.uniforms.uK.value = .20; g.add(h); g.scale.setScalar(.98); g.userData = { m, h }; return g;
}
// cempasúchil, la flor naranja que marca el camino
function flor() { const L = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k * 2; i++) { const a = i / (9 - k * 2) * TAU + k * .5, r = .062 - k * .021; L.push(pieza(bola(.026 - k * .003, 1), { c: por(NARANJA, .85 + k * .18), e: .16, p: [Math.cos(a) * r, .018 + k * .016, Math.sin(a) * r], s: [1.1, .55, 1.1] })); } L.push(pieza(bola(.018, 1), { c: [1, .62, .12], e: .2, p: [0, .064, 0] })); return junta(L); }
function brasero(x, z, y = 0) { return mueve([pieza(torno([[.0, .0], [.13, .0], [.10, .06], [.075, .16], [.13, .26], [.19, .36], [.17, .37], [.11, .30], [.0, .28]]), { c: [.48, .22, .13] }), pieza(toro(.178, .022, 28), { c: TURQ, p: [0, .355, 0], r: [Math.PI / 2, 0, 0] }), pieza(bola(.12, 2), { c: [2.4, .9, .2], e: 1.1, p: [0, .30, 0], s: [1, .4, 1] })], { p: [x, y, z] }); }
// la puerta por donde sigue el camino
function puerta(c = [.34, .42, .42]) {
  const L = []; for (const s of [-1, 1]) { L.push(pieza(bloque(.34, 1.25, .40, s + 4, { r: .05, baja: .1 }), { c, p: [s * .62, 1.20, 0] }), pieza(bloque(.46, .18, .52, s + 9, { r: .04, baja: .1 }), { c, p: [s * .62, .14, 0] })); for (let i = 0; i < 3; i++) L.push(pieza(caja(.13, .13, .03), { c: TURQ, e: .28, p: [s * .62, .42 + i * .27, .205], r: [0, 0, Math.PI / 4] })); }
  L.push(pieza(bloque(1.86, .26, .48, 21, { n: 10, r: .05, baja: .1 }), { c, p: [0, 1.46, 0] }), pieza(bloque(1.34, .20, .44, 25, { n: 8, r: .05, baja: .1 }), { c, p: [0, 1.65, 0] }), pieza(bloque(.80, .18, .40, 27, { n: 6, r: .05, baja: .1 }), { c, p: [0, 1.82, 0] }), pieza(cil(.13, .13, .05, 24), { c: ORO, m: 1, p: [0, 1.36, .24], r: [Math.PI / 2, 0, 0] })); for (let i = -2; i <= 2; i++) if (i) L.push(pieza(cil(.055, .055, .04, 16), { c: HUESO, p: [i * .30, 1.35, .245], r: [Math.PI / 2, 0, 0] })); return junta(L);
}
const ESCAMA = [[.07, .44, .42], [.10, .56, .50], [.05, .34, .40]];
function lagartija() {
  const V = [.20, .62, .20], O = [.62, .82, .30], L = [tubo([[0, .10, -.10], [0, .115, .05], [.02, .09, .20], [.10, .05, .32], [.22, .04, .34], [.27, .04, .25]], .040, { c: V }, 26), pieza(bola(.082, 3), { c: V, p: [0, .11, .02], s: [.95, .72, 1.7] }), pieza(bola(.082, 3), { c: V, p: [0, .165, -.20], s: [1.0, .72, 1.30] }), pieza(bola(.050, 2), { c: O, p: [0, .140, -.275], s: [1.1, .55, 1.0] })];
  for (const s of [-1, 1]) { L.push(pieza(bola(.040, 3), { c: [2.4, 1.7, .25], e: 1.0, p: [s * .058, .215, -.215] }), pieza(bola(.020, 2), { c: NEGRO, p: [s * .070, .224, -.246], s: [.45, 1.2, .8] })); for (const z of [-.08, .12]) L.push(tubo([[s * .05, .10, z], [s * .15, .12, z - .02], [s * .17, .01, z - .05]], .021, { c: V }), pieza(bola(.030, 1), { c: O, p: [s * .172, .008, z - .06], s: [1, .4, 1.3] })); }
  for (let i = 0; i < 7; i++) L.push(pieza(new T.ConeGeometry(.017, .055 - i * .003, 6), { c: [.95, .60, .18], p: [0, .185 - Math.abs(i - 2) * .008, -.10 + i * .055], r: [.3, 0, 0] })); return junta(L);
}
function cabezaSerpiente() {
  const L = [pieza(bola(.27, 3), { c: ESCAMA[1], s: [.95, .72, 1.15] }), pieza(bola(.19, 3), { c: ESCAMA[2], p: [0, -.03, -.25], s: [1.0, .60, 1.15] }), pieza(bola(.15, 3), { c: ROJO, p: [0, -.075, -.27], s: [1.0, .35, 1.2] }), tubo([[0, -.05, -.42], [0, -.03, -.56], [.05, -.05, -.66]], .014, { c: ROJO }, 8, 5), tubo([[0, -.03, -.56], [-.05, -.05, -.66]], .012, { c: ROJO }, 6, 5)];
  for (const s of [-1, 1]) L.push(pieza(bola(.066, 3), { c: [2.4, 1.35, .3], e: .9, p: [s * .165, .10, -.13] }), pieza(bola(.032, 2), { c: NEGRO, p: [s * .200, .115, -.175], s: [.5, 1.2, .8] }), pieza(toro(.072, .017, 24), { c: ORO, m: 1, p: [s * .172, .10, -.135], r: [0, s * .95, 0] }), pieza(bola(.018, 1), { c: NEGRO, p: [s * .06, .04, -.445] }));
  for (let i = -3; i <= 3; i++) L.push(pieza(bola(.05, 2), { c: i % 2 ? [.70, .14, .08] : [.10, .50, .34], p: [i * .062, .19 - Math.abs(i) * .022, .13 + Math.abs(i) * .02], s: [.55, 2.3, .4], r: [.75, 0, -i * .20] })); return junta(L);
}

/* El señor del Mictlán en su trono. Solemne y tranquilo: recibe, no asusta. */
function trono() {
  const L = [], P = [.30, .36, .38], C = [.12, .34, .38]; for (let i = 0; i < 6; i++) L.push(pieza(bloque(7.4 - i * .9, .34, 4.6 - i * .55, i + 60, { n: 14, r: .05, baja: .1 }), { c: por(P, 1 + (i % 2) * .15), p: [0, .34 * (i + 1), -.2 * i] })); const y = 2.04, z = -1.2;
  L.push(pieza(bloque(2.5, 3.3, .55, 71, { n: 12, r: .1, baja: .05 }), { c: por(P, 1.1), p: [0, y + 3.3, z - .75] }), pieza(bloque(2.2, .85, 1.5, 72, { n: 10, r: .08, baja: .05 }), { c: P, p: [0, y + .85, z] })); for (const s of [-1, 1]) L.push(pieza(bloque(.42, 1.35, 1.6, 73 + s, { n: 8, r: .08, baja: .05 }), { c: por(P, 1.15), p: [s * 1.22, y + 1.35, z] }), ...mueve(greca(0, 0, 1.9, 0, .10), { p: [s * 1.22, y + .70, z + .81], r: [Math.PI / 2, 0, 0] }));
  // cuerpo, manta y collar
  const b = y + .85; L.push(pieza(torno([[0, 1.62], [.28, 1.58], [.62, 1.36], [.66, 1.05], [.60, .55], [.74, .0], [0, 0]]), { c: C, p: [0, b, z - .05], s: [1.12, 1, .82] }), pieza(bola(.62, 3), { c: C, p: [0, b + .08, z + .50], s: [1.35, .42, 1.0] })); for (const s of [-1, 1]) L.push(pieza(cil(.27, .33, 1.0, 20), { c: C, p: [s * .42, b - .38, z + .92] }), pieza(bola(.17, 3), { c: HUESO, p: [s * .42, b - .80, z + 1.12], s: [1, .55, 1.5] }), tubo([[s * .66, b + 1.32, z], [s * 1.02, b + .82, z + .15], [s * .92, b + .42, z + .62], [s * .62, b + .40, z + 1.02]], .125, { c: HUESO }, 20, 10), pieza(bola(.155, 3), { c: HUESO, p: [s * .58, b + .40, z + 1.10], s: [1.1, .55, 1.15] }), pieza(toro(.15, .05, 26), { c: ORO, m: 1, p: [s * .70, b + .40, z + .92], r: [0, .5 * -s, 0] }));
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 12; i++) { const a = (i / 12 - .5) * 2.5, r = .44 + k * .135; L.push(pieza(bola(.052, 2), { c: [TURQ, por(HUESO, 1.1), ORO][k], m: k === 2 ? 1 : 0, p: [Math.sin(a) * r * 1.15, b + 1.50 - Math.cos(a) * r * .80, z + .30 + Math.cos(a) * .24 - k * .0] })); }
  // la cara: una máscara de hueso, con ojos de brasa tibia
  const h = b + 2.12, f = z + .16; L.push(pieza(bola(.56, 4), { c: HUESO, p: [0, h, f], s: [1.0, 1.0, .92] }), pieza(bola(.40, 4), { c: HUESO, p: [0, h - .36, f + .12], s: [1.0, .66, .95] }), pieza(bola(.055, 2), { c: NEGRO, p: [0, h - .13, f + .53], s: [.8, 1.3, .5] })); for (const s of [-1, 1]) L.push(pieza(bola(.165, 3), { c: por(NEGRO, .8), p: [s * .215, h + .06, f + .415], s: [1, 1.0, .5] }), pieza(bola(.062, 3), { c: [1.7, .72, .16], e: .55, p: [s * .205, h + .05, f + .490] }), pieza(cil(.17, .17, .10, 26), { c: TURQ, e: .08, p: [s * .60, h - .10, f - .02], r: [0, 0, Math.PI / 2] }), pieza(bola(.075, 2), { c: ORO, m: 1, p: [s * .67, h - .10, f - .02] }), pieza(bola(.055, 2), { c: ORO, m: 1, p: [s * .62, h - .36, f] }), pieza(bola(.10, 2), { c: [.78, .30, .16], p: [s * .36, h - .18, f + .36], s: [1, .8, .4] }));
  for (let i = -3; i <= 3; i++) L.push(pieza(bloque(.082, .115, .05, i + 80, { n: 3, r: .02, baja: 0 }), { c: [1, .97, .88], p: [i * .090, h - .36 + i * i * .009, f + .505 - i * i * .014], r: [0, i * .10, 0] }));
  // el tocado de papel plegado, con sus rosetas
  for (let i = -7; i <= 7; i++) { const a = i / 7 * 1.38, l = .62; L.push(pieza(caja(.30, l, .05), { c: i % 2 ? [.80, .18, .09] : [1, .60, .16], p: [Math.sin(a) * (.50 + l / 2), h + .22 + Math.cos(a) * (.46 + l / 2), f - .14], r: [0, 0, -a] })); }
  for (let i = -9; i <= 9; i++) { const a = i / 9 * 1.45, l = 1.0 + .18 * (i % 2 ? 0 : 1); L.push(pieza(caja(.235, l, .05), { c: i % 2 ? [1, .95, .82] : i % 4 ? [.10, .50, .46] : [.14, .36, .56], p: [Math.sin(a) * (.52 + l / 2), h + .22 + Math.cos(a) * (.46 + l / 2), f - .22], r: [0, i % 2 ? .35 : -.35, -a] }), pieza(bola(.05, 1), { c: ORO, m: 1, p: [Math.sin(a) * (.56 + l), h + .22 + Math.cos(a) * (.50 + l), f - .20] })); }
  L.push(pieza(toro(.52, .085, 40), { c: ROJO, p: [0, h + .33, f - .02], r: [Math.PI / 2 - .12, 0, 0] })); for (let i = -2; i <= 2; i++) { const a = i * .50; L.push(pieza(cil(.115, .115, .06, 20), { c: [1, .95, .82], p: [Math.sin(a) * .58, h + .36, f + Math.cos(a) * .56], r: [Math.PI / 2, 0, -a] }), pieza(cil(.055, .055, .08, 16), { c: ORO, m: 1, p: [Math.sin(a) * .60, h + .36, f + Math.cos(a) * .585], r: [Math.PI / 2, 0, -a] })); }
  // la calzada, y ofrendas a los lados
  for (let i = 0; i < 9; i++) L.push(pieza(bloque(2.6, .5, .98, 90 + i, { n: 9, afina: .1 }), { c: por([.28, .38, .40], .9 + .2 * (i % 2)), p: [0, 0, 3.0 + i] })); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) L.push(...brasero(s * 1.62, 3.3 + i * 2.1, .02), pieza(bloque(.62, .55, .62, 101 + i * 2 + s, { afina: .4 }), { c: P, p: [s * 1.62, .03, 3.3 + i * 2.1] })); return junta(L);
}

class Camino extends Base {
  constructor(M, R) {
    super(M); this.R = R; const { esc, s } = this; Object.assign(s, { vin: .48, brillo: .62, croma: .0010 }); this.luzC = [1.2, .75, .4]; this.luzD = [0, .6, .5]; this.zona = () => null; this.k = 0; this.tv = 0; this.fin = 0; this.finM = 0; this.vivo = 1; this.vivoM = 1;
    const cor = this.cor = new Array(8).fill(0); this.fondo = new Fondo(F_ABISMO, { uK: { value: 0 }, uRio: { value: 0 }, uFinal: { value: 0 }, uCor: { value: cor } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    const u = this.u = { uFx: { value: 1 }, uLp: { value: new T.Vector3 }, uLc: { value: new T.Vector3(1.9, .92, .36) }, uK: { value: .95 }, uEsc: { value: 1 }, uLuna: { value: .95 } };
    this.mat = (x = {}) => { const m = materialPiedra({ ...u, ...x }); m.fragmentShader = m.fragmentShader.replace(/c=mix\(c,vec3\(\.17,\.12,\.30\)[^;]*;/, `c+=al*vec3(.10,.62,.60)*max(0.,-N.y*.6+.25)*.55;c=mix(c,vec3(.010,.105,.130),smoothstep(-.10,-.75,vW.y)*.92);float le=length(cameraPosition-vW);c=mix(c,vec3(.016,.14,.155),1.-exp(-max(0.,le-17.)*.030));`); return m; };
    this.m0 = this.mat(); this.mV = this.mat({ uLp: { value: new T.Vector3(.35, 1.0, -.5) }, uK: { value: .75 }, uEsc: { value: .35 }, uLuna: { value: 1.15 } });
    // las losas, las montañas y la puerta preparadas en el taller; si el camino ya está a la vista, se cambia en el lugar
    this.falta = 2.5; traeLugar('mictlan').then(l => { this.j = juego(l, { uFx: u.uFx, uLp: u.uLp, uLc: u.uLc, uK: this.uFuego = { value: 1 } }, { max: 108, noche: 1.15, punto: .9, abismo: 1 }); if (this.n) this.suelo(); traeLugar('trono').then(l => { this.lT = l; this.alTrono?.(); }).catch(e => console.warn('Trono simple:', e.message)); }).catch(e => console.warn('Camino simple:', e.message)).finally(() => { this.falta = 0; });
    this.piso = new T.Group; this.peligro = new T.Group; esc.add(this.piso, this.peligro);
    // marcas
    this.mk = new Float32Array(ANCHO * ALTO * 4); this.mkM = new Float32Array(ANCHO * ALTO * 4); this.mb = new Uint8Array(ANCHO * ALTO * 4); this.tM = new T.DataTexture(this.mb, ANCHO, ALTO); this.tM.minFilter = this.tM.magFilter = T.NearestFilter;
    const pg = new T.PlaneGeometry(ANCHO, ALTO); pg.rotateX(-Math.PI / 2); this.marcas = new T.Mesh(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { tM: { value: this.tM }, uT: G.uT, uK: { value: 1 }, uAhora: { value: new T.Vector3 } }, vertexShader: `varying vec2 vC;void main(){vC=vec2(position.x+${ANCHO / 2},${ALTO / 2}.-position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`.replace('4.-', '4.0-'), fragmentShader: F_MARCAS })); this.marcas.position.set(0, .035, -(ALTO - 1) / 2); this.marcas.renderOrder = 6; esc.add(this.marcas);
    // los dos viajeros
    this.pe = perro(this.mV); this.vi = viajero(this.mV); esc.add(this.pe, this.vi); this.P = { a: [2, 1], b: [2, 1], r: 0, rM: 0 }; this.V = { a: [2, 0], b: [2, 0], r: 0, rM: 0 }; this.f = 1; this.dur = .27;
    this.luzP = resplandor([1.7, .8, .3], 2.6); this.luzP.material.uniforms.uK.value = .26; esc.add(this.luzP);
    this.gf = flor(); this.flores = Array.from({ length: 64 }, () => { const m = malla(this.gf, this.m0); m.visible = false; esc.add(m); return m; });
    // aire: brasas y pétalos que suben del abismo
    esc.add(new Particulas({ tipo: 'brasa', n: 90, semilla: 5, orden: 22, gen: r => ({ p: [(r() - .5) * 9, -2.5 + r() * 2, 3 - r() * 14], v: [(r() - .5) * .16, .22 + r() * .25, 0], t0: -r() * 12, vida: 12, tam: .012 + r() * .018 }), arr: .01, bucle: 12, turb: 1.1, c0: [1.9, .72, .14], c1: [1.2, .30, .05] }), new Particulas({ tipo: 'ceniza', n: 26, semilla: 8, orden: 21, gen: r => ({ p: [(r() - .5) * 8, 4.2 + r() * 2, 2 - r() * 11], v: [(r() - .5) * .3, -.42 - r() * .2, 0], t0: -r() * 13, vida: 13, tam: .035 + r() * .025 }), arr: .01, bucle: 13, turb: 2.2, c0: [1.0, .46, .08], c1: [.95, .32, .04] }));
    this.bruma = new Humo({ n: 16, semilla: 9, orden: 3, prof: true, nace: false, gen: (r, f) => ({ p: [(r() - .5) * 12, -1.5 - r(), 3 - f * 13], v: [.05 + r() * .06, 0, 0], t0: -r() * 16, vida: 16, tam: 2.4 + r() * 1.6 }), bucle: 16, arr: .01, c0: [.010, .10, .12], c1: [.03, .28, .28], k: .30, opaco: .7 }); esc.add(this.bruma);
    this.puff = [0, 1].map(i => { const h = new Humo({ reloj: true, n: 12, semilla: 30 + i, orden: 23, gen: (r, f) => { const a = f * TAU; return { p: [Math.cos(a) * .08, .25 + r() * .3, Math.sin(a) * .08], v: [Math.cos(a) * .8, .35 + r() * .5, Math.sin(a) * .8], t0: r() * .08, vida: .8 + r() * .4, tam: .30 + r() * .22 }; }, arr: 3, c0: [.35, .42, .42], c1: [.95, .95, .86], k: .85, opaco: .6 }); h.visible = false; esc.add(h); return h; }); this.tPuff = -9;
    this.fies = new Particulas({ reloj: true, tipo: 'ceniza', n: 150, semilla: 50, orden: 24, grav: [0, -1.5, 0], arr: 1.6, turb: .8, gen: r => { const a = r() * TAU, v = .8 + r() * 2.2; return { p: [0, .3, 0], v: [Math.cos(a) * v, 2.4 + r() * 2.6, Math.sin(a) * v], t0: r() * .15, vida: 1.6 + r() * .9, tam: .035 + r() * .035 }; }, c0: [1.5, .66, .10], c1: [1.0, .34, .05] }); this.fies.visible = false; esc.add(this.fies); this.tFies = -9; this.anillo = new Anillo([1.6, .9, .3], { piso: true, tam: 2.6 }); esc.add(this.anillo);
    this.gota = new Particulas({ reloj: true, tipo: 'gota', n: 60, semilla: 61, orden: 19, grav: [0, -4.5, 0], arr: .5, estira: .03, c0: [.7, 1, .95], c1: [.08, .36, .38], gen: r => { const a = r() * TAU, v = .4 + r() * .9; return { p: [Math.cos(a) * .15, -.08, Math.sin(a) * .15], v: [Math.cos(a) * v, 1.0 + r() * 1.4, Math.sin(a) * v], t0: r() * .06, vida: .4 + r() * .4, tam: .012 + r() * .018 }; } }); this.gota.visible = false; esc.add(this.gota); this.tGota = -9;
  }
  // con el peligro quieto alcanza con la mitad de los cuadros
  get activa() { return !!this.n?.peligro.vivo || !!this.viaja || this.k < .97 || (this.tA ?? 0) < (this.hasta ?? 0); }
  alLiviano() { this.bruma.visible = false; }
  alMedir() { const { M } = this; this.z = this.zona() ?? { x: M.w / 2, y: M.h * .5, ancho: M.w, alto: M.h * .7 }; }
  lugar([x, y]) { return [x - 2, -y]; }
  enAgua([x, y]) { return !!this.n && this.n.peligro.tipo === 'rio' && y > 1 && y < 7; }
  vacia(g) { [...g.children].forEach(m => { g.remove(m); m.traverse(q => q.geometry !== this.gf && !q.geometry?.userData.fija && q.geometry?.dispose()); }); }
  // el camino, los reparos, la puerta y las montañas: con las piezas del taller o, si no llegaron, con las simples
  suelo() {
    const { n, j } = this, q = n.peligro, L = [], rio = q.tipo === 'rio', X = n.meta[0] - 2; this.vacia(this.piso); (this.dien ?? []).forEach(m => { this.peligro.remove(m); m.geometry?.dispose(); }); this.dien = null;
    if (j) this.sueloListo(n, rio, X); else this.sueloSimple(n, rio, X, L);
    this.fu = [-1.02, 1.02].map(d => { const f = fuego([2.0, .72, .16], .50, .80); f.position.set(X + d, .27, -8.05); this.piso.add(f); return f; }); const r = resplandor([1.9, .95, .32], 3.2); r.position.set(X, .75, -8.25); r.material.uniforms.uK.value = .75; this.piso.add(r);
    if (q.tipo === 'montanas') { this.dien = []; for (const [y, d] of Object.entries(q.filas)) for (const s of [0, 1]) { const m = j ? j.una(10 + (+y + s) % 2, 2.6) : malla(junta([ladera(+y * 3 + s * 17)]), this.m0); if (s) m.scale.x = -1; m.userData = { y: +y, s, d }; m.position.z = -y; this.peligro.add(m); this.dien.push(m); } }
  }
  sueloListo(n, rio, X) {
    const S = Array.from({ length: 10 }, () => []); let antes = -1; const losa = (x, y, s, p) => { let k = Math.floor(azar(s * 53 + 11)() * 8); if (p !== undefined) k = p; else if (k === antes) k = (k + 3) % 8; antes = k; S[k].push([x - 2, -.02 * azar(s * 17)(), -y]); };
    for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) { const s = x + y * 7 + n.meta[0] * 11 + 1, agua = rio && y > 1 && y < 7; if (!agua) losa(x, y, s); if (n.piedra(x, y)) S[agua ? 9 : 8].push([x - 2, 0, -y]); }
    if (rio) for (const y of [1, 7]) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { losa(s * (3 + i) + 2, y, 70 + i + y * 5 + s * 31); losa(s * (3 + i) + 2, y === 7 ? 8 : 0, 90 + i + y * 5 + s * 31); }
    for (let i = 1; i < 4; i++) losa(2 + (i % 2) * .1, -i, 40 + i); for (let i = 0; i < 5; i++) losa(n.meta[0], 8 + i, 50 + i, [6, 4, 0, 6, 4][i]);
    S.forEach((l, k) => l.length && this.piso.add(this.j.muchas(k, l))); const g = this.j.una(12); g.position.set(X, 0, -8.35); this.piso.add(g);
  }
  sueloSimple(n, rio, X, L) {
    for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) { const S = x + y * 7 + n.meta[0] * 11 + 1, agua = rio && y > 1 && y < 7; if (!agua) L.push(...losa(x, y, S)); if (n.piedra(x, y)) L.push(...estela(x, y, S, agua)); }
    if (rio) for (const y of [1, 7]) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push(...losa(s * (3 + i) + 2, y, 70 + i + y * 5), ...losa(s * (3 + i) + 2, y === 7 ? 8 : 0, 90 + i + y * 5));
    // el camino viene de atrás y sigue por la puerta
    for (let i = 1; i < 4; i++) L.push(...losa(2 + (i % 2) * .1, -i, 40 + i)); for (let i = 0; i < 5; i++) L.push(...losa(n.meta[0], 8 + i, 50 + i)); L.push(...brasero(X - 1.02, -8.05, -.02), ...brasero(X + 1.02, -8.05, -.02), pieza(bloque(.7, .5, .7, 31, { afina: .4 }), { c: [.24, .33, .35], p: [X - 1.02, 0, -8.05] }), pieza(bloque(.7, .5, .7, 32, { afina: .4 }), { c: [.24, .33, .35], p: [X + 1.02, 0, -8.05] }));
    this.piso.add(malla(junta(L), this.m0)); const g = malla(puerta(), this.mat({ uLp: { value: new T.Vector3(0, .8, .9) }, uK: { value: .55 } })); g.position.set(X, 0, -8.35); this.piso.add(g);
  }
  arma(n, e) {
    this.n = n; this.vacia(this.peligro); const q = n.peligro, rio = q.tipo === 'rio'; this.fondo.u.uRio.value = rio ? 1 : 0; for (let y = 0; y < 8; y++) this.cor[y] = rio ? q.corrientes[y] : 0; this.dien = null; this.suelo();
    if (q.tipo === 'serpiente') this.sierpes = q.serpientes.map(s => { const c = new T.CatmullRomCurve3(s.ronda.map(([x, y]) => new T.Vector3(x - 2, .27, -y)), true, 'catmullrom', .5), N = Math.round((s.largo - 1) * 5.2), ge = ESCAMA.map((k, i) => junta([pieza(bola(.235, 3), { c: k, s: [1, .92, 1] }), pieza(toro(.222, .026, 22), { c: i ? k : ORO, m: i ? 0 : 1, r: [0, 0, 0] }), pieza(new T.ConeGeometry(.05, .14, 6), { c: [.72, .16, .09], p: [0, .25, 0] })])), cu = Array.from({ length: N }, (_, i) => { const m = malla(ge[i % 3], this.mV); this.peligro.add(m); return m; }), ca = malla(cabezaSerpiente(), this.mV); this.peligro.add(ca); return { s, c, cu, ca, N }; });
    if (q.tipo === 'lagartija') this.lagar = q.lagartijas.map(l => { const m = malla(lagartija(), this.mV), g = new T.Group; g.add(m); g.position.set(l.x - 2, .76, -l.y); g.scale.setScalar(1.25); const h = resplandor([1.1, 1.7, .25], 1.3); h.position.set(0, .2, -.2); h.material.uniforms.uK.value = .35; g.add(h); this.peligro.add(g); return { l, g }; });
    if (q.tipo === 'viento') this.soplos = [1, -1].filter(d => d === q.lado).map(d => { const F = []; for (let y = 1; y < ALTO - 1; y++) { let l = 0; while (l < ANCHO && !n.piedra(d > 0 ? l : ANCHO - 1 - l, y)) l++; F.push([y, l]); } const T0 = F.reduce((s, f) => s + f[1] + 3, 0), gen = (v, an) => r => { let k = r() * T0, y = 0, l = 0; for (const f of F) { y = f[0]; l = f[1]; if ((k -= l + 3) < 0) break; } const ve = v * (.8 + r() * .4), vi = (l + 2.6) / ve; return { p: [d * -5.1, .12 + r() * .75, -y + (r() - .5) * .86], v: [d * ve, 0, 0], t0: -r() * 1.2, vida: vi, tam: an * (.6 + r() * .8) }; }, o = { bucle: 1.2, arr: .01 }; const a = new Particulas({ ...o, tipo: 'chispa', n: 260, semilla: 71, orden: 18, estira: .055, gen: gen(8.5, .011), c0: [.55, 1.0, 1.0], c1: [.25, .60, .70] }), b = new Particulas({ ...o, tipo: 'ceniza', n: 120, semilla: 72, orden: 17, gen: gen(6.5, .085), c0: [.20, .50, .54], c1: [.010, .020, .035] }); this.peligro.add(a, b); return { d, a, b }; });
    if (rio) this.otros = [[-1.75, [.90, .88, .82], .5], [1.8, [.07, .065, .08], -.45]].map(([x, c, r]) => { const g = perro(this.mV, c, 0); g.position.set(x, 0, -.25); g.rotation.y = r; this.peligro.add(g); return g; });
    this.pon(e); this.tv = e.t; this.flo = []; this.flores.forEach(f => { f.visible = false; }); this.florece(e.p, 0); if (e.v) this.florece(e.v, 0); this.vivo = 0; this.vivoM = 1; this.k = Math.min(this.k, .15); this.entra = 1; this.marcas.material.uniforms.uAhora.value.set(...({ montanas: [0, 0, 0], serpiente: [0, 0, 0], lagartija: [.75, 1.25, .15], viento: [.25, .60, .62], rio: [0, 0, 0] }[q.tipo])); this.mk.fill(0); this.mkM.fill(0); this.ahora(e.t);
  }
  // la luz del peligro que está pasando en el turno t
  ahora(t) { const { n, R } = this; for (let i = 0; i < 40; i++) this.mkM[i * 4 + 3] = 0; const S = n.peligro.tipo === 'lagartija' ? R.peligros(n, t) : n.peligro.sopla ? R.expuestas(n) : []; S.forEach(k => { const [x, y] = k.split(',').map(Number); this.mkM[(y * ANCHO + x) * 4 + 3] = 1; }); }
  pon(e) { Object.assign(this.P, { a: e.p, b: e.p }); const v = e.v ?? e.p; Object.assign(this.V, { a: v, b: v }); this.monta = !e.v; this.f = 1; this.t0 = this.t1 = e.t; }
  florece([x, y], t) { if (this.enAgua([x, y])) return; const f = this.flores[this.flo.length % 64], r = azar(x * 31 + y * 7 + t * 13 + 5), a = r() * TAU; f.position.set(x - 2 + Math.cos(a) * .31, .012, -y + Math.sin(a) * .31); f.rotation.set((r() - .5) * .4, r() * 6, 0); f.userData = { t, e: .95 + r() * .55, n: this.tA ?? 0 }; f.visible = true; this.flo.push(f); }
  camara(t, q) {
    const { M, z } = this, c = M.cam, tg = Math.tan(c.fov * Math.PI / 360), v = this.fin, an = .98, d = Math.max((ANCHO + .55) / (2 * tg) * M.h / z.ancho + 2.4, (ALTO * Math.sin(an) + 1.5) / (2 * tg) * M.h / z.alto + .6) * (1 + this.entra * .10), cen = 3.72;
    c.setViewOffset(M.w, M.h, mezcla(M.w / 2 - z.x, 0, v), (.5 - mezcla(z.y / M.h, .5, v)) * M.h, M.w, M.h);
    const p = new T.Vector3(0, Math.sin(an) * d, -cen + Math.cos(an) * d), m = new T.Vector3(0, 0, -cen), w = this.vuelo ?? 0, ve = M.vertical ? 1 : .72, p1 = new T.Vector3(Math.sin(w * 2.4) * 1.1, mezcla(2.6, 3.1, w), mezcla(9.5, 1.2, w) * ve - 24), m1 = new T.Vector3(0, mezcla(3.3, M.vertical ? 3.2 : 3.9, w), -37);
    p.lerp(p1, v); m.lerp(m1, v); p.x += M.incl.x * .42 * q + Math.sin(t * 63) * this.s.temblor * .03; p.y += M.incl.y * .24 * q + Math.sin(t * 71) * this.s.temblor * .02; c.position.copy(p); c.lookAt(m); c.updateMatrixWorld();
  }
  cada(t) {
    const { M, R, n } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = k => q ? 1 - Math.exp(-dt * k) : 1; this.tA = t; if ((this.falta -= dt) <= 0) this.k += (1 - this.k) * va(3); this.entra = (this.entra ?? 1) * (1 - va(2.4)); if (!n) { this.fondo.u.uK.value = this.k; this.camara(t, q); this.fondo.prepara(M); return; }
    this.s.temblor *= Math.exp(-dt * 6); this.vivo += (this.vivoM - this.vivo) * va(11);
    // el turno que se ve
    if (this.f < 1) { this.f = q ? Math.min(1, this.f + dt / this.dur) : 1; }
    const f = this.f, sf = f * f * (3 - 2 * f), tv = this.tv = mezcla(this.t0, this.t1, sf), ta = Math.floor(tv + 1e-6), fr = tv - ta;
    if (this.dien && n.peligro.tipo === 'montanas') for (const m of this.dien) { const { y, s } = m.userData, a = R.dientes(n, y, ta)[s], b = R.dientes(n, y, ta + 1)[s], v = mezcla(a, b, fr), X = -2.5 + v; m.position.x = s ? -X + .02 : X - .02; m.position.y = -.02 + Math.sin(fr * Math.PI) * .03 * q; }
    this.osc = (this.osc ?? 0) + ((this.oscM ?? 0) - (this.osc ?? 0)) * va(6); const luz = 1 - this.osc;
    if (this.sierpes && n.peligro.tipo === 'serpiente') this.peligro.visible = luz > .04;
    if (this.sierpes && n.peligro.tipo === 'serpiente' && this.peligro.visible) for (const { s, c, cu, ca, N } of this.sierpes) { const l = s.ronda.length, en = u => c.getPoint((((s.sale + u) / l) % 1 + 1) % 1), on = (o, u) => { const a = en(u), b = en(u + .12); o.position.copy(a); o.rotation.set(0, Math.atan2(a.x - b.x, a.z - b.z), 0); return o; }; on(ca, tv + .12).position.y = .33 + Math.sin(t * 1.7) * .02 * q; ca.rotation.y += Math.sin(t * 1.3) * .10 * q; cu.forEach((m, i) => { const k = (i + 1) / N; on(m, tv - k * (s.largo - 1) - .02).position.y = .23 + Math.sin(t * 2.2 - i * .55) * .018 * q; m.scale.setScalar((1.06 - .62 * k * k * k) * luz); }); ca.scale.setScalar(luz); }
    if (this.lagar && n.peligro.tipo === 'lagartija') for (const { l, g } of this.lagar) { g.rotation.y = -(l.mira + l.gira * tv) * Math.PI / 2; g.children[0].rotation.y = Math.sin(t * .9 + l.x) * .05 * q; }
    if (this.soplos && n.peligro.tipo === 'viento') for (const { d, a, b } of this.soplos) { const Q = n.peligro, v = this.sopla = (this.sopla ?? 0) + ((Q.sopla === d ? 1 : Q.aviso ? .22 : 0) - (this.sopla ?? 0)) * va(7); a.u.uK.value = v * 1.1; b.u.uK.value = v; a.visible = b.visible = v > .01; }
    if (this.otros && n.peligro.tipo === 'rio') this.otros.forEach((g, i) => { g.userData.co.rotation.z = Math.sin(t * (2 + i)) * .3 * q; g.userData.ca.rotation.y = Math.sin(t * .7 + i * 2) * .4 * q; g.userData.ca.rotation.x = .1 * Math.sin(t * .9 + i); });
    this.anda(t, dt, q, f);
    // marcas suaves
    const km = va(14); for (let i = 0; i < 160; i++) { this.mk[i] += (this.mkM[i] - this.mk[i]) * km; this.mb[i] = this.mk[i] * 255; } this.tM.needsUpdate = true; this.marcas.material.uniforms.uK.value = this.k * (1 - this.fin);
    for (const o of this.flo) { const e = Math.min(1, (t - o.userData.n) * 3.2); o.scale.setScalar(o.userData.e * (q ? Math.max(.001, e * (2.2 - 1.2 * e)) : 1)); }
    // humo de copal, fiesta y salpicadura
    const eP = t - this.tPuff; this.puff.forEach(h => { h.visible = eP < 1.3; h.u.uT.value = eP; }); const eF = t - this.tFies; this.fies.visible = eF < 2.6; this.fies.u.uT.value = eF; this.anillo.pone(Math.min(1, Math.max(0, eF / 1.1))); const eG = t - this.tGota; this.gota.visible = eG < .9; this.gota.u.uT.value = eG;
    this.fin += (this.finM - this.fin) * (this.finM ? va(2.6) : 1); if (this.viaja) { const g = Math.min(1, (t - this.viaja.t) / 7); this.vuelo = g * g * (3 - 2 * g); if (g > .72 && !this.viaja.fi) { this.viaja.fi = 1; this.fies.position.set(0, .5, -32.4); this.fies.scale.setScalar(2.2); this.tFies = t; } if (g >= 1) { const h = this.viaja.f; this.viaja = null; h(); } }
    if (this.espera && t >= this.espera.t) { const h = this.espera.f; this.espera = null; h(); }
    this.camara(t, q); G.uLuzK.value = .9; this.fondo.u.uK.value = this.k; this.u.uFx.value = this.k * (1 - .62 * this.osc); this.fondo.u.uFinal.value = this.fin; this.fondo.prepara(M);
  }
  anda(t, dt, q, f) {
    const { P, V } = this, giro = (o, k) => { let d = (o.rM - o.r) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; o.r += d * k; }, kg = q ? 1 - Math.exp(-dt * 18) : 1, s = f * f * (3 - 2 * f);
    const p = [mezcla(P.a[0], P.b[0], s), mezcla(P.a[1], P.b[1], s)];
    const { cu, ca, pa, co } = this.pe.userData, an = f < 1 && (P.a !== P.b) ? 1 : 0, nada = this.enAgua(p.map(Math.round)) ? 1 : 0; this.nada = (this.nada ?? 0) + (nada - (this.nada ?? 0)) * (q ? 1 - Math.exp(-dt * 12) : 1); const N = this.nada; giro(P, kg); giro(V, kg);
    let [x, z] = this.lugar(p), y = Math.sin(f * Math.PI) * .13 * an * q * (1 - N) - N * (.30 + .02 * Math.sin(t * 2.4) * q); const fi = this.fin > .02;
    if (fi) { const w = this.vuelo ?? 0, cam = Math.min(1, w * 1.55); x = -.38; z = mezcla(-24.5, -31.6, cam); y = 0; P.r = 0; V.r = 0; }
    const pasoF = fi ? (this.viaja && (this.vuelo ?? 0) < .64 ? 1 : 0) : an, w = fi ? t * 9 : f * Math.PI; this.pe.position.set(x, y, z); this.pe.rotation.y = P.r; this.pe.scale.setScalar(1.38 * Math.max(.001, this.vivo) * 1);
    pa.forEach((m, i) => { const lado = i === 0 || i === 3 ? 1 : -1; m.rotation.x = Math.sin(w * (fi ? 1 : 2)) * .65 * lado * pasoF * q + N * Math.sin(t * 7 + i * 1.6) * .7 * q; }); cu.rotation.x = -.12 * Math.sin(f * TAU) * an * q; cu.position.y = Math.sin(t * 2.3) * .004 * q; co.rotation.z = Math.sin(t * (this.alegre ? 17 : 5)) * (this.alegre ? .7 : .28) * q; co.rotation.x = Math.sin(t * 2.1) * .1; const ol = this.huele ? .75 : 0; ca.rotation.x += ((ol + (N ? -.35 : 0)) - ca.rotation.x) * kg; ca.rotation.y = Math.sin(t * .8) * .18 * q * (1 - an); if (this.alegre) this.pe.position.y += Math.abs(Math.sin(t * 9)) * .16 * q;
    let vx, vz, vy; if (fi) { vx = .42; vz = z + .10; vy = Math.abs(Math.sin(t * 5)) * .03 * pasoF * q; } else if (this.monta) { const o = [Math.sin(P.r) * .10, Math.cos(P.r) * .10]; vx = x + o[0]; vz = z + o[1]; vy = this.pe.position.y + .20; V.r = P.r; } else { const l = this.lugar([mezcla(V.a[0], V.b[0], s), mezcla(V.a[1], V.b[1], s)]); vx = l[0]; vz = l[1]; vy = Math.sin(f * Math.PI) * .07 * (V.a !== V.b ? 1 : 0) * q + .015 + Math.sin(t * 1.6) * .012 * q; }
    this.vi.position.set(vx, vy, vz); this.vi.rotation.set(0, V.r, Math.sin(t * 1.3) * .02 * q); this.vi.scale.setScalar((this.monta && !fi ? .80 : 1.10) * Math.max(.001, this.vivo) * (fi ? 1.22 : 1)); this.luzP.position.set(x, y + .45, z); this.luzP.material.uniforms.uK.value = .26 * this.vivo; this.u.uLp.value.set((x + vx) / 2, 1.0, (z + vz) / 2 + .1);
  }
}

/* Arranca el mundo en `lienzo`. `R` son las reglas (MICTLAN). */
export async function abrirMictlan(lienzo, R) {
  const v = await vivir(lienzo, M => new Camino(M, R), { inclina: true }), { M, E } = v, rayoDe = new T.Raycaster; let gTrono = null;
  const espera = s => new Promise(ok => { E.hasta = v.t + s + 2.5; E.espera?.f(); E.espera = { t: v.t + (M.reducido ? Math.min(s, .5) : s), f: ok }; }), rumbo = (a, b) => Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
  // el trono preparado de antemano y, si no llegó, uno simple; `fTrono` es lo que se cambia
  const fTrono = new T.Group, llama = (x, y, z, k = 1) => { const f = fuego([2.0, .72, .16], .62 * k, 1.05 * k); f.position.set(x, y, z); fTrono.add(f); };
  function tronoSimple() { const m = malla(trono(), E.mat({ uLp: { value: new T.Vector3(0, 4.6, 2.2) }, uLc: { value: new T.Vector3(1.9, 1.15, .62) }, uK: { value: 3.6 }, uEsc: { value: .45 }, uLuna: { value: .55 } })); fTrono.add(m); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) llama(s * 1.62, .32, 3.3 + i * 2.1); E.alTrono = () => { if (E.vuelo < .3) { fTrono.clear(); tronoListo(); } }; }
  function tronoListo() { fTrono.add(mallaLugar(E.lT, { uFx: E.u.uFx, uK: E.uFuego }, { max: 13, noche: 1.5 })); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) llama(s * 1.68, .30, 3.3 + i * 2.1 + (i ? 0 : 1.3), .8); llama(s * 2.98, .98, 1.58, .8); llama(s * 2.12, 1.66, .62, .8); } }
  const limpia = () => { E.alegre = E.huele = false; };
  if (M.liviano) E.alLiviano();
  return {
    alCortarse(f) { v.alCortarse(() => { E.viaja?.f(); E.espera?.f(); f(); }); },
    zona(f) { E.zona = f; E.alMedir(); },
    nivel(n, e) { limpia(); Object.assign(E, { finM: 0, vuelo: 0 }); E.fin = 0; if (gTrono) gTrono.visible = false; E.piso.visible = E.peligro.visible = true; E.fies.scale.setScalar(1); E.P.r = E.P.rM = E.V.r = E.V.rM = 0; E.osc = E.oscM = E.sopla = 0; E.arma(n, e); },
    casilla(px, py) { M.cam.updateMatrixWorld(); rayoDe.setFromCamera(new T.Vector2(px / M.w * 2 - 1, 1 - py / M.h * 2), M.cam); const p = new T.Vector3; return rayoDe.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p) ? { x: p.x + 2, y: -p.z } : { x: -9, y: -9 }; },
    marcas({ peligro, vecinas, huella }) { for (let i = 0; i < 40; i++) E.mkM[i * 4] = E.mkM[i * 4 + 1] = E.mkM[i * 4 + 2] = 0; const pone = (x, y, c) => { if (x >= 0 && y >= 0 && x < ANCHO && y < ALTO) E.mkM[(y * ANCHO + x) * 4 + c] = 1; }; peligro.forEach(k => pone(...k.split(',').map(Number), 0)); vecinas.forEach(c => pone(...c, 1)); if (huella) pone(...huella, 2); E.huele = !!huella; if (huella && huella.join() !== E.P.b.join()) E.P.rM = rumbo(E.P.b, huella); },
    avanza(de, r) {
      limpia(); const { e } = r, mov = e.p.join() !== de.p.join(); Object.assign(E.P, { a: de.p, b: mov ? e.p : de.p }); if (mov && !r.lleva) E.P.rM = rumbo(de.p, e.p); if (de.v) { Object.assign(E.V, { a: de.v, b: e.v.join() === de.v.join() ? de.v : e.v }); if (e.v.join() !== de.v.join()) E.V.rM = rumbo(de.v, e.v); }
      E.t0 = de.t; E.t1 = e.t; E.f = 0; E.dur = r.dura ?? .27; E.ahora(e.t); if (mov) E.florece(e.p, e.t); if (E.enAgua(e.p) && mov && !r.lleva) { E.gota.position.set(e.p[0] - 2, 0, -e.p[1]); E.tGota = v.t + .12; }
      if (E.n.peligro.tipo === 'montanas' && Object.keys(E.n.peligro.filas).some(y => { const [a, b] = R.dientes(E.n, +y, e.t); return a + b >= ANCHO; })) setTimeout(() => { E.s.temblor = 1.1; }, 200);
      return espera(E.dur + .03);
    },
    golpe() { E.s.temblor = 1.6; E.vivoM = 0; E.puff[0].position.copy(E.pe.position); E.puff[1].position.copy(E.vi.position); E.tPuff = v.t; return espera(.75); },
    vuelve(e) { limpia(); const p = E.P.b, a = E.V.b; E.pon(e); E.t0 = E.tv; E.t1 = e.t; E.f = 0; E.dur = .3; if (E.vivoM) { Object.assign(E.P, { a: p }); if (e.v) Object.assign(E.V, { a }); } E.vivoM = 1; E.flo = E.flo.filter(o => (o.userData.t <= e.t) || (o.visible = false)); E.ahora(e.t); return espera(.34); },
    // la serpiente da un paso de su ronda y nadie más se mueve
    ronda(t) { E.t0 = E.t1; E.t1 = t; E.f = 0; E.dur = .32; return espera(.33); },
    // con la luz apagada quedan los viajeros y el camino, sin la serpiente
    oscuro(si) { E.oscM = si ? 1 : 0; },
    turno(t) { E.ahora(t); },
    niega(r) { const [a, b] = R.RUMBOS[r]; E.P.rM = Math.atan2(-a, b); },
    festeja() { E.alegre = true; E.fies.position.copy(E.pe.position); E.tFies = v.t; E.anillo.position.set(E.pe.position.x, .05, E.pe.position.z); return espera(1.35); },
    // la calzada de las ofrendas, hasta el trono
    final() {
      limpia(); if (!gTrono) { gTrono = new T.Group; gTrono.add(fTrono); if (E.lT) tronoListo(); else tronoSimple(); const r = rayo([1.1, .70, .28], 5, 9); r.position.set(0, 1.5, -2.6); r.material.uniforms.uK.value = .40; gTrono.add(r); gTrono.position.set(0, 0, -37); E.esc.add(gTrono); }
      gTrono.visible = true; E.piso.visible = E.peligro.visible = false; E.flores.forEach(f => { f.visible = false; }); E.k = 0; E.finM = 1; E.fin = 1; E.monta = false; if (M.reducido) { E.vuelo = 1; return Promise.resolve(); } E.vuelo = 0; return new Promise(ok => { E.viaja = { t: v.t, f: ok }; });
    },
    salta() { if (E.viaja) E.viaja.t = Math.min(E.viaja.t, v.t - 6.6); },
    prueba: v,
  };
}
