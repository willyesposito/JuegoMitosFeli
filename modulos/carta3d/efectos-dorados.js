/* Efectos de las entradas de los héroes dorados: rayos, piedras, fragmentos, cintas,
   hojas y plumas, aves, alas, lotos, serpientes, trazos de luz y mundos de fondo.
   Se cargan recién cuando sale un dorado. */
import { T, G, RUIDO, azar } from './motor.js';
import { AN, AL, AMBIENTE, contorno } from './carta.js';
import { LUZ, MEZCLA, RECORRIDO, Fondo, llena, base4, uRec, vec, col } from './efectos.js';

// Rayos: quebrados por mitades, con ramas
export class Rayos extends T.Mesh {
  constructor({ max = 1400, c = [1.3, 2.1, 4.2], orden = 24, prof = false } = {}) {
    const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(new Float32Array(max * 12), 3)); g.setAttribute('aL', new T.BufferAttribute(new Float32Array(max * 8), 2));
    const ix = new Uint16Array(max * 6); for (let i = 0; i < max; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); g.setIndex(new T.BufferAttribute(ix, 1));
    super(g, new T.ShaderMaterial({ vertexShader: `attribute vec2 aL;varying vec2 vL;void main(){vL=aL;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vL;uniform vec3 uC;uniform float uK;void main(){float y=abs(vL.x);float k=exp(-y*y*5.)*.6+smoothstep(.34,.12,y)*2.2;vec3 c=mix(uC,vec3(4.),smoothstep(.4,.0,y)*.75)*k*vL.y;gl_FragColor=vec4(c*uK,0.);}`,
      uniforms: { uC: { value: col(c) }, uK: { value: 1 } }, ...LUZ, depthTest: prof, side: T.DoubleSide }));
    this.max = max; this.frustumCulled = false; this.renderOrder = orden; this.u = this.material.uniforms; this.limpia();
  }
  limpia() { this.n = 0; }
  cinta(p, an, br) {
    const P = this.geometry.attributes.position.array, L = this.geometry.attributes.aL.array;
    for (let i = 0; i < p.length - 1 && this.n < this.max; i++) {
      const a = p[i], b = p[i + 1], q = p[Math.min(i + 2, p.length - 1)], o = p[Math.max(i - 1, 0)];
      const nor = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
      const n1 = nor(o, b), n2 = nor(a, q), f = 1 - i / p.length, f2 = 1 - (i + 1) / p.length, w1 = an * (br[1] + (1 - br[1]) * f), w2 = an * (br[1] + (1 - br[1]) * f2), k = this.n * 12, m = this.n * 8;
      P.set([a[0] + n1[0] * w1, a[1] + n1[1] * w1, a[2], a[0] - n1[0] * w1, a[1] - n1[1] * w1, a[2], b[0] + n2[0] * w2, b[1] + n2[1] * w2, b[2], b[0] - n2[0] * w2, b[1] - n2[1] * w2, b[2]], k);
      L.set([1, br[0], -1, br[0], 1, br[0], -1, br[0]], m); this.n++;
    }
  }
  traza(a, b, r, { amp = .2, an = .045, br = 1, ramas = 3, niv = 6, prof = 0 } = {}) {
    let p = [a, b], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * amp;
    for (let i = 0; i < niv; i++) { const q = [p[0]]; for (let j = 0; j < p.length - 1; j++) { const u = p[j], v = p[j + 1], k = .5 + (r() - .5) * .2; const dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, d = (r() - .5) * l; q.push([u[0] + dx * k - dy / L * d, u[1] + dy * k + dx / L * d, u[2] + (v[2] - u[2]) * k], v); } p = q; l *= .52; }
    this.cinta(p, an, [br, prof ? .1 : .7]);
    if (prof < 2) for (let i = 0; i < ramas; i++) { const k = Math.floor((.1 + r() * .75) * p.length), s = p[k], di = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() - .5) * 1.7, L = Math.hypot(b[0] - a[0], b[1] - a[1]) * (.12 + r() * .25); this.traza(s, [s[0] + Math.cos(di) * L, s[1] + Math.sin(di) * L, s[2]], r, { amp: .24, an: an * .5, br: br * .6, ramas: 2, niv: 4, prof: prof + 1 }); }
  }
  sube() { this.geometry.attributes.position.needsUpdate = this.geometry.attributes.aL.needsUpdate = true; this.geometry.setDrawRange(0, this.n * 6); this.visible = this.n > 0; }
}

// Piedras que saltan
export class Rocas extends T.Mesh {
  constructor(o) {
    const b = new T.IcosahedronGeometry(1, 1), r = azar(9), P = b.attributes.position, h = new Map;
    for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(x => x.toFixed(2)).join(); if (!h.has(k)) h.set(k, .6 + r() * .6); const e = h.get(k); P.setXYZ(i, P.getX(i) * e, P.getY(i) * e * .8, P.getZ(i) * e); }
    b.computeVertexNormals(); const g = new T.InstancedBufferGeometry; g.setAttribute('position', P); g.setAttribute('normal', b.attributes.normal);
    super(llena(g, o.n, o.semilla ?? 5, o.gen), new T.ShaderMaterial({ transparent: true, blending: T.NoBlending, vertexShader: RUIDO + RECORRIDO + `varying vec3 vN,vW;mat3 rot(vec3 a,float g){a=normalize(a);float c=cos(g),s=sin(g),d=1.-c;return mat3(d*a.x*a.x+c,d*a.x*a.y+a.z*s,d*a.z*a.x-a.y*s,d*a.x*a.y-a.z*s,d*a.y*a.y+c,d*a.y*a.z+a.x*s,d*a.z*a.x+a.y*s,d*a.y*a.z-a.x*s,d*a.z*a.z+c);}
        void main(){float e;vS=aD.w;if(!vive(e)){gl_Position=vec4(2.);return;}vec3 p=donde(e,vL);float q=p.y<=uSuelo+.001?0.:1.;mat3 R=rot(vec3(aD.w-.5,fract(aD.w*7.)-.5,.4),aD.w*30.+min(e,1.1)*(5.+aD.w*9.));vN=R*normal;p+=R*position*aD.z*smoothstep(1.,.85,vL);vW=p;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
      fragmentShader: RUIDO + `varying vec3 vN,vW;varying float vS,vL;uniform vec3 uFocoC,uFoco;void main(){vec3 n=normalize(vN);vec3 l=uFoco-vW;float d=length(l);vec3 c=vec3(.12,.13,.17)*(.5+.5*max(0.,dot(n,normalize(vec3(-.4,.8,.4)))))+uFocoC*max(0.,dot(n,l/d))/(1.+d*d*.8);gl_FragColor=vec4(c*(.7+.5*vS),1.);}`,
      uniforms: { ...uRec(o), uFoco: { value: vec(o.foco) }, uFocoC: { value: col(o.focoC) } } }));
    this.frustumCulled = false; this.renderOrder = 12; this.u = this.material.uniforms;
  }
}

// La carta rota en pedazos que se arman. Necesita foto(carta, M)
export class Fragmentos extends T.Mesh {
  constructor(carta, n = 46) {
    const r = azar(21), S = []; for (let i = 0; i < n; i++) S.push([(r() - .5) * AN, (r() - .5) * AL]);
    for (let k = 0; k < 2; k++) S.forEach((s, i) => { let x = 0, y = 0, c = 0; for (let j = 0; j < 500; j++) { const p = [(r() - .5) * AN, (r() - .5) * AL]; let m = 0, bd = 9; S.forEach((q, w) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < bd) { bd = d; m = w; } }); if (m === i) { x += p[0]; y += p[1]; c++; } } if (c) S[i] = [x / c, y / c]; });
    const pos = [], cen = [], uv = [], nor = [], rnd = [], bor = [], e = .022, marco = contorno().map(p => [p.x, p.y]);
    S.forEach((s, i) => {
      let pol = marco;
      S.forEach((q, j) => { if (i === j) return; const mx = (s[0] + q[0]) / 2, my = (s[1] + q[1]) / 2, nx = q[0] - s[0], ny = q[1] - s[1], f = p => (p[0] - mx) * nx + (p[1] - my) * ny, o = []; pol.forEach((a, k) => { const b = pol[(k + 1) % pol.length], fa = f(a), fb = f(b); if (fa <= 0) o.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); pol = o; });
      if (pol.length < 3) return; const cx = pol.reduce((a, p) => a + p[0], 0) / pol.length, cy = pol.reduce((a, p) => a + p[1], 0) / pol.length, R = [r(), r(), r()];
      const v = (p, z, n, b) => { pos.push(p[0] - cx, p[1] - cy, z); cen.push(cx, cy, 0); uv.push(p[0] / AN + .5, p[1] / AL + .5); nor.push(...n); rnd.push(...R); bor.push(b); };
      pol.forEach((a, k) => { const b = pol[(k + 1) % pol.length], c = [cx, cy], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [dy / l, -dx / l, 0];
        v(c, e, [0, 0, 1], 0); v(a, e, [0, 0, 1], 1); v(b, e, [0, 0, 1], 1); v(c, -e, [0, 0, -1], 0); v(b, -e, [0, 0, -1], 1); v(a, -e, [0, 0, -1], 1);
        v(a, -e, n, 1); v(b, -e, n, 1); v(b, e, n, 1); v(a, -e, n, 1); v(b, e, n, 1); v(a, e, n, 1); });
    });
    const g = new T.BufferGeometry, F = (a, k) => new T.Float32BufferAttribute(a, k); g.setAttribute('position', F(pos, 3)); g.setAttribute('aC', F(cen, 3)); g.setAttribute('uv', F(uv, 2)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('aR', F(rnd, 3)); g.setAttribute('aB', F(bor, 1));
    super(g, new T.ShaderMaterial({ transparent: true, blending: T.NoBlending, side: T.DoubleSide, vertexShader: RUIDO + `attribute vec3 aC,aR;attribute float aB;uniform float uArma,uRadioP;uniform vec3 uCentro;varying vec2 vU;varying vec3 vN,vW;varying float vB,vK,vZ;
        mat3 rot(vec3 a,float g){a=normalize(a);float c=cos(g),s=sin(g),d=1.-c;return mat3(d*a.x*a.x+c,d*a.x*a.y+a.z*s,d*a.z*a.x-a.y*s,d*a.x*a.y-a.z*s,d*a.y*a.y+c,d*a.y*a.z+a.x*s,d*a.z*a.x+a.y*s,d*a.y*a.z-a.x*s,d*a.z*a.z+c);}
        void main(){float ord=aR.x*.38+(aC.y/${AL}+.5)*.22;float k=clamp((uArma-ord)/.40,0.,1.);float e=1.-pow(1.-k,3.);vK=k;
        float an=aR.y*6.283+(1.-e)*5.5+uT*.25*(1.-e);float ra=uRadioP*(.75+aR.z*.9);vec3 or=uCentro+vec3(cos(an)*ra,sin(an)*ra*.55+sin(uT+aR.x*20.)*.06,(aR.x-.5)*2.4);
        vec3 c=mix(or,aC,e);c.z+=sin(e*3.1416)*(.5+aR.y*1.3);mat3 R=rot(aR-.5,(1.-e)*(4.+aR.y*7.)+uT*(1.-e)*(aR.z-.3));vec3 p=c+R*position*smoothstep(-.02,.10,uArma-aR.y*.08);vU=uv;vN=mat3(modelMatrix)*R*normal;vB=aB;vZ=normal.z;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: RUIDO + AMBIENTE + `uniform sampler2D tA,tB;uniform vec3 uC;uniform float uBr;varying vec2 vU;varying vec3 vN,vW;varying float vB,vK,vZ;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;
        vec3 c=vZ>.5?texture2D(tA,vU).rgb:vZ<-.5?texture2D(tB,vec2(1.-vU.x,vU.y)).rgb:vec3(.9,.65,.3);vec3 e=ambiente(reflect(-v,n));c=c*(.55+.55*max(0.,n.z))+e*.10;float g=smoothstep(.86,1.,vB)*(1.-smoothstep(.93,1.,vK)*.45);c+=uC*g*uBr*(vZ*vZ<.2?.8:1.5);gl_FragColor=vec4(c,1.);}`,
      uniforms: { uT: G.uT, uN: G.uN, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, tA: { value: carta.fotoFrente.texture }, tB: { value: carta.fotoDorso.texture }, uArma: { value: 0 }, uRadioP: { value: 1.6 }, uCentro: { value: new T.Vector3 }, uC: { value: col([2.2, 1.3, .5]) }, uBr: { value: 1 } } }));
    this.frustumCulled = false; this.renderOrder = 10; this.u = this.material.uniforms;
  }
}

// Cinta de agua o de luz que recorre una espiral
export class Cinta extends T.Mesh {
  constructor(o) {
    const L = 220, R = 14, p = [], ix = []; for (let i = 0; i <= L; i++) for (let j = 0; j <= R; j++) p.push(i / L, j / R, 0);
    for (let i = 0; i < L; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j; ix.push(a, a + 1, a + R + 1, a + 1, a + R + 2, a + R + 1); }
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const agua = o.tipo === 'agua';
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: RUIDO + `uniform float uCab,uLargo,uGr,uF;uniform vec4 uEsp;uniform vec2 uY;varying vec3 vN,vW;varying vec2 vQ;varying float vA;
        vec3 eje(float s){float a=uEsp.x+s*uEsp.y+uT*uEsp.w;float r=uEsp.z*(1.+.16*sin(s*9.+uF*7.+uT*1.3)+(fb(vec2(s*.4+uF,uT*.03))-.5)*.5);return vec3(cos(a)*r,mix(uY.x,uY.y,s)+sin(s*13.+uT*2.+uF*3.)*.05,sin(a)*r*.62);}
        void main(){float s=uCab-(1.-position.x)*uLargo;vA=position.x;float g=uGr*pow(sin(min(1.,position.x*1.02)*3.1416*.5),.8)*smoothstep(1.,.93,position.x)*step(0.,s);g*=.55+.9*fb(vec2(s*.9+uF,position.y*.25+uT*.1));
        vec3 c=eje(s),t=normalize(eje(s+.004)-eje(s-.004)),b=normalize(cross(t,vec3(0.,1.,.01))),n=cross(b,t);float w=position.y*6.28318;vN=normalize(b*cos(w)+n*sin(w));vec3 q=c+vN*g;vQ=vec2(s,position.y);vec4 W=modelMatrix*vec4(q,1.);vW=W.xyz;vN=mat3(modelMatrix)*vN;gl_Position=projectionMatrix*viewMatrix*W;}`,
      fragmentShader: RUIDO + `varying vec3 vN,vW;varying vec2 vQ;varying float vA;uniform vec3 uC0,uC1;uniform float uK;void main(){vec3 v=normalize(cameraPosition-vW);vec2 q=vec2(vQ.x*3.-uT*.35,vQ.y);float a=fb(q),b=fb(q+vec2(.012,0.)),c=fb(q+vec2(0.,.02));vec3 n=normalize(vN+vec3((a-b)*7.,(a-c)*7.,0.));if(dot(n,v)<0.)n=-n;
        float f=pow(1.-max(dot(n,v),0.),1.7);vec3 r=reflect(-v,n);${agua ? `float s=pow(max(dot(r,normalize(vec3(-.45,.7,.5))),0.),26.)*3.+pow(max(dot(r,normalize(vec3(.6,.1,.6))),0.),12.)*.7;float es=smoothstep(.62,.8,texture2D(uN,q*vec2(1.3,1.)).g)*.55;vec3 k=mix(uC1,uC0,f)+s+es;float al=clamp(.30+f*.75+es+s*.3,0.,1.)*uK*smoothstep(0.,.12,vA);gl_FragColor=vec4(k*al,al*.86);`
          : `float al=(1.-f)*pow(vA,1.5)*uK;vec3 k=mix(uC1,uC0,vA*vA)*(1.+3.*smoothstep(.9,1.,vA));gl_FragColor=vec4(k*al,0.);`}}`,
      uniforms: { uT: G.uT, uN: G.uN, uCab: { value: 0 }, uLargo: { value: o.largo ?? 1 }, uGr: { value: o.gr ?? .1 }, uF: { value: o.f ?? 0 }, uEsp: { value: new T.Vector4(...(o.esp ?? [0, 12, 1.4, 0])) }, uY: { value: new T.Vector2(...(o.y ?? [-1.5, 1.5])) }, uC0: { value: col(o.c0) }, uC1: { value: col(o.c1) }, uK: { value: 1 } }, ...MEZCLA, depthTest: true }));
    this.frustumCulled = false; this.renderOrder = 14; this.u = this.material.uniforms;
  }
}


// Foto plana de la carta terminada, de frente y de espaldas: la usan los reflejos y los fragmentos
export function foto(c, M) {
  if (c.fotoFrente) return; const op = { type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }, r = M.r, e = new T.Scene, cam = new T.OrthographicCamera(-AN / 2, AN / 2, AL / 2, -AL / 2, .1, 20), k = M.liviano ? .5 : 1;
  c.fotoFrente = new T.WebGLRenderTarget(768 * k, 1024 * k, op); c.fotoDorso = new T.WebGLRenderTarget(768 * k, 1024 * k, op); const padre = c.parent; e.add(c); cam.position.set(0, 0, 8); c.position.set(0, 0, 0); c.scale.setScalar(1);
  c.rotation.set(0, 0, 0); c.prepara(cam); r.setRenderTarget(c.fotoFrente); r.render(e, cam); c.rotation.y = Math.PI; c.prepara(cam); c.pers.visible = false; r.setRenderTarget(c.fotoDorso); r.render(e, cam); r.setRenderTarget(null);
  c.rotation.y = 0; if (padre) padre.add(c); else e.remove(c);
}
// vuelve a sacar la foto del frente, ya descubierta, para el reflejo en el agua
export function fotoNueva(c, M, esconde) {
  if (!c.fotoFrente) return; const r = M.r, e = new T.Scene, cam = new T.OrthographicCamera(-AN / 2, AN / 2, AL / 2, -AL / 2, .1, 20), padre = c.parent, p = c.position.clone(), g = c.rotation.clone(), k = c.scale.x, u = c.u, b = u.uBrillo.value, co = u.uCorte.value, ta = u.uTapa.value, ve = c.visible;
  cam.position.set(0, 0, 8); e.add(c); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); esconde.visible = false; u.uBrillo.value = 0; u.uCorte.value = -99; u.uTapa.value = 0; c.prepara(cam); r.setRenderTarget(c.fotoFrente); r.render(e, cam); r.setRenderTarget(null);
  esconde.visible = true; u.uBrillo.value = b; u.uCorte.value = co; u.uTapa.value = ta; c.visible = ve; c.position.copy(p); c.rotation.copy(g); c.scale.setScalar(k); padre.add(c); c.prepara(M.cam);
}

const ROT = `mat3 rot(vec3 a,float g){a=normalize(a);float c=cos(g),s=sin(g),d=1.-c;return mat3(d*a.x*a.x+c,d*a.x*a.y+a.z*s,d*a.z*a.x-a.y*s,d*a.x*a.y-a.z*s,d*a.y*a.y+c,d*a.y*a.z+a.x*s,d*a.z*a.x+a.y*s,d*a.y*a.z-a.x*s,d*a.z*a.z+c);}`;
/* Formas planas que comparten hojas, plumas, pétalos y alas: reciben q (-1 a 1) y devuelven
   x: si está adentro, y: el dibujo de las barbas o los nervios, z: el raquis. */
const FORMA = {
  hoja: `vec3 forma(vec2 q){float w=.92*pow(max(0.,1.-q.y*q.y),.75)*(1.-.25*q.y);float n=.5+.5*sin((q.y*3.-abs(q.x)*2.)*9.);return vec3(step(abs(q.x),w),.75+.25*n,exp(-abs(q.x)*16.));}`,
  pluma: `vec3 forma(vec2 q){float w=.88*smoothstep(-1.,-.55,q.y)*pow(max(0.,1.-pow(max(q.y,0.),3.)),.6);float b=.5*sin((q.y*2.2-abs(q.x)*.9)*34.);w-=.10*step(.86,sin(q.y*11.+q.x*2.))*step(.1,abs(q.x));return vec3(step(abs(q.x),max(w,.07)),.78+.22*b,exp(-abs(q.x)*13.));}`,
  petalo: `vec3 forma(vec2 q){float w=.95*sqrt(max(0.,1.-pow(abs(q.y+.05),2.6)))*(.72+.28*q.y);float n=.5+.5*sin(q.x*26./(1.2+q.y));return vec3(step(abs(q.x),w),.86+.14*n,exp(-abs(q.x)*5.)*.4);}`,
};
// Hojas, plumas o pétalos sueltos en el aire
export class Hojas extends T.Mesh {
  constructor(o) {
    const g = new T.InstancedBufferGeometry, p = new T.PlaneGeometry(2, 2, 3, 3); g.setIndex(p.index); g.setAttribute('position', p.attributes.position);
    super(llena(g, o.n, o.semilla ?? 5, o.gen), new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: RUIDO + RECORRIDO + ROT + `uniform float uAsp,uVuelta;varying vec2 vQ;varying vec3 vN,vW;void main(){float e;vS=aD.w;vQ=position.xy;if(!vive(e)){gl_Position=vec4(2.);return;}
      vec3 p=donde(e,vL);mat3 R=rot(vec3(aD.w-.5,fract(aD.w*7.)-.5,fract(aD.w*13.)-.4),aD.w*30.+e*uVuelta*(.6+aD.w));vec3 l=vec3(position.x*uAsp,position.y,.35*uAsp*position.x*position.x-.18*position.y*position.y)*aD.z*smoothstep(0.,.08,vL)*smoothstep(1.,.86,vL);
      vN=R*normalize(vec3(-.7*position.x,.36*position.y,1.));vec3 w=(modelMatrix*vec4(p+R*l,1.)).xyz;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: RUIDO + FORMA[o.forma] + `uniform vec3 uC0,uC1,uFoco,uFocoC;uniform float uK;varying vec2 vQ;varying vec3 vN,vW;varying float vL,vS;void main(){vec3 f=forma(vQ);if(f.x<.5||uK<.01)discard;vec3 n=normalize(vN),l=uFoco-vW;float d=length(l);vec3 c=mix(uC0,uC1,fract(vS*17.))*f.y*(.30+.55*abs(dot(n,normalize(vec3(-.4,.7,.6)))))*(1.+f.z*.8);c+=mix(uC0,uC1,.5)*uFocoC*(.35+.65*abs(dot(n,l/d)))/(1.+d*d*.45);gl_FragColor=vec4(c*uK,uK);}`,
      uniforms: { ...uRec(o), uAsp: { value: o.asp ?? .42 }, uVuelta: { value: o.vuelta ?? 2 }, uC0: { value: col(o.c0) }, uC1: { value: col(o.c1 ?? o.c0) }, uK: { value: 1 }, uFoco: { value: vec(o.foco ?? [0, 0, .4]) }, uFocoC: { value: col(o.focoC ?? [1, 1, 1]) } }, ...MEZCLA, depthWrite: true }));
    this.frustumCulled = false; this.renderOrder = o.orden ?? 13; this.u = this.material.uniforms;
  }
}

// Un ave de verdad: cuerpo torneado y alas que baten. Mira hacia +x
export class Ave extends T.Group {
  constructor({ c = [.05, .05, .08], c2 = c, brillo = [.4, .6, 1.2], pico = [.3, .25, .2], tam = .3, ancho = .34, largo = 1, cola = .5, picoL = .22 } = {}) {
    super(); this.scale.setScalar(tam); const u = this.u = { uN: G.uN, uT: G.uT, uF: { value: 0 }, uC: { value: col(c) }, uC2: { value: col(c2) }, uB: { value: col(brillo) }, uP: { value: col(pico) }, uK: { value: 1 } };
    const F = `varying vec3 vN,vW,vL3;varying vec2 vQ;uniform vec3 uC,uC2,uB,uP;uniform float uK;vec3 luz(vec3 c,vec3 n){vec3 v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;return c*(.35+.9*max(0.,dot(n,normalize(vec3(-.4,.8,.5)))))+uB*pow(1.-max(dot(n,v),0.),2.6)*.9+uB*.10*max(0.,-n.y);}`;
    const cu = new T.LatheGeometry([[0, -.62], [.05, -.55], [.12, -.30], [.17, -.02], [.15, .20], [.10, .33], [.115, .42], [.09, .52], [.035, .58], [.012, .58 + picoL], [0, .58 + picoL]].map(p => new T.Vector2(...p)), 14).rotateZ(-Math.PI / 2);
    const cuerpo = new T.Mesh(cu, new T.ShaderMaterial({ uniforms: u, vertexShader: `varying vec3 vN,vW,vL3;varying vec2 vQ;void main(){vL3=position;vQ=vec2(0.);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: RUIDO + F + `void main(){vec3 c=mix(uC,uC2,smoothstep(.05,-.12,vL3.y));c=mix(c,uP,step(.575,vL3.x));float o=length(vec2(vL3.x-.47,vL3.y-.035));c=mix(c,vec3(1.2,.9,.3),step(o,.026));c*=1.-step(o,.013)*.95;gl_FragColor=vec4(luz(c*(.75+.5*fb(vL3.xy*2.)),normalize(vN))*uK,uK);}`, ...MEZCLA, depthWrite: true }));
    // cada ala es una grilla: a lo largo se dobla al batir y en el borde se abren las plumas
    const p = [], ix = []; const ala = (s, tipo) => { const b = p.length / 4; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 2; j++) p.push(i / 12, j / 2, s, tipo); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const a = b + i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }; ala(1, 0); ala(-1, 0); ala(0, 1);
    const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(new Float32Array(p.length / 4 * 3), 3)); g.setAttribute('aQ', new T.Float32BufferAttribute(p, 4)); g.setIndex(ix);
    const alas = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...u, uAn: { value: ancho }, uLa: { value: largo }, uCo: { value: cola } }, side: T.DoubleSide, vertexShader: `attribute vec4 aQ;uniform float uF,uAn,uLa,uCo;varying vec3 vN,vW,vL3;varying vec2 vQ;varying float vT;
      vec3 pon(float u,float v){if(aQ.w>.5){float k=(u-.5)*2.;float a=k*.55;return vec3(-.5-v*uCo*cos(a),.0-v*.04,sin(a)*(.05+v*uCo));}
        float ab=sin(uF)*(.35+.75*u)+.12,z=0.,y=0.;z=.10+u*uLa*(1.-.22*abs(sin(uF))*u);y=sin(ab)*u*uLa*.85;float w=uAn*(1.-.45*u*u)*sqrt(max(0.,1.-pow(u,7.)));return vec3(.20-u*u*.42-v*w*(1.+.25*u),y-v*.05*cos(uF),z*aQ.z);}
      void main(){vQ=aQ.xy;vT=aQ.w;vec3 q=pon(aQ.x,aQ.y),a=pon(aQ.x+.02,aQ.y)-q,b=pon(aQ.x,aQ.y+.02)-q;vL3=q;vN=normalize(mat3(modelMatrix)*cross(a,b));vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: RUIDO + F + `varying float vT;void main(){float n=vT>.5?7.:13.;float f=fract(vQ.x*n)-.5;float pu=1.-(vT>.5?.18:.10+.34*vQ.x)*(abs(f)*2.)*(abs(f)*2.);if(vQ.y>pu)discard;float ba=smoothstep(.5,.34,abs(f));vec3 c=mix(uC,uC2,smoothstep(.25,.75,vQ.y))*(.55+.55*ba)*(.92+.08*sin(vQ.y*70.));gl_FragColor=vec4(luz(c,normalize(vN))*uK,uK);}`, ...MEZCLA, depthWrite: true }));
    for (const m of [cuerpo, alas]) { m.frustumCulled = false; m.renderOrder = 15; this.add(m); } this._a = new T.Vector3; this._m = new T.Matrix4; this._y = new T.Vector3; this._z = new T.Vector3; this._x = new T.Vector3;
  }
  // `f(t)` da el lugar; el ave mira hacia donde va y se inclina en las curvas
  sigue(f, t, { bate = 11, incl = .6 } = {}) {
    const p = f(t), a = f(t + .03), b = f(t - .03), x = this._x.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(), giro = [a[0] + b[0] - 2 * p[0], a[1] + b[1] - 2 * p[1], a[2] + b[2] - 2 * p[2]];
    const y = this._y.set(giro[0] * 900 * incl, 1 + giro[1] * 300, giro[2] * 900 * incl).normalize(), z = this._z.crossVectors(x, y).normalize(); y.crossVectors(z, x); this.position.set(...p); this.quaternion.setFromRotationMatrix(this._m.makeBasis(x, y, z)); this.u.uF.value = t * bate;
  }
}

// Dos alas grandes de plumas que se abren detrás (o delante) de la carta
export class Alas extends T.Mesh {
  constructor({ c = [[.10, .55, .62], [.10, .22, .62], [.95, .62, .20]], largo = 1.5, orden = 8, z = -.12 } = {}) {
    const g = new T.InstancedBufferGeometry, p = new T.PlaneGeometry(2, 2, 2, 5), n = 3 * 2 * 17, A = new Float32Array(n * 4); let i = 0; for (let ca = 0; ca < 3; ca++) for (const s of [-1, 1]) for (let k = 0; k < 17; k++) A.set([k / 16, s, ca, (k * 7 + ca * 3) % 5 / 5], i++ * 4);
    g.setIndex(p.index); g.setAttribute('position', p.attributes.position); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: RUIDO + `attribute vec4 aA;uniform float uAbre,uLargo;varying vec2 vQ;varying vec3 vN,vW;varying float vCa,vR,vK1;void main(){vQ=position.xy;vCa=aA.z;vR=aA.w;float k=aA.x,ca=aA.z,o=uAbre;vK1=k;
        float bat=sin(uT*1.7-k*1.2)*.05*o;vec2 b=vec2(mix(.03+k*1.06,.18+k*uLargo,o),mix(1.10+sin(k*3.)*.22,.55+sin(k*2.3)*.62+k*.35,o)+bat*k*4.);float an=mix(-1.60+k*.05,-1.62+pow(k,1.25)*2.05,o)+bat*2.+(aA.w-.4)*.05;
        float le=mix((2.65-.25*k)*(1.-.30*ca),(.62+.55*k)*(1.-.27*ca)*uLargo/1.5*1.05,o);vec2 d=vec2(cos(an),sin(an)),m=vec2(-d.y,d.x);float y=position.y*.5+.5;vec2 q=b+d*y*le+m*position.x*mix(.075,.115,o)*(1.+.35*k);float cu=y*y*.22*(1.-o*.6);
        vec3 l=vec3(q.x*aA.y,q.y,ca*.035-k*.05+cu+position.x*position.x*-.02+k*(1.-o)*.35);vN=normalize(mat3(modelMatrix)*vec3(m*position.x*.5*vec2(aA.y,1.),1.));vec4 w=modelMatrix*vec4(l,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: RUIDO + FORMA.pluma + `uniform vec3 uA,uB,uD,uLz;uniform float uK,uAbre;varying vec2 vQ;varying vec3 vN,vW;varying float vCa,vR,vK1;void main(){vec3 f=forma(vQ);if(f.x<.5||uK<.01)discard;vec3 c=vCa<.5?uA:vCa<1.5?uB:uD;c=mix(c,uD,smoothstep(.62,.70,vQ.y)*step(vCa,1.5)*.8);c*=f.y*(.75+.5*vR);vec3 v=normalize(cameraPosition-vW);float r=pow(1.-abs(dot(normalize(vN),v)),2.);c=c*(.38+.5*smoothstep(-1.,1.,vQ.y))+uD*f.z*.35+uLz*(r*.4+.16)+c*uLz*1.1*exp(-length(vW.xy)*.55);gl_FragColor=vec4(c*uK,uK);}`,
      uniforms: { uT: G.uT, uN: G.uN, uAbre: { value: 0 }, uLargo: { value: largo }, uK: { value: 1 }, uA: { value: col(c[0]) }, uB: { value: col(c[1]) }, uD: { value: col(c[2]) }, uLz: { value: col([.8, .8, 1]) } }, ...MEZCLA, depthWrite: true }));
    this.position.z = z; this.frustumCulled = false; this.renderOrder = orden; this.u = this.material.uniforms;
  }
}

// Flor de loto: tres coronas de pétalos que se abren
export class Loto extends T.Mesh {
  constructor({ c0 = [1.0, .45, .72], c1 = [1.0, .86, .92], tam = 1 } = {}) {
    const g = new T.InstancedBufferGeometry, p = new T.PlaneGeometry(2, 2, 4, 6), A = []; [[8, .55, 0], [10, .80, 1], [13, 1, 2]].forEach(([n, r, k]) => { for (let i = 0; i < n; i++) A.push((i + k * .5) / n * 6.2832, r, k, (i * 5 % 7) / 7); });
    g.setIndex(p.index); g.setAttribute('position', p.attributes.position); g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = A.length / 4;
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: `attribute vec4 aA;uniform float uAbre;varying vec2 vQ;varying vec3 vN,vW;varying float vR;void main(){vQ=position.xy;vR=aA.w;float y=position.y*.5+.5,o=clamp(uAbre*1.5-aA.z*.0,0.,1.);float el=mix(1.50,.95-aA.z*.38,smoothstep(0.,1.,uAbre));float cu=el+y*.35;vec2 pr=vec2(cos(cu),sin(cu))*y*aA.y;float an=position.x*.30*aA.y*sin(min(1.,y*1.15+.12)*2.6);
        vec3 l=vec3(.10+pr.x-abs(position.x)*abs(position.x)*.10*sin(el),pr.y+position.x*position.x*.05,an);float c=cos(aA.x),s=sin(aA.x);mat3 R=mat3(c,0.,s,0.,1.,0.,-s,0.,c);vN=normalize(mat3(modelMatrix)*R*vec3(-sin(cu),cos(cu),position.x*.4));vec4 w=modelMatrix*vec4(R*l,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: RUIDO + FORMA.petalo + `uniform vec3 uC0,uC1;uniform float uK,uG;varying vec2 vQ;varying vec3 vN,vW;varying float vR;void main(){vec3 f=forma(vQ);if(f.x<.5||uK<.01)discard;float y=vQ.y*.5+.5;vec3 c=mix(uC1,uC0,smoothstep(.25,1.,y))*f.y*(.8+.25*vR);c*=.34+.6*abs(dot(normalize(vN),normalize(vec3(-.3,.8,.5))));c+=vec3(1.5,1.1,.5)*uG*exp(-y*3.2)+uC0*uG*.15;gl_FragColor=vec4(c*uK,uK);}`,
      uniforms: { uT: G.uT, uN: G.uN, uAbre: { value: 0 }, uK: { value: 1 }, uG: { value: 1 }, uC0: { value: col(c0) }, uC1: { value: col(c1) } }, ...MEZCLA, depthWrite: true }));
    this.scale.setScalar(tam); this.frustumCulled = false; this.renderOrder = 9; this.u = this.material.uniforms;
  }
}

// Serpiente que sube en espiral: cuerpo con escamas y una cresta de plumas o de fuego
export class Serpiente extends T.Group {
  constructor({ fuego = false, esp = [0, 13, 1.45], y = [-1.9, 1.7], largo = .62, gr = .13, c0, c1, cresta, orden = 12 }) {
    super(); this.esp = esp; this.y = y; const u = this.u = { uT: G.uT, uN: G.uN, uCab: { value: 0 }, uLargo: { value: largo }, uGr: { value: gr }, uEsp: { value: new T.Vector3(...esp) }, uY: { value: new T.Vector2(...y) }, uC0: { value: col(c0) }, uC1: { value: col(c1) }, uC2: { value: col(cresta) }, uK: { value: 1 } };
    const EJE = `uniform float uCab,uLargo,uGr;uniform vec3 uEsp;uniform vec2 uY;vec3 eje(float s){float a=uEsp.x+s*uEsp.y;float r=uEsp.z*(1.+.13*sin(s*9.));return vec3(cos(a)*r,mix(uY.x,uY.y,s)+sin(s*13.+uT*2.)*.06,sin(a)*r*.62);}float grueso(float x){return uGr*pow(sin(min(1.,x*.96+.02)*1.62),.7);}`;
    const L = 170, R = 12, p = [], ix = []; for (let i = 0; i <= L; i++) for (let j = 0; j <= R; j++) p.push(i / L, j / R, 0); for (let i = 0; i < L; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j; ix.push(a, a + 1, a + R + 1, a + 1, a + R + 2, a + R + 1); }
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const cuerpo = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: RUIDO + EJE + `varying vec3 vN,vW;varying vec2 vQ;varying float vS;void main(){float s=uCab-(1.-position.x)*uLargo;vS=s;float gr=grueso(position.x)*step(0.,s);vec3 c=eje(s),t=normalize(eje(s+.004)-eje(s-.004)),b=normalize(cross(t,vec3(0.,1.,.01))),n=cross(b,t);float w=position.y*6.28318;vec3 m=normalize(b*cos(w)+n*sin(w));vQ=vec2(position.x,position.y);vN=mat3(modelMatrix)*m;vec4 W=modelMatrix*vec4(c+m*gr,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      fragmentShader: RUIDO + `varying vec3 vN,vW;varying vec2 vQ;varying float vS;uniform vec3 uC0,uC1,uC2;uniform float uK;void main(){if(vS<0.||uK<.01)discard;vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec2 q=vec2(vQ.x*95.,vQ.y*12.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float es=smoothstep(.62,.25,length(f*vec2(1.,1.1)+vec2(.12,0.)));float fr=pow(1.-max(dot(n,v),0.),2.2);
        ${fuego ? `float a=fb(vec2(vQ.x*3.-uT*.7,vQ.y*.6))*.6+fb(vec2(vQ.x*8.-uT*1.5,vQ.y*1.4+.3))*.4;vec3 c=mix(uC1,uC0,smoothstep(.3,.75,a+es*.15))*(.55+a*1.3)+uC2*pow(a,3.)*2.4;c+=uC0*fr*.7;` : `float ba=smoothstep(.35,.5,abs(fract(vQ.x*9.)-.5));vec3 c=mix(uC1,uC0,es)*(.35+.75*max(0.,dot(n,normalize(vec3(-.4,.8,.5)))));c=mix(c,uC2*(.3+.5*es),ba*.55)+uC0*fr*1.1+vec3(1.)*pow(max(dot(reflect(-v,n),normalize(vec3(-.4,.7,.5))),0.),22.)*.8*es;`}gl_FragColor=vec4(c*uK,uK);}`, ...MEZCLA, depthWrite: true }));
    const N = fuego ? 150 : 240, ig = new T.InstancedBufferGeometry, q = new T.PlaneGeometry(2, 2, 1, 3), A = new Float32Array(N * 3), r = azar(8); for (let i = 0; i < N; i++) A.set([.10 + .88 * i / N, r(), i % 3 - 1], i * 3); ig.setIndex(q.index); ig.setAttribute('position', q.attributes.position); ig.setAttribute('aA', new T.InstancedBufferAttribute(A, 3)); ig.instanceCount = N;
    const plumas = new T.Mesh(ig, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: RUIDO + EJE + `attribute vec3 aA;varying vec2 vQ;varying float vR,vS;void main(){vQ=position.xy;vR=aA.y;float s=uCab-(1.-aA.x)*uLargo;vS=s;if(s<0.){gl_Position=vec4(2.);return;}vec3 c=eje(s),t=normalize(eje(s+.004)-eje(s-.004)),o=normalize(vec3(c.x,0.,c.z)),b=cross(t,o);
        float on=sin(uT*5.-aA.x*40.+aA.y*3.)*.18;vec3 d=normalize(o*(.55+.2*aA.y)+vec3(0.,.55,0.)+b*(aA.z*.55+on)-t*(${fuego ? '1.1' : '.9'}));vec3 m=normalize(cross(d,normalize(cameraPosition-c)));float g=grueso(aA.x),l=g*(${fuego ? '2.6' : '2.9'}+1.1*aA.y)*(aA.x>.9?1.35:1.);float y=position.y*.5+.5;vec3 w=c+d*(g*.55+y*l)+m*position.x*g*${fuego ? '.62' : '.40'}+vec3(0.,-y*y*g*.5,0.);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(w,1.);}`,
      fragmentShader: RUIDO + FORMA.pluma + `varying vec2 vQ;varying float vR,vS;uniform vec3 uC0,uC1,uC2;uniform float uK;void main(){if(uK<.01)discard;float y=vQ.y*.5+.5;${fuego ? `float n=fb(vec2(vQ.x*.4+vR,y*.5-uT*.8+vR*3.));float a=smoothstep(1.,.15,abs(vQ.x)*1.2+y*.75+n*.5-.25)*smoothstep(0.,.1,y);gl_FragColor=vec4((mix(uC2,uC0,smoothstep(0.,.5,y))*1.2+uC1*y)*a*uK,a*.1);` : `vec3 f=forma(vQ);if(f.x<.5)discard;vec3 c=mix(mix(uC1,uC0,y),uC2,step(.78,fract(vR*5.))*.8)*f.y*(.45+.7*y)+uC0*f.z*.3;gl_FragColor=vec4(c*uK,uK);`}}`, ...(fuego ? LUZ : MEZCLA), depthWrite: !fuego }));
    this.cabeza = new T.Group; const cu = new T.SphereGeometry(1, 18, 12), P = cu.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = x > 0 ? 1 - .42 * x : 1; P.setXYZ(i, x * 1.55 + .35, (y > 0 ? y * .72 : y * .34) * h + (x > .2 ? .10 * x : 0), z * .82 * h); } cu.computeVertexNormals();
    const cab = new T.Mesh(cu, new T.ShaderMaterial({ uniforms: u, vertexShader: `varying vec3 vN,vW,vL;void main(){vL=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: RUIDO + `varying vec3 vN,vW,vL;uniform vec3 uC0,uC1,uC2;uniform float uK;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(n,v),0.),2.);vec3 c=mix(uC1,uC0,.35+.5*fb(vL.xz))*(.4+.8*max(0.,dot(n,normalize(vec3(-.4,.8,.5)))));float bo=smoothstep(.09,.03,abs(vL.y+.02-vL.x*.07))*step(.2,vL.x);c=mix(c,uC2*.8,bo);float o=length(vL-vec3(.72,.42,sign(vL.z)*.50));c=mix(c,vec3(1.6,1.2,.35),step(o,.23));c*=1.-.95*step(o,.12);c+=uC0*fr*.9${fuego ? '+uC0*.5' : ''};gl_FragColor=vec4(c*uK,uK);}`, ...MEZCLA, depthWrite: true })); this.cabeza.add(cab); this.gr = gr;
    for (const m of [cuerpo, plumas, cab]) { m.frustumCulled = false; m.renderOrder = orden; } plumas.renderOrder = orden + 1; this.add(cuerpo, plumas, this.cabeza); this._m = new T.Matrix4;
  }
  eje(s) { const [a0, v, r0] = this.esp, a = a0 + s * v, r = r0 * (1 + .13 * Math.sin(s * 9)); return new T.Vector3(Math.cos(a) * r, this.y[0] + (this.y[1] - this.y[0]) * s + Math.sin(s * 13 + G.uT.value * 2) * .06, Math.sin(a) * r * .62); }
  va(cab, k = 1) { this.visible = cab > .01 && k > .01; this.u.uCab.value = cab; this.u.uK.value = k; const p = this.eje(cab), x = this.eje(cab + .01).sub(p).normalize(), z = new T.Vector3().crossVectors(x, new T.Vector3(0, 1, 0)).normalize(), y = new T.Vector3().crossVectors(z, x); this.cabeza.position.copy(p); this.cabeza.quaternion.setFromRotationMatrix(this._m.makeBasis(x, y, z)); this.cabeza.scale.setScalar(this.gr * 1.5); }
}

// Líneas de luz que se dibujan solas. Cada línea es una lista de puntos; `piso` las acuesta
export class Trazo extends T.Mesh {
  constructor({ lineas, an = .05, c = [2.4, 1.5, .5], piso = false, orden = 14, prof = false, suave = 0, agua = false }) {
    const P = [], Q = [], ix = []; let total = 0; const Ls = lineas.map(l => { let q = l.map(p => [p[0], p[1], p[2] ?? 0]); if (suave) q = new T.CatmullRomCurve3(q.map(p => new T.Vector3(...p))).getPoints(suave).map(v => v.toArray()); let s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(...q[i].map((x, k) => x - q[i - 1][k]))); total += s.at(-1); return { q, s }; }); let va = 0;
    for (const { q, s } of Ls) { const b = P.length / 3; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], d = q[Math.min(q.length - 1, i + 1)], x = d[0] - a[0], y = piso ? d[2] - a[2] : d[1] - a[1], l = Math.hypot(x, y) || 1; for (const k of [-1, 1]) { P.push(p[0] - y / l * an * k, p[1] + (piso ? 0 : x / l * an * k), p[2] + (piso ? x / l * an * k : 0)); Q.push((va + s[i]) / total, k, s[i] / an, (s.at(-1) - s[i]) / an); } if (i) { const m = b + i * 2; ix.push(m - 2, m - 1, m, m - 1, m + 1, m); } }); va += s.at(-1); }
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 4)); g.setIndex(ix);
    super(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: `attribute vec4 aQ;varying vec4 vQ;void main(){vQ=aQ;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: RUIDO + `varying vec4 vQ;uniform vec3 uC;uniform float uCab,uK,uFin;void main(){if(vQ.x>uCab||vQ.x<uFin)discard;float y=abs(vQ.y);float k=exp(-y*y*7.)*.45+smoothstep(.26,.08,y)*1.3;k*=smoothstep(0.,1.2,vQ.z)*smoothstep(0.,1.2,vQ.w);float h=exp(-(uCab-vQ.x)*28.)*step(uCab,.999);k*=.72+.5*fl(vec2(vQ.x*5.-uT*.25,.3))+h*2.2;${agua ? `float f=fl(vec2(vQ.y*.13+uT*.02,vQ.z*.012-uT*.42))*.6+fl(vec2(vQ.y*.37+.3,vQ.z*.022-uT*.75))*.4;float bo=smoothstep(1.,.35,y+(f-.5)*.9);float es=smoothstep(.45,.75,f);vec3 w=mix(uC*.35,uC,f)+vec3(.9)*es;float al=bo*(.45+.55*es)*smoothstep(0.,1.5,vQ.z)*smoothstep(0.,2.5,vQ.w)*uK;gl_FragColor=vec4(w*al,al*.8);` : `gl_FragColor=vec4(mix(uC,vec3(3.),smoothstep(.2,0.,y)*(.35+h*.5))*k*uK,0.);`}}`,
      uniforms: { uT: G.uT, uN: G.uN, uC: { value: col(c) }, uCab: { value: 0 }, uFin: { value: -1 }, uK: { value: 1 } }, ...(agua ? MEZCLA : LUZ), depthTest: prof })); this.frustumCulled = false; this.renderOrder = orden; this.u = this.material.uniforms;
  }
}

/* El lugar donde pasa cada entrada: cielo con nubes, astro y estrellas, y un piso de
   agua, piedra o nubes. `masCielo` y `masPiso` suman lo propio de cada mito.
   uG: luz del centro · uR: relámpago · uA y uB: lo que cada escena necesite. */
export const SU = -1.72;
export function mundo(o) {
  const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join()})`, d = o.disco, n = o.nubes, L = d ? d.p : [-.35, .5];
  const cielo = `uniform float uG,uR,uA,uB;uniform vec3 uGc,uDi;float gD=1.;
    vec3 cielo(vec3 d){float h=max(d.y,0.);vec2 s=d.xy/max(-d.z,.12);vec3 c=mix(${f3(o.horizonte)},${f3(o.alto)},smoothstep(0.,${(o.sube ?? .5).toFixed(2)},h));
      ${d ? `vec2 ds=s-uDi.xy;float dl=length(ds);c+=${f3(d.c)}*uDi.z*(exp(-dl*${(d.halo ?? 3.2).toFixed(2)})*.42+exp(-dl*dl*26.)*.35);float dd=smoothstep(${(d.r + .004).toFixed(4)},${(d.r - .004).toFixed(4)},dl);${d.luna ? `dd*=1.-smoothstep(${(d.r + .006).toFixed(4)},${(d.r - .006).toFixed(4)},length(ds-vec2(${d.luna.map(x => x.toFixed(3)).join()})));` : ''}c=mix(c,${f3(d.c)}*(1.1+.35*fb(ds*2.+.3)),dd*gD*min(uDi.z,1.));` : ''}
      ${o.estrellas ? `vec2 ge=s*74.;vec2 id=floor(ge);float he=hash(id);vec2 fe=fract(ge)-.5-(vec2(hash(id+3.),hash(id+9.))-.5)*.6;c+=vec3(.8,.88,1.)*step(${(1 - o.estrellas).toFixed(3)},he)*exp(-dot(fe,fe)*90.)*(1.1+sin(uT*2.+he*90.))*fract(he*517.)*1.6*smoothstep(.0,.15,h);` : ''}
      ${o.masCielo ?? ''}
      ${n ? `vec2 p=vec2(s.x*.55,s.y*1.05)*(1.-s.y*.28)+${(n.f ?? 0).toFixed(2)};float w=fb(p*.4+uT*.006);float a=fb(p*.62+vec2(uT*.010,0.)+w*.3)*.64+fb(p*1.7-vec2(uT*.017,uT*.006)+w*.4)*.36;float b=fb((p+vec2(.03,-.045))*.62+vec2(uT*.010,0.)+w*.3)*.64+fb((p+vec2(.03,-.045))*1.7-vec2(uT*.017,uT*.006)+w*.4)*.36;float cu=smoothstep(${(n.de ?? .42).toFixed(2)},${((n.de ?? .42) + .24).toFixed(2)},a);float re=clamp((a-b)*3.4+.45,0.,1.);vec3 nc=mix(${f3(n.c0)},${f3(n.c1)},re*(.4+.6*cu));nc+=uGc*uR*(.15+re*1.1)*exp(-dot(s-vec2(0.,.3),s-vec2(0.,.3))*1.6);c=mix(c,nc,cu*mix(.25,1.,smoothstep(0.,.10,h))*${o.despeja ? '(1.-uA*.8)*' : ''}${(n.k ?? .85).toFixed(2)});` : ''}
      return c+uGc*uR*.05;}`;
  const piso = {
    agua: `vec2 e=vec2(.03+t*.004,0.);
      #define HH(q) (fb((q)*.10+vec2(uT*.014,uT*.022))+fb((q)*.27+vec2(-uT*.03,uT*.04))*.42+sin(length(q)*7.-uT*5.)*.05*exp(-length(q)*.55)*uB)
      float a=HH(q);vec3 n=normalize(vec3((a-HH(q+e.xy))/e.x*.26,1.,(a-HH(q+e.yx))/e.x*.26));vec3 r=reflect(d,n);r.y=abs(r.y)+.01;float f=.04+.96*pow(1.-max(dot(-d,n),0.),4.);c=${f3(o.piso ?? [.01, .05, .08])}*(.5+a)+uGc*exp(-r0*.9)*uG*(.25+pow(1.-texture2D(uN,q*.34+vec2(uT*.03,a*.1)).b,5.)*1.1);vec4 rc=refl(p,normalize(reflect(d,normalize(mix(vec3(0.,1.,0.),n,.4)))),.02);vec3 re=mix(cielo(r),rc.rgb,rc.a*.85);f=max(f,rc.a*.4);c=mix(c,re,clamp(f,0.,1.));`,
    piedra: `float n0=fb(q*.21),na=fb(q*.21+vec2(.006,0.)),nb=fb(q*.21+vec2(0.,.006));vec3 n=normalize(vec3((n0-na)*9.,1.,(n0-nb)*9.));float lo=smoothstep(.0,.16,texture2D(uN,q*.13+.2).b);c=${f3(o.piso ?? [.05, .05, .07])}*(.4+n0*1.3)*mix(.3,1.,lo);vec3 L=vec3(0.,1.1,.3)-p;float ll=dot(L,L);c+=uGc*(.3+n0)*lo*max(dot(n,normalize(L)),0.)/(1.+ll*.5)*(uG*1.1+uR);vec3 r=reflect(d,normalize(mix(vec3(0.,1.,0.),n,.3)));r.y=abs(r.y);c=mix(c,cielo(r),.05+.45*pow(1.-max(dot(-d,n),0.),4.));`,
    nubes: `float a=0.,k=.5;vec2 v=q*.17+vec2(uT*.012,uT*.02);for(int i=0;i<3;i++){a+=fb(v)*k;v=v*2.1+.3;k*=.55;}float b=fb(q*.17+vec2(uT*.012,uT*.02)+vec2(.03,.05));c=mix(${f3(o.piso ?? [.1, .1, .2])},${f3(o.piso2 ?? [.6, .6, .8])},clamp(smoothstep(.32,.72,a)*.8+(a-b)*1.4,0.,1.));c+=uGc*exp(-r0*.7)*uG*(.2+a);c+=uGc*uR*.25*a;`,
  }[o.suelo ?? 'piedra'];
  const f = new Fondo(cielo + `void main(){vec3 d=normalize(vR);vec3 c;if(d.y>-.0008){c=cielo(vec3(d.x,max(d.y,.0005),d.z));}else{float t=(${SU.toFixed(2)}-cameraPosition.y)/d.y;vec3 p=cameraPosition+d*t;vec2 q=p.xz;float r0=length(q);${piso}${o.masPiso ?? ''}gD=0.;c=mix(c,cielo(normalize(vec3(d.x,.0005,d.z))),1.-exp(-max(t-${(o.lejos ?? 9).toFixed(1)},0.)*${(o.niebla ?? .06).toFixed(3)}));}gl_FragColor=vec4(max(c,0.),1.);}`,
    { uG: { value: 0 }, uR: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uGc: { value: col(o.luz ?? [1, 1, 1]) }, uDi: { value: new T.Vector3(L[0], L[1], 1) } });
  return f;
}
