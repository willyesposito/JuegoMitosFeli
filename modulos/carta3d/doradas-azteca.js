// Entradas doradas de la mitología azteca
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, piedra, vuelta } from './doradas.js';
import { Particulas, Humo, Anillo } from './efectos.js';
import { Hojas, Ave, Serpiente, mundo } from './efectos-dorados.js';

const FUEGO = [2.6, 1.0, .25];

/* Quetzalcóatl: la serpiente emplumada sube en espiral bajo la estrella de la mañana. */
class Quetzalcoatl extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [.45, 1.85, 1.25], T: 4.0, fondo: mundo({ suelo: 'agua', horizonte: [.40, .24, .26], alto: [.012, .035, .09], sube: .42, piso: [.01, .06, .07], luz: [.6, 1.4, 1.0], estrellas: .05, nubes: { c0: [.05, .05, .11], c1: [.50, .32, .34], k: .7, de: .46 }, disco: { p: M.vertical ? [0, .27] : [0, .20], c: [1.3, 1.45, 1.6], r: .006, halo: 11 }, lejos: 11, niebla: .09, masCielo: `{vec2 z=s-uDi.xy;float r=length(z);c+=vec3(.9,1.05,1.25)*(exp(-abs(z.x)*260.)*exp(-abs(z.y)*16.)+exp(-abs(z.y)*260.)*exp(-abs(z.x)*16.))*(.35+uA)*(.85+.15*sin(uT*3.));}` }) });
    const { esc, tl, s, Tc } = this, r = Math.min(1.62, this.an * .42); this.ser = new Serpiente({ esp: [2.2, 13.2, r], y: [-2.0, 2.0], largo: .74, gr: M.vertical ? .125 : .15, c0: [.10, .80, .46], c1: [.02, .20, .22], cresta: [.90, .16, .16] });
    esc.add(this.ser, bruma([.30, .28, .34], { k: .28, z0: -4, z1: 0 }), junta([.8, 2.2, 1.5], 2.4, 1.3), salto('gota', .45, { p: [-.9, SU, .4], v: 4, n: 260, ancho: .6, c0: [.9, 1.1, 1], c1: [.2, .5, .5] }), new Hojas({ forma: 'pluma', n: 90, semilla: 9, asp: .22, vuelta: 1.6, gen: r => { const a = r() * TAU, v = .9 + r() * 2.7; return { p: [Math.cos(a) * .8, Math.sin(a) * 1.1, .1], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 2.2], t0: Tc - .05 + r() * .3, vida: 3 + r() * 3, tam: .08 + r() * .09 }; }, arr: 1.3, grav: [0, -.35, 0], turb: 1.3, c0: [.05, .62, .34], c1: [.10, .75, .70], focoC: [.8, 1.5, 1.1] }));
    Object.assign(s, { ver: 0, cab: 0, sk: 1, g: .2, a: .4, camY: .35, miraY: -.05, camZ: 1.0, ry: -Math.PI, e: .1 });
    tl.to(s, { cab: 1.0, duration: Tc - .7, ease: 'power1.inOut' }, .25).to(s, { a: 1, g: 1.1, duration: 2.6 }, .8).to(s, { camZ: 1.06, duration: 3.2, ease: 'sine.inOut' }, .4).set(s, { ver: 1 }, Tc - .95).to(s, { e: .82, ry: 0, duration: .7, ease: 'power2.out' }, Tc - .95).to(s, { e: 1, duration: .25, ease: 'power2.in' }, Tc - .25).to(s, { cab: 1.85, duration: 1.8, ease: 'power1.in' }, Tc - .45).to(s, { g: .55, a: .7, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .12, temblor: .5 } });
  }
  vive(t) { this.ser.va(this.s.cab, t < 5.4 ? 1 : 0); }
}

/* Huitzilopochtli: una bolita de plumas baja del cielo. De ahí nace él, con su serpiente de fuego y sus colibríes. */
class Huitzilopochtli extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [2.3, .75, .30], T: 3.9, fondo: mundo({ suelo: 'piedra', horizonte: [.30, .13, .10], alto: [.03, .02, .055], piso: [.13, .085, .07], luz: [1.8, .75, .28], estrellas: .05, nubes: { c0: [.06, .03, .06], c1: [.46, .20, .16], k: .75, de: .42 }, lejos: 7, niebla: .10, masCielo: `{vec2 sp=s;vec2 s=sp*1.7;float x=abs(s.x);float e=floor(s.y/.026)*.026;float a=.215-e*1.35;float k=step(x,a)*step(s.y,.105)*step(0.,s.y);float xt=abs(x-.036);float t2=step(xt,.026-max(s.y-.128,0.)*.5)*step(s.y,.152)*step(.10,s.y)*(1.-step(xt,.009)*step(s.y,.126));k=max(k,t2);c=mix(c,vec3(.035,.02,.035)+vec3(.9,.34,.10)*uA*(.10+.5*exp(-x*22.)*smoothstep(.0,.12,s.y)),k);}` }) });
    const { esc, tl, s, Tc } = this, r = Math.min(1.60, this.an * .42);
    this.bola = new Hojas({ forma: 'pluma', n: 90, semilla: 3, asp: .34, vuelta: .5, orden: 13, gen: q => { const a = q() * TAU, b = Math.acos(q() * 2 - 1), k = .20 + q() * .07; return { p: [Math.sin(b) * Math.cos(a) * k, Math.cos(b) * k, Math.sin(b) * Math.sin(a) * k], t0: -1, vida: 40, tam: .12 + q() * .06 }; }, arr: 1, c0: [.95, .93, .88], c1: [.45, .85, .80], foco: [0, 0, 0], focoC: [2.2, 1.3, .7] });
    this.luzB = disco(`void main(){float r=length(vP);gl_FragColor=vec4(vec3(1.9,.85,.32)*(exp(-r*7.)*.9+exp(-r*20.)*1.2)*smoothstep(1.,.5,r)*uK,0.);}`, {}, 1.8, 12);
    this.ser = new Serpiente({ fuego: true, esp: [.4, 12.4, r], y: [-1.75, 1.55], largo: .60, gr: M.vertical ? .10 : .12, c0: [1.35, .36, .06], c1: [.42, .04, .02], cresta: [1.9, .85, .20] });
    this.col = [0, 1, 2].map(i => new Ave({ c: [[.04, .55, .36], [.06, .34, .70], [.10, .60, .22]][i], c2: [[.80, .12, .16], [.85, .45, .12], [.75, .10, .40]][i], brillo: [.6, 1.5, 1.2], pico: [.05, .05, .06], tam: .25, largo: .82, ancho: .26, cola: .34, picoL: .55 }));
    esc.add(this.luzB, this.bola, this.ser, ...this.col, bruma([.34, .19, .15], { k: .28 }), new Particulas({ tipo: 'brasa', n: 200, semilla: 21, orden: 21, gen: r => ({ p: [(r() - .5) * 4.4, SU + r() * .4, -1 + r() * 1.8], v: [(r() - .5) * .4, .5 + r() * 1.2, 0], t0: 1.4 + r() * 4, vida: 1.6 + r() * 1.6, tam: .010 + r() * .018 }), arr: .2, turb: .9, c0: [4.2, 1.7, .4], c1: [1.8, .35, .05] }), new Hojas({ forma: 'pluma', n: 90, semilla: 9, asp: .26, vuelta: 1.7, gen: r => { const a = r() * TAU, v = 1 + r() * 2.8; return { p: [Math.cos(a) * .3, Math.sin(a) * .3, .1], v: [Math.cos(a) * v, Math.sin(a) * v + .6, (r() - .3) * 2.4], t0: Tc - .12 + r() * .16, vida: 3 + r() * 3, tam: .06 + r() * .07 }; }, arr: 1.2, grav: [0, -.4, 0], turb: 1.3, c0: [.95, .92, .86], c1: [.12, .70, .60], focoC: [1.6, .9, .5] }));
    Object.assign(s, { ver: 0, cab: 0, bo: 0, be: .75, lb: .5, g: .2, camY: .25, miraY: .30, camZ: 1.0, e: .12, ry: Math.PI });
    tl.to(s, { bo: 1, duration: 2.0, ease: 'sine.inOut' }, .1).to(s, { miraY: -.12, duration: 2, ease: 'sine.inOut' }, .3).to(s, { cab: 1.02, duration: 2.1, ease: 'power1.inOut' }, 1.45).to(s, { a: 1, g: 1.2, duration: 2 }, 1.4).to(s, { lb: 1.6, be: 1.12, duration: 1.4, ease: 'power2.in' }, Tc - 1.6).to(s, { camZ: 1.06, duration: 2.6, ease: 'sine.inOut' }, 1).set(s, { ver: 1 }, Tc - .22).to(s, { e: 1, ry: 0, duration: .22, ease: 'power2.in' }, Tc - .22).to(s, { be: .1, lb: 0, duration: .22 }, Tc - .15).to(s, { cab: 1.65, duration: 1.1, ease: 'power1.in' }, Tc - .3).to(s, { g: .6, a: .6, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .18, temblor: .8 } });
  }
  vive(t) {
    const s = this.s, b = this.bola, Tc = this.Tc; b.position.set(Math.sin(t * 1.7) * .22 * (1 - s.bo), mezcla(2.7, .05, s.bo), 0); b.scale.setScalar(s.be); b.rotation.set(t * .5, t * .8, 0); b.visible = this.luzB.visible = t < Tc + .06; b.u.uFoco.value.copy(b.position); this.luzB.position.copy(b.position); this.luzB.material.uniforms.uK.value = s.lb; this.ser.va(s.cab, t < 5.1 ? 1 : 0);
    this.col.forEach((A, i) => { const k = t - Tc - .1 - i * .14; A.visible = k > 0 && k < 5; if (!A.visible) return; const W = Math.min(this.an * .45, 1.9), L = i % 2 ? -1 : 1; A.sigue(x => { const q = x - Tc - .1 - i * .14, e = suave(q / .7), a = q * 1.1 + i * 2.1, sale = suave((q - 3.4) / 1.4); return [mezcla(0, L * (W * .82 + Math.sin(a * 1.3) * .14), e) + L * sale * 2.5, mezcla(0, [1.05, .55, -.75][i] + Math.sin(a * 2.1) * .16, e) + sale * 1.2, .45 + Math.cos(a) * .2]; }, t, { bate: 46, incl: .1 }); });
  }
}

/* Tezcatlipoca: el espejo de obsidiana, negro y brillante, que humea. La carta sale de adentro. */
class Tezcatlipoca extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.85, .75, 2.0], T: 3.6, fondo: mundo({ suelo: 'piedra', horizonte: [.05, .045, .10], alto: [.008, .007, .022], piso: [.06, .055, .085], luz: [.6, .5, 1.4], estrellas: .10, nubes: { c0: [.012, .010, .025], c1: [.12, .10, .20], k: .6, de: .46 }, lejos: 6, niebla: .13 }) });
    const { esc, tl, s, Tc } = this; this.tam = Math.min(1.62, this.an * .43);
    this.esp = disco(`uniform float uA,uOn,uG;float ca(vec2 p){return length(p);}void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);vec3 c;
      if(r<.76){vec2 q=vP;float o=sin(r*42.-uT*9.)*exp(-r*2.)*uOn;q+=normalize(vP+1e-4)*o*.035;vec3 n=normalize(vec3(q*.55+(vec2(fb(q*.4),fb(q*.4+.3))-.5)*.25,1.));vec2 e=n.xy*.9+vec2(uT*.012,0.);float nb=fb(e*.7)*.6+fb(e*1.9+.2)*.4;c=vec3(.006,.006,.012)+vec3(.05,.05,.12)*smoothstep(.45,.75,nb);
        float b1=exp(-pow((n.x+n.y*.7-.28)*9.,2.)),b2=exp(-pow((n.x+n.y*.7+.18)*16.,2.));c+=vec3(.55,.62,.85)*b1*.5+vec3(.5,.45,.8)*b2*.22;vec2 ge=e*30.;vec2 id=floor(ge);vec2 fe=fract(ge)-.5;c+=vec3(.8,.85,1.2)*step(.93,hash(id))*exp(-dot(fe,fe)*60.)*.9;
        float an=a/6.28318+r*.5-uT*.12;float re=pow(fl(vec2(an*2.,log(r+.06)*.4+uT*.12)),2.4)*2.6;c+=vec3(.42,.26,1.15)*re*uG*smoothstep(.76,.2,r)+vec3(.8,.6,1.9)*exp(-r*5.5)*uG;c*=mix(.4,1.,smoothstep(.76,.68,r));}
      else{float u=a/6.28318*44.;float v=(r-.76)/.24;float fila=floor(v*3.);u+=fila*.5;vec2 f=vec2(fract(u)-.5,fract(v*3.)-.5);vec2 id=vec2(floor(u),fila);float h=hash(id+5.);float te=smoothstep(.47,.38,max(abs(f.x)*(.9+.2*h),abs(f.y)));vec3 t=mix(vec3(.05,.42,.42),vec3(.12,.72,.62),h);t=mix(t,vec3(.70,.12,.10),step(.90,hash(id+17.)));t=mix(t,vec3(.95,.66,.22),step(.93,hash(id+31.)));float l=.45+.7*max(0.,dot(normalize(vec3(f*1.1,.8)),normalize(vec3(-.4,.7,.6))));float br=pow(.5+.5*cos((a+uT*.25)*2.),8.);c=mix(vec3(.012),t*(l+br*.5),te)*smoothstep(1.,.985,r)+vec3(1.,.70,.25)*(exp(-pow((r-.765)*95.,2.))+exp(-pow((r-.985)*110.,2.)))*(.35+br);}
      gl_FragColor=vec4(c*uA,uA);}`, { uA: { value: 0 }, uOn: { value: 0 }, uG: { value: 0 } }, 1, 7, { blendDst: T.OneMinusSrcAlphaFactor }); this.esp.position.set(0, .02, -.4);
    const hu = (n, sem, orden, z, k) => new Humo({ n, semilla: sem, orden, gen: r => { const a = r() * TAU, q = this.tam * (.55 + r() * .45); return { p: [Math.cos(a) * q, .02 + Math.sin(a) * q, z], v: [Math.cos(a) * .25 + (r() - .5) * .3, .45 + r() * .7, 0], t0: .3 + r() * 5.2, vida: 1.9 + r() * 1.2, tam: .45 + r() * .55 }; }, arr: .5, c0: [.035, .03, .06], c1: [.30, .27, .44], focoC: [.12, .08, .34], radio: 1.6, k });
    esc.add(this.esp, hu(34, 4, 8, -.2, .5), this.h2 = hu(16, 14, 13, .5, .3), junta([1.0, .8, 2.6], 1.7, 1.4, { n: 360 }), bruma([.17, .15, .28], { k: .34 })); this.leves.push(this.h2);
    Object.assign(s, { ver: 0, ea: 0, on: 0, eg: .1, et: .6, g: .2, camY: .15, miraY: -.04, camZ: .95, z: -.35, e: .05, osc: 0 });
    tl.to(s, { ea: 1, duration: .8 }, .15).to(s, { et: 1, duration: 1.4, ease: 'power3.out' }, .15).to(s, { on: 1, duration: .8 }, 1.3).to(s, { eg: 1.2, duration: 1.8, ease: 'power1.in' }, 1.5).to(s, { g: 1, duration: 2 }, 1).to(s, { camZ: 1.05, duration: 2.9, ease: 'sine.inOut' }, .5).set(s, { ver: 1 }, Tc - 1.0).to(s, { osc: .45, duration: .7 }, Tc - 1.0).to(s, { e: .52, duration: .75, ease: 'power2.out' }, Tc - 1.0).to(s, { e: 1, z: 0, osc: 1, duration: .25, ease: 'power2.in' }, Tc - .25).to(s, { on: .25, eg: .6, g: .55, duration: 1.5 }, Tc + .2);
    this.golpe(1.35, { flash: 0, temblor: .3, onda: .02, zoom: 0, expo: 1.05 }); this.remate({ golpe: { flash: .10, temblor: .6 } });
  }
  vive() { const s = this.s, E = this.esp, u = E.material.uniforms; E.scale.setScalar(this.tam * s.et * mezcla(1, 1.12, s.zona)); u.uA.value = s.ea; u.uOn.value = s.on; u.uG.value = s.eg; this.carta.u.uLuzG.value = s.osc; }
}

export default { quetzalcoatl: Quetzalcoatl, huitzilopochtli: Huitzilopochtli, tezcatlipoca: Tezcatlipoca };
