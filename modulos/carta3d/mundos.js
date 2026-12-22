/* Espejo de los Mundos: el agua que separa Grecia del otro mundo, el norte o Egipto.
   El fondo está siempre vivo detrás del tablero. Al encontrar un par, sus dos
   cartas bajan y quedan enfrentadas sobre el agua; al nombrar la idea que
   comparten se cierran como un libro, estallan y se abren unidas.
   Si el dispositivo no puede con el 3D, abrirMundos rechaza y el módulo sigue
   con su tablero común. */
import { T, G } from './motor.js';
import { Base, vivir, mezcla, encuadra } from './base.js';
import { Carta, suelta } from './carta.js';
import { Particulas, Halo, Anillo, Haces, Fondo } from './efectos.js';

const ORO = [2.2, 1.35, .42], HIELO = [.55, 1.25, 2.3], TURQUESA = [.42, 1.75, 1.55], AGUA = -1.62, CIERRA = .95, ONDAS = 5;
const por = (a, k) => a.map(x => x * k);

const F_MUNDOS = /* glsl */`
uniform sampler2D tRef;uniform vec4 uOn[${ONDAS}];uniform float uF,uUne,uLadoG,uLadoN,uEg;
// la noche de Egipto: turquesa sobre el desierto y las pirámides en el horizonte
float piramide(float x,float h,float c,float w,float a){return smoothstep(.006,-.006,h-a*(1.-abs(x-c)/w));}
vec3 egipto(float x,float h){
  vec3 f=mix(vec3(.62,.42,.20),vec3(.05,.34,.36),smoothstep(0.,.17,h));f=mix(f,vec3(.018,.10,.17),smoothstep(.12,.55,h));f=mix(f,vec3(.012,.022,.075),smoothstep(.42,1.05,h));
  float n=fb(vec2(x*.8+uT*.004,h*.9+.4)),vl=(h-.62+x*.22)*3.4+(n-.5)*1.5;f+=mix(vec3(.05,.34,.36),vec3(.42,.36,.30),n)*exp(-vl*vl)*(.25+.9*n*n)*(.8+.6*uLadoN);
  f+=vec3(1.1,.66,.22)*exp(-h*13.)*exp(-pow((x-.62)*1.5,2.))*(.55+.4*uLadoN);
  vec3 p=mix(vec3(.030,.040,.060),vec3(.16,.10,.050),smoothstep(-.01,.01,.60-x));f=mix(f,mix(p,f,.10),piramide(x,h,.60,.27,.185));
  p=mix(vec3(.034,.046,.066),vec3(.19,.12,.060),smoothstep(-.01,.01,.88-x));f=mix(f,mix(p,f,.16),piramide(x,h,.88,.17,.115)*(1.-piramide(x,h,.60,.27,.185)));
  return f;}
// a la izquierda el atardecer de Grecia, a la derecha el otro mundo
vec3 cielo(float x,float h){
  float n=fb(vec2(x*.22+uT*.004,h*.5));float k=smoothstep(-.42,.42,x+(n-.5)*.7);
  vec3 g=mix(vec3(.62,.27,.10),vec3(.13,.06,.17),smoothstep(0.,.42,h));g=mix(g,vec3(.045,.03,.10),smoothstep(.3,1.05,h));
  g+=vec3(1.25,.62,.22)*exp(-h*7.)*exp(-pow((x+.55)*1.7,2.))*(.75+.5*uLadoG);
  float nu=fb(vec2(x*.32-uT*.006,h*1.5+.3));g+=vec3(.55,.24,.12)*smoothstep(.52,.85,nu)*exp(-h*2.6)*.8;
  vec3 f=mix(vec3(.08,.22,.36),vec3(.025,.05,.14),smoothstep(0.,.5,h));f=mix(f,vec3(.014,.02,.065),smoothstep(.4,1.05,h));
  float c=fb(vec2(x*.55+uT*.010,.2+h*.06)),c2=fb(vec2(x*1.5-uT*.014,.7+h*.10));float cor=smoothstep(.40,.72,c)*(.45+.9*c2);
  f+=mix(vec3(.10,.95,.62),vec3(.30,.42,1.05),smoothstep(.15,.75,h+c2*.2))*cor*smoothstep(.05,.24,h)*exp(-h*1.9)*(.62+.6*uLadoN);
  if(uEg>0.)f=mix(f,egipto(x,h),uEg);
  vec3 r=mix(g,f,k);vec2 e=vec2(x,h)*vec2(95.,95.);float s=step(.988,hash(floor(e)));vec2 q=fract(e)-.5;
  r+=vec3(.85,.9,1.)*s*smoothstep(.32,.0,length(q))*smoothstep(.25,.8,h)*(.5+.5*sin(uT*1.7+hash(floor(e))*400.));
  r+=mix(vec3(1.,.66,.36),vec3(.55,.85,1.15),k)*exp(-h*26.)*.42;
  return r+vec3(1.1,1.,.95)*uUne*exp(-abs(x)*4.5)*(.16+.34*exp(-h*2.5));}
void main(){
  vec3 d=normalize(vR);float x=(vUv.x-.5)*2.*max(uAsp,.62)/max(uAsp,.62);x*=1.;float h=max(0.,d.y)*2.1;
  vec3 c;
  if(d.y>=0.)c=cielo(x,h);
  else{
    float t=(${AGUA.toFixed(2)}-cameraPosition.y)/d.y;vec3 p=cameraPosition+d*t;float le=exp(-t*.012);
    vec2 a=p.xz*vec2(.075,.045);vec2 g=vec2(fb(a+vec2(uT*.012,uT*.020))-fb(a+vec2(.011,0.)+vec2(uT*.012,uT*.020)),fb(a+vec2(uT*.012,uT*.020))-fb(a+vec2(0.,.011)+vec2(uT*.012,uT*.020)));
    vec2 b=p.xz*vec2(.24,.13);vec2 v=vec2(-uT*.022,uT*.035);g+=.45*vec2(fb(b+v)-fb(b+v+vec2(.011,0.)),fb(b+v)-fb(b+v+vec2(0.,.011)));
    float br=0.;
    for(int i=0;i<${ONDAS};i++){float e=uT-uOn[i].z;if(e<0.||e>4.)continue;vec2 q=p.xz-uOn[i].xy;q.y*=.8;float l=length(q);float w=exp(-pow((l-e*1.55)*1.7,2.))*exp(-e*1.1)*uOn[i].w;float o=sin((l-e*1.55)*11.);g+=normalize(q+1e-4)*o*w*.09;br+=max(o,0.)*w;}
    vec2 m=g*mix(1.6,.55,smoothstep(0.,40.,t));
    float hr=max(0.,-d.y)*2.1+abs(m.y)*3.;vec3 re=cielo(x+m.x*3.2,hr);
    vec3 fondo=mix(vec3(.030,.022,.050),vec3(.010,.035,.065),smoothstep(-.4,.4,x));
    float fr=mix(.42,.92,pow(1.-min(1.,-d.y*2.6),3.));c=mix(fondo,re,fr);
    vec4 k=texture2D(tRef,clamp(vUv+vec2(m.x*.55,m.y*.9),.002,.998));c=c*(1.-k.a*.72)+k.rgb*.72;
    c+=mix(vec3(1.4,.8,.35),vec3(.5,.95,1.4),smoothstep(-.3,.3,x))*(pow(max(0.,m.y*9.),3.)*.5+br*.20)*le;
    c+=vec3(1.2,1.1,1.)*uUne*exp(-pow(x*3.2+m.x*6.,2.))*.24;
  }
  gl_FragColor=vec4(c*uF,1.);}
`;

class Escena extends Base {
  constructor(M) {
    super(M); const { esc, tl, s } = this; s.vin = .5; s.brillo = .5; this.flashC = [1, .98, .95]; this.luzC = [1.3, 1.2, 1.3]; this.luzD = [0, .3, .7];
    this.foto = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: true });
    this.ondas = Array.from({ length: ONDAS }, () => new T.Vector4(0, 0, -99, 0)); this.io = 0;
    this.fondo = new Fondo(F_MUNDOS, { tRef: { value: this.foto.texture }, uOn: { value: this.ondas }, uF: { value: 1 }, uUne: { value: 0 }, uLadoG: { value: 0 }, uLadoN: { value: 0 }, uEg: { value: 0 } }); this.egM = 0;
    this.grupo = new T.Group; this.haces = new Haces([1.5, 1.35, 1.5], 9); this.an = new Anillo([1.7, 1.55, 1.7], { tam: 4.6 }); this.piso = new Anillo([1.5, 1.4, 1.6], { piso: true, tam: 5 }); this.piso.position.y = AGUA + .02;
    this.halos = [new Halo(ORO), new Halo(HIELO)];
    const chispa = (o, c0, c1) => new Particulas({ reloj: true, tipo: 'chispa', orden: 21, estira: .020, c0, c1, ...o });
    // cada mundo manda sus chispas al centro, y del choque salen mezcladas
    const viene = lado => ({ n: 190, semilla: 5 + lado, atrae: 1, giro: 1.6 * lado, gen: r => ({ p: [lado * (1.1 + r() * 1.5), (r() - .5) * 3, (r() - .5) * 1.2], t0: r() * .55, vida: .35 + r() * .35, tam: .007 + r() * .010 }) });
    const sale = lado => ({ n: 330, semilla: 9 + lado, arr: 2.2, grav: [0, -1.5, 0], turb: .8, gen: r => { const a = (r() - .5) * 3.3, v = .8 + r() * 5.6; return { p: [lado * .06, (r() - .5) * 2.6, .9 - r() * .5], v: [lado * Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 4], t0: r() * .05, vida: .5 + r() * 1.5, tam: .007 + r() * .012 }; } });
    this.van = [chispa(viene(-1), por(ORO, 1.6), ORO), chispa(viene(1), por(HIELO, 1.6), HIELO)]; this.estalla = [chispa(sale(-1), por(ORO, 2), ORO), chispa(sale(1), por(HIELO, 2), HIELO)];
    this.motas = new Particulas({ tipo: 'polvo', n: 90, semilla: 8, orden: 22, gen: r => ({ p: [(r() - .5) * 6, AGUA + r() * 4.6, (r() - .5) * 3], v: [(r() - .5) * .1, .05 + r() * .1, 0], t0: -r() * 9, vida: 9, tam: .008 + r() * .015 }), arr: .01, bucle: 9, turb: .7, c0: [1.5, 1, .55], c1: [.6, 1.1, 1.6] });
    esc.add(this.fondo, this.haces, this.an, this.piso, this.grupo, this.motas, ...this.van, ...this.estalla);
    Object.assign(s, { cierra: 0, abre: 0, halo: .16, haces: 0, a: 0, une: 0, sal: .1, brilloC: 0, e: 1 });
    const C = CIERRA; tl.to(s, { cierra: 1, duration: C, ease: 'power2.in' }, 0).to(s, { halo: .7, duration: C, ease: 'power2.in' }, 0).to(s, { une: 1, duration: .12 }, C - .04).to(s, { une: .5, duration: 1.6 }, C + .1)
      .to(s, { abre: 1, duration: .95, ease: 'back.out(1.5)' }, C + .05).to(s, { sal: .17, duration: .7, ease: 'back.out(2.6)' }, C + .35).fromTo(s, { a: 0 }, { a: 1, duration: 1.15, ease: 'none', immediateRender: false }, C).fromTo(s, { brilloC: .22 }, { brilloC: 0, duration: .6, ease: 'power2.out', immediateRender: false }, C)
      .to(s, { haces: .75, duration: .15 }, C).to(s, { haces: .30, halo: .32, duration: 1.5 }, C + .2);
    this.golpe(C, { flash: .12, temblor: .55, onda: .04, zoom: .18, expo: 1.1 }); this.final = C + 1.5; this.cero();
  }
  cero() { this.llega = this.va = 1e9; this.caidas = 0; this.zona = [.5, .5, 300]; this.vista = null; this.lado = [0, 0]; this.pide = [0, 0]; }
  reloj(t) { return t - this.va; }
  // la luz del mundo de la derecha: el halo de su carta y sus chispas
  tinte(c) { this.halos[1].u.uC.value.set(...c); for (const p of [this.van[1], this.estalla[1]]) { p.u.uC0.value.set(...por(c, 1.8)); p.u.uC1.value.set(...c); } }
  onda(x, z, k = 1, t = G.uT.value) { this.ondas[this.io++ % ONDAS].set(x, z, t, k); }
  pon(cartas) { this.quita(); this.cartas = cartas; cartas.forEach((c, i) => { c.add(this.halos[i]); this.grupo.add(c); }); }
  quita() { this.cartas?.forEach((c, i) => { c.remove(this.halos[i]); this.grupo.remove(c); suelta(c); }); this.cartas = null; }
  cada(t) {
    const { M, s } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t;
    const v = this.vista ??= [...this.zona], k = q ? 1 - Math.exp(-dt * 4.5) : 1; for (let i = 0; i < 3; i++) v[i] += (this.zona[i] - v[i]) * k;
    encuadra(M, s, ...v); M.cam.position.z = M.dist * s.camZ; M.cam.updateMatrixWorld();
    for (const i of [0, 1]) this.lado[i] += (this.pide[i] - this.lado[i]) * (1 - Math.exp(-dt * 5));
    const u = this.fondo.u; u.uLadoG.value = this.lado[0]; u.uLadoN.value = this.lado[1]; u.uUne.value = s.une; u.uEg.value += (this.egM - u.uEg.value) * (q ? 1 - Math.exp(-dt * 2.5) : 1); if (Math.abs(this.egM - u.uEg.value) < .004) u.uEg.value = this.egM; this.haces.u.uK.value = s.haces; this.an.pone(q * s.a); this.piso.pone(q * s.a);
    const tr = t - this.va; for (const p of this.van) p.u.uT.value = q ? tr : -9; for (const p of this.estalla) p.u.uT.value = q ? tr - CIERRA : -9;
    this.cartas?.forEach((c, i) => {
      const lado = i ? 1 : -1, d = t - this.llega - i * .16, cae = q ? 1 - Math.pow(1 - Math.min(1, Math.max(0, d / .8)), 3) : 1;
      if (d > .62 && this.caidas <= i) { this.caidas = i + 1; this.onda(lado * 1.2, .3, 1.3, t); }
      // enfrentadas, cerradas como un libro y abiertas en díptico
      const an = mezcla(mezcla(.36, Math.PI / 2, s.cierra), .20, s.abre), x0 = 1.05 * Math.cos(an) + mezcla(.20, .012, s.cierra), z0 = 1.05 * Math.sin(an) - .37;
      c.position.set(lado * x0, (1 - cae) * 4.6 + Math.sin(t * 1.15 + i * 1.7) * .035 * q * (1 - s.cierra * .6), z0); c.rotation.set(-M.incl.y * .35, -lado * an + M.incl.x * .4 + (1 - cae) * lado * 1.5, (1 - cae) * lado * .3); c.scale.setScalar(1);
      c.saliente = s.sal; c.u.uBrillo.value = s.brilloC; this.halos[i].u.uK.value = s.halo * cae; this.halos[i].u.uLengua.value = 1;
    });
    this.fondo.prepara(M);
  }
  get activa() { return !!this.cartas; }
  alMedir() { this.zona = this.dondeVan(); }
  dondeVan() { return this.zona; }
  despues(t) {
    if (this.choque && t > this.va + CIERRA) { const f = this.choque; this.choque = null; f(); if (!this.M.reducido) for (const x of [-.6, .6]) this.onda(x, .6, 1.8); }
    if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); }
  }
  // el reflejo: las mismas cartas dadas vuelta contra el agua, en una foto chica que el fondo deforma
  antes() {
    const { M, grupo: g, foto } = this, w = Math.max(2, M.W >> 1), h = Math.max(2, M.H >> 1), r = M.r; if (foto.width !== w || foto.height !== h) foto.setSize(w, h);
    r.setRenderTarget(foto); r.setClearColor(0, 0); r.clear();
    if (this.cartas) { g.scale.y = -1; g.position.y = 2 * AGUA; g.updateMatrixWorld(true); this.cartas.forEach(c => c.prepara(M.cam)); r.render(g, M.cam); g.scale.y = 1; g.position.y = 0; g.updateMatrixWorld(true); this.cartas.forEach(c => c.prepara(M.cam)); }
  }
}

/* Arranca el agua en `lienzo` y devuelve con qué manejarla. */
export async function abrirMundos(lienzo) {
  const v = await vivir(lienzo, M => new Escena(M)), { M, E } = v;
  const enMundo = x => (x / innerWidth - .5) * 2 * (E.vista?.[2] ? 1.4 * innerWidth / E.vista[2] : 2);
  return {
    alCortarse(f) { v.alCortarse(() => { const c = E.choque, g = E.fin; E.choque = E.fin = null; f(); c?.(); g?.(); }); },
    zona(f) { E.dondeVan = f; E.zona = f(); },
    // qué mundo se refleja con Grecia: "nordica" o "egipcia"
    mundo(id) { E.egM = id === 'egipcia' ? 1 : 0; E.tinte(E.egM ? TURQUESA : HIELO); },
    toca(x, lado) { E.onda(enMundo(x), 1.2, 1); if (lado != null) E.pide[lado] = 1; },
    suelta(lado) { E.pide[lado] = 0; },
    choca() { E.onda(-1.1, 1, 1.5); E.onda(1.1, 1, 1.5); E.pide = [0, 0]; },
    // baja las dos cartas; rechaza si falta un archivo
    async enfrenta(g, n) { const c = await Promise.all([g, n].map(p => Carta.crea(p, 'bronce'))); E.pon(c); E.caidas = 0; E.va = 1e9; E.llega = v.t + .05; E.pide = [1, 1]; },
    // une los dos mundos; se cumple cuando la escena termina
    funde(alEstallar) { E.va = M.reducido ? v.t - E.final : v.t; E.choque = alEstallar; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) E.va = Math.min(E.va, v.t - E.final); },
    vacia() { E.quita(); E.va = E.llega = 1e9; E.pide = [0, 0]; },
    prueba: v,
  };
}
