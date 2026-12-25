/* El Árbol de los Dioses: la noche de cada tierra detrás del árbol, con sus montes,
   la bruma y las luciérnagas. Acompaña apenas al que arrastra el árbol. Las ramas y
   los personajes son de modulos/arbol.js. Si el equipo no puede con el 3D, abrirArbol
   rechaza y queda la imagen fija. */
import { T } from './motor.js';
import { Base, vivir } from './base.js';
import { Fondo, Particulas } from './efectos.js';

// color de arriba, del horizonte y de la luz de cada tierra
const TIERRAS = {
  griega: [[.020, .018, .090], [.36, .17, .36], [1.0, .62, .34]], romana: [[.030, .014, .070], [.46, .16, .20], [1.1, .52, .30]], nordica: [[.008, .028, .075], [.08, .27, .36], [.40, 1.0, .80]],
  egipcia: [[.018, .024, .088], [.46, .27, .14], [1.2, .78, .32]], hindu: [[.032, .014, .088], [.44, .15, .36], [1.15, .55, .62]], azteca: [[.010, .028, .070], [.12, .32, .28], [1.05, .74, .32]],
};
const F_JARDIN = /* glsl */`
uniform vec2 uMira;uniform vec3 uAlto,uBajo,uLu;uniform float uK,uNorte;
float estrellas(vec2 p,float corte){vec2 i=floor(p),q=fract(p)-.5;float h=hash(i+3.1);q-=vec2(hash(i+7.7),hash(i+1.3))*.6-.3;return step(corte,h)*smoothstep(.17,.0,length(q))*(.5+.5*sin(uT*(.5+h*2.)+h*400.))*(.4+h);}
float monte(float x,float s){return fb(vec2(x*.10+s,s*1.7))*.60+fb(vec2(x*.31+s*2.,.3))*.25+fb(vec2(x*1.2,s))*.05;}
void main(){
  float h=vUv.y;vec2 p=vec2((vUv.x-.5)*uAsp,h)*1.7,m=uMira;
  vec3 c=mix(uBajo,uAlto,smoothstep(.10,.80,h));float n=fb(p*.40+m*.02+.2),n2=fb(p*1.1+n*.4+vec2(uT*.004,0.));
  c+=uBajo*(.55*smoothstep(.42,.75,n2)*(1.-h*.7))+uAlto*1.6*smoothstep(.45,.8,n);
  c+=vec3(.85,.90,1.15)*(estrellas((p+m*.03)*34.,.90)*.9+estrellas((p+m*.02)*72.+9.,.85)*.5)*smoothstep(.22,.55,h);
  // la luz que sube detrás del tronco
  vec2 q=vec2(p.x-m.x*.25,p.y-.34);c+=uLu*(.34*exp(-dot(q,q)*1.5)+.22*exp(-length(q)*3.2));
  // el norte tiene su cortina de luz
  float cx=p.x*.55+fb(vec2(p.x*.35,uT*.012))*1.3,co=pow(fb(vec2(cx*2.2,h*.22-uT*.015)),2.2);c+=uNorte*mix(vec3(.10,.95,.60),vec3(.45,.30,1.),smoothstep(.50,.95,h))*co*smoothstep(.40,.62,h)*smoothstep(1.05,.70,h)*1.5;
  for(int i=0;i<3;i++){float z=float(i),y=.17-z*.07+monte(p.x+m.x*(.05+z*.07)+z*5.,.31+z*.4)*(.36-z*.05)-m.y*(.02+z*.04),k=smoothstep(.004,-.004,p.y-y);
    c+=uLu*exp(-max(p.y-y,0.)*11.)*(.12+.10*n2)*(1.-k);c=mix(c,mix(uBajo*.52,uAlto*.55,.25+z*.36)*(1.-smoothstep(0.,.4,y-p.y)*.5),k);}
  c*=1.-.35*smoothstep(.4,1.1,length((vUv-.5)*vec2(1.1,1.)));gl_FragColor=vec4(c*uK,1.);
}`;

class Jardin extends Base {
  constructor(M) {
    super(M); Object.assign(this.s, { vin: .28, brillo: .55, croma: .0005 }); const v = x => ({ value: new T.Vector3(...x) }), [a, b, l] = TIERRAS.griega;
    this.fondo = new Fondo(F_JARDIN, { uMira: { value: new T.Vector2 }, uAlto: v(a), uBajo: v(b), uLu: v(l), uK: { value: 0 }, uNorte: { value: 0 } }); this.fondo.userData.fondo = .5;
    const hw = M.anchoVista / 2, hh = M.altoVista / 2;
    this.luces = new Particulas({ n: 70, semilla: 5, tipo: 'chispa', orden: 5, bucle: 1, turb: .5, c0: [1.5, 1.15, .45], c1: [.9, .8, .25], prof: false, gen: r => ({ p: [(r() - .5) * 2.4 * hw, -hh + r() * hh * 1.6, 0], v: [(r() - .5) * .12, .03 + r() * .10, 0], t0: r() * 12, vida: 6 + r() * 6, tam: .006 + r() * .010 }) });
    this.esc.add(this.fondo, this.luces); this.meta = [0, 0]; this.k = 0; this.tierra = 'griega';
  }
  get activa() { return false; } // es fondo: alcanza con la mitad de los cuadros
  cada(t) {
    const { M, fondo: { u } } = this, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = v => M.reducido ? 1 : 1 - Math.exp(-dt * v); this.tA = t; this.k += (1 - this.k) * va(2.5);
    const de = TIERRAS[this.tierra]; [u.uAlto, u.uBajo, u.uLu].forEach((x, i) => { const w = this.ya ? 1 : va(2.2); x.value.set(...x.value.toArray().map((y, j) => y + (de[i][j] - y) * w)); }); this.ya = false;
    u.uNorte.value += ((this.tierra === 'nordica' ? 1 : 0) - u.uNorte.value) * va(2.2); u.uMira.value.x += (this.meta[0] + M.incl.x * .3 - u.uMira.value.x) * va(6); u.uMira.value.y += (this.meta[1] - u.uMira.value.y) * va(6);
    u.uK.value = this.k; this.luces.position.x = u.uMira.value.x * .25; this.fondo.prepara(M);
  }
}

export async function abrirArbol(lienzo) {
  const v = await vivir(lienzo, M => new Jardin(M), { inclina: true }), { E } = v, c = x => Math.max(-2, Math.min(2, x));
  return { alCortarse: v.alCortarse, lugar(m, ya) { E.tierra = m; E.ya = !!ya; }, mira(x, y) { E.meta = [-c(x), c(y) * .6]; }, prueba: v };
}
