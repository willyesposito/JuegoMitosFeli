/* Lo que hace falta para los sobres del Oráculo: el sobre que se rasga, los hilos
   del destino en su huso y el telar donde se teje el tapiz de un héroe. Son
   piezas: las ubica y las mueve la cámara del templo (oraculo.js). */
import { T, G, RUIDO, textura, azar } from './motor.js';
import { AMBIENTE, METAL, AN, AL } from './carta.js';
import { Particulas, LUZ } from './efectos.js';
import { cil, toro, bola, caja, pieza, junta, materialPiedra, malla, resplandor } from './formas.js';

/* ---------- El sobre ---------- */

export const PA = 2.28, PL = 3.25; const CORTE = .872;
const V_SOBRE = RUIDO + `uniform float uRas,uParte,uLado;varying vec2 vU;varying vec3 vN,vW;
  vec3 forma(vec2 u){vec2 q=u*2.-1.;float cr=smoothstep(1.,.86,abs(q.y));float x=1.-pow(abs(q.x),3.2);float b=pow(max(x,0.),.62)*pow(cr,.7);float ar=(fb(u*vec2(.6,.8))-.5)*.10*cr+sin(u.y*230.)*.012*(1.-cr);
    vec3 p=vec3(q.x*${PA / 2},q.y*${PL / 2},(b*.20+ar*.55)*uLado+.004*uLado);p.x*=1.-.025*b;
    if(uParte>.5){float a=clamp((uRas-u.x)*2.2,0.,1.);a=a*a*(3.-2.*a);float y=p.y-${((CORTE * 2 - 1) * PL / 2).toFixed(4)};float g=a*1.15;p.y+=a*.10;p.z+=sin(g)*y+a*.10;p.y+=(cos(g)-1.)*y;p.x-=a*.05;}return p;}
  void main(){vU=uv;vec3 p=forma(uv),a=forma(uv+vec2(.012,0.)),b=forma(uv+vec2(0.,.009));vN=mat3(modelMatrix)*normalize(cross(a-p,b-p))*uLado;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const F_SOBRE = RUIDO + AMBIENTE + `uniform float uRas,uParte,uLado,uDentro,uFx;uniform sampler2D tD,tTxt;varying vec2 vU;varying vec3 vN,vW;
  float linea(float x){return ${CORTE.toFixed(3)}+(fb(vec2(x*1.3,.31))-.5)*.022+(hash(vec2(floor(x*90.),2.))-.5)*.0035;}
  void main(){float l=vU.y-linea(vU.x);float roto=step(vU.x,uRas);if(uParte>.5?l<0.:l>0.)discard;
    vec2 q=vU*2.-1.;float cr=smoothstep(.86,.875,abs(q.y));if(abs(q.y)>.985-.012*step(.5,fract(vU.x*44.)))discard;
    vec3 v=normalize(cameraPosition-vW),n=normalize(vN);vec2 un=vU*vec2(.8,1.1);float a=texture2D(uN,un).g,b=texture2D(uN,un+vec2(.008,0.)).g,c1=texture2D(uN,un+vec2(0.,.008)).g;n=normalize(n+vec3(a-b,a-c1,0.)*1.5*(1.-cr));
    vec2 ue=(vU-vec2(.5,.565))*vec2(${PA},${PL})/vec2(2.16,2.88)+.5;vec4 m=texture2D(tD,ue);float en=smoothstep(.70,.68,length((ue-.5)*vec2(.75,1.))*2.45);float me=smoothstep(.30,.40,m.b)*en*step(0.,uLado);
    vec2 g=m.rg*2.-1.;vec3 nm=normalize(n+vec3(g.x,-g.y,0.)*me*1.1);vec3 e=ambiente(reflect(-v,nm));
    vec3 tin=mix(vec3(.16,.09,.52),vec3(.50,.16,.62),smoothstep(-.2,1.1,vU.y+(vU.x-.5)*.35));vec3 c=tin*(.14+e*.95)+pow(dot(e,vec3(.33)),3.)*.10;
    c=mix(c,tin*.35+e*vec3(1.,.72,.32)*.75,cr*.85);float t=texture2D(tTxt,vec2(vU.x,(vU.y-.105)/.13)).r*step(.105,vU.y)*step(vU.y,.235)*step(0.,uLado);
    vec3 oro=e*vec3(1.,.70,.27)*(.35+.85*smoothstep(.36,1.,m.b))*1.15+vec3(.12,.06,.0);c=mix(c,oro,me);c=mix(c,e*vec3(1.,.74,.34)*1.1+vec3(.22,.13,.03),t);
    float bo=exp(-abs(l)*300.);c=mix(c,vec3(1.1,1.,.95),bo*roto*.9);c+=vec3(2.4,1.5,.6)*exp(-abs(l)*26.)*uDentro*roto*(uParte>.5?.5:1.);
    if(!gl_FrontFacing==(uLado>0.))c=vec3(.5,.42,.3)*.4+vec3(1.6,1.,.4)*uDentro*.7;gl_FragColor=vec4(c*uFx,1.);}`;

function letras() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 190; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 190); x.fillStyle = '#fff'; x.textAlign = 'center'; x.letterSpacing = '5px'; x.font = '800 76px Cinzel, serif'; x.fillText('MUNDO', 514, 82); x.fillText('DE MITOS', 514, 164);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t;
}
export class Sobre extends T.Group {
  constructor(dorso) {
    super(); const geo = new T.PlaneGeometry(1, 1, 40, 80);
    const u = this.u = { uT: G.uT, uN: G.uN, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, uRas: { value: -.1 }, uDentro: { value: 0 }, uFx: { value: 1 }, tD: { value: dorso }, tTxt: { value: letras() } };
    const cara = (lado, parte) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: V_SOBRE, fragmentShader: F_SOBRE, side: T.DoubleSide, transparent: true, blending: T.NoBlending, uniforms: { ...u, uLado: { value: lado }, uParte: { value: parte } } })); m.frustumCulled = false; m.renderOrder = lado > 0 ? 13 : 9; return m; };
    this.cuerpo = new T.Group; this.tira = new T.Group; this.cuerpo.add(cara(1, 0), cara(-1, 0)); this.tira.add(cara(1, 1), cara(-1, 1));
    // la luz que se escapa por el corte
    this.fuga = new T.Mesh(new T.PlaneGeometry(PA * 2.2, 3.4), new T.ShaderMaterial({ vertexShader: `varying vec2 vQ;void main(){vQ=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: RUIDO + `varying vec2 vQ;uniform float uRas,uK;void main(){float y=vQ.y;float x=(vQ.x-.5)*2.2/(1.+y*1.15)+.5;float ab=smoothstep(uRas+.02,uRas-.12,x)*smoothstep(-.02,.05,x);float n=texture2D(uN,vec2(x*.75+uT*.015,.3+uT*.01)).r*texture2D(uN,vec2(x*1.7-uT*.02,.8)).r*2.6;
      float k=ab*(pow(n,1.8)*exp(-y*2.6)*1.3+exp(-y*22.)*1.6)*smoothstep(1.,.6,y);gl_FragColor=vec4(vec3(1.5,1.0,.45)*k*uK,0.);}`, uniforms: { uT: G.uT, uN: G.uN, uRas: u.uRas, uK: { value: 0 } }, ...LUZ, depthTest: false }));
    this.fuga.renderOrder = 14; this.fuga.position.set(0, (CORTE - .5) * PL + 1.7, .02); this.cuerpo.add(this.fuga);
    this.chispas = new Particulas({ reloj: true, tipo: 'chispa', n: 260, semilla: 3, orden: 21, gen: (r, k) => ({ p: [(k - .5) * PA, (CORTE - .5) * PL + .05, .1], v: [(r() - .2) * 2.2, .8 + r() * 2.8, (r() - .2) * 1.8], t0: .3 + k * .7, vida: .35 + r() * .9, tam: .007 + r() * .011 }), arr: 1.5, grav: [0, -2.4, 0], turb: .5, estira: .018, c0: [4.5, 3.2, 1.5], c1: [2, .9, .2] });
    this.sale = new Particulas({ reloj: true, tipo: 'brasa', n: 260, semilla: 5, orden: 21, gen: r => { const a = -.9 + r() * 1.8, v = 1.2 + r() * 4.6; return { p: [(r() - .5) * 1.8, 1.0, 0], v: [Math.sin(a) * v, Math.cos(a) * v, (r() - .3) * 2.4], t0: 1.1 + r() * .3, vida: 1.1 + r() * 1.6, tam: .012 + r() * .026 }; }, arr: 1.6, grav: [0, -1.1, 0], turb: .9, c0: [3.6, 2.5, 1.1], c1: [2.2, 1.0, .3] });
    this.add(this.cuerpo, this.tira, this.chispas, this.sale);
  }
  // `b` es el estado que anima la línea de tiempo; `t`, los segundos desde que se rasga
  pone(b, t, fx) {
    this.u.uRas.value = b.ras; this.u.uDentro.value = b.dentro; this.u.uFx.value = fx; this.fuga.material.uniforms.uK.value = b.fuga;
    this.cuerpo.position.y = b.py; this.cuerpo.rotation.z = b.prz; this.tira.position.set(b.tx, b.ty, Math.max(0, b.tx) * .5); this.tira.rotation.z = b.tr; this.tira.visible = b.te > .01; this.tira.scale.setScalar(Math.max(.01, b.te));
    this.chispas.u.uT.value = this.sale.u.uT.value = t;
  }
}
export const cerrado = () => ({ ras: -.1, dentro: 0, fuga: 0, py: 0, prz: 0, tx: 0, ty: 0, tr: 0, te: 1 });
// rasgar, que la tira cortada vuele y se pierda, que salga la luz y que el sobre vacío caiga. Lo de adentro sale en SALE.
export const SALE = 1.35, FIN = 2.3;
export function rasga(tl, b) {
  return tl.to(b, { ras: 1.12, duration: .8, ease: 'none' }, .25).to(b, { dentro: .6, fuga: .5, duration: .5 }, .25)
    .to(b, { tx: 1.6, ty: 1.5, tr: -1.9, duration: .8, ease: 'power2.in' }, .92).to(b, { te: 0, duration: .5, ease: 'power2.in' }, 1.22).to(b, { fuga: .95, dentro: 1, duration: .3 }, .95)
    .to(b, { py: -9, prz: -.18, duration: .95, ease: 'power2.in' }, SALE).to(b, { fuga: 0, duration: .5 }, SALE + .25);
}

/* ---------- El hilo en su huso ---------- */

const TAU = Math.PI * 2, HEBRA = { plata: [.80, .86, .96], oro: [1, .70, .27] };
function huso(metal, enredado) {
  const r = azar(enredado ? 9 : 4), c = HEBRA[metal], L = [pieza(cil(.010, .017, 1.0, 10), { c: [.42, .25, .14], p: [0, .12, 0] }), pieza(cil(.15, .12, .045, 28), { c: [.46, .28, .20], p: [0, -.20, 0] }), pieza(toro(.135, .010, 28), { c, m: 1, p: [0, -.18, 0], r: [Math.PI / 2, 0, 0] }), pieza(bola(.022, 1), { c, m: 1, p: [0, .63, 0] })];
  const n = 26; for (let i = 0; i < n; i++) { const k = i / (n - 1); L.push(pieza(toro(.045 + .135 * Math.pow(Math.sin(k * Math.PI), .75), .0125, 30), { c: c.map(x => x * (.82 + r() * .3)), m: 1, p: [0, -.14 + k * .50, 0], r: [Math.PI / 2 + (i % 2 ? .24 : -.24) * (enredado ? 2 : 1), (r() - .5) * .5, 0] })); }
  const hebra = (P, g) => L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(v => new T.Vector3(...v))), 40, g, 6), { c, m: 1 }));
  hebra([[.12, .02, .12], [.24, -.06, .14], [.20, -.24, .10], [.30, -.34, .04], [.24, -.40, 0]], .0085);
  if (enredado) for (let i = 0; i < 6; i++) { const f = r() * TAU, P = []; for (let j = 0; j < 9; j++) { const a = f + j * (1.1 + r() * .9), q = .17 + r() * .15; P.push([Math.cos(a) * q, .10 + (r() - .5) * .62, Math.sin(a) * q]); } hebra(P, .0085); }
  return junta(L);
}
const husos = {};
export class Hilo extends T.Group {
  constructor(up) {
    super(); this.u = { ...up, uLp: { value: new T.Vector3(.2, -.5, .8) }, uK: { value: 1 }, uEsc: { value: 1 }, uFx: { value: 1 }, uLuna: { value: 1 } };
    this.cuerpo = malla(new T.BufferGeometry, materialPiedra(this.u)); this.cuerpo.scale.setScalar(2.55); this.cuerpo.position.y = -.3; this.cuerpo.renderOrder = 10;
    this.luz = resplandor([1, 1, 1], 3.6); this.luz.position.z = -.3; this.add(this.luz, this.cuerpo);
  }
  viste(metal, enredado) {
    const k = metal + (enredado ? '-e' : ''); if (this.que === k) return; this.que = k; this.metal = metal; this.enredado = enredado;
    this.cuerpo.geometry = husos[k] ??= huso(metal, enredado); this.luz.material.uniforms.uC.value.set(...(metal === 'oro' ? [2.3, 1.35, .42] : [.95, 1.25, 2.1]));
  }
  pone(esc, fx, t) { this.u.uEsc.value = esc * 2.55; this.u.uFx.value = fx * (this.enredado ? .55 : 1); this.luz.material.uniforms.uK.value = fx * (this.enredado ? .05 : .34 + .06 * Math.sin(t * 2.1)); }
}

/* ---------- El telar y su tapiz ----------
   La tela se teje de abajo hacia arriba con la ilustración del héroe, así la cara
   queda para el final. Mientras no está completa va teñida de su metal. */

const F_TELA = RUIDO + /* glsl */`
varying vec2 vU;varying vec3 vNo;uniform sampler2D tArte;uniform vec3 uM;uniform float uHasta,uTeje,uFx,uHay;
void main(){
  vec2 N=vec2(92.,122.),g=vU*N,ce=floor(g),f=fract(g),ct=(ce+.5)/N;
  float lejos=smoothstep(.45,1.1,max(fwidth(g.x),fwidth(g.y)));
  float borde=uHasta+(hash(vec2(ce.x,3.))-.5)*.022+(fb(vec2(ct.x*.7,.2))-.5)*.03;if(uHasta<=0.)borde=-1.;if(uHasta>=1.)borde=2.;
  float luz=.62+.5*max(0.,dot(normalize(vNo),normalize(vec3(-.35,.45,.8))));vec3 c;
  if(ct.y<borde){
    float par=mod(ce.x+ce.y,2.);float hz=sin(f.y*3.14159),vt=sin(f.x*3.14159);
    float re=mix(par>.5?.50+.62*hz*(.55+.45*vt):.34+.50*vt*(.5+.5*hz),.80,lejos);
    vec2 b=min(ct,1.-ct)*vec2(.75,1.);float d=min(b.x,b.y);
    vec2 q=(ct-.5)/.86+.5;vec3 a=texture2D(tArte,vec2(q.x,q.y),0.).rgb;float gr=dot(a,vec3(.3,.59,.11));
    c=mix(uM*(.12+1.45*pow(gr,.66)),a,.30+.70*step(1.,uHasta));c=mix(uM*.25,c,uHay);
    // la guarda del borde, en hilo de metal
    float gu=step(d,.052);float e=ct.x*.75<ct.y&&ct.x>.05&&ct.x<.95?ct.x*N.x:ct.y*N.y;float di=step(.5,fract((ce.x+ce.y)/8.))*.5+step(.5,fract((ce.x-ce.y)/8.))*.5;
    if(d<.052)c=mix(vec3(.10,.05,.17),uM*1.05,step(.25,di)*step(di,.75)*step(.010,d)*step(d,.044)+step(.044,d)*.8);
    c*=re*luz;c+=uM*pow(max(re-.62,0.),2.)*.7*(1.-lejos);
    c+=uM*2.6*exp(-(borde-vU.y)*70.)*uTeje;
  }else{
    float h=abs(f.x-.5);float al=mix(step(h,.17),1.,lejos);if(al<.5)discard;c=uM*(.20+.16*(1.-h*4.))*luz*mix(1.,.34,lejos);
    c+=uM*1.2*exp(-(vU.y-borde)*30.)*uTeje;
  }
  gl_FragColor=vec4(c*uFx,1.);}
`;
const V_TELA = RUIDO + `varying vec2 vU;varying vec3 vNo;void main(){vU=uv;vec3 p=position;float k=uv.y*(1.-uv.y)*4.;float a=uv.x*5.+uT*.7,b=uv.y*3.-uT*.45;p.z+=(sin(a)*.030+sin(b+uv.x*2.)*.035)*k;vNo=mat3(modelMatrix)*normalize(vec3(-cos(a)*.15*k,-cos(b)*.10*k,1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const TX = AN * 1.0, TY = AL * 1.0;
export class Tapiz extends T.Group {
  constructor(up) {
    super(); const M = [.36, .21, .13], O = METAL.oro, k = 1 / 3, X = TX / 2 + .13, Y = TY / 2 + .10, L = [];
    for (const s of [-1, 1]) {
      L.push(pieza(caja(.10 * k, (Y * 2 + .62) * k, .10 * k), { c: M, p: [s * X * k, .03, 0] }), pieza(bola(.085 * k, 2), { c: O, m: 1, p: [s * X * k, (Y + .39) * k, 0] }), pieza(cil(.062 * k, .062 * k, (X * 2 + .34) * k, 18), { c: M, p: [0, s * Y * k, .02 * k], r: [0, 0, Math.PI / 2] }));
      for (const q of [-1, 1]) L.push(pieza(toro(.075 * k, .020 * k, 24), { c: O, m: 1, p: [s * X * k, q * Y * k, .02 * k], r: [0, Math.PI / 2, 0] }), pieza(bola(.07 * k, 2), { c: O, m: 1, p: [s * (X + .19) * k, q * Y * k, .02 * k] }));
    }
    this.u = { ...up, uLp: { value: new T.Vector3(0, -.3, .7) }, uK: { value: .9 }, uEsc: { value: 1 }, uFx: { value: 1 }, uLuna: { value: 1 } };
    const marco = malla(junta(L), materialPiedra(this.u)); marco.scale.setScalar(3); marco.renderOrder = 10;
    this.ut = { uT: G.uT, uN: G.uN, tArte: { value: null }, uM: { value: new T.Vector3(1, 1, 1) }, uHasta: { value: 0 }, uTeje: { value: 0 }, uFx: { value: 1 }, uHay: { value: 0 } };
    const tela = malla(new T.PlaneGeometry(TX, TY + .12, 28, 36), new T.ShaderMaterial({ vertexShader: V_TELA, fragmentShader: F_TELA, uniforms: this.ut, side: T.DoubleSide })); tela.renderOrder = 11;
    this.chispas = new Particulas({ tipo: 'chispa', n: 120, semilla: 17, orden: 21, gen: r => ({ p: [(r() - .5) * TX, 0, .06], v: [(r() - .5) * 1.3, .3 + r() * 1.5, r() * 1.2], t0: -r() * 2, vida: .3 + r() * .7, tam: .006 + r() * .010 }), arr: 1.8, grav: [0, -1.2, 0], bucle: 1.1, turb: .5, estira: .018, c0: [1, 1, 1], c1: [1, 1, 1], k: 0 });
    this.add(marco, tela, this.chispas); this.meta = 0;
  }
  // `hasta`: cuánto está tejido, de 0 a 1
  async viste(p, metal, hasta) {
    this.meta = this.ut.uHasta.value = hasta; const m = METAL[metal]; this.ut.uM.value.set(...m); this.chispas.u.uC0.value.set(...m.map(x => x * 3.6)); this.chispas.u.uC1.value.set(...m.map(x => x * 1.3));
    if (this.idp === p.id) return; this.idp = p.id; this.ut.uHay.value = 0;
    try { const t = await textura(p.imagen); if (this.idp !== p.id) { t.dispose(); return; } this.ut.tArte.value?.dispose(); this.ut.tArte.value = t; this.ut.uHay.value = 1; } catch { /* sin ilustración: queda la tela de metal */ }
  }
  pone(esc, fx, dt, quieto) {
    const h = this.ut.uHasta, falta = this.meta - h.value, v = quieto ? 1 : dt * .17; h.value += Math.min(Math.max(0, falta), v);
    const teje = falta > .001 && !quieto ? 1 : 0; this.ut.uTeje.value += (teje - this.ut.uTeje.value) * Math.min(1, dt * 6); this.chispas.u.uK.value = this.ut.uTeje.value; this.chispas.visible = this.ut.uTeje.value > .02; this.chispas.position.y = (h.value - .5) * TY;
    this.u.uEsc.value = esc * 3; this.u.uFx.value = this.ut.uFx.value = fx; return falta <= .001;
  }
}
