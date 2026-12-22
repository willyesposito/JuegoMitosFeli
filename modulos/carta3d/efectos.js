// Efectos reutilizables: partículas, humo, llamas, rayos, anillos, halos, fragmentos y cintas.
// Todas las posiciones salen de una fórmula del tiempo, así se puede ir a cualquier momento de la escena.
import { T, G, RUIDO, azar } from './motor.js';
import { AN, AL } from './carta.js';

const MEZCLA = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const LUZ = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };

const RECORRIDO = /* glsl */`
attribute vec3 aP,aV;attribute vec4 aD;
uniform vec3 uGrav,uMeta;uniform float uArr,uTurb,uBucle,uFin,uAtrae,uGiro,uSuelo;
varying float vL,vS;
vec3 donde(float e,float l){
  vec3 p=aP+aV*(1.-exp(-uArr*e))/max(uArr,.001)+.5*uGrav*e*e;
  p+=uTurb*min(e,1.6)*vec3(sin(e*2.1+aD.w*40.+p.y*1.7),sin(e*1.7+aD.w*71.+p.x*1.3),cos(e*1.9+aD.w*23.+p.y))*.35;
  if(uAtrae>0.){float k=pow(l,2.4);vec3 q=p-uMeta;float g=uGiro*k,c=cos(g),s=sin(g);q.xy=mat2(c,s,-s,c)*q.xy;p=uMeta+q*(1.-k*uAtrae);}
  p.y=max(p.y,uSuelo);return p;}
bool vive(out float e){e=uT-aD.x;if(e<0.)return false;if(uBucle>0.)e=mod(e,uBucle);if(uT-e>uFin)return false;vL=e/aD.y;return vL<1.;}
`;
const V_CHISPA = RUIDO + RECORRIDO + /* glsl */`
uniform float uEstira,uTam;varying vec2 vQ;varying float vA;
void main(){float e;vS=aD.w;vQ=position.xy;vA=1.;if(!vive(e)){gl_Position=vec4(2.);return;}
  vec4 a=viewMatrix*modelMatrix*vec4(donde(e,vL),1.);float h=.016;vec4 b=viewMatrix*modelMatrix*vec4(donde(e+h,min(1.,vL+h/aD.y)),1.);
  vec2 d=b.xy-a.xy;float v=length(d)/h;d=v>.02?d/(v*h):vec2(0.,1.);vec2 n=vec2(-d.y,d.x);
  float s=aD.z*uTam*(1.-vL*.55)*smoothstep(0.,.06,vL);vA=1.;a.xy+=n*position.x*s+d*position.y*(s+v*uEstira);
  gl_Position=projectionMatrix*a;}`;
const F_TIPO = {
  chispa: `float r=dot(vQ,vQ);if(r>1.)discard;float k=pow(1.-r,2.2);vec3 c=mix(uC0,uC1,vL)*k*(1.-vL*vL);c+=vec3(1.)*pow(k,6.)*(1.-vL)*uC0*.6;gl_FragColor=vec4(c,0.);`,
  brasa: `float r=length(vQ);if(r>1.)discard;float k=pow(1.-r,1.6);float t=.55+.45*sin(uT*(5.+vS*17.)+vS*60.);vec3 c=mix(uC0,uC1,vL)*k*t*smoothstep(0.,.1,vL)*smoothstep(1.,.55,vL);gl_FragColor=vec4(c,0.);`,
  polvo: `float r=length(vQ);if(r>1.)discard;float k=1.-r;float t=.5+.5*sin(uT*(1.+vS*3.)+vS*60.);vec3 c=mix(uC0,uC1,vS)*k*k*t*smoothstep(0.,.25,vL)*smoothstep(1.,.7,vL);gl_FragColor=vec4(c,0.);`,
  gota: `float r=dot(vQ,vQ);if(r>1.)discard;vec3 n=vec3(vQ,sqrt(1.-r));float f=pow(1.-n.z,2.2);float s=pow(max(dot(n,normalize(vec3(-.5,.6,.6))),0.),34.)*3.2;float s2=pow(max(dot(n,normalize(vec3(.4,-.6,.5))),0.),6.)*.55;
    vec3 c=mix(uC1*.35,uC0,f*.9+s2)+s;float a=(.38+.62*f)*smoothstep(1.,.75,vL);gl_FragColor=vec4(c*a,a*.75);`,
  ceniza: `vec2 q=vQ;float g=vS*30.+uT*(vS-.5)*6.;q=mat2(cos(g),sin(g),-sin(g),cos(g))*q;q.y*=1.+2.*abs(sin(uT*(2.+vS*3.)));if(abs(q.x)+abs(q.y)*1.3>.8)discard;float a=smoothstep(1.,.7,vL)*.9;gl_FragColor=vec4(mix(uC0,uC1,smoothstep(0.,.35,vL))*a,a);`,
};
function base4() { const g = new T.InstancedBufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
function llena(g, n, semilla, gen) {
  const r = azar(semilla), P = new Float32Array(n * 3), V = new Float32Array(n * 3), D = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const o = gen(r, i / n, i); P.set(o.p, i * 3); V.set(o.v ?? [0, 0, 0], i * 3); D.set([o.t0 ?? 0, o.vida ?? 1, o.tam ?? .02, r()], i * 4); }
  const A = T.InstancedBufferAttribute; g.setAttribute('aP', new A(P, 3)); g.setAttribute('aV', new A(V, 3)); g.setAttribute('aD', new A(D, 4)); g.instanceCount = n; return g;
}
const ARC = `uniform float uArc;vec3 arc(float h){return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67)));}vec3 tine(vec3 c,float h){return mix(c,arc(h)*max(c.r,max(c.g,c.b))*1.2,uArc);}`;
const vec = a => new T.Vector3(...a), col = a => new T.Vector3(...a);
const uRec = o => ({ uT: G.uT, uN: G.uN, uGrav: { value: vec(o.grav ?? [0, 0, 0]) }, uMeta: { value: vec(o.meta ?? [0, 0, 0]) }, uArr: { value: o.arr ?? 1 }, uTurb: { value: o.turb ?? 0 }, uBucle: { value: o.bucle ?? 0 }, uFin: { value: o.fin ?? 1e6 }, uAtrae: { value: o.atrae ?? 0 }, uGiro: { value: o.giro ?? 0 }, uSuelo: { value: o.suelo ?? -99 }, uArc: { value: o.arco ?? 0 }, ...(o.reloj ? { uT: { value: -9 } } : {}) });

export class Particulas extends T.Mesh {
  constructor(o) {
    const g = llena(base4(), o.n, o.semilla ?? 1, o.gen);
    super(g, new T.ShaderMaterial({ vertexShader: V_CHISPA, fragmentShader: RUIDO + ARC + `varying vec2 vQ;varying float vL,vS,vA;uniform vec3 uC0,uC1;uniform float uK;void main(){${F_TIPO[o.tipo]}gl_FragColor*=uK;gl_FragColor.rgb=tine(gl_FragColor.rgb,vS*3.);}`, uniforms: { ...uRec(o), uEstira: { value: o.estira ?? 0 }, uTam: { value: 1 }, uC0: { value: col(o.c0) }, uC1: { value: col(o.c1 ?? o.c0) }, uK: { value: o.k ?? 1 } }, ...(o.tipo === 'gota' || o.tipo === 'ceniza' ? MEZCLA : LUZ), depthTest: o.prof ?? true }));
    this.frustumCulled = false; this.renderOrder = o.orden ?? 20; this.u = this.material.uniforms;
  }
}

const LIBRO = `vec4 libro(sampler2D t,vec2 q,float c){c=mod(c,64.);float a=floor(c),b=mod(a+1.,64.);q=clamp(q,.01,.99);
  vec2 ua=(vec2(mod(a,8.),7.-floor(a/8.))+q)/8.,ub=(vec2(mod(b,8.),7.-floor(b/8.))+q)/8.;return mix(texture2D(t,ua),texture2D(t,ub),c-a);}`;
export class Humo extends T.Mesh {
  constructor(o) {
    super(llena(base4(), o.n, o.semilla ?? 2, o.gen), new T.ShaderMaterial({
      vertexShader: RUIDO + RECORRIDO + `uniform float uRota;varying vec2 vQ;varying vec3 vPos;varying float vEsp;void main(){float e;vS=aD.w;vQ=position.xy*.5+.5;if(!vive(e)){gl_Position=vec4(2.);return;}
        vEsp=step(.5,fract(aD.w*7.));vec3 p=(modelMatrix*vec4(donde(e,vL),1.)).xyz;vec4 a=viewMatrix*vec4(p,1.);float g=(aD.w-.5)*uRota+(aD.w-.5)*e*.35;vec2 q=position.xy*vec2(vEsp*2.-1.,1.);q=mat2(cos(g),sin(g),-sin(g),cos(g))*q;a.xy+=q*aD.z;vPos=p;gl_Position=projectionMatrix*a;}`,
      fragmentShader: RUIDO + ARC + LIBRO + `uniform sampler2D tH;uniform vec3 uC0,uC1,uCN,uFoco,uFocoC;uniform float uK,uSoft,uRadio,uVel;varying vec2 vQ;varying vec3 vPos;varying float vL,vS,vEsp;
        void main(){vec4 h=libro(tH,vQ,uVel>0.?min(vL,.985)*63.:mix(12.,60.,vL));float a=max(h.b-.03,0.)*1.03;vec2 bq=min(vQ,1.-vQ);a=a*smoothstep(0.,.12,min(bq.x,bq.y))*smoothstep(0.,.08,vL)*smoothstep(1.,.6,vL)*uK;if(a<.004)discard;
        float f=1./(1.+pow(distance(vPos,uFoco)/uRadio,2.)*4.);vec3 c=mix(uC0,uC1,h.r)+uFocoC*f*(.35+.65*h.r)+uCN*h.g*h.g*(1.-vL)*(1.-vL);c=mix(c,tine(c,vPos.x*.18+vPos.y*.12+uT*.05),.6);gl_FragColor=vec4(c*a,a*uSoft);}`,
      uniforms: { ...uRec(o), tH: G.tHumo, uRota: { value: o.rota ?? 6.28 }, uC0: { value: col(o.c0) }, uC1: { value: col(o.c1) }, uCN: { value: col(o.cn ?? [0, 0, 0]) }, uFoco: { value: vec(o.foco ?? [0, 0, 0]) }, uFocoC: { value: col(o.focoC ?? [0, 0, 0]) }, uRadio: { value: o.radio ?? 2 }, uK: { value: o.k ?? 1 }, uSoft: { value: o.opaco ?? 1 }, uVel: { value: o.nace === false ? 0 : 1 } },
      ...MEZCLA, depthTest: o.prof ?? false }));
    this.frustumCulled = false; this.renderOrder = o.orden ?? 5; this.u = this.material.uniforms; this.userData.humo = true;
  }
}
G.tHumo = { value: null };


// Halo pegado al contorno de la carta, con lenguas de energía
export class Halo extends T.Mesh {
  constructor(c, orden = 8) {
    super(new T.PlaneGeometry(AN * 3, AL * 2.6), new T.ShaderMaterial({ vertexShader: `varying vec2 vP;varying float vY;void main(){vP=position.xy;vY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: RUIDO + ARC + `varying vec2 vP;varying float vY;uniform vec3 uC;uniform float uK,uLengua,uCorte;void main(){vec2 q=abs(vP)-vec2(${AN / 2 - .1},${AL / 2 - .1});float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.1;
        float a=atan(vP.y,vP.x);float n=fl(vec2(a*.3183099+uT*.02,d*.18-uT*.16))*.6+fl(vec2(a*.9549297-uT*.03,d*.4-uT*.3))*.4;float dd=max(d,0.)/max(.3,1.+uLengua*(n-.35)*3.);
        float k=exp(-dd*4.4)*.42+exp(-dd*20.)*.75;k*=smoothstep(uCorte,uCorte+.12,vY);k*=smoothstep(1.9,.6,d)*smoothstep(-.35,.0,d);gl_FragColor=vec4(tine(uC,a*.1591549+uT*.09)*k*uK,0.);}`,
      uniforms: { uArc: { value: 0 }, uT: G.uT, uN: G.uN, uC: { value: col(c) }, uK: { value: 0 }, uLengua: { value: .8 }, uCorte: { value: -99 } }, ...LUZ, side: T.DoubleSide }));
    this.position.z = -.05; this.renderOrder = orden; this.u = this.material.uniforms;
  }
}

// Haces de luz que giran detrás de la carta
export class Haces extends T.Mesh {
  constructor(c, tam = 9, orden = 3) {
    super(new T.PlaneGeometry(tam, tam), new T.ShaderMaterial({ vertexShader: `varying vec2 vP;void main(){vP=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: RUIDO + ARC + `varying vec2 vP;uniform vec3 uC;uniform float uK;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x)/6.28318;
        float n=fl(vec2(a*2.+uT*.012,.13+uT*.008))*fl(vec2(a*3.-uT*.017,.61))*2.2;float m=fl(vec2(a*5.+uT*.01,.37));n=pow(n,2.2)*1.6+pow(m,5.)*1.4;
        float k=n*pow(1.-r,1.7)*smoothstep(.02,.2,r)+exp(-r*7.)*.5;gl_FragColor=vec4(tine(uC,a+uT*.05)*k*uK,0.);}`,
      uniforms: { uArc: { value: 0 }, uT: G.uT, uN: G.uN, uC: { value: col(c) }, uK: { value: 0 } }, ...LUZ, depthTest: false }));
    this.position.z = -.6; this.renderOrder = orden; this.u = this.material.uniforms;
  }
}

// Onda expansiva (de frente o apoyada en el piso)
export class Anillo extends T.Mesh {
  constructor(c, { piso = false, tam = 4, orden = 9 } = {}) {
    super(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: `varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: RUIDO + ARC + `varying vec2 vP;uniform vec3 uC;uniform float uA;void main(){float r=length(vP);float a=atan(vP.y,vP.x)/6.28318;float n=fl(vec2(a*3.,r*.25-uA*.4));
        float d=(r-(.94-.10*n));float k=exp(-abs(d)*mix(22.,70.,step(0.,d)))*(.15+n*.8)+exp(-pow(d*60.,2.))*(.5+n);float tr=smoothstep(.25,.94,r)*step(r,.94)*pow(n,2.)*.22;gl_FragColor=vec4(tine(uC,a+r*.4)*(k+tr)*pow(1.-uA,1.6)*smoothstep(1.,.97,r),0.);}`,
      uniforms: { uT: G.uT, uN: G.uN, uArc: { value: 0 }, uC: { value: col(c) }, uA: { value: 1 } }, ...LUZ, depthTest: piso, side: T.DoubleSide }));
    if (piso) this.rotation.x = -Math.PI / 2; this.tam = tam; this.renderOrder = orden; this.u = this.material.uniforms; this.pone(1);
  }
  pone(a) { this.u.uA.value = a; this.visible = a > 0 && a < 1; const e = Math.max(.001, (1 - Math.pow(1 - a, 3)) * this.tam); this.scale.setScalar(e); }
}





// Fondo a pantalla completa con rayo de cámara: cielo y piso en perspectiva, con reflejo de la carta
export class Fondo extends T.Mesh {
  constructor(frag, u = {}) {
    super(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, blending: T.NoBlending, depthTest: false, depthWrite: false, vertexShader: `varying vec2 vUv;varying vec3 vR;uniform mat4 uInv;void main(){vUv=uv;vec4 a=uInv*vec4(position.xy,1.,1.);vR=a.xyz/a.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: RUIDO + `varying vec2 vUv;varying vec3 vR;uniform sampler2D tRf,tRd;uniform mat4 uCI;uniform float uRefK,uAsp;
      vec4 refl(vec3 o,vec3 d,float des){vec3 a=(uCI*vec4(o,1.)).xyz,b=(uCI*vec4(d,0.)).xyz;float t=-a.z/b.z;if(t<0.||uRefK<=0.)return vec4(0.);vec2 p=(a+b*t).xy/vec2(${AN},${AL});vec2 q=abs(p);float m=smoothstep(.5+des,.5-des,q.x)*smoothstep(.5+des*.75,.5-des*.75,q.y);if(m<=0.)return vec4(0.);
        vec3 c=a.z>0.?texture2D(tRf,p+.5,des*30.).rgb:texture2D(tRd,vec2(.5-p.x,p.y+.5),des*30.).rgb;return vec4(c,m*uRefK);}
      ${frag}`, uniforms: { uT: G.uT, uN: G.uN, uInv: { value: new T.Matrix4 }, uCI: { value: new T.Matrix4 }, tRf: { value: null }, tRd: { value: null }, uRefK: { value: 0 }, uAsp: { value: 1 }, ...u } }));
    this.frustumCulled = false; this.renderOrder = -10; this.u = this.material.uniforms; this.userData.fondo = .45;
  }
  prepara(motor, carta) {
    const c = motor.cam; this.u.uInv.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse); this.u.uAsp.value = c.aspect;
    if (carta) { this.u.uCI.value.copy(carta.inversa); this.u.tRf.value = carta.fotoFrente.texture; this.u.tRd.value = carta.fotoDorso.texture; }
  }
}
// Sala oscura con un haz cenital, teñida con el color de la carta
export const sala = c => new Fondo(`uniform float uF;uniform vec3 uCo;uniform vec2 uDes;void main(){vec2 p=(vUv-.5)*vec2(uAsp,1.)*2.-uDes;float r=length(p*vec2(1.,.8)-vec2(0.,.05));float n=fb(p*.22+vec2(uT*.008,-uT*.012)),m=fb(p*.55+n*.4-vec2(uT*.012,0.));
  vec3 c=mix(vec3(.050,.036,.10)+uCo*.035,vec3(.010,.008,.026),smoothstep(0.,1.35,r))*(.45+n*.9*(.5+m));c+=uCo*.16*uF*exp(-r*r*1.4)*(.3+m*.9);
  vec2 o=p-vec2(0.,1.6);float a=atan(o.x,-o.y);float h=fl(vec2(a*.55+uT*.004,.2))*fl(vec2(a*1.1-uT*.006,.7));c+=(uCo*.2+.12)*pow(h*2.2,2.)*.30*smoothstep(3.2,.2,length(o))*smoothstep(1.1,.2,abs(a));gl_FragColor=vec4(c,1.);}`, { uF: { value: 0 }, uCo: { value: col(c) }, uDes: { value: new T.Vector2 } });
export { LUZ, MEZCLA, RECORRIDO, llena, base4, uRec, vec, col };
