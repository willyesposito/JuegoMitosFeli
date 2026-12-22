// Entradas doradas de la mitología romana
import { Dorada, T, G, mezcla, suave, SU, TAU, junta, salto, bruma, polvareda, disco, piedra } from './doradas.js';
import { RUIDO } from './motor.js';
import { MEZCLA, LUZ, Particulas } from './efectos.js';
import { Cinta, Hojas, Rocas, Ave, Trazo, mundo } from './efectos-dorados.js';
import { nave } from './formas.js';

const ORO = [2.4, 1.5, .5];

/* Las hojas donde la Sibila escribe sus versos. Van de los renglones ordenados al remolino y de ahí a formar la carta.
   uEsc: cuánto está escrito · uVu: cuánto las llevó la brisa · uJu: cuánto se juntaron en la carta */
const FI = 5, CO = 8;
class Versos extends T.Mesh {
  constructor(an) {
    const g = new T.InstancedBufferGeometry, p = new T.PlaneGeometry(2, 2, 3, 4), n = FI * CO, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([i % CO, Math.floor(i / CO), i / n, (Math.sin(i * 127.1 + 3) * 43758.5 % 1 + 1) % 1], i * 4);
    g.setIndex(p.index); g.setAttribute('position', p.attributes.position); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: RUIDO + `attribute vec4 aA;uniform float uVu,uJu,uGiro,uPaso;varying vec2 vQ;varying vec3 vN,vW;varying vec4 vA;
      mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
      void main(){vQ=position.xy;vA=aA;float h=aA.w,v=smoothstep(0.,1.,clamp(uVu*1.6-(1.-aA.x/${CO - 1}.)*.45-h*.15,0.,1.)),j=smoothstep(0.,1.,clamp(uJu*1.4-h*.4,0.,1.));
        vec3 o=vec3((aA.x+mod(aA.y,2.)*.5-.25-${((CO - 1) / 2).toFixed(1)})*uPaso,(${((FI - 1) / 2).toFixed(1)}-aA.y)*.50+.12+sin(aA.x*1.3+aA.y*2.)*.045,h*.2);
        float a=h*6.28318+uGiro*(.8+.4*fract(h*7.)),r=1.15+.75*fract(h*13.)+(1.-v)*.4;vec3 w=vec3(cos(a)*r,(fract(h*5.)-.5)*3.1+sin(uT*1.4+h*20.)*.18+.05,sin(a)*r*.75);
        vec3 f=vec3((aA.x+(mod(aA.y,2.)-.5)*.5-${((CO - 1) / 2).toFixed(1)})*.262,(${((FI - 1) / 2).toFixed(1)}-aA.y)*.53,.06+h*.10);vec3 q=mix(mix(o,w,v),f,j);
        float e=v*(1.-j);mat3 R=ry(e*(uGiro*1.7+h*9.))*rx(e*(uT*2.1+h*17.))*rz((h-.5)*mix(.22,1.6,max(v*(1.-j),j*.75))+sin(uT*1.1+h*30.)*.03);
        vec3 l=vec3(position.x*.44,position.y,.22*position.x*position.x-.16*position.y*position.y)*mix(.235,.46,j);vN=R*normalize(vec3(-.6*position.x,.36*position.y,1.));vec4 W=modelMatrix*vec4(q+R*l,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      fragmentShader: RUIDO + `uniform float uK,uEsc,uLuz;varying vec2 vQ;varying vec3 vN,vW;varying vec4 vA;void main(){vec2 q=vQ;float w=.95*pow(max(0.,1.-q.y*q.y),.70)*(1.-.22*q.y);if(abs(q.x)>w||uK<.01)discard;
        float n=.5+.5*sin((q.y*3.-abs(q.x)*2.)*8.);vec3 n3=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n3,v)<0.)n3=-n3;
        vec3 c=mix(vec3(.50,.33,.15),vec3(.40,.25,.44),smoothstep(.45,.55,fract(vA.w*7.)))*(.62+.22*n)*(.75+.5*fb(q*.4+vA.w*3.));c*=.30+.62*max(0.,dot(n3,normalize(vec3(-.3,.6,.7))));c+=vec3(.75,.5,.25)*exp(-abs(q.x)*22.)*.25;
        float es=clamp((uEsc-vA.z*.8)*5.,0.,1.);vec2 g=vec2(q.x*3.4+.1*sin(q.y*9.),q.y*3.4);float fi=floor(g.y),co=floor(g.x*1.6+fi*.4);vec2 u=vec2(fract(g.x*1.6+fi*.4),fract(g.y));float z=hash(vec2(co,fi)+floor(vA.zw*40.)),z2=hash(vec2(fi,co)+3.);
        float le=max(max(smoothstep(.085,.045,abs(u.x-.3-.12*(u.y-.5)))*step(.25,z),smoothstep(.095,.05,abs(u.y-.25-.45*z2-.2*(u.x-.5)*(z-.5)))*step(.12,u.x)*step(u.x,.82)),smoothstep(.085,.045,abs(u.x-.70+.14*(u.y-.5)))*step(.5,z2))*step(.12,u.y)*step(u.y,.80)*step(abs(q.x),w*.72)*step(abs(q.y),.66);
        float av=(.72-q.y)/1.44;le*=step(av,es);float pu=exp(-abs(av-es)*16.)*step(.01,es)*step(es,.99);c+=vec3(2.1,1.25,.45)*le*(.62+uLuz*.25+pu*2.)+vec3(1.1,.62,.9)*uLuz*(exp(-abs(q.x)*9.)*.22+.05)+vec3(1.4,.8,.3)*pu*.35;c+=vec3(.6,.35,1.)*pow(1.-abs(dot(n3,v)),2.)*.35;gl_FragColor=vec4(c*uK,uK);}`,
      uniforms: { uT: G.uT, uN: G.uN, uVu: { value: 0 }, uJu: { value: 0 }, uGiro: { value: 0 }, uPaso: { value: Math.min(.42, an * .92 / CO) }, uEsc: { value: 0 }, uLuz: { value: 0 }, uK: { value: 1 } }, ...MEZCLA, depthWrite: true }));
    this.frustumCulled = false; this.renderOrder = 14; this.u = this.material.uniforms;
  }
}

/* La Sibila de Cumas: en la cueva, los versos se escriben solos en las hojas, ordenadas en renglones. Alguien abre, entra la brisa
   y vuelan (Eneida, libro III). Esta vez las hojas se juntan y forman la carta. */
class Sibila extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [1.35, .80, 2.2], T: 4.1, humo: false, fondo: mundo({ suelo: 'piedra', horizonte: [.10, .09, .17], alto: [.05, .05, .11], piso: [.10, .085, .12], luz: [1.2, .8, 1.7],
      masCielo: `{vec2 b=s-vec2(0.,.12);float q=length(b*vec2(${M.vertical ? '3.1,1.75' : '1.25,1.95'}))+(fb(s*.9+3.)-.5)*.30+(fb(s*3.1)-.5)*.10;float ro=smoothstep(.40,.47,q);c+=vec3(.55,.60,.95)*exp(-dot(b,b)*5.)*(.10+uA*.62);vec2 g=vec2(s.x*2.2+fb(s*1.3)*.5,s.y*1.5);float x=fb(g)*.6+fb(g*2.6)*.4,y=fb(g+vec2(.03,-.04))*.6+fb(g*2.6+vec2(.05,-.06))*.4;vec3 r=mix(vec3(.018,.015,.030),vec3(.21,.16,.22),clamp((x-y)*3.4+.32,0.,1.))*(.4+x)*smoothstep(-.02,.16,h);r+=vec3(.75,.62,1.05)*exp(-max(q-.42,0.)*13.)*(.08+uA*.42)*(.4+x);r+=uGc*uG*.05*x;c=mix(c,r,ro);}` }) });
    const { esc, tl, s, Tc } = this; this.ver = new Versos(M.anchoVista); this.cintas = [0, 1].map(i => new Cinta({ tipo: 'alma', largo: .30, gr: .026, f: i * 2.3, esp: [i * Math.PI, 12, 1.6, 0], y: i ? [1.6, -1.3] : [-1.5, 1.6], c0: [1.5, .9, 2.6], c1: [.30, .10, .75] }));
    // la brisa: polvo que cruza la cueva
    this.brisa = new Particulas({ tipo: 'chispa', n: 300, semilla: 13, orden: 20, gen: r => ({ p: [3 + r() * 2.5, (r() - .5) * 3.6, (r() - .6) * 2.4], v: [-4 - r() * 4, (r() - .5) * .8, .3], t0: 1.95 + r() * .9, vida: .7 + r() * .9, tam: .005 + r() * .009 }), arr: .25, turb: 1.4, estira: .035, c0: [1.1, .8, 1.7], c1: [1.6, 1.1, .6] });
    this.vuelan = new Hojas({ forma: 'hoja', n: 70, semilla: 8, asp: .42, vuelta: 2.2, gen: r => { const x = (r() - .5) * 2.1, y = (r() - .5) * 2.8, a = Math.atan2(y, x), v = 1 + r() * 2.8; return { p: [x, y, .12], v: [Math.cos(a) * v, Math.sin(a) * v + .5, .4 + r() * 1.6], t0: this.Tr - .02 + r() * .08, vida: 2.5 + r() * 3, tam: .10 + r() * .08 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.3, c0: [.52, .34, .15], c1: [.42, .25, .50], focoC: [1.3, .9, 1.8] });
    esc.add(this.ver, ...this.cintas, this.brisa, this.vuelan, junta([1.35, .8, 2.2], Tc - 1.3, 1, { meta: [0, .05, 0] }), bruma([.24, .20, .34], { k: .26 }));
    Object.assign(s, { ver: 0, esc: 0, vu: 0, ju: 0, giro: 0, luzV: 0, ci: 0, kv: 1, g: .25, camZ: .98, camY: .18 });
    tl.to(s, { esc: 1, duration: 1.5, ease: 'none' }, .2).to(s, { a: 1, duration: .5, ease: 'power2.out' }, 1.85).to(s, { vu: 1, duration: 1.0, ease: 'sine.in' }, 1.95).to(s, { giro: 9.5, duration: 2.1, ease: 'sine.inOut' }, 1.95).to(s, { ci: 1.3, duration: 2.1, ease: 'none' }, 2.1).to(s, { a: .35, duration: .8 }, 3)
      .to(s, { camZ: 1.06, duration: 1.6, ease: 'sine.inOut' }, 1.9).to(s, { ju: 1, duration: .95, ease: 'power2.inOut' }, Tc - 1.0).to(s, { luzV: 2.6, g: 1.2, duration: .5, ease: 'power2.in' }, Tc - .5).set(s, { ver: 1, kv: 0 }, Tc).to(s, { g: .55, duration: 1.4 }, Tc + .3);
    this.golpe(1.95, { flash: .06, temblor: .25, onda: 0, zoom: 0, expo: 1.08 }); this.remate({ golpe: { flash: .22 } });
  }
  vive(t) {
    const s = this.s, u = this.ver.u; u.uEsc.value = s.esc; u.uVu.value = s.vu; u.uJu.value = s.ju; u.uGiro.value = s.giro; u.uLuz.value = s.luzV; u.uK.value = Math.min(1, t / .5) * s.kv; this.ver.visible = s.kv > .5;
    this.cintas.forEach(x => { x.material.uniforms.uCab.value = s.ci; x.visible = s.ci > .01 && s.ci < 1.29; });
  }
}

/* Eneas: Troya arde a lo lejos. Una estrella cruza el cielo y marca el camino; la flota la sigue y amanece. */
class Eneas extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [2.2, 1.35, .6], T: 4.2, humo: false, luzD: [0, .2, .8], fondo: mundo({ suelo: 'agua', horizonte: [.10, .06, .10], alto: [.012, .012, .045], piso: [.010, .030, .05], luz: [1.6, .95, .45], estrellas: .05, nubes: { c0: [.035, .02, .04], c1: [.26, .13, .13], k: .7, de: .45 }, lejos: 14, niebla: .05, masCielo: `{
      c+=(vec3(1.10,.62,.26)*exp(-h*4.2)+vec3(.34,.22,.28)*exp(-h*1.4))*uB*.85;
      float k=1.+uB*1.1,x=s.x*k,y=h*k;float id=floor(x*13.),fx=fract(x*13.)-.5,hh=fract(sin(id*71.3+3.)*43.7);
      float mu=.034+.022*smoothstep(.30,.05,abs(x+.04))+.006*step(.45,fract(x*85.));mu+=step(abs(fx),.17+.13*hh)*(.014+.050*hh*smoothstep(.55,.1,abs(x)));mu=max(mu*smoothstep(.85,.40,abs(x)),.016+.012*fb(vec2(x*2.,.3)));
      float f1=fb(vec2(x*1.6,y*1.3-uT*.16)),f2=fb(vec2(x*4.+.3,y*2.6-uT*.34));float fu=smoothstep(.70,.0,abs(x))*uA,mb=.030+.030*smoothstep(.45,.0,abs(x+.04));
      c+=vec3(1.5,.42,.09)*exp(-y*11.)*(.35+f1*1.1)*fu;float ll=smoothstep(.09,.0,y-mb-(f2-.40)*.17*smoothstep(.60,.1,abs(x)))*smoothstep(.30,.10,y);c+=vec3(2.0,.72,.14)*ll*ll*(.3+f2)*fu;
      c=mix(c,vec3(.030,.018,.028)+vec3(.35,.10,.02)*uA*.25*f1,smoothstep(mu+.003,mu-.001,y)*smoothstep(-.10,.0,y));}` }) });
    const { esc, tl, s, Tc } = this;
    this.flota = [[-1, 1.0, 0, 1.25], [1, .95, .55, 1.1], [-1, 2.3, .9, .95]].map(([l, sep, t0, e]) => { const m = piedra(nave(), { lp: [1.3, .8, .2], lc: [1.9, 1.3, .8], k: 1.1 }); m.material.side = T.DoubleSide; m.material.uniforms.uLuna.value = .3; m.scale.setScalar(e * 1.25); m.lado = l; m.sep = sep; m.t0 = t0; esc.add(m); return m; });
    // la estrella que vio Anquises: cruza el cielo y deja un surco de luz hacia el monte Ida
    const W = this.an, A = [W * .42 + .6, 3.6, -7], B = [-W * .12, 1.0, -9], pasa = k => [mezcla(A[0], B[0], k), mezcla(A[1], B[1], k * k * .35 + k * .65), mezcla(A[2], B[2], k)]; this.pasa = pasa;
    this.surco = new Trazo({ lineas: [Array.from({ length: 24 }, (_, i) => pasa(i / 23))], an: .085, c: [2.2, 1.9, 1.5], orden: 5 });
    this.astro = disco(`void main(){float r=length(vP);float a=atan(vP.y,vP.x);float ra=pow(abs(cos(a*2.)),40.)*exp(-r*4.5)+pow(abs(cos(a*2.+.785)),60.)*exp(-r*8.)*.5;gl_FragColor=vec4((vec3(2.6,2.3,1.8)*(exp(-r*26.)*2.+ra)+vec3(1.4,.9,.45)*exp(-r*7.)*.55)*uK*smoothstep(1.,.7,r),0.);}`, {}, 1.3, 6);
    esc.add(this.surco, this.astro, bruma([.34, .20, .20], { k: .13, z0: -5, z1: -1 }), new Particulas({ tipo: 'brasa', n: 240, semilla: 21, orden: 7, gen: r => ({ p: [(r() - .5) * 5, SU + .1 + r() * .5, -7 + r() * 3], v: [(r() - .5) * .5, .5 + r() * 1.2, .2 + r() * .6], t0: r() * 2.4, vida: 1.4 + r() * 1.4, tam: .012 + r() * .022 }), arr: .2, turb: .9, c0: [4, 1.7, .4], c1: [1.8, .4, .05] }),
      new Particulas({ tipo: 'chispa', n: 200, semilla: 4, orden: 6, gen: (r, q) => ({ p: pasa(q), v: [(r() - .5) * .3, -.1 - r() * .4, 0], t0: .75 + q * .75 + r() * .05, vida: .7 + r() * 1.3, tam: .010 + r() * .016 }), arr: .5, c0: [3.6, 3.1, 2.4], c1: [2, 1, .4] }), junta(ORO, Tc - 1.0, .7), salto('gota', Tc, { c0: [1.1, 1, .9], c1: [.30, .42, .50], v: 5, ancho: 2, n: 380, dura: .2 }));
    this.estelas = this.flota.map((m, i) => { const e = new Particulas({ tipo: 'gota', n: 130, semilla: 8 + i, orden: 19, gen: (r, q) => { const t = m.t0 + .9 + q * 2.6, p = this.rumbo(m, t); return { p: [p[0] + (r() - .5) * .3, SU + .02, p[2] + .5], v: [(r() - .5) * 1.8, .3 + r() * 1.1, -.4], t0: t, vida: .4 + r() * .5, tam: .006 + r() * .012 }; }, arr: .6, grav: [0, -2.8, 0], suelo: SU - .1, estira: .010, c0: [1.1, .95, .85], c1: [.35, .35, .42] }); esc.add(e); return e; });
    Object.assign(s, { ver: 0, su: 0, sk: 0, ak: 0, ap: 0, g: .1, a: 0, camY: .25, miraY: .05, camZ: .96, y: 1.3, z: -8, e: .2 });
    tl.to(s, { a: 1, duration: .7 }, .05).to(s, { ak: 1, duration: .15 }, .65).to(s, { ap: 1, su: 1.001, duration: .85, ease: 'power1.in' }, .75).to(s, { sk: 1, duration: .1 }, .75).to(s, { sk: 0, duration: 1.6 }, 1.75).to(s, { b: 1, duration: 2.0, ease: 'sine.inOut' }, 2.0).to(s, { a: .25, duration: 2.0 }, 2.2)
      .to(s, { ap: 2, ak: 1.5, duration: 1.4, ease: 'sine.inOut' }, 1.9).to(s, { camZ: 1.05, miraY: -.12, duration: 2.8, ease: 'sine.inOut' }, 1).to(s, { g: 1, duration: 1.0, ease: 'power2.in' }, Tc - 1.0)
      .set(s, { ver: 1 }, Tc - .7).to(s, { y: 0, z: 0, e: 1, duration: .7, ease: 'power2.in' }, Tc - .7).to(s, { ak: 0, duration: .4 }, Tc - .5).to(s, { g: .45, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .14, temblor: .45 } });
  }
  rumbo(m, t) { const k = Math.max(0, (t - m.t0 - .2) / 3.5), z = mezcla(-11, 2.4, k); return [m.lado * m.sep * mezcla(.45, Math.max(.62, this.an * .30), suave(k)), SU + .10 + Math.sin(t * 2.1 + m.t0 * 4) * .05, z]; }
  vive(t) { const s = this.s, k = s.ap; for (const m of this.flota) { const p = this.rumbo(m, t); m.position.set(...p); m.rotation.set(Math.sin(t * 2 + m.t0) * .07, -Math.PI / 2 + m.lado * .22, Math.sin(t * 1.7 + m.sep) * .05); m.visible = t > m.t0 && p[2] < 2.3; } this.surco.u.uCab.value = s.su; this.surco.u.uK.value = s.sk * .8; const P = k <= 1 ? this.pasa(k) : (q => [mezcla(this.pasa(1)[0], 0, q), mezcla(this.pasa(1)[1], 1.7, q), -8.5])(suave(k - 1)); this.astro.position.set(...P); this.astro.material.uniforms.uK.value = s.ak; this.astro.scale.setScalar(k > 1 ? 1.3 + (k - 1) * 1.6 : 1.3); }
}

/* Rómulo y Remo: la loba y los dos chicos, dibujados en luz. Después, el surco que marca la ciudad, y del surco suben las murallas. */
const LOBA = [
  [[1.36, .3], [1.33, .37], [1.22, .42], [1.12, .47], [1.06, .56], [1, .62]], [[1, .62], [1.01, .78], [.96, .86], [.9, .76], [.86, .64]], [[.9, .7], [.84, .84], [.78, .8], [.75, .66]], [[.75, .66], [.64, .62], [.5, .6], [.34, .55], [.12, .49], [-.14, .47], [-.4, .49], [-.62, .49], [-.8, .42], [-.9, .3]], // contorno: nariz, orejas, lomo y cola
  [[-.88, .34], [-1.02, .26], [-1.13, .08], [-1.2, -.16], [-1.3, -.4], [-1.28, -.52], [-1.14, -.44], [-1.03, -.24], [-.97, -.02], [-.93, .12]], [[-.92, .16], [-.96, -.04], [-.9, -.18], [-.95, -.32], [-1, -.44], [-.95, -.6], [-.92, -.76], [-.93, -.86], [-.72, -.86], [-.74, -.78], [-.8, -.74], [-.8, -.58], [-.82, -.42], [-.72, -.28], [-.56, -.16], [-.46, 0], [-.44, .14]], [[-.66, -.24], [-.7, -.4], [-.64, -.58], [-.62, -.76], [-.62, -.84], [-.44, -.84], [-.47, -.75], [-.52, -.7], [-.52, -.54], [-.5, -.38], [-.4, -.2], [-.34, -.08]], [[-.48, -.06], [-.3, -.08], [-.08, -.1], [.14, -.14], [.3, -.17]], [[.26, .16], [.24, -.02], [.32, -.2], [.35, -.4], [.35, -.6], [.35, -.78], [.34, -.86], [.56, -.86], [.54, -.78], [.48, -.74], [.49, -.56], [.51, -.38], [.56, -.2], [.62, -.04]], // las cuatro patas y la panza
  [[.56, -.24], [.6, -.42], [.61, -.6], [.61, -.76], [.61, -.84], [.82, -.84], [.8, -.76], [.74, -.72], [.74, -.56], [.75, -.38], [.76, -.2], [.8, -.04]], [[.6, -.18], [.72, -.1], [.8, .02], [.84, .14], [.92, .22], [1.04, .22], [1.16, .21], [1.28, .22], [1.34, .26], [1.36, .3]], [[1.32, .27], [1.22, .29], [1.12, .29], [1.06, .32]], // pecho, garganta, boca y ojo
  [[1.02, .5], [1.07, .47], [1.12, .475]], [[.72, .54], [.64, .4], [.68, .28]], [[.58, .5], [.5, .34], [.54, .2]], [[.8, .36], [.74, .22], [.76, .1]], [[.44, .46], [.38, .34], [.4, .24]], [[-.62, .36], [-.52, .26], [-.5, .14]], [[.02, .36], [-.06, .3], [-.16, .3]], [[-.22, .36], [-.3, .3], [-.4, .3]], [[-1.06, .08], [-1.12, -.12], [-1.2, -.34]]]; // el pelaje
class RomuloRemo extends Dorada {
  constructor(M, c) {
    const T0 = 4.25;
    super(M, c, { L: [2.3, 1.25, .5], T: T0, fino: true, fondo: mundo({ suelo: 'piedra', horizonte: [.16, .10, .12], alto: [.022, .020, .06], piso: [.13, .12, .07], luz: [1.7, .95, .40], estrellas: .05, nubes: { c0: [.05, .03, .06], c1: [.42, .24, .20], k: .65, de: .46 }, lejos: 7, niebla: .12, masCielo: `c+=(vec3(.78,.38,.18)*exp(-h*4.2)+vec3(.24,.14,.22)*exp(-h*1.5))*uA;{float x=s.x;float col=.030+.050*exp(-pow((x+.30)*5.,2.))+.062*exp(-pow((x-.05)*6.,2.))+.045*exp(-pow((x-.42)*5.5,2.))+.040*exp(-pow((x+.75)*4.,2.))+.05*exp(-pow((x-.85)*4.,2.))+.006*fb(vec2(x*4.,.2));c=mix(c,vec3(.050,.040,.050)+vec3(.15,.085,.05)*uA,smoothstep(col+.004,col-.002,h));}`,
      masPiso: `{float pa=fb(q*.45)*.5+fb(q*1.7)*.5;c=c*.55+mix(vec3(.030,.038,.014),vec3(.15,.15,.055),smoothstep(.3,.75,pa))*(.7+uA*1.5+uG*.7*exp(-r0*.6));}` }) });
    const { esc, tl, s, Tc } = this, R = this.R = Math.min(1.75, this.an * .44), e = this.lE = Math.min(1.2, this.an * .345);
    this.loba = new Trazo({ lineas: LOBA.map(l => l.map(p => [p[0] * e, p[1] * e, 0])), an: .042, c: [2.3, 1.35, .55], orden: 12, suave: 40 }); this.loba.position.set(0, .35, -.2);
    const lu = c => disco(`uniform vec3 uC;void main(){float r=length(vP);gl_FragColor=vec4(uC*uK*(exp(-r*22.)*2.2+exp(-r*6.)*.5)*smoothstep(1.,.7,r),0.);}`, { uC: { value: new T.Vector3(...c) } }, .55, 13); this.ge = [lu([2.6, 1.6, .6]), lu([1.7, 1.7, 2.2])];
    const cir = q => { const a = Math.PI / 2 - q * TAU; return [Math.cos(a) * R, SU + .03, Math.sin(a) * R * .92]; }; this.cir = cir; const n = 90, P = Array.from({ length: n + 1 }, (_, i) => cir(i / n)); const t1 = 2.05, d1 = 1.35; this.t1 = t1; this.d1 = d1;
    this.surco = new Trazo({ lineas: [P], an: .085, c: [3.0, 1.45, .42], piso: true, orden: 6 });
    // la muralla: una cortina redonda de luz con almenas
    const g = new T.CylinderGeometry(R, R, 1, 96, 1, true); g.translate(0, .5, 0); g.scale(1, 1, .92); this.muro = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, ...LUZ, depthTest: false, uniforms: { uT: G.uT, uN: G.uN, uH: { value: 0 }, uK: { value: 1 } }, vertexShader: `varying vec2 vQ;varying float vZ;uniform float uH;void main(){vQ=uv;vZ=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,position.y*uH*1.25,position.z,1.);}`,
      fragmentShader: RUIDO + `varying vec2 vQ;varying float vZ;uniform float uK,uH;void main(){float x=vQ.x*44.;float al=step(.5,fract(x));float to=mix(.80,1.,al);if(vQ.y>to)discard;float y=vQ.y;vec2 b=vec2(x*1.,y*9.);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float ju=smoothstep(.40,.48,max(f.x,f.y));float bo=smoothstep(.07,.0,to-y)+smoothstep(.06,.0,abs(fract(x)*.5-.25)*.5)*step(.80,y)*.0;float n=fb(vec2(vQ.x*5.,y*.5-uT*.10));vec3 c=vec3(1.9,.95,.34)*(ju*.32+.10+n*.22)*(1.-y*.45)+vec3(2.4,1.5,.65)*bo*.8+vec3(2.2,.9,.25)*exp(-y*9.)*.8;gl_FragColor=vec4(c*uK*(vZ>0.?.38:.8)*smoothstep(0.,.1,uH),0.);}` })); this.muro.position.y = SU + .03; this.muro.frustumCulled = false; this.muro.renderOrder = 5;
    this.buitres = Array.from({ length: 12 }, (_, i) => { const a = new Ave({ c: [.05, .035, .035], c2: [.16, .11, .09], brillo: [1.0, .5, .25], pico: [.3, .2, .1], tam: .34, largo: 1.35, ancho: .50, cola: .40, picoL: .12 }); esc.add(a); return a; });
    esc.add(this.loba, ...this.ge, this.surco, this.muro, bruma([.36, .25, .20], { k: .22 }), junta(ORO, Tc - .9, .6),
      new Rocas({ n: 110, semilla: 6, gen: (r, q) => { const p = cir(q ?? r()), a = Math.atan2(p[2], p[0]); return { p: [p[0], SU + .03, p[2]], v: [-Math.cos(a) * (.4 + r() * .9), 1 + r() * 1.7, -Math.sin(a) * (.4 + r() * .9)], t0: t1 + (q ?? r()) * d1, vida: 1.1 + r() * 1.2, tam: .010 + r() * r() * .040 }; }, arr: .35, grav: [0, -7, 0], suelo: SU + .02, foco: [0, -1, 0], focoC: [1.2, .6, .2] }),
      new Particulas({ tipo: 'brasa', n: 300, semilla: 3, orden: 8, gen: (r, q) => ({ p: cir(q), v: [(r() - .5) * .6, .4 + r() * 1.2, (r() - .5) * .6], t0: t1 + q * d1 + r() * .05, vida: .6 + r() * 1.0, tam: .010 + r() * .018 }), arr: 1, turb: .5, c0: [4, 2.1, .6], c1: [1.8, .6, .1] }), polvareda(Tc - .55, [.50, .38, .26], { k: .5, v: 2.2 }));
    Object.assign(s, { ver: 0, lo: 0, lk: 1, gk: 0, gp: 0, hi: 0, mu: 0, mk: 1, g: .15, camY: .25, miraY: .15, camZ: .97, y: -3.35, ry: -Math.PI });
    tl.to(s, { lo: 1.001, duration: 1.35, ease: 'power1.inOut' }, .15).to(s, { gk: 1, duration: .5 }, 1.05).to(s, { lk: 0, duration: .6 }, 1.75).to(s, { gp: 1, duration: .45, ease: 'power2.in' }, 1.62).to(s, { a: 1, duration: 2.6, ease: 'sine.inOut' }, 1.0).to(s, { hi: 1.001, duration: d1, ease: 'none' }, t1).to(s, { camY: 1.9, miraY: -.42, camZ: 1.05, duration: 1.2, ease: 'sine.inOut' }, 1.6).to(s, { camY: .5, miraY: -.14, camZ: 1.05, duration: 1.1, ease: 'sine.inOut' }, Tc - 1.0)
      .to(s, { mu: 1, duration: .75, ease: 'back.out(1.5)' }, t1 + d1).to(s, { g: 1.2, duration: .7, ease: 'power2.in' }, Tc - .8).set(s, { ver: 1 }, Tc - .75).to(s, { y: 0, duration: .75, ease: 'power3.out' }, Tc - .75).to(s, { ry: 0, duration: .85, ease: 'power2.out' }, Tc - .75).to(s, { gp: 2, duration: .7, ease: 'power2.out' }, Tc - .7).to(s, { g: .5, mk: .55, duration: 1.4 }, Tc + .3);
    this.golpe(t1 + d1, { flash: .05, temblor: .6, onda: .02, zoom: 0, expo: 1.08 }); this.remate({ golpe: { flash: .16, temblor: .4 } });
  }
  vive(t) {
    const s = this.s, e = this.lE; this.loba.u.uCab.value = s.lo; this.loba.u.uK.value = s.lk * .85; this.surco.u.uCab.value = s.hi; this.muro.material.uniforms.uH.value = s.mu; this.muro.material.uniforms.uK.value = s.mk; this.muro.visible = s.mu > .001; this.carta.u.uCorte.value = s.y < -.33 ? SU : -99; this.halo.u.uCorte.value = this.carta.u.uCorte.value;
    // los mellizos: dos luces bajo la loba. Una baja a trazar el surco; al final quedan una a cada lado
    this.ge.forEach((m, i) => { const L = i ? 1 : -1, a = [(-.22 + i * .26) * e, .35 - .52 * e + Math.sin(t * 3 + i * 2) * .02, 0], b = i ? [0, SU + .12, 0] : this.cir(Math.min(1, Math.max(0, s.hi))), c = [L * (this.R + .02), -.2 + Math.sin(t * 1.4 + i * 3) * .12, .1], k = Math.min(1, s.gp), q = Math.max(0, s.gp - 1); m.position.set(...[0, 1, 2].map(j => mezcla(mezcla(a[j], b[j], k), c[j], q) + (j === 1 ? Math.sin(q * Math.PI) * .5 : 0))); m.material.uniforms.uK.value = s.gk * mezcla(1, .55, s.zona); });
    this.buitres.forEach((A, i) => { const t0 = 1.5 + (i % 6) * .10 + (i > 5 ? .3 : 0), k = (t - t0) / 3.2; A.visible = k > 0 && k < 1; if (A.visible) A.sigue(x => { const q = (x - t0) / 3.2, f = i % 6; return [mezcla(-this.an * .75 - 1.6, this.an * .75 + 2.2, q) + f * -.22, 1.0 + (i > 5 ? .42 : 0) + Math.sin(f * 2.4) * .20 + Math.sin(q * 3.1) * .55, -3.2 - f * .35 - (i > 5 ? .8 : 0)]; }, t, { bate: 5.5, incl: .25 }); });
  }
}

export default { sibila_cumas: Sibila, eneas: Eneas, romulo_remo: RomuloRemo };
