/* La mesa del Duelo: un disco de piedra visto desde arriba, con el sol de bronce
   incrustado de un lado y la luna de plata del otro. Se enciende el lado al que le
   toca. Cuando chocan, las dos cartas entran en 3D cada una desde su lado, se
   golpean en el centro y la que pierde sale despedida.
   Los dibujos de la mesa son decorativos, no representan ningún mito.
   Si el dispositivo no puede con el 3D, abrirDuelo rechaza y se juega igual. */
import { T, G } from './motor.js';
import { Base, vivir, mezcla, encuadra } from './base.js';
import { Carta, suelta } from './carta.js';
import { Particulas, Halo, Anillo, Fondo } from './efectos.js';

const SOL = [2.2, 1.3, .40], LUNA = [.55, 1.15, 2.3], COLORES = [SOL, LUNA], GOLPE = .72, FINAL = GOLPE + 1.35, TAU = Math.PI * 2;
const por = (a, k) => a.map(x => x * k), corta = x => Math.min(1, Math.max(0, x)), suave = x => { x = corta(x); return x * x * (3 - 2 * x); };

const F_MESA = /* glsl */`
uniform float uLado,uPulso,uAcostada,uOnda;uniform vec3 uChoqueC;
float linea(float d,float w){return smoothstep(w+.004,w-.004,abs(d));}
float tramo(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
// la guarda griega, una vuelta por celda
float guarda(vec2 c){float d=tramo(c,vec2(0.,.1),vec2(.86,.1));d=min(d,tramo(c,vec2(.86,.1),vec2(.86,.9)));d=min(d,tramo(c,vec2(.86,.9),vec2(.24,.9)));d=min(d,tramo(c,vec2(.24,.9),vec2(.24,.42)));d=min(d,tramo(c,vec2(.24,.42),vec2(.58,.42)));d=min(d,tramo(c,vec2(.86,.1),vec2(1.,.1)));return smoothstep(.085,.045,d);}
// cuánto metal hay en cada punto de la mesa
float metal(vec2 p){
  float r=length(p),a=atan(p.y,p.x)/6.28318+.5,m=linea(r-.985,.010)+linea(r-.845,.006);
  if(r>.86&&r<.97)m+=guarda(vec2(fract(a*44.),(r-.862)/.106));
  vec2 s=p-vec2(0.,-.42);float rs=length(s),as=atan(s.y,s.x)/6.28318;                // el sol
  m+=linea(rs-.150,.006)+smoothstep(.108,.102,rs);float k=abs(fract(as*16.+.5)-.5)*2.;float pu=.31-mod(floor(as*16.+.5),2.)*.055;m+=smoothstep(.02,-.02,k-(pu-rs)/(pu-.17)*.62)*step(.168,rs);
  vec2 l=p-vec2(0.,.42);float rl=length(l);                                          // la luna y sus estrellas
  m+=smoothstep(.166,.160,rl)*smoothstep(.138,.144,length(l-vec2(.070,.030)))+linea(rl-.205,.005);
  float al=atan(l.y,l.x)/6.28318;float e=floor(al*12.+.5)/12.*6.28318;vec2 q=abs(l-.262*vec2(cos(e),sin(e)));m+=smoothstep(.0105,.0065,sqrt(q.x+.0001)*sqrt(q.y+.0001)*2.2+max(q.x,q.y)*.24);
  m+=linea(p.y+sin(p.x*9.)*.018,.004)*smoothstep(.845,.835,r)*smoothstep(.10,.11,r)+linea(r-.10,.005);
  return min(m,1.);}
void main(){
  vec2 p=(vUv-.5)*vec2(uAsp,1.)*2./min(uAsp,1.);p=mix(p,vec2(-p.y,p.x),uAcostada)/mix(1.62,1.18,smoothstep(.55,1.,min(uAsp,1./uAsp)));
  float r=length(p),e=.0032;float m=metal(p);
  float n=fb(p*.62),n2=fb(p*1.9+.3),v=smoothstep(.035,.0,abs(fb(p*.34+n*.16)-.5))*.5;
  float mx=metal(p+vec2(e,0.)),my=metal(p+vec2(0.,e));
  vec2 g=vec2(n2-fb(p*1.9+.3+vec2(.006,0.)),n2-fb(p*1.9+.3+vec2(0.,.006)))*1.8+(vec2(mx,my)-m)*.9;
  vec3 no=normalize(vec3(g,1.));
  vec3 mesa=mix(vec3(.115,.095,.165),vec3(.25,.205,.29),n*.75+n2*.35)+v*vec3(.10,.08,.07);
  vec3 fuera=vec3(.020,.015,.045)*(.6+n);mesa=mix(mesa,fuera,smoothstep(.995,1.01,r));mesa*=mix(1.,.45,smoothstep(.03,0.,abs(r-1.))*step(1.,r));
  float sol=.42+.58*smoothstep(.35,-.35,uLado)+uPulso*.5,lun=.42+.58*smoothstep(-.35,.35,uLado)+uPulso*.5;
  vec3 pS=vec3(0.,-1.05,.62)-vec3(p,0.),pL=vec3(0.,1.05,.62)-vec3(p,0.);
  float dS=dot(pS,pS),dL=dot(pL,pL);vec3 cS=vec3(1.75,.98,.40)*sol,cL=vec3(.50,.80,1.75)*lun;
  vec3 li=cS*max(0.,dot(no,normalize(pS)))/(.35+dS*1.1)+cL*max(0.,dot(no,normalize(pL)))/(.35+dL*1.1);
  vec3 c=mesa*(li*1.25+.10);
  vec3 me=mix(vec3(1.05,.66,.26),vec3(.66,.80,1.10),smoothstep(-.10,.10,p.y));vec3 h=vec3(0.,0.,1.);
  float br=(pow(max(0.,dot(no,normalize(normalize(pS)+h))),26.)*sol+pow(max(0.,dot(no,normalize(normalize(pL)+h))),26.)*lun);
  float vivo=mix(sol,lun,smoothstep(-.1,.1,p.y));
  c=mix(c,me*(li*.62+.10+br*.7+.10*vivo*vivo*(1.+.25*sin(uT*1.6+r*6.))),m*smoothstep(1.,.99,r));
  float w=exp(-pow((r-uOnda*1.5)*9.,2.))*step(.001,uOnda)*(1.-uOnda);c+=uChoqueC*w*.55*(.4+m);
  c+=uChoqueC*uPulso*exp(-r*r*7.)*.35;
  gl_FragColor=vec4(c*smoothstep(1.9,.75,r)*.92,1.);}
`;

class Mesa extends Base {
  constructor(M) {
    super(M); const { esc, s } = this; s.vin = .5; s.brillo = .5; s.luz = .35; this.flashC = [1, .96, .9]; this.luzC = [1.35, 1.25, 1.2]; this.luzD = [0, .3, .8];
    this.fondo = new Fondo(F_MESA, { uLado: { value: 0 }, uPulso: { value: 0 }, uAcostada: { value: 0 }, uOnda: { value: 0 }, uChoqueC: { value: new T.Vector3(1.6, 1.3, 1) } });
    this.grupo = new T.Group; this.halos = COLORES.map(c => new Halo(c)); this.anillo = new Anillo([1.7, 1.5, 1.3], { tam: 5 });
    const sale = (c, semilla) => new Particulas({ reloj: true, tipo: 'chispa', orden: 21, estira: .020, n: 300, semilla, arr: 2.1, turb: .7, c0: por(c, 2), c1: c, gen: r => { const a = r() * TAU, v = 1 + r() * 6; return { p: [(r() - .5) * .8, (r() - .5) * .8, .5], v: [Math.cos(a) * v, Math.sin(a) * v, r() * 2.5], t0: r() * .06, vida: .45 + r() * 1.3, tam: .008 + r() * .014 }; } });
    this.chispas = [sale(SOL, 4), sale(LUNA, 9)];
    this.motas = new Particulas({ tipo: 'polvo', n: 70, semilla: 8, orden: 4, gen: r => ({ p: [(r() - .5) * 7, (r() - .5) * 7, r() * 1.5], v: [(r() - .5) * .12, (r() - .5) * .12, .02], t0: -r() * 9, vida: 9, tam: .008 + r() * .016 }), arr: .01, bucle: 9, turb: .7, c0: [1.4, 1, .6], c1: [.6, .9, 1.5] });
    esc.add(this.fondo, this.motas, this.anillo, this.grupo, ...this.chispas);
    // la línea de tiempo del choque: siempre la misma, cambia quién sale despedido
    this.golpe(GOLPE, { flash: .16, temblor: .8, onda: .05, zoom: .2, expo: 1.25 }); this.tl.to({}, { duration: 1 }, FINAL);
    this.va = 1e9; this.lado = this.quiere = 0; this.pulso = 0;
  }
  reloj(t) { return t - this.va; }
  alMedir() {
    const { M, s } = this, acostada = this.acostada = M.w > M.h; // celular acostado: el sol va a la izquierda y la luna a la derecha, como las manos
    this.costado = acostada && M.h < 600; this.fondo.u.uAcostada.value = this.costado ? 1 : 0;
    encuadra(M, s, .5, acostada ? .55 : .52, acostada ? Math.min(M.h * .62, M.w * .40) : Math.min(M.h * .335, M.w * .84));
  }
  quita() { this.cartas?.forEach((c, j) => { c.remove(this.halos[j]); this.grupo.remove(c); suelta(c); }); this.cartas = null; this.va = 1e9; }
  sale(cartas, gana, giradas, t) {
    this.quita(); this.cartas = cartas; this.gana = gana; this.giradas = giradas; this.va = t + .04; this.golpeo = false;
    cartas.forEach((c, j) => { c.add(this.halos[j]); this.grupo.add(c); });
    this.fondo.u.uChoqueC.value.set(...(gana === null ? [1.5, 1.3, 1.6] : COLORES[gana]));
    this.anillo.u.uC.value.set(...por(gana === null ? [1, 1, 1] : COLORES[gana], 1.2));
  }
  cada(t) {
    const { M, s } = this, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t;
    M.cam.position.z = M.dist * s.camZ; M.cam.updateMatrixWorld();
    this.lado += (this.quiere - this.lado) * (1 - Math.exp(-dt * 4)); this.pulso *= Math.exp(-dt * 2.4);
    const u = this.fondo.u, d = t - this.va, tras = d - GOLPE; u.uLado.value = this.lado; u.uPulso.value = this.pulso; u.uOnda.value = tras > 0 && tras < 1.1 ? tras / 1.1 : 0;
    this.chispas.forEach(p => { p.u.uT.value = this.cartas ? tras : -9; }); this.anillo.pone(this.cartas ? corta(tras / .9) : 0);
    this.cartas?.forEach((c, j) => {
      // el Sol abajo o a la izquierda; la Luna enfrente
      const signo = j ? 1 : -1, eje = this.acostada ? [signo, 0] : [0, signo], gira = this.giradas && j && !this.costado ? Math.PI : 0, medio = this.acostada ? 1.06 : 1.41;
      // toma envión, embiste y rebota
      const envion = suave(d / .34) * .30, va = corta((d - .34) / (GOLPE - .34)), carga = va * va * va;
      let x = mezcla(medio + 2.6 - suave(d / .34) * 1.7 + envion, medio - .08, carga), z = .5 * (1 - carga), giro = 0, e = 1, sube = 0, vuelta = 0, luz = 0;
      if (tras > 0) {
        const reb = 1 - Math.exp(-tras * 5);
        if (this.gana === null) x = medio + .16 * reb;
        else if (this.gana === j) { const k = suave((tras - .25) / .7); x = mezcla(medio + .10 * reb, 0, k); z = k * .5; e = 1 + .14 * k; luz = k; }
        else { x = medio + tras * 3.6 + tras * tras * 2.2; giro = -signo * tras * 2.6; vuelta = tras * 2.4; z = -.6 * tras; sube = tras * .5; }
      }
      c.position.set(eje[0] * x + (this.acostada ? 0 : sube), eje[1] * x + (this.acostada ? sube : 0), z);
      // al tomar envión se inclina hacia atrás, y al embestir hacia adelante
      const ladeo = (envion * .9 - carga * .34 * (tras > 0 ? Math.exp(-tras * 6) : 1)) * signo;
      c.rotation.set((this.acostada ? 0 : ladeo) + vuelta * .7 - M.incl.y * .25, (this.acostada ? -ladeo : 0) + vuelta + M.incl.x * .25, gira + giro); c.scale.setScalar(e);
      c.u.uBrillo.value = tras > 0 ? .30 * Math.exp(-tras * 5) : 0; this.halos[j].u.uK.value = .22 + luz * .55 + carga * .25 * (tras > 0 ? Math.exp(-tras * 3) : 1); this.halos[j].u.uLengua.value = 1;
      c.prepara(M.cam);
    });
    this.fondo.prepara(M);
  }
  get activa() { return !!this.cartas; }
  despues(t) {
    if (this.alGolpe && t > this.va + GOLPE) { const f = this.alGolpe; this.alGolpe = null; this.pulso = 1; f(); }
    if (this.fin && t > this.va + FINAL) { const f = this.fin; this.fin = null; f(true); }
  }
}

/* Arranca la mesa en `lienzo` y devuelve con qué manejarla. */
export async function abrirDuelo(lienzo) {
  const v = await vivir(lienzo, M => new Mesa(M)), { M, E } = v, listas = [null, null];
  const suelta1 = q => q?.carta.then(c => c && suelta(c));
  // el Sol lleva marco de oro y la Luna de plata, sea cual sea la carta
  const trae = (j, p) => { if (listas[j]?.id !== p.id) { suelta1(listas[j]); listas[j] = { id: p.id, carta: Carta.crea(p, j ? 'plata' : 'oro').catch(() => null) }; } return listas[j].carta; };
  return {
    alCortarse(f) { v.alCortarse(() => { const g = E.fin; E.fin = E.alGolpe = null; f(); g?.(false); }); },
    turno(j) { E.quiere = j ? 1 : -1; },
    toca() { E.pulso = Math.max(E.pulso, .35); },
    festeja() { E.pulso = 1; },
    // la carta se va cargando apenas se la pone, así el choque sale sin esperar
    prepara(j, p) { trae(j, p); },
    /* Las dos cartas chocan. `gana`: 0, 1 o null si empatan. Se cumple al terminar, con
       false si no se pudo mostrar. */
    async choca(puestas, gana, alGolpe) {
      if (M.reducido) return false;
      const c = await Promise.all(puestas.map((p, j) => trae(j, p)));
      if (!c[0] || !c[1]) return false;
      listas[0] = listas[1] = null;
      return new Promise(ok => { E.alGolpe = alGolpe; E.fin = ok; E.sale(c, gana, document.body.classList.contains('enfrentados'), v.t); });
    },
    apura() { if (E.fin) E.va = Math.min(E.va, v.t - FINAL); },
    guarda() { const g = E.fin; E.fin = E.alGolpe = null; E.quita(); g?.(false); },
    prueba: v,
  };
}
