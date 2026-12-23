/* El Puente de Rama: el mar entre la India y Lanka al atardecer. El módulo dice qué
   piedra va en qué casillas y esta escena la hace caer, flotar y brillar.

   El tablero tiene 3 casillas de ancho y crece hacia Lanka: la casilla (x, fila) está en
   el mundo en X = x - 1, Z = -fila, con la fila contada desde la primera del día 1. */
import { T, G } from './motor.js';
import { Base, vivir, paso, mezcla } from './base.js';
import { Particulas, Fondo, Anillo } from './efectos.js';
import { caja, cil, toro, bola, pieza, mueve, junta, ruido, materialPiedra, malla, resplandor, rayo } from './formas.js';
import { traeLugar, traeDibujos, juego, quita as sacaMalla } from './islas-listas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], MADERA = [.36, .20, .11], ALTO = .20, FILAS = 35, por = (a, k) => a.map(x => x * k);
// «Rama» en devanagari, en una caja de 139 × 100
const RAMA = 'M34 29 36 26Q37 28 38 31Q38 34 38 37Q38 42 36 46Q34 50 30 53Q26 56 21 58L20 55Q24 58 27 61Q30 64 34 67Q37 70 41 73L32 82Q23 75 17 69Q12 63 8 58Q5 55 4 52Q3 50 3 47Q3 44 5 42Q7 40 11 40Q14 40 17 42Q20 44 24 48L16 46Q21 44 23 42Q24 39 24 35Q24 33 24 30Q23 28 22 26L27 29H0V18H46V29ZM66 29V80H52V29H44V18H75V29ZM131 29V80H117V58H99V60Q99 64 97 66Q95 68 92 68Q89 68 87 66Q84 65 82 63Q80 60 78 58Q77 55 77 53Q77 51 78 49Q80 47 84 47H85V29H74V18H140V29ZM117 29H99V47H117Z';

const F_MAR = /* glsl */`uniform float uK,uFiesta;uniform sampler2D tO;uniform vec4 uDia;uniform vec3 uSol;uniform float uLanka;
vec3 cielo(vec3 d){
  float h=max(d.y,0.),l=max(0.,dot(d,uSol));float n=fb(vec2(d.x*.55+uT*.0025,h*2.2)),m=fb(vec2(d.x*1.4-uT*.004,h*5.+.3));
  vec3 c=mix(vec3(1.05,.47,.20),vec3(.62,.22,.32),smoothstep(0.,.16,h));c=mix(c,vec3(.20,.11,.36),smoothstep(.10,.40,h));c=mix(c,vec3(.045,.045,.17),smoothstep(.32,.85,h));
  c+=vec3(1.5,.75,.28)*(pow(l,10.)*.35+pow(l,90.)*.8)+vec3(2.2,1.6,.9)*smoothstep(.9986,.9990,l);
  float nu=smoothstep(.50,.78,n*.65+m*.35)*exp(-h*2.4);c=mix(c,mix(vec3(.34,.12,.26),vec3(1.65,.75,.36),pow(l,5.)*.8+.12),nu*.75);
  c=mix(c,mix(vec3(.60,.26,.24),vec3(.030,.035,.14),smoothstep(0.,.22,h))+c*.10,uFiesta*.92);
  vec2 e=vec2(d.x/max(.2,-d.z),d.y)*90.;float s=step(.985,hash(floor(e)));c+=vec3(.9,.92,1.)*s*smoothstep(.32,0.,length(fract(e)-.5))*smoothstep(.28-.24*uFiesta,.6-.4*uFiesta,h)*(.5+.5*sin(uT*1.6+hash(floor(e)+3.)*400.));
  // la fiesta de los dioses: una Vía Láctea sobre el puente
  c+=mix(vec3(.55,.42,.85),vec3(1.1,.85,.6),m)*uFiesta*exp(-pow((d.x+(n-.5)*.35)*5.,2.))*smoothstep(.02,.30,h)*(.25+2.2*m*m);return c;}
// oleaje: seis ondas en distintas direcciones, torcidas por ruido. Devuelve altura y pendiente
vec3 olas(vec2 p,float le){vec2 w=p+(vec2(fb(p*.045+uT*.004),fb(p.yx*.05-uT*.004))-.5)*2.2,g=vec2(0.);float h=0.,A=.50,F=2.3,a=.35;for(int i=0;i<6;i++){vec2 D=vec2(sin(a),cos(a));float x=dot(D,w)*F+uT*sqrt(F)*.95,e=exp(sin(x)-1.),q=e*cos(x);h+=A*e;g+=D*q*A*F*.5;w+=D*q*A*.14;A*=mix(.42,.64,le);F*=1.62;a+=2.17;}return vec3(h,g);}
// la red de luz que dibuja el sol en el agua (efecto clásico de Dave Hoskins)
float red(vec2 q){vec2 p=mod(q,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float t=uT*.55*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}return pow(abs(1.17-pow(c/4.,1.4)),7.);}
vec2 ocupa(vec2 q){return texture2D(tO,(q+3.5)/vec2(7.,41.)).rg;}
void main(){
  vec3 d=normalize(vR),c;if(d.y>=-.0005)c=cielo(d);
  else{
    float t=-cameraPosition.y/d.y;vec3 p=cameraPosition+d*t;float le=exp(-t*.045);vec3 o=olas(p.xz,le);
    vec3 n=normalize(vec3(-o.y*.42*(le+.12),1.,-o.z*.42*(le+.12))),r=reflect(d,n);r.y=abs(r.y);r=normalize(r);
    float fr=.03+.93*pow(1.-max(dot(-d,n),0.),4.),f=fb(p.xz*.23+uT*.013)*.55+fb(mat2(.8,.6,-.6,.8)*p.xz*.081-uT*.006)*.45,cr=smoothstep(.40,1.0,o.x);
    vec3 a=mix(vec3(.006,.095,.17),vec3(.03,.44,.46),cr*.9+(f-.5)*.35);a=mix(a,vec3(.05,.50,.46),smoothstep(-5.,2.6,p.z)*.45);
    c=mix(a,cielo(r),fr);c*=1.+clamp(o.y*.5-o.z*.9,-.5,.9)*le;c+=mix(vec3(.10,.55,.52),vec3(1.3,.75,.40),smoothstep(-3.,-16.,p.z-cameraPosition.z)*.6)*min(1.4,red(p.xz*2.5+o.yz*.4+vec2(f,-f)*4.))*(.25+.9*cr)*le*.62;c+=vec3(1.5,.62,.24)*max(0.,-n.z)*max(0.,-n.z)*1.1;c+=vec3(2.4,1.4,.6)*pow(max(0.,dot(r,normalize(uSol+vec3(0.,.42*le,0.)))),70.)*.9;
    c+=vec3(.70,.80,.78)*smoothstep(.86,1.12,o.x+(f-.5)*.7)*(.25+.75*smoothstep(.35,.6,fb(p.xz*.31-uT*.02)))*.50*le;
    // casillas: x de 0 a 2, fila hacia el fondo
    vec2 q=vec2(p.x+1.,-p.z);vec2 oc=ocupa(q);
    float bo=smoothstep(.04,.42,oc.r+(f-.5)*.34)*smoothstep(1.,.45,oc.r);c+=vec3(.75,.80,.82)*bo*(.10+1.1*f*f+.25*cr+.8*min(1.,red(p.xz*3.4+f*5.)));c*=1.-.45*smoothstep(.3,.9,oc.r);
    if(uDia.z>0.&&q.x>-.5&&q.x<2.5&&q.y>uDia.x-.5&&q.y<uDia.y-.5){
      vec2 i=floor(q+.5),u=abs(q-i);vec4 z=texelFetch(tO,ivec2(i+3.),0);float li=1.-step(.5,z.r);
      float b=max(u.x,u.y);float px=fwidth(q.y)*1.2+.012;float lin=smoothstep(px,0.,abs(b-.455))*step(b,.47+px);float es=smoothstep(.22,.40,min(u.x,u.y));
      c=mix(c,c*.72+vec3(.05,.11,.13),li*step(b,.46)*uDia.z*.8);c+=vec3(1.7,1.12,.46)*lin*li*uDia.z*(.30+.75*es);c+=vec3(1.3,.95,.42)*step(.5,z.g)*step(b,.46)*(.45+.12*sin(uT*5.));
    }
    // reflejo de las luces de Lanka y bruma del horizonte
    c+=vec3(1.7,.95,.35)*exp(-pow(p.x*.16+(o.x-.7)*2.,2.))*smoothstep(-22.,-46.,p.z)*.26*uLanka;c=mix(c,cielo(vec3(d.x,.004,d.z))*.92,1.-exp(-max(0.,t-14.)*.022));
  }
  gl_FragColor=vec4(c*uK,1.);}`;

// piedra tallada de varias casillas: tapa irregular, cantos redondeados y nada por dentro
function roca(casillas, semilla, color) {
  const hay = (x, y) => casillas.some(c => c[0] === x && c[1] === y), P = [], n = 9, S = semilla * 7.3;
  const punto = (cx, cy, u, v, baja) => {
    // distancia al borde de la forma, solo por los lados sin vecino
    const lados = [[u, -1, 0], [1 - u, 1, 0], [v, 0, -1], [1 - v, 0, 1]].filter(([, a, b]) => !hay(cx + a, cy + b)); let ex = 0, ey = 0, m = 9; for (const [q, a, b] of lados) { m = Math.min(m, q); }
    for (const [q, a, b] of lados) { const k = Math.max(0, 1 - q / .5); ex -= a * k * .035; ey -= b * k * .035; }
    // esquinas hacia adentro: donde faltan solo en diagonal
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (hay(cx + a, cy) && hay(cx, cy + b) && !hay(cx + a, cy + b)) m = Math.min(m, Math.hypot(a < 0 ? u : 1 - u, b < 0 ? v : 1 - v));
    let x = cx - .5 + u + ex, y = cy - .5 + v + ey; const r = .13, k = m < r ? 1 - Math.sqrt(1 - (1 - m / r) ** 2) : 0;
    const z = ALTO - k * .10 + ruido(x * 3.1 + S, 1, y * 3.1) * .024 + ruido(x * 9 + S, 2, y * 9) * .010;
    if (baja) { const q = 1 + .0 * baja; x += ruido(x * 5 + S, baja * 6, y * 5) * .035 * q; y += ruido(x * 5, baja * 6 + S, y * 5) * .035 * q; return [x, mezcla(z, -.42, baja), -y]; } return [x, z, -y];
  };
  const cara = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (const [cx, cy] of casillas) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = (a, b) => punto(cx, cy, a / n, b / n, 0); cara(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)); }
    const falda = (f) => { for (let i = 0; i < n; i++) for (let h = 0; h < 4; h++) { const [a, b] = f(i / n), [c, d] = f((i + 1) / n), q = (u, v, k) => punto(cx, cy, u, v, k); cara(q(a, b, (h + 1) / 4), q(c, d, (h + 1) / 4), q(c, d, h / 4), q(a, b, h / 4)); } };
    if (!hay(cx, cy - 1)) falda(t => [t, 0]); if (!hay(cx, cy + 1)) falda(t => [1 - t, 1]); if (!hay(cx - 1, cy)) falda(t => [0, 1 - t]); if (!hay(cx + 1, cy)) falda(t => [1, t]);
  }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); return suave(g, color, S);
}
// normales promediadas entre las caras que comparten un punto, y vetas de color
function suave(g, color, S) {
  const P = g.attributes.position, n = P.count, M = new Map, K = [], N = new Float32Array(n * 3), C = new Float32Array(n * 3), a = new T.Vector3, b = new T.Vector3, c = new T.Vector3;
  for (let i = 0; i < n; i++) K[i] = `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)}`;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); b.sub(a); c.sub(a); b.cross(c); for (let j = 0; j < 3; j++) { const s = M.get(K[i + j]); s ? s.add(b) : M.set(K[i + j], b.clone()); } }
  for (let i = 0; i < n; i++) { a.copy(M.get(K[i])).normalize(); N.set([a.x, a.y, a.z], i * 3); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = .82 + .30 * ruido(x * 2 + S, y * 9, z * 2) + .16 * ruido(x * 8, y * 14, z * 8 + S); for (let j = 0; j < 3; j++) C[i * 3 + j] = color[j] * q; }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return junta([{ g, c: C, m: 0, e: 0 }]);
}
const COLORES = [[.60, .44, .36], [.52, .40, .40], [.64, .50, .36], [.50, .36, .30], [.58, .46, .44], [.55, .42, .32]];

/* Un vanara, del pueblo mono: 0,5 de alto, parado sobre el origen, mirando a Lanka. */
function vanara({ piel = [.42, .24, .13], ropa = [.62, .16, .10], corona = 0, vuela = 0 } = {}) {
  const L = [], cara = [.78, .52, .36], b = (r, o) => L.push(pieza(bola(r, 2), { c: piel, ...o })), tubo = (p, r, c, o = {}) => L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v => new T.Vector3(...v))), 12, r, 7), { c, ...o }));
  b(.080, { p: [0, .235, 0], s: [1, 1.25, .85] }); b(.070, { p: [0, .165, 0], s: [1.05, .9, .95], c: ropa }); b(.074, { p: [0, .375, -.012] }); b(.050, { p: [0, .358, -.055], s: [1, .72, .8], c: cara }); b(.046, { p: [0, .388, -.045], s: [1.2, .7, .7], c: cara });
  for (const s of [-1, 1]) {
    b(.024, { p: [s * .074, .380, 0], s: [.6, 1, 1], c: cara }); b(.0085, { p: [s * .022, .390, -.082], c: [.03, .02, .02] });
    if (vuela) { tubo([[s * .05, .15, 0], [s * .062, .05, .06], [s * .055, -.06, .05]], .026, piel); if (s < 0) tubo([[s * .075, .29, 0], [s * .11, .38, -.06], [s * .07, .52, -.09]], .021, piel); else tubo([[s * .075, .29, 0], [s * .15, .24, -.02], [s * .19, .30, -.08]], .021, piel); }
    else { tubo([[s * .045, .14, 0], [s * .060, .075, -.015], [s * .052, .012, 0]], .025, piel); b(.028, { p: [s * .054, .014, -.018], s: [.9, .55, 1.4] }); tubo([[s * .075, .29, 0], [s * .115, .24, -.015], [s * .105, .165, -.045]], .019, piel); }
    L.push(pieza(toro(.026, .007, 16), { c: ORO, m: 1, p: vuela && s < 0 ? [-.105, .36, -.05] : [s * .112, .22, -.03], r: [Math.PI / 2, 0, 0] }));
  }
  tubo(vuela ? [[0, .15, .06], [.02, .10, .16], [.0, .20, .27], [-.03, .33, .28], [0, .40, .22]] : [[0, .14, .06], [.03, .10, .15], [.06, .20, .22], [.03, .32, .21], [.05, .38, .15]], .012, piel);
  L.push(pieza(toro(.066, .012, 24), { c: ORO, m: 1, p: [0, .195, 0], r: [Math.PI / 2, 0, 0] }));
  if (corona) { L.push(pieza(cil(.040, .066, .055, 16), { c: ORO, m: 1, p: [0, .440, 0] }), pieza(new T.ConeGeometry(.034, .075, 14), { c: ORO, m: 1, p: [0, .50, 0] }), pieza(toro(.066, .009, 24), { c: ORO, m: 1, p: [0, .415, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.070, .012, 24), { c: ORO, m: 1, p: [0, .305, -.005], r: [Math.PI / 2 - .2, 0, 0] })); if (vuela) L.push(pieza(cil(.010, .010, .26, 8), { c: ORO, m: 1, p: [.20, .36, -.10], r: [-.5, 0, 0] }), pieza(bola(.052, 3), { c: ORO, m: 1, p: [.20, .49, -.165] })); }
  return junta(L);
}
// lo que Nala agrega cuando el tramo está firme: barandas de tronco, sogas y lámparas
function barandas(filas, desde) {
  const L = [];
  for (const s of [-1, 1]) {
    for (let y = 0; y < filas; y++) { const z = -(desde + y); L.push(pieza(cil(.030, .036, .34, 8), { c: MADERA, p: [s * 1.40, ALTO + .14, z + .5], r: [0, y, s * .05] })); if (y % 2 === 0) L.push(pieza(cil(.045, .026, .05, 14), { c: ORO, m: 1, p: [s * 1.40, ALTO + .33, z + .5] }), pieza(bola(.026, 1), { c: [2.6, 1.3, .4], e: 1.6, p: [s * 1.40, ALTO + .365, z + .5], s: [1, 1.7, 1] })); }
    const Q = []; for (let i = 0; i <= filas * 4; i++) Q.push(new T.Vector3(s * 1.40, ALTO + .25 - .07 * Math.sin(i / 4 % 1 * Math.PI), -(desde + i / 4) + .5)); L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(Q), filas * 8, .011, 6), { c: [.70, .54, .32] }));
  }
  return junta(L);
}
const palmera = (x, z, h, s) => { const L = [], P = [[0, 0, 0], [.06 * s, h * .4, 0], [.20 * s, h * .8, 0], [.30 * s, h, 0]].map(v => new T.Vector3(...v)); L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(P), 14, .05, 8), { c: [.30, .20, .14] })); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + s, Q = [0, .3, .6, .9].map(t => new T.Vector3(.30 * s + Math.cos(a) * t * .85, h + .16 * Math.sin(t * 2.6) - t * t * .62, Math.sin(a) * t * .85)); L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(Q), 10, .05, 4), { c: [.10, .20, .09], s: [1, 1, 1] })); } return mueve(L, { p: [x, .1, z] }); };
function orilla() {
  const g = new T.CircleGeometry(1, 40, 0, TAU), L = [], a = new T.SphereGeometry(1, 60, 20, 0, TAU, 0, Math.PI / 2), P = a.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 1 + .10 * ruido(x * 3, 1, z * 3); P.setXYZ(i, x * 9 * q, y * .55 - .10 + ruido(x * 9, 2, z * 9) * .04, z * 3.2 * q); } g.dispose(); a.computeVertexNormals(); L.push(pieza(a, { c: [.66, .46, .30], p: [0, 0, 3.72] }));
  L.push(...palmera(-2.6, 2.6, 2.3, -1), ...palmera(2.9, 2.9, 2.7, 1.1), ...palmera(-4.0, 3.6, 2.9, .8), ...palmera(4.4, 3.9, 2.4, -.9)); return junta(L);
}
// Lanka: la ciudad de oro sobre la montaña Trikuta
function lanka() {
  const L = [], m = new T.SphereGeometry(1, 70, 30, 0, TAU, 0, Math.PI / 2), P = m.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 1 + .22 * ruido(x * 2.6, y * 2, z * 2.6 + 4) + .08 * ruido(x * 8, y * 6, z * 8); P.setXYZ(i, x * 11 * q, y ** 1.5 * 3.4 * q - .15, z * 5 * q); } m.computeVertexNormals(); L.push(pieza(m, { c: [.30, .24, .20] }));
  const torre = (x, y, z, r, h) => { L.push(pieza(cil(r, r * 1.1, h, 16), { c: ORO, m: 1, p: [x, y + h / 2, z] }), pieza(cil(r * 1.12, r * 1.5, 1.4, 16), { c: por(ORO, .8), m: 1, p: [x, y - .7, z] })); for (let i = 1; i < 4; i++) L.push(pieza(cil(r * 1.22, r * 1.05, r * .25, 16), { c: ORO, m: 1, p: [x, y + h * i / 3.2, z] })); L.push(pieza(bola(r * 1.15, 3), { c: ORO, m: 1, p: [x, y + h + r * .3, z], s: [1, 1.1, 1] }), pieza(new T.ConeGeometry(r * .30, r * 2.2, 10), { c: ORO, m: 1, p: [x, y + h + r * 2.3, z] })); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) L.push(pieza(caja(r * .28, h * .10, .04), { c: [2.6, 1.4, .5], e: 1.3, p: [x + (i - 1) * r * .55, y + h * (.18 + k * .30), z + r * 1.02] })); };
  torre(0, 3.0, 1.2, .62, 2.6); torre(-1.7, 2.4, 1.6, .42, 1.9); torre(1.7, 2.4, 1.6, .42, 1.9); torre(-3.4, 1.8, 2, .36, 1.5); torre(3.4, 1.8, 2, .36, 1.5); torre(-5.2, 1.0, 2.4, .30, 1.2); torre(5.2, 1.0, 2.4, .30, 1.2); torre(-.95, 2.2, 2.5, .26, 1.3); torre(.95, 2.2, 2.5, .26, 1.3);
  for (let i = 0; i < 26; i++) { const x = -6.4 + i * .512; const y = .75 + 1.35 * Math.cos(x / 6.4 * 1.35) ** 1.4, z = 3.9 - Math.abs(x) * .12; L.push(pieza(caja(.53, .9, .30), { c: por(ORO, .8), m: 1, p: [x, y - .15, z] }), pieza(caja(.56, .07, .38), { c: ORO, m: 1, p: [x, y + .32, z] })); for (const k of [-.15, .15]) L.push(pieza(caja(.14, .16, .22), { c: ORO, m: 1, p: [x + k, y + .42, z] })); if (i % 3 === 1) L.push(pieza(caja(.12, .20, .04), { c: [2.6, 1.4, .5], e: 1.2, p: [x, y - .05, z + .16] })); } return junta(L);
}

// la ardilla del día 4, con sus tres rayas: 0,3 de alto, mirando a Lanka
function ardillita() {
  const c = [.62, .40, .22], claro = [.86, .70, .50], L = [], b = (r, o) => L.push(pieza(bola(r, 2), { c, ...o }));
  b(.10, { p: [0, .11, 0], s: [.85, .85, 1.35] }); b(.068, { p: [0, .19, -.13] }); b(.034, { p: [0, .172, -.185], c: claro });
  for (const s of [-1, 1]) { b(.020, { p: [s * .042, .252, -.115], s: [.7, 1.2, .6] }); b(.010, { p: [s * .040, .205, -.183], c: [.03, .02, .02] }); b(.030, { p: [s * .055, .03, -.08], s: [.8, .6, 1.3] }); b(.040, { p: [s * .065, .04, .07], s: [.8, .7, 1.3] }); }
  for (const x of [-.034, 0, .034]) L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3([[x, .165, -.09], [x * 1.15, .198, 0], [x, .165, .10]].map(v => new T.Vector3(...v))), 10, .010, 6), { c: [.16, .09, .05] }));
  L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .10, .11], [0, .13, .22], [0, .27, .25], [0, .36, .18]].map(v => new T.Vector3(...v))), 16, .048, 8), { c: [.70, .48, .28] }), pieza(bola(.056, 2), { c: claro, p: [0, .37, .165] }));
  return junta(L);
}

// la piedra dibujada de antemano, envuelta por los tres lados: cada pieza empieza en otro lugar del dibujo (uSem)
const VACIA = c => { const t = new T.DataTexture(new Uint8Array(c), 1, 1); t.needsUpdate = true; return t; }, PIEDRA = { tPc: { value: VACIA([200, 200, 200, 255]) }, tPf: { value: VACIA([128, 128, 200, 255]) }, uPi: { value: 0 } };
const F_LOSA = /* glsl */`float hu=1.;if(uPi>.5&&ag+me<.5&&vX.y<.01){vec3 q=(vL+uSem)*.40,b=normalize(vNw);vec3 a1=texture2D(tPf,q.zy).rgb,a2=texture2D(tPf,q.xz).rgb,a3=texture2D(tPf,q.xy).rgb,k=texture2D(tPc,q.zy).rgb*w.x+texture2D(tPc,q.xz).rgb*w.y+texture2D(tPc,q.xy).rgb*w.z;
  hu=a1.b*w.x+a2.b*w.y+a3.b*w.z;a1=a1*2.-1.004;a2=a2*2.-1.004;a3=a3*2.-1.004;vec3 e=M*vec3(a2.x*w.y+a3.x*w.z,a1.y*w.x+a3.y*w.z,a1.x*w.x+a2.y*w.y)/length(M[0]);N=normalize(b-(e-b*dot(e,b))*1.05);
  al=mix(vec3(dot(vC,vec3(.333))),vC,.55)*k*k*2.1*mix(.42,1.,smoothstep(.0,.10,vW.y));}`;

class Mar extends Base {
  constructor(M) {
    super(M); const { esc, s } = this; Object.assign(s, { vin: .40, brillo: .55, croma: .0010 }); this.luzC = [1.5, .8, .4]; this.luzD = [0, .25, -1]; this.flashC = [1, .9, .7]; this.zona = () => null; this.k = 0; this.atras = 0; this.desde = 0; this.filas = 5; this.ver = 0; this.verM = 0; this.cam0 = null; this.fiesta = 0; this.fiestaM = 0; this.salpica = [];
    this.oc = new Uint8Array(7 * 41 * 4); this.tO = new T.DataTexture(this.oc, 7, 41, T.RGBAFormat, T.UnsignedByteType); this.tO.minFilter = this.tO.magFilter = T.LinearFilter; this.tO.needsUpdate = true; this.dia = new T.Vector4(0, 5, 0, 0);
    this.fondo = new Fondo(F_MAR, { uK: { value: 0 }, uFiesta: { value: 0 }, tO: { value: this.tO }, uDia: { value: this.dia }, uSol: { value: new T.Vector3(-.20, .075, -1).normalize() }, uLanka: { value: 1 } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    // la piedra se tiñe del color del agua cuando se hunde
    const u = this.u = { uLp: { value: new T.Vector3(0, .9, 0) }, uLc: { value: new T.Vector3(1.6, .85, .40) }, uK: { value: .55 }, uEsc: { value: 1 }, uFx: { value: 1 }, uLuna: { value: .95 }, uOro: { value: 0 }, uSem: { value: new T.Vector3 }, ...PIEDRA };
    this.mat = (x = {}) => { const m = materialPiedra({ ...u, ...x }); m.fragmentShader = m.fragmentShader.replace('uniform vec3 uLp', 'uniform sampler2D tPc,tPf;uniform vec3 uSem;uniform float uPi;uniform float uOro;uniform vec3 uLp').replace('vec3 l=uLp-vL;', F_LOSA + 'vec3 l=uLp-vL;').replace('vec3(.17,.17,.34),cielo)', 'vec3(.17,.17,.34),cielo)*mix(.35,1.35,hu)').replace(/c=mix\(c,vec3\(\.17,\.12,\.30\)[^;]*;/, `c+=al*vec3(1.35,.62,.26)*max(0.,dot(N,normalize(vec3(-.30,.30,-.75))))*1.2;c+=vec3(1.5,.9,.32)*uOro*(.10+.5*pow(1.-max(dot(N,V),0.),2.));c=mix(c,vec3(.02,.13,.16),smoothstep(.03,-.20,vW.y)*.9);if(vW.y<-.34)discard;`); return m; };
    const m0 = this.mat(); this.m0 = m0; const lj = this.mat({ uEsc: { value: .30 }, uLuna: { value: .75 }, uK: { value: 0 } });
    this.costa = malla(orilla(), m0); esc.add(this.costa); this.lanka = malla(lanka(), lj); this.lanka.position.set(0, 0, -(FILAS + 5.2)); esc.add(this.lanka); this.resL = resplandor([1.8, .95, .35], 15); this.resL.position.set(0, 3.8, -(FILAS + 3)); this.resL.material.uniforms.uK.value = .32; esc.add(this.resL);
    this.falta = 2.5; Promise.all([traeDibujos('piedra-color', 'piedra-forma').then(([c, f]) => { PIEDRA.tPc.value = c; PIEDRA.tPf.value = f; PIEDRA.uPi.value = 1; }), traeLugar('puente').then(l => this.listo(l))]).catch(e => console.warn('Puente simple:', e.message)).finally(() => { this.falta = 0; });
    this.tramos = new T.Group; esc.add(this.tramos); this.piezas = new Map; this.escollos = new T.Group; esc.add(this.escollos);
    const c = document.createElement('canvas'); c.width = 278; c.height = 200; const x = c.getContext('2d'); x.scale(2, 2); x.fillStyle = '#fff'; x.fill(new Path2D(RAMA)); this.tRama = new T.CanvasTexture(c); this.tRama.anisotropy = 4;
    const gv = vanara(), gn = vanara({ piel: [.60, .38, .20], ropa: [.12, .24, .46], corona: 1 }), mv = this.mat({ uK: { value: .8 } }); this.gente = Array.from({ length: 11 }, (_, i) => { const q = malla(i ? gv : gn, mv); q.userData = { f: i * 1.7, x: ((i * 37) % 23) / 11.5 - 1, z: ((i * 53) % 19) / 19, e: i ? 1.05 + (i % 3) * .10 : 1.35 }; esc.add(q); return q; });
    this.han = new T.Group; this.han.add(malla(vanara({ piel: [.72, .40, .18], ropa: [.72, .14, .08], corona: 1, vuela: 1 }), this.mat({ uK: { value: 1.3 }, uLp: { value: new T.Vector3(0, .5, -.5) } }))); this.haloH = resplandor([2, 1.2, .4], 1.8); this.haloH.position.y = .25; this.haloH.material.uniforms.uK.value = .5; this.han.add(this.haloH); this.han.visible = false; esc.add(this.han);
    esc.add(this.estela = new Particulas({ tipo: 'polvo', n: 1, semilla: 4, orden: 21, gen: () => ({ p: [0, -9, 0] }), c0: [0, 0, 0] })); this.chispas = this.rastro();
    esc.add(this.motas = new Particulas({ tipo: 'polvo', n: 90, semilla: 12, orden: 22, gen: r => ({ p: [(r() - .5) * 7, r() * 3, -r() * 9], v: [(r() - .5) * .12, .02 + r() * .06, 0], t0: -r() * 11, vida: 11, tam: .008 + r() * .014 }), arr: .01, bucle: 11, turb: .7, c0: [1.6, .9, .4], c1: [1.2, .6, .7] }));
    this.agua = Array.from({ length: 3 }, (_, i) => { const p = new Particulas({ reloj: true, tipo: 'gota', n: 110, semilla: 40 + i, orden: 19, grav: [0, -4.6, 0], arr: .5, estira: .03, c0: [.75, .95, 1.0], c1: [.10, .34, .40], gen: r => { const a = r() * TAU, v = .4 + r() * 1.1, l = .55 + r() * .4; return { p: [Math.cos(a) * l, .02, Math.sin(a) * l], v: [Math.cos(a) * v, 1.4 + r() * 2.0, Math.sin(a) * v], t0: r() * .08, vida: .5 + r() * .55, tam: .012 + r() * .026 }; } }), n = new Anillo([1.0, 1.1, 1.1], { piso: true, tam: 2.4 }); n.position.y = .04; esc.add(p, n); p.visible = false; return { p, n, t: -99 }; }); this.nA = 0;
  }
  // la ciudad, la costa y las piedras preparadas de antemano, cuando llegan
  listo(l) {
    const { esc } = this, uK = { value: 1 }, j = this.j = juego(l, { uK, uFx: this.u.uFx }, { max: 106, cada: 24, noche: 1.15, luz: .8, mar: 1 }), a = j.una(0), b = j.una(1); a.position.set(0, 0, -(FILAS + 5.2)); esc.add(a, b); sacaMalla(this.lanka, this.costa); this.lanka = a; this.costa = b;
    this.escollos.children.forEach(m => { m.geometry.dispose(); }); const L = this.dondeE ?? []; this.escollos.clear(); L.forEach(p => this.escollo(...p));
  }
  escollo(x, z, i) { if (!this.j) return false; const m = this.j.una(2 + i % 3), g = new T.Group; g.add(m); g.rotation.y = i * 1.9; g.position.set(x, .05, z); this.escollos.add(g); return true; }
  // el polvo de oro que deja Hanuman: cada mota nace donde él pasa
  rastro() { const n = 160, g = new T.BufferGeometry; this.rp = new Float32Array(n * 3).fill(-99); this.rt = new Float32Array(n).fill(-99); g.setAttribute('position', new T.BufferAttribute(this.rp, 3)); g.setAttribute('aT', new T.BufferAttribute(this.rt, 1)); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uT: G.uT, uA: { value: 800 } }, vertexShader: 'attribute float aT;uniform float uT,uA;varying float v;void main(){v=clamp((uT-aT)/1.5,0.,1.);vec3 p=position;p.y-=v*v*.35;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=uA*.10*(1.-v*.7)/gl_Position.w;}', fragmentShader: 'varying float v;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(2.4,1.4,.45)*pow(max(0.,1.-r),2.5)*(1.-v)*(1.-v),0.);}' }), p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 21; this.esc.add(p); this.ri = 0; return p; }
  // quieta, alcanza con la mitad de los cuadros
  get activa() { return !!(this.vuela || this.viaja || this.tiro || this.lista || this.fiestaM) || this.k < .97 || this.falta > 0 || (this.tA ?? 0) < (this.hasta ?? 0); }
  alLiviano() { [this.motas].forEach(h => { h.visible = false; }); }
  alMedir() { const { M } = this; this.z = this.zona() ?? { x: M.w / 2, y: M.h * .42, ancho: M.w, alto: M.h * .55 }; this.chispas.material.uniforms.uA.value = M.H; }
  marca(casillas, canal, v) { for (const [x, y] of casillas) { const i = ((y + 3) * 7 + x + 3) * 4 + canal; if (y > -4 && y < 38) this.oc[i] = v; } this.tO.needsUpdate = true; }
  chapuzon(x, z, k = 1) { const a = this.agua[this.nA++ % 3]; a.t = this.tA; a.p.position.set(x, 0, z); a.n.position.set(x, .04, z); a.p.scale.setScalar(k); a.n.tam = 2.4 * k; }
  // dónde mira la cámara: del tablero (0) a la vista de Lanka (1), y el vuelo final
  camara(t, q) {
    const { M, z } = this, c = M.cam, tg = Math.tan(c.fov * Math.PI / 360), cen = this.cen, R = this.filR, v = this.ver;
    // el tramo entero entra en la zona de juego: 3 casillas de ancho, R de fondo vistas a 50 grados
    const d = Math.max(4.2 / (2 * tg) * M.h / z.ancho + R * .30, (R + .9) * .80 / (2 * tg) * M.h / z.alto + .6), a = .90, cy = mezcla((z.y / M.h), .5, v);
    c.setViewOffset(M.w, M.h, mezcla(M.w / 2 - z.x, 0, v), (.5 - cy) * M.h, M.w, M.h);
    const p = new T.Vector3(0, Math.sin(a) * d, -cen + Math.cos(a) * d), m = new T.Vector3(0, 0, -cen), dv = M.vertical ? 1.25 : 1, p1 = new T.Vector3(1.5, 1.75 * dv, -(this.desde - 5.5 * dv)), m1 = new T.Vector3(0, 1.5 * dv, -(this.desde + 13));
    if (this.vuelo != null) { const f = this.vuelo; p1.set(Math.sin(f * 5) * 1.6, 1.5 + Math.sin(f * Math.PI) * 2.6, 6 - f * 31); m1.set(0, 1.4 + f * 1.4, -(FILAS + 3)); }
    p.lerp(p1, v); m.lerp(m1, v); p.x += M.incl.x * .30 * q + Math.sin(t * 63) * this.s.temblor * .02; p.y += M.incl.y * .16 * q; c.position.copy(p); c.lookAt(m); c.updateMatrixWorld();
  }
  cada(t) {
    const { M } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = k => q ? 1 - Math.exp(-dt * k) : 1; this.tA = t; if ((this.falta -= dt) <= 0) this.k += (1 - this.k) * va(2); this.ver += (this.verM - this.ver) * va(2.0); this.fiesta += (this.fiestaM - this.fiesta) * va(1); const ce = this.desde + (this.filas - 1 - this.atras) / 2, R = this.filas + this.atras; this.cen = this.cen == null ? ce : this.cen + (ce - this.cen) * va(2.2); this.filR = this.filR == null ? R : this.filR + (R - this.filR) * va(2.2);
    if (this.viaja) { const f = (t - this.viaja.t) / 7.5; this.vuelo = f * f * (3 - 2 * f); if (f >= 1) { this.vuelo = 1; const g = this.viaja.f; this.viaja = null; g(); } }
    this.camara(t, q); this.s.temblor *= Math.exp(-dt * 6);
    this.dia.set(this.desde, this.desde + this.filas, 1 - this.ver, 0);
    if (this.tiro) { const w = this.tiro, f = Math.min(1, (t - w.t) / w.d); w.o.x = mezcla(w.a[0], w.b[0], f); w.o.z = mezcla(w.a[1], w.b[1], f); w.o.y = .5 * (1 - f) + Math.sin(f * Math.PI) * 1.7; w.o.g.position.set(w.o.x, w.o.y, w.o.z); if (f >= 1) { this.tiro = null; w.f(); } }
    this.cadaArena(t, dt, va);
    for (const o of this.piezas.values()) this.muevePieza(o, t, dt, q);
    for (const a of this.agua) { const e = t - a.t; a.p.visible = e < 1.4; a.p.u.uT.value = e; a.n.pone(Math.min(1, Math.max(0, e / 1.1))); }
    // la gente espera al borde de lo construido; al festejar, salta
    const fr = this.frente ?? -.6; this.fz = this.fz == null ? fr : this.fz + (fr - this.fz) * va(.9); const an = Math.min(1, Math.abs(fr - this.fz)); this.gente.forEach((g, i) => { const o = g.userData, sa = Math.max(an, this.alegria ?? 0), fi = this.vuelo != null; g.position.set(o.x * (fi ? .95 : 1.25), (this.fz > -.4 || fi ? ALTO : .36) + Math.abs(Math.sin(t * 5.2 + o.f)) * .17 * sa * q, fi ? -(this.vuelo * 26 + 2 + i * .95) : -(this.fz - .15 - o.z * 1.5 - (i % 3) * .28)); g.scale.setScalar(o.e); g.rotation.y = Math.sin(t * .8 + o.f) * .35 * (1 - sa) - o.x * .2; });
    if (this.alegria) this.alegria = Math.max(0, this.alegria - dt * .45);
    // Hanuman
    if (this.vuela) { const w = this.vuela, f = Math.min(1, Math.max(0, (t - w.t) / w.d)), p = w.c.getPoint(f), n = w.c.getTangent(f); this.han.visible = f < 1; this.han.position.copy(p); this.han.rotation.set(-1.05 + n.y * .5, Math.atan2(-n.x, -n.z), 0, 'YXZ'); this.han.scale.setScalar(w.e); if (q) for (let j = 0; j < 2; j++) { const i = this.ri++ % this.rt.length, r = () => (Math.random() - .5) * .22 * w.e; this.rp.set([p.x + r(), p.y + r() + .1, p.z + r()], i * 3); this.rt[i] = t; } const A = this.chispas.geometry.attributes; A.position.needsUpdate = A.aT.needsUpdate = true; w.cada?.(f, p); if (f >= 1) { this.vuela = null; w.f?.(); } }
    this.motas.position.z = -this.cen + 3; G.uLuzK.value = .9; this.fondo.u.uK.value = this.k; this.u.uFx.value = this.k; this.fondo.u.uFiesta.value = this.fiesta; this.resL.material.uniforms.uK.value = .28 + .30 * this.ver; this.fondo.prepara(M);
  }
  // la arena que va dejando la ardilla, y ella saltando de hueco en hueco
  cadaArena(t, dt, va) {
    const C = this.camino, n = C?.length || 0; if (!this.ardilla) { if (!n) return; const g = bola(.40, 3); g.scale(1.08, .34, 1.08); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + ruido(P.getX(i) * 7, 3, P.getZ(i) * 7) * .03); g.computeVertexNormals(); this.gArena = junta([pieza(g, { c: [.86, .66, .40] })]); this.montones = []; this.ardilla = malla(ardillita(), this.mat({ uK: { value: 1.1 } })); this.ardilla.scale.setScalar(1.7); this.esc.add(this.ardilla); }
    this.ardilla.visible = n > 0 && this.vuelo == null; while (this.montones.length < n) { const m = malla(this.gArena, this.m0); m.scale.setScalar(.01); this.esc.add(m); this.montones.push(m); }
    this.montones.forEach((m, i) => { m.visible = i < n; if (i >= n) { m.scale.setScalar(.01); return; } m.position.set(C[i][0] - 1, .03, -(C[i][1] + this.desde)); m.scale.setScalar(m.scale.x + (1 - m.scale.x) * va(9)); }); if (!n) return;
    const a = this.ardilla, [x, y] = C[n - 1], X = x - 1, Z = -(y + this.desde), d = Math.hypot(X - a.position.x, Z - a.position.z), k = va(12); if (d > 6) a.position.set(X, .16, Z); if (d > .05) a.rotation.y = Math.atan2(a.position.x - X, a.position.z - Z); a.position.x += (X - a.position.x) * k; a.position.z += (Z - a.position.z) * k; a.position.y = .16 + Math.min(.22, d * .3) + Math.abs(Math.sin(t * 3)) * .02;
  }
  muevePieza(o, t, dt, q) {
    const m = o.g, k = q ? 1 - Math.exp(-dt * 16) : 1; if (o.cae != null) {
      const e = t - o.cae; if (e < .30 && q) { const f = e / .30; m.position.set(o.x, mezcla(o.y0, 0, f * f), o.z); }
      else { if (!o.toco) { o.toco = 1; this.chapuzon(o.x + o.cx, o.z - o.cy, .7 + o.n * .09); this.s.temblor = .9; this.marca(o.cel, 0, 255); o.alCaer?.(); } const f = e - .30; m.position.set(o.x, q * (-.17 * Math.exp(-f * 3.2) * Math.cos(f * 7.5) + Math.sin(t * .9 + o.f) * .008), o.z); m.rotation.set(Math.sin(f * 6 + 1) * .05 * Math.exp(-f * 2.6) * q, 0, Math.cos(f * 6.6) * .05 * Math.exp(-f * 2.6) * q); }
      o.oro += ((this.alegria ? .35 : .0) - o.oro) * .05; o.rama += ((e > .5 ? 1 : 0) - o.rama) * (q ? .06 : 1);
    } else { m.position.x += (o.x - m.position.x) * k; m.position.y += (o.y - m.position.y) * k; m.position.z += (o.z - m.position.z) * k; m.rotation.set(Math.sin(t * 3) * .02 * q, 0, Math.cos(t * 2.6) * .025 * q); o.oro += ((o.vale ? .75 : .12) - o.oro) * k; o.rama *= .8; }
    o.u.uOro.value = o.oro; o.uR.value = o.rama * (.55 + .18 * Math.sin(t * 1.8 + o.f));
  }
  // arma (o rearma, si giró) la piedra `id` con esas casillas
  piedra(id, forma) {
    const cl = JSON.stringify(forma); let o = this.piezas.get(id); if (o?.cl === cl) return o; if (o) { this.esc.remove(o.g); o.g.traverse(m => m.geometry?.dispose()); }
    const uO = { uOro: { value: 0 }, uLp: { value: new T.Vector3(0, 1.2, 0) }, uK: { value: .25 }, uSem: { value: new T.Vector3 } }, h = [...id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7), g = new T.Group; uO.uSem.value.set(h % 17 * .37, h % 5 * .61, h % 23 * .29); g.add(malla(roca(forma, Math.abs(h % 97), COLORES[Math.abs(h) % 6]), this.mat(uO)));
    const cx = forma.reduce((s, c) => s + c[0], 0) / forma.length, cy = forma.reduce((s, c) => s + c[1], 0) / forma.length, ce = forma.reduce((a, b) => Math.hypot(a[0] - cx, a[1] - cy) < Math.hypot(b[0] - cx, b[1] - cy) ? a : b), uR = { value: 0 };
    const w = new T.Mesh(new T.PlaneGeometry(.78, .56), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { t: { value: this.tRama }, uR }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float uR;void main(){float a=texture2D(t,v).a,b=texture2D(t,v,3.5).a;gl_FragColor=vec4(vec3(2.3,1.25,.38)*(a*.60+b*b*.5)*uR,0.);}' })); w.rotation.x = -Math.PI / 2; w.position.set(ce[0], ALTO + .035, -ce[1]); w.renderOrder = 7; g.add(w); this.esc.add(g);
    if (o) g.position.copy(o.g.position); else g.position.set(0, 2, -this.cen); o = { cl, g, u: uO, uR, cx, cy, n: forma.length, x: 0, y: .6, y0: .6, z: 0, oro: 0, rama: 0, f: h % 7, vale: false, cae: null }; this.piezas.set(id, o); return o;
  }
}

/* Arranca el mar en `lienzo`. Las filas que recibe son las del día en juego. */
export async function abrirMar(lienzo) {
  const v = await vivir(lienzo, M => new Mar(M), { inclina: true }), { M, E } = v, rayoDe = new T.Raycaster, mundo = c => c.map(([x, y]) => [x, y + E.desde]); let previas = [];
  const curva = p => new T.CatmullRomCurve3(p.map(a => new T.Vector3(...a)));
  function suelta(id, forma, x, y, desde = null) { const o = E.piedra(id, forma); previas.length && (E.marca(previas, 1, 0), previas = []); Object.assign(o, { x: x - 1, z: -(y + E.desde), cel: mundo(forma.map(c => [c[0] + x, c[1] + y])), cae: v.t, toco: 0, vale: false }); o.y0 = desde ?? Math.max(.45, o.g.position.y); return new Promise(ok => { o.alCaer = ok; }); }
  function saca(id) { const o = E.piezas.get(id); if (!o) return; if (o.cae != null) E.marca(o.cel, 0, 0); o.cae = null; o.vale = false; }
  function quita(id) { const o = E.piezas.get(id); if (!o) return; saca(id); E.esc.remove(o.g); o.g.traverse(m => m.geometry?.dispose()); E.piezas.delete(id); }
  function escollo(x, y) { const i = E.escollos.children.length; (E.dondeE ??= []).push([x - 1, -(y + E.desde), i]); E.marca([[x, y + E.desde]], 0, 255); if (E.escollo(x - 1, -(y + E.desde), i)) return; const g = bola(.40, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = 1 + .35 * ruido(a * 5 + x * 3, b * 5, c * 5 + y); P.setXYZ(i, a * k * 1.05, b * k * 1.15, c * k * 1.05); } g.computeVertexNormals(); const m = malla(junta([pieza(g, { c: [.24, .27, .25] })]), E.m0); m.position.set(x - 1, .05, -(y + E.desde)); E.escollos.add(m); }
  const manejo = {
    alCortarse(f) { v.alCortarse(() => { E.viaja?.f(); E.vuela?.f?.(); E.tiro?.f(); E.piezas.forEach(o => o.alCaer?.()); f(); }); },
    zona(f) { E.zona = f; E.alMedir(); },
    // arranca un día: `desde` es la primera fila, contada desde la costa
    // `base` son las casillas que ya vienen hechas; `atras`, cuánta costa se ve
    dia({ desde, filas, escollos, base = [], hechos, atras = 0 }) {
      [...E.piezas.keys()].forEach(id => { if (!hechos || !id.startsWith('hecho')) quita(id); }); Object.assign(E, { desde, filas, atras, camino: null, tiro: null, verM: 0, vuelo: null, fiestaM: 0, frente: desde - .6 });
      E.escollos.clear(); E.dondeE = []; E.tramos.clear(); E.oc.fill(0); E.tO.needsUpdate = true;
      // los tramos de los días anteriores
      const m = E.mat({ uLp: { value: new T.Vector3(0, .6, -desde) }, uK: { value: .7 } }); for (const h of hechos) { E.tramos.add(malla(roca(h.casillas, h.desde + 3, [.56, .42, .36]), E.m0)); const r = E.tramos.children.at(-1); r.position.set(-1, 0, -h.desde); E.tramos.add(malla(barandas(h.filas, h.desde), m)); E.marca(h.casillas.map(([x, y]) => [x, y + h.desde]), 0, 255); }
      E.marca([[0, -1], [1, -1], [2, -1], [0, -2], [1, -2], [2, -2]], 0, 0); escollos.forEach(([x, y]) => escollo(x, y));
      if (base.length) { const r = malla(roca(base, desde + 5, [.56, .42, .36]), E.m0); r.position.set(-1, 0, -desde); E.tramos.add(r); E.marca(mundo(base), 0, 255); }
    },
    // la casilla (con decimales) que está debajo de un punto de la pantalla
    casilla(px, py) { const z = new T.Vector2(px / M.w * 2 - 1, 1 - py / M.h * 2); M.cam.updateMatrixWorld(); rayoDe.setFromCamera(z, M.cam); const p = new T.Vector3; return rayoDe.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -ALTO), p) ? { x: p.x + 1, y: -p.z - E.desde } : { x: -9, y: -9 }; },
    // la piedra en la mano; si `vale`, se marcan las casillas donde caería
    lleva(id, forma, x, y, vale) { const nueva = !E.piezas.has(id), o = E.piedra(id, forma); o.cae = null; o.x = x - 1; o.z = -(y + E.desde); o.y = vale ? .42 : .75; o.vale = vale; if (nueva) o.g.position.set(o.x, 1.0, o.z); if (previas.length) E.marca(previas, 1, 0); previas = vale ? mundo(forma.map(c => [c[0] + x, c[1] + y])) : []; if (vale) E.marca(previas, 1, 255); },
    suelta, saca, quita,
    // día 2: la roca que espera en la punta del puente, la mira mientras se apunta y el tiro
    lista(id) { const o = E.piedra(id, [[0, 0]]); o.x = 0; o.z = 1 - E.desde; o.y = .5; o.g.position.set(0, 1.2, o.z); E.lista = o; },
    apunta(arco, pull) {
      if (!E.mira) { const g = bola(.075, 1), m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(2.2,1.5,.6,1.);}' }); E.mira = Array.from({ length: 12 }, () => { const q = malla(g, m); q.renderOrder = 30; E.esc.add(q); return q; }); }
      E.mira.forEach((q, i) => { q.visible = !!arco; if (arco) q.position.set(arco[i].x - 1, .5 + arco[i].alto, -(arco[i].y + E.desde)); }); if (E.lista) { E.lista.x = pull ? pull.dx * .3 : 0; E.lista.z = 1 - E.desde + (pull ? pull.dy * .22 : 0); }
    },
    lanza(id, x, y, entra) { const o = E.piedra(id, [[0, 0]]), a = [o.g.position.x, o.g.position.z], b = [x - 1, -(y + E.desde)]; E.lista = null; return new Promise(ok => { const fin = () => { if (entra) return suelta(id, [[0, 0]], x, y, .3).then(ok); E.chapuzon(b[0], b[1], .7); E.s.temblor = .5; quita(id); ok(); }; if (M.reducido) return fin(); E.tiro = { t: v.t, d: .55 + Math.hypot(b[0] - a[0], b[1] - a[1]) * .07, o, a, b, f: fin }; }); },
    // día 4: los huecos que la ardilla ya llenó, en orden
    arena(camino) { if (E.camino) E.marca(mundo(E.camino), 0, 0); E.camino = camino.map(c => [...c]); E.marca(mundo(E.camino), 0, 255); },
    // Hanuman trae la piedra volando y la deja en su lugar
    trae(id, forma, x, y) { const o = E.piedra(id, forma), X = x - 1 + o.cx, Z = -(y + E.desde + o.cy); if (M.reducido) return suelta(id, forma, x, y); return new Promise(ok => { E.vuela = { t: v.t, d: 1.9, e: 1.7, c: curva([[5, 3.4, Z - 5], [2.4, 2.4, Z - 1.6], [X, 1.5, Z], [-3, 2.8, Z + .2], [-7, 4.5, Z - 3]]), cada(f, p) { if (f < .5) { o.cae = null; o.x = p.x - o.cx; o.y = p.y - .62; o.z = p.z + o.cy; o.g.position.set(o.x, o.y, o.z); } else if (!o.dejo) { o.dejo = 1; suelta(id, forma, x, y, .9).then(ok); } } }; }); },
    // el tramo quedó firme: barandas, lámparas y vista a Lanka
    firme() { const m = E.mat({ uLp: { value: new T.Vector3(0, .6, -(E.desde + E.filas / 2)) }, uK: { value: .8 } }); E.tramos.add(malla(barandas(E.filas, E.desde), m)); E.frente = E.desde + E.filas - .9; E.alegria = 1; E.verM = 1; if (!M.reducido) { const z = -(E.desde + 1); E.vuela = { t: v.t + .4, d: 3.4, e: 1.5, c: curva([[-5, 1.6, z + 5], [-1.6, 2.2, z - 1], [1.8, 3.2, z - 6], [-1.2, 4.2, z - 13], [0, 5, z - 24]]) }; } },
    // el vuelo sobre el puente terminado; se cumple al llegar a Lanka
    cruza() { E.verM = 1; E.ver = Math.max(E.ver, .6); E.fiestaM = 1; if (M.reducido) { E.vuelo = 1; return Promise.resolve(); } E.vuela = { t: v.t, d: 7.4, e: 1.5, c: curva([[-1.6, 1.6, 3], [1.0, 2.6, -6], [-1.2, 3.6, -14], [1.2, 4.2, -22], [0, 4.4, -31]]) }; return new Promise(ok => { E.viaja = { t: v.t, f: ok }; }); },
    salta() { if (E.viaja) E.viaja.t = Math.min(E.viaja.t, v.t - 7.4); },
    prueba: v,
  };
  // cada orden despierta la escena por unos segundos
  for (const [k, f] of Object.entries(manejo)) if (typeof f === 'function') manejo[k] = (...a) => { E.hasta = v.t + 3; return f(...a); };
  if (M.liviano) E.alLiviano();
  return manejo;
}
