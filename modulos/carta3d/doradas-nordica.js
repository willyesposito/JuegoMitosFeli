// Entradas doradas de la mitología nórdica
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, vuelta } from './doradas.js';
import { Particulas, Humo, Anillo, Fondo } from './efectos.js';
import { Rayos, Rocas, Hojas, Ave, Trazo, mundo } from './efectos-dorados.js';
import { Cerrada } from './carta.js';

/* Thor: la tormenta. La carta cae con el rayo, parte el piso y sube entre truenos. Es la escena de muestra. */
const T1 = 1.55, T2 = 3.0, T3 = 4.15;
const tormenta = () => new Fondo(`uniform vec3 uRayo;uniform float uGri,uLe;uniform vec2 uL2;
      float nube(vec2 p){float w=fb(p*.35+uT*.006);return fb(p*.8+vec2(uT*.012,0.)+w*.25)*.62+fb(p*2.1-vec2(uT*.02,uT*.008)+w*.4)*.26+texture2D(uN,p*1.6+w*.3+uT*.01).g*.12;}
      vec3 cielo(vec3 d){vec2 s0=d.xy/-d.z;vec2 p=vec2(s0.x*.95,s0.y*1.5)*(.62-s0.y*.35);float n=nube(p),n2=nube(p+vec2(.018,-.02));float rel=clamp((n-n2)*3.2+.5,0.,1.);
        vec3 c=mix(vec3(.026,.036,.066),vec3(.20,.26,.37),smoothstep(.34,.66,n)*(.25+rel*1.2));
        vec2 s=d.xy/-d.z;float f=exp(-dot((s-uRayo.xy)*vec2(1.1,.9),(s-uRayo.xy)*vec2(1.1,.9))*3.2)*uRayo.z;float f2=exp(-dot(s-uL2,s-uL2)*7.)*uLe;c+=vec3(.42,.62,1.05)*(f+f2)*(.18+smoothstep(.3,.75,n)*(.4+rel*1.3));
        c=mix(vec3(.055,.075,.115)+vec3(.12,.2,.38)*uRayo.z*.35,c,smoothstep(0.,.22,d.y));return c;}
      void main(){vec3 d=normalize(vR);vec3 c;if(d.y>0.){c=cielo(d);}else{float t=(${SU.toFixed(2)}-cameraPosition.y)/d.y;vec3 p=cameraPosition+d*t;vec2 q=p.xz;float r=length(q);
        float n=fb(q*.21),a=fb(q*.21+vec2(.006,0.)),b=fb(q*.21+vec2(0.,.006));vec3 nn=normalize(vec3((n-a)*9.,1.,(n-b)*9.));
        float losa=texture2D(uN,q*.13+.2).b;float jun=smoothstep(.0,.16,losa);vec3 pi=vec3(.050,.056,.072)*(.35+n*1.3)*mix(.25,1.,jun);
        vec3 L=vec3(0.,1.2,.3)-p;float ll=dot(L,L);pi+=vec3(.35,.6,1.2)*(.35+n)*jun*max(dot(nn,normalize(L)),0.)/(1.+ll*.55)*(uGri*1.0+uRayo.z*1.5);
        vec3 rr=reflect(d,nn);rr.y=abs(rr.y);float fr=.05+.6*pow(1.-max(dot(-d,nn),0.),4.);float mo=smoothstep(.42,.60,fb(q*.09+.4));vec3 re=cielo(rr);vec4 rc=refl(p,reflect(d,normalize(vec3((n-a)*1.6,1.,(n-b)*1.6))),.03);re=mix(re,rc.rgb*.8,rc.a);pi=mix(pi,re,clamp(fr*(.35+mo*1.4),0.,1.));
        vec2 g=q*.24+(fb(q*.4)-.5)*.10;float e=texture2D(uN,g).b;float e2=texture2D(uN,g*2.1+.3).b;float cr=exp(-e*13.)+exp(-e2*12.)*.30*smoothstep(1.9,.4,r);float al=smoothstep(uGri*4.6+.05,uGri*1.0,r)*step(.001,uGri);
        float pul=.75+.25*sin(uT*9.-r*5.);pi*=1.-.8*clamp(exp(-e*6.),0.,1.)*al;pi+=(vec3(.4,.95,2.6)*cr*2.+vec3(1.6)*pow(cr,4.)*1.3)*al*pul*min(uGri,1.)+vec3(.10,.24,.60)*exp(-r*.9)*uGri*.55;
        c=mix(pi,vec3(.055,.075,.115)+vec3(.12,.2,.38)*uRayo.z*.35,1.-exp(-max(t-7.,0.)*.055));}
        gl_FragColor=vec4(c,1.);}`, { uRayo: { value: new T.Vector3 }, uGri: { value: 0 }, uLe: { value: 0 }, uL2: { value: new T.Vector2 } });
class Thor extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [.55, 1.15, 2.6], T: T3, fino: true, chispas: 0, humo: false, motas: 0, luzD: [0, .35, .7], fondo: tormenta() }); const { esc, tl, s } = this;
    this.luzC = [.45, .8, 1.7]; s.vin = .72; s.brillo = .55; this.flashC = [.78, .88, 1]; this.halo.u.uLengua.value = 1.6; this.haces.u.uC.value.set(.35, .62, 1.3);
    this.rayos = new Rayos({ max: 1600 }); this.arcos = new Rayos({ max: 1100, orden: 25, c: [1.0, 1.9, 4.2] });
    const polvo = (n, sem, orden, z, sube, k) => new Humo({ n, semilla: sem, orden, prof: false, gen: (r, q) => { const a = q * 6.283 + r() * .3, v = 2.4 + r() * 3.6; return { p: [Math.cos(a) * .5, SU + .05 + r() * .12, z], v: [Math.cos(a) * v, sube + r() * sube, z * (.5 + r() * 2)], t0: T1 + r() * .08, vida: 1.7 + r() * 1.5, tam: .5 + r() * .75 }; }, arr: 2.3, suelo: SU + .1, c0: [.06, .07, .095], c1: [.42, .47, .56], foco: [0, -1, .3], focoC: [.2, .35, .8], radio: 1.2, k });
    this.polvo = polvo(30, 3, 9, -.6, .6, .7); this.polvoF = polvo(20, 13, 13, .5, .22, .42);
    this.niebla = new Humo({ n: 20, semilla: 9, orden: 9, nace: false, prof: false, rota: 1, gen: r => ({ p: [(r() - .5) * 6, SU + .2 + r() * .2, -2.5 + r() * 3.2], v: [.12 + r() * .12, 0, 0], t0: -r() * 9, vida: 9, tam: .9 + r() * .9 }), arr: .01, bucle: 9, c0: [.03, .04, .06], c1: [.13, .165, .22], k: .30, foco: [0, -1.5, 0], focoC: [.05, .12, .3], radio: 1.4 });
    this.rocas = new Rocas({ n: 70, semilla: 6, gen: r => { const a = r() * 6.28, v = .8 + r() * 3.4; return { p: [Math.cos(a) * .5, SU + .02, Math.sin(a) * .2 + .1], v: [Math.cos(a) * v, 2.4 + r() * 5.2, Math.sin(a) * v * .8 + .5], t0: T1 + r() * .05, vida: 1.6 + r() * 1.6, tam: .02 + r() * r() * .10 }; }, arr: .35, grav: [0, -9.5, 0], suelo: SU + .02, foco: [0, -.8, .5], focoC: [.22, .42, .85] });
    this.chispas = new Particulas({ tipo: 'chispa', n: 420, semilla: 8, orden: 21, gen: r => { const a = r() * 6.28, v = 1 + r() * 7; return { p: [(r() - .5) * 1.6, SU + .1, .1], v: [Math.cos(a) * v, 1 + r() * 6, Math.sin(a) * v * .5], t0: T1 + r() * .05, vida: .4 + r() * 1.1, tam: .008 + r() * .010 }; }, arr: 1.5, grav: [0, -6, 0], suelo: SU + .01, estira: .022, c0: [2.4, 3.6, 6], c1: [.3, .8, 2.6] });
    this.chispas2 = new Particulas({ tipo: 'chispa', n: 420, semilla: 18, orden: 21, gen: r => { const a = r() * 6.28, v = 1 + r() * 6.5; return { p: [Math.cos(a) * .9, Math.sin(a) * 1.2, .1], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 5], t0: T3 + r() * .05, vida: .5 + r() * 1.2, tam: .007 + r() * .011 }; }, arr: 2.1, grav: [0, -2.4, 0], turb: .7, estira: .022, c0: [2.8, 3.8, 6], c1: [.35, .8, 2.6] });
    this.lluvia = new Particulas({ tipo: 'chispa', n: 260, semilla: 4, orden: 26, prof: false, gen: r => ({ p: [(r() - .5) * 8, 5, -3 + r() * 6.5], v: [-.9, -13 - r() * 4, 0], t0: -r() * .8, vida: .8, tam: .0045 }), arr: .01, bucle: .8, estira: .016, c0: [.15, .18, .24], c1: [.15, .18, .24] });
    this.motas = new Particulas({ tipo: 'brasa', n: 80, semilla: 5, orden: 22, gen: r => { const a = r() * 6.28; return { p: [Math.cos(a) * 1.6, -1.6 + r() * 3, Math.sin(a) * .9], v: [(r() - .5) * .3, .2 + r() * .4, 0], t0: T3 + r() * 4, vida: 2 + r() * 2, tam: .012 + r() * .02 }; }, bucle: 4, arr: .1, turb: 1, c0: [1.1, 2.0, 4], c1: [.3, .6, 2] });
    this.a1 = new Anillo([.7, 1.4, 3.2], { piso: true, tam: 4.6 }); this.a1.position.y = SU + .02;
    esc.add(this.a1, this.niebla, this.rayos, this.arcos, this.polvo, this.polvoF, this.rocas, this.chispas, this.chispas2, this.lluvia, this.motas); this.leves.push(this.polvoF);
    Object.assign(s, { ver: 0, gri: 0, arcos: 0, an1: 0, refl: 0, camY: .1, miraY: .75, camZ: 1.08, y: 9, ry: Math.PI, rx: -.10, rz: .10 });
    // [inicio, duración, desde, hasta, grosor, luz]
    this.golpes = [[.28, .2, [-1.9, 4.6, -5], [-2.7, -.4, -5], .03, .5], [.82, .22, [2.2, 4.8, -5], [1.3, -.3, -5], .035, .7], [1.26, .2, [-.6, 5, -4], [-1.5, -.2, -4], .035, .8],
    [T1 - .03, .46, [.35, 5.2, -.1], [0, SU, .1], .085, 1.7], [T1 + .06, .3, [-1.5, 5, -1], [-.7, SU, -.4], .045, 1], [T2 - .55, .22, [1.3, 5, -.5], [.55, .55, .1], .05, 1], [T2 - .28, .24, [-1.2, 5, -.5], [-.7, .5, .1], .05, 1.1], [T2 - .02, .34, [.1, 5.2, 0], [0, .7, .1], .07, 1.5],
    [T3 - .05, .5, [0, 5.2, -.7], [0, 1.4, -.3], .09, 1.9], [T3, .42, [-2.2, 5, -1], [-1.05, .9, -.3], .06, 1], [T3 + .05, .42, [2.2, 5, -1], [1.05, .9, -.3], .06, 1], [T3 + .1, .3, [-1.0, -1.2, -.3], [-1.9, SU, -.2], .045, .8], [T3 + .1, .3, [1.0, -1.2, -.3], [1.9, SU, .1], .045, .8]];
    tl.set(s, { ver: 1 }, 1.2);
    tl.to(s, { y: -.62, duration: .26, ease: 'power2.in' }, T1 - .26).to(s, { miraY: -.22, camZ: 1.02, camY: 1.1, duration: .5, ease: 'power3.out' }, T1 - .12)
      .fromTo(s, { gri: 0 }, { gri: 1.15, duration: .55, ease: 'power3.out' }, T1).to(s, { gri: .5, duration: 1.1 }, T1 + .6).to(s, { refl: .55, duration: .2 }, T1)
      .fromTo(s, { an1: 0 }, { an1: 1, duration: 1.1, ease: 'none' }, T1).to(s, { luz: 1.3, arcos: 1, duration: .1 }, T1).to(s, { luz: .7, duration: .8 }, T1 + .2).to(s, { halo: .5, duration: .15 }, T1).to(s, { halo: .35, duration: .7 }, T1 + .2)
      .to(s, { camZ: .88, camY: 1.55, miraY: -.45, duration: 1.3, ease: 'sine.inOut' }, T1 + .25).to(s, { halo: .8, gri: 1, duration: .5, ease: 'power2.in' }, T2 - .5)
      .to(s, { y: .1, duration: 1.15, ease: 'power3.inOut' }, T2).to(s, { ry: Math.PI * 4, duration: T3 - T2 + .12, ease: 'power2.inOut' }, T2).to(s, { rx: 0, rz: 0, duration: 1 }, T2).to(s, { camZ: 1.05, camY: 1.0, miraY: -.16, duration: 1.2, ease: 'power2.inOut' }, T2)
      .to(s, { gri: .8, arcos: .4, duration: 1.6 }, T3 + .25);
    this.golpe(T1, { flash: .32, temblor: 1.25, onda: .05, zoom: .3, expo: 1.25 }); this.remate({ ry: TAU * 2, golpe: { flash: .22, temblor: .8 } });
  }
  vive(t) {
    const s = this.s, c = this.carta, R = this.rayos, A = this.arcos, f = this.fondo.u; c.u.uCorte.value = t < T2 + .8 ? SU : -99; this.halo.u.uCorte.value = c.u.uCorte.value; this.foco = t < T2 ? [0, SU, 0] : [0, 0, 0];
    R.limpia(); let luz = 0, lx = 0, ly = 0;
    this.golpes.forEach(([t0, d, a, b, an, L], i) => { const k = (t - t0) / d; if (k < 0 || k > 1) return; const q = Math.floor((t - t0) / .05), r = azar(i * 91 + (q >> 1) * 7 + 3), ba = Math.pow(1 - k, .8), br = ba * (q % 2 ? .75 : 1); R.traza(a, b, r, { amp: .17, an, br, ramas: 5 }); if (L * ba * .8 > luz) { luz = L * ba * .8; lx = a[0] / 7; ly = .42; } });
    R.sube(); f.uRayo.value.set(lx, ly, luz); f.uGri.value = s.gri;
    const g = Math.floor(t / 2.3), rr = azar(g + 5), h = t - g * 2.3 - rr() * 1.4; f.uL2.value.set((rr() - .5) * .7, .3 + rr() * .25); f.uLe.value = h > 0 && h < .5 ? (1 - h * 2) * (Math.sin(h * 60) > -.2 ? 1 : .3) * .9 : 0;
    // arcos que corren por el marco
    A.limpia(); if (s.arcos > 0) { const q = Math.floor(t / .07), v = new T.Vector3; for (let i = 0; i < 6; i++) { const e = azar(Math.floor(q / 3) * 13 + i * 101)(); if (e > s.arcos * .75) continue; const r = azar(q * 31 + i * 7), r2 = azar(Math.floor(q / 3) * 17 + i * 5), a0 = r2() * 6.28, a1 = a0 + .25 + r2() * .8, P = a => { const k = Math.min(1.07 / Math.max(1e-4, Math.abs(Math.sin(a))), 1.42 / Math.max(1e-4, Math.abs(Math.cos(a)))); return c.localToWorld(v.set(Math.sin(a) * k, Math.cos(a) * k, .06)).toArray(); }; const am = (a0 + a1) / 2; if (t < T2 + .3 && Math.min(P(a0)[1], P(am)[1], P(a1)[1]) < SU) continue; A.traza(P(a0), P(am), r, { amp: .3, an: .016, br: .9, ramas: 1, niv: 4 }); A.traza(P(am), P(a1), r, { amp: .3, an: .014, br: .8, ramas: 1, niv: 4 }); } } A.sube();
    this.halo.u.uK.value = s.halo * (.85 + .15 * Math.sin(t * 31)); this.a1.pone(s.an1); f.uRefK.value = s.refl;
    const fc = .15 + luz * .5 + s.gri * .25; [this.polvo, this.polvoF].forEach(p => p.u.uFocoC.value.set(.32 * fc, .55 * fc, 1.15 * fc));
  }
}

// runas del futhark antiguo, como líneas en un cuadro de 1 de alto
const RUNAS = [[[[.2, 0], [.2, 1], [.7, .7]], [[.2, .7], [.7, .4]]], [[[.2, 0], [.2, 1], [.7, .72], [.2, .5], [.75, 0]]], [[[.5, 0], [.5, 1]], [[.1, .7], [.5, 1], [.9, .7]]], [[[.2, 0], [.2, 1]], [[.8, 0], [.8, 1]], [[.2, .65], [.8, .35]]], [[[.5, 0], [.5, 1]], [[.1, .95], [.5, .6], [.9, .95]]], [[[.15, 0], [.5, .4], [.85, 0]], [[.5, .4], [.15, .7], [.5, 1], [.85, .7], [.5, .4]]], [[[.7, 1], [.25, .62], [.7, .38], [.25, 0]]], [[[.2, 0], [.2, 1], [.8, .6]]], [[[.5, 0], [.5, 1]], [[.2, .7], [.8, .3]]], [[[.2, 0], [.8, 1]], [[.2, 1], [.8, 0]]], [[[.2, 0], [.2, 1], [.65, .75], [.2, .5]]], [[[.2, 0], [.2, 1], [.8, .5], [.8, 0]], [[.2, .55], [.8, .5]]]];
/* Odín: Hugin y Munin vuelven volando, dan una vuelta alrededor y encienden las runas. Arriba, la aurora. */
class Odin extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.55, 1.25, 1.9], T: 3.9, fondo: mundo({ suelo: 'nubes', horizonte: [.05, .10, .16], alto: [.008, .014, .045], piso: [.035, .05, .09], piso2: [.24, .34, .44], luz: [.45, 1.1, 1.3], estrellas: .07, lejos: 5, niebla: .2, masCielo: `{vec3 au=vec3(0.);for(int i=0;i<3;i++){float fi=float(i);float x=s.x*(1.1+fi*.35)+fi*.37;float b=.14+fi*.07+(fb(vec2(x*.35+uT*.010,.2+fi*.3))-.5)*.34;float y=(s.y-b)/(.30+fi*.06);float ra=.35+.9*fl(vec2(x*1.7+uT*.03,.4+fi*.2));float k=smoothstep(0.,.05,y)*exp(-max(y,0.)*3.6)*ra*step(0.,y)*smoothstep(0.,.06,s.y);au+=mix(vec3(.15,1.05,.60),vec3(.45,.30,1.15),clamp(y*1.6+fi*.15,0.,1.))*k;}c+=au*(.35+uA*.75);}` }) });
    const { esc, tl, s, Tc } = this, ave = () => new Ave({ c: [.022, .024, .036], c2: [.05, .055, .085], brillo: [.35, .75, 1.1], pico: [.05, .05, .06], tam: .60, largo: 1.25, ancho: .52, cola: .55, picoL: .15 }); this.cu = [ave(), ave()];
    this.R = Math.min(1.72, this.an * .43); this.runas = RUNAS.map((r, i) => { const a = Math.PI / 2 - i / RUNAS.length * TAU, h = M.vertical ? .27 : .34, x = Math.cos(a) * this.R, y = Math.sin(a) * 1.98 + .05; const m = new Trazo({ lineas: r.map(l => l.map(p => [x + (p[0] - .5) * h * .8, y + (p[1] - .5) * h, -.35])), an: .030, c: [.7, 1.7, 2.6], orden: 9.5 }); esc.add(m); return m; });
    esc.add(...this.cu, new Hojas({ forma: 'pluma', n: 46, semilla: 9, asp: .26, vuelta: 1.8, gen: r => { const a = r() * TAU, v = .9 + r() * 2.4; return { p: [Math.cos(a) * .7, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 2.4], t0: Tc - .05 + r() * .3, vida: 3 + r() * 3, tam: .08 + r() * .07 }; }, arr: 1.3, grav: [0, -.35, 0], turb: 1.3, c0: [.035, .04, .06], c1: [.07, .08, .12], focoC: [2.6, 5.5, 7.5] }), junta([.9, 1.8, 2.6], 2.6, .9), this.br = bruma([.24, .34, .42], { k: .34, z1: 1.2 })); this.leves.push(this.br);
    Object.assign(s, { ver: 0, g: .15, ru: 0, rk: 1, camY: .3, miraY: .30, camZ: 1.02, ry: -Math.PI, e: .1 });
    tl.to(s, { a: .8, duration: 2.4 }, .2).to(s, { ru: 13, duration: 1.9, ease: 'none' }, 1.35).to(s, { miraY: -.14, camZ: 1.05, duration: 2.6, ease: 'sine.inOut' }, .8).to(s, { g: 1.2, duration: .9, ease: 'power2.in' }, Tc - .95).set(s, { ver: 1 }, Tc - .55).to(s, { e: 1, ry: 0, duration: .55, ease: 'power2.in' }, Tc - .55).to(s, { a: 1.25, duration: .3 }, Tc).to(s, { rk: .5, g: .5, duration: 1.4 }, Tc + .4);
    this.remate({ golpe: { flash: .16, temblor: .6 } });
  }
  vive(t) {
    const s = this.s, Tc = this.Tc, W = this.an; this.runas.forEach((m, i) => { const k = Math.min(1, Math.max(0, s.ru - i)); m.visible = k > 0; m.u.uCab.value = k >= 1 ? 2 : k; m.u.uK.value = s.rk * mezcla(1, .35, s.zona) * (1 + 1.6 * Math.exp(-Math.max(0, s.ru - i - 1) * 1.6)); });
    this.cu.forEach((A, i) => { const L = i ? -1 : 1, T0 = .25 + i * .22, k = (t - T0) / (Tc - .25 - T0); A.visible = k > 0 && k < 1; if (!A.visible) return;
      A.sigue(x => { const q = (x - T0) / (Tc - .25 - T0), ent = suave(q / .34), a = L * (q * 7.4 - 1.2) + (i ? Math.PI : 0), r = mezcla(1.75, .25, suave((q - .72) / .28)), v = vuelta(a, r, mezcla(.75, .1, q) + Math.sin(q * 9 + i) * .2); return [mezcla(L * -(W * .6 + 1.5), v[0], ent), mezcla(1.7, v[1], ent), mezcla(-3.5, v[2] + .1, ent)]; }, t, { bate: 13, incl: .35 }); });
  }
}

/* Loki: cinco cartas iguales, boca abajo. Se mezclan, cuatro eran un truco y se van en humo verde. */
class Loki extends Dorada {
  static previo() { return Promise.all([0, 1, 2, 3].map(() => Cerrada.crea())); }
  constructor(M, c, otras) {
    super(M, c, { L: [.45, 1.9, .75], T: 4.2, fondo: mundo({ suelo: 'piedra', horizonte: [.03, .075, .06], alto: [.010, .014, .024], piso: [.07, .085, .08], luz: [.35, 1.3, .55], nubes: { c0: [.012, .03, .028], c1: [.08, .17, .13], k: .6 }, lejos: 6, niebla: .12 }) });
    const { esc, tl, s, Tc } = this; this.otras = otras; this.ex = Math.min(1.62, this.an * .355);
    this.humos = otras.map((o, i) => new Humo({ n: 12, semilla: 30 + i, orden: 12, gen: (r, q) => { const a = q * TAU; return { p: [Math.cos(a) * .22, Math.sin(a) * .34, .1], v: [Math.cos(a) * (.6 + r()), Math.sin(a) * (.6 + r()) + .5, .3], t0: r() * .06, vida: .55 + r() * .4, tam: .38 + r() * .34 }; }, reloj: true, arr: 1.9, c0: [.03, .12, .06], c1: [.22, .70, .34], cn: [.5, 1.9, .8], k: .62 }));
    this.llama = new Humo({ n: 22, semilla: 8, orden: 9, gen: (r, q) => { const a = q * TAU; return { p: [Math.cos(a) * 1.0, SU + .1, Math.sin(a) * .5 - .4], v: [Math.cos(a) * .3, 1.4 + r() * 1.6, 0], t0: Tc - .1 + r() * .5, vida: 1.6 + r() * 1.2, tam: .6 + r() * .6 }; }, arr: .8, c0: [.02, .10, .04], c1: [.20, .70, .32], cn: [.9, 3.2, 1.1], k: .6 });
    esc.add(...otras, ...this.humos, this.llama, bruma([.10, .26, .18], { k: .34 }));
    // qué lugar (0 a 4, de izquierda a derecha) ocupa cada carta después de cada cruce; la 0 es la de Loki
    this.orden = [[2, 0, 1, 3, 4], [3, 0, 1, 2, 4], [1, 0, 3, 2, 4], [1, 4, 3, 2, 0], [4, 1, 3, 2, 0], [0, 1, 3, 2, 4], [2, 1, 3, 0, 4]]; this.t0 = .75; this.paso = .36; this.van = [0, 1, 2, 3].map(i => 3.14 + i * .13);
    Object.assign(s, { ver: 1, g: .45, camY: .3, miraY: -.1, camZ: 1.02, luz: .2, bajo: 0, sal: 0 });
    tl.to(s, { g: .9, duration: 2.4 }, .4).to(s, { camZ: 1.06, duration: 3, ease: 'sine.inOut' }, .3).to(s, { bajo: 1, duration: .6, ease: 'power2.inOut' }, Tc - .60).to(s, { g: 1.3, duration: .2 }, Tc).to(s, { g: .5, duration: 1.5 }, Tc + .3);
    this.remate({ golpe: { flash: .14, temblor: .5 } });
  }
  // lugar de la carta i en el instante t
  lugar(i, t) {
    const O = this.orden, q = Math.max(0, (t - this.t0) / this.paso), n = Math.min(O.length - 1, Math.floor(q)), m = Math.min(O.length - 1, n + 1), k = suave(q - n), a = O[n][i], b = O[m][i], e = Math.sin(k * Math.PI) * Math.sign(b - a), ll = suave((t - .08 * i) / .55);
    const x = (mezcla(a, b, k) - 2) * this.ex * .5; return [x, -.05 + e * .10 + (1 - ll) * 3.4 + Math.sin(t * 2 + i) * .03, -.25 * Math.abs(mezcla(a, b, k) - 2) * .4 + e * .85];
  }
  vive(t) {
    const s = this.s, c = this.carta, E = this.an > 3.4 ? .40 : .36, e = this.M.cam;
    if (t < this.Tc) { const p = this.lugar(0, t), k = s.bajo; c.position.set(p[0] * (1 - k), p[1] * (1 - k), p[2] * (1 - k)); c.scale.setScalar(mezcla(E, s.e, k * k)); c.rotation.set(0, Math.PI * (1 + k), Math.sin(t * 9) * .03 * (1 - k)); c.prepara(e); }
    this.otras.forEach((o, i) => { const p = this.lugar(i + 1, t), T0 = this.van[i], h = this.humos[i]; o.visible = t < T0 + .05; o.position.set(...p); o.scale.setScalar(E * mezcla(1, .7, suave((t - T0 + .15) / .2))); o.rotation.set(0, Math.PI, Math.sin(t * 9 + i) * .03); o.u.uBrillo.value = Math.max(0, 1 - Math.abs(t - T0) * 9) * .6; if (o.visible) o.prepara(e); h.position.set(...p); h.u.uT.value = t - T0; h.visible = t > T0 && t < T0 + 1; });
  }
}

export default { thor: Thor, odin: Odin, loki: Loki };
