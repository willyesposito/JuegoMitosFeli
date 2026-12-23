/* La portada: islas flotando de noche sobre un mar de nubes, una por juego, en
   dos grupos separados por un viaje de la cámara. Cada una tiene su luz, que crece
   con el progreso real; la que todavía no se puede jugar está en gris y con
   andamios. Al tocar una, la cámara vuela hacia ella. Si el dispositivo no puede con el 3D, abrirPortada rechaza y
   queda la constelación de íconos. */
import { T, G, RUIDO } from './motor.js';
import { Base, vivir } from './base.js';
import { Particulas, Humo, Fondo } from './efectos.js';
import { caja, cil, toro, bola, pieza, mueve, junta, isla, columna, cipres, escalones, nave, materialPiedra, malla, plano, resplandor, rayo, fuego } from './formas.js';
import { ISLAS_LEJANAS, andamio } from './islas-lejanas.js';
import { traeIsla, mallaIsla } from './islas-listas.js';

const TAU = Math.PI * 2, NUBES = -7.5, CABECEO = -.10, N = 6 /* islas por grupo, como mucho */, VIAJE = 20 /* lo que separa un grupo del otro */, ORO = [1, .70, .30], BRONCE = [.80, .50, .28], MARMOL = [.74, .70, .68], por = (a, k) => a.map(x => x * k), rueda = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)).flat();

// El cielo va en dos partes. Lo suave (resplandor, vía láctea y mar de nubes) se dibuja más chico, que es lo que
// deja lugar para lo demás; las estrellas y la luna van encima, a toda la definición de la pantalla.
const F_CIELO = /* glsl */`
uniform vec4 uLu[${N}];uniform vec3 uLuC[${N}];uniform float uF;uniform vec3 uLuna;
vec3 cielo(vec3 d){
  float h=max(d.y,0.);vec3 c=mix(vec3(.30,.17,.40),vec3(.060,.045,.20),smoothstep(0.,.20,h));c=mix(c,vec3(.018,.016,.080),smoothstep(.12,.42,h));
  c+=vec3(.75,.34,.30)*exp(-h*17.)*.34;
  vec2 p=vec2(atan(d.x,-d.z),d.y);float vl=p.y*.8-p.x*.75-.20;float n=fb(p*.9+.3),m=fb(p*2.3+n*.3),f=fb(p*6.1+m*.4);
  float via=exp(-pow(vl*4.6+(n-.5)*1.6,2.));m=m*.78+f*.22;c+=mix(vec3(.16,.12,.42),vec3(.42,.26,.46),m)*via*(.25+1.25*m*m)*smoothstep(-.02,.16,h);
  // nubes finas y largas sobre el horizonte
  float ci=fb(vec2(p.x*.55+uT*.0006,p.y*3.2))*.6+fb(vec2(p.x*1.7-uT*.0009,p.y*8.))*.4;c+=vec3(.52,.30,.46)*smoothstep(.50,.80,ci)*smoothstep(.0,.05,h)*smoothstep(.30,.08,h)*.42;
  float l=distance(d,uLuna);c+=vec3(.62,.66,.95)*(exp(-l*11.)*.30+exp(-l*42.)*.42);
  return c;}
const float ALTO=${(NUBES + 1.9).toFixed(1)},BAJO=${(NUBES - 1.3).toFixed(1)};
float lomas(vec2 p,float lo){vec2 v=vec2(uT*.0022,uT*.0014);return textureLod(uN,p*.030+v,lo+1.4+LISO).r*.67+textureLod(uN,p*.083+.37+v*1.8,lo+2.2+LISO).r*.25+textureLod(uN,p*.19+.11+v*3.,lo+3.+LISO).r*.08;}
float cima(vec2 p,float lo){return mix(BAJO,ALTO,smoothstep(.24-.16*LISO,.72+.16*LISO,lomas(p,lo)));}
// el mar de nubes tiene relieve: el rayo camina hasta chocar con una loma. Los bordes se deshacen en bruma
vec3 nubes(vec3 o,vec3 d){
  float t0=(ALTO-o.y)/d.y,t1=(BAJO-o.y)/d.y,le0=1.-exp(-max(t0-14.,0.)*.030);vec3 le1=cielo(vec3(d.x,0.,d.z));if(le0>.985)return le1;
  float lo=clamp(log2(t0*.05),0.,5.),dt=(t1-t0)/float(PASOS),t=t0,a=t0;vec3 p=o+d*t;
  for(int i=0;i<PASOS;i++){t+=dt;p=o+d*t;if(p.y<cima(p.xz,lo))break;a=t;}
  for(int i=0;i<4;i++){float m=(a+t)*.5;p=o+d*m;if(p.y<cima(p.xz,lo))t=m;else a=m;}
  p=o+d*t;float e=.35+t*.012,n=cima(p.xz,lo);vec3 N=normalize(vec3(n-cima(p.xz+vec2(e,0.),lo),e*1.15,n-cima(p.xz+vec2(0.,e),lo)));
  float al=clamp(dot(N,normalize(vec3(-.52,.62,.30)))*.5+.5,0.,1.),q=(p.y-BAJO)/(ALTO-BAJO),canto=pow(1.-max(dot(N,-d),0.),3.);
  float so=smoothstep(-.9,.5,p.y-cima(p.xz+vec2(-1.5,.9),lo));
  vec3 c=mix(vec3(.040,.027,.105),vec3(.44,.38,.68),pow(al,2.2)*(.22+.78*q)*(.45+.55*so));c+=vec3(.62,.50,.78)*canto*q*q*.42;c+=vec3(.70,.70,.95)*pow(al,9.)*q*so*.30;
  c=mix(c,vec3(.27,.20,.42)*(.55+.45*q),smoothstep(.50,.95,1.-dot(N,-d))*.72);
  float fi=textureLod(uN,p.xz*.21+p.y*.13+uT*.002,lo).r*.6+textureLod(uN,p.xz*.62-p.y*.2-uT*.003,lo).r*.4;c*=.62+.78*fi;
  for(int i=0;i<${N};i++){vec3 v=uLu[i].xyz-p;v.y*=.75;float r=dot(v,v);c+=uLuC[i]*uLu[i].w*(.30+1.1*max(0.,dot(N,normalize(v))))*(.35+.65*q)/(1.+r*.085);}
  return mix(c,le1*1.05,1.-exp(-max(t-13.,0.)*.030));}
void main(){
  vec3 d=normalize(vR);vec3 c;
  if(d.y>-.004)c=cielo(d);else c=mix(cielo(vec3(d.x,.0,d.z)),nubes(cameraPosition,d),smoothstep(.0,.035,-d.y));
  gl_FragColor=vec4(c*uF,1.);}
`;
const V_ENCIMA = `varying vec2 vU;varying vec3 vR;uniform mat4 uInv;void main(){vU=position.xy*.5+.5;vec4 a=uInv*vec4(position.xy,1.,1.);vR=a.xyz/a.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}`;
const F_ENCIMA = RUIDO + /* glsl */`
varying vec2 vU;varying vec3 vR;uniform sampler2D t,tLuna;uniform float uF;uniform vec3 uLuna;
vec3 estrellas(vec2 p,float corte,float gr){vec2 i=floor(p),q=fract(p)-.5;float h=hash(i+3.1);if(h<corte)return vec3(0.);q-=vec2(hash(i+7.7),hash(i+1.3))*.6-.3;
  float b=hash(i+5.9),r=length(q)/gr,k=exp(-r*r*90.)+exp(-r*17.)*.30;return mix(vec3(1.15,.88,.72),vec3(.72,.86,1.30),smoothstep(.1,.8,b))*k*(.45+.55*(sin(uT*(.6+b*2.)+b*400.)*.5+.5))*(.25+b*b*1.3);}
void main(){
  vec3 d=normalize(vR),c=texture2D(t,vU).rgb;
  if(d.y<.0){vec2 e=DIFUSO/vec2(textureSize(t,0));c=c*.28+(texture2D(t,vU+e).rgb+texture2D(t,vU-e).rgb+texture2D(t,vU+vec2(e.x,-e.y)).rgb+texture2D(t,vU+vec2(-e.x,e.y)).rgb)*.18;}
  if(d.y>.0){vec2 p=vec2(atan(d.x,-d.z),d.y);float vl=p.y*.8-p.x*.75-.20,via=exp(-pow(vl*4.6,2.));
    vec3 e=estrellas(p*62.,.86,1.)*1.3+estrellas(p*120.+9.,.80,1.)*.75*(1.+via)+estrellas(p*210.+4.,.72,1.3)*.34*(.4+2.*via);
    vec2 q=(d.xy-uLuna.xy)/.0268;float R=length(q);e*=smoothstep(1.,1.12,R);c+=e*uF*smoothstep(.02,.16,d.y);
    if(R<1.02){vec4 l=texture2D(tLuna,vec2(q.x,q.y)*.5+.5);c=mix(c,(l.rgb*1.62+vec3(.05,.045,.09))*uF,l.a);}}
  gl_FragColor=vec4(c,1.);}
`;

/* ---------- Los lugares. Cada uno: piezas fijas, luz (dónde y de qué color) y lo que se mueve. ---------- */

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
    const f = resplandor([2.4, 1.5, .7], 1.1); f.position.set(.56, .75, -.40);
    return { L, luz: [.40, .74, -.16], color: [2.0, 1.25, .6], vivo: [f], barco: nave(), cae: 1, mueve(t, k, _, b) { f.material.uniforms.uK.value = (.35 + .85 * k) * (.85 + .15 * Math.sin(t * 1.3)); b.position.set(-.16, -.035 + Math.sin(t * 1.1) * .012, .20); b.rotation.set(Math.sin(t * .9) * .05, .42 + Math.sin(t * .3) * .05, Math.sin(t * 1.1 + 1) * .035); } };
  },
  // Las seis tablillas de piedra que hay que poner en orden
  ordena() {
    const L = [isla({ semilla: 19, hondo: 1.5 }), ...escalones(2, .40, .06), ...mueve(columna(.34, .10, { rota: .55 }), { p: [0, .11, 0] })];
    const tab = Array.from({ length: 6 }, (_, i) => { const oro = [2.1, 1.25, .42], P = [pieza(caja(.27, .40, .05), { c: [.52, .47, .46] }), pieza(cil(.135, .135, .05, 28), { c: [.52, .47, .46], p: [0, .20, 0], r: [Math.PI / 2, 0, 0] })]; const M = [pieza(toro(.062, .010, 24), { c: oro, e: 1, p: [0, .185, .028] }), ...[.055, -.005, -.065, -.125].map((y, j) => pieza(caja([.17, .14, .18, .10][(i + j) % 4], .016, .012), { c: oro, e: 1, p: [([0, -.015, .005, -.035])[(i + j) % 4], y, .028] }))]; return { g: junta(P), m: junta(M) }; });
    const s = resplandor([1.9, 1.15, .5], 1.5); s.position.y = .5; L.push(...cipres(.50, -.80, -.22, 0, 8), pieza(bola(.09, 1), { c: [.36, .33, .38], p: [.72, .02, .32], s: [1, .7, 1] }), pieza(bola(.06, 1), { c: [.36, .33, .38], p: [.60, .02, .48] }));
    return { L, luz: [0, .55, .22], color: [1.75, 1.05, .5], vivo: [s], tab, mueve(t, k, m) { s.material.uniforms.uK.value = .10 + .35 * k; m.forEach((x, i) => { const a = -2.35 + i * .94; x.position.set(Math.sin(a) * .60, .34 + i * .115 + Math.sin(t * .8 + i * 1.1) * .022, Math.cos(a) * .60 * .72 + .04); x.rotation.set(Math.sin(t * .6 + i) * .03, a * .42, Math.sin(t * .5 + i * 2.) * .03); x.children[0].material.uniforms.uK.value = k * 6 > i ? 1 : .0; }); } };
  },
  ...ISLAS_LEJANAS,
};

class Portada extends Base {
  constructor(M, orden) {
    super(M); const { esc, s, tl } = this; Object.assign(s, { vin: .42, brillo: .62, croma: .0010, viaje: 0 }); this.grupo = 0; this.p = this.p0 = 0; this.salio = -9; this.zona = () => []; this.destino = -1; this.va = 1e9; this.k = 0; this.quieta = true; // no se dibuja hasta que cada isla tenga su lugar
    this.hasta = 15; for (const x of ['pointerdown', 'focusin']) addEventListener(x, () => { this.hasta = this.tA + 15; });
    G.uLuz.value.setRGB(0, 0, 0); this.luzC = [0, 0, 0]; this.flashC = [.055, .035, .11];
    this.fondo = new Fondo(F_CIELO, { uLu: { value: Array.from({ length: N }, () => new T.Vector4(0, -99, 0, 0)) }, uLuC: { value: Array.from({ length: N }, () => new T.Vector3) }, uF: { value: 0 }, uLuna: { value: new T.Vector3(-.098, .092, -1).normalize() } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true, defines: M.liviano ? { PASOS: 14, LISO: '1.' } : { PASOS: 20, LISO: '0.' } }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    M.aparte = true; const { uT, uN, uInv, uF, uLuna } = this.fondo.u, luna = new T.TextureLoader().load(new URL('../../imagenes/islas/luna.webp', import.meta.url).href); luna.colorSpace = T.NoColorSpace; luna.anisotropy = 4;
    Object.assign(this.fondo.userData, { fondo: .45, pleno: .5, encima: new T.ShaderMaterial({ vertexShader: V_ENCIMA, fragmentShader: F_ENCIMA, defines: { DIFUSO: M.liviano ? '2.3' : '1.6' }, uniforms: { uT, uN, uInv, uF, uLuna, t: { value: null }, tLuna: { value: luna } }, blending: T.NoBlending, depthWrite: false }) }); // al final y solo donde no hay isla: es lo más caro de dibujar
    const cuenta = [0, 0]; this.islas = orden.map(({ id, grupo }, i) => ({ id, grupo, lugar: cuenta[grupo]++, k: 0, meta: 0, gris: 0, obra: false, faroK: 0, faroM: 0, toca: 0, pos: new T.Vector3, lx: 0, e: 1, fase: i * 1.9 }));
    this.islas.forEach(x => { if (!x.grupo) this.arma(x); });
    this.humo = new Humo({ n: 40, semilla: 5, orden: 13, prof: true, nace: false, gen: (r, q, i) => ({ p: [0, 0, 0], v: [(r() - .5) * .10, .01, 0], t0: -r() * 24, vida: 24, tam: 1 }), arr: .01, bucle: 24, c0: [.045, .032, .10], c1: [.40, .37, .64], k: .22 }); esc.add(this.humo);
    this.motas = new Particulas({ tipo: 'polvo', n: 80, semilla: 12, orden: 22, prof: false, gen: r => ({ p: [(r() - .5) * 9, (r() - .5) * 11 - 1, -7 - r() * 9], v: [(r() - .5) * .2, .05 + r() * .12, 0], t0: -r() * 12, vida: 12, tam: .010 + r() * .020 }), arr: .01, bucle: 12, turb: .8, c0: [.8, .62, .95], c1: [1.1, .85, .5] }); esc.add(this.motas);
    tl.to(s, { viaje: 1, duration: .85, ease: 'power2.in' }, 0).to(s, { zoom: .30, duration: .5, ease: 'power2.in' }, .35).to(s, { flash: 1, duration: .30, ease: 'power1.in' }, .55); this.final = .88;
  }
  // Construye una isla. Las del segundo grupo se arman después de mostrar la portada, de a una
  arma(x) {
    if (x.g) return; const i = this.islas.indexOf(x), d = LUGARES[x.id](), g = new T.Group, vivos = [], u = { uLp: { value: new T.Vector3(...d.luz) }, uLc: { value: new T.Vector3(...d.color) }, uK: { value: 0 }, uEsc: { value: x.e }, uFx: { value: 0 }, uGris: { value: 0 } };
    const mat = (extra = {}) => materialPiedra({ ...u, ...extra }), base = mat();
    const mar = d.L.filter(q => q.m === 2), agua = mar.length ? junta(mar.map(q => ({ ...q, g: q.g.clone() }))) : null, fijas = malla(junta(d.L), base); g.add(fijas); let partes = [], barco = null;
    if (d.aros) { const c = new T.Group; c.position.y = d.y; partes = d.aros.map(a => malla(a.g, base)); c.add(...partes); g.add(c); }
    if (d.barco) { const m = mat(); m.side = T.DoubleSide; barco = malla(d.barco, m); g.add(barco); }
    if (d.tab) { partes = d.tab.map(x => { const q = malla(x.g, base); q.add(malla(x.m, mat({ uK: { value: 0 } }))); return q; }); g.add(...partes); }
    if (d.vivo) vivos.push(...d.vivo);
    if (d.brasas) { const b = d.brasas; vivos.push(new Particulas({ tipo: 'brasa', n: 46, semilla: 3 + i, orden: 20, gen: r => ({ p: [b.p[0] + (r() - .5) * .22, b.p[1], b.p[2] + (r() - .5) * .22], v: [(r() - .5) * .16, .28 + r() * .42, (r() - .5) * .16], t0: -r() * 5, vida: 2.4 + r() * 2.4, tam: .012 + r() * .016 }), arr: .1, bucle: 5, turb: .35, c0: b.c0, c1: b.c1 })); }
    // el agua que se cae por el borde de la isla del barco
    if (d.cae) g.add(new Particulas({ tipo: 'polvo', n: 150, semilla: 31, orden: 20, gen: r => { const a = .55 + (r() - .5) * .5 + (r() < .4 ? 2.2 : 0), q = .93; return { p: [Math.sin(a) * q, -.04, Math.cos(a) * q], v: [Math.sin(a) * .10, -.02, Math.cos(a) * .10], t0: -r() * 2, vida: 1.5 + r() * .4, tam: .018 + r() * .030 }; }, arr: .2, grav: [0, -1.05, 0], bucle: 2, c0: [.30, .45, .75], c1: [.55, .70, 1.0] }));
    const faro = rayo([2.2, 1.6, .75], .9, 2.1); faro.material.uniforms.uK.value = 0; const obra = malla(junta(andamio()), base); obra.visible = false; g.add(faro, obra, ...vivos); g.scale.setScalar(x.e); this.esc.add(g);
    Object.assign(x, { d, g, u, partes, barco, faro, andamio: obra, vivos, fijas, agua, base });
    if (x.lista) this.viste(x);
  }
  // el equipo resultó lento: nubes más parejas, con menos cuentas
  alLiviano() { const m = this.fondo.material, e = this.fondo.userData.encima; if (m.defines.LISO === '1.') return; m.defines = { PASOS: 14, LISO: '1.' }; e.defines = { DIFUSO: '2.3' }; m.needsUpdate = e.needsUpdate = true; }
  // cambia las piezas simples por la isla ya calculada, cuando llega. El agua sigue viva
  viste(x, lista = x.lista) {
    x.lista = lista; if (!x.g || !x.fijas || !lista) return; const m = mallaIsla(lista, x.u); x.g.remove(x.fijas); x.fijas.geometry.dispose(); x.fijas = null; x.g.add(m); if (x.agua) { const a = malla(x.agua, x.base); a.scale.set(.94, 1, .94); x.g.add(a); } // la orilla nueva es irregular
  }
  // a pleno mientras la usan; a media marcha si nadie la toca por un rato
  get activa() { return !!this.fin || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  // ubica cada isla para que en la pantalla quede donde está su nombre
  alMedir() {
    const { M } = this, c = M.cam; c.position.set(0, 0, 0); c.rotation.set(CABECEO, 0, 0); c.updateMatrixWorld(); const Z = this.zona(), v = new T.Vector3, an = 2 * Math.tan(c.fov * Math.PI / 360);
    this.islas.forEach((x, i) => { const z = Z[i]; if (!z) return; v.set(z.x / M.w * 2 - 1, 1 - z.y / M.h * 2, .5).unproject(c).normalize(); const d = z.lejos; x.pos.copy(v).multiplyScalar(d / Math.abs(v.clone().applyQuaternion(c.quaternion.clone().invert()).z)); x.lx = x.pos.x; x.pos.x += x.grupo * VIAJE; x.e = z.tam / M.h * an * d / 2; if (x.g) { x.u.uEsc.value = x.e; x.g.scale.setScalar(x.e); } });
    this.ponHumo();
  }
  // el humo de abajo de las islas va con el grupo que se está viendo
  ponHumo() {
    const g = this.humoDe = Math.round(this.p), I = this.islas.filter(x => x.grupo === g), { aP, aD } = this.humo.geometry.attributes;
    for (let i = 0; i < aP.count; i++) { const x = I[i % I.length], q = Math.floor(i / I.length), a = q * 2.4 + i; aP.setXYZ(i, x.pos.x + Math.cos(a) * x.e * (.5 + q * .10), x.pos.y - x.e * (1.05 + (q % 3) * .16), x.pos.z + Math.sin(a) * x.e * .8 + x.e * .4); aD.setZ(i, x.e * (.75 + (q % 4) * .16)); } aP.needsUpdate = aD.needsUpdate = true;
  }
  // viaja hacia el otro grupo de islas
  lleva(g, ya) { if (g) this.islas.forEach(x => this.arma(x)); this.grupo = g; this.p0 = ya ? g : this.p; this.salio = ya ? -9 : (this.tA ?? 0); }
  cada(t) {
    const { M, s, fondo: { u } } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), v = this.v ??= new T.Vector3, o = this.o ??= new T.Vector3; this.tA = t; this.k += (1 - this.k) * (q ? 1 - Math.exp(-dt * 2.4) : 1);
    const a = q ? Math.min(1, (t - this.salio) / 1.25) : 1; this.p = this.p0 + (this.grupo - this.p0) * (a < .5 ? 4 * a ** 3 : 1 - (2 - 2 * a) ** 3 / 2); const p = this.p, cerca = Math.round(p); if (cerca !== this.humoDe) this.ponHumo(); this.motas.position.x = p * VIAJE;
    const D = this.islas[this.destino], w = D ? s.viaje : 0; o.set(p * VIAJE + M.incl.x * .85 * q, M.incl.y * .45 * q + (1 - this.k) * 1.1 + Math.sin(Math.abs(p - cerca) * Math.PI) * .5, 0); if (D) o.lerp(v.set(D.pos.x, D.pos.y * .80 + D.e * .55, D.pos.z + D.e * 2.1), w);
    c.position.copy(o); c.rotation.set(CABECEO * (1 - w) - (D ? w * .10 : 0) - o.y * .018 * (1 - w), M.incl.x * .035 * q * (1 - w), 0); c.updateMatrixWorld();
    this.islas.forEach((x, i) => {
      if (!x.g) return; x.g.visible = Math.abs(x.grupo - p) < .9 || i === this.destino; if (!x.g.visible) return;
      x.gris += ((x.obra ? 1 : 0) - x.gris) * (q ? 1 - Math.exp(-dt * 3) : 1); x.u.uGris.value = x.gris; x.andamio.visible = x.obra; x.vivos.forEach(m => { m.visible = !x.obra; });
      x.k += (x.meta - x.k) * (1 - Math.exp(-dt * 1.6)); x.faroK += (x.faroM - x.faroK) * (1 - Math.exp(-dt * 2)); x.toca *= Math.exp(-dt * 3); const k = Math.min(1.4, x.k + x.toca * .6 + (i === this.destino ? w : 0));
      x.g.position.set(x.pos.x, x.pos.y + Math.sin(t * .55 + x.fase) * .035 * x.e * q, x.pos.z); x.g.rotation.set(.20, Math.sin(t * .13 + x.fase) * .10 * q - x.lx * .045, 0); const l = (.22 + 1.0 * k) * (1 - .8 * x.gris); x.u.uK.value = l; x.u.uFx.value = this.k; x.faro.visible = x.faroK > .004; x.faro.material.uniforms.uK.value = x.faroK * (.34 + .06 * Math.sin(t * 1.7)) * this.k;
      x.d.mueve(t * (q || .0001), k, x.partes, x.barco); x.g.updateMatrixWorld(); if (x.grupo !== cerca) return; u.uLu.value[x.lugar].set(x.pos.x, x.pos.y - x.e * .2, x.pos.z, l * .20 * x.e); u.uLuC.value[x.lugar].copy(x.u.uLc.value);
    });
    u.uF.value = this.k; this.fondo.prepara(M);
  }
  despues(t) { if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); } }
}

/* Arranca la portada en `lienzo`. `orden` son los lugares, { id, grupo }, en el orden de `zona`. */
export async function abrirPortada(lienzo, orden) {
  const v = await vivir(lienzo, M => new Portada(M, orden), { inclina: true }), { M, E } = v;
  // las que se ven primero se esperan un rato; si alguna tarda más, entra cuando llega
  const pide = x => traeIsla(x.id).then(l => E.viste(x, l)).catch(e => console.warn('Isla simple:', x.id, e.message));
  await Promise.race([Promise.all(E.islas.filter(x => !x.grupo).map(pide)), new Promise(ok => setTimeout(ok, 3500))]); E.islas.filter(x => x.grupo).forEach(pide);
  const arma = () => { const x = E.islas.find(x => !x.g); if (!x) return; if (!E.quieta && v.t > 1.5) E.arma(x); setTimeout(arma, 260); }; setTimeout(arma, 900);
  return {
    alCortarse(f) { v.alCortarse(() => { const g = E.fin; E.fin = null; f(); g?.(); }); },
    // dónde va cada lugar: centro del piso (x, y) y ancho en píxeles, y qué tan lejos está
    zona(f) { E.zona = f; E.alMedir(); E.quieta = false; },
    // qué tan encendido está cada lugar, de 0 a 1; null si todavía está en construcción
    luces(l) { l.forEach((k, i) => { E.islas[i].meta = k ?? 0; E.islas[i].obra = k === null; }); },
    // muestra un grupo de islas; `ya` es sin viaje
    grupo(g, ya) { E.lleva(g, ya); },
    // un haz de luz marca la próxima aventura (-1: ninguno)
    marca(i) { E.islas.forEach((x, j) => { x.faroM = i === j ? 1 : 0; }); },
    // vuela hacia un lugar; se cumple al llegar
    entra(i) { if (M.reducido) return Promise.resolve(); E.arma(E.islas[i]); E.islas[i].toca = 1; E.destino = i; E.va = v.t; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) E.va = Math.min(E.va, v.t - E.final); },
    prueba: v,
  };
}
