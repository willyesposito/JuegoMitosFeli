/* Ordená el Mito: la ilustración del protagonista detrás de las escenas.
   Empieza apagada, como un dibujo viejo, y la pintura la va recorriendo a medida
   que las escenas quedan en su lugar. Al completarla estalla y el personaje se
   adelanta. Si el dispositivo no puede con el 3D, abrirCuadro rechaza y el
   módulo muestra la misma ilustración quieta. */
import { T, G, EQUIPO, textura, texturaCapas } from './motor.js';
import { Base, vivir } from './base.js';
import { fichaDe } from './carta.js';
import { Particulas, Anillo, Fondo } from './efectos.js';

const ORO = [2.4, 1.45, .45], CARGA = .55, por = (a, k) => a.map(x => x * k);

const F_CUADRO = /* glsl */`
uniform sampler2D tArte,tFondo,tCapas;uniform vec4 uRec;uniform vec2 uMira;uniform vec3 uLuz2;uniform float uCol,uFilo,uSale,uRayos,uK,uBrillo;
float campo(vec2 a){float n=fb(a*vec2(.45,.6)+.1)*.65+fb(a*vec2(1.5,2.)+.3)*.35;return clamp((a.y-.32)/.68,-.1,1.1)*.62+(n-.5)*.8+.19;}
void main(){
  vec2 a=(vUv-uRec.xy)/uRec.zw+.5;
  // el fondo se corre al revés que el personaje: eso da la profundidad
  vec2 ub=(a-.5)*.93+.5-uMira*.045+(vec2(fb(a*.4+uT*.012),fb(a*.4+.4-uT*.011))-.5)*.014;
  vec2 cl=clamp(ub,.01,.99);float fuera=length((ub-cl)*uRec.zw*vec2(uAsp,1.));
  vec3 fo=texture2D(tFondo,cl).rgb;${EQUIPO.liviano ? '' : 'fo=mix(texture2D(tArte,cl).rgb,fo,smoothstep(0.,.6,texture2D(tCapas,cl).b));'} // lejos del personaje, la ilustración original
  vec3 c=mix(fo,texture2D(tFondo,clamp(ub,.06,.94),5.).rgb,smoothstep(0.,.05,max(abs(ub.x-.5),abs(ub.y-.5))-.44));c*=exp(-fuera*2.6);
  vec2 pi=vec2(.5,.08);vec2 p=(a-pi)/(1.+.09*uSale)+pi+uMira*.020;
  float z=texture2D(tCapas,clamp(p,.003,.997)).g;p+=uMira*(z-.5)*.035;float alto=smoothstep(.12,.9,p.y);p.x+=(sin(uT*1.1+p.y*4.)*.0016+(fb(p*.35+uT*.03)-.5)*.010*smoothstep(0.,.5,abs(p.x-.5)*1.4))*alto;p.y-=sin(uT*1.5)*.0018*alto;
  vec2 k=clamp(p,.003,.997);float den=step(distance(p,k),.0001);float al=texture2D(tCapas,k).r*den;
  vec2 o=vec2(.02,-.018)*(1.+uSale)+uMira*.03;float so=texture2D(tCapas,clamp(k+o,.003,.997),2.).r*den;c*=1.-.45*so*(1.-al);
  // rayos que salen de atrás del personaje
  vec2 q=(a-vec2(.5,.60))*vec2(.75,1.);float r=length(q);float an=atan(q.y,q.x)/6.28318;float ra=pow(fl(vec2(an*2.+uT*.012,.13))*fl(vec2(an*3.-uT*.017,.61))*2.2,2.2)*1.6+pow(fl(vec2(an*5.+uT*.01,.37)),5.)*1.4;
  c+=uLuz2*uRayos*(ra*smoothstep(1.15,.1,r)+exp(-r*4.5)*.35);
  vec3 per=texture2D(tArte,k).rgb;float bo=al-min(texture2D(tCapas,k+vec2(.012,.004)).r,texture2D(tCapas,k+vec2(-.012,.004)).r);per+=uLuz2*max(bo,0.)*uRayos*.9;c=mix(c,per,al);
  // la pintura: sube desde lo que asoma detrás de las escenas hasta el rostro, con un filo encendido
  float f=mix(-.35,1.35,pow(uCol,.6))-campo(a);float vivo=smoothstep(0.,.10,f);float l=dot(c,vec3(.3,.59,.11));vec3 viejo=pow(l,.85)*vec3(.62,.52,.44)*.88+vec3(.018,.012,.020);
  c=mix(viejo,c,vivo);
  // el filo es fino y de oro: acompaña a la pintura sin tapar la cara
  c+=(uLuz2*.20+vec3(1.15,.62,.20))*(exp(-abs(f)*80.)*.80+exp(-max(f,0.)*20.)*step(0.,f)*.12)*uFilo*(.35+.5*l)*step(.001,uCol)*step(uCol,.999);
  gl_FragColor=vec4((c+uBrillo*uLuz2*.4)*uK,1.);}
`;

class Cuadro extends Base {
  constructor(M) {
    super(M); const { esc, tl, s } = this; s.vin = .35; s.brillo = .45; s.croma = .0008; this.flashC = [1, .96, .88];
    const vacia = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); vacia.needsUpdate = true;
    this.fondo = new Fondo(F_CUADRO, { tArte: { value: vacia }, tFondo: { value: vacia }, tCapas: { value: vacia }, uRec: { value: new T.Vector4(.5, .5, 1, 1) }, uMira: { value: new T.Vector2 }, uLuz2: { value: new T.Vector3(...ORO) }, uCol: { value: 0 }, uFilo: { value: 0 }, uSale: { value: 0 }, uRayos: { value: 0 }, uK: { value: 0 }, uBrillo: { value: 0 } }); this.fondo.userData.fondo = false; /* es la ilustración: no se achica */
    const chispa = o => new Particulas({ reloj: true, tipo: 'chispa', orden: 21, estira: .018, c0: por(ORO, 1.7), c1: ORO, prof: false, ...o });
    // una escena en su lugar suelta un puñado de chispas que sube a la ilustración
    this.soplos = [0, 1, 2, 3].map(i => chispa({ n: 130, semilla: 3 + i, arr: 1.1, grav: [0, .5, 0], turb: .9, gen: r => ({ p: [(r() - .5) * 2, (r() - .5) * .12, 0], v: [(r() - .5) * 1.1, .4 + r() * 2.9, 0], t0: r() * .22, vida: .5 + r() * 1.1, tam: .007 + r() * .012 }) })); this.is = 0; this.t0 = [-99, -99, -99, -99];
    this.junta = chispa({ n: 420, semilla: 6, atrae: 1, giro: 1.5, gen: r => { const a = r() * 6.28, q = 2 + r() * 2.2; return { p: [Math.cos(a) * q, Math.sin(a) * q * 1.3, 0], t0: r() * .3, vida: .25 + r() * .3, tam: .007 + r() * .011 }; } });
    this.estalla = chispa({ n: 720, semilla: 9, arr: 2.1, grav: [0, -1.4, 0], turb: .8, gen: r => { const a = r() * 6.28, v = 1 + r() * 6.5; return { p: [Math.cos(a) * .5, Math.sin(a) * .8, 0], v: [Math.cos(a) * v, Math.sin(a) * v, 0], t0: r() * .05, vida: .6 + r() * 1.5, tam: .007 + r() * .013 }; } });
    this.motas = new Particulas({ tipo: 'polvo', n: 90, semilla: 12, orden: 20, prof: false, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 7, 0], v: [(r() - .5) * .1, .06 + r() * .12, 0], t0: -r() * 9, vida: 9, tam: .009 + r() * .016 }), arr: .01, bucle: 9, turb: .7, c0: por(ORO, .55), c1: por(ORO, .8) });
    this.an = new Anillo(por(ORO, .9), { tam: 4.4 }); esc.add(this.fondo, this.motas, this.an, this.junta, this.estalla, ...this.soplos);
    Object.assign(s, { sale: 0, rayos: 0, a: 0, bri: 0 }); const C = CARGA;
    tl.to(s, { rayos: .35, duration: C, ease: 'power2.in' }, 0).to(s, { sale: 1, duration: .8, ease: 'back.out(2.4)' }, C).fromTo(s, { a: 0 }, { a: 1, duration: 1.1, ease: 'none', immediateRender: false }, C).fromTo(s, { bri: .25 }, { bri: 0, duration: .7, ease: 'power2.out', immediateRender: false }, C)
      .to(s, { rayos: .7, duration: .12 }, C).to(s, { rayos: .42, duration: 1.6 }, C + .15);
    this.golpe(C, { flash: .12, temblor: .5, onda: .045, zoom: .18, expo: 1.04 }); this.final = C + 1.3;
    this.va = 1e9; this.col = this.meta = 0; this.filo = 0; this.k = 0; this.zona = [.5, .5, 600]; this.vista = null;
  }
  get activa() { return !!this.fin || Math.abs(this.meta - this.col) > .004 || this.k < .99; }
  dondeVa() { return this.zona; }
  alMedir() { this.zona = this.dondeVa(); this.vista = null; }
  reloj(t) { return t - this.va; }
  // de píxeles de la pantalla a la escena
  lugar(x, y) { const { M } = this; return [(x / M.w - .5) * M.anchoVista, (.5 - y / M.h) * M.altoVista]; }
  viste(tex, luz) { const u = this.fondo.u; this.tex?.forEach(x => x.dispose()); this.tex = tex; [u.tArte.value, u.tFondo.value, u.tCapas.value] = tex; u.uLuz2.value.set(...luz); this.k = 0; }
  cada(t) {
    const { M, s, fondo: { u } } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t;
    const v = this.vista ??= [...this.zona], k = q ? 1 - Math.exp(-dt * 5) : 1; for (let i = 0; i < 3; i++) v[i] += (this.zona[i] - v[i]) * k;
    this.k += ((this.tex ? 1 : 0) - this.k) * (q ? 1 - Math.exp(-dt * 5) : 1);
    const falta = this.meta - this.col; this.col = q ? this.col + Math.sign(falta) * Math.min(Math.abs(falta), dt * (.16 + Math.abs(falta) * 1.7)) : this.meta;
    this.filo += ((Math.abs(falta) > .004 ? 1 : .16) - this.filo) * (1 - Math.exp(-dt * 6));
    u.uRec.value.set(v[0], 1 - v[1], v[2] * .75 / M.w, v[2] / M.h); u.uMira.value.set(M.incl.x, M.incl.y).multiplyScalar(q); u.uCol.value = this.col; u.uFilo.value = this.filo; u.uSale.value = s.sale; u.uRayos.value = s.rayos; u.uK.value = this.k; u.uBrillo.value = s.bri * q;
    const [x, y] = this.lugar(v[0] * M.w, v[1] * M.h), tr = t - this.va; this.foco = [x, y + .3, 0]; for (const p of [this.junta, this.estalla, this.an]) p.position.set(x, y + .3, 0);
    this.junta.u.uT.value = q ? tr : -9; this.estalla.u.uT.value = q ? tr - CARGA : -9; this.an.pone(q * s.a); this.soplos.forEach((p, i) => p.u.uT.value = q ? t - this.t0[i] : -9);
    this.fondo.prepara(M);
  }
  despues(t) {
    if (this.choque && t > this.va + CARGA) { const f = this.choque; this.choque = null; f(); }
    if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); }
  }
}

/* Arranca el cuadro en `lienzo` y devuelve con qué manejarlo. */
export async function abrirCuadro(lienzo) {
  const v = await vivir(lienzo, M => new Cuadro(M)), { M, E } = v; let puesto = null;
  return {
    alCortarse(f) { v.alCortarse(() => { const c = E.choque, g = E.fin; E.choque = E.fin = null; f(); c?.(); g?.(); }); },
    // dónde va la ilustración: centro (0 a 1) y alto en píxeles
    zona(f) { E.dondeVa = f; E.zona = f(); },
    // cambia de protagonista; rechaza si falta un archivo
    async pon(p) {
      if (puesto === p.id) return; puesto = p.id; const f = fichaDe(p, 'bronce'), r = `imagenes/carta3d/${p.id}`;
      try {
        const tex = await Promise.all([textura(f.imagen), textura(`${r}-fondo.webp`), texturaCapas(`${r}-capas.webp`)]);
        if (puesto !== p.id) return tex.forEach(x => x.dispose()); E.viste(tex, f.luz); E.col = 0;
      } catch (e) { if (puesto === p.id) puesto = null; throw e; }
    },
    // cuánto de la pintura está puesto, de 0 a 1
    color(k) { E.meta = k; },
    chispas(x, y, ancho) { const i = E.is++ % 4, [a, b] = E.lugar(x, y); E.soplos[i].position.set(a, b, 0); E.soplos[i].scale.x = ancho / M.w * M.anchoVista / 2; E.t0[i] = v.t; },
    // el final: se cumple cuando la escena termina
    completa(alEstallar) { E.meta = 1; E.va = M.reducido ? v.t - E.final : v.t; E.choque = alEstallar; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) { E.va = Math.min(E.va, v.t - E.final); E.col = E.meta; } },
    calma() { E.va = 1e9; },
    apaga() { v.vivo = false; },
    prueba: v,
  };
}
