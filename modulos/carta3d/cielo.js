/* El Cielo de los Mitos: la noche detrás del trazado. La Vía Láctea sobre unos
   montes griegos, las estrellas que hay que unir, el hilo de luz que sigue al
   dedo y, al terminar, la figura del protagonista dibujada con luz, como en los
   mapas del cielo antiguos. No sabe de reglas: muestra lo que el módulo le dice.
   Si el dispositivo no puede con el 3D, abrirCielo rechaza y queda el dibujo SVG. */
import { T, G, RUIDO, textura, texturaCapas } from './motor.js';
import { Base, vivir } from './base.js';
import { Particulas, Anillo, Fondo, LUZ } from './efectos.js';

const ORO = [2.4, 1.5, .5], HIELO = [.80, 1.05, 1.75], ESTRELLAS = 32, HILOS = 12, CARGA = .85, por = (a, k) => a.map(x => x * k);

const F_NOCHE = /* glsl */`
uniform vec2 uMira;uniform vec3 uCentro;uniform float uK,uLuz,uPiso;
float estrellas(vec2 p,float corte){vec2 i=floor(p),q=fract(p)-.5;float h=hash(i+3.1);q-=vec2(hash(i+7.7),hash(i+1.3))*.6-.3;return step(corte,h)*smoothstep(.17,.0,length(q))*max(0.,.4+.6*sin(uT*(.5+h*2.4)+h*400.))*(.4+h*h);}
float monte(float x,float s,float k){return fb(vec2(x*.11*k+s,s*1.7))*.62+fb(vec2(x*.33*k+s*2.,.3))*.26+fb(vec2(x*1.3*k,s))*.05;}
// el templito de la loma, con su luz adentro
vec2 templo(vec2 q){float b=step(abs(q.x),1.)*step(0.,q.y)*step(q.y,.10),t=step(abs(q.x),.92)*step(.62,q.y)*step(q.y,.76),f=step(.76,q.y)*step(q.y,1.14-abs(q.x)*.40)*step(abs(q.x),1.),c=step(abs(q.x),.86)*step(.1,q.y)*step(q.y,.62);float col=c*smoothstep(.30,.24,abs(fract(q.x*2.9+.5)-.5));return vec2(clamp(b+t+f+col,0.,1.),c*(1.-col));}
void main(){
  vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y)*1.7;vec2 m=uMira;float h=vUv.y;
  vec3 c=mix(vec3(.20,.13,.36),vec3(.060,.048,.20),smoothstep(.10,.42,h));c=mix(c,vec3(.020,.018,.088),smoothstep(.34,.95,h));c+=vec3(.95,.46,.34)*exp(-max(h-uPiso*.6-.10,0.)*13.)*.26;
  // la Vía Láctea
  vec2 v=p+m*.020;float eje=(v.x*.86-(v.y-.98)*.50);float n=fb(v*.42+.17),n2=fb(v*1.25+n*.35),n3=fb(v*3.3+.4);float an=eje*2.5+(n-.5)*1.15;float via=exp(-an*an);float nu=.45*n+.35*n2+.20*n3;
  float osc=smoothstep(.20,.0,abs(an*.55+(n2-.5)*.95+.05))*smoothstep(.30,.62,n3*.4+n*.6);float br=via*smoothstep(.26,.78,nu)*(1.-.72*osc);
  c+=mix(vec3(.13,.13,.46),vec3(.78,.46,.62),smoothstep(.35,.70,n2))*br*1.05+vec3(1.,.72,.52)*pow(br,2.6)*.95+vec3(.10,.09,.30)*exp(-an*an*.35)*.35;
  float cu=smoothstep(.62,.80,fb(v*.55+.63))*(1.-via);c+=vec3(.10,.26,.42)*cu*.30;
  c+=vec3(.90,.95,1.15)*(estrellas((p+m*.03)*38.,.90)*.95+estrellas((p+m*.022)*80.+9.,.84)*.55*(1.+br*3.)+estrellas((p+m*.016)*150.+21.,.78)*.34*(.4+br*4.));
  // detrás de la constelación el cielo se aquieta para que se lea
  vec2 q=(vUv-uCentro.xy)*vec2(uAsp,1.)/uCentro.z;c*=1.-(.42+.30*uLuz)*exp(-dot(q,q)*2.);c+=vec3(.95,.62,.26)*uLuz*exp(-dot(q,q)*4.)*.20;
  // una estrella fugaz cada tanto
  float ti=uT/13.,id=floor(ti),e=fract(ti)*13.;if(e<1.1){vec2 o=vec2((hash(vec2(id,3.))-.5)*1.2,.95+hash(vec2(id,8.))*.6),d=normalize(vec2(hash(vec2(id,5.))>.5?1.:-1.,-.42));vec2 w=p-o-d*e*1.5;float l=dot(w,-d),s=length(w+d*l);c+=vec3(1.2,1.25,1.5)*smoothstep(0.,.02,l)*exp(-l*5.5)*exp(-s*s*90000.*.35)*smoothstep(1.1,.7,e);}
  // los montes
  float a1=uPiso+.105+monte(p.x+m.x*.02,.31,1.)*.21,a2=uPiso+.0+monte(p.x+m.x*.035+4.,.77,.8)*.24;float y=p.y;float aa=.0035;
  float k1=smoothstep(aa,-aa,y-a1);c=mix(c,mix(vec3(.165,.105,.27),vec3(.085,.058,.18),smoothstep(0.,.12,a1-y)),k1);
  float niebla=exp(-abs(y-a2-.01)*15.)*(.35+fb(vec2(p.x*.5+uT*.006,.2))*.9);c+=vec3(.26,.18,.38)*niebla*.45*step(a2,y);
  float x0=.30*uAsp*1.7,ty=uPiso+monte(x0+4.,.77,.8)*.24;vec2 tq=(p+vec2(m.x*.035,0.)-vec2(x0,ty-.012))/.040;vec2 te=templo(tq);float tl=.8+.2*sin(uT*3.)*sin(uT*7.3);
  c+=vec3(1.5,.72,.26)*exp(-length(tq-vec2(0.,.4))*1.1)*.30*tl;c=mix(c,vec3(2.3,1.25,.48)*tl,te.y);c=mix(c,vec3(.045,.030,.085),te.x);
  float k2=smoothstep(aa,-aa,y-a2);c=mix(c,vec3(.030,.020,.066)+vec3(.05,.035,.09)*smoothstep(.05,0.,a2-y),k2);
  // cipreses en la loma
  float g=floor(p.x*17.+.5),h1=hash(vec2(g,2.3));if(h1>.60){float cx=(g+(h1-.8)*.8)/17.,b=uPiso+monte(cx+4.,.77,.8)*.24-.008,al=.045+.06*hash(vec2(g,7.));float u=(y-b)/al;float an2=.0105*al/.07*pow(max(0.,1.-u),.55)*smoothstep(-.02,.22,u);c=mix(c,vec3(.034,.023,.070),step(0.,u)*step(u,1.)*smoothstep(an2+.002,an2-.001,abs(p.x-cx)));}
  gl_FragColor=vec4(c*uK,1.);}
`;

const instancias = n => { const g = new T.InstancedBufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; };
const campo = (g, nombre, n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(nombre, a); return a; };

// aE: tamaño, encendida, error, presencia · aZ: pista, pulso, semilla
class Estrellas extends T.Mesh {
  constructor() {
    const g = instancias(ESTRELLAS); super(g, new T.ShaderMaterial({ ...LUZ, depthTest: false, uniforms: { uT: G.uT, uN: G.uN },
      vertexShader: `attribute vec2 aP;attribute vec4 aE;attribute vec3 aZ;varying vec2 vQ;varying vec4 vE;varying vec3 vZ;void main(){vQ=position.xy;vE=aE;vZ=aZ;gl_Position=projectionMatrix*modelViewMatrix*vec4(aP+position.xy*aE.x*9.,0.,1.);}`,
      fragmentShader: RUIDO + /* glsl */`varying vec2 vQ;varying vec4 vE;varying vec3 vZ;void main(){vec2 q=vQ*9.;float r=length(q);if(r>9.||vE.w<=.001)discard;float on=vE.y,s=vZ.z*40.;
        float ti=mix(.80+.20*sin(uT*(1.3+vZ.z*2.)+s)+.10*sin(uT*7.+s*3.),1.,on);vec3 c=mix(vec3(.80,.92,1.35),vec3(1.5,1.02,.42),on);c=mix(c,vec3(1.6,.55,.30),vE.z);
        float nu=smoothstep(1.05,.55,r),ha=exp(-r*1.25)*.85+exp(-r*.55)*.13*(1.+on*1.5);float g=on*(.35+sin(uT*.35+s)*.22);vec2 w=mat2(cos(g),sin(g),-sin(g),cos(g))*q;vec2 a=abs(w);float la=5.5+on*2.8+vZ.y*3.;
        float pu=exp(-min(a.x,a.y)*mix(7.,5.,on))*pow(max(0.,1.-max(a.x,a.y)/la),2.2);w=mat2(.7071,.7071,-.7071,.7071)*w;a=abs(w);pu+=on*.55*exp(-min(a.x,a.y)*8.)*pow(max(0.,1.-max(a.x,a.y)/(la*.55)),2.);
        vec3 o=(c*(ha*(1.+vZ.y*2.5)+pu*(.55+on*.7))+mix(c,vec3(1.6),.6)*nu*(1.1+on*.9))*ti;
        // la pista: un aro que se cierra sobre la estrella
        float e=fract(uT*.62),ar=mix(6.6,1.8,e);o+=vec3(1.5,1.12,.45)*vZ.x*(exp(-abs(r-ar)*6.)*sin(e*3.1416)*1.1+exp(-r*.6)*.35);
        gl_FragColor=vec4(o*vE.w*smoothstep(9.,6.5,r),0.);}` }));
    this.p = campo(g, 'aP', ESTRELLAS, 2); this.e = campo(g, 'aE', ESTRELLAS, 4); this.z = campo(g, 'aZ', ESTRELLAS, 3); this.frustumCulled = false; this.renderOrder = 14;
  }
}
// aAB: las dos puntas · aK: cuánto llegó, brillo, semilla, ancho
class Hilos extends T.Mesh {
  constructor() {
    const g = instancias(HILOS); super(g, new T.ShaderMaterial({ ...LUZ, depthTest: false, uniforms: { uT: G.uT, uN: G.uN, uPulso: { value: -9 } },
      vertexShader: `attribute vec4 aAB,aK;varying vec2 vQ;varying vec4 vK;varying float vL,vI;void main(){vec2 d=aAB.zw-aAB.xy;float l=max(length(d),1e-4);d/=l;vec2 n=vec2(-d.y,d.x);float an=aK.w;vQ=vec2((position.x*.5+.5)*(l+an*2.)-an,position.y*an);vL=l;vK=aK;vI=float(gl_InstanceID);gl_Position=projectionMatrix*modelViewMatrix*vec4(aAB.xy+d*vQ.x+n*vQ.y,0.,1.);}`,
      fragmentShader: RUIDO + /* glsl */`uniform float uPulso;varying vec2 vQ;varying vec4 vK;varying float vL,vI;void main(){if(vK.y<=.001)discard;float an=vK.w,x=clamp(vQ.x,0.,vL*vK.x),u=x/max(vL,1e-4);
        float ho=(fl(vec2(vQ.x/an*.045+vK.z,uT*.07+vK.z))-.5)*.34*an*sin(u*3.1416);float d=length(vec2(vQ.x-x,vQ.y-ho))/an;float hebra=(fl(vec2(vQ.x/an*.11-uT*.05,vK.z*3.))-.5)*.44*an*sin(u*3.1416);float d2=length(vec2(vQ.x-x,vQ.y-hebra))/an;
        vec3 c=vec3(1.5,1.0,.42);float co=exp(-d*30.)*1.5+exp(-d*8.)*.42+exp(-d2*44.)*.55+exp(-d*3.2)*.09;float vi=pow(fl(vec2(vQ.x/an*.05-uT*.11,.5+vK.z)),2.)*1.5+.45;
        float pt=vL*vK.x;float cab=step(vK.x,.999)*exp(-length(vec2(vQ.x-pt,vQ.y-ho))/an*7.)*3.;float pu=exp(-abs(vI+u-uPulso)*5.)*3.4;
        gl_FragColor=vec4((c*co*(vi+pu)+vec3(1.6,1.4,1.)*(cab+pu*exp(-d*14.)*.5))*vK.y*smoothstep(1.,.7,d),0.);}` }));
    this.ab = campo(g, 'aAB', HILOS, 4); this.k = campo(g, 'aK', HILOS, 4); this.frustumCulled = false; this.renderOrder = 12;
  }
}
// La figura: el personaje de la ilustración pasado a grabado de luz
const figura = () => { const vacia = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); vacia.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(.75, 1), new T.ShaderMaterial({ ...LUZ, depthTest: false, uniforms: { uT: G.uT, uN: G.uN, tArte: { value: vacia }, tCapas: { value: vacia }, uSale: { value: 0 }, uK: { value: 0 }, uMira: { value: new T.Vector2 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: RUIDO + /* glsl */`varying vec2 vUv;uniform sampler2D tArte,tCapas;uniform float uSale,uK;uniform vec2 uMira;
    float lu(vec2 u){return dot(texture2D(tArte,u,1.2).rgb,vec3(.3,.59,.11));}
    void main(){vec2 k=vUv;float z=texture2D(tCapas,k).g;k=clamp(k+uMira*(z-.5)*.05,.004,.996);float al=texture2D(tCapas,k).r;vec2 e=vec2(.0026,.0020);
      float a=lu(k+vec2(-e.x,-e.y)),b=lu(k+vec2(e.x,-e.y)),c=lu(k+vec2(-e.x,e.y)),d=lu(k+vec2(e.x,e.y));float li=length(vec2(b+d-a-c,c+d-a-b));li=smoothstep(.06,.55,li);
      float bo=abs(al-texture2D(tCapas,k+vec2(.007,.003)).r)+abs(al-texture2D(tCapas,k+vec2(-.007,.003)).r);float l=(a+b+c+d)*.25;
      float f=uSale*1.6-length((vUv-vec2(.5,.56))*vec2(.8,1.))-(fb(vUv*.6)-.5)*.55;float s=smoothstep(0.,.16,f),fr=exp(-abs(f-.05)*16.)*step(uSale,.995);
      vec2 g=vUv*vec2(60.,80.),i=floor(g);float es=step(.86,hash(i))*smoothstep(.28,0.,length(fract(g)-.5))*(.5+.5*sin(uT*2.+hash(i+4.)*60.));
      vec3 o=vec3(.34,.50,1.05)*(pow(l,1.6)*.62+.035)*al+mix(vec3(.62,.84,1.5),vec3(1.5,1.08,.50),smoothstep(.2,.9,vUv.y+(fb(vUv*.5+uT*.01)-.5)*.6))*(li*al*.72+clamp(bo,0.,1.)*.55)+vec3(.9,1.05,1.5)*es*al*.6+vec3(1.6,1.1,.5)*fr*(al*.7+.10);
      float bor=smoothstep(.0,.16,vUv.y)*smoothstep(.0,.05,vUv.x)*smoothstep(1.,.95,vUv.x)*smoothstep(1.,.97,vUv.y);gl_FragColor=vec4(o*s*uK*bor,0.);}` })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; return m; };

class Cielo extends Base {
  constructor(M) {
    super(M); const { esc, tl, s } = this; Object.assign(s, { vin: .30, brillo: .66, croma: .0008, pulso: 0, sale: 0, a: 0, luz2: 0 }); this.flashC = [1, .94, .80];
    this.fondo = new Fondo(F_NOCHE, { uMira: { value: new T.Vector2 }, uCentro: { value: new T.Vector3(.5, .5, .3) }, uK: { value: 0 }, uLuz: { value: 0 }, uPiso: { value: .1 } });
    this.fondo.userData.fondo = .7; // las estrellas chicas se pierden si se achica más
    this.est = new Estrellas(); this.hil = new Hilos(); this.fig = figura(); this.figK = this.figM = 0; this.hecha = false;
    const chispa = o => new Particulas({ reloj: true, tipo: 'chispa', orden: 21, estira: .018, c0: por(ORO, 1.5), c1: ORO, prof: false, ...o });
    this.soplos = [0, 1, 2].map(i => chispa({ n: 90, semilla: 3 + i, arr: 2.2, grav: [0, -.5, 0], turb: .5, gen: r => { const a = r() * 6.28, v = .3 + r() * 2.1; return { p: [0, 0, 0], v: [Math.cos(a) * v, Math.sin(a) * v, 0], t0: r() * .06, vida: .4 + r() * .8, tam: .005 + r() * .010 }; } })); this.is = 0; this.t0 = [-99, -99, -99];
    this.estalla = chispa({ n: 620, semilla: 9, arr: 2.0, grav: [0, -.7, 0], turb: .9, gen: r => { const a = r() * 6.28, v = .6 + r() * 5; return { p: [Math.cos(a) * .7 * r(), Math.sin(a) * .7 * r(), 0], v: [Math.cos(a) * v, Math.sin(a) * v, 0], t0: r() * .06, vida: .7 + r() * 1.8, tam: .006 + r() * .012 }; } });
    this.an = new Anillo(por(ORO, .8), { tam: 3.6 }); esc.add(this.fondo, this.fig, this.hil, this.est, this.an, this.estalla, ...this.soplos);
    const C = CARGA; tl.fromTo(s, { pulso: 0 }, { pulso: 1, duration: C, ease: 'power1.in' }, 0).to(s, { luz2: 1, duration: C, ease: 'power2.in' }, 0).fromTo(s, { a: 0 }, { a: 1, duration: 1.2, ease: 'none', immediateRender: false }, C).to(s, { sale: 1, duration: 1.5, ease: 'power1.out' }, C - .05);
    this.golpe(C, { flash: .22, temblor: .35, onda: .035, zoom: .14, expo: 1.1 }); this.final = C + 2.1;
    this.va = 1e9; this.k = 0; this.P = []; this.dedo = null; this.dedoK = 0; this.zona = () => [.5, .5, 300]; this.piso = () => 0; this.hasta = 15; for (const x of ['pointerdown', 'pointermove', 'focusin']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 15; });
  }
  get activa() { return !!this.fin || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  lugar(x, y) { const { M } = this; return [(x / M.w - .5) * M.anchoVista, (.5 - y / M.h) * M.altoVista]; }
  // de la cuadrícula del cielo (0 a 100) a la escena
  punto([x, y]) { const [cx, cy, l] = this.Z; return this.lugar(cx + (x - 50) * l / 100, cy + (y - 50) * l / 100); }
  alMedir() { this.Z = this.zona(); this.pisoPx = this.piso(); }
  cada(t) {
    const { M, s, est, hil, fondo: { u } } = this, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = v => q ? 1 - Math.exp(-dt * v) : 1; this.tA = t; this.Z ??= this.zona();
    this.k += (1 - this.k) * va(3); const [cx, cy, lado] = this.Z, e = lado / M.h * M.altoVista, tr = t - this.va, enFin = tr >= 0;
    est.e.array.fill(0); let n = 0;
    for (const p of this.P) {
      if (n >= ESTRELLAS) break; const [x, y] = this.punto(p.xy); p.k += (((t - p.nace) > 0 || !q ? 1 : 0) - p.k) * va(5); p.on += (p.onM - p.on) * va(9); p.err += (p.errM - p.err) * va(12); p.pis += (p.pisM - p.pis) * va(4); p.pul *= Math.exp(-dt * 2.6); p.tam += (p.tamM - p.tam) * va(6);
      let pul = p.pul; if (enFin && tr < CARGA + .3 && p.real) pul += Math.exp(-Math.abs(p.i - s.pulso * (this.reales - 1)) * 2.) * 1.2 * q;
      const sac = p.err * Math.sin(t * 46) * .010 * e * q; est.p.array.set([x + sac, y], n * 2); est.e.array.set([p.tam * e * (1 + pul * .35), p.on, p.err, p.k * (p.real ? 1 : p.fondo) * (1 - p.err * .25)], n * 4); est.z.array.set([p.pis, pul, p.sem], n * 3); n++;
    }
    est.geometry.instanceCount = Math.max(1, n); est.p.needsUpdate = est.e.needsUpdate = est.z.needsUpdate = true;
    // los hilos: uno por tramo unido y el último, suelto, hasta el dedo
    hil.k.array.fill(0); const R = this.P.filter(p => p.real); let h = 0;
    for (let i = 1; i < R.length && h < HILOS - 1; i++) { const l = this.tramos[i] ??= { k: 0, v: 0 }, hay = i < this.paso; l.k = hay ? l.k + (1 - l.k) * va(9) : 0; l.v += ((hay ? 1 : 0) - l.v) * va(hay ? 20 : 7); if (l.k > .995) l.k = 1; hil.ab.array.set([...this.punto(R[i - 1].xy), ...this.punto(R[i].xy)], h * 4); hil.k.array.set([hay ? l.k : 1, l.v * (this.hecha ? 1.15 : .95), i * .37, .058 * e], h * 4); h++; }
    this.dedoK += ((this.dedo && this.paso > 0 && this.paso < R.length ? 1 : 0) - this.dedoK) * va(12); if (this.dedo) this.dd = this.lugar(...this.dedo);
    if (this.dd && this.dedoK > .01 && this.paso > 0 && R[this.paso - 1]) { hil.ab.array.set([...this.punto(R[this.paso - 1].xy), ...this.dd], h * 4); hil.k.array.set([.998, this.dedoK * .8, t * .02, .058 * e], h * 4); }
    hil.ab.needsUpdate = hil.k.needsUpdate = true; hil.material.uniforms.uPulso.value = enFin && tr < CARGA + .2 && q ? s.pulso * (R.length - 1) : -9;
    this.figK += (this.figM - this.figK) * va(3); const f = this.fig.material.uniforms; f.uSale.value = enFin ? s.sale : 0; f.uK.value = this.figK * (this.tex ? 1 : 0); f.uMira.value.set(M.incl.x, M.incl.y).multiplyScalar(q); this.fig.visible = f.uK.value > .01 && f.uSale.value > 0;
    const [X, Y] = this.lugar(cx, cy); this.foco = [X, Y, 0]; const alF = Math.min(e * 1.32, M.altoVista * .74); this.fig.scale.setScalar(alF); this.fig.position.set(X + M.incl.x * .04 * q, Y + alF * .03, 0); for (const p of [this.estalla, this.an]) p.position.set(X, Y, 0);
    this.estalla.u.uT.value = q && tr - CARGA > 0 ? tr - CARGA : -9; this.an.pone(q * s.a); this.soplos.forEach((p, i) => p.u.uT.value = q ? t - this.t0[i] : -9);
    u.uMira.value.set(M.incl.x, M.incl.y).multiplyScalar(q); u.uCentro.value.set(cx / M.w, 1 - cy / M.h, lado / M.h); u.uK.value = this.k; u.uPiso.value = (this.pisoPx ?? 0) / M.h * 1.7; u.uLuz.value = enFin ? s.luz2 : 0; this.fondo.prepara(M);
  }
  despues(t) {
    if (this.choque && t > this.va + CARGA) { const f = this.choque; this.choque = null; f(); }
    if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); }
  }
}

/* Arranca el cielo en `lienzo` y devuelve con qué manejarlo. */
export async function abrirCielo(lienzo) {
  const v = await vivir(lienzo, M => new Cielo(M), { inclina: true }), { M, E } = v; let puesto = null; E.tramos = []; E.paso = 0; E.reales = 0;
  return {
    alCortarse(f) { v.alCortarse(() => { const c = E.choque, g = E.fin; E.choque = E.fin = null; f(); c?.(); g?.(); }); },
    // dónde está la cuadrícula de estrellas: centro (x, y) y lado; y cuánto tapa la fila de abajo. En píxeles
    zona(f, piso) { E.zona = f; E.piso = piso; E.alMedir(); },
    // otra constelación: las estrellas nacen de a poco
    pon({ id, estrellas, senuelos, tamSenuelo, hecha, personaje }) {
      const t = E.tA ?? 0, uno = (xy, i, real) => ({ xy, i, real, k: 0, nace: t + .05 + (i * .618 % 1) * .7, on: 0, onM: 0, err: 0, errM: 0, pis: 0, pisM: 0, pul: 0, tam: .013, tamM: .013, fondo: real ? 1 : tamSenuelo, base: tamSenuelo, sem: (i * .37 + (real ? 0 : .2)) % 1 });
      E.P = [...estrellas.map((p, i) => uno(p, i, true)), ...senuelos.map((p, i) => uno(p, i, false))]; E.reales = estrellas.length; E.tramos = []; E.paso = 0; E.hecha = false; E.figM = 0; E.dedo = null; E.va = hecha ? t - E.final - 1 : 1e9;
      const seguir = tex => { if (puesto === id) { E.tex?.forEach(x => x.dispose()); E.tex = tex; [E.fig.material.uniforms.tArte.value, E.fig.material.uniforms.tCapas.value] = tex; } else tex.forEach(x => x.dispose()); };
      if (puesto !== id) { puesto = id; E.figK = 0; E.tex?.forEach(x => x.dispose()); E.tex = null; if (personaje?.imagen) Promise.all([textura(personaje.imagen), texturaCapas(`imagenes/carta3d/${personaje.id}-capas.webp`)]).then(seguir).catch(() => {}); }
    },
    // lo que se ve ahora: cuántas van, cuál falló, si hay pista, cuál es la más grande
    muestra({ paso, error, pista, grande, completa }) {
      E.paso = paso; E.hecha = completa; E.figM = completa ? 1 : 0;
      for (const p of E.P) { p.onM = p.real && p.i < paso ? 1 : 0; p.errM = error === (p.real ? 'e' : 'd') + p.i ? 1 : 0; p.pisM = pista && p.real && p.i === paso ? 1 : 0; p.tamM = p.real ? (p.i === grande ? .0185 : .0125) : .0095; if (!p.real) p.fondo = completa ? .35 : p.base; }
    },
    toca(i) { const p = E.P.find(x => x.real && x.i === i); if (!p) return; p.pul = 1; const j = E.is++ % 3; E.soplos[j].position.set(...E.punto(p.xy), 0); E.t0[j] = v.t; },
    dedo(x, y) { E.dedo = x == null ? null : [x, y]; },
    completa(alEstallar) { E.va = M.reducido ? v.t - E.final : v.t; E.choque = alEstallar; return new Promise(ok => { E.fin = ok; }); },
    salta() { if (E.fin) E.va = Math.min(E.va, v.t - E.final); },
    calma() { E.va = 1e9; },
    prueba: v,
  };
}
