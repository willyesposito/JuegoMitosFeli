// Entradas doradas de la mitología romana
import { Dorada, T, G, junta, bruma } from './doradas.js';
import { RUIDO } from './motor.js';
import { MEZCLA, Particulas } from './efectos.js';
import { Cinta, Hojas, mundo } from './efectos-dorados.js';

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
    this.vuelan = new Hojas({ forma: 'hoja', n: 70, semilla: 8, asp: .42, vuelta: 2.2, gen: r => { const x = (r() - .5) * 2.1, y = (r() - .5) * 2.8, a = Math.atan2(y, x), v = 1 + r() * 2.8; return { p: [x, y, .12], v: [Math.cos(a) * v, Math.sin(a) * v + .5, .4 + r() * 1.6], t0: Tc - .02 + r() * .08, vida: 2.5 + r() * 3, tam: .10 + r() * .08 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.3, c0: [.52, .34, .15], c1: [.42, .25, .50], focoC: [1.3, .9, 1.8] });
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

export default { sibila_cumas: Sibila };
