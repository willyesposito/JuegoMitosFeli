/* La portada: seis islas flotando de noche sobre un mar de nubes, una por juego.
   Cada una tiene su luz, que crece con el progreso real. Al tocar una, la cámara
   vuela hacia ella. Si el dispositivo no puede con el 3D, abrirPortada rechaza y
   queda la constelación de íconos. */
import { T, G, RUIDO } from './motor.js';
import { Base, vivir } from './base.js';
import { AMBIENTE } from './carta.js';
import { Particulas, Humo, Fondo, LUZ } from './efectos.js';
import { caja, cil, toro, bola, pieza, mueve, junta, isla, columna, cipres, escalones } from './formas.js';

const TAU = Math.PI * 2, NUBES = -7.5, CABECEO = -.10, N = 6, ORO = [1, .70, .30], BRONCE = [.80, .50, .28], MARMOL = [.74, .70, .68], por = (a, k) => a.map(x => x * k), rueda = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)).flat();

const F_CIELO = /* glsl */`
uniform vec4 uLu[${N}];uniform vec3 uLuC[${N}];uniform float uF;uniform vec3 uLuna;
float estrellas(vec2 p,float corte){vec2 i=floor(p),q=fract(p)-.5;float h=hash(i+3.1);q-=vec2(hash(i+7.7),hash(i+1.3))*.6-.3;return step(corte,h)*smoothstep(.16,.0,length(q))*(.35+.65*sin(uT*(.6+h*2.)+h*400.)*.5+.5)*(.4+h*h);}
vec3 cielo(vec3 d){
  float h=max(d.y,0.);vec3 c=mix(vec3(.30,.17,.40),vec3(.060,.045,.20),smoothstep(0.,.20,h));c=mix(c,vec3(.018,.016,.080),smoothstep(.12,.42,h));
  c+=vec3(.75,.34,.30)*exp(-h*17.)*.34;
  vec2 p=vec2(atan(d.x,-d.z),d.y);float vl=p.y*.8-p.x*.75-.20;float n=fb(p*.9+.3),m=fb(p*2.3+n*.3);
  float via=exp(-pow(vl*4.6+(n-.5)*1.6,2.));c+=mix(vec3(.16,.12,.42),vec3(.42,.26,.46),m)*via*(.25+1.25*m*m)*smoothstep(-.02,.16,h);
  c+=vec3(.85,.9,1.1)*(estrellas(p*70.,.90)*.9+estrellas(p*130.+9.,.86)*.5*(1.+via*2.))*smoothstep(.02,.14,h);
  float l=distance(d,uLuna);c+=vec3(.62,.66,.95)*(exp(-l*11.)*.30+exp(-l*42.)*.42);
  float s=smoothstep(.0270,.0255,l);if(s>0.){vec2 q=(d.xy-uLuna.xy)*21.;float ma=smoothstep(.44,.60,fb(q*.42+.31));c=mix(c,vec3(1.45,1.38,1.26)*(1.-.34*ma)*(.86+.28*fb(q*1.6))*(1.-.42*smoothstep(.15,.75,length(q-vec2(-.14,.14)))),s);}
  return c;}
vec3 nubes(vec3 o,vec3 d,float y,float e,out float a){
  float t=(y-o.y)/d.y;vec3 p=o+d*t;vec2 q=p.xz*e+vec2(uT*.0022,uT*.0014)*(1.+e*6.);
  float n=fb(q)*.62+fb(q*2.7+.37+uT*.001)*.27+fb(q*7.1)*.11;vec2 u=vec2(-.020,.016);float n2=fb(q+u)*.62+fb((q+u)*2.7+.37+uT*.001)*.27+fb((q+u)*7.1)*.11;
  float al=clamp(.5+(n-n2)*5.2,0.,1.);vec3 c=mix(vec3(.052,.036,.125),vec3(.40,.38,.64),al*smoothstep(.28,.72,n));c+=vec3(.62,.62,.85)*pow(al,4.)*smoothstep(.45,.75,n)*.35;
  for(int i=0;i<${N};i++){vec3 v=uLu[i].xyz-p;v.y*=.75;float r=dot(v,v);c+=uLuC[i]*uLu[i].w*(.35+1.1*al)*smoothstep(.2,.62,n)/(1.+r*.085);}
  a=smoothstep(.30,.56,n);float le=1.-exp(-max(t-14.,0.)*.030);c=mix(c,cielo(vec3(d.x,0.,d.z))*1.05,le);a=mix(a,1.,le);return c;}
void main(){
  vec3 d=normalize(vR);vec3 c;
  if(d.y>-.004)c=cielo(d);
  else{float a;c=nubes(cameraPosition,d,${NUBES.toFixed(1)},.032,a);float b;vec3 k=nubes(cameraPosition,d,${(NUBES + 1.5).toFixed(1)},.046,b);c=mix(c*(1.-.35*b),k,smoothstep(.25,.95,b)*.72);c=mix(cielo(vec3(d.x,.0,d.z)),c,smoothstep(.0,.035,-d.y));}
  gl_FragColor=vec4(c*uF,1.);}
`;

const V_PIEDRA = `attribute vec3 aC;attribute vec2 aX;varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;void main(){vL=position;vN=normal;vC=aC;vX=aX;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNw=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const F_PIEDRA = RUIDO + AMBIENTE + /* glsl */`
varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;uniform vec3 uLp,uLc;uniform float uK,uEsc,uFx;
float tri(vec3 p,vec3 w){return fb(p.zy)*w.x+fb(p.xz)*w.y+fb(p.xy)*w.z;}
void main(){
  vec3 N=normalize(vNw),V=normalize(cameraPosition-vW),w=abs(normalize(vN));w=w*w;w/=w.x+w.y+w.z;
  float ag=step(1.5,vX.x),me=step(.5,vX.x)*(1.-ag);
  float h=tri(vL*.55,w)*.7+tri(vL*2.1,w)*.3;if(ag>.5)h=fb(vL.xz*.8+uT*vec2(.02,.013))*.6+fb(vL.xz*1.9-uT*vec2(.03,.02))*.4;
  vec3 a=dFdx(vW),b=dFdy(vW),r1=cross(b,N),r2=cross(N,a);float de=dot(a,r1);vec3 g=sign(de)*(dFdx(h)*r1+dFdy(h)*r2);if(ag<.5)N=normalize(abs(de)*N-g*uEsc*mix(.13-.07*smoothstep(.45,.70,vC.g),.03,me));
  else{vec2 q=vL.xz*.55,e=vec2(.012,0.);vec2 v=uT*vec2(.010,.007);
#define OLA(p) (fb((p)+v)+fb((p)*1.7-v*1.6+.4)*.6)
  float o=OLA(q);N=normalize(N+vec3(o-OLA(q+e.xy),0.,o-OLA(q+e.yx))*7.);}
  float cl=smoothstep(.45,.70,vC.g);vec3 al=vC*mix(.42+1.05*h,.82+.32*h,cl);
  vec3 l=uLp-vL;float r=dot(l,l);l/=sqrt(r+1e-4);vec3 nl=normalize(vN+(N-normalize(vNw))*.8);float pt=max(0.,dot(nl,l)*.75+.25)/(1.+r*2.6)*uK;
  float lu=max(0.,dot(N,normalize(vec3(-.52,.62,.42))));float cielo=N.y*.5+.5;
  vec3 c=al*(mix(vec3(.045,.030,.095),vec3(.17,.17,.34),cielo)+vec3(.62,.70,1.05)*lu*.95+uLc*pt*2.3);
  c+=vec3(.36,.40,.85)*pow(1.-max(dot(N,V),0.),3.5)*.34*(.4+.6*cielo);
  if(me>.5)c=metalico(N,V,vC,.85)*.62+al*uLc*pt*2.6+vC*pow(max(0.,dot(reflect(-V,N),normalize(mat3(1.)*l))),12.)*uLc*uK*.8;
  if(ag>.5){vec3 R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),3.);c=mix(vec3(.012,.085,.16),vec3(.20,.27,.55),f)*(.8+.6*h)+vC*pt*2.+uLc*uK*pow(max(0.,dot(R,normalize(uLp-vL))),40.)*1.1+vec3(.8,.9,1.2)*pow(max(0.,dot(R,normalize(vec3(-.4,.7,.5)))),50.);}
  c+=vC*vX.y*(.22+uK*1.5);
  // la bruma de abajo se come la raíz de la isla
  c=mix(c,vec3(.17,.12,.30),smoothstep(-.35,-1.55,vL.y)*.72);
  gl_FragColor=vec4(c*uFx,1.);}
`;
const V_PLANO = `varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// siempre de frente a la cámara, parado sobre su base
const V_CARTEL = `varying vec2 vP;uniform vec2 uTa;void main(){vP=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float e=length(modelMatrix[1].xyz);c.xy+=vec2(position.x,position.y)*uTa*e;gl_Position=projectionMatrix*c;}`;
const plano = (frag, u, extra, vert = V_PLANO) => new T.ShaderMaterial({ vertexShader: vert, fragmentShader: RUIDO + 'varying vec2 vP;' + frag, uniforms: { uT: G.uT, uN: G.uN, uK: { value: 1 }, ...u }, ...LUZ, ...extra });
const cartel = (frag, c, w, h, y = 0) => { const g = new T.PlaneGeometry(1, 1); g.translate(0, y, 0); const m = new T.Mesh(g, plano('uniform vec3 uC;uniform float uK;' + frag, { uC: { value: new T.Vector3(...c) }, uTa: { value: new T.Vector2(w, h) } }, {}, V_CARTEL)); m.frustumCulled = false; m.renderOrder = 12; return m; };
const resplandor = (c, t) => cartel(`void main(){float r=length(vP)*2.;gl_FragColor=vec4(uC*uK*(exp(-r*5.)*.55+exp(-r*18.)*.9)*smoothstep(1.,.6,r),0.);}`, c, t, t);
const rayo = (c, w, h) => cartel(`void main(){float y=vP.y+.0;float x=abs(vP.x)*2.;float n=fb(vec2(vP.x*.6+uT*.01,y*.25-uT*.05));float k=exp(-x*x*(9.+y*6.))*(.35+n)+exp(-x*24.)*.7;gl_FragColor=vec4(uC*uK*k*smoothstep(0.,.05,y)*pow(1.-y,1.5),0.);}`, c, w, h, .5);
const fuego = (c, w, h) => cartel(`void main(){float y=vP.y;float n=fb(vec2(vP.x*.5,y*.35-uT*.42))-.5,m=fb(vec2(vP.x*1.3+.4,y*.8-uT*.75))-.5;float x=vP.x*2.+(n*1.5+m*.7)*y*1.3;float an=mix(.62,.0,pow(y,.75))*smoothstep(-.02,.16,y);float k=smoothstep(an,an*.25,abs(x))*smoothstep(1.,.35,y+m*.5);gl_FragColor=vec4((uC*k+vec3(1.,.85,.5)*pow(k,3.)*(1.-y)*1.6)*uK,0.);}`, c, w, h, .5);

/* ---------- Los seis lugares. Cada uno: piezas fijas, luz (dónde y de qué color) y lo que se mueve. ---------- */

const LUGARES = {
  // Delfos: el templo redondo con el brasero en el medio
  oraculo() {
    const n = 9, r = .60, L = [isla({ semilla: 1, hondo: 1.7 }), ...escalones(3, .84, .05)];
    L.push(...rueda(n, a => mueve(columna(.62, .052), { p: [Math.cos(a + 1.92) * r, .15, Math.sin(a + 1.92) * r] })));
    const aro = (R1, R2, y, h, c = MARMOL) => { const s = new T.Shape(); s.absarc(0, 0, R1, 0, TAU); const o = new T.Path(); o.absarc(0, 0, R2, 0, TAU); s.holes.push(o); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); return pieza(g, { c, r: [-Math.PI / 2, 0, 0], p: [0, y, 0] }); };
    L.push(aro(.69, .51, .885, .07), aro(.73, .49, .955, .035), aro(.70, .50, .99, .06, por(MARMOL, .9)), aro(.76, .48, 1.05, .03));
    L.push(...rueda(3, a => [pieza(cil(.014, .02, .36, 8), { c: ORO, m: 1, p: [Math.cos(a) * .10, .32, Math.sin(a) * .10], r: [Math.sin(a) * -.28, 0, Math.cos(a) * .28] })]), pieza(cil(.20, .10, .10, 32), { c: ORO, m: 1, p: [0, .53, 0] }), pieza(toro(.20, .016), { c: ORO, m: 1, p: [0, .58, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.17, .17, .02, 24), { c: [1.6, .5, .12], e: 1.6, p: [0, .575, 0] }));
    L.push(pieza(cil(.055, .055, .24, 20), { c: MARMOL, r: [Math.PI / 2, 0, .7], p: [.62, .06, .60] }), ...cipres(.72, -.84, .10, 0, 1), ...cipres(.55, -.74, .42, 0, 2), ...cipres(.62, .86, -.06, 0, 3));
    const f = fuego([2.6, .95, .30], .42, .62), h = rayo([.95, .62, 1.7], .9, 3.4); f.position.y = .55; h.position.y = .6;
    return { L, luz: [0, .74, .06], color: [1.9, 1.0, .75], vivo: [f, h], brasas: { p: [0, .62, 0], c0: [3, 1.5, .5], c1: [1.7, .4, .9], alto: 1.5 }, mueve(t, k) { f.material.uniforms.uK.value = .55 + .55 * k + .08 * Math.sin(t * 9); h.material.uniforms.uK.value = .10 + .22 * k; } };
  },
  // El Olimpo: el templo de los héroes y los dioses
  coleccion() {
    const W = 1.02, D = 1.36, c = MARMOL, L = [isla({ semilla: 4, hondo: 1.45 })], T0 = escalones(3, 0, .05, { w: W, d: D }), h = .52, q = .15;
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) T0.push(...mueve(columna(h, .043), { p: [s * (W / 2 - .08), q, -D / 2 + .08 + i * (D - .16) / 5] }));
    for (const x of [-.145, .145]) for (const s of [-1, 1]) T0.push(...mueve(columna(h, .043), { p: [x, q, s * (D / 2 - .08)] }));
    T0.push(pieza(caja(W * .56, h + .06, D * .62), { c: por(c, .75), p: [0, q + h / 2, -.06] }), pieza(caja(.20, .40, .02), { c: [1.7, 1.05, .45], e: 1.5, p: [0, q + .20, D * .31 - .055] }));
    T0.push(pieza(caja(W, .075, D), { c, p: [0, q + h + .125, 0] }), pieza(caja(W * 1.05, .03, D * 1.04), { c, p: [0, q + h + .178, 0] }));
    const s = new T.Shape(); s.moveTo(-W * .54, 0); s.lineTo(W * .54, 0); s.lineTo(0, .235); s.closePath(); T0.push(pieza(new T.ExtrudeGeometry(s, { depth: D * 1.05, bevelEnabled: false }), { c: [.60, .36, .28], p: [0, q + h + .192, -D * .525] }));
    const s2 = new T.Shape(); s2.moveTo(-W * .43, 0); s2.lineTo(W * .43, 0); s2.lineTo(0, .185); s2.closePath(); T0.push(pieza(new T.ExtrudeGeometry(s2, { depth: .012, bevelEnabled: false }), { c: [.95, .62, .24], m: 1, p: [0, q + h + .205, D * .525] }));
    for (const [x, y] of [[0, .45], [-W * .53, .21], [W * .53, .21]]) T0.push(pieza(bola(.034, 2), { c: ORO, m: 1, p: [x, q + h + y, D * .52] }));
    L.push(...mueve(T0, { r: [0, .48, 0], s: .98 }), ...cipres(.70, -.80, .30, 0, 4), ...cipres(.52, -.62, .62, 0, 5), ...cipres(.60, .82, -.22, 0, 6));
    return { L, luz: [.32, .42, .74], color: [1.9, 1.15, .48], mueve() { } };
  },
  // La esfera armilar: aros de oro que giran alrededor de una estrella
  cielo() {
    const L = [isla({ semilla: 7, hondo: 1.8, pasto: [.17, .17, .22] }), ...escalones(3, .50, .06), pieza(cil(.05, .13, .30, 24), { c: ORO, m: 1, p: [0, .32, 0] }), pieza(toro(.13, .022), { c: ORO, m: 1, p: [0, .20, 0], r: [Math.PI / 2, 0, 0] })];
    for (const [x, z, h] of [[-.66, .20, .32], [.62, .30, .22], [.40, -.56, .44], [-.42, -.55, .36]]) L.push(pieza(cil(.02, .10, h, 5), { c: [.35, .33, .48], p: [x, h / 2, z], r: [0, x * 9, x * .12] }));
    const y = .98, aros = [[.56, .022], [.50, .015], [.44, .013], [.37, .012]].map(([r, g], i) => ({ g: junta([pieza(toro(r, g, 72), { c: i % 2 ? [.95, .80, .55] : ORO, m: 1 }), ...(i ? [pieza(bola(g * 2.6, 2), { c: [1.3, 1.5, 2.2], e: 1.1, p: [r, 0, 0] })] : rueda(12, a => [pieza(caja(.012, .05, .05), { c: ORO, m: 1, p: [Math.cos(a) * r, Math.sin(a) * r, 0], r: [0, 0, a] })]))]), i }));
    const b = resplandor([1.3, 1.7, 3.0], 1.5); b.position.y = y; const lus = pieza(bola(.085, 3), { c: [2.2, 2.6, 3.6], e: 1.3, p: [0, y, 0] }); L.push(lus);
    return { L, luz: [0, y, 0], color: [.75, 1.05, 2.0], aros, y, vivo: [b], mueve(t, k, mallas) { b.material.uniforms.uK.value = .35 + .75 * k; mallas.forEach((m, i) => m.rotation.set(i ? .5 + i * .9 + t * .10 * (i % 2 ? 1 : -1.2) : .25, i ? t * (.16 + i * .05) : .5, i * .7)); } };
  },
  // El espejo entre los dos mundos: una mitad de fuego, la otra de hielo
  espejo() {
    const y = .74, a = .44, b = .62, L = [isla({ semilla: 11, hondo: 1.4 }), ...escalones(2, .62, .06)], e = (g, o) => pieza(g, { c: ORO, m: 1, ...o });
    L.push(e(toro(1, .062, 72), { p: [0, y, 0], s: [a, b, 1] }), e(toro(1, .03, 72), { p: [0, y, .03], s: [a * 1.10, b * 1.075, .8] }), ...rueda(16, q => [e(bola(.022, 1), { p: [Math.cos(q) * a * 1.16, y + Math.sin(q) * b * 1.12, .01] })]), e(cil(.05, .22, .12, 24), { p: [0, .16, 0] }), e(bola(.06, 2), { p: [0, y + b * 1.16, 0] }));
    L.push(...mueve(columna(.62, .06, { rota: .72 }), { p: [-.74, -.01, .12] }), pieza(cil(.055, .13, .62, 5), { c: [.34, .38, .50], p: [.74, .27, .10], r: [0, .4, -.07] }), pieza(caja(.02, .26, .012), { c: [.5, 1.3, 2.2], e: 1.4, p: [.735, .33, .205], r: [-.12, 0, -.07] }), pieza(caja(.075, .02, .012), { c: [.5, 1.3, 2.2], e: 1.4, p: [.745, .38, .20], r: [-.12, 0, .7] }), pieza(caja(.075, .02, .012), { c: [.5, 1.3, 2.2], e: 1.4, p: [.735, .30, .21], r: [-.12, 0, .7] }));
    const g = new T.CircleGeometry(1, 64), v = new T.Mesh(g, plano(`uniform float uK;void main(){float r=length(vP);vec2 q=vP*vec2(.8,1.1);float n=fb(q*.22+vec2(uT*.012,-uT*.018)),m=fb(q*.6+n*.7+vec2(-uT*.02,uT*.012));float x=vP.x+(m-.5)*.9;
      vec3 a=mix(vec3(.30,.07,.03),vec3(2.0,.95,.28),smoothstep(.30,.85,m)),b=mix(vec3(.02,.09,.22),vec3(.45,1.35,2.1),smoothstep(.30,.85,m));vec3 c=mix(a,b,smoothstep(-.16,.16,x));c+=vec3(1.6,1.4,1.5)*exp(-abs(x)*11.)*.55;
      vec3 em=vec3(.20,.21,.32)*(.45+n*1.1);c=mix(em,c,smoothstep(.0,.35,uK));c+=vec3(.5,.55,.8)*exp(-pow((vP.x*.8+vP.y-.5)*4.,2.))*.22;c*=1.-.55*smoothstep(.6,1.,r);gl_FragColor=vec4(c*(.42+.55*uK),1.);}`, {}, { blending: T.NoBlending, transparent: false, depthWrite: true }));
    v.scale.set(a, b, 1); v.position.set(0, y, 0); const s = resplandor([1.1, 1.0, 1.5], 2.0); s.position.y = y;
    return { L, luz: [0, y, .42], color: [1.35, 1.15, 1.35], vivo: [v, s], mueve(t, k) { v.material.uniforms.uK.value = k; s.material.uniforms.uK.value = .08 + .30 * k; } };
  },
  // El mar del héroe: un barco que sale de puerto, con su faro
  mapa() {
    const L = [isla({ semilla: 15, hondo: 1.35, hoyo: 1 }), pieza(cil(.90, .90, .02, 64), { c: [.02, .10, .16], m: 2, p: [0, -.035, 0] })];
    L.push(...mueve([isla({ semilla: 21, hondo: .25 })], { p: [.56, .05, -.40], s: [.34, .42, .30] }), pieza(cil(.055, .095, .62, 20), { c: MARMOL, p: [.56, .37, -.40] }), pieza(cil(.10, .10, .03, 20), { c: MARMOL, p: [.56, .69, -.40] }), pieza(cil(.05, .05, .10, 12), { c: [2.6, 1.5, .55], e: 1.5, p: [.56, .75, -.40] }), pieza(new T.ConeGeometry(.10, .11, 20), { c: BRONCE, m: 1, p: [.56, .86, -.40] }));
    // nave griega: casco largo, espolón de bronce y ojo en la proa, popa alta que se curva hacia adentro
    const g = new T.BoxGeometry(1, .16, .24, 28, 5, 6), P = g.attributes.position, MAD = [.30, .17, .10]; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * 2, y = P.getY(i) / .16 + .5, z = P.getZ(i), k = Math.max(0, 1 - Math.abs(x) ** 3); P.setXYZ(i, x * .54, y * .15 + (x < 0 ? (-x) ** 3 * .20 : x ** 5 * .07), z * (.08 + .92 * k) * (.35 + .65 * y)); } g.computeVertexNormals();
    const tubo = (p, r, o) => pieza(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v => new T.Vector3(...v))), 16, r, 8), o), B = [pieza(g, { c: MAD }), tubo([[-.52, .30, 0], [-.62, .44, 0], [-.58, .58, 0], [-.46, .60, 0]], .017, { c: ORO, m: 1 }), tubo([[-.52, .28, .02], [-.58, .42, .03], [-.53, .51, .04], [-.44, .51, .05]], .010, { c: ORO, m: 1 }), tubo([[-.52, .28, -.02], [-.58, .42, -.03], [-.53, .51, -.04], [-.44, .51, -.05]], .010, { c: ORO, m: 1 }), tubo([[.53, .16, 0], [.57, .27, 0], [.55, .36, 0]], .017, { c: MAD }), pieza(new T.ConeGeometry(.035, .20, 10), { c: BRONCE, m: 1, p: [.62, .045, 0], r: [0, 0, -Math.PI / 2] }), pieza(cil(.011, .017, .86, 8), { c: MAD, p: [0, .50, 0] }), pieza(cil(.010, .010, .70, 8), { c: MAD, p: [0, .88, 0], r: [Math.PI / 2, 0, 0] })];
    for (const s of [-1, 1]) { B.push(pieza(bola(.026, 2), { c: [.95, .92, .85], p: [.45, .135, s * .040], s: [1.3, .8, .5], r: [0, s * .3, 0] }), pieza(bola(.012, 1), { c: [.05, .12, .30], p: [.455, .135, s * .054] })); for (let i = 0; i < 9; i++) B.push(pieza(cil(.005, .005, .30, 5), { c: [.42, .28, .17], p: [-.30 + i * .075, .06, s * .175], r: [s * .95, 0, 0] })); }
    const vg = new T.PlaneGeometry(.66, .50, 20, 20), Q = vg.attributes.position, cs = []; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i); Q.setXYZ(i, .17 * (1 - (x / .33) ** 2) * (1 - (y / .30) ** 2 * .8), y, x * (1 - (.25 - y) * .14)); } const vela = vg.toNonIndexed(); vela.computeVertexNormals();
    const V = vela.attributes.position; for (let i = 0; i < V.count; i += 3) { const y = (V.getY(i) + V.getY(i + 1) + V.getY(i + 2)) / 3, r = y > -.20 && y < -.15; for (let j = 0; j < 3; j++) cs.push(...(r ? [.14, .30, .50] : [.98, .92, .80])); }
    B.push({ g: vela.translate(.02, .62, 0), c: cs, m: 0, e: .10 });
    const f = resplandor([2.4, 1.5, .7], 1.1); f.position.set(.56, .75, -.40);
    return { L, luz: [.40, .74, -.16], color: [2.0, 1.25, .6], vivo: [f], barco: junta(B), cae: 1, mueve(t, k, _, b) { f.material.uniforms.uK.value = (.35 + .85 * k) * (.85 + .15 * Math.sin(t * 1.3)); b.position.set(-.16, -.035 + Math.sin(t * 1.1) * .012, .20); b.rotation.set(Math.sin(t * .9) * .05, .42 + Math.sin(t * .3) * .05, Math.sin(t * 1.1 + 1) * .035); } };
  },
  // Las seis tablillas de piedra que hay que poner en orden
  ordena() {
    const L = [isla({ semilla: 19, hondo: 1.5 }), ...escalones(2, .40, .06), ...mueve(columna(.34, .10, { rota: .55 }), { p: [0, .11, 0] })];
    const tab = Array.from({ length: 6 }, (_, i) => { const oro = [2.1, 1.25, .42], P = [pieza(caja(.27, .40, .05), { c: [.52, .47, .46] }), pieza(cil(.135, .135, .05, 28), { c: [.52, .47, .46], p: [0, .20, 0], r: [Math.PI / 2, 0, 0] })]; const M = [pieza(toro(.062, .010, 24), { c: oro, e: 1, p: [0, .185, .028] }), ...[.055, -.005, -.065, -.125].map((y, j) => pieza(caja([.17, .14, .18, .10][(i + j) % 4], .016, .012), { c: oro, e: 1, p: [([0, -.015, .005, -.035])[(i + j) % 4], y, .028] }))]; return { g: junta(P), m: junta(M) }; });
    const s = resplandor([1.9, 1.15, .5], 1.5); s.position.y = .5; L.push(...cipres(.50, -.80, -.22, 0, 8), pieza(bola(.09, 1), { c: [.36, .33, .38], p: [.72, .02, .32], s: [1, .7, 1] }), pieza(bola(.06, 1), { c: [.36, .33, .38], p: [.60, .02, .48] }));
    return { L, luz: [0, .55, .22], color: [1.75, 1.05, .5], vivo: [s], tab, mueve(t, k, m) { s.material.uniforms.uK.value = .10 + .35 * k; m.forEach((x, i) => { const a = -2.35 + i * .94; x.position.set(Math.sin(a) * .60, .34 + i * .115 + Math.sin(t * .8 + i * 1.1) * .022, Math.cos(a) * .60 * .72 + .04); x.rotation.set(Math.sin(t * .6 + i) * .03, a * .42, Math.sin(t * .5 + i * 2.) * .03); x.children[0].material.uniforms.uK.value = k * 6 > i ? 1 : .0; }); } };
  },
};

class Portada extends Base {
  constructor(M, orden) {
    super(M); const { esc, s, tl } = this; Object.assign(s, { vin: .42, brillo: .62, croma: .0010, viaje: 0 }); this.orden = orden; this.zona = () => []; this.destino = -1; this.va = 1e9; this.k = 0;
    this.hasta = 15; for (const x of ['pointerdown', 'focusin']) addEventListener(x, () => { this.hasta = this.tA + 15; });
    G.uLuz.value.setRGB(0, 0, 0); this.luzC = [0, 0, 0]; this.flashC = [.055, .035, .11];
    this.fondo = new Fondo(F_CIELO, { uLu: { value: orden.map(() => new T.Vector4(0, -99, 0, 0)) }, uLuC: { value: orden.map(() => new T.Vector3) }, uF: { value: 0 }, uLuna: { value: new T.Vector3(-.098, .092, -1).normalize() } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo); // al final y solo donde no hay isla: es lo más caro de dibujar
    this.islas = orden.map((id, i) => {
      const d = LUGARES[id](), g = new T.Group, u = { uT: G.uT, uN: G.uN, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, uLp: { value: new T.Vector3(...d.luz) }, uLc: { value: new T.Vector3(...d.color) }, uK: { value: 0 }, uEsc: { value: 1 }, uFx: { value: 0 } };
      const mat = (extra = {}) => new T.ShaderMaterial({ vertexShader: V_PIEDRA, fragmentShader: F_PIEDRA, uniforms: { ...u, ...extra }, side: T.FrontSide }), base = mat(), malla = (geo, m = base) => { const q = new T.Mesh(geo, m); q.frustumCulled = false; return q; };
      g.add(malla(junta(d.L))); let partes = [], barco = null;
      if (d.aros) { const c = new T.Group; c.position.y = d.y; partes = d.aros.map(a => malla(a.g)); c.add(...partes); g.add(c); }
      if (d.barco) { const m = mat(); m.side = T.DoubleSide; barco = malla(d.barco, m); g.add(barco); }
      if (d.tab) { partes = d.tab.map(x => { const q = malla(x.g); q.add(malla(x.m, mat({ uK: { value: 0 } }))); return q; }); g.add(...partes); }
      if (d.vivo) g.add(...d.vivo);
      if (d.brasas) { const b = d.brasas; g.add(new Particulas({ tipo: 'brasa', n: 46, semilla: 3 + i, orden: 20, gen: r => ({ p: [b.p[0] + (r() - .5) * .22, b.p[1], b.p[2] + (r() - .5) * .22], v: [(r() - .5) * .16, .28 + r() * .42, (r() - .5) * .16], t0: -r() * 5, vida: 2.4 + r() * 2.4, tam: .012 + r() * .016 }), arr: .1, bucle: 5, turb: .35, c0: b.c0, c1: b.c1 })); }
      // el agua que se cae por el borde de la isla del barco
      if (d.cae) g.add(new Particulas({ tipo: 'polvo', n: 150, semilla: 31, orden: 20, gen: r => { const a = .55 + (r() - .5) * .5 + (r() < .4 ? 2.2 : 0), q = .93; return { p: [Math.sin(a) * q, -.04, Math.cos(a) * q], v: [Math.sin(a) * .10, -.02, Math.cos(a) * .10], t0: -r() * 2, vida: 1.5 + r() * .4, tam: .018 + r() * .030 }; }, arr: .2, grav: [0, -1.05, 0], bucle: 2, c0: [.30, .45, .75], c1: [.55, .70, 1.0] }));
      const faro = rayo([2.2, 1.6, .75], .9, 2.1); faro.material.uniforms.uK.value = 0; g.add(faro); esc.add(g);
      return { d, g, u, partes, barco, faro, k: 0, meta: 0, faroK: 0, faroM: 0, toca: 0, pos: new T.Vector3, fase: i * 1.9 };
    });
    this.humo = new Humo({ n: 40, semilla: 5, orden: 13, prof: true, nace: false, gen: (r, q, i) => ({ p: [0, 0, 0], v: [(r() - .5) * .10, .01, 0], t0: -r() * 24, vida: 24, tam: 1 }), arr: .01, bucle: 24, c0: [.045, .032, .10], c1: [.40, .37, .64], k: .22 }); esc.add(this.humo);
    this.motas = new Particulas({ tipo: 'polvo', n: 80, semilla: 12, orden: 22, prof: false, gen: r => ({ p: [(r() - .5) * 9, (r() - .5) * 11 - 1, -7 - r() * 9], v: [(r() - .5) * .2, .05 + r() * .12, 0], t0: -r() * 12, vida: 12, tam: .010 + r() * .020 }), arr: .01, bucle: 12, turb: .8, c0: [.8, .62, .95], c1: [1.1, .85, .5] }); esc.add(this.motas);
    tl.to(s, { viaje: 1, duration: .85, ease: 'power2.in' }, 0).to(s, { zoom: .30, duration: .5, ease: 'power2.in' }, .35).to(s, { flash: 1, duration: .30, ease: 'power1.in' }, .55); this.final = .88;
  }
  // a pleno mientras la usan; a media marcha si nadie la toca por un rato
  get activa() { return !!this.fin || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  // ubica cada isla para que en la pantalla quede donde está su nombre
  alMedir() {
    const { M } = this, c = M.cam; c.position.set(0, 0, 0); c.rotation.set(CABECEO, 0, 0); c.updateMatrixWorld(); const Z = this.zona(), v = new T.Vector3, an = 2 * Math.tan(c.fov * Math.PI / 360), hu = this.humo.geometry, aP = hu.attributes.aP, aD = hu.attributes.aD;
    this.islas.forEach((x, i) => { const z = Z[i]; if (!z) return; v.set(z.x / M.w * 2 - 1, 1 - z.y / M.h * 2, .5).unproject(c).normalize(); const d = z.lejos; x.pos.copy(v).multiplyScalar(d / Math.abs(v.clone().applyQuaternion(c.quaternion.clone().invert()).z)); x.e = z.tam / M.h * an * d / 2; x.u.uEsc.value = x.e; x.g.scale.setScalar(x.e); });
    for (let i = 0; i < aP.count; i++) { const x = this.islas[i % N], q = Math.floor(i / N), a = q * 2.4 + i; aP.setXYZ(i, x.pos.x + Math.cos(a) * x.e * (.5 + q * .10), x.pos.y - x.e * (1.05 + (q % 3) * .16), x.pos.z + Math.sin(a) * x.e * .8 + x.e * .4); aD.setZ(i, x.e * (.75 + (q % 4) * .16)); } aP.needsUpdate = aD.needsUpdate = true;
  }
  cada(t) {
    const { M, s, fondo: { u } } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), v = this.v ??= new T.Vector3, o = this.o ??= new T.Vector3; this.tA = t; this.k += (1 - this.k) * (q ? 1 - Math.exp(-dt * 2.4) : 1);
    const D = this.islas[this.destino], w = D ? s.viaje : 0; o.set(M.incl.x * .85 * q, M.incl.y * .45 * q + (1 - this.k) * 1.1, 0); if (D) o.lerp(v.set(D.pos.x, D.pos.y * .80 + D.e * .55, D.pos.z + D.e * 2.1), w);
    c.position.copy(o); c.rotation.set(CABECEO * (1 - w) - (D ? w * .10 : 0) - o.y * .018 * (1 - w), M.incl.x * .035 * q * (1 - w), 0); c.updateMatrixWorld();
    this.islas.forEach((x, i) => {
      x.k += (x.meta - x.k) * (1 - Math.exp(-dt * 1.6)); x.faroK += (x.faroM - x.faroK) * (1 - Math.exp(-dt * 2)); x.toca *= Math.exp(-dt * 3); const k = Math.min(1.4, x.k + x.toca * .6 + (i === this.destino ? w : 0));
      x.g.position.set(x.pos.x, x.pos.y + Math.sin(t * .55 + x.fase) * .035 * x.e * q, x.pos.z); x.g.rotation.set(.20, Math.sin(t * .13 + x.fase) * .10 * q - x.pos.x * .045, 0); const l = .22 + 1.0 * k; x.u.uK.value = l; x.u.uFx.value = this.k; x.faro.material.uniforms.uK.value = x.faroK * (.34 + .06 * Math.sin(t * 1.7)) * this.k;
      x.d.mueve(t * (q || .0001), k, x.partes, x.barco); x.g.updateMatrixWorld(); u.uLu.value[i].set(x.pos.x, x.pos.y - x.e * .2, x.pos.z, l * .20 * x.e); u.uLuC.value[i].copy(x.u.uLc.value);
    });
    u.uF.value = this.k; this.fondo.prepara(M);
  }
  despues(t) { if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); } }
}

/* Arranca la portada en `lienzo`. `orden` son los ids de los lugares, en el orden de `zona`. */
export async function abrirPortada(lienzo, orden) {
  const v = await vivir(lienzo, M => new Portada(M, orden), { inclina: true }), { M, E } = v;
  return {
    alCortarse(f) { v.alCortarse(() => { const g = E.fin; E.fin = null; f(); g?.(); }); },
    // dónde va cada lugar: centro del piso (x, y) y ancho en píxeles, y qué tan lejos está
    zona(f) { E.zona = f; E.alMedir(); },
    // qué tan encendido está cada lugar, de 0 a 1
    luces(l) { l.forEach((k, i) => { E.islas[i].meta = k; }); },
    // un haz de luz marca la próxima aventura (-1: ninguno)
    marca(i) { E.islas.forEach((x, j) => { x.faroM = i === j ? 1 : 0; }); },
    // vuela hacia un lugar; se cumple al llegar
    entra(i) { if (M.reducido) return Promise.resolve(); E.islas[i].toca = 1; E.destino = i; E.va = v.t; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) E.va = Math.min(E.va, v.t - E.final); },
    prueba: v,
  };
}
