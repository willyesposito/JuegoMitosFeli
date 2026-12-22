// Entradas doradas de la mitología griega
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, piedra } from './doradas.js';
import { RUIDO } from './motor.js';
import { MEZCLA, Particulas, Humo, Anillo } from './efectos.js';
import { Rayos, Rocas, Fragmentos, Cinta, Hojas, Ave, Trazo, mundo } from './efectos-dorados.js';
import { nave, isla, columna, mueve, junta as une } from './formas.js';

const ORO = [2.3, 1.45, .5], BLANCO = [2.4, 2.3, 2.1];
/* Zeus: las nubes del Olimpo se abren, su águila las cruza y tres rayos caen en el mismo punto. */
class Zeus extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.2, 1.7, .8], T: 3.5, fondo: mundo({ suelo: 'nubes', horizonte: [.42, .25, .25], alto: [.035, .045, .14], sube: .5, piso: [.13, .10, .19], piso2: [.86, .62, .50], nubes: { c0: [.10, .08, .17], c1: [.62, .46, .45], k: .92, de: .38 }, luz: [1.3, 1.15, .95], disco: { p: [.0, .10], c: [1.15, .72, .38], r: .0, halo: 4.2 }, lejos: 5, niebla: .22 }) });
    const { esc, tl, s, Tc } = this; this.rayos = new Rayos({ max: 1500, c: [3.2, 2.4, 1.1] }); this.agu = new Ave({ c: [.16, .10, .06], c2: [.55, .42, .26], brillo: [1.2, .85, .5], pico: [.9, .62, .15], tam: .72, largo: 1.55, ancho: .62, cola: .42, picoL: .10 });
    esc.add(this.rayos, this.agu, this.br = bruma([.7, .55, .5], { k: .36, z1: 1.4 }), junta(ORO, 1.9, 1.3, { meta: [0, .1, 0] })); this.leves.push(this.br);
    const Y = [0, .15, .1]; this.golpes = [[.5, .3, [-1.6, 4.6, -4.5], [-1.9, -.6, -4.5], .035, .7], [1.15, .3, [1.9, 4.8, -4.5], [1.5, -.5, -4.5], .035, .8], [1.8, .34, [.4, 5, -3], [.1, -.9, -3], .045, 1], [2.45, .3, [-2.4, 4.8, -.4], Y, .05, 1.1], [2.85, .3, [2.4, 4.8, -.4], Y, .055, 1.2], [Tc - .04, .55, [.1, 5.2, 0], Y, .095, 2], [Tc, .45, [-1.9, 4.8, -.6], [-.9, 1.2, -.2], .06, 1.4], [Tc + .03, .45, [1.9, 4.8, -.6], [.9, 1.2, -.2], .06, 1.4]];
    Object.assign(s, { ver: 0, g: .1, camY: .5, miraY: .55, camZ: 1.02, y: .1, ry: -Math.PI, e: .2 });
    tl.to(s, { miraY: -.1, camZ: 1.06, duration: 2.2, ease: 'sine.inOut' }, 1.2).to(s, { g: 1.2, duration: 1.2, ease: 'power2.in' }, Tc - 1.2).set(s, { ver: 1 }, Tc - .5).to(s, { e: 1, ry: 0, duration: .5, ease: 'power2.in' }, Tc - .5).to(s, { g: .7, duration: 1.4 }, Tc + .2);
    this.remate({ golpe: { flash: .16, temblor: 1.1 } });
  }
  vive(t) {
    const R = this.rayos; R.limpia(); let luz = 0; this.golpes.forEach(([t0, d, a, b, an, L], i) => { const k = (t - t0) / d; if (k < 0 || k > 1) return; const q = Math.floor((t - t0) / .05), r = azar(i * 91 + (q >> 1) * 7 + 3), ba = (1 - k) ** .8, br = ba * (q % 2 ? .75 : 1); R.traza(a, b, r, { amp: .16, an, br, ramas: 5 }); luz = Math.max(luz, L * ba * .8); /* el cielo no titila: solo la línea del rayo */ }); R.sube(); this.fondo.u.uR.value = luz;
    const A = this.agu, W = this.an; A.visible = t > .2 && t < 3.1; if (A.visible) A.sigue(x => { const k = (x - .2) / 2.7; return [mezcla(-W * .75 - 1, W * .7 + 1.2, k), .75 + Math.sin(k * 3.1) * .55, mezcla(-2.6, 1.0, k * k)]; }, t, { bate: 6 + 3 * Math.sin(t * 2) });
  }
}

/* Atenea: una grieta de luz, como cuando salió con su armadura de la cabeza de Zeus. Atrás se abre el escudo y vuelan hojas de olivo. */
class Atenea extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.0, 1.45, .62], T: 3.1, fondo: mundo({ suelo: 'piedra', horizonte: [.10, .09, .15], alto: [.02, .02, .05], piso: [.09, .08, .10], luz: [1.5, 1.05, .5], nubes: { c0: [.02, .02, .05], c1: [.15, .13, .19], k: .6 } }) });
    const { esc, tl, s, Tc } = this;
    this.gri = disco(`uniform float uA;void main(){vec2 p=vP;float y=abs(p.y);float n=(fb(vec2(p.y*.5,.3))-.5)*.16*(1.-uA*.6)+(fb(vec2(p.y*1.7,.7))-.5)*.05;float w=max(.001,uA*.34*pow(max(0.,1.-y/(.25+.75*min(1.,uA*2.5))),.8));float d=abs(p.x+n)-w;float k=smoothstep(.012,-.02,d)*1.5+exp(-max(d,0.)*22.)*.8+exp(-max(d,0.)*5.)*.22*uA;float bo=smoothstep(1.,.6,y)*smoothstep(1.,.6,abs(p.x));float ra=pow(fl(vec2(atan(p.x+n,p.y)*1.1,uT*.03)),3.)*3.*exp(-length(p)*2.2)*uA;gl_FragColor=vec4((vec3(1.7,1.15,.45)*(k+ra)+vec3(1.)*smoothstep(0.,-.05,d))*uK*bo,0.);}`, { uA: { value: 0 } }, 2.5, 3); this.gri.position.z = -.5;
    this.esc2 = disco(`uniform float uA;void main(){float r=length(vP),a=atan(vP.y,vP.x)/6.28318;float g=uT*.02;vec3 c=vec3(0.);float R=uA;
      float an=exp(-pow((r-.96*R)*60.,2.))*1.2+exp(-pow((r-.80*R)*70.,2.))+exp(-pow((r-.40*R)*70.,2.));float u=fract((a+g)*28.),v=(r/max(R,.01)-.82)/.12;float me=0.;if(v>0.&&v<1.){me=step(.12,u)*step(u,.24)+step(v,.16)+step(.84,v)*step(.12,u)*step(u,.80)+step(.70,u)*step(u,.80)*step(.36,v)+step(.36,v)*step(v,.50)*step(.42,u)*step(u,.80);me=min(me,1.)*.9;}
      float w=(r/max(R,.01)-.42)/.36;float ho=0.;if(w>0.&&w<1.){float t=fract((a-g*1.5)*16.)-.5;float s=abs(t)-.30*sin(w*3.1416)*(1.-.3*w);ho=smoothstep(.04,-.04,s)*(.35+.4*exp(-abs(t)*20.));}
      float br=.45+.8*pow(.5+.5*cos((a+uT*.09)*12.566),6.);gl_FragColor=vec4(vec3(1.7,1.1,.42)*(an+me*.75+ho*.55)*br*uK*1.7*step(r,1.),0.);}`, { uA: { value: 0 } }, 2.15, 4); this.esc2.position.z = -.4;
    this.hojas = new Hojas({ forma: 'hoja', n: 90, semilla: 5, asp: .30, vuelta: 2.4, gen: r => { const a = r() * TAU, v = 1.2 + r() * 3; return { p: [Math.cos(a) * .4, Math.sin(a) * .5, -.2], v: [Math.cos(a) * v, Math.sin(a) * v + .6, (r() - .3) * 3], t0: this.Tr - .1 + r() * .25, vida: 3 + r() * 3, tam: .05 + r() * .05 }; }, arr: 1.5, grav: [0, -.35, 0], turb: 1.2, c0: [.34, .46, .20], c1: [.62, .68, .44], focoC: [1.6, 1.2, .6] });
    esc.add(this.gri, this.esc2, this.hojas, junta(ORO, .9, 1.7, { radio: 1.2 }), bruma([.32, .27, .30], { k: .24 }));
    Object.assign(s, { ver: 0, g: .05, gr: 0, gk: 1, es: 0, e: .15, z: -.35, camZ: .9, camY: .2 });
    tl.to(s, { gr: .10, duration: .9, ease: 'power3.out' }, .3).to(s, { gr: .16, duration: 1 }, 1.2).to(s, { g: .8, duration: 1.8 }, .4).to(s, { camZ: 1.05, duration: 2.4, ease: 'sine.inOut' }, .7).to(s, { gr: 1, duration: .7, ease: 'power3.in' }, Tc - .7).set(s, { ver: 1 }, Tc - .45).to(s, { e: 1, z: 0, duration: .5, ease: 'power2.in' }, Tc - .5)
      .to(s, { gk: 0, duration: .9 }, Tc + .05).fromTo(s, { es: .3 }, { es: 1, duration: .9, ease: 'back.out(1.6)', immediateRender: false }, Tc).to(s, { g: 1, duration: .3 }, Tc).to(s, { g: .55, duration: 1.4 }, Tc + .4);
    this.golpe(.3, { flash: 0, temblor: .35, onda: .015, zoom: 0, expo: 1.1 }); this.remate({ golpe: { flash: .3 } });
  }
  vive(t) { const s = this.s, k = t > this.Tc ? 1 : 0; this.gri.material.uniforms.uA.value = s.gr; this.gri.material.uniforms.uK.value = s.gk; this.gri.visible = s.gk > .01; this.esc2.visible = k > 0; this.esc2.material.uniforms.uA.value = s.es; this.esc2.material.uniforms.uK.value = k * mezcla(1, .55, s.zona); }
}

/* Teseo: el laberinto dibujado en el piso y el hilo de Ariadna que encuentra el camino hasta el centro. */
class Teseo extends Dorada {
  constructor(M, c) {
    const T0 = 4.1, N = 6, P = .46, puerta = [.25, .75, .12, .62, .30]; // cada muralla redonda tiene una puerta (fracción de vuelta)
    const pared = Array.from({ length: N - 1 }, (_, i) => `W(${((i + 1) * P).toFixed(3)},${puerta[i].toFixed(3)});`).join('');
    super(M, c, { L: [2.1, 1.1, .42], T: T0, fino: true, fondo: mundo({ suelo: 'piedra', horizonte: [.11, .08, .09], alto: [.016, .013, .03], piso: [.15, .125, .115], luz: [1.5, .85, .35], lejos: 5, niebla: .22, masPiso: `{float m=0.,an=atan(q.y,q.x)/6.28318;an=an<0.?an+1.:an;
      #define W(R,D) {float dd=abs(fract(an-D+.5)-.5)*R*6.28318;m=max(m,smoothstep(.055,.035,abs(r0-R))*smoothstep(.17,.21,dd));}
      ${pared}c=mix(c,c*2.6+vec3(.17,.13,.10),m);c+=vec3(1.3,.72,.26)*m*exp(-r0*.45)*(.16+uA*.62);c*=1.-.55*smoothstep(.13,.05,abs(fract(r0/${P}+.5)-.5))*(1.-m)*step(r0,${(N * P - .2).toFixed(2)});}` }) });
    const { esc, tl, s, Tc } = this, L = [[0, SU + .03, 4.4], [0, SU + .03, 2.9]], A = (r, a) => L.push([Math.cos(a * TAU) * r, SU + .03, Math.sin(a * TAU) * r]); let a = .25;
    for (let i = N - 2; i >= 0; i--) { const r = (i + 1.5) * P, d = puerta[i]; let g = d - a; g -= Math.round(g); const n = Math.max(3, Math.ceil(Math.abs(g) * 26)); for (let k = 0; k <= n; k++) A(r, a + g * k / n); a = d; A((i + 1) * P, a); } A(P * .4, a); L.push([0, SU + .03, 0]);
    this.hilo = new Trazo({ lineas: [L], an: .06, c: [3.0, 1.5, .42], piso: true, orden: 6 }); this.lineas = new T.CatmullRomCurve3(L.map(p => new T.Vector3(...p))); this.punta = new Particulas({ tipo: 'brasa', n: 240, semilla: 3, orden: 8, gen: (r, q) => { const p = this.lineas.getPointAt(suave(q)); return { p: p.toArray(), v: [(r() - .5) * .5, .3 + r() * .9, (r() - .5) * .5], t0: .5 + q * (Tc - .9) + r() * .05, vida: .6 + r() * .9, tam: .010 + r() * .016 }; }, arr: 1, turb: .5, c0: [4, 2.1, .6], c1: [1.8, .6, .1] });
    esc.add(this.hilo, this.punta, bruma([.22, .17, .16], { k: .22 }), this.an1 = new Anillo([3, 1.5, .5], { piso: true, tam: 3.2 })); this.an1.position.y = SU + .03;
    Object.assign(s, { ver: 0, g: .25, hi: 0, p1: 0, camY: 6.2, miraY: -1.5, camZ: .62, y: -3.3, ry: -Math.PI * 1.0 });
    tl.to(s, { hi: 1, duration: Tc - .9, ease: 'power1.inOut' }, .5).to(s, { a: 1, duration: 2.6 }, .6).to(s, { camY: 4.2, miraY: -1.2, camZ: .86, duration: 2.6, ease: 'sine.inOut' }, .4).to(s, { camY: .5, miraY: -.14, camZ: 1.05, duration: 1.15, ease: 'power2.inOut' }, Tc - .95)
      .to(s, { g: 1.6, duration: .5, ease: 'power2.in' }, Tc - .9).set(s, { ver: 1 }, Tc - .75).to(s, { y: 0, duration: .8, ease: 'power3.out' }, Tc - .75).to(s, { ry: 0, duration: .9, ease: 'power2.inOut' }, Tc - .75).fromTo(s, { p1: 0 }, { p1: 1, duration: 1, ease: 'none', immediateRender: false }, Tc - .75).to(s, { g: .7, duration: 1 }, Tc + .3);
    this.remate();
  }
  vive() { const s = this.s; this.hilo.u.uCab.value = s.hi; this.an1.pone(s.p1); this.carta.u.uCorte.value = s.y < -.33 ? SU : -99; this.halo.u.uCorte.value = this.carta.u.uCorte.value; }
}

/* Heracles: doce fuegos, uno por trabajo, se prenden alrededor. Con el último, la carta cae y parte el piso. */
class Heracles extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.3, 1.05, .3], T: 3.55, fino: true, fondo: mundo({ suelo: 'piedra', horizonte: [.20, .09, .05], alto: [.03, .015, .03], piso: [.13, .09, .07], luz: [1.7, .8, .25], nubes: { c0: [.05, .025, .03], c1: [.32, .16, .10], k: .7 }, masPiso: `{float e=texture2D(uN,q*.24+(fb(q*.4)-.5)*.10).b;float al=smoothstep(uA*4.6+.05,uA,r0)*step(.001,uA);c*=1.-.85*exp(-e*6.)*al;c+=(vec3(2.4,.8,.16)*exp(-e*13.)*1.8+vec3(.5,.16,.04)*exp(-r0*.9))*al*min(uA,1.);}` }) });
    const { esc, tl, s, Tc } = this; this.doce = disco(`uniform float uA;void main(){vec3 c=vec3(0.);for(int i=0;i<12;i++){float k=clamp(uA-float(i),0.,1.);if(k<=0.)continue;float a=1.5708-(float(i)+.5)/12.*6.28318;vec2 q=vP-vec2(cos(a),sin(a))*vec2(.80,.84);float r=length(q);if(r>.3)continue;float n=fb(vec2(q.x*.9+float(i)*.37,q.y*.7-uT*.45))-.5;float fl0=smoothstep(.092,.0,length(vec2(q.x*1.35+n*.07*(q.y*8.+1.),(q.y-.03)*(q.y>0.03?.62:1.2))));float an=exp(-pow((r-.085)*130.,2.))*.28;float es=exp(-abs(k-.5)*5.)*step(k,.99);c+=(vec3(1.9,.75,.16)*(fl0*1.5+an)+vec3(1.,.8,.5)*pow(fl0,3.)*1.5+vec3(1.4,.55,.12)*exp(-r*16.)*.5)*min(1.,k*3.)*(1.+es*4.);}gl_FragColor=vec4(c*uK,0.);}`, { uA: { value: 0 } }, 1, 3); this.doce.position.set(0, .05, -.7); this.doce.scale.set(Math.min(2.15, this.an * .60), 2.35, 1);
    esc.add(this.doce, this.rocas = new Rocas({ n: 90, semilla: 6, gen: r => { const a = r() * TAU, v = .8 + r() * 3.6; return { p: [Math.cos(a) * .7, SU + .02, Math.sin(a) * .2 + .1], v: [Math.cos(a) * v, 2.4 + r() * 5.4, Math.sin(a) * v * .8 + .5], t0: Tc + r() * .05, vida: 1.6 + r() * 1.6, tam: .02 + r() * r() * .12 }; }, arr: .35, grav: [0, -9.5, 0], suelo: SU + .02, foco: [0, -.8, .5], focoC: [1.1, .5, .15] }), polvareda(Tc, [.55, .40, .30], { k: .75 }), salto('chispa', Tc, { c0: [6, 3, .8], c1: [2, .5, .05], v: 7 }), bruma([.3, .17, .11], { k: .22 }), this.an1 = new Anillo([3.2, 1.3, .3], { piso: true, tam: 4.6 })); this.an1.position.y = SU + .02;
    Object.assign(s, { ver: 0, doc: 0, p1: 0, dk: 1, y: 5.4, rz: .10, camY: .3, camZ: 1.12, miraY: .1 });
    for (let i = 0; i < 12; i++) tl.to(s, { doc: i + 1, duration: .19, ease: 'none' }, .35 + i * (.26 - i * .004));
    tl.to(s, { camZ: 1.02, miraY: -.1, duration: 3, ease: 'sine.inOut' }, .2).to(s, { g: 1, duration: 2.8 }, .4).set(s, { ver: 1 }, Tc - .34).to(s, { y: -.30, duration: .34, ease: 'power2.in' }, Tc - .34).fromTo(s, { a: 0 }, { a: 1.15, duration: .5, ease: 'power3.out', immediateRender: false }, Tc).to(s, { a: .45, duration: 1.2 }, Tc + .6).fromTo(s, { p1: 0 }, { p1: 1, duration: 1.1, ease: 'none', immediateRender: false }, Tc).to(s, { dk: .35, duration: 1 }, Tc + .4);
    this.remate({ golpe: { flash: .26, temblor: 1.35, onda: .06, zoom: .3 } });
  }
  vive() { const s = this.s; this.doce.material.uniforms.uA.value = s.doc; this.doce.material.uniforms.uK.value = s.dk * mezcla(1, .4, s.zona); this.an1.pone(s.p1); }
}

/* Odiseo: su nave cruza la noche, toca el camino que dejó el sol y amanece en Ítaca. */
class Odiseo extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [2.0, 1.25, .6], T: 4.3, luzD: [0, -.2, .8], fondo: mundo({ suelo: 'agua', horizonte: [.07, .11, .22], alto: [.012, .018, .06], piso: [.006, .035, .055], luz: [1.5, .85, .4], estrellas: .06, nubes: { c0: [.02, .025, .06], c1: [.16, .15, .24], k: .6, de: .48 }, disco: { p: [0, -.02], c: [2.0, 1.0, .42], r: .062, halo: 2.8 }, masCielo: `c+=(vec3(.85,.36,.20)*exp(-h*5.)+vec3(.30,.16,.28)*exp(-h*1.8))*uA;`, lejos: 14, niebla: .06 }) });
    const { esc, tl, s, Tc } = this; this.nave = piedra(nave(), { lp: [.3, .5, -1], lc: [1.6, .9, .45], k: .9 }); this.nave.scale.setScalar(1.55);
    this.estela = new Particulas({ tipo: 'gota', n: 300, semilla: 8, orden: 20, gen: (r, q) => { const p = this.ruta(.3 + q * 3.4); return { p: [p[0] - .5 * r(), SU + .02, p[2] + (r() - .5) * .3], v: [-.4 - r() * .6, .3 + r() * .9, (r() - .5) * .8], t0: .3 + q * 3.4 + r() * .1, vida: .5 + r() * .5, tam: .006 + r() * .014 }; }, arr: .6, grav: [0, -2.6, 0], suelo: SU - .1, estira: .010, c0: [.9, 1, 1.1], c1: [.2, .45, .55] });
    esc.add(this.nave, this.estela, bruma([.36, .30, .40], { k: .13, z0: -5, z1: -1 }), salto('gota', Tc - .75, { c0: [1.1, 1, .9], c1: [.25, .45, .5], v: 5.5, ancho: 2, n: 460, dura: .3 }), junta(ORO, Tc - 1.1, .8));
    Object.assign(s, { ver: 0, sol: -.10, g: .05, camY: .15, miraY: -.45, camZ: .92, y: -3.35, ry: .7 });
    tl.to(s, { sol: .17, duration: 3.4, ease: 'sine.inOut' }, 1).to(s, { a: 1, duration: 3, ease: 'sine.in' }, 1).to(s, { camZ: 1.05, miraY: -.14, camY: .45, duration: 3.2, ease: 'sine.inOut' }, .8).to(s, { g: 1.1, b: 1, duration: .6 }, Tc - 1.1).set(s, { ver: 1 }, Tc - .95).to(s, { y: .05, duration: .95, ease: 'power3.out' }, Tc - .95).to(s, { ry: 0, duration: 1.2, ease: 'power2.out' }, Tc - .95).to(s, { g: .5, b: .3, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .10, temblor: .3 } });
  }
  ruta(t) { const k = t / 4.6, W = this.an; return [mezcla(-W * .62 - .9, W * .5 + 1.2, k), SU + .10 + Math.sin(t * 2.3) * .05, mezcla(.6, -3.2, k)]; }
  vive(t) { const p = this.ruta(t), f = this.fondo.u; this.nave.position.set(...p); this.nave.rotation.set(Math.sin(t * 1.7) * .05, .30, Math.sin(t * 2.3 + 1) * .07); this.nave.visible = t < 5.2; f.uDi.value.y = this.s.sol; f.uDi.value.z = this.s.a; this.carta.u.uCorte.value = this.s.zona > .6 ? -99 : SU; this.halo.u.uCorte.value = this.carta.u.uCorte.value; }
}

/* Perseo: la mirada de Medusa dejó la carta de piedra. El escudo espejo devuelve la luz y la piedra se quiebra. */
class Perseo extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.95, 1.35, 2.2], T: 3.3, fondo: mundo({ suelo: 'piedra', horizonte: [.05, .08, .09], alto: [.012, .016, .03], piso: [.07, .08, .09], luz: [.7, 1.1, 1.6], nubes: { c0: [.02, .03, .035], c1: [.13, .17, .19], k: .6 }, masCielo: `{vec2 z=(s-vec2(0.,${M.vertical ? '.235' : '.125'}))*${M.vertical ? '1.' : '.72'};float la=sign(z.x);z.x=abs(z.x)-${M.vertical ? '.082' : '.150'};z.y-=z.x*.32;float o=abs(z.y)-.021*sqrt(max(0.,1.-z.x*z.x*620.));float ojo=smoothstep(.004,-.004,o)*step(abs(z.x),.040);float pu=smoothstep(.0045,.0025,abs(z.x)*(1.+abs(z.y)*20.));c=mix(c,vec3(.25,1.5,.45)*(1.-pu*.96)*(.7+1.2*exp(-dot(z,z)*2200.)),ojo*min(uA,1.));c+=vec3(.12,.75,.25)*uA*exp(-length(z*vec2(.8,1.2))*15.)*.45;}` }) });
    const { esc, tl, s, Tc } = this;
    this.escudo = disco(`uniform vec2 uM;uniform float uZ;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);vec3 n=normalize(vec3(vP*(.45+.25*smoothstep(.75,1.,r)),1.));vec2 q=n.xy+uM;float e=fb(q*.7+.2)*.5+.2;float ba=exp(-pow((q.x+q.y*.6)*2.6,2.));vec3 c=mix(vec3(.10,.14,.20),vec3(.62,.74,.90),e*.7)+vec3(1.1,1.25,1.5)*ba*.55*uZ;float bo=smoothstep(.80,.83,r);vec3 br=vec3(.92,.62,.30)*(.25+ba*1.3+.35*fb(vP*2.));br*=.8+.35*sin(a*48.)*smoothstep(.03,.0,abs(r-.91)-.03);c=mix(c,br,bo);c*=1.-.6*exp(-abs(r-.815)*70.);gl_FragColor=vec4(c*uK,uK*smoothstep(1.,.985,r));}`, { uM: { value: new T.Vector2 }, uZ: { value: 1 } }, M.vertical ? .68 : .92, 16, { blendDst: T.OneMinusSrcAlphaFactor });
    this.haz = disco(`uniform float uA;void main(){float y=vP.y*.5+.5;float x=abs(vP.x);float k=exp(-x*x*(26.-20.*y))*(.5+fb(vec2(vP.x*.5,y*.4-uT*.3)))+exp(-x*28.)*.9;gl_FragColor=vec4(vec3(1.2,1.6,2.2)*k*uK*smoothstep(0.,.1,y)*smoothstep(1.,.45,y)*.55,0.);}`, { uA: { value: 0 } }, 1, 17);
    esc.add(this.escudo, this.haz, this.rocas = new Rocas({ n: 130, semilla: 12, gen: r => { const x = (r() - .5) * 2, y = (r() - .5) * 2.7; return { p: [x, y, .12], v: [x * 2.2 + (r() - .5), 1 + y * .8 + r() * 1.6, 1 + r() * 3], t0: Tc + r() * .06, vida: 1.5 + r() * 1.3, tam: .02 + r() * r() * .11 }; }, arr: .3, grav: [0, -8.5, 0], suelo: SU + .02, foco: [0, .1, 1], focoC: [.7, .95, 1.3] }), new Hojas({ forma: 'pluma', n: 44, semilla: 9, asp: .24, vuelta: 1.6, gen: r => { const a = r() * TAU, v = .8 + r() * 2.4; return { p: [Math.cos(a) * .8, Math.sin(a) * 1.1, .1], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 2], t0: this.Tr + .1 + r() * .3, vida: 3 + r() * 3, tam: .07 + r() * .06 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.3, c0: [.8, .82, .88], c1: [1, .95, .82], focoC: [.8, 1, 1.4] }), polvareda(Tc, [.38, .42, .46], { k: .5, y: SU + .4 }), bruma([.14, .20, .20], { k: .28 }));
    Object.assign(s, { g: .3, gris: 1, conv: 0, osc: .55, ex: 1, haz: 0, camZ: .94, camY: .15, ry: .28, rx: -.04 });
    tl.to(s, { a: 1, duration: .5 }, .3).to(s, { a: .5, duration: .3 }, 1).to(s, { a: 1.3, duration: .4 }, 1.4).to(s, { camZ: 1.05, duration: 2.6, ease: 'sine.inOut' }, .3).to(s, { ex: 0, duration: 1.0, ease: 'power3.out' }, 1.35).to(s, { haz: 1, duration: .25 }, 2.35).to(s, { a: 0, duration: .5 }, 2.5).to(s, { osc: 1, g: 1.2, duration: .8 }, 2.4)
      .to(s, { conv: 1, duration: .8, ease: 'power1.in' }, Tc - .75).to(s, { haz: 0, duration: .4 }, Tc).to(s, { ex: -1, duration: .9, ease: 'power2.in' }, Tc + .1).to(s, { ry: 0, rx: 0, duration: .5 }, Tc).to(s, { g: .6, duration: 1.4 }, Tc + .3);
    this.golpe(2.35, { flash: .14, temblor: .2, onda: 0, zoom: 0, expo: 1.12 }); this.remate({ golpe: { flash: .2, temblor: .8 } });
  }
  vive(t) {
    const s = this.s, u = this.carta.u, W = Math.min(this.an * .5, 2.3), E = this.escudo, x = mezcla(W * .60, W + 1.5, Math.abs(s.ex)), y = mezcla(-1.32, s.ex < 0 ? 1 : -2.4, Math.abs(s.ex)); u.uGris.value = s.gris; u.uConv.value = s.conv; u.uLuzG.value = s.osc; u.uVida.value = this.oro ? 1 : s.conv;
    E.position.set(x, y, 1.15); E.material.uniforms.uM.value.set(Math.sin(t * 1.3) * .5 + (1 - s.haz) * .9, .1); E.visible = Math.abs(s.ex) < .98; const H = this.haz; E.material.uniforms.uZ.value = .6 + s.haz * 1.6; const dx = -x - .1, dy = .25 - y, l = Math.hypot(dx, dy); H.position.set(x + dx / 2, y + dy / 2, 1.1); H.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; H.scale.set(.75, l / 2 + .1, 1); H.material.uniforms.uK.value = s.haz; H.visible = s.haz > .01;
  }
}

/* Aquiles: el escudo que le forjó Hefesto, con el mundo entero grabado en cinco anillos. */
class Aquiles extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.2, 1.25, .45], T: 3.9, fondo: mundo({ suelo: 'piedra', horizonte: [.16, .06, .03], alto: [.02, .012, .02], piso: [.09, .065, .055], luz: [1.7, .75, .22], nubes: { c0: [.03, .015, .015], c1: [.22, .10, .06], k: .7 } }) });
    const { esc, tl, s, Tc } = this;
    this.escudo = disco(`uniform float uA,uCa;const float P=6.28318;float li(float d,float w){return smoothstep(w,w*.35,abs(d));}
      void main(){float r=length(vP),a=atan(vP.y,vP.x)/P;if(r>1.02)discard;vec3 c=vec3(0.);float al=0.;for(int i=0;i<5;i++){float fi=float(i);float k=clamp(uA-fi,0.,1.);if(k<=0.)continue;float e=1.-pow(1.-k,3.);float r0=fi<.5?0.:.22+(fi-1.)*.195,r1=.22+fi*.195;float R=r/mix(1.7,1.,e);if(R<r0||R>r1)continue;float v=(R-r0)/(r1-r0);float g=a+(1.-e)*(mod(fi,2.)<.5?.7:-.7)+uT*.012*(mod(fi,2.)<.5?1.:-1.);
        float d=0.;if(i==0){d=li(length(vP)-.10,.012)+smoothstep(.085,.075,r)*.8;float t=fract(g*12.)-.5;d+=step(.115,r)*step(r,.195)*smoothstep(.30,.10,abs(t)*(1.+v));}
        else if(i==1){vec2 q=vec2(fract(g*9.)-.5,v-.5);d=smoothstep(.24,.05,length(q*vec2(1.2,1.))*(1.+.6*cos(atan(q.y,q.x)*5.)));}
        else if(i==2){float u=fract(g*16.);float t=abs(u-.5);d=step(t,.34)*step(v,.62)*step(.18,v)*(1.-step(t,.12)*step(v,.44))+step(v,.62+.26*(1.-t*2.4))*step(.62,v)*step(t,.40);}
        else if(i==3){float u=fract(g*30.)-.5;float h=(v-.18)/.64;d=li(u,.10)*step(.12,v)*step(v,.80)+step(.42,v)*step(v,.90)*smoothstep(.34,.18,abs(abs(u)-.18*sin((v-.42)*20.))+abs(u)*.2);}
        else{float u=g*20.;float w=.5+.22*sin(u*P);d=li(v-w,.10)+li(v-w-.22,.06)+li(v-w+.22,.06);}
        float bo=li(v-.02,.06)+li(v-.98,.06);float re=clamp(d,0.,1.);float an=.5+.5*cos((a*2.+uT*.05)*P);vec3 m=vec3(1.,.66,.28)*(.12+.30*pow(an,3.)+.9*pow(an,16.));m=mix(m,m*2.1+vec3(.12,.07,.03),re*.75+bo*.5);if(mod(fi,2.)>.5)m=mix(m,m.ggr*vec3(1.05,1.05,1.1),.55);float ca=uCa+(1.-smoothstep(.75,1.,k))*1.2;m+=vec3(1.9,.55,.10)*ca*(.25+re*1.1);c+=m;al=1.;}
        gl_FragColor=vec4(c*uK,al*uK*smoothstep(1.005,.99,r));}`, { uA: { value: 0 }, uCa: { value: .8 } }, 1, 7, { blendDst: T.OneMinusSrcAlphaFactor }); this.tam = Math.min(1.95, this.an * .47);
    const forja = i => salto('chispa', .55 + i * .52, { p: [0, -.1, .1], n: 130, semilla: 20 + i, v: 5, ancho: .6 + i * .5, arriba: .6, c0: [6, 3.2, 1], c1: [2.2, .5, .05], vida: 1 });
    esc.add(this.escudo, ...[0, 1, 2, 3, 4].map(forja), bruma([.26, .13, .08], { k: .26 }), junta(ORO, 3.0, .6));
    Object.assign(s, { ver: 0, esA: 0, ca: .9, et: 1, ez: 0, ek: 1, g: .35, camZ: .98, camY: .1, miraY: 0, e: .3, ry: Math.PI });
    for (let i = 0; i < 5; i++) { tl.to(s, { esA: i + 1, duration: .5, ease: 'none' }, .3 + i * .52); this.golpe(.55 + i * .52, { flash: 0, temblor: .28 + i * .07, onda: .012, zoom: 0, expo: 1.12 }); }
    tl.to(s, { ca: 0, duration: 1.2 }, 2.7).to(s, { g: 1.2, duration: 1 }, 2.6).set(s, { ver: 1 }, Tc - .42).to(s, { e: 1, ry: 0, duration: .42, ease: 'power2.in' }, Tc - .42).to(s, { et: 1.12, duration: .3 }, Tc).to(s, { ek: .62, duration: 1.4 }, Tc + .3).to(s, { g: .6, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .24 } });
  }
  vive() { const s = this.s, E = this.escudo, u = E.material.uniforms; u.uA.value = s.esA; u.uCa.value = s.ca; u.uK.value = s.ek; E.position.set(0, 0, -.55); E.scale.setScalar(this.tam * s.et); }
}

/* Jasón: las rocas que chocan. Pasa la paloma, se cierran, se abren, y la carta cruza justo. */
class Jason extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [2.2, 1.4, .42], T: 4.15, fondo: mundo({ suelo: 'agua', horizonte: [.30, .30, .34], alto: [.05, .07, .13], piso: [.01, .06, .08], luz: [1.5, 1.05, .45], nubes: { c0: [.07, .09, .13], c1: [.42, .42, .46], k: .85 }, disco: { p: [0, .06], c: [1.5, 1.05, .5], r: .0, halo: 3.4 }, lejos: 12 }) });
    const { esc, tl, s, Tc } = this; this.rocas = [-1, 1].map(k => { const m = piedra(une(mueve([isla({ semilla: 4 + k, hondo: 1.7, pasto: [.26, .24, .22], piedra: [.34, .30, .27], detalle: M.liviano ? 9 : 14 })], { r: [Math.PI, 0, 0] })), { lp: [-k * 1.2, -.2, .6], lc: [1.5, 1.0, .5], k: .5, esc: 1.2 }); m.rotation.set(0, k * .8, k * .06); m.scale.set(1.35, 2.35, 1.2); esc.add(m); return m; });
    this.paloma = new Ave({ c: [.85, .85, .88], c2: [1, .98, .94], brillo: [.6, .6, .5], pico: [.85, .5, .3], tam: .46, largo: 1.05, ancho: .42, picoL: .08 });
    const agua = { c0: [1.05, 1.1, 1.1], c1: [.30, .52, .56] };
    esc.add(this.paloma, salto('gota', 1.75, { p: [0, SU, -1.4], n: 620, v: 7.5, ancho: 1, ...agua, tam: .016, dura: .2 }), salto('gota', Tc - .12, { p: [0, SU, -1.6], n: 420, v: 7, ancho: 1, semilla: 15, ...agua, tam: .016, dura: .2 }), polvareda(1.75, [.62, .66, .68], { k: .6, y: SU + .2, z: -1 }), new Rocas({ n: 46, semilla: 6, gen: r => ({ p: [(r() - .5) * .5, -.4 + r() * 1.8, -1.3], v: [(r() - .5) * 3, 1 + r() * 3, 1 + r() * 2.5], t0: 1.75 + r() * .1, vida: 1.4 + r(), tam: .02 + r() * r() * .10 }), arr: .3, grav: [0, -8, 0], suelo: SU - .2, foco: [0, 0, .5], focoC: [.9, .65, .35] }), this.vello = new Particulas({ tipo: 'brasa', n: 260, semilla: 21, orden: 21, gen: (r, q) => ({ p: [(r() - .5) * 1.8, (r() - .5) * 2.4, .15], v: [(r() - .5) * .8, .2 + r() * .6, r() * .5], t0: Tc + r() * 1.2, vida: 1 + r() * 1.6, tam: .012 + r() * .022 }), arr: .9, turb: .9, c0: [4, 2.6, .8], c1: [2, .9, .15] }));
    Object.assign(s, { ver: 0, ab: 1, g: .3, camY: .2, miraY: -.2, camZ: .96, z: -13, y: -.1, e: 1, rz: 0 });
    tl.to(s, { ab: 0, duration: .40, ease: 'power3.in' }, 1.35).to(s, { ab: 1, duration: 1.4, ease: 'power2.inOut' }, 2.05).set(s, { ver: 1 }, 2.7).to(s, { ab: .0, duration: .62, ease: 'power3.in' }, Tc - .74).to(s, { z: 0, duration: Tc - 2.7, ease: 'power2.in' }, 2.7).to(s, { rz: TAU, duration: Tc - 2.7, ease: 'power1.in' }, 2.7).set(s, { rz: 0 }, Tc)
      .to(s, { b: 1, duration: .1 }, 1.7).to(s, { b: .3, duration: 1.4 }, 1.9).to(s, { b: 1, g: 1.4, duration: .2 }, Tc - .1).to(s, { b: .2, g: .6, duration: 1.5 }, Tc + .3).to(s, { ab: 1.25, duration: 1.6, ease: 'power2.inOut' }, Tc + .5).to(s, { camZ: 1.05, duration: 3, ease: 'sine.inOut' }, 1);
    this.golpe(1.75, { flash: .05, temblor: 1.1, onda: .03, zoom: .1, expo: 1.08 }); this.remate({ golpe: { flash: .2, temblor: 1.2 } });
  }
  vive(t) { const s = this.s; this.rocas.forEach((m, i) => { const k = i ? 1 : -1; m.position.set(k * (1.18 + s.ab * 1.35), SU - .1, -1.75); }); const P = this.paloma; P.visible = t < 1.62; if (P.visible) P.sigue(x => { const k = x / 1.62; return [mezcla(-this.an * .55 - .4, .12, suave(k * 1.15)), mezcla(-.75, .35, k) + Math.sin(x * 5) * .10, mezcla(.9, -7, k * k)]; }, t, { bate: 19 }); }
}

/* Poseidón: la carta sube del mar con el tridente de agua. Es la escena de muestra. */
class Poseidon extends Dorada {
  static refleja = true;
  constructor(M, c) {
    const T1 = 1.2, T2 = 2.9, Tc = 4.4;
    super(M, c, { L: [.25, 1.35, 1.25], T: Tc, chispas: 0, humo: false, motas: 0, luzD: [0, -.7, .5], fondo: mundo({ suelo: 'agua', horizonte: [.06, .17, .21], alto: [.012, .030, .075], piso: [.006, .045, .062], luz: [.10, .95, .90], estrellas: .07, nubes: { c0: [.03, .06, .09], c1: [.22, .34, .38], k: .75, de: .46 }, disco: { p: M.vertical ? [.09, .20] : [-.27, .165], c: [.62, .74, .78], r: .030, halo: 5 }, lejos: 12, niebla: .08 }) });
    const { esc, tl, s } = this, agua = { c0: [.75, 1.0, 1.0], c1: [.10, .62, .62] };
    this.corona = new Particulas({ tipo: 'gota', n: 900, semilla: 4, orden: 21, gen: r => { const a = r() * TAU, v = .5 + r() * 2.1; return { p: [Math.cos(a) * Math.sqrt(r()), SU, Math.sin(a) * .3], v: [Math.cos(a) * v, 2.2 + r() * 5.4, Math.sin(a) * v * .8 + .3], t0: T1 + r() * r() * .9, vida: 1.1 + r(), tam: .012 + r() * r() * r() * .075 }; }, arr: .5, grav: [0, -8.2, 0], suelo: SU - .3, estira: .010, ...agua });
    this.caen = new Particulas({ tipo: 'gota', n: 420, semilla: 7, orden: 21, gen: (r, k) => { const y = mezcla(-1.5, 1.2, Math.min(1, k * 1.25)); return { p: [(r() - .5) * 2.1, Math.max(SU + .1, y - r() * 1.3), .08 + r() * .12], v: [(r() - .5) * .5, -.2 - r() * .5, r() * .5], t0: T1 + .15 + k * 2.4 + r() * .1, vida: .9 + r() * .4, tam: .008 + r() * r() * .024 }; }, arr: .3, grav: [0, -6.5, 0], suelo: SU - .2, estira: .010, ...agua });
    this.lluvia = new Particulas({ tipo: 'gota', n: 560, semilla: 9, orden: 22, gen: r => { const a = r() * TAU, v = .6 + r() * 4.2; return { p: [Math.cos(a) * .9, 1.45 + Math.sin(a) * .25, Math.sin(a) * .6], v: [Math.cos(a) * v, 1.2 + r() * 3.2, Math.sin(a) * v * .7 + .4], t0: Tc + r() * .10, vida: 1.5 + r() * 1.1, tam: .010 + r() * r() * .040 }; }, arr: .8, grav: [0, -5.4, 0], suelo: SU - .3, estira: .010, ...agua });
    this.bruma = new Humo({ n: 26, semilla: 5, orden: 9, gen: r => { const a = r() * TAU; return { p: [Math.cos(a) * .9, SU + .1, Math.sin(a) * .5], v: [Math.cos(a) * (1 + r() * 1.6), .5 + r() * 1.5, Math.sin(a)], t0: T1 + r() * .7, vida: 2 + r() * 1.4, tam: .6 + r() * .8 }; }, arr: 1.7, c0: [.12, .27, .30], c1: [.62, .84, .86], foco: [0, SU, .2], focoC: [.08, .55, .52], radio: 1.1, k: .5 });
    this.cintas = [0, Math.PI].map((f, i) => new Cinta({ tipo: 'agua', largo: .85, gr: .105, f: i * 3.1, esp: [f, 13.5, 1.5, 0], y: [SU - .1, 1.75], c0: [.55, .95, .95], c1: [.03, .36, .40] }));
    esc.add(this.corona, this.caen, this.lluvia, this.bruma, ...this.cintas, bruma([.13, .24, .28], { z0: -5, z1: -2 })); this.haces.u.uC.value.set(.22, .75, .74);
    Object.assign(s, { g: .05, moj: .85, cab: 0, cinK: 1, sal: .05, y: -3.35, ry: -.95, rx: -.10, camY: -.35, miraY: -.45, camZ: .94 });
    tl.to(s, { g: 1.25, duration: T1, ease: 'power2.in' }, 0).to(s, { camZ: 1.04, miraY: -.14, camY: .55, duration: 2.8, ease: 'sine.inOut' }, .5).to(s, { b: 1, duration: .25 }, T1 - .1).to(s, { y: .32, duration: 1.6, ease: 'power3.out' }, T1).to(s, { y: .1, duration: 1.1, ease: 'sine.inOut' }, T1 + 1.65).to(s, { ry: .22, duration: 2.3, ease: 'power2.out' }, T1).to(s, { rx: 0, duration: 2 }, T1).to(s, { luz: 1.1, halo: .5, duration: .6 }, T1)
      .to(s, { cab: 1.02, duration: Tc - T2 + .75, ease: 'power1.in' }, T2 - .75).to(s, { cinK: 0, duration: .22 }, Tc + .02).to(s, { moj: .12, duration: 3.6, ease: 'power1.in' }, T1 + 1.2).to(s, { b: .3, g: .7, duration: 2 }, Tc);
    this.golpe(T1, { flash: 0, temblor: .5, onda: .02, zoom: 0, expo: 1.15 }); this.remate({ golpe: { flash: .12, temblor: .4 } });
  }
  vive() { const s = this.s, u = this.carta.u; u.uCorte.value = s.zona > .6 ? -99 : SU; this.halo.u.uCorte.value = u.uCorte.value; u.uMojado.value = s.moj; this.cintas.forEach(k => { k.u.uCab.value = s.cab; k.u.uK.value = s.cinK; k.visible = s.cab > .01 && s.cinK > .01; }); }
}

/* Hades: se abre el paso al mundo de abajo y la carta se arma con lo que hay guardado bajo tierra. Es la escena de muestra. */
class Hades extends Dorada {
  static refleja = true;
  constructor(M, c) {
    const T1 = .4, T2 = 1.4, Tc = 4.0;
    super(M, c, { L: [1.0, .45, 2.0], T: Tc, chispas: 0, motas: 0, luzD: [0, .1, -.9], fondo: mundo({ suelo: 'agua', horizonte: [.030, .018, .062], alto: [.010, .007, .022], piso: [.010, .007, .020], luz: [.30, .12, .65], lejos: 8, niebla: .12, masCielo: `{float co=texture2D(uN,vec2(s.x*.55+.1,s.y*.10+.2)).g*.65+texture2D(uN,vec2(s.x*1.5+.6,s.y*.25)).g*.35;float m=smoothstep(.42,.75,co+abs(s.x)*.25);c*=1.-.6*m;float l=exp(-length(s*vec2(1.,.8))*3.2);c+=vec3(.26,.10,.58)*l*uA*(.4+(1.-m)*.8);vec2 g=s*9.;vec2 id=floor(g);float he=hash(id+7.);vec2 f=fract(g)-.5-(vec2(hash(id),hash(id+3.))-.5)*.6;c+=vec3(1.,.58,.18)*step(.80,he)*smoothstep(.10,.34,abs(s.x))*(exp(-dot(f,f)*90.)*1.6+exp(-dot(f,f)*9.)*.13)*(.7+.3*sin(uT*3.+he*60.));}` }) });
    const { esc, tl, s } = this;
    this.portal = disco(`uniform float uR;void main(){vec2 p=vP*3.5;float r=length(p),a=atan(p.y,p.x)/6.28318;float n=fl(vec2(a*3.+uT*.05+r*.35,r*.35-uT*.10)),m=fl(vec2(a*5.-uT*.07-r*.5,r*.6-uT*.2));float R=max(uR,.001);float d=r-R*(.93+.12*n);float bo=exp(-abs(d)*(d>0.?6.5:9.))*(.35+n*1.2)+exp(-pow(d*22.,2.))*(1.1+m*2.);vec3 c=vec3(.55,.20,1.25)*bo*.72+vec3(1.5,.80,.28)*exp(-pow((d+.03)*34.,2.))*(.4+m*1.5);c+=vec3(.20,.07,.48)*pow(fl(vec2(a*2.+r*.9-uT*.09,log(r+.05)*.35+uT*.12)),2.6)*2.6*smoothstep(R*1.02,R*.6,r);c*=smoothstep(3.5,2.4,r)*step(.02,uR)*uK;gl_FragColor=vec4(c,smoothstep(R,R*.85,r)*.8*min(uK,1.));}`, { uR: { value: 0 } }, 3.5, 2, { blendDst: T.OneMinusSrcAlphaFactor }); this.portal.position.set(0, .05, -.95);
    const giro = (n, sem, ta) => new Particulas({ tipo: 'chispa', n, semilla: sem, orden: 7, gen: r => { const a = r() * TAU, q = 2.2 + r() * 2; return { p: [Math.cos(a) * q, Math.sin(a) * q, -.9 + r() * 1.4], v: [0, 0, 0], t0: ta + r() * 1.6, vida: .9 + r() * .8, tam: .008 + r() * .012 }; }, atrae: .72, giro: 2.6, meta: [0, .05, -.6], estira: .020, c0: [1.1, .5, 3], c1: [3.2, 1.8, .7] });
    this.almas = [0, 1, 2, 3].map(i => new Cinta({ tipo: 'alma', largo: .24, gr: .018, f: i * 2.3, esp: [i * 1.7, 11 + i, 1.45 + i * .13, 0], y: i % 2 ? [-1.5, 1.7] : [1.5, -1.5], c0: [1.5, 1.0, 2.6], c1: [.25, .08, .7] }));
    this.frag = new Fragmentos(c); this.frag.u.uRadioP.value = M.vertical ? 1.25 : 1.9;
    this.sello = new Particulas({ tipo: 'chispa', n: 520, semilla: 4, orden: 21, gen: r => { const a = r() * TAU, v = .6 + r() * 6; return { p: [(r() - .5) * 2, (r() - .5) * 2.7, .1], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .3) * 4], t0: Tc + r() * .05, vida: .6 + r() * 1.5, tam: .007 + r() * .013 }; }, arr: 2.4, grav: [0, -.6, 0], turb: .8, estira: .020, c0: [5, 3.0, 1.2], c1: [1.3, .4, 2.2] });
    this.motas2 = new Particulas({ tipo: 'brasa', n: 120, semilla: 7, orden: 22, gen: r => ({ p: [(r() - .5) * 4.6, SU + r() * 1.2, (r() - .5) * 3], v: [(r() - .5) * .2, .15 + r() * .4, 0], t0: -r() * 7, vida: 5 + r() * 2, tam: .009 + r() * .018 }), arr: .02, turb: 1.1, bucle: 7, c0: [2.4, 1.3, .4], c1: [1.2, .45, 2] });
    esc.add(this.portal, giro(320, 2, .1), giro(260, 12, T2 + .1), this.frag, this.sello, this.motas2, ...this.almas, bruma([.27, .16, .46], { k: .24 }), this.h2 = bruma([.27, .16, .46], { k: .2, semilla: 18, z0: .7, z1: 2, orden: 23 })); this.leves.push(this.h2); this.haces.u.uC.value.set(.8, .5, .85);
    Object.assign(s, { ver: 0, po: 0, rp: 0, arma: 0, br: 1, alma: 0, y: .05, camY: .1, miraY: -.15, camZ: .95 });
    tl.to(s, { po: 1.25, a: 1.25, g: 1, duration: .7, ease: 'power2.out' }, T1).to(s, { rp: 1.55, duration: 1, ease: 'back.out(1.8)' }, T1).to(s, { luz: 1, duration: 1 }, T1).to(s, { camZ: 1.05, camY: .85, duration: 3.5, ease: 'sine.inOut' }, .2).to(s, { arma: 1.06, duration: Tc - T2, ease: 'power1.inOut' }, T2).to(s, { ry: TAU, duration: Tc - T2, ease: 'sine.inOut' }, T2).to(s, { alma: 1, duration: 1 }, T2 + .8).to(s, { br: 2.6, duration: .5, ease: 'power2.in' }, Tc - .5).to(s, { rp: 1.95, duration: .5, ease: 'back.out(2.5)' }, Tc).to(s, { po: .8, a: .8, alma: .42, duration: 1.6 }, Tc + .25);
    this.golpe(T1, { flash: 0, temblor: .4, onda: .03, zoom: 0, expo: 1.15 }); this.remate({ ry: TAU, golpe: { flash: .2, temblor: .7 } });
  }
  vive(t) {
    const s = this.s, F = this.frag; F.visible = t < this.Tc && t > 1.3; F.position.copy(this.carta.position); F.rotation.copy(this.carta.rotation); F.u.uArma.value = s.arma; F.u.uBr.value = s.br; this.portal.material.uniforms.uR.value = s.rp; this.portal.material.uniforms.uK.value = s.po; this.almas.forEach((a, i) => { a.u.uCab.value = (t * .20 + i * .27) % 1.25; a.u.uK.value = s.alma; a.visible = s.alma > .01; });
  }
}

/* La cola del pavo real: cien plumas. Primero son solo los ojos de Argos, sueltos en la oscuridad; después cada uno vuela a su pluma.
   uOjo: cuántos se abrieron (0 a 1) · uVa: cuánto viajaron a la cola · uAb: cuánto se abre el abanico */
class Cola extends T.Mesh {
  constructor(an, al, lp) {
    const g = new T.InstancedBufferGeometry, p = new T.PlaneGeometry(2, 2, 1, 6), r = azar(17), FILAS = [28, 24, 20, 16, 12], A = [], B = []; let n = 0;
    FILAS.forEach((c, f) => { for (let i = 0; i < c; i++) { const q = (n * .618034) % 1; A.push(((i + .5) / c - .5) * 2, 1 - f * .17, r(), q); B.push((r() - .5) * an * .95, (.5 - (n + .5) / 100) * al * .82 + .1, -1.6 + r() * 1.0); n++; } });
    g.setIndex(p.index); g.setAttribute('position', p.attributes.position); g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(B), 3)); g.instanceCount = n;
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: RUIDO + `attribute vec4 aA;attribute vec3 aB;uniform float uOjo,uVa,uAb,uLp;varying vec2 vQ;varying float vO,vV,vH;void main(){float h=aA.z,v=smoothstep(0.,1.,clamp(uVa*1.5-aA.w*.5,0.,1.));vV=v;vH=h;
      vO=clamp(uOjo*7.-aA.w*6.,0.,1.);float a=aA.x*1.92*uAb,L=uLp*aA.y*(.90+.10*cos(aA.x*1.5));vec2 d=vec2(sin(a),cos(a));vec3 f=vec3(0.,-1.05,-.55-aA.y*.35)+vec3(d*L,0.);f.xy+=vec2(d.y,-d.x)*sin(uT*1.6+h*9.+aA.x*3.)*.018;
      vec3 c=mix(aB+vec3(0.,sin(uT*.9+h*20.)*.03,0.),f,v);c.z+=sin(v*3.1416)*.9;float e=mix(.20+.10*h,.27,v);float g=a*v+sin(v*3.1416)*(h-.5)*3.;
      vec2 l=vec2(position.x*e,mix(position.y*e,(position.y>.99?1.:position.y*2.9-1.9)*e,v));vQ=vec2(position.x,l.y/e);l=vec2(l.x*cos(g)+l.y*sin(g),-l.x*sin(g)+l.y*cos(g));gl_Position=projectionMatrix*modelViewMatrix*vec4(c+vec3(l,0.),1.);}`,
      fragmentShader: RUIDO + `uniform float uK,uLuz,uOr;varying vec2 vQ;varying float vO,vV,vH;void main(){if(vO<=.01||uK<.01)discard;vec2 q=vQ;float r=length(q*vec2(1.12,.92)-vec2(0.,.02));
        // el ojo de un guardián: párpados que se abren, iris y pupila que miran alrededor
        float ab=vO*(1.-.95*exp(-pow((fract(uT*.21+vH)-.5)*26.,2.)))*(1.-vV);float pa=.46*ab*(1.-q.x*q.x*1.5);float en=smoothstep(.03,-.03,abs(q.y)-pa)*step(abs(q.x),.80);vec2 m=q-vec2(sin(floor(uT*.7+vH*5.)*4.+vH*30.)*.20,.02);float ri=length(m);float a=atan(m.y,m.x);
        vec3 oj=mix(vec3(.80,.86,.80),vec3(.30,.40,.42),smoothstep(.3,.8,abs(q.x)));vec3 ir=mix(vec3(1.3,.85,.20),vec3(.05,.62,.55),smoothstep(.12,.34,ri))*(.65+.5*sin(a*22.+fb(m)*4.)*.4+.3);oj=mix(oj,ir,smoothstep(.37,.34,ri));oj*=1.-.92*smoothstep(.16,.13,ri);oj+=vec3(1.4)*smoothstep(.07,.03,length(m-vec2(-.10,.12)));oj*=.35+.65*smoothstep(0.,.22,pa-abs(q.y));
        float bo=exp(-abs(abs(q.y)-pa)*16.)*step(abs(q.x),.86)*vO*(1.-vV);
        // la pluma: ocelo azul, turquesa, bronce y verde, y las barbas hacia abajo
        vec2 k=q-vec2(0.,.05);float o=length(k*vec2(1.15,.95));float cz=length((k-vec2(0.,-.10))*vec2(1.2,1.))+.10*smoothstep(.12,.0,abs(k.x))*step(0.,k.y);float irz=.75+.5*sin(vH*20.+q.y*2.+uT*.8);
        float ba=.5+.5*sin((q.y*1.1+abs(q.x)*1.7)*34.);vec3 pl=mix(vec3(.03,.20,.10),vec3(.10,.50,.20),ba)*irz;pl=mix(pl,vec3(.34,.40,.08),smoothstep(.95,.70,o)*.6);pl=mix(pl,vec3(.95,.55,.16)*(.7+.4*ba),smoothstep(.70,.64,o));pl=mix(pl,vec3(.03,.72,.72)*irz,smoothstep(.47,.42,o));pl=mix(pl,vec3(.03,.05,.36),smoothstep(.31,.26,cz));pl+=vec3(.5,.42,.2)*exp(-abs(q.x)*30.)*step(q.y,-.4);
        float w=q.y>-.1?1.-smoothstep(.93,1.,o):(.80+.12*ba)*smoothstep(-4.6,-.4,q.y)*.9;float ap=q.y>-.1?w:smoothstep(.04,-.04,abs(q.x)-w)*smoothstep(-4.75,-3.6,q.y)*(.55+.45*ba);pl*=.42+uLuz*(.55+.5*smoothstep(.75,.1,o));{float lu=dot(pl,vec3(.45,.45,.35));pl=mix(pl,vec3(2.5,1.45,.42)*(lu*1.5+.10*ba)+vec3(1.6,1.,.35)*exp(-abs(o-.68)*18.)*.5,uOr);}
        float av=max(en,bo*.35)*(1.-vV),A=max(av,ap*smoothstep(.05,.6,vV));vec3 c=mix(mix(vec3(.55,.40,.12),oj*.9,en)*max(en,bo*.7),pl*ap,smoothstep(.15,.75,vV));if(A<.01)discard;gl_FragColor=vec4(c*uK,A*uK);}`,
      uniforms: { uT: G.uT, uN: G.uN, uOjo: { value: 0 }, uVa: { value: 0 }, uAb: { value: .12 }, uLp: { value: lp }, uLuz: { value: .4 }, uOr: { value: 0 }, uK: { value: 1 } }, ...MEZCLA, depthTest: false }));
    this.frustumCulled = false; this.renderOrder = 7; this.u = this.material.uniforms;
  }
}

/* Hera: los cien ojos de Argos se abren en la oscuridad y ella los pone en la cola del pavo real. */
class Hera extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.75, 1.55, 1.55], T: 4.0, humo: false, fondo: mundo({ suelo: 'piedra', horizonte: [.09, .07, .16], alto: [.018, .014, .05], piso: [.10, .085, .13], luz: [.6, 1.2, 1.1], estrellas: .05, nubes: { c0: [.03, .022, .06], c1: [.20, .14, .27], k: .6 }, lejos: 6, niebla: .14 }) });
    const { esc, tl, s, Tc } = this; this.cola = new Cola(this.an, this.al, M.vertical ? 3.15 : 2.95);
    esc.add(this.cola, bruma([.22, .18, .34], { k: .26 }), junta([.6, 1.7, 1.5], Tc - 1.2, .9), new Hojas({ forma: 'petalo', n: 80, semilla: 5, asp: .62, vuelta: 1.8, gen: r => { const a = r() * TAU, v = .9 + r() * 2.2; return { p: [Math.cos(a) * .8, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .7, (r() - .3) * 2], t0: this.Tr + r() * .3, vida: 3 + r() * 3, tam: .035 + r() * .04 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.2, c0: [1, .92, .90], c1: [.98, .66, .80], focoC: [.7, .8, .8] }));
    Object.assign(s, { ver: 0, ojo: 0, va: 0, ab: .10, lz: .35, ck: 1, g: .1, camY: .1, miraY: 0, camZ: .96, e: .15, ry: Math.PI });
    tl.to(s, { ojo: 1, duration: 2.0, ease: 'power1.in' }, .2).to(s, { va: 1, duration: 1.15, ease: 'power2.inOut' }, 2.25).to(s, { camZ: 1.05, miraY: -.1, duration: 2.6, ease: 'sine.inOut' }, 1).to(s, { ab: 1, duration: .85, ease: 'back.out(1.25)' }, Tc - .72).to(s, { lz: 1.35, g: 1, duration: .8, ease: 'power2.in' }, Tc - .85)
      .set(s, { ver: 1 }, Tc - .42).to(s, { e: 1, ry: 0, duration: .42, ease: 'power2.in' }, Tc - .42).to(s, { lz: .85, g: .5, duration: 1.4 }, Tc + .3).to(s, { ck: .8, duration: 1 }, Tc + .5);
    this.remate({ golpe: { flash: .2, temblor: .35 } });
  }
  vive() { const s = this.s, u = this.cola.u; u.uOjo.value = s.ojo; u.uVa.value = s.va; u.uAb.value = s.ab; u.uLuz.value = s.lz; u.uK.value = s.ck;
    // la transformación: las plumas se doran, se pliegan detrás de la carta y vuelven a abrirse
    if (this.oro) { this.lp ??= u.uLp.value; const f = s.funde; u.uAb.value = s.ab * (1 - .8 * f); u.uLp.value = this.lp * (1 - .62 * Math.max(0, f)); u.uOr.value = s.conv * (1 - .8 * s.vida); u.uK.value = s.ck * suave((1.02 - f) * 9); u.uLuz.value = s.lz * (1 + 1.3 * Math.max(0, f)); }
  }
}

/* Apolo: en el templo de Delfos suenan las siete cuerdas de la lira, una por una, y con el acorde sale el sol. */
class Apolo extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.4, 1.6, .55], T: 3.95, fondo: mundo({ suelo: 'piedra', horizonte: [.13, .09, .13], alto: [.02, .025, .08], piso: [.15, .12, .11], luz: [1.7, 1.1, .42], estrellas: .04, nubes: { c0: [.06, .04, .08], c1: [.44, .27, .22], k: .65, de: .46 }, disco: { p: [0, -.12], c: [1.7, 1.05, .40], r: .075, halo: 2.8 }, lejos: 8, niebla: .09, masCielo: `c+=(vec3(.62,.30,.13)*exp(-h*4.2)+vec3(.20,.13,.20)*exp(-h*1.5))*uA;{vec2 z=s-uDi.xy;float a=atan(z.y,z.x)/6.28318;float ra=fl(vec2(a*3.+uT*.006,.3))*fl(vec2(a*7.-uT*.01,.7))*2.6;c+=vec3(1.0,.56,.18)*pow(ra,2.)*exp(-length(z)*2.6)*smoothstep(.06,.16,length(z))*uB*gD;}` }) });
    const { esc, tl, s, Tc } = this, L = [], W = M.vertical ? 1.75 : 2.5; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L.push(...mueve(columna(4.6, .30, { c: [.74, .68, .60] }), { p: [k * (W + i * .28), SU, -1.4 - i * 2.1] }));
    this.templo = piedra(une(L), { lp: [0, .8, -1.2], lc: [2.2, 1.3, .55], k: 1.0 }); this.templo.material.uniforms.uLuna.value = .35;
    const e = this.lE = M.vertical ? 1 : .92, br = k => [[k * .34, -1.02], [k * .72, -.80], [k * .92, -.30], [k * .80, .28], [k * .66, .72], [k * .80, 1.16], [k * 1.02, 1.36]].map(p => [p[0] * e, p[1] * e, 0]);
    this.marco = new Trazo({ lineas: [br(-1), br(1), [[-.34, -1.02, 0], [0, -1.16, 0], [.34, -1.02, 0]].map(p => p.map(x => x * e)), [[-.92, .98, 0], [0, 1.02, 0], [.92, .98, 0]].map(p => p.map(x => x * e))], an: .085, c: [2.4, 1.35, .42], orden: 12, suave: 30 });
    this.cuerdas = disco(`uniform float uV[7];uniform float uS;void main(){vec2 p=vP*1.6;vec3 c=vec3(0.);for(int i=0;i<7;i++){float x0=(float(i)-3.)*.135,v=uV[i];if(uS<=float(i)/7.)continue;float y=(p.y+1.)/1.98;float en=step(0.,y)*step(y,1.);float mo=sin(clamp(y,0.,1.)*3.1416);float x=abs(p.x-x0*mix(.75,1.15,clamp(y,0.,1.)));float an=.004+.030*v*mo;
        c+=vec3(1.9,1.45,.75)*en*(smoothstep(an+.006,an-.002,x)*(.55+v*.6)*(1.-.45*v*mo)+exp(-x*60.)*(.10+v*.8)+exp(-x*14.)*v*.22);float r=length(p-vec2(x0,.05)),R=(1.-v)*2.1;c+=vec3(1.5,.95,.36)*exp(-pow((r-R)*26.,2.))*v*v*.55*step(.02,v);}gl_FragColor=vec4(c*uK*smoothstep(1.,.75,max(abs(vP.x),abs(vP.y))),0.);}`, { uV: { value: new Float32Array(7) }, uS: { value: 0 } }, 1.6 * e, 13);
    this.toca = [0, 1, 2, 3, 4, 5, 6].map(i => .95 + i * .27);
    esc.add(this.templo, this.marco, this.cuerdas, bruma([.34, .25, .22], { k: .22 }), junta(ORO, Tc - 1.1, .8), ...this.toca.map((t0, i) => new Particulas({ tipo: 'chispa', n: 26, semilla: 40 + i, orden: 21, gen: r => { const a = r() * TAU, v = .5 + r() * 1.6; return { p: [(i - 3) * .135 * e, (r() - .5) * 1.4 * e, .05], v: [Math.cos(a) * v, Math.sin(a) * v, r()], t0: t0 + r() * .05, vida: .5 + r() * .7, tam: .006 + r() * .009 }; }, arr: 2, c0: [4, 2.8, 1.2], c1: [2, 1, .2] })),
      new Hojas({ forma: 'hoja', n: 80, semilla: 5, asp: .28, vuelta: 2.2, gen: r => { const a = r() * TAU, v = 1.1 + r() * 2.7; return { p: [Math.cos(a) * .5, Math.sin(a) * .7, -.1], v: [Math.cos(a) * v, Math.sin(a) * v + .6, (r() - .3) * 3], t0: this.Tr - .05 + r() * .25, vida: 3 + r() * 3, tam: .055 + r() * .05 }; }, arr: 1.5, grav: [0, -.35, 0], turb: 1.2, c0: [.20, .36, .12], c1: [.62, .58, .20], focoC: [1.7, 1.2, .5] }));
    Object.assign(s, { ver: 0, sol: -.13, ma: 0, cu: 0, lk: 1, le: 1, g: .15, camY: .2, miraY: .05, camZ: .97, e: .12 });
    tl.to(s, { ma: 1.001, duration: .8, ease: 'power1.inOut' }, .15).to(s, { cu: 1, duration: .5, ease: 'none' }, .5).to(s, { a: .35, duration: 2 }, .9).to(s, { sol: M.vertical ? .20 : .16, a: 1, b: 1, duration: 1.0, ease: 'power2.out' }, 2.95).to(s, { camZ: 1.05, miraY: -.12, duration: 2.6, ease: 'sine.inOut' }, 1.2).to(s, { g: .75, duration: .9, ease: 'power2.in' }, Tc - .9)
      .set(s, { ver: 1 }, Tc - .38).to(s, { e: 1, duration: .38, ease: 'power2.in' }, Tc - .38).to(s, { le: 1.5, lk: 0, duration: .45, ease: 'power2.in' }, Tc - .33).to(s, { g: .4, b: .6, duration: 1.4 }, Tc + .3);
    this.golpe(2.95, { flash: .05, temblor: .25, onda: .03, zoom: 0, expo: 1.1 }); this.remate({ golpe: { flash: .18, temblor: .4 } });
  }
  vive(t) { const s = this.s, C = this.cuerdas, u = C.material.uniforms; this.fondo.u.uDi.value.y = s.sol; this.fondo.u.uDi.value.z = .22 + s.a * .36; this.marco.u.uCab.value = s.ma; this.marco.u.uK.value = s.lk * .8; this.marco.scale.setScalar(s.le); u.uK.value = s.lk; u.uS.value = s.cu; C.scale.setScalar(1.6 * this.lE * s.le); C.visible = this.marco.visible = s.lk > .01; this.toca.forEach((t0, i) => { const f = (x, k) => x < 0 ? 0 : Math.exp(-x * k); u.uV.value[i] = Math.min(1, f(t - t0, 2.4) + f(t - 2.95 - i * .012, 1.6)); }); }
}

export default { zeus: Zeus, atenea: Atenea, teseo: Teseo, heracles: Heracles, odiseo: Odiseo, perseo: Perseo, aquiles: Aquiles, jason: Jason, poseidon: Poseidon, hades: Hades, hera: Hera, apolo: Apolo };
