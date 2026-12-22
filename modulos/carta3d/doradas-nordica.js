// Entradas doradas de la mitología nórdica
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, vuelta } from './doradas.js';
import { MEZCLA, Particulas, Humo, Anillo, Fondo } from './efectos.js';
import { Rayos, Rocas, Hojas, Ave, Alas, Cinta, Trazo, mundo } from './efectos-dorados.js';
import { Cerrada } from './carta.js';

const ORO = [2.4, 1.55, .5];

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
    // la transformación: cada rayo cae en el marco y lo va dorando
    if (this.oro) { const u = this.Tr; this.golpes.push([T3 + .85, .3, [-1.7, 5, -.8], [-1.02, -1.0, .1], .055, 1], [T3 + 1.4, .3, [1.8, 5, -.8], [1.02, -.2, .1], .06, 1.1], [T3 + 1.9, .32, [-1.6, 5, -.6], [-1.02, .6, .1], .065, 1.2], [T3 + 2.35, .32, [1.4, 5, -.6], [.9, 1.36, .1], .07, 1.3],
      [u - .04, .55, [0, 5.2, -.5], [0, 1.4, .1], .10, 2.1], [u, .45, [-2.4, 5, -1], [-1.05, 1.2, -.2], .07, 1.2], [u + .05, .45, [2.4, 5, -1], [1.05, 1.2, -.2], .07, 1.2], [u + .1, .35, [-1, -1.2, -.2], [-2.1, SU, -.1], .05, .9], [u + .1, .35, [1, -1.2, -.2], [2.1, SU, .1], .05, .9]); }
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
    A.limpia(); const arcos = this.oro ? Math.max(s.arcos, 1.3 * s.funde) : s.arcos; if (arcos > 0) { const q = Math.floor(t / .07), v = new T.Vector3; for (let i = 0; i < 6; i++) { const e = azar(Math.floor(q / 3) * 13 + i * 101)(); if (e > arcos * .75) continue; const r = azar(q * 31 + i * 7), r2 = azar(Math.floor(q / 3) * 17 + i * 5), a0 = r2() * 6.28, a1 = a0 + .25 + r2() * .8, P = a => { const k = Math.min(1.07 / Math.max(1e-4, Math.abs(Math.sin(a))), 1.42 / Math.max(1e-4, Math.abs(Math.cos(a)))); return c.localToWorld(v.set(Math.sin(a) * k, Math.cos(a) * k, .06)).toArray(); }; const am = (a0 + a1) / 2; if (t < T2 + .3 && Math.min(P(a0)[1], P(am)[1], P(a1)[1]) < SU) continue; A.traza(P(a0), P(am), r, { amp: .3, an: .016, br: .9, ramas: 1, niv: 4 }); A.traza(P(am), P(a1), r, { amp: .3, an: .014, br: .8, ramas: 1, niv: 4 }); } } A.sube();
    if (this.oro) { const k = Math.min(1, s.conv + s.vida); A.u?.uC?.value.set(1 + 3.4 * k, 1.9 + .7 * k, 4.2 - 3.2 * k); }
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
    esc.add(...this.cu, new Hojas({ forma: 'pluma', n: 46, semilla: 9, asp: .26, vuelta: 1.8, gen: r => { const a = r() * TAU, v = .9 + r() * 2.4; return { p: [Math.cos(a) * .7, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 2.4], t0: this.Tr - .05 + r() * .3, vida: 3 + r() * 3, tam: .08 + r() * .07 }; }, arr: 1.3, grav: [0, -.35, 0], turb: 1.3, c0: [.035, .04, .06], c1: [.07, .08, .12], focoC: [2.6, 5.5, 7.5] }), junta([.9, 1.8, 2.6], 2.6, .9), this.br = bruma([.24, .34, .42], { k: .34, z1: 1.2 })); this.leves.push(this.br);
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

// uno de los dos gatos que tiran del carro de Freya, sentado y en líneas
const GATO = [
  [[.16, .52], [.14, .7], [.17, .79], [.25, .7], [.3, .64]], [[.3, .64], [.36, .65], [.4, .64]], [[.4, .64], [.46, .74], [.52, .78], [.53, .66], [.52, .56]], [[.52, .56], [.58, .47], [.62, .42], [.61, .37], [.55, .33], [.46, .3], [.38, .27]], // orejas y cara
  [[.16, .52], [.09, .38], [-.04, .24], [-.2, .08], [-.34, -.14], [-.42, -.4], [-.42, -.64], [-.34, -.8], [-.2, -.86]], [[.38, .27], [.43, .12], [.42, -.06], [.36, -.24], [.34, -.46], [.36, -.66], [.42, -.8], [.52, -.86], [.3, -.87], [.2, -.86]], [[.2, -.86], [.22, -.7], [.18, -.5], [.12, -.34]], [[-.12, -.28], [.02, -.36], [.09, -.52], [.04, -.7], [-.04, -.78], [.1, -.8], [.18, -.86], [-.2, -.86]], // lomo, pecho y patas
  [[-.34, -.8], [-.52, -.84], [-.7, -.78], [-.8, -.6], [-.76, -.42], [-.64, -.36], [-.6, -.46], [-.66, -.58], [-.58, -.68], [-.42, -.66]], [[.42, .5], [.47, .53], [.51, .49]], [[.52, .38], [.66, .36], [.78, .38]], [[.51, .35], [.64, .3], [.75, .28]], [[.14, .36], [.24, .28], [.38, .27]], [[-.14, .02], [-.1, -.06], [-.12, -.14]], [[-.28, -.24], [-.22, -.32], [-.24, -.42]]]; // cola, ojo, bigotes y pelaje
/* Freya: los hilos de su magia tejen el collar Brisingamen, piedra por piedra. Después se abre su capa de plumas de halcón. */
class Freya extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.1, 1.0, 1.25], T: 4.2, humo: false, fondo: mundo({ suelo: 'piedra', horizonte: [.15, .07, .13], alto: [.020, .012, .05], piso: [.10, .11, .07], luz: [1.5, .75, .85], estrellas: .06, nubes: { c0: [.045, .022, .05], c1: [.32, .15, .24], k: .55, de: .48 }, lejos: 6, niebla: .13, masCielo: `{vec3 au=vec3(0.);for(int i=0;i<2;i++){float fi=float(i);float x=s.x*(1.+fi*.4)+fi*.41;float b=.15+fi*.09+(fb(vec2(x*.35-uT*.010,.6+fi*.3))-.5)*.34;float y=(s.y-b)/(.32+fi*.06);float ra=.35+.9*fl(vec2(x*1.6+uT*.03,.2+fi*.2));float k=smoothstep(0.,.05,y)*exp(-max(y,0.)*3.4)*ra*step(0.,y)*smoothstep(0.,.06,s.y);au+=mix(vec3(1.05,.30,.62),vec3(.50,.25,1.0),clamp(y*1.5+fi*.2,0.,1.))*k;}c+=au*(.12+uA*.75);}`,
      masPiso: `{float pa=fb(q*.45)*.5+fb(q*1.7)*.5;c=c*.5+mix(vec3(.022,.034,.020),vec3(.13,.17,.07),smoothstep(.3,.75,pa))*(.5+uA*.7+uG*.8*exp(-r0*.5));float fo=smoothstep(.70,.78,texture2D(uN,q*1.3).g);c+=vec3(.75,.32,.50)*fo*(.15+uA*.4)*exp(-r0*.12);}` }) });
    const { esc, tl, s, Tc } = this;
    this.hilos = [0, 1, 2].map(i => new Cinta({ tipo: 'alma', largo: .42, gr: .020, f: i * 2.3, esp: [i * TAU / 3, 13 + i, 1.5 + i * .10, 0], y: i % 2 ? [1.7, -1.3] : [-1.6, 1.4], c0: [3.0, 1.3, 1.9], c1: [.75, .12, .50] }));
    // el collar: una sarta de cuentas de oro y otra de ámbar. uDi: cuánto está enhebrado · uGe: cuántas piedras se encendieron
    this.collar = disco(`uniform float uDi,uGe;vec4 cuenta(vec2 d,float g,float k,float luz){float r=length(d)/g;float m=smoothstep(1.,.90,r);float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(d/g,z);float l=max(0.,dot(n,normalize(vec3(-.45,.65,.6))));vec3 oro=vec3(1.05,.62,.18)*(.22+.85*l)+vec3(1.5,1.2,.7)*pow(l,18.);
        vec3 am=mix(vec3(.30,.05,.02),vec3(.95,.36,.05),.25+.6*l)*(.35+luz*.9)+vec3(1.9,.85,.18)*luz*(pow(max(0.,1.-length(d/g-vec2(.25,-.30))),1.6)*.9)+vec3(1.6)*smoothstep(.22,.08,length(d/g-vec2(-.30,.36)));return vec4(mix(oro,mix(oro,am,smoothstep(.80,.72,r)),k),m);}
      void sarta(inout vec3 c,inout float a,vec2 p,vec2 e,float N,float g0,float k,float tope){vec2 q=(p-vec2(0.,.42))/e;float an=atan(q.x,-q.y);float id=floor(an/6.28318*N+.5);float ce=id/N*6.28318;if(abs(ce)>tope)return;float ab=step((3.1416-abs(ce))/3.1416,uDi*1.02);if(ab<.5)return;float g=g0*mix(.45,1.,smoothstep(-.6,1.,cos(ce)));vec2 d=p-vec2(0.,.42)-vec2(sin(ce),-cos(ce))*e;float lz=clamp(uGe-abs(id),0.,1.);vec4 b=cuenta(d,g,k,lz);c=mix(c,b.rgb,b.a);a=max(a,b.a);if(k>.5){c+=vec3(1.7,.70,.20)*exp(-length(d)/g*1.6)*lz*.55*(1.+2.5*exp(-abs(uGe-abs(id)-.6)*4.));if(abs(id)<3.5){vec2 f=d+vec2(0.,g*1.95-.0);float gg=g*.55;f.y*=f.y>0.?.62:1.;vec4 h=cuenta(f,gg,1.,lz);c=mix(c,h.rgb,h.a);a=max(a,h.a);}}}
      void main(){vec2 p=vP*1.5;vec3 c=vec3(0.);float a=0.;sarta(c,a,p,vec2(.62,.80),46.,.042,0.,3.0);sarta(c,a,p,vec2(.80,1.10),22.,.118,1.,1.75);sarta(c,a,p,vec2(.71,.95),58.,.030,0.,1.9);gl_FragColor=vec4(c*uK,a*uK);}`, { uDi: { value: 0 }, uGe: { value: 0 } }, 1.5, 13, MEZCLA);
    this.alas = new Alas({ c: [[.52, .34, .20], [.30, .18, .12], [.96, .80, .58]], largo: M.vertical ? 1.2 : 1.8, z: -.30, orden: 8 }); this.alas.u.uLz.value.set(1.2, .62, .72);
    this.gatos = [-1, 1].map(k => { const e = M.vertical ? .50 : .74, g = new Trazo({ lineas: GATO.map(l => l.map(p => [p[0] * e, p[1] * e, 0])), an: .026, c: [2.4, 1.05, 1.35], orden: 7, suave: 26 }); g.position.set(k * (M.vertical ? this.an * .31 : this.an * .33), SU + .87 * e + .02, M.vertical ? .1 : -.4); g.scale.x = -k; esc.add(g); return g; });
    esc.add(...this.hilos, this.collar, this.alas, bruma([.34, .18, .27], { k: .24 }), junta([2.4, 1.1, 1.4], Tc - 1.1, .8),
      new Hojas({ forma: 'pluma', n: 60, semilla: 9, asp: .24, vuelta: 1.7, gen: r => { const a = r() * TAU, v = .9 + r() * 2.6; return { p: [Math.cos(a) * .8, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .7, (r() - .3) * 2.4], t0: this.Tr - .75 + r() * .9, vida: 3 + r() * 3, tam: .07 + r() * .07 }; }, arr: 1.3, grav: [0, -.38, 0], turb: 1.3, c0: [.62, .42, .28], c1: [1.0, .86, .68], focoC: [1.6, 1.1, 1.0] }),
      new Hojas({ forma: 'petalo', n: 70, semilla: 5, asp: .62, vuelta: 1.8, gen: r => ({ p: [(r() - .5) * 5, SU + .1, -2 + r() * 2.6], v: [(r() - .5) * .8, .5 + r() * 1.3, 0], t0: .4 + r() * 4, vida: 3 + r() * 3, tam: .025 + r() * .035 }), arr: .3, turb: 1.3, c0: [1, .55, .72], c1: [1, .80, .86], focoC: [.8, .5, .6] }));
    Object.assign(s, { ver: 0, hi: 0, hk: 1, di: 0, ge: 0, ck: 1, ce: 1, ab: 0, al: 0, ga: 0, gk: 1, g: .15, camY: .2, miraY: .02, camZ: .96, e: .12, ry: -Math.PI });
    tl.to(s, { hi: 1.35, duration: 2.2, ease: 'power1.inOut' }, .1).to(s, { a: 1, duration: 2.4 }, .3).to(s, { di: 1, duration: 1.15, ease: 'power1.inOut' }, .45).to(s, { ge: 7, duration: 1.35, ease: 'none' }, 1.55).to(s, { ga: 1.001, duration: 1.4, ease: 'power1.inOut' }, 1.1).to(s, { hk: 0, duration: .6 }, 2.2).to(s, { camZ: 1.05, miraY: -.13, duration: 2.8, ease: 'sine.inOut' }, 1.0)
      .to(s, { al: 1, duration: .45 }, Tc - 1.25).to(s, { ab: 1, duration: 1.05, ease: 'back.out(1.15)' }, Tc - 1.0).to(s, { g: 1.1, duration: 1, ease: 'power2.in' }, Tc - 1.0).to(s, { ce: 1.75, ck: 0, duration: .55, ease: 'power2.in' }, Tc - .65).set(s, { ver: 1 }, Tc - .5).to(s, { e: 1, ry: 0, duration: .5, ease: 'power2.in' }, Tc - .5).to(s, { gk: .55, g: .5, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .18, temblor: .4 } });
  }
  vive(t) {
    const s = this.s, C = this.collar, u = C.material.uniforms, A = this.alas; this.hilos.forEach((h, i) => { h.u.uCab.value = s.hi - i * .07; h.u.uK.value = s.hk; h.visible = s.hk > .01; }); u.uDi.value = s.di; u.uGe.value = s.ge; u.uK.value = s.ck; C.visible = s.ck > .01; C.scale.setScalar(1.5 * s.ce); C.position.set(0, .05 + Math.sin(t * 1.3) * .03, .1); C.rotation.z = Math.sin(t * 1.1) * .03;
    A.visible = s.al > .01; A.u.uK.value = s.al; A.u.uAbre.value = s.ab; A.scale.setScalar(mezcla(.75, 1.05, s.ab)); this.gatos.forEach(g => { g.u.uCab.value = s.ga; g.u.uK.value = s.gk * .75; });
  }
}

/* Sigurd: el ojo del dragón se abre y lo busca. La espada sube desde abajo, el ojo se cierra y se deshace en oro. Entonces entiende a los pájaros. */
class Sigurd extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [1.9, 1.45, .55], T: 4.35, humo: false, fondo: mundo({ suelo: 'piedra', horizonte: [.13, .15, .10], alto: [.03, .05, .06], piso: [.08, .10, .06], luz: [1.4, 1.1, .5], nubes: { c0: [.05, .06, .05], c1: [.40, .40, .28], k: .6 }, lejos: 6, niebla: .12, masCielo: `c+=(vec3(1.05,.72,.30)*exp(-h*3.0)+vec3(.24,.30,.26)*exp(-h*1.0))*uA;for(int i=0;i<2;i++){float fi=float(i);float x=s.x*(5.5+3.5*(1.-fi))+fi*3.7;float id=floor(x),fx=fract(x)-.5;float al=(.15+.13*fract(sin(id*37.1+fi)*91.7))*(.62+.55*fi);float y=h/al;float pi=(1.-y)*.52;float se=.10*fract(y*9.)*(1.-y);float ar=smoothstep(.02,-.02,abs(fx+.12*fract(id*.37))-pi+se);ar=max(ar,step(h,.030+.02*fi));c=mix(c,mix(vec3(.20,.17,.09),vec3(.022,.036,.026),fi)*(.4+uA*.9),ar);}`,
      masPiso: `{float pa=fb(q*.45)*.5+fb(q*1.7)*.5;c=c*.5+mix(vec3(.034,.044,.018),vec3(.17,.20,.06),smoothstep(.3,.75,pa))*(.4+uA*1.5+uG*.6*exp(-r0*.5));}` }) });
    const { esc, tl, s, Tc } = this, t1 = this.t1 = 2.35;
    this.ojo = disco(`uniform vec2 uE;uniform float uAb,uMi,uPu,uDe,uLu,uRe;
      void main(){vec2 p=vP*uE;p.y-=.10;vec2 q=mat2(.975,.222,-.222,.975)*p;float bo=max(0.,1.-q.x*q.x);float to=uAb*.60*pow(bo,.62)*(1.+.10*q.x)+.0,ba=-uAb*.40*pow(bo,.80);float dl=max(q.y-to,ba-q.y);dl=dl>0.?length(vec2(max(0.,abs(q.x)-1.)*.9,dl)):dl;float en=smoothstep(.012,-.012,dl)*step(abs(q.x),.995)*step(.01,uAb);
        // piel: escamas que crecen al alejarse del ojo
        vec2 g=q*vec2(.86,1.25)+vec2(0.,-.03);float r=length(g),a=atan(g.y,g.x);const float N=30.;vec2 e=vec2(log(max(r,.02))*N/6.28318*1.15,a/6.28318*N);e.y+=.5*mod(floor(e.x),2.);vec2 ce=floor(e),f=fract(e)-.5;float hh=fract(sin(dot(vec2(ce.x,mod(ce.y,N)),vec2(12.99,78.23)))*4375.5);
        float cu=length(f*vec2(1.,.92)+vec2(.10,0.));float al=smoothstep(.56,.30,cu);vec2 di=vec2(cos(a),sin(a));vec2 n2=(di*f.x+vec2(-di.y,di.x)*f.y)*1.7;vec3 n=normalize(vec3(n2,.62));
        float lz=max(0.,dot(n,normalize(vec3(-.4,.75,.55))));float ab=max(0.,dot(n,normalize(vec3(.15,-.9,.35))));float gr=fb(q*1.1)*.7+fb(q*4.)*.3;
        vec3 sk=mix(vec3(.020,.055,.030),vec3(.075,.135,.050),hh*.6+gr*.5);sk=mix(sk,vec3(.20,.13,.035),smoothstep(.75,.35,abs(dl)*2.4)*.55);vec3 c=sk*(.22+1.5*lz)*(.25+.75*al)+vec3(.55,.60,.30)*pow(lz,14.)*al*.40;c*=.45+.9*exp(-max(dl,0.)*1.9);c+=(sk*2.2+vec3(.35,.24,.08))*ab*al*uLu*exp(-length(p-vec2(0.,-1.5))*.55);
        c*=1.-.75*smoothstep(.16,.0,dl)*smoothstep(-.02,.02,dl)*.6;c+=vec3(.30,.22,.07)*smoothstep(.05,.0,abs(dl-.055))*(.35+lz);c+=vec3(1.4,.62,.10)*exp(-max(dl,0.)*7.)*uAb*.10;
        // el ojo
        vec2 m=q-vec2(uMi*.24,.05);float ri=length(m*vec2(1.,1.04)),an=atan(m.y,m.x);float fi=fb(vec2(an*1.9,ri*.55+.2))*.6+fb(vec2(an*5.2+.3,ri*1.1))*.4;vec3 ir=mix(vec3(1.9,1.25,.22),vec3(1.05,.34,.04),smoothstep(.10,.60,ri+(fi-.5)*.35));ir*=.45+1.15*fi;ir=mix(ir,vec3(.16,.05,.015),smoothstep(.50,.66,ri));ir+=vec3(1.4,1.0,.25)*exp(-pow((ri-.24)*13.,2.))*.35;
        float my=clamp(m.y/.47,-1.,1.);float ra=(.028+.14*uPu)*sqrt(max(0.,1.-my*my));float pu=smoothstep(.022,-.012,abs(m.x)-ra)*step(abs(m.y),.47);ir=mix(ir,vec3(.006,.004,.004),pu);
        ir+=vec3(1.7,1.8,2.1)*smoothstep(.013,.002,abs(m.x))*smoothstep(-.42,-.40,m.y)*step(m.y,-.42+uRe*.75)*step(.001,uRe)*1.4;
        ir*=.22+.78*smoothstep(0.,.24,to-q.y);ir*=.55+.45*smoothstep(0.,.10,q.y-ba);ir+=vec3(1.5,1.55,1.6)*smoothstep(.075,.045,length((q-vec2(-.20,.25*uAb+.03))*vec2(1.,1.35)))*uAb;ir+=vec3(.5,.45,.35)*smoothstep(.05,.0,abs(q.y-ba-.02))*uAb*.6;c=mix(c,ir,en);
        float R=length(p*vec2(.62,.55));c*=smoothstep(1.75,.35,R);float no=fb(p*.19+.3)*.60+fb(p.yx*.71)*.28+fb(p*1.9)*.12;float k=smoothstep(uDe*1.25-.12,uDe*1.25-.05,no);float bq=smoothstep(.10,.0,abs(no-uDe*1.25+.06))*step(.001,uDe)*step(uDe,.999);gl_FragColor=vec4(c*k+vec3(2.6,1.35,.32)*bq*smoothstep(1.9,.6,R),k);}`,
      { uE: { value: new T.Vector2 }, uAb: { value: 0 }, uMi: { value: 0 }, uPu: { value: 1 }, uDe: { value: 0 }, uLu: { value: 0 }, uRe: { value: 0 } }, 1, 10, MEZCLA); this.ojo.position.z = .2; const ex = this.an * .75 + .8, ey = this.al * .75 + .6; this.ojo.scale.set(ex, ey, 1); const w = this.w = Math.min(1.75, this.an * .47); this.ojo.material.uniforms.uE.value.set(ex / w, ey / w);
    // Gram, la espada que forjó Regin
    this.gram = disco(`uniform float uB;void main(){vec2 p=vec2(vP.x*.70,vP.y*2.1);float x=abs(p.x);float an=.118*(1.-.22*smoothstep(-.9,1.4,p.y))*smoothstep(1.95,1.45,p.y);float ho=smoothstep(.006,-.004,x-an)*step(-1.0,p.y)*step(p.y,1.95);float ca=smoothstep(.030,.018,x)*step(p.y,1.1)*step(-1.0,p.y);
        vec3 ac=mix(vec3(.50,.58,.68),vec3(1.25,1.32,1.45),step(0.,p.x)*.55+.30*fb(vec2(p.x*3.,p.y*.4)));ac=mix(ac,vec3(.26,.31,.40),ca);ac+=vec3(1.6,1.5,1.1)*exp(-pow((p.y-uB)*3.2,2.))*.9;ac+=vec3(.6)*smoothstep(an-.016,an,x);
        float gu=step(abs(p.y+1.06-.35*p.x*p.x),.055)*step(x,.42);float em=step(abs(p.y+1.32),.22)*step(x,.045);float po=smoothstep(.115,.105,length(p-vec2(0.,-1.62)));vec3 oro=vec3(1.05,.66,.22)*(.55+.7*smoothstep(-.06,.06,p.y+1.06-.35*p.x*p.x));vec3 cu=vec3(.26,.12,.06)*(.6+.6*step(.5,fract(p.y*14.+p.x*3.)));vec3 c=ac;float a=ho;c=mix(c,cu,em);a=max(a,em);c=mix(c,oro,gu);a=max(a,gu);c=mix(c,vec3(1.05,.66,.22)*(.5+.7*smoothstep(-.10,.08,p.y+1.62-p.x*.4)),po);a=max(a,po);
        float gl=exp(-max(0.,x-an)*9.)*smoothstep(-1.4,-.6,p.y)*smoothstep(2.1,1.6,p.y)*smoothstep(.70,.45,x);gl_FragColor=vec4((c*a+vec3(.75,.95,1.3)*gl*.35*(1.-a))*uK,a*uK);}`, { uB: { value: -2 } }, 1, 12, MEZCLA); this.gram.scale.set(.70, 2.1, 1); this.gram.position.z = .3;
    const ave = (c, c2) => new Ave({ c, c2, brillo: [.9, .8, .4], pico: [.10, .09, .08], tam: .42, largo: .95, ancho: .44, cola: .42, picoL: .13 }); this.av = [ave([.16, .26, .36], [.80, .52, .26]), ave([.13, .13, .14], [.80, .20, .14])];
    this.voz = this.av.map((_, i) => disco(`uniform float uA;void main(){float r=length(vP),a=atan(vP.y,vP.x);float k=0.;for(int i=0;i<3;i++){float f=fract(uT*.8+float(i)/3.);k+=exp(-pow((r-.18-f*.75)*34.,2.))*(1.-f)*smoothstep(0.,.15,f);}gl_FragColor=vec4(vec3(1.9,1.45,.55)*k*smoothstep(-.15,.75,cos(a))*uK,0.);}`, {}, .62, 16));
    const oro = (t0, n, v, sem) => new Particulas({ tipo: 'brasa', n, semilla: sem, orden: 21, gen: r => { const a = r() * TAU, q = Math.sqrt(r()) * w; return { p: [Math.cos(a) * q, Math.sin(a) * q * .8 + .1, .3], v: [Math.cos(a) * v * r(), .6 + Math.sin(a) * v * r(), r() * 1.5], t0: t0 + r() * .7, vida: 1.2 + r() * 1.6, tam: .012 + r() * .026 }; }, arr: .8, grav: [0, -2.4, 0], suelo: SU, c0: [4.2, 2.6, .7], c1: [2.2, 1.0, .15] });
    esc.add(this.ojo, this.gram, ...this.av, ...this.voz, bruma([.26, .28, .18], { k: .22 }), oro(t1 + .25, 520, 2.2, 21), salto('chispa', t1, { p: [0, -.6, .4], v: 6, n: 260, arriba: 1.2, c0: [4, 4, 4], c1: [2, 1.2, .4] }), junta(ORO, Tc - 1.0, .8),
      new Hojas({ forma: 'hoja', n: 80, semilla: 5, asp: .42, vuelta: 1.9, gen: r => { const a = r() * TAU, v = .9 + r() * 2.4; return { p: [Math.cos(a) * .8, Math.sin(a), .1], v: [Math.cos(a) * v, Math.sin(a) * v + .7, (r() - .3) * 2], t0: this.Tr + r() * .3, vida: 3 + r() * 3, tam: .045 + r() * .045 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.2, c0: [.16, .32, .08], c1: [.62, .56, .16], focoC: [1.2, 1, .5] }));
    Object.assign(s, { ver: 0, oa: 0, mi: 0, pu: 1, de: 0, lu: 0, re: 0, gy: -4.4, gk: 1, vo: 0, g: .1, camY: .1, miraY: 0, camZ: .97, e: .12, ry: Math.PI });
    tl.to(s, { oa: 1, duration: .55, ease: 'power2.out' }, .45).to(s, { pu: .22, duration: .35, ease: 'power2.out' }, .95).to(s, { mi: -1, duration: .22, ease: 'power2.inOut' }, 1.25).to(s, { mi: .9, duration: .28, ease: 'power2.inOut' }, 1.62).to(s, { mi: 0, duration: .15, ease: 'power2.inOut' }, 2.02).to(s, { re: 1, duration: .35, ease: 'power2.in' }, 2.0).to(s, { pu: .75, duration: .2 }, 2.08).to(s, { oa: 1.12, duration: .15 }, 2.12)
      .to(s, { gy: .10, duration: .24, ease: 'power3.in' }, t1 - .22).to(s, { lu: 1, duration: .2 }, t1 - .15).to(s, { oa: 0, duration: .22, ease: 'power2.in' }, t1 + .02).to(s, { de: 1, duration: .85, ease: 'power1.in' }, t1 + .28).to(s, { a: 1, duration: 1.4 }, t1 + .3).to(s, { camZ: 1.05, miraY: -.13, camY: .3, duration: 1.8, ease: 'sine.inOut' }, t1).to(s, { g: 1, duration: .9, ease: 'power2.in' }, Tc - .9)
      .to(s, { vo: 1, duration: .4 }, t1 + .9).set(s, { ver: 1 }, Tc - .45).to(s, { e: 1, ry: 0, duration: .45, ease: 'power2.in' }, Tc - .45).to(s, { gk: 0, duration: .35 }, Tc - .12).to(s, { g: .45, duration: 1.4 }, Tc + .3).to(s, { vo: 0, duration: .8 }, Tc + 1.4);
    this.golpe(t1, { flash: .12, temblor: 1.1, onda: .04, zoom: .12, expo: 1.15 }); this.remate({ golpe: { flash: .16, temblor: .4 } });
  }
  vive(t) {
    const s = this.s, O = this.ojo, u = O.material.uniforms, W = this.an, G1 = this.gram; O.visible = s.de < .999; u.uAb.value = s.oa * (1 + .02 * Math.sin(t * 9)); u.uMi.value = s.mi; u.uPu.value = s.pu; u.uDe.value = s.de; u.uLu.value = s.lu * (1 - s.de); u.uRe.value = s.re * (s.lu > .5 ? 0 : 1); G1.position.y = s.gy; G1.visible = s.gy > -4.3 && s.gk > .01; G1.material.uniforms.uK.value = s.gk; G1.material.uniforms.uB.value = -1 + ((t - this.t1) * 2.2) % 5;
    this.av.forEach((A, i) => { const L = i ? 1 : -1, t0 = this.t1 + .55 + i * .15, k = (t - t0) / 3.6; A.visible = this.voz[i].visible = k > 0 && k < 1; if (!A.visible) return; const f = x => { const q = (x - t0) / 3.6, a = L * (q * 6.6 - 1.9), r = mezcla(1.9, 1.75, q) * Math.min(1, W * .30), en = suave(q / .22), sa = suave((q - .80) / .20); return [mezcla(L * (W * .6 + 1.2), Math.sin(a) * r, en) + sa * L * -(W * .7 + 1), mezcla(1.6, .75 + Math.sin(q * 8 + i * 2) * .22, en) + sa * 1.4, mezcla(-1.5, Math.cos(a) * r * .55 - .2, en)]; }; A.sigue(f, t, { bate: 14, incl: .3 }); const p = f(t), d = f(t + .03); const V = this.voz[i]; V.position.set(...p); V.rotation.z = Math.atan2(d[1] - p[1], d[0] - p[0]); V.material.uniforms.uK.value = s.vo * .8 * mezcla(1, .6, s.zona); });
  }
}

export default { thor: Thor, odin: Odin, loki: Loki, freya: Freya, sigurd: Sigurd };
