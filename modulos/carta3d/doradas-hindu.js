// Entradas doradas de la mitología hindú
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, piedra } from './doradas.js';
import { Particulas, Humo, Anillo } from './efectos.js';
import { Rayos, Rocas, Hojas, Loto, Trazo, mundo } from './efectos-dorados.js';
import { isla, junta as une } from './formas.js';

const ORO = [2.4, 1.5, .5];

/* Vishnu: el mar de leche se ilumina, su disco gira y la carta sale de un loto que se abre. */
class Vishnu extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [.65, 1.15, 2.2], T: 3.9, fondo: mundo({ suelo: 'agua', horizonte: [.16, .19, .36], alto: [.014, .02, .08], piso: [.30, .34, .44], luz: [.9, 1.0, 1.3], estrellas: .08, nubes: { c0: [.05, .06, .14], c1: [.42, .40, .62], k: .7, de: .46 }, lejos: 9, niebla: .10 }) });
    const { esc, tl, s, Tc } = this; this.loto = new Loto({ c0: [1.0, .42, .66], c1: [1.0, .88, .90], tam: M.vertical ? 1.35 : 1.7 }); this.loto.position.z = .1; this.tamL = this.loto.scale.x;
    this.disco = disco(`uniform float uA,uG;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x)/6.28318+uG;vec3 c=vec3(0.);float d=fract(a*24.)-.5;float R=.84+.13*pow(1.-abs(d)*2.,1.6)*(.7+.3*step(0.,d));
      float bo=smoothstep(R+.006,R-.006,r)*smoothstep(.70,.72,r);float f=.45+.55*pow(.5+.5*cos((a-uG*2.)*12.566+1.),4.);c+=vec3(1.6,1.0,.36)*bo*(.45+f);c+=vec3(1.9,1.2,.45)*(exp(-pow((r-.71)*70.,2.))+exp(-pow((r-.62)*80.,2.))*.8+exp(-pow((r-.26)*70.,2.))+exp(-pow((r-.16)*80.,2.)))*.8;
      float ra=abs(fract(a*8.)-.5)*r;c+=vec3(1.5,.95,.34)*smoothstep(.030,.012,ra-.0)*step(.26,r)*step(r,.62)*.7;float pe=fract(a*16.+.25)-.5;c+=vec3(1.3,.75,.30)*smoothstep(.02,-.02,abs(pe)-.42*sin(clamp((r-.62)/.09,0.,1.)*3.14159))*step(.62,r)*step(r,.71)*.6;c+=vec3(.5,.8,1.6)*exp(-r*5.)*.7+vec3(1.4,.9,.35)*exp(-abs(r-.86)*16.)*.35;gl_FragColor=vec4(c*uA*uK*.52,0.);}`, { uA: { value: 0 }, uG: { value: 0 } }, 1, 5); this.disco.position.z = -.75; this.tam = Math.min(1.85, this.an * .50);
    esc.add(this.disco, this.loto, bruma([.40, .42, .58], { k: .34 }), junta([.9, 1.4, 2.6], 1.8, 1.5), new Hojas({ forma: 'petalo', n: 70, semilla: 5, asp: .55, vuelta: 1.7, gen: r => { const a = r() * TAU, v = .9 + r() * 2.2; return { p: [Math.cos(a) * .7, SU + .3 + r() * .8, Math.sin(a) * .4], v: [Math.cos(a) * v, 1 + r() * 2.2, Math.sin(a) * v], t0: Tc - .3 + r() * .5, vida: 3 + r() * 3, tam: .05 + r() * .05 }; }, arr: 1.4, grav: [0, -.4, 0], turb: 1.2, c0: [1, .52, .70], c1: [1, .86, .88], focoC: [.7, .8, 1.2] }));
    Object.assign(s, { ver: 0, di: 0, gi: 0, de: .2, flor: 0, g: .2, camY: .45, miraY: -.15, camZ: .98, y: -1.75, e: .25, ry: -Math.PI });
    tl.to(s, { di: 1, duration: 1.2 }, .3).to(s, { de: 1, duration: 1.8, ease: 'back.out(1.3)' }, .3).to(s, { gi: 3.2, duration: Tc + 1, ease: 'power1.inOut' }, .2).to(s, { g: .9, b: .7, duration: 2 }, .8).to(s, { flor: 1, duration: 1.7, ease: 'power2.inOut' }, Tc - 2.0).to(s, { camZ: 1.05, duration: 3, ease: 'sine.inOut' }, .4).set(s, { ver: 1 }, Tc - .95).to(s, { y: 0, duration: .95, ease: 'power2.inOut' }, Tc - .95).to(s, { e: 1, ry: 0, duration: .95, ease: 'power2.in' }, Tc - .95).to(s, { di: .6, g: .5, duration: 1.5 }, Tc + .3);
    this.remate({ golpe: { flash: .14, temblor: .35 } });
  }
  vive(t) { const s = this.s; this.carta.u.uCorte.value = t < this.Tc - .1 ? SU + .34 : -99; const D = this.disco, L = this.loto; D.material.uniforms.uA.value = s.di; D.material.uniforms.uG.value = s.gi + t * .03; D.scale.setScalar(this.tam * s.de); D.position.y = mezcla(.35, .05, suave((t - 1.5) / 2)); L.u.uAbre.value = .34 + s.flor * .66; L.scale.setScalar(this.tamL * mezcla(.35 * suave(t / .9), 1, s.flor)); L.position.y = SU + .02 - s.zona * .62; L.u.uG.value = .15 + s.flor * 1.1; L.rotation.y = t * .12; }
}

/* Shiva: el Ganges cae del cielo; él lo recibe y lo suelta, manso, en siete corrientes. */
class Shiva extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [.65, 1.25, 2.1], T: 3.7, fondo: mundo({ suelo: 'agua', horizonte: [.13, .19, .32], alto: [.010, .016, .06], piso: [.02, .07, .12], luz: [.6, 1.05, 1.5], estrellas: .09, disco: { p: M.vertical ? [-.13, .31] : [-.30, .20], c: [1.1, 1.15, 1.2], r: .036, halo: 5, luna: [.018, .010] }, lejos: 11, niebla: .09, masCielo: `for(int i=0;i<3;i++){float fi=float(i);float x=s.x*(1.5-fi*.28)+fi*.31;float n=fb(vec2(x*.42,.13+fi*.2));float cr=.02+pow(abs(1.-abs(fract(x*1.25+fi*.4)*2.-1.)),1.25)*(.17-fi*.045)+(n-.5)*.10+(fb(vec2(x*1.8,.5))-.5)*.035;cr*=1.55;float k=smoothstep(.0025,-.0025,s.y-cr);float l=clamp((fb(vec2(x*.9+s.y*1.3,s.y*1.1+fi*.3))-fb(vec2(x*.9+s.y*1.3+.02,s.y*1.1+fi*.3+.015)))*7.+.42,0.,1.);float ni=smoothstep(cr*.35,cr*.75,s.y+(n-.5)*.05);vec3 m=mix(vec3(.05,.07,.13),vec3(.62,.76,1.0),ni)*(.25+l*1.1);m=mix(m,vec3(.13,.19,.32),.62-fi*.20);c=mix(c,m,k);}` }) });
    const { esc, tl, s, Tc } = this; this.cae = new Trazo({ lineas: [[[0, 6, -.05], [0, 3.6, -.05], [0, 1.5, -.05]]], an: M.vertical ? .42 : .55, c: [.55, .85, 1.15], suave: 30, orden: 9, agua: true });
    const B = Math.min(2.1, this.an * .48), li = [0, 1, 2, 3, 4, 5, 6].map(i => { const k = (i - 3) / 3, x = k * B, z = .30 - Math.abs(k) * .5; return [[k * .35, 1.52, z * .3], [k * .85 + Math.sign(k) * .1, 1.66 - Math.abs(k) * .05, z], [x * .92, 1.05, z], [x, 0, z], [x * 1.02, SU, z]]; });
    this.siete = li.map((l, i) => new Trazo({ lineas: [l], an: i === 3 ? .10 : .085, c: [.60, .92, 1.2], suave: 40, orden: i === 3 ? 13 : 8.5, agua: true })); this.siete[3].visible = false;
    const agua = { c0: [.95, 1.1, 1.2], c1: [.25, .5, .72] }, L6 = li.filter((_, i) => i !== 3); this.salpica = new Particulas({ tipo: 'gota', n: 520, semilla: 9, orden: 14, gen: (r, q, i) => { const l = L6[i % 6].at(-1); return { p: [l[0] + (r() - .5) * .2, SU, l[2] + .05], v: [(r() - .5) * 1.6, .8 + r() * 2.2, r() * .8], t0: 2.75 + r() * 1.6, vida: .5 + r() * .5, tam: .006 + r() * r() * .020 }; }, arr: .5, bucle: 1.6, grav: [0, -6, 0], suelo: SU - .1, estira: .010, ...agua });
    esc.add(this.cae, ...this.siete, this.salpica, salto('gota', .95, { p: [0, 1.42, 0], v: 4.2, n: 620, ancho: .8, arriba: .7, dura: 2.2, tam: .013, vida: .9, ...agua }), bruma([.30, .40, .55], { k: .30, z0: -4, z1: 0 }), this.nube = new Humo({ n: 26, semilla: 12, orden: 9, gen: r => { const a = r() * TAU; return { p: [Math.cos(a) * .5, 1.45, .0], v: [Math.cos(a) * (.8 + r()), .3 + r() * .9, .2], t0: .95 + r() * 2.2, vida: 1.2 + r() * .8, tam: .35 + r() * .4 }; }, arr: 1.4, c0: [.18, .28, .40], c1: [.70, .85, 1.0], k: .38 })); this.leves.push(this.nube);
    Object.assign(s, { ver: 1, osc: .30, ca: 0, fi: -1, si: 0, g: .3, camY: .3, miraY: .25, camZ: 1.08, moj: 0, luz: .3 });
    tl.to(s, { ca: 1.01, duration: .65, ease: 'power2.in' }, .32).to(s, { moj: .7, osc: .75, duration: .8 }, .97).to(s, { b: 1, luz: 1, duration: 1.5 }, 1).to(s, { si: 1.01, duration: 1.15, ease: 'power1.in' }, 1.65).to(s, { miraY: -.12, camZ: 1.05, duration: 2.2, ease: 'sine.inOut' }, 1.2).to(s, { g: 1.1, osc: 1, duration: .8 }, Tc - .9).to(s, { fi: 1.01, duration: .7, ease: 'power1.in' }, Tc - .1).to(s, { moj: .1, duration: 1.5 }, Tc).to(s, { g: .55, b: .4, duration: 1.5 }, Tc + .3);
    this.golpe(.97, { flash: .06, temblor: .8, onda: .03, zoom: .1, expo: 1.12 }); this.remate({ golpe: { flash: .12, temblor: .35 } });
  }
  vive() { const s = this.s, u = this.carta.u; u.uLuzG.value = s.osc; u.uMojado.value = s.moj; this.cae.u.uCab.value = s.ca; this.cae.u.uFin.value = s.fi; this.cae.visible = s.ca > 0 && s.fi < 1; const k = 1 - suave(s.zona) * .75; this.siete.forEach((m, i) => { m.u.uCab.value = s.si; m.u.uK.value = k; m.visible = i !== 3 && s.si > .01; }); this.salpica.u.uK.value = k; }
}

/* Krishna: levanta el monte Govárdhana como un paraguas y todos se salvan de la tormenta. */
class Krishna extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.55, 1.35, 1.75], T: 3.6, fondo: mundo({ suelo: 'piedra', horizonte: [.15, .20, .27], alto: [.02, .03, .06], piso: [.05, .11, .06], luz: [.8, 1.0, .8], nubes: { c0: [.035, .045, .07], c1: [.26, .32, .40], k: .9, de: .34 }, lejos: 7, niebla: .10, despeja: true, masCielo: `c=mix(c,mix(vec3(.95,.68,.44),vec3(.16,.42,.78),smoothstep(0.,.36,h)),uA*.85);`, masPiso: `{float pa=fb(q*.45)*.5+fb(q*1.7)*.5;c=c*.35+mix(vec3(.018,.045,.018),vec3(.10,.19,.06),smoothstep(.3,.75,pa))*(.55+uG*.9*exp(-r0*.5)+uA*.6+uR*.6);}` }) });
    const { esc, tl, s, Tc } = this; this.monte = piedra(une([isla({ semilla: 6, hondo: .62, pasto: [.14, .34, .10], piedra: [.36, .28, .22], detalle: M.liviano ? 10 : 16 })]), { lp: [0, -1.4, .7], lc: [1.5, 1.2, .7], k: .7, esc: 1.2 }); this.monte.renderOrder = 7; const g = this.monte.geometry.attributes.position; for (let i = 0; i < g.count; i++) if (g.getY(i) > -.09) { const x = g.getX(i), z = g.getZ(i), r = Math.hypot(x, z); g.setY(i, g.getY(i) + .62 * Math.max(0, 1 - r * r) * (1 + .35 * Math.sin(x * 5 + 1) * Math.cos(z * 4))); } this.monte.geometry.computeVertexNormals();
    this.R = Math.min(2.0, this.an * .52); const R = this.R;
    this.lluvia = new Particulas({ tipo: 'chispa', n: 620, semilla: 4, orden: 18, gen: r => { const f = r() < .55, x = (r() - .5) * 9, z = f ? -4 + r() * 2.6 : -1.3 + r() * 3.6; return { p: [f || Math.abs(x) > R + .1 ? x : Math.sign(x || 1) * (R + .1 + r() * 1.5), 4.6, z], v: [-.8, -11 - r() * 4, 0], t0: -r() * .7, vida: .7, tam: .0055 }; }, arr: .01, bucle: .7, estira: .018, c0: [.40, .50, .62], c1: [.30, .40, .52] });
    esc.add(this.monte, this.lluvia, this.ra = new Rayos({ max: 500, c: [1.6, 2.0, 3.2] }), polvareda(.75, [.42, .36, .28], { k: .7, y: SU + .1, v: 2.6 }), new Rocas({ n: 40, semilla: 6, gen: r => ({ p: [(r() - .5) * 2.4, .9 + r() * .3, (r() - .5) * .8], v: [(r() - .5) * .8, 0, .3 + r()], t0: 1.0 + r() * 1.0, vida: 1.3 + r() * .8, tam: .02 + r() * r() * .06 }), arr: .3, grav: [0, -7, 0], suelo: SU + .02, foco: [0, 0, 1], focoC: [.6, .5, .3] }), bruma([.28, .33, .38], { k: .28 }), junta([.9, 1.8, 1.9], 2.2, 1.1),
      new Hojas({ forma: 'petalo', n: 110, semilla: 5, asp: .62, vuelta: 1.8, gen: r => ({ p: [(r() - .5) * 4.6, 1.2 + r() * 2.4, -1.2 + r() * 2.2], v: [(r() - .5) * .8, -.35 - r() * .5, 0], t0: Tc - .1 + r() * 1.6, vida: 4 + r() * 3, tam: .035 + r() * .045 }), arr: .1, turb: 1.3, c0: [1.0, .62, .14], c1: [1.0, .34, .42], focoC: [.8, .8, .7] }), new Hojas({ forma: 'pluma', n: 26, semilla: 15, asp: .34, vuelta: 1.4, gen: r => { const a = r() * TAU, v = 1 + r() * 2; return { p: [Math.cos(a) * .8, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .6, (r() - .3) * 2], t0: Tc + r() * .2, vida: 3.5 + r() * 3, tam: .09 + r() * .07 }; }, arr: 1.3, grav: [0, -.35, 0], turb: 1.2, c0: [.05, .55, .42], c1: [.10, .32, .78], focoC: [1, 1.5, 1.2] }));
    Object.assign(s, { ver: 0, mo: 0, ll: 1, g: .25, camY: .2, miraY: -.1, camZ: 1.03, y: -.55, e: .45, ry: -Math.PI });
    tl.to(s, { mo: 1, duration: 1.5, ease: 'power2.inOut' }, .7).to(s, { camZ: 1.12, miraY: .10, duration: 2, ease: 'sine.inOut' }, .6).set(s, { ver: 1 }, 1.5).to(s, { ry: 0, duration: 1.4, ease: 'power2.inOut' }, 1.5).to(s, { e: .74, y: -.42, duration: 1.4, ease: 'power2.out' }, 1.5).to(s, { g: 1.1, luz: .9, duration: 1.2 }, 1.8).to(s, { mo: 2.1, duration: .9, ease: 'power2.in' }, Tc - .75).to(s, { e: 1, y: 0, duration: .5, ease: 'power2.in' }, Tc - .5).to(s, { ll: 0, duration: .7 }, Tc - .2).to(s, { a: 1, duration: 1.4 }, Tc - .1).to(s, { g: .6, duration: 1.4 }, Tc + .3);
    this.golpe(.78, { flash: .04, temblor: .9, onda: .02, zoom: 0, expo: 1.05 }); this.remate({ golpe: { flash: .12, temblor: .4 } });
  }
  vive(t) {
    const s = this.s, m = this.monte; m.position.set(0, mezcla(SU - .12, 1.46, Math.min(1, s.mo)) + Math.max(0, s.mo - 1) * 3.2 + (s.mo > .9 && s.mo < 1.01 ? Math.sin(t * 17) * .006 : 0), -.35); m.scale.set(this.R, 1.02, 1.25); m.rotation.y = .5 + t * .03; m.visible = s.mo < 2.05; this.lluvia.u.uK.value = s.ll; this.lluvia.visible = s.ll > .01; let l = 0;
    const R = this.ra; R.limpia(); [[.35, [-1.6, 4.6, -4.5], [-2.0, -.4, -4.5]], [1.55, [1.9, 4.6, -4.5], [1.4, -.4, -4.5]], [2.45, [-1.1, 4.6, -4.5], [-1.8, -.4, -4.5]]].forEach(([t0, a, b], i) => { const k = (t - t0) / .3; if (k < 0 || k > 1) return; const q = Math.floor((t - t0) / .05), ba = (1 - k) ** .8, br = ba * (q % 2 ? .75 : 1); R.traza(a, b, azar(i * 91 + (q >> 1) * 7 + 3), { amp: .16, an: .032, br, ramas: 3 }); l = ba * .8; }); R.sube(); this.fondo.u.uR.value = l;
  }
}

/* Rama: el arco de Shiva, que nadie podía ni levantar. Él lo tensa hasta que se parte. */
class Rama extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.0, 1.45, .5], T: 3.4, fondo: mundo({ suelo: 'piedra', horizonte: [.09, .13, .11], alto: [.012, .022, .035], piso: [.10, .11, .085], luz: [1.5, 1.15, .45], nubes: { c0: [.02, .035, .035], c1: [.16, .21, .16], k: .6 }, lejos: 7, niebla: .10 }) });
    const { esc, tl, s, Tc } = this; this.arco = new Rayos({ max: 300, c: [1.9, 1.05, .28], orden: 15 }); this.cuerda = new Rayos({ max: 200, c: [1.6, 1.7, 2.0], orden: 16 }); this.flecha = new Rayos({ max: 60, c: [2.6, 1.5, .5], orden: 17 }); this.arco.u.uK.value = .50; this.cuerda.u.uK.value = this.flecha.u.uK.value = .7;
    esc.add(this.arco, this.cuerda, this.flecha, bruma([.24, .27, .20], { k: .28 }), junta(ORO, .7, 2.2, { n: 460, radio: 1.2 }), salto('chispa', Tc, { p: [0, 0, .1], v: 8, n: 420, arriba: .8, grav: -4, ancho: .5, c0: [5, 3.4, 1.4], c1: [2, 1, .2] }), new Hojas({ forma: 'petalo', n: 80, semilla: 5, asp: .6, vuelta: 1.8, gen: r => { const a = r() * TAU, v = .9 + r() * 2.4; return { p: [Math.cos(a) * .7, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + 1, (r() - .3) * 2], t0: Tc + r() * .3, vida: 3 + r() * 3, tam: .035 + r() * .045 }; }, arr: 1.3, grav: [0, -.45, 0], turb: 1.2, c0: [1, .55, .12], c1: [1, .78, .30], focoC: [1, .8, .5] }));
    Object.assign(s, { ver: 0, na: 0, te: 0, ro: 0, ak: 1, g: .15, camY: .15, miraY: -.05, camZ: 1.0, e: .15, ry: -Math.PI });
    tl.to(s, { na: 1, duration: .9, ease: 'power2.out' }, .25).to(s, { te: .45, duration: .7, ease: 'power2.out' }, 1.15).to(s, { te: .62, duration: .5 }, 1.95).to(s, { te: 1, duration: Tc - 2.5, ease: 'power2.in' }, 2.45).to(s, { g: 1.4, duration: 1.4, ease: 'power2.in' }, Tc - 1.4).to(s, { temblor: .30, duration: .8, ease: 'power2.in' }, Tc - .85).to(s, { camZ: 1.05, duration: 2.8, ease: 'sine.inOut' }, .3)
      .set(s, { ver: 1 }, Tc - .2).to(s, { e: 1, ry: 0, duration: .2, ease: 'power2.in' }, Tc - .2).to(s, { ro: 1, duration: .8, ease: 'power2.out' }, Tc).to(s, { ak: 0, duration: .8, ease: 'power1.in' }, Tc).to(s, { g: .6, duration: 1.3 }, Tc + .3);
    this.remate({ golpe: { flash: .28, temblor: 1.1, onda: .055 } });
  }
  vive(t) {
    const s = this.s, A = this.arco, C = this.cuerda, F = this.flecha, H = 1.55, te = s.te; A.limpia(); C.limpia(); F.limpia();
    if (s.ak > .01) for (const k of [-1, 1]) {
      // media rama del arco: doble curva que se cierra a medida que se tensa
      const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, y = u * H * (1 - te * .20) * k, x = -.42 - .10 * Math.sin(u * 3.1) + (u * u) * (.55 + te * .75) - .16 * Math.max(0, u - .82) * 5 * (1 - te * .4); const g = s.ro * k * 1.3, cx = -.42, X = x - cx, c = Math.cos(g), z = Math.sin(g); P.push([cx + X * c - y * z - s.ro * .9 * (1 + .3 * k), X * z + y * c + s.ro * k * .8 - s.ro * s.ro * .4, .15]); }
      const n = Math.max(2, Math.ceil(P.length * s.na)), Q = P.slice(0, n), br = s.ak * (.8 + te * .7); A.cinta(Q, .085, [br, .45]); A.cinta(Q.map(p => [p[0] + .05, p[1], .15]), .03, [br * .8, .4]); for (const u of [3, 9, 15, 21]) if (n > u + 1) A.cinta([P[u], P[u + 1]], .13, [br * .7, 1]);
      if (s.na > .98 && s.ro < .02) { const q = [mezcla(P[26][0], 1.15, te), 0, .15]; C.cinta([P[26], [mezcla(P[26][0], q[0], .5), P[26][1] * .5, .15], q], .022, [.9 + te, 1]); }
    }
    if (te > .02 && s.ro < .02) { const x1 = mezcla(.2, 1.15, te); F.cinta([[x1, 0, .16], [x1 - 1.8, 0, .16]], .028, [te * 1.4, 1]); F.cinta([[x1 - 1.55, .10, .16], [x1 - 1.86, 0, .16]], .03, [te * 1.6, .3]); F.cinta([[x1 - 1.55, -.10, .16], [x1 - 1.86, 0, .16]], .03, [te * 1.6, .3]); }
    A.sube(); C.sube(); F.sube();
  }
}

export default { vishnu: Vishnu, shiva: Shiva, krishna: Krishna, rama: Rama };
