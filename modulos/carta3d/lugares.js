/* El lugar de cada carta. Cuando completa su historia, la carta queda viva: al abrirla
   se la ve en un pedazo de su mundo, con algo que cae o flota alrededor.
   Los dorados usan el mundo de su propia entrada. Los demás comparten estos lugares,
   teñidos con la luz de cada carta. Es ambientación: no cuenta ningún episodio.
   También está acá el cierre corto de las de bronce (`cierreDe`). */
import { Dorada, entradaDe, limpia, bruma, por, mz, SU, TAU } from './doradas.js';
import { borde } from './base.js';
import { METAL } from './carta.js';
import { Particulas } from './efectos.js';
import { Hojas, mundo } from './efectos-dorados.js';

/* ---------- Cielos y pisos ----------
   Detrás de la carta se ve una franja chica del cielo: `cerca` acerca el dibujo para que entre. */
const cerca = (M, x, v = 3, h = 1.7) => `{vec2 lejano=s*${(M.vertical ? v : h).toFixed(2)};{vec2 s=lejano;float h=max(s.y,0.);${x}}}`;

const PINOS = `for(int i=0;i<2;i++){float fi=float(i);float x=s.x*(5.5+3.5*(1.-fi))+fi*3.7;float id=floor(x),fx=fract(x)-.5;float al=(.17+.14*fract(sin(id*37.1+fi)*91.7))*(.62+.65*fi);float y=h/al;float pi=(1.-y)*.52;float se=.10*fract(y*9.)*(1.-y);float ar=smoothstep(.02,-.02,abs(fx+.12*fract(id*.37))-pi+se);ar=max(ar,step(h,.030+.02*fi));c=mix(c,mix(uGc*.10+vec3(.03,.05,.04),vec3(.014,.026,.020),fi),ar);}`;
const MONTES = `for(int i=0;i<3;i++){float fi=float(i);float x=s.x*(1.5-fi*.28)+fi*.31;float n=fb(vec2(x*.42,.13+fi*.2));float cr=(.02+pow(abs(1.-abs(fract(x*1.25+fi*.4)*2.-1.)),1.25)*(.17-fi*.045)+(n-.5)*.10+(fb(vec2(x*1.8,.5))-.5)*.035)*1.9;float k=smoothstep(.0025,-.0025,s.y-cr);float l=clamp((fb(vec2(x*.9+s.y*1.3,s.y*1.1+fi*.3))-fb(vec2(x*.9+s.y*1.3+.02,s.y*1.1+fi*.3+.015)))*7.+.42,0.,1.);float ni=smoothstep(cr*.35,cr*.75,s.y+(n-.5)*.05);vec3 m=mix(vec3(.05,.07,.13),vec3(.62,.76,1.0),ni)*(.25+l*1.1);m=mix(m,vec3(.13,.19,.32),.62-fi*.20);c=mix(c,m,k);}`;
const AURORA = `{vec3 au=vec3(0.);for(int i=0;i<2;i++){float fi=float(i);float x=s.x*(1.1+fi*.35)+fi*.37;float b=.16+fi*.09+(fb(vec2(x*.35+uT*.010,.2+fi*.3))-.5)*.34;float y=(s.y-b)/(.32+fi*.06);float ra=.35+.9*fl(vec2(x*1.7+uT*.03,.4+fi*.2));float k=smoothstep(0.,.05,y)*exp(-max(y,0.)*3.4)*ra*step(0.,y)*smoothstep(0.,.06,s.y);au+=mix(vec3(.15,1.0,.65),uGc*.8,clamp(y*1.6+fi*.15,0.,1.))*k;}c+=au*.8;}`;
const IRIS = M => `{float r=length(s-vec2(${M.vertical ? '0.,-.07' : '.03,-.30'}));float q=(r-${M.vertical ? '.235' : '.45'})/.055;vec3 ir=clamp(vec3(1.5-abs(q-.95)*3.4,1.4-abs(q-.52)*3.4,1.5-abs(q-.12)*3.4),0.,1.);c+=ir*smoothstep(-.12,.05,q)*smoothstep(1.12,.95,q)*.5*(.75+.25*fb(s*2.+uT*.02));}`;
const DUNAS = `for(int i=0;i<3;i++){float fi=float(i);float x=s.x*(1.+fi*.25)+fi*1.7;float cr=.15-fi*.05+.07*sin(x*2.3+fi*2.)+.03*sin(x*5.1+fi);float k=smoothstep(.003,-.003,s.y-cr);float l=clamp(.5+.5*cos(x*2.3+fi*2.),0.,1.);c=mix(c,mix(vec3(.10,.055,.05),uGc*.30+vec3(.16,.09,.04),l*(.5+.3*fi))*(.7+.5*smoothstep(cr-.12,cr,s.y)),k);}`;
const COLUMNAS = `{float x=abs(s.x);for(int i=0;i<2;i++){float fi=float(i);float u=(x-(.34-fi*.17))/(.050-fi*.016);float k=step(abs(u),1.)*step(s.y,.95);float ca=.5+.5*cos(u*20.);vec3 m=(uGc*.20*(1.-fi*.35)+vec3(.035,.03,.045))*sqrt(max(0.,1.-u*u))*(.55+.45*ca)*(1.-h*.7);c=mix(c,m,k);}}`;
const SALA = `{float a=fb(s*vec2(2.2,3.)),b=fb(s*vec2(2.2,3.)+vec2(.02,.03));vec2 g=vec2(s.x*4.+.5*mod(floor(s.y*9.),2.),s.y*9.);vec2 f=abs(fract(g)-.5);float ju=smoothstep(.5,.44,f.x)*smoothstep(.5,.40,f.y);c=mix(c,(uGc*.16+vec3(.03,.025,.035))*(.35+a*.9+(a-b)*4.)*(.45+.55*ju)*exp(-h*1.1),.9);for(int i=0;i<2;i++){vec2 q=s-vec2(float(i)*.92-.46,.34);float fu=fl(vec2(uT*.9,float(i)*.4));c+=vec3(1.5,.62,.16)*exp(-dot(q,q)*(16.+fu*9.))*.55;}}`;
const CUEVA = `{float q=length((s-vec2(0.,.12))*vec2(2.2,1.5))+(fb(s*.9+3.)-.5)*.32+(fb(s*3.1)-.5)*.10;float x=fb(s*1.8)*.6+fb(s*4.6)*.4,y=fb(s*1.8+vec2(.03,-.04))*.6+fb(s*4.6+vec2(.05,-.06))*.4;vec3 r=(uGc*.10+vec3(.02,.018,.03))*(.25+clamp((x-y)*3.4+.35,0.,1.))*(.5+x);r+=uGc*exp(-max(q-.5,0.)*9.)*.20;c=mix(c+uGc*.10*exp(-dot(s,s)*3.),r,smoothstep(.45,.54,q));}`;
const PASTO = (a, b) => `{float pa=fb(q*.45)*.5+fb(q*1.7)*.5;c=c*.4+mix(vec3(${a}),vec3(${b}),smoothstep(.3,.75,pa))*(.9+uG*.6*exp(-r0*.5));}`;
const NIEVE = `{float a=fb(q*.24),b=fb(q*.24+vec2(.02,.03));c=mix(vec3(.20,.28,.46),vec3(.70,.80,.98),clamp(a*.9+(a-b)*7.,0.,1.))*(.62+uG*.5*exp(-r0*.4));c+=vec3(1.3)*step(.985,hash(floor(q*26.)))*(.5+.5*sin(uT*2.+q.x*9.))*exp(-r0*.25);}`;
const ARENA = `{float a=fb(q*.22);float o=.5+.5*sin((q.y+a*3.2)*8.+fb(q*.6)*5.);c=mix(vec3(.13,.07,.04),uGc*.30+vec3(.34,.20,.09),clamp(a*.8+o*.30,0.,1.))*(.6+uG*.5*exp(-r0*.4));}`;
// el trigo se mueve en olas con el viento
const TRIGO = `{float vi=fb(q*.16+vec2(uT*.09,uT*.03)),es=fb(vec2(q.x*2.6+vi*2.,q.y*.5));c=mix(vec3(.30,.16,.04),vec3(1.05,.70,.24),clamp(es*.55+vi*.75-.1,0.,1.))*(.60+uG*.4);}`;
const ESPIGAS = `for(int i=0;i<3;i++){float fi=float(i);float x=s.x*(210.-fi*50.)+fi*.4;float id=floor(x);float al=(.030+.030*fract(sin(id*17.3+fi)*51.7)+.02*fl(vec2(s.x*1.5+uT*.02,fi*.3)))*(1.3-fi*.25);float y=h/al;float fx=fract(x)-.5+sin(uT*1.1+id*.35)*.25*y*y;float k=step(y,1.)*smoothstep(.12,.0,abs(fx)-.10-.24*smoothstep(.40,.62,y)*(1.-smoothstep(.82,1.,y)));k=max(k,smoothstep(.55,.35,y));c=mix(c,mix(vec3(.40,.22,.06),vec3(1.1,.74,.26),y)*(.65+.20*fi),k);}`;

const NUBE = (c0, c1, k = .6) => ({ c0, c1, k, de: .45 });
const disco = (M, c, r, luna, halo = 4) => ({ p: M.vertical ? [-.066, .172] : [.205, .105], c, r: r * (M.vertical ? .62 : .8), halo: halo * 2, ...(luna ? { luna } : {}) });
// L: la luz de la carta. Cada lugar devuelve lo que pide mundo()
const LUGAR = {
  mar: (L, M) => ({ suelo: 'agua', horizonte: mz(por(L, .12), [.16, .22, .30], .5), alto: [.012, .025, .07], piso: [.01, .06, .09], estrellas: .04, nubes: NUBE([.03, .04, .07], mz(por(L, .16), [.22, .26, .34], .5)), disco: disco(M, [1.05, 1.1, 1.15], .045, null, 5), lejos: 13, niebla: .06 }),
  amanecer: (L, M) => ({ suelo: 'agua', horizonte: [.62, .30, .16], alto: [.05, .06, .17], piso: [.03, .07, .11], nubes: NUBE([.14, .07, .10], [.95, .50, .30], .7), disco: disco(M, [2.2, 1.35, .55], .062, null, 2.8), masCielo: `c+=vec3(.75,.32,.14)*exp(-h*4.);`, lejos: 13, niebla: .06 }),
  estanque: (L, M) => ({ suelo: 'agua', horizonte: mz(por(L, .16), [.14, .18, .18], .5), alto: por(L, .02).map(x => x + .015), piso: [.02, .07, .07], estrellas: .03, disco: disco(M, mz(L, [1.4, 1.3, 1.1], .7), .04, null, 3.4), lejos: 9, niebla: .12, masCielo: `c+=uGc*.20*exp(-h*3.5);` }),
  nieve: (L, M) => ({ suelo: 'piedra', horizonte: [.17, .24, .38], alto: [.014, .022, .07], piso: [.42, .52, .68], estrellas: .07, disco: disco(M, [1.1, 1.15, 1.25], .036, [.018, .010], 5), masCielo: MONTES, masPiso: NIEVE, lejos: 9, niebla: .1 }),
  bosque: (L, M) => ({ suelo: 'piedra', horizonte: mz(por(L, .14), [.12, .17, .10], .5), alto: [.018, .035, .05], piso: [.05, .07, .04], estrellas: .04, nubes: NUBE([.03, .05, .04], mz(por(L, .18), [.22, .28, .20], .5), .5), masCielo: `c+=uGc*.26*exp(-h*3.);${cerca(M, PINOS, 2, 1.5)}`, masPiso: PASTO('.022,.040,.016', '.12,.17,.05'), lejos: 6, niebla: .12 }),
  noche: (L, M) => ({ suelo: 'nubes', horizonte: por(L, .09).map(x => x + .03), alto: [.006, .008, .035], piso: [.02, .025, .06], piso2: mz(por(L, .16), [.16, .18, .30], .5), estrellas: .32, lejos: 6, niebla: .16, masCielo: `{vec2 z=s*2.4;float b=z.x*.8-z.y+.36;float v=exp(-b*b*16.);float n=fb(z*1.6+.2)*.6+fb(z*4.)*.4;c+=(uGc*.20+vec3(.10,.09,.20))*v*smoothstep(.25,.75,n)*1.3;}` }),
  luna: (L, M) => ({ suelo: 'nubes', horizonte: mz(por(L, .10), [.10, .12, .22], .5), alto: [.008, .010, .045], piso: [.03, .04, .08], piso2: [.30, .34, .48], estrellas: .09, nubes: NUBE([.02, .025, .05], [.24, .27, .38], .45), disco: disco(M, [1.0, 1.03, 1.12], .075, null, 6), lejos: 6, niebla: .16 }),
  cielo: (L, M) => ({ suelo: 'nubes', horizonte: [.55, .42, .38], alto: [.06, .13, .34], piso: [.20, .20, .34], piso2: [.98, .82, .72], nubes: NUBE([.24, .22, .34], [1.05, .86, .74], .8), disco: disco(M, [2.1, 1.6, .9], .05, null, 2.8), lejos: 6, niebla: .14 }),
  iris: (L, M) => ({ suelo: 'nubes', horizonte: [.30, .33, .46], alto: [.03, .06, .19], piso: [.14, .16, .28], piso2: [.70, .72, .88], nubes: NUBE([.12, .13, .22], [.62, .64, .80], .55), masCielo: '', despues: IRIS(M), lejos: 6, niebla: .14 }),
  aurora: (L, M) => ({ suelo: 'nubes', horizonte: [.05, .10, .16], alto: [.008, .014, .045], piso: [.035, .05, .09], piso2: [.24, .34, .44], estrellas: .08, masCielo: AURORA, lejos: 5, niebla: .2 }),
  fuego: (L, M) => ({ suelo: 'piedra', horizonte: [.20, .07, .03], alto: [.03, .014, .018], piso: [.09, .05, .035], nubes: NUBE([.04, .02, .02], [.50, .18, .07], .7), masCielo: `{float f=fb(vec2(s.x*1.8,s.y*1.4-uT*.16))*.6+fb(vec2(s.x*4.+.3,s.y*2.8-uT*.34))*.4;c+=vec3(1.5,.45,.10)*exp(-h*4.5)*smoothstep(.25,.75,f)*1.1;}`, masPiso: `c+=vec3(1.4,.36,.06)*pow(1.-texture2D(uN,q*.16+.3).b,7.)*(.5+.5*sin(uT*1.2+q.x))*1.6;`, lejos: 14, niebla: .08 }),
  trigo: (L, M) => ({ suelo: 'piedra', horizonte: [.62, .38, .17], alto: [.10, .13, .26], piso: [.2, .13, .05], nubes: NUBE([.22, .15, .16], [1.0, .70, .42], .6), disco: disco(M, [2.2, 1.5, .65], .055, null, 2.6), masCielo: `c+=vec3(.60,.32,.10)*exp(-h*3.5);${ESPIGAS}`, masPiso: TRIGO, lejos: 14, niebla: .08 }),
  jardin: (L, M) => ({ suelo: 'piedra', horizonte: mz(por(L, .24), [.42, .30, .28], .5), alto: mz(por(L, .05), [.06, .07, .16], .5), piso: [.07, .10, .05], nubes: NUBE(por(L, .06).map(x => x + .05), mz(por(L, .34), [.70, .54, .54], .5), .6), masCielo: `c+=uGc*.24*exp(-h*3.2);`, masPiso: PASTO('.035,.060,.020', '.19,.25,.08') + `{vec2 g=q*3.2,id=floor(g);float az=hash(id);vec2 f=fract(g)-.5-(vec2(hash(id+3.),hash(id+9.))-.5)*.5;c+=mix(uGc*.7+vec3(.25),vec3(1.1,.95,.75),step(.8,fract(az*7.)))*step(.62,az)*smoothstep(.17,.09,length(f))*exp(-r0*.22);}`, lejos: 7, niebla: .1 }),
  dunas: (L, M) => ({ suelo: 'piedra', horizonte: mz(por(L, .18), [.36, .19, .12], .5), alto: [.025, .022, .08], piso: [.26, .16, .08], estrellas: .07, disco: disco(M, [1.7, 1.25, .75], .045, null, 3.2), masCielo: cerca(M, DUNAS, 1.4, 1.3), masPiso: ARENA, lejos: 7, niebla: .1 }),
  tormenta: (L, M) => ({ suelo: 'piedra', horizonte: mz(por(L, .16), [.26, .15, .10], .5), alto: [.03, .022, .04], piso: [.17, .10, .06], nubes: NUBE([.05, .03, .035], [.44, .26, .17], .95), masCielo: cerca(M, DUNAS, 1.4, 1.3), masPiso: ARENA, lejos: 5, niebla: .16 }),
  sombra: (L, M) => ({ suelo: 'nubes', horizonte: por(L, .10).map(x => x + .02), alto: [.008, .008, .022], piso: [.02, .02, .035], piso2: por(L, .17).map(x => x + .06), nubes: NUBE([.012, .012, .02], por(L, .16).map(x => x + .04), .7), masCielo: cerca(M, CUEVA, 3.6, 2), lejos: 16, niebla: .14 }),
  palacio: (L, M) => ({ suelo: 'piedra', horizonte: mz(por(L, .20), [.30, .22, .22], .5), alto: [.03, .03, .09], piso: [.13, .11, .12], estrellas: .05, nubes: NUBE([.06, .05, .08], mz(por(L, .28), [.45, .36, .36], .5), .55), masCielo: `c+=uGc*.18*exp(-h*2.6);`, despues: cerca(M, COLUMNAS), lejos: 18, niebla: .08 }),
  laberinto: (L, M) => ({ suelo: 'piedra', horizonte: [.08, .06, .06], alto: [.02, .016, .03], piso: [.12, .09, .07], masCielo: cerca(M, SALA), lejos: 18, niebla: .14 }),
};

/* ---------- Lo que cae o flota ---------- */

const suelto = (forma, c0, c1, { n = 46, asp = .42, tam = .085, vuelta = 1.6, cae = .34 } = {}) => (an, L) => new Hojas({ forma, n, semilla: 9, asp, vuelta, gen: r => ({ p: [(r() - .5) * an * 1.25, 2.1 + r() * .7, -1.1 + r() * 1.9], v: [(r() - .5) * .35, -cae * (.8 + r() * .5), 0], t0: -r() * 14, vida: 13, tam: tam * (.7 + r() * .7) }), arr: .01, bucle: 14, turb: 1.1, c0, c1, focoC: por(L, .5).map(x => x + .4) });
const punto = (tipo, c0, c1, { n = 90, tam = .012, sube = 0, turb = .9, k = 1 } = {}) => (an, L) => new Particulas({ tipo, n, semilla: 15, orden: 22, k, gen: r => ({ p: [(r() - .5) * an * 1.2, sube > 0 ? -2.2 + r() * 1.4 : sube < 0 ? 1.9 + r() * .9 : (r() - .5) * 4.4, -1.4 + r() * 2.1], v: [(r() - .5) * .25, sube * (.7 + r() * .6), 0], t0: -r() * 9, vida: 8 + r(), tam: tam * (.5 + r()) }), arr: .01, bucle: 9, turb, c0: c0 ?? por(L, 1.4), c1: c1 ?? por(L, .7) });
const CAE = {
  copos: punto('polvo', [1.6, 1.8, 2.2], [.9, 1.1, 1.6], { n: 260, tam: .032, sube: -.42 }),
  lluvia: an => new Particulas({ tipo: 'chispa', n: 130, semilla: 15, orden: 22, k: .5, gen: r => ({ p: [(r() - .5) * an * 1.3, 2.6 + r(), -1.6 + r() * 2.2], v: [-.25, -5 - r() * 1.5, 0], t0: -r() * 1.2, vida: 1.1, tam: .006 }), arr: .01, bucle: 1.2, estira: .03, c0: [.55, .75, 1.0], c1: [.4, .6, .9] }),
  brasas: punto('brasa', [3.2, 1.3, .3], [1.7, .35, .06], { n: 130, tam: .024, sube: .42, turb: 1.4 }),
  luciernagas: punto('brasa', [1.7, 1.9, .55], [.7, 1.1, .25], { n: 48, tam: .036, turb: 1.8 }),
  destellos: punto('polvo', null, null, { n: 150, tam: .034 }),
  oro: punto('brasa', [3.0, 2.0, .7], [1.7, .85, .18], { n: 150, tam: .021, sube: -.3, turb: 1.1 }),
  estrellas: punto('polvo', [1.7, 1.8, 2.2], null, { n: 140, tam: .036, turb: .3 }),
  espuma: punto('polvo', [1.2, 1.5, 1.6], [.7, 1.0, 1.2], { n: 110, tam: .017, sube: .22 }),
  arena: an => new Particulas({ tipo: 'chispa', n: 170, semilla: 15, orden: 22, k: .55, gen: r => ({ p: [-an * .5 - .6 - r(), (r() - .6) * 3.6, -1.4 + r() * 2], v: [1.6 + r() * 1.3, (r() - .5) * .3, 0], t0: -r() * 4, vida: 3.8, tam: .006 + r() * .007 }), arr: .01, bucle: 4, turb: 1.1, estira: .03, c0: [1.7, 1.05, .5], c1: [1.1, .6, .25] }),
  almas: punto('polvo', null, [.8, .9, 1.1], { n: 100, tam: .046, sube: .2, turb: 1.6 }),
  petalos: suelto('petalo', [.98, .55, .68], [1.0, .84, .86], { asp: .72, tam: .075 }),
  flores: suelto('petalo', [1.0, .55, .16], [.95, .24, .34], { asp: .72, tam: .075 }),
  hojas: suelto('hoja', [.20, .42, .12], [.44, .54, .16]),
  otono: suelto('hoja', [.78, .34, .08], [.62, .16, .06]),
  laurel: suelto('hoja', [.22, .50, .20], [.62, .56, .18], { asp: .34, tam: .08 }),
  plumas: suelto('pluma', [.95, .94, .92], [.78, .82, .92], { asp: .26, tam: .13, n: 30, cae: .26 }),
  quetzal: suelto('pluma', [.05, .55, .34], [.86, .24, .34], { asp: .24, tam: .13, n: 32, cae: .26 }),
  rojizas: suelto('pluma', [1.5, .50, .10], [1.6, .95, .22], { asp: .26, tam: .13, n: 30, cae: -.26 }),
};

/* Lugar y ambiente de cada carta que no es dorada. Sale de lo que cada personaje es
   en su historia (dioses del mar en el mar, cazadores en el bosque), sin sumar hechos. */
const DE = {
  njord: ['amanecer', 'espuma'], jason: ['mar', 'espuma'], nausicaa: ['amanecer', 'espuma'], calipso: ['mar', 'destellos'], helena: ['amanecer', 'petalos'], agamenon: ['mar', 'espuma'], dido: ['amanecer', 'destellos'], hanuman: ['amanecer', 'destellos'], chalchiuhtlicue: ['estanque', 'lluvia'], circe: ['mar', 'destellos'],
  narciso: ['estanque', 'petalos'], lakshmi: ['estanque', 'oro'], brahma: ['estanque', 'destellos'], saraswati: ['estanque', 'plumas'],
  skadi: ['nieve', 'copos'], fenrir: ['nieve', 'copos'], ratatosk: ['bosque', 'otono'], pan: ['bosque', 'luciernagas'], quiron: ['bosque', 'hojas'], artemisa: ['bosque', 'luciernagas'], dafne: ['bosque', 'laurel'], eco: ['bosque', 'hojas'], calisto: ['bosque', 'estrellas'], atalanta: ['bosque', 'otono'], dioniso: ['bosque', 'hojas'],
  atlas: ['noche', 'estrellas'], andromeda: ['noche', 'estrellas'], casiopea: ['noche', 'estrellas'], orion: ['noche', 'estrellas'], castor_polux: ['noche', 'estrellas'], selene: ['luna', 'destellos'], conejo_luna: ['luna', 'estrellas'], coyolxauhqui: ['luna', 'destellos'], thot: ['luna', 'destellos'],
  pegaso: ['cielo', 'plumas'], belerofonte: ['cielo', 'plumas'], hermes: ['cielo', 'plumas'], nike: ['cielo', 'laurel'], helios: ['cielo', 'oro'], hathor: ['cielo', 'oro'], frigg: ['cielo', 'destellos'], maat: ['dunas', 'plumas'], iris: ['iris', 'destellos'], heimdall: ['iris', 'destellos'], valquirias: ['aurora', 'plumas'], tyr: ['aurora', 'copos'],
  hefesto: ['fuego', 'brasas'], prometeo: ['fuego', 'brasas'], ares: ['fuego', 'brasas'], fenix: ['fuego', 'rojizas'], hestia: ['laberinto', 'brasas'],
  demeter: ['trigo', 'oro'], sif: ['trigo', 'oro'], camila: ['trigo', 'oro'], persefone: ['jardin', 'petalos'], afrodita: ['jardin', 'petalos'], eros: ['jardin', 'petalos'], psique: ['jardin', 'petalos'], balder: ['jardin', 'destellos'], xochiquetzal: ['jardin', 'quetzal'], pandora: ['jardin', 'destellos'], numa: ['jardin', 'laurel'],
  set: ['tormenta', 'arena'], anubis: ['dunas', 'oro'], bastet: ['dunas', 'destellos'], esfinge: ['dunas', 'arena'], edipo: ['dunas', 'arena'],
  cerbero: ['sombra', 'brasas'], hel: ['sombra', 'almas'], orfeo: ['sombra', 'almas'], xolotl: ['sombra', 'almas'], mictlantecuhtli: ['sombra', 'flores'], cronos: ['noche', 'almas'], sibila_cumas: ['sombra', 'hojas'], medusa: ['sombra', 'destellos'],
  minotauro: ['laberinto', 'destellos'], dedalo: ['laberinto', 'plumas'], ariadna: ['laberinto', 'destellos'], penelope: ['palacio', 'destellos'], aracne: ['palacio', 'destellos'], midas: ['palacio', 'oro'], hector: ['palacio', 'destellos'], paris: ['palacio', 'oro'], casandra: ['palacio', 'laurel'], pentesilea: ['palacio', 'destellos'], medea: ['palacio', 'brasas'],
};

class Lugar extends Dorada {
  constructor(M, c, [donde, cae], cierra) {
    const L = c.ficha.luz, { despues, ...o } = LUGAR[donde](L, M); if (despues) o.masCielo = (o.masCielo ?? '') + despues;
    // al ras del horizonte todo se pierde en la bruma: si no, el dibujo del cielo se estira sobre el piso
    o.masCielo = `${o.masCielo ?? ''}c=mix(vec3(${o.horizonte.map(x => (x * .8).toFixed(4)).join()}),c,smoothstep(.0,.030,d.y));`;
    super(M, c, { L, T: .1, chispas: 260, motas: 0, humo: false, fondo: mundo({ luz: por(L, .7), ...o }) });
    this.cierra = cierra; this.luzC = mz(por(L, .4), [.62, .58, .55], .65); // luz casi blanca: el metal tiene que verse bronce o plata
    this.esc.add(CAE[cae](Math.max(3, this.an), L)); if (!['mar', 'amanecer', 'cielo', 'iris'].includes(donde)) { this.br = bruma(mz(por(L, .16), [.22, .22, .26], .5), { k: .22 }); this.leves.push(this.br); this.esc.add(this.br); }
    const { s, tl, Tr: u } = this; Object.assign(s, { tapa: 0, zona: 1, g: .5, ver: 1, sal: .06, conv: 0, halo: .1, luz: .4, apaga: .34, vin: 1 });
    /* El cierre de las de bronce: un filo de luz recorre el marco de abajo hacia arriba,
       la carta late y su lugar se enciende alrededor. */
    this.esc.add(new Particulas({ tipo: 'chispa', n: 260, semilla: 7, orden: 21, gen: (r, q, i) => { const p = borde(1 - q * .98, i % 2 ? 1 : -1), g = r() * TAU, v = .2 + r() * 1.3; return { p: [p[0], p[1], .06], v: [Math.cos(g) * v, Math.sin(g) * v + .6, r()], t0: .5 + q * 1.35 + r() * .08, vida: .35 + r() * .7, tam: .006 + r() * .010 }; }, arr: 1.5, grav: [0, -2.4, 0], estira: .018, c0: [4, 2.1, .9], c1: [1.9, .7, .2] }));
    tl.to(s, { conv: 1, duration: 1.5, ease: 'power1.in' }, .4).to(s, { halo: .5, haces: .2, duration: 1.5, ease: 'power2.in' }, .5).to(s, { e: .94, duration: .3, ease: 'power2.out' }, u - .3)
      .to(s, { apaga: 1, vin: .6, duration: .7, ease: 'power2.out' }, u).fromTo(s, { e: 1.10 }, { e: 1, duration: .9, ease: 'elastic.out(1,.5)', immediateRender: false }, u).fromTo(s, { anf: 0 }, { anf: 1, duration: 1.1, ease: 'none', immediateRender: false }, u).fromTo(s, { brilloC: .16 }, { brilloC: 0, duration: .6, ease: 'power2.out', immediateRender: false }, u).to(s, { halo: .20, haces: .12, luz: .5, duration: 1.2 }, u + .15).to(s, { sal: .10, duration: .5, ease: 'back.out(3)' }, u).to(s, { ctrl: 1, duration: .8, ease: 'sine.inOut' }, u + .4);
    this.golpe(u, { flash: .07, temblor: .3, onda: .03, zoom: .1, expo: 1.1 }); this.final = u + 1.55;
  }
  vive() { if (this.cierra) { const u = this.carta.u; u.uConv.value = this.s.conv; u.uTinte.value.set(...por(METAL.bronce, .72)); u.uTinte2.value.set(...METAL.bronce); } }
}

const hace = (p, M, carta, cierra) => { limpia(carta); return new Lugar(M, carta, DE[p.id] ?? ['noche', 'destellos'], cierra); };
// la escena del cierre de una carta de bronce
export const cierreDe = (p, M, carta) => hace(p, M, carta, true);
// el mundo donde queda viva una carta completa: el de su entrada propia o su lugar
export async function mundoVivo(p, M, carta) { return await entradaDe(p, M, carta, true) ?? hace(p, M, carta, false); }
export const conLugar = Object.keys(DE);
