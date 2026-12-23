/* La Encrucijada: un cruce de caminos de noche, con el pilar de Hécate (la diosa
   de las encrucijadas) y, al fondo, el lugar de cada desafío a contraluz. La carta
   elegida sale volando por el camino: si es la indicada, el lugar se enciende; si
   no, la niebla la devuelve. Sin 3D, abrirCruce rechaza y queda la imagen fija. */
import { T, G } from './motor.js';
import { Base, vivir, gsap, mezcla } from './base.js';
import { Carta, suelta } from './carta.js';
import { Particulas, Humo, Halo, Anillo, Fondo } from './efectos.js';
import { traeLugar, traeDibujos, mallaLugar, quita } from './islas-listas.js';
import { caja, cil, toro, bola, pieza, mueve, junta, columna, cipres, escalones, nave, materialPiedra, malla, resplandor, rayo, fuego } from './formas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], BRONCE = [.80, .50, .28], HIERRO = [.62, .66, .76], MARMOL = [.74, .70, .68], ROCA = [.30, .27, .34], MADERA = [.30, .18, .11], LEJOS = -7, CHICO = .80;
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).flat();
const por = (a, k) => a.map(x => x * k);
const cono = (r, h, n = 16) => new T.ConeGeometry(r, h, n);
const torno = (P, n = 32) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n);
const tubo = (P, r, n = 40, c = false) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), c), n, r, 8, c);

const F_FONDO = /* glsl */`uniform float uK,uHoriz;uniform vec3 uCo,uT1,uT2;uniform float uTi,uEncien,uDib;uniform sampler2D tCam,tPas;
float estrellas(vec2 p,float corte){vec2 i=floor(p),q=fract(p)-.5;float h=hash(i+3.1);q-=vec2(hash(i+7.7),hash(i+1.3))*.6-.3;return step(corte,h)*smoothstep(.16,.0,length(q))*(.35+.65*sin(uT*(.6+h*2.)+h*400.)*.5+.5)*(.4+h*h);}
float cerros(float x,float e,float s){return (fl(vec2(x*e+s,.31))-.5)*.30+(fl(vec2(x*e*3.1+s,.72))-.5)*.07;}
vec3 cielo(vec3 d){
  float h=max(d.y,0.),x=d.x/-d.z;vec3 c=mix(vec3(.21,.13,.36),vec3(.055,.045,.20),smoothstep(0.,.22,h));c=mix(c,vec3(.016,.015,.075),smoothstep(.14,.5,h));
  vec2 p=vec2(x,d.y);float n=fb(p*1.1+vec2(uT*.004,.2)),m=fb(p*2.6+n*.4+vec2(uT*.007,0.));
  c+=vec3(.8,.86,1.1)*(estrellas(p*60.,.90)*.9+estrellas(p*115.+9.,.87)*.5)*smoothstep(.03,.18,h)*smoothstep(.62,.40,m);
  c+=mix(vec3(.10,.07,.22),vec3(.40,.30,.52),m)*smoothstep(.42,.75,m)*.55*smoothstep(.0,.2,h);
  // la luz del lugar, detrás de los cerros
  float g=length(vec2(x*.95,(d.y-.02)*1.35));c+=uCo*(exp(-g*8.)*.95+exp(-g*3.)*.30)*(.65+.7*n)*(.8+uEncien*.9);
  float a=atan(x,d.y+.12);c+=uCo*pow(fl(vec2(a*.8+uT*.004,.21))*fl(vec2(a*1.9-uT*.006,.66))*2.4,2.)*exp(-g*2.6)*(.35+uEncien*1.2);
  float c1=.085+cerros(x,.55,.13),c2=.040+cerros(x,.8,.57);
  c=mix(c,vec3(.075,.055,.17)+uCo*.10*exp(-abs(x)*3.),smoothstep(.004,-.004,d.y-c1));c=mix(c,vec3(.040,.030,.105)+uCo*.05*exp(-abs(x)*4.),smoothstep(.003,-.003,d.y-c2));return c;}
vec2 piedras(vec2 p,out float id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hash(i+g+1.7),hash(i+g+5.3))*.72+.14;float d=length(g+o-f);if(d<a){b=a;a=d;id=hash(i+g+9.1);}else if(d<b)b=d;}return vec2(a,b-a);}
float senda(vec2 p,out float borde){float w=.62,k=1e3;float z=2.2-p.y;if(z<0.)k=abs(p.x)-w*1.12;else{float o=z*.30+z*z*.030;k=min(abs(p.x)-w,min(abs(p.x-o)-w*.86,abs(p.x+o)-w*.86));k=min(k,max(abs(p.x)-w*1.5,z-1.2));}borde=k;return smoothstep(.07,-.07,k+(fb(p*.55)-.5)*.34);}
vec3 suelo(vec3 o,vec3 d){
  float t=-o.y/d.y;vec2 p=(o+d*t).xz;float n=fb(p*.13),m=fb(p*.55+.3),q=fb(p*1.9);float bo,s=senda(p,bo),id=0.;vec2 v=piedras(p*3.1,id);float le=smoothstep(26.,6.,t);
  vec3 al=mix(vec3(.050,.085,.070),vec3(.10,.15,.10),m)*(.55+.9*q);vec3 N=vec3(0.,1.,0.);
  vec3 pi=mix(vec3(.24,.22,.30),vec3(.42,.38,.42),id)*(.65+.6*q)*mix(1.,smoothstep(.0,.13,v.y)*.80+.20,le);al=mix(al,pi,s);
  float re=(fb(p*2.6+.07)-q)*2.2;vec3 c=al*vec3(.26,.27,.52)*(.8+n*.6);
  vec3 L=uT1-vec3(p.x,0.,p.y);float r=dot(L,L);c+=al*vec3(2.5,1.25,.50)*uTi*(.55+re)/(1.+r*.75)*1.7;L=uT2-vec3(p.x,0.,p.y);r=dot(L,L);c+=al*vec3(2.5,1.25,.50)*uTi*(.55+re)/(1.+r*.75)*1.7;
  vec2 h=p-vec2(0.,${LEJOS.toFixed(1)});float rh=dot(h*vec2(1.15,.62),h*vec2(1.15,.62));c+=al*uCo*(3.4+uEncien*5.)*(.7+re)/(1.+rh*.16);
  // la luz del lugar brilla sobre las piedras del camino
  c+=uCo*s*pow(max(0.,1.-v.x*1.5),3.)*(.16+uEncien*.35)/(1.+rh*.05)*exp(-abs(p.x)*1.1);
  float ni=1.-exp(-max(t-6.,0.)*.055);float bru=fb(p*.10+vec2(uT*.006,uT*.004));c=mix(c,vec3(.115,.085,.22)+uCo*.20*exp(-abs(p.x)*.35),clamp(ni*(.45+bru*1.1),0.,1.));return c;}
// el mismo suelo con el empedrado y el pasto dibujados de antemano
vec3 sueloFino(vec3 o,vec3 d){
  float t=-o.y/d.y;vec2 p=(o+d*t).xz;float n=fb(p*.13),m=fb(p*.55+.3),bo;senda(p,bo);vec3 a=texture2D(tCam,p*.345).rgb,b=texture2D(tPas,p*.60).rgb,e=texture2D(tPas,mat2(.8,.6,-.6,.8)*p*.23).rgb;
  float s=smoothstep(.05,-.05,bo+(m-.5)*.34+(b.b-.30)*.30);b.b=mix(b.b,e.b,.35);a=mix(b,a,s);a.rg=a.rg*2.-1.004;
  vec3 N=normalize(vec3(a.r,mix(.55,.70,s),a.g)),al=mix(mix(vec3(.115,.20,.085),vec3(.20,.27,.11),m)*1.15,mix(vec3(.62,.56,.66),vec3(.80,.68,.62),fb(p*.9+3.))*.95,s)*a.b;
  vec3 c=al*(vec3(.24,.25,.50)*(.75+n*.6)+vec3(.30,.34,.62)*max(0.,dot(N,normalize(vec3(-.5,.6,.35)))));
  for(int i=0;i<2;i++){vec3 L=(i==0?uT1:uT2)-vec3(p.x,0.,p.y);float r=dot(L,L);c+=al*vec3(2.5,1.25,.50)*uTi*(.12+1.35*max(0.,dot(N,L/sqrt(r))))/(1.+r*.62)*2.1;}
  vec3 H=vec3(0.,1.5,${LEJOS.toFixed(1)})-vec3(p.x,0.,p.y);float rh=dot(H*vec3(1.15,0.,.62),H*vec3(1.15,0.,.62));H=normalize(H);c+=al*uCo*(3.0+uEncien*5.)*(.25+1.5*max(0.,dot(N,H)))/(1.+rh*.16);
  // la luz del lugar brilla en las piedras gastadas
  vec3 R=reflect(d,N);c+=uCo*mix(.10,1.,s)*a.b*(pow(max(0.,dot(R,H)),14.)*(.42+uEncien*.8)+pow(max(0.,dot(R,normalize(uT2-vec3(p.x,0.,p.y)))),22.)*.18)/(1.+rh*.03);
  float ni=1.-exp(-max(t-6.,0.)*.055);float bru=fb(p*.10+vec2(uT*.006,uT*.004));return mix(c,vec3(.115,.085,.22)+uCo*.20*exp(-abs(p.x)*.35),clamp(ni*(.45+bru*1.1),0.,1.));}
void main(){vec3 d=normalize(vR);vec3 c=d.y>0.?cielo(d):uDib>.5?sueloFino(cameraPosition,d):suelo(cameraPosition,d);float ho=exp(-abs(d.y)*55.);c+=(vec3(.10,.08,.20)+uCo*.22*exp(-abs(d.x)*4.))*ho*(.5+fb(vec2(d.x*1.5+uT*.006,.4)));gl_FragColor=vec4(c*uK,1.);}`;

/* Matas de pasto a los costados del camino: cada brizna es una tirita que se mece. Comparten las luces del suelo. */
function matas(u, quietas) {
  const n = 15000, P = new Float32Array(n * 15), B = new Float32Array(n * 20), I = new Uint32Array(n * 9); let i = 0, q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 9e5 && i < n;) {
    v++; const z = 4 - r() ** 1.5 * 11, X = (r() * 2 - 1) * (2.2 + (4 - z) * .55), o = 2.2 - z, w = .62, k = o < 0 ? Math.abs(X) - w * 1.12 : Math.min(Math.abs(X) - w, Math.min(Math.abs(X - (o * .3 + o * o * .03)), Math.abs(X + (o * .3 + o * o * .03))) - w * .86, Math.max(Math.abs(X) - w * 1.5, o - 1.2) + 9);
    if (k < .03 + r() * .10 || r() > .25 + .75 * Math.exp(-(k - .05) * 2.2)) continue;
    const g = 5 + (r() * 7 | 0); for (let j = 0; j < g && i < n; j++, i++) { const a = r() * TAU, h = (.05 + .11 * r() * r() + .03 * r()) * (1 + .5 * Math.exp(-k * 3)), x = X + (r() - .5) * .09, y = z + (r() - .5) * .09; for (let m = 0; m < 5; m++) { P.set([x, 0, y], (i * 5 + m) * 3); B.set([m === 4 ? 0 : m % 2 ? 1 : -1, [0, 0, .5, .5, 1][m], a, h], (i * 5 + m) * 4); } I.set([0, 1, 2, 2, 1, 3, 2, 3, 4].map(m => i * 5 + m), i * 9); }
  }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(P.subarray(0, i * 15), 3)); g.setAttribute('aB', new T.BufferAttribute(B.subarray(0, i * 20), 4)); g.setIndex(new T.BufferAttribute(I.subarray(0, i * 9), 1));
  return malla(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...u, uT: quietas ? { value: 0 } : G.uT }, vertexShader: /* glsl */`attribute vec4 aB;uniform float uT,uTi,uEncien;uniform vec3 uCo,uT1,uT2;varying vec3 vC;
void main(){float t=aB.y,h=aB.w;vec2 D=vec2(cos(aB.z),sin(aB.z)),S=vec2(-D.y,D.x);float vi=sin(uT*1.3+position.x*1.7+position.z*.9)*.25+sin(uT*2.9+aB.z*3.)*.10;vec3 p=position;p.xz+=S*aB.x*.0055*(1.-t*.4)+D*t*t*h*.55+vec2(vi,vi*.3)*t*t*h;p.y=h*t*(1.-.18*t);
  float e=fract(aB.z*7.3);vec3 al=mix(vec3(.10,.19,.07),vec3(.26,.32,.12),e)*(.22+.95*t),c=al*vec3(.50,.54,.95);
  vec3 L=uT1-p;c+=al*vec3(2.5,1.25,.50)*uTi/(1.+dot(L,L)*.62)*1.9;L=uT2-p;c+=al*vec3(2.5,1.25,.50)*uTi/(1.+dot(L,L)*.62)*1.9;vec2 H=p.xz-vec2(0.,${LEJOS.toFixed(1)});H*=vec2(1.15,.62);c+=al*uCo*(3.4+uEncien*5.)*(.6+.8*t)/(1.+dot(H,H)*.16);
  vec4 w=viewMatrix*vec4(p,1.);vC=mix(c,vec3(.115,.085,.22)+uCo*.20*exp(-abs(p.x)*.35),(1.-exp(-max(-w.z-6.,0.)*.055))*.9);gl_Position=projectionMatrix*w;}`, fragmentShader: 'varying vec3 vC;uniform float uK;void main(){gl_FragColor=vec4(vC*uK,1.);}' }));
}

/* ---------- El pilar de Hécate: tres figuras espalda con espalda ---------- */
function hecate() {
  const c = [.66, .62, .66], L = [...escalones(3, .42, .07, { c })];
  L.push(...veces(3, i => {
    const a = i / 3 * TAU, tunica = torno([[.001, 0], [.20, 0], [.185, .10], [.150, .45], [.125, .72], [.150, .92], [.155, 1.02], [.060, 1.12], [.050, 1.17]], 40), P = tunica.attributes.position;
    for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), q = 1 + .085 * Math.cos(Math.atan2(z, x) * 13) * (y < .74 ? 1 : .35); P.setX(k, x * q); P.setZ(k, z * q); }
    tunica.computeVertexNormals();
    const f = [pieza(tunica, { c }), pieza(bola(.078, 3), { c, p: [0, 1.24, .012], s: [.82, 1.12, .92] }), pieza(bola(.092, 3), { c: por(c, .62), p: [0, 1.255, -.022], s: [1, 1.05, .9] }), pieza(cono(.014, .04, 6), { c, p: [0, 1.235, .088], r: [.35, 0, 0] }), pieza(toro(.125, .016, 32), { c, p: [0, .74, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.090, .070, .13, 20), { c, p: [0, 1.36, 0] }), pieza(toro(.082, .014, 24), { c: ORO, m: 1, p: [0, 1.31, 0], r: [Math.PI / 2, 0, 0] })];
    for (const s of [-1, 1]) f.push(pieza(tubo([[s * .14, .99, 0], [s * .20, .80, .06], [s * .19, .72, .17]], .032, 14), { c }), pieza(cil(.022, .012, .62, 8), { c: ORO, m: 1, p: [s * .19, .88, .18] }));
    return mueve(f, { p: [Math.sin(a) * .15, .21, Math.cos(a) * .15], r: [0, a, 0] });
  }));
  return junta(L);
}
function antorcha() {
  const L = [pieza(cil(.20, .24, .10, 8), { c: ROCA, p: [0, .05, 0] }), pieza(cil(.028, .036, 1.30, 10), { c: MADERA, p: [0, .70, 0] })];
  for (const s of [0, 1, 2]) { const a = s / 3 * TAU; L.push(pieza(tubo([[Math.cos(a) * .03, 1.18, Math.sin(a) * .03], [Math.cos(a) * .13, 1.30, Math.sin(a) * .13], [Math.cos(a) * .15, 1.46, Math.sin(a) * .15]], .014, 12), { c: HIERRO, m: 1 })); }
  L.push(pieza(cil(.14, .07, .13, 20), { c: BRONCE, m: 1, p: [0, 1.37, 0] }), pieza(toro(.14, .014, 28), { c: ORO, m: 1, p: [0, 1.43, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.12, .12, .02, 16), { c: [1.7, .6, .15], e: 1.4, p: [0, 1.42, 0] }));
  return junta(L);
}
function arbol(x, z, h, s) { return cipres(h, x, z, 0, s); }

/* ---------- El lugar de cada desafío: 2,6 de ancho por 2,4 de alto ---------- */
const penasco = (x, y, z, r, s = 1) => { const g = new T.IcosahedronGeometry(1, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = 1 + .20 * Math.sin(a * 5.1 + s * 3) * Math.cos(b * 4.3 + s) + .12 * Math.sin(c * 9 + b * 7 + s * 5); P.setXYZ(i, Math.round(a * k * 7) / 7 * .5 + a * k * .5, b * k, c * k); } g.computeVertexNormals(); return pieza(g, { c: ROCA, p: [x, y, z], s: r }); };
const lanza = (x, z, h, o = {}) => mueve([pieza(cil(.016, .018, h, 8), { c: MADERA, p: [0, h / 2, 0] }), pieza(cono(.045, .22, 4), { c: HIERRO, m: 1, p: [0, h + .10, 0], s: [1, 1, .45] })], { p: [x, 0, z], ...o });
const escudo = (r, o, c = BRONCE) => mueve([pieza(torno([[.001, .20], [.30, .18], [.62, .11], [.84, .02], [.86, 0], [1, 0], [1, -.03], [.84, -.03]], 48), { c, m: 1, s: r }), pieza(toro(r * .93, r * .035, 48), { c: ORO, m: 1, r: [Math.PI / 2, 0, 0], p: [0, r * .01, 0] }), pieza(toro(r * .45, r * .028, 40), { c: ORO, m: 1, r: [Math.PI / 2, 0, 0], p: [0, r * .155, 0] }), pieza(bola(r * .12, 2), { c: ORO, m: 1, p: [0, r * .20, 0] })], { ...o });
const espada = o => mueve([pieza(caja(.085, .95, .02), { c: HIERRO, m: 1, p: [0, .62, 0] }), pieza(cono(.06, .15, 4), { c: HIERRO, m: 1, p: [0, 1.16, 0], s: [1, 1, .25] }), pieza(caja(.32, .05, .06), { c: ORO, m: 1, p: [0, .13, 0] }), pieza(cil(.025, .025, .20, 10), { c: MADERA, p: [0, 0, 0] }), pieza(bola(.045, 2), { c: ORO, m: 1, p: [0, -.12, 0] })], o);
function templo(w, h, o) {
  const L = [...escalones(3, 0, .05, { w, d: w * .5 })]; for (let i = 0; i < 6; i++) L.push(...mueve(columna(h, w * .035), { p: [(i / 5 - .5) * (w - .14), .15, w * .18] }));
  L.push(pieza(caja(w * .8, h, w * .25), { c: MARMOL, p: [0, .15 + h / 2, 0] }), pieza(caja(w, .08, w * .5), { c: MARMOL, p: [0, .22 + h, 0] })); const s = new T.Shape(); s.moveTo(-w * .53, 0); s.lineTo(w * .53, 0); s.lineTo(0, w * .22); s.closePath(); L.push(pieza(new T.ExtrudeGeometry(s, { depth: w * .5, bevelEnabled: false }), { c: [.62, .42, .36], p: [0, .26 + h, -w * .25] })); return mueve(L, o);
}
const trono = (o, c = ROCA) => mueve([pieza(caja(.56, .40, .50), { c, p: [0, .20, 0] }), pieza(caja(.56, 1.20, .12), { c, p: [0, .60, -.22] }), pieza(cono(.30, .28, 4), { c, p: [0, 1.32, -.22], r: [0, Math.PI / 4, 0], s: [1, 1, .3] }), pieza(caja(.10, .24, .46), { c, p: [-.24, .50, .02] }), pieza(caja(.10, .24, .46), { c, p: [.24, .50, .02] }), pieza(toro(.10, .014, 24), { c: ORO, m: 1, p: [0, 1.0, -.15] })], o);
const encapuchada = (x, z, h, g) => mueve([pieza(torno([[.001, 0], [.30, 0], [.26, .25], [.20, .60], [.17, .80], [.09, .92], [.001, .95]], 28), { c: [.22, .18, .30], s: h }), pieza(bola(.135 * h, 3), { c: [.20, .16, .28], p: [0, .98 * h, .02], s: [1, 1.15, 1.05] }), pieza(bola(.095 * h, 3), { c: [.03, .02, .05], p: [0, .96 * h, .075 * h] }), pieza(tubo([[0, .72 * h, .12], [.02, .66 * h, .28], [.05, .74 * h, .42]], .035 * h, 12), { c: [.40, .34, .40] })], { p: [x, 0, z], r: [0, g, 0] });
const agua = (r, y = .02) => pieza(new T.CircleGeometry(r, 48), { c: [.2, .4, .6], m: 2, r: [-Math.PI / 2, 0, 0], p: [0, y, 0] });

const LUGARES = {
  camino_bandidos: { color: [1.5, .78, .42], foco: [0, 1.75, -.6], crea: () => [penasco(-1.25, .25, 0, .95, 1), penasco(1.30, .20, .1, 1.0, 2), penasco(-.95, .1, .8, .42, 3), penasco(0, -.35, -1.6, 1.5, 4), ...templo(1.15, .46, { p: [0, 1.05, -1.5] }), ...lanza(-.62, .5, 1.25, { r: [0, 0, -.22] }), ...lanza(.70, .55, 1.15, { r: [0, 0, .30] }), pieza(cil(.12, .05, .95, 12), { c: MADERA, p: [.62, .42, .75], r: [.2, 0, -.5] })] },
  dos_caminos: { color: [1.5, 1.0, .45], foco: [0, 1.0, .2], crea: () => {
    // a la izquierda, un arco de flores al ras del piso; a la derecha, una escalera que no termina
    const L = [...veces(2, i => pieza(cil(.05, .06, 1.35, 12), { c: ORO, m: 1, p: [-1.15 + i * .75, .67, 0] })), pieza(new T.TorusGeometry(.375, .05, 10, 30, Math.PI), { c: ORO, m: 1, p: [-.775, 1.35, 0] })];
    L.push(...veces(26, i => { const a = i / 25 * Math.PI; return pieza(bola(.055 + (i % 3) * .015, 1), { c: [[.95, .45, .55], [.95, .80, .50], [.60, .35, .75]][i % 3], e: .1, p: [-.775 + Math.cos(a) * .39, 1.35 + Math.sin(a) * .40, .05] }); }));
    L.push(...veces(13, i => pieza(caja(.78 - i * .025, .17, .30), { c: MARMOL, p: [.72 + i * .012, .085 + i * .17, .55 - i * .20] })), ...mueve(columna(.55, .06), { p: [.55, 2.18, -1.95] }), ...mueve(columna(.55, .06), { p: [1.15, 2.18, -1.95] }), pieza(caja(.80, .08, .2), { c: MARMOL, p: [.85, 2.86, -1.95] })); return L;
  } },
  sirenas: { color: [.45, 1.15, 1.35], foco: [-.2, .9, 0], crea: () => [agua(2.3), { ...pieza(nave(), {}), listo: 1, lugar: { p: [-.35, .02, .3], s: 1.45, r: [0, .35, 0] } }, penasco(1.15, .1, -.3, .75, 5), penasco(1.0, .75, -.4, .38, 7), penasco(-1.4, .0, -.8, .5, 6)] },
  frenar_pelea: { color: [1.5, .55, .38], foco: [0, .95, 0], crea: () => [...escudo(.62, { p: [-.80, .64, 0], r: [Math.PI / 2 - .12, 0, .25] }), ...escudo(.62, { p: [.80, .64, 0], r: [Math.PI / 2 - .12, 0, -.25] }, HIERRO), ...espada({ p: [-.34, .55, .25], r: [0, 0, -.62], s: 1.25 }), ...espada({ p: [.34, .55, .20], r: [0, 0, .62], s: 1.25 }), ...lanza(-1.25, -.4, 1.95, { r: [0, 0, .10] }), ...lanza(1.25, -.4, 1.95, { r: [0, 0, -.10] }), penasco(0, -.15, -.2, .55, 8)] },
  ojo_compartido: { color: [.65, 1.35, .75], foco: [0, 1.12, .65], crea: () => [...encapuchada(-.78, 0, 1.55, .75), ...encapuchada(0, -.45, 1.75, 0), ...encapuchada(.78, 0, 1.5, -.75), penasco(-1.45, .1, -.8, .7, 9), penasco(1.45, .1, -.8, .8, 10), pieza(bola(.13, 3), { c: [1.3, 1.3, 1.15], e: 1.1, p: [0, 1.22, .62] }), pieza(bola(.070, 2), { c: [.10, .55, .35], e: 1.6, p: [0, 1.22, .705] }), pieza(bola(.032, 2), { c: [.01, .01, .02], p: [0, 1.22, .765] })] },
  sostener: { color: [.60, .85, 1.7], foco: [0, 1.62, .2], crea: () => { const L = [penasco(0, .05, 0, .78, 11), penasco(-.9, 0, -.2, .48, 12), penasco(.95, -.02, -.1, .5, 13), pieza(bola(.80, 5), { c: [.16, .20, .46], p: [0, 1.62, 0] })]; for (const [x, z] of [[0, 0], [1.2, .3], [.5, -.9]]) L.push(pieza(toro(.83, .018, 72), { c: ORO, m: 1, p: [0, 1.62, 0], r: [x, z, 0] })); L.push(...veces(46, i => { const y = 1 - 2 * (i + .5) / 46, a = i * 2.39996, r = Math.sqrt(1 - y * y); return pieza(bola(.012 + (i % 4) * .006, 1), { c: [1.6, 1.6, 1.9], e: 1.2, p: [Math.cos(a) * r * .81, 1.62 + y * .81, Math.sin(a) * r * .81] }); })); return L; } },
  muralla: { color: [1.7, 1.05, .40], foco: [0, .85, -.5], crea: () => { const L = [], c = [.40, .37, .44]; for (let y = 0; y < 7; y++) for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .40 + (y % 2) * .20; if (Math.abs(x) < .42 && y < 5) continue; if (y === 6 && i % 2) continue; const h = Math.abs(Math.sin(i * 12.9 + y * 78.2)); L.push(pieza(caja(.385, .265, .42 + h * .06), { c: c.map(v => v * (.8 + h * .35)), p: [x, .14 + y * .28, h * .03] })); } for (const s of [-1, 1]) L.push(pieza(cil(.34, .38, 2.25, 20), { c, p: [s * 1.55, 1.12, 0] }), pieza(cono(.44, .5, 20), { c: [.30, .20, .30], p: [s * 1.55, 2.5, 0] })); L.push(pieza(caja(.34, .28, .40), { c, p: [.75, .15, .75], r: [0, .5, 0] }), pieza(caja(.34, .28, .40), { c, p: [-.70, .14, .85], r: [0, -.3, 0] }), pieza(caja(.32, .26, .36), { c, p: [.72, .42, .72], r: [0, .9, 0] })); return L; } },
  duelo_preguntas: { color: [1.0, .70, 1.6], foco: [0, .75, .1], crea: () => [...trono({ p: [-.92, 0, 0], r: [0, .85, 0], s: 1.45 }), ...trono({ p: [.88, 0, .1], r: [0, -.85, 0], s: 1.05 }, [.38, .34, .42]), pieza(cil(.26, .18, .28, 20), { c: ROCA, p: [0, .14, .1] }), pieza(toro(.26, .035, 30), { c: BRONCE, m: 1, p: [0, .28, .1], r: [Math.PI / 2, 0, 0] })], llama: [0, .28, .1] },
  balanza: { color: [1.6, 1.15, .50], foco: [0, 1.5, .1], crea: () => { const L = [...escalones(3, .60, .09), pieza(cil(.045, .075, 1.75, 20), { c: ORO, m: 1, p: [0, 1.12, 0] }), pieza(bola(.10, 3), { c: ORO, m: 1, p: [0, 2.06, 0] }), pieza(toro(.075, .02, 24), { c: ORO, m: 1, p: [0, 1.15, 0], r: [Math.PI / 2, 0, 0] })], a = .13; L.push(pieza(tubo([[-1.05, 1.90 - Math.sin(a) * 1.05, 0], [-.5, 2.02 - a * .5, 0], [0, 1.94, 0], [.5, 2.02 + a * .5, 0], [1.05, 1.90 + Math.sin(a) * 1.05, 0]], .038, 50), { c: ORO, m: 1 })); for (const s of [-1, 1]) { const y = 1.90 + s * Math.sin(a) * 1.05, b = y - .98; for (const g of [0, 1, 2]) { const q = g / 3 * TAU + .3; L.push(pieza(tubo([[s * 1.05, y, 0], [s * 1.05 + Math.cos(q) * .36, b, Math.sin(q) * .36]], .009, 4), { c: ORO, m: 1 })); } L.push(pieza(torno([[.001, -.14], [.18, -.12], [.32, -.05], [.38, .02], [.40, .02], [.34, -.07], [.18, -.15], [.001, -.17]], 40), { c: ORO, m: 1, p: [s * 1.05, b, 0] }), pieza(bola(.13, 3), { c: s < 0 ? [1.6, 1.1, .5] : [.6, .8, 1.6], e: 1.0, p: [s * 1.05, b - .01, 0] })); } return L; } },
  salvar_rival: { color: [.45, 1.0, 1.25], foco: [0, .9, .1], crea: () => [penasco(0, -.12, -.1, .62, 14), ...escudo(.78, { p: [0, .92, 0], r: [Math.PI / 2 - .28, 0, .10] }), ...lanza(0, 0, 2.5, { p: [-.92, .35, .55], r: [-.30, 0, -.85] }), ...lanza(1.25, -.5, 1.7, { r: [0, 0, -.16] }), ...lanza(-1.35, -.6, 1.6, { r: [0, 0, .12] }), ...espada({ p: [.95, .60, .35], r: [0, 0, 2.95], s: .85 })] },
  intrusos: { color: [1.6, .90, .42], foco: [0, .85, .35], crea: () => { const c = [.46, .40, .44], L = [...escalones(3, 0, .07, { w: 2.2, d: 1.0 }), pieza(caja(.72, 1.65, .5), { c, p: [-.82, 1.03, -.2] }), pieza(caja(.72, 1.65, .5), { c, p: [.82, 1.03, -.2] }), pieza(caja(2.40, .30, .6), { c, p: [0, 2.0, -.2] }), pieza(caja(.94, 1.62, .04), { c: [1.7, .95, .40], e: .9, p: [0, 1.02, -.35] })]; for (const s of [-1, 1]) L.push(...mueve(columna(1.42, .075), { p: [s * .52, .21, .15] })); L.push(...mueve(trono({ s: .72, r: [0, .5, 0] }), { p: [-1.15, 0, .85] }), ...mueve(trono({ s: .72, r: [0, -.5, 0] }), { p: [1.15, 0, .85] })); const s = new T.Shape(); s.moveTo(-1.28, 0); s.lineTo(1.28, 0); s.lineTo(0, .50); s.closePath(); L.push(pieza(new T.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }), { c: [.44, .28, .26], p: [0, 2.15, -.5] })); return L; } },
  dos_destinos: { color: [1.45, .75, .60], foco: [.7, 2.1, .1], crea: () => { const c = [.52, .44, .40], L = [pieza(caja(.86, .62, .7), { c, p: [-.85, .31, 0] }), pieza(caja(.20, .36, .03), { c: [1.8, 1.0, .4], e: 1.2, p: [-.95, .20, .36] }), pieza(caja(.14, .14, .03), { c: [1.8, 1.0, .4], e: 1.2, p: [-.62, .38, .36] })]; const s = new T.Shape(); s.moveTo(-.52, 0); s.lineTo(.52, 0); s.lineTo(0, .36); s.closePath(); L.push(pieza(new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false }), { c: [.42, .24, .20], p: [-.85, .62, -.4] }), ...cipres(.95, -1.45, -.1, 0, 5), ...escalones(4, .50, .08).map(x => (x.g.translate(.72, 0, 0), x)), ...mueve(columna(1.30, .13), { p: [.72, .32, 0] }), pieza(cil(.17, .09, .13, 24), { c: BRONCE, m: 1, p: [.72, 1.98, 0] })); return L; }, llama: [.72, 2.02, 0] },
  ejercito_brota: { color: [1.3, .95, .38], foco: [0, .8, .3], crea: () => { const L = []; for (let f = 0; f < 4; f++) { const z = .9 - f * .62; L.push(pieza(cil(.13, .13, 3.0, 10), { c: [.24, .16, .12], p: [0, -.02, z], r: [0, 0, Math.PI / 2], s: [1, 1, 1] })); const n = 4 + f % 2; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .62 + (f % 2) * .05, sa = .10 + ((i * 7 + f * 5) % 5) * .13; L.push(...mueve([pieza(torno([[.001, .30], [.07, .285], [.13, .22], [.155, .12], [.15, 0], [.13, -.08]], 24), { c: BRONCE, m: 1 }), pieza(caja(.03, .20, .34), { c: [.60, .16, .14], p: [0, .30, -.02] }), pieza(caja(.20, .045, .03), { c: [.02, .01, .02], p: [0, .07, .14] })], { p: [x, sa, z] }), ...lanza(x + .21, z, .75 + sa * 1.6, { r: [0, 0, ((i * 3 + f) % 3 - 1) * .08] })); } } return L; } },
};
// `solo`: nada más que el agua, que se mueve y por eso no viene en el lugar preparado
function arma(id, solo) { return junta(LUGARES[id].crea().filter(x => !solo || x.m === 2).map(x => { if (!x.listo) return x; mueve([x], x.lugar); return x; })); }

class Cruce extends Base {
  constructor(M) {
    super(M); M.cam.fov = 44; const { esc, s } = this; Object.assign(s, { vin: .52, brillo: .62, croma: .0010 }); this.luzD = [0, .35, -.9]; this.luzC = [1.2, .9, .6]; this.flashC = [1, .93, .8];
    this.co = [.9, .7, 1.2]; this.coM = [...this.co];
    this.fondo = new Fondo(F_FONDO, { uK: { value: 0 }, uHoriz: { value: 0 }, uCo: { value: new T.Vector3 }, uT1: { value: new T.Vector3 }, uT2: { value: new T.Vector3 }, uTi: { value: 1 }, uEncien: { value: 0 }, uDib: { value: 0 }, tCam: { value: null }, tPas: { value: null } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    const u = (p, c, x = {}) => ({ uLp: { value: new T.Vector3(...p) }, uLc: { value: new T.Vector3(...c) }, uK: { value: 1 }, uEsc: { value: 1 }, uFx: { value: 0 }, uLuna: { value: .42 }, ...x });
    const FUEGO = [2.3, 1.15, .50]; this.uH = u([.1, 1.75, .55], FUEGO); this.uA = u([0, 1.75, .25], FUEGO); this.uC = u([0, 1.2, .4], [.5, .4, .7], { uLuna: { value: .30 } });
    this.pilar = malla(hecate(), materialPiedra(this.uH)); this.poste = malla(antorcha(), materialPiedra(this.uA));
    this.arboles = malla(junta([...arbol(-3.0, -5.4, 2.7, 1), ...arbol(-2.5, -7.2, 2.3, 2), ...arbol(-3.6, -8.2, 3.2, 3), ...arbol(2.9, -5.8, 2.9, 4), ...arbol(3.5, -7.4, 2.5, 5), ...arbol(2.6, -8.6, 2.4, 6), ...arbol(-4.8, -5.0, 3.0, 7), ...arbol(5.0, -5.2, 3.1, 8), ...arbol(-6.6, -7, 3.3, 9), ...arbol(6.9, -7.4, 3.2, 10)]), materialPiedra(this.uC));
    esc.add(this.pilar, this.poste, this.arboles);
    // los preparados en el taller reemplazan a los simples a medida que llegan
    const trae = (cual, u, o) => traeLugar('cruce-' + cual).then(l => { const n = mallaLugar(l, { uK: u.uK, uFx: u.uFx }, o); quita(this[cual]); this[cual] = n; esc.add(n); }).catch(e => console.warn('Lugar simple:', cual, e.message));
    trae('pilar', this.uH, { max: 3.2 }); trae('poste', this.uA, { max: 3.2 }); trae('arboles', this.uC, { max: 9 });
    traeDibujos('suelo-camino', 'suelo-pasto').then(([a, b]) => { const u = this.fondo.u; u.tCam.value = a; u.tPas.value = b; u.uDib.value = 1; if (!M.liviano) esc.add(matas(u, M.reducido)); }).catch(e => console.warn('Suelo simple:', e.message));
    // fuegos: los dos del pilar, que miran al camino, y el del poste
    this.fuegos = [[.15, .25], [.15, .25], [.27, .46]].map(([w, h], i) => { const f = fuego([2.5, .95, .28], w * 1.25, h * 1.25), r = resplandor([1.9, .95, .50], i === 2 ? 2.2 : 1.3); esc.add(r, f); return { f, r, i }; });
    this.hito = malla(new T.BufferGeometry, materialPiedra(this.uL = u([0, 1.4, -1.2], [1, 1, 1], { uLuna: { value: 1.5 } }))); this.hito.position.z = LEJOS; this.hito.visible = false; esc.add(this.hito);
    this.llama = fuego([2.4, 1.0, .5], .50, .85); this.llama.visible = false; esc.add(this.llama);
    this.brillo = resplandor([1, 1, 1], 5.5); this.brillo.material.depthTest = false; this.brillo.renderOrder = 2; this.columna = rayo([1, 1, 1], 3.4, 7.5); this.columna.renderOrder = 3; esc.add(this.brillo, this.columna);
    this.niebla = new Humo({ n: 30, semilla: 8, orden: 13, prof: true, nace: false, gen: r => ({ p: [(r() - .5) * 9, .05 + r() * .35, -7.5 + r() * 7.5], v: [(r() - .5) * .22, .015 + r() * .03, (r() - .5) * .08], t0: -r() * 16, vida: 16, tam: .9 + r() * 1.3 }), arr: .02, bucle: 16, turb: .35, c0: [.060, .045, .13], c1: [.26, .21, .42], foco: [0, .8, LEJOS], focoC: [.3, .2, .3], radio: 2.6, k: .30 }); esc.add(this.niebla);
    this.brasas = new Particulas({ tipo: 'brasa', n: 60, semilla: 3, orden: 15, gen: (r, q, i) => ({ p: [(i % 2 ? 1 : -1) * 1.12 + (r() - .5) * .3, 1.2, -2.2 + (r() - .5) * .3], v: [(r() - .5) * .35, .5 + r() * .8, (r() - .5) * .3], t0: -r() * 4, vida: 2 + r() * 2, tam: .008 + r() * .013 }), arr: .2, bucle: 4, turb: .8, c0: [3, 1.5, .5], c1: [2, .5, .3] }); esc.add(this.brasas);
    this.motas = new Particulas({ tipo: 'polvo', n: 90, semilla: 12, orden: 16, gen: r => ({ p: [(r() - .5) * 8, r() * 3, -7 + r() * 11], v: [(r() - .5) * .10, .03 + r() * .06, 0], t0: -r() * 12, vida: 12, tam: .008 + r() * .016 }), arr: .01, bucle: 12, turb: .9, c0: [.9, .9, .5], c1: [.6, .8, 1.3] }); esc.add(this.motas);
    // lo que pasa cuando la carta llega
    const alto = LEJOS + .6; this.estalla = new Particulas({ tipo: 'chispa', n: 170, semilla: 21, orden: 24, reloj: 1, gen: r => { const a = r() * TAU, b = r() * 1.3, v = 1.6 + r() * 4.2; return { p: [0, 1.1, alto], v: [Math.cos(a) * Math.cos(b) * v, Math.sin(b) * v * 1.2, Math.sin(a) * Math.cos(b) * v], t0: r() * .12, vida: .9 + r() * 1.3, tam: .018 + r() * .028 }; }, arr: 1.6, grav: [0, -1.5, 0], estira: .05, c0: [3, 2.2, 1], c1: [2.2, .9, .3] });
    this.bufido = new Humo({ n: 26, semilla: 5, orden: 23, prof: false, reloj: 1, gen: r => { const a = r() * TAU, v = .8 + r() * 2.0; return { p: [Math.cos(a) * .2, .9 + (r() - .5) * .8, alto + .3], v: [Math.cos(a) * v, Math.sin(a) * v * .55 + .25, r() * 1.6], t0: r() * .22, vida: 1.0 + r() * .9, tam: .7 + r() * 1.0 }; }, arr: 1.8, c0: [.20, .16, .36], c1: [.50, .42, .74], k: .60 }); this.anillo = new Anillo([1, 1, 1], { piso: true, tam: 4.5, orden: 14 }); this.anillo.position.set(0, .03, LEJOS + .4);
    esc.add(this.estalla, this.bufido, this.anillo);
    this.halo = new Halo([1.8, 1.2, .5], 8); this.carta = null; this.va = 1e9; this.fin = null; this.k = 0; this.luz = 0; this.alzaK = 1; this.zona = () => [.5, .4, 260]; this.z = null; this.hasta = 20; for (const x of ['pointerdown', 'focusin']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 20; });
    this.v = { on: 0, x: 0, y: 0, z: 0, e: 1, rx: 0, ry: 0, rz: 0, enc: 0, an: 1, br: 0, sale: 0, lu: 1 };
  }
  get activa() { return !!this.fin || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  pon(id) {
    const turno = this.turno = (this.turno ?? 0) + 1; this.falta = 1.5; if (this.fino) { quita(this.fino); this.fino.lista.noche.dispose(); this.fino.lista.luz.dispose(); this.fino = null; }
    traeLugar('cruce-' + id).then(l => { if (turno !== this.turno) return; this.hito.geometry.dispose(); this.hito.geometry = arma(id, true); this.fino = mallaLugar(l, { uK: this.uL.uK, uFx: this.uL.uFx }, { max: 3.2, luz: .5 }); this.fino.lista = l; this.hito.add(this.fino); this.falta = 0; }).catch(e => { if (turno === this.turno) this.falta = 0; console.warn('Lugar simple:', id, e.message); });
    const g = arma(id), l = LUGARES[id], cambia = this.hito.visible; this.hito.geometry.dispose(); this.hito.geometry = g; this.hito.visible = true; this.alzaK = this.M.reducido ? 1 : 0; this.coM = l.color; if (!cambia) this.co = [...l.color];
    this.uL.uLp.value.set(...l.foco); this.uL.uLc.value.set(...l.color).multiplyScalar(1.35); this.llama.visible = !!l.llama; if (l.llama) this.llamaP = l.llama; this.luzQuiere = 0; if (id === 'sirenas') this.agua = 1;
  }
  // la carta sale por el camino; `bien` decide cómo termina
  sale(carta, bien, t) {
    this.quita(); const { esc, v } = this; this.carta = carta; carta.add(this.halo); this.halo.position.z = -.05; esc.add(carta);
    const tl = this.tl = gsap.timeline({ paused: true }), Z = LEJOS + 1.0, llega = 1.75, s = this.s;
    Object.assign(v, { on: 1, enc: 0, an: 1, br: 0, sale: 1, lu: 1 });
    tl.fromTo(v, { x: 0, y: -.9, z: 2.6, e: .50, rx: -.9, ry: Math.PI * 1.0, rz: 0 }, { y: 1.42, rx: 0, ry: TAU, duration: .62, ease: 'back.out(1.3)' }, 0)
      .to(v, { z: Z, ease: 'power2.in', duration: 1.0 }, .78).to(v, { y: 1.75, duration: .45, ease: 'sine.out' }, .78).to(v, { y: 1.05, duration: .55, ease: 'sine.in' }, 1.23).to(v, { ry: TAU * 2, duration: 1.0, ease: 'power1.in' }, .78).to(s, { zoom: .10, duration: .3, ease: 'power2.in' }, llega - .32);
    this.estalla.u.uT.value = this.bufido.u.uT.value = -9;
    if (bien) {
      this.golpe(llega, { flash: .55, temblor: .45, onda: .035, zoom: .14, expo: 1.35 });
      tl.fromTo(v, { an: 0 }, { an: 1, duration: 1.2, ease: 'none', immediateRender: false }, llega).to(v, { enc: 1, duration: .5, ease: 'power2.out' }, llega).to(v, { br: 0.10, duration: .12 }, llega - .1).to(v, { br: 0, duration: .8 }, llega + .05)
        .to(v, { z: 2.3, e: .56, y: 1.46, duration: 1.05, ease: 'power3.out' }, llega + .18).to(v, { ry: TAU * 3, duration: 1.15, ease: 'power3.out' }, llega + .18); this.cuando = { bien, llega }; this.final = llega + 1.75;
    } else {
      tl.fromTo(s, { zoom: .10 }, { zoom: 0, duration: .4, immediateRender: false }, llega).fromTo(s, { temblor: .22 }, { temblor: 0, duration: .5, immediateRender: false }, llega);
      tl.to(v, { lu: .55, duration: .2 }, llega - .15).to(v, { z: 2.2, duration: .85, ease: 'power2.out' }, llega + .10).to(v, { y: 1.95, duration: .40, ease: 'sine.out' }, llega + .10).to(v, { y: 1.25, duration: .55, ease: 'bounce.out' }, llega + .50).to(v, { rz: -TAU * 1.0 + .16, ry: TAU * 2 + .35, duration: .95, ease: 'power2.out' }, llega + .10).to(v, { lu: 1, duration: .5 }, llega + .3)
        .to(v, { rz: -TAU - .05, duration: .25, ease: 'sine.inOut' }, llega + 1.05).to(v, { rz: -TAU, ry: TAU * 2, duration: .3, ease: 'sine.inOut' }, llega + 1.30); this.cuando = { bien, llega }; this.final = llega + 1.55;
    }
    this.va = t; this.tl.time(0);
  }
  guarda() { this.guardando = this.tA ?? 0; }
  quita() { if (this.carta) { this.carta.remove(this.halo); this.esc.remove(this.carta); suelta(this.carta); this.carta = null; } this.guardando = null; this.v.on = 0; this.va = 1e9; Object.assign(this.s, { zoom: 0, flash: 0, onda: 0, expo: 1, temblor: 0 }); this.tl = gsap.timeline({ paused: true }); }
  cada(t) {
    const { M, s, v } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = x => q ? 1 - Math.exp(-dt * x) : 1; this.tA = t; this.k += (1 - this.k) * va(2.4); this.falta -= dt; if (!(this.falta > 0)) this.alzaK += (1 - this.alzaK) * va(3.4);
    this.luzQuiere = Math.max(this.luzQuiere ?? 0, v.on && this.cuando?.bien ? v.enc : 0); this.luz += ((this.luzQuiere) - this.luz) * va(6); const L = this.luz; this.co.forEach((x, i) => { this.co[i] += (this.coM[i] - x) * va(3); });
    // la cámara: el horizonte queda a un tercio del hueco que deja la pantalla
    const [cx, cy, alto] = this.zona(), z = this.z ??= [cx, cy, alto]; [cx, cy, alto].forEach((b, i) => { z[i] += (b - z[i]) * va(4.5); });
    const e = Math.min(1.25, Math.max(.62, z[2] / 250)), D = 7 / e, f = M.h / 2 / Math.tan(c.fov * Math.PI / 360), an = Math.min(1.35, .5 * M.w / f * (D + 2.2) / 1.27);
    const j = s.temblor * s.temblor * .10; c.position.set(M.incl.x * .55 * q + Math.sin(t * 61) * j, 1.32 + M.incl.y * .16 * q + Math.sin(t * 73) * j, D); c.lookAt(M.incl.x * .18 * q, 1.32, -8); c.updateMatrixWorld();
    c.setViewOffset(M.w, M.h, (.5 - z[0]) * M.w, .5 * M.h - (z[1] * M.h - z[2] * .10), M.w, M.h);
    const ti = q ? 1 + .07 * Math.sin(t * 9.1) + .05 * Math.sin(t * 14.3 + 1) : 1, k = this.k;
    this.pilar.position.set(-an, 0, -2.2); this.pilar.scale.setScalar(CHICO); this.poste.scale.setScalar(CHICO); this.pilar.rotation.y = .28; this.poste.position.set(an, 0, -2.2);
    const pv = this._p ??= new T.Vector3; this.fuegos.forEach(x => { if (x.i < 2) { pv.set((x.i ? 1 : -1) * .19, 1.40, .33).multiplyScalar(CHICO).applyAxisAngle(T.Object3D.DEFAULT_UP, .28).add(this.pilar.position); } else pv.set(an, 1.42 * CHICO, -2.2); x.f.position.copy(pv); x.r.position.copy(pv); x.r.position.y += .12; x.f.material.uniforms.uK.value = .60 * ti * k; x.r.material.uniforms.uK.value = (x.i === 2 ? .55 : .36) * ti * k; });
    this.uH.uK.value = 1.15 * ti; this.uA.uK.value = 1.0 * ti; this.uH.uFx.value = this.uA.uFx.value = this.uC.uFx.value = k; this.uC.uLc.value.set(...this.co).multiplyScalar(.5);
    const F = this.fondo.u; F.uK.value = k; F.uCo.value.set(...this.co).multiplyScalar(.75); F.uT1.value.set(-an, 1.5, -1.9); F.uT2.value.set(an, 1.5, -2.0); F.uTi.value = ti; F.uEncien.value = L; this.fondo.prepara(M);
    const a = 1 - (1 - this.alzaK) ** 2; this.hito.position.y = -(1 - a) * 2.6; this.hito.scale.setScalar(1.04); this.uL.uFx.value = 1.35 * k * Math.min(1, a * 1.3); this.uL.uK.value = 1.9 + L * 2.0 + .06 * Math.sin(t * 2.1); if (this.llama.visible) { this.llama.position.set(this.llamaP[0] * 1.04, this.llamaP[1] * 1.04 + this.hito.position.y, LEJOS + this.llamaP[2]); this.llama.material.uniforms.uK.value = (.7 + L * .5) * ti * k * a; }
    this.brillo.position.set(0, 1.25, LEJOS - 1.8); this.columna.position.set(0, -.1, LEJOS - 1.4); this.brillo.material.uniforms.uC.value.set(...this.co); this.columna.material.uniforms.uC.value.set(...this.co); this.brillo.material.uniforms.uK.value = (.62 + L * .45) * k; this.columna.material.uniforms.uK.value = (.05 + L * .42) * k;
    this.niebla.u.uFocoC.value.set(...this.co).multiplyScalar(.28 + L * .5); this.niebla.u.uK.value = .30 * k;
    // la carta en viaje
    const x = this.carta; if (x) {
      if (this.guardando != null) { const g = Math.min(1, (t - this.guardando) / (q ? .4 : .01)); x.position.y = v.y - g * g * 2.6; x.rotation.z = v.rz + g * .3; if (g >= 1) { this.quita(); return; } }
      else { const l = v.z > 1 ? 1 : 0, ap = M.vertical ? 1 : 1.12, E = v.e * ap * D / 7; x.position.set(v.x + M.incl.x * .06 * l * q, v.y + Math.sin(t * 1.4) * .025 * l * q, v.z * (v.z > 0 ? D / 7 : 1)); x.rotation.set(v.rx - M.incl.y * .5 * l * q, v.ry + M.incl.x * .7 * l * q, v.rz); x.scale.setScalar(E); }
      x.prepara(c); x.u.uLuzG.value = v.lu; x.u.uBrillo.value = v.br; const b = this.cuando.bien ? L : 0; this.halo.u.uC.value.set(...(this.cuando.bien ? this.co.map((y, i) => mezcla([1.6, 1.0, .5][i], y * 1.3, b)) : [1.0, .75, 1.6])); this.halo.u.uK.value = (.34 + b * .5) * v.on;
      const p = t - this.va - this.cuando.llega; if (this.cuando.bien) { this.estalla.u.uT.value = p > 0 ? p : -9; this.anillo.pone(p > 0 ? v.an : 1); } else { this.bufido.u.uT.value = p > -.12 ? p + .12 : -9; this.anillo.pone(1); }
      const w = [0, .8, LEJOS + .5]; this.foco = w;
    } else { this.estalla.u.uT.value = this.bufido.u.uT.value = -9; this.anillo.pone(1); }
    this.estalla.u.uC0.value.set(...this.co.map(y => y * 1.8 + .4)); this.anillo.u.uC.value.set(...this.co.map(y => y * 1.6)); G.uLuzK.value = .5 + L * .5;
  }
  despues(t) { if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); } }
}

/* Arranca el cruce en `lienzo` y devuelve con qué manejarlo. */
export async function abrirCruce(lienzo) {
  const v = await vivir(lienzo, M => new Cruce(M), { inclina: true }), { M, E } = v; let pedida = null;
  const trae = p => { if (pedida?.id !== p.id) { const antes = pedida; pedida = { id: p.id, carta: Carta.crea(p, 'oro').catch(() => null) }; antes?.carta.then(c => c && suelta(c)); } return pedida.carta; };
  return {
    alCortarse(f) { v.alCortarse(() => { const g = E.fin; E.fin = null; f(); g?.(); }); },
    // el hueco libre de la pantalla: centro (0 a 1) y alto en píxeles
    zona(f) { E.zona = f; },
    // el lugar del desafío y su luz
    pon(id) { E.quita(); E.pon(id); },
    // se va cargando la carta apenas se la toca, así después sale sin esperar
    prepara(p) { trae(p); },
    // la carta va por el camino; se cumple cuando terminó de verse
    async manda(p, bien) { const c = await trae(p); pedida = null; if (!c) return; if (M.reducido) { suelta(c); E.luzQuiere = bien ? 1 : 0; return; } E.sale(c, bien, v.t); return new Promise(ok => { E.fin = ok; }); },
    apura() { if (E.fin) E.va = v.t - E.final; },
    guarda() { if (E.carta) E.guarda(); },
    prueba: v,
  };
}
