/* Las Reliquias: la cámara del tesoro. Sobre el pedestal está la reliquia elegida:
   en sombras si todavía no se ganó, hecha piedra si está lista para rescatar (se
   acompañan sus luces con los dedos y la piedra se va cayendo), o entera y brillante, para darla
   vuelta. Sin 3D, abrirCamara rechaza y quedan las imágenes fijas. */
import { T, G, RUIDO } from './motor.js';
import { Base, vivir, gsap } from './base.js';
import { AMBIENTE } from './carta.js';
import { Particulas, Humo, Haces, Anillo, Fondo } from './efectos.js';
import { caja, cil, toro, bola, pieza, mueve, junta, columna, materialPiedra, malla, resplandor, rayo, fuego } from './formas.js';
import { Relevo, quita, mallaLugar } from './islas-listas.js';
import { RELIQUIAS, formaDe } from './reliquias-formas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], MARMOL = [.62, .58, .64], RADIO = 1.32, RADIO_VOL = 1.45, N = 80, ALTO = 2.75, VISTA = 70 /* desde acá la piedra ya se ve caída */, veces = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).flat();

const V_RELIQUIA = `attribute vec3 aC;attribute vec2 aX;varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;uniform float uCae;
void main(){vL=position;vN=normal;vC=aC;vX=aX;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNw=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const F_RELIQUIA = RUIDO + AMBIENTE + /* glsl */`
varying vec3 vL,vN,vW,vNw,vC;varying vec2 vX;uniform sampler2D tLi;uniform vec3 uCo,uVer;uniform float uPiedra,uToda,uVelo,uFx,uBri,uEspejo,uPulido;uniform sampler3D tVol;
float tri(vec3 p,vec3 w){return fb(p.zy)*w.x+fb(p.xz)*w.y+fb(p.xy)*w.z;}
uniform mat4 modelMatrix;
// relieve: la pendiente del ruido medida sobre el objeto, así no aparecen cuadraditos
vec3 bulto(vec3 N,vec3 w,float e,float k){vec3 p=vL*e;vec2 d=vec2(.012,0.);float h=tri(p,w);vec3 g=(vec3(tri(p+d.xyy,w),tri(p+d.yxy,w),tri(p+d.yyx,w))-h)/.012;g=mat3(modelMatrix)*g;return normalize(N-(g-dot(g,N)*N)*k);}
// cuánto material hay cerca: oscurece los rincones y da la sombra que se hace a sí misma
float cerca(vec3 p){return texture(tVol,p/${(RADIO_VOL * 2).toFixed(2)}+.5).r;}
vec3 pulida(vec3 N0,vec3 V,vec3 L1,vec3 L2,vec3 w,float n1,float n2){
  mat3 a=transpose(mat3(modelMatrix));vec3 nl=normalize(a*N0),ll=normalize(a*L1);
  float oc=0.;oc+=max(0.,cerca(vL+nl*.09)-.22)*.9;oc+=cerca(vL+nl*.17)*.75;oc+=cerca(vL+nl*.32)*.5;float ao=exp(-oc*2.1);
  float so=0.;for(int i=0;i<5;i++)so+=cerca(vL+nl*.10+ll*(.10+float(i)*.15));so=exp(-so*1.5);
  float nv=max(dot(N0,V),0.),fr=pow(1.-nv,4.);vec3 c;
  if(vX.y>.01){float h=nv*nv;c=vC*(.42+.62*h)+vec3(.42,.20,.03)*vC.r*h*h*h*.55+vC*.12*sin(uT*2.+vL.y*3.);c*=.85+.35*n2;c*=mix(.75,1.,ao);}
  if(vX.x<.5&&vX.y<=.01){float d=max(0.,dot(N0,L1)*.82+.18),d2=max(0.,dot(N0,L2));vec3 N=bulto(N0,w,2.6,.03);c=vC*(.78+.45*n2)*((vec3(.26,.22,.36)+uCo*.05)*ao+vec3(1.,.93,.82)*1.30*d*mix(.12,1.,so)+uCo*.14*d2*ao)+vec3(1.,.95,.9)*pow(max(0.,dot(reflect(-V,N),L1)),22.)*.14*so+vC*fr*.6*ao;}
  else if(vX.x>1.5&&(vX.y<=.01||vX.y>.05&&vX.y<.2)){vec3 N=bulto(N0,w,1.2,.004),r=reflect(-V,N);float d=max(0.,dot(N,L1)*.72+.28);vec3 t=vC*(.86+.34*n1)*mix(vec3(1.),vec3(1.10,1.04,.92),n2);
    // jade: vetas claras y un poco de luz que lo atraviesa
    if(vX.y>.05){t=mix(t,t*1.7+vec3(.02,.05,.03),smoothstep(.10,.0,abs(n1-.52))*.32)*(.75+.5*n2);t+=vC*.35*pow(1.-nv,1.5);}
    c=t*((vec3(.30,.27,.40)+uCo*.05)*ao+vec3(1.,.95,.88)*1.12*d*mix(.22,1.,so)+uCo*.10*max(0.,dot(N,L2))*ao);c+=(t*1.1+.02)*pow(1.-nv,2.)*.55*ao;c+=ambiente(r)*(.045+.50*fr)*mix(.3,1.,ao);c+=vec3(1.,.98,.94)*pow(max(0.,dot(r,L1)),90.)*1.15*so;}
  else if(vX.x>.5&&vX.x<1.5){vec3 N=bulto(N0,w,1.1,.0016);c=metalico(N,V,vC,1.);c=c*mix(.55,1.,so)+vC*vC*(vec3(.20,.17,.24)+vec3(1.,.90,.74)*.50*max(0.,dot(N,L1))*so+uCo*.10*max(0.,dot(N,L2)));c*=mix(vC*.42,vec3(1.),ao);}
  // lo muy claro se comprime, así el brillo no se come el dibujo
  if(vX.y<.2)c=mix(c,.70+.42*(1.-exp(-(c-.70)*1.25)),step(vec3(.70),c));
  return c;}
void main(){
  vec3 N0=normalize(vNw),V=normalize(cameraPosition-vW);if(dot(N0,V)<0.)N0=-N0;vec3 w=abs(normalize(vN));w=w*w;w/=w.x+w.y+w.z;
  float n1=tri(vL*.62,w),n2=tri(vL*2.3+.3,w);
  // de adentro: metal pulido, o cuero, lana, madera y hueso
  float me=step(.5,vX.x);vec3 L1=normalize(vec3(-.45,.75,.62)),L2=normalize(vec3(.8,.1,.45));
  vec3 Nm=bulto(N0,w,me>.5?.9:1.9,me>.5?(uEspejo>.5?.006:.022):.055);float cav=.72+.34*smoothstep(.25,.70,n1);
  vec3 c;if(me>.5){c=metalico(Nm,V,vC,cav);c=mix(c,.85+.75*(1.-exp(-(c-.85)*.9)),step(vec3(.85),c));c+=vC*uCo*.10*pow(max(0.,dot(Nm,normalize(vec3(0.,-.8,.4)))),1.5);
    // obsidiana: casi negra, con el humo que se mueve adentro
    if(uEspejo>1.5&&length(vL.xy)<.58){vec3 r=reflect(-V,Nm);vec2 q=vL.xy*.55;q+=.16*vec2(fb(q*1.3+uT*.03),fb(q*1.3+4.-uT*.02));float h=smoothstep(.42,.80,fb(q*vec2(1.2,.7)-vec2(0.,uT*.045)));c=vec3(.012,.010,.022)+vec3(.30,.27,.44)*h*.60*smoothstep(.62,.15,length(vL.xy))+vec3(.55,.60,.85)*smoothstep(.25,.95,r.y)*.22+vec3(1.)*pow(max(0.,dot(r,L1)),40.)*1.1;}
    else if(vX.x>1.5){vec3 r=reflect(-V,Nm);float d=max(0.,dot(Nm,L1)*.7+.3),f=pow(1.-max(dot(Nm,V),0.),3.);c=vC*(.70+.55*n2)*(vec3(.26,.24,.36)+vec3(1.,.95,.88)*d*1.30+uCo*.10*max(0.,dot(Nm,L2)));c+=vec3(1.,.97,.92)*(pow(max(0.,dot(r,L1)),70.)*1.0+pow(max(0.,dot(r,L1)),9.)*.13)+(vC+.10)*vec3(.5,.55,.8)*f*.8;}
    else if(uEspejo>.5&&uEspejo<1.5&&length(vL.xy)<.60){vec3 r=reflect(-V,Nm);float b=fb(r.xy*.35+vec2(uT*.01,.2));vec3 e=mix(vec3(.10,.10,.22),vec3(.72,.78,.95),smoothstep(-.35,.55,r.y+(b-.5)*.8));float se=0.;vec2 q=r.xy*2.1;for(int i=0;i<3;i++){float f=float(i)-1.;se+=smoothstep(.055,.0,abs(q.x-f*.45-.09*sin(q.y*7.+f*2.+uT*.7)))*smoothstep(.75,.1,abs(q.y-.05));}c=mix(e,vec3(.18,.42,.28),se*.55*smoothstep(.0,.4,uVer.x))+vec3(1.)*pow(max(0.,dot(r,L1)),30.)*1.3;}}
  else{float d=max(0.,dot(Nm,L1)*.8+.2),d2=max(0.,dot(Nm,L2));c=vC*(.62+.65*n2)*(vec3(.20,.17,.30)+vec3(1.,.93,.82)*d*1.15+uCo*.16*d2);c+=vec3(1.,.95,.9)*pow(max(0.,dot(reflect(-V,Nm),L1)),18.)*.16;}
  if(uPulido<.5){c+=uCo*pow(1.-max(dot(N0,V),0.),3.)*.22;c+=vC*vX.y*(.55+.12*sin(uT*2.+vL.y*3.));}
  else if(!(uEspejo>1.5&&vX.x>.5&&vX.x<1.5&&length(vL.xy)<.575&&abs(vL.z)<.085))c=pulida(N0,V,L1,L2,w,n1,n2)+uCo*pow(1.-max(dot(N0,V),0.),3.)*.14;
  // la piedra que la cubre
  if(uPiedra>.001){
    float li=max(texture2D(tLi,vL.xy/${(RADIO * 2).toFixed(2)}+.5).r,uToda*1.6-.3+(vL.y*.10));float q=li*1.25-(n2*.45+n1*.25)+.14;float k=smoothstep(.47,.53,q);
    vec3 Np=bulto(N0,w,1.5,.16);float d=max(0.,dot(Np,L1));float gr=smoothstep(.030,.0,abs(fb(vL.xy*.42+n1*.12)-.5))*.55;
    vec3 p=vec3(.44,.41,.47)*(.45+.95*n2)*(1.-gr)*(vec3(.24,.22,.36)+vec3(1.,.95,.88)*d*1.05);p+=uCo*gr*(.10+.10*sin(uT*1.7+vL.x*4.));p+=vec3(.4,.42,.8)*pow(1.-max(dot(N0,V),0.),3.)*.14;
    c=mix(p,c,mix(1.,k,uPiedra));c+=uCo*(exp(-abs(q-.5)*30.)*.95+exp(-max(.5-q,0.)*9.)*step(q,.5)*.30*smoothstep(.02,.25,li))*uPiedra*step(.02,li);}
  // en sombras: solo se adivina la forma
  if(uVelo>.001){float f=pow(1.-max(dot(N0,V),0.),2.2);vec3 v=vec3(.020,.014,.045)+uCo*f*(.16+.30*fb(vL.xy*.4+uT*.02))+vec3(.35,.32,.7)*pow(max(0.,dot(N0,L1)),6.)*.05;c=mix(c,v,uVelo);}
  gl_FragColor=vec4(c*uFx+uBri*mix(vec3(1.),uCo,.4),1.);}`;

const F_FONDO = /* glsl */`uniform float uK,uLuzR;uniform vec3 uCo;
float ladrillo(vec2 p,out float id){float f=floor(p.y);p.x+=mod(f,2.)*.5;vec2 i=vec2(floor(p.x),f),q=fract(p);id=hash(i+2.7);vec2 e=min(q,1.-q)*vec2(1.7,.75);return smoothstep(.0,.045,min(e.x,e.y));}
void main(){vec3 o=cameraPosition,d=normalize(vR);vec3 c;float tp=-o.y/d.y,tz=(-5.2-o.z)/d.z;vec3 L=vec3(0.,${ALTO.toFixed(2)},.0);
  if(tp>0.&&tp<tz){vec3 p=o+d*tp;vec2 q=p.xz;float r=length(q);float an=atan(q.y,q.x)/6.28318;float n=fb(q*.21),m=fb(q*.8+n);
    float id=hash(floor(q*.9)+4.);vec2 b=abs(fract(q*.9)-.5);float ju=smoothstep(.5,.485,max(b.x,b.y));vec3 al=mix(vec3(.12,.09,.20),vec3(.20,.155,.29),id)*(.55+.8*m)*mix(.35,1.,ju);
    float an1=smoothstep(.03,.0,abs(r-2.05))+smoothstep(.03,.0,abs(r-2.62));float gr=0.;if(r>2.12&&r<2.55){vec2 g=vec2(fract(an*34.),(r-2.12)/.43);float x=g.x*10.,y=g.y*6.;gr=step(5.,y)*step(x,9.)+step(x,1.2)*step(1.,y)+step(y,1.8)*step(1.,y)*step(x,7.)+step(5.8,x)*step(x,7.)*step(1.,y)*step(y,4.)+step(3.,y)*step(y,4.)*step(3.,x)*step(x,7.);gr=min(gr,1.);}
    float or=clamp(an1+gr,0.,1.);al=mix(al,vec3(.85,.56,.22)*(.5+.7*m),or);
    float h=1./(1.+r*r*.22);c=al*(vec3(.12,.10,.22)+(uCo*.55+vec3(.75,.62,.50))*h*(.55+uLuzR));
    // el piso pulido devuelve la luz
    vec3 R=vec3(d.x,-d.y,d.z);float t2=(-5.2-p.z)/R.z;vec2 w=(p+R*t2).xy;c+=(uCo*.20+vec3(.10,.08,.12))*exp(-dot(w-vec2(0.,3.),w-vec2(0.,3.))*.22)*(.3+m*.7)*(.6+uLuzR);c+=uCo*exp(-abs(q.x)*2.2)*exp(-max(0.,-q.y)*.4)*.10*(1.+uLuzR*2.);}
  else{vec3 p=o+d*tz;float id,b=ladrillo(p.xy*vec2(.62,1.15),id);float n=fb(p.xy*.23),m=fb(p.xy*.9+.4);vec3 al=mix(vec3(.13,.10,.22),vec3(.21,.165,.31),id)*(.45+1.*m)*mix(.42,1.,b);
    vec2 q=p.xy-vec2(0.,3.0);float r2=dot(q*vec2(1.,.8),q*vec2(1.,.8));c=al*(vec3(.17,.14,.30)+(uCo*.75+vec3(.40,.30,.28))*exp(-r2*.17)*(.9+uLuzR*1.1));
    // el nicho: adentro hay una luz honda
    float ax=abs(p.x),y=p.y-3.6;float ar=y>0.?length(vec2(ax,y))-1.75:ax-1.75;float de=smoothstep(.03,-.03,ar);vec3 ni=mix(vec3(.028,.020,.065),uCo*.17+vec3(.05,.03,.09),exp(-r2*.28))*(.55+.9*n);c=mix(c,ni,de);c=mix(c,vec3(.55,.38,.20)*(.35+.9*m)*(.45+.8*exp(-r2*.10)),smoothstep(.03,-.0,abs(ar-.10)-.085));c*=1.-.5*exp(-max(ar-.18,0.)*5.)*(1.-de);
    c*=smoothstep(7.4,3.5,p.y)*.75+.25;}
  // la luz que baja de lo alto
  vec2 q=(o+d*(-o.z/d.z)).xy-vec2(0.,8.6);float a=atan(q.x,-q.y);float h=pow(fl(vec2(a*1.3+uT*.004,.31))*fl(vec2(a*3.1-uT*.006,.62))*2.5,1.5);c+=(uCo*.45+vec3(.40,.32,.26))*h*smoothstep(.36,.03,abs(a))*smoothstep(9.,2.,length(q))*(.24+uLuzR*.45);
  gl_FragColor=vec4(c*uK,1.);}`;

/* La reliquia metida en una grilla de cubitos, borroneada: con eso la pintura sabe
   qué queda cerca de cada punto, sin calcular sombras en cada cuadro. */
const VACIO = new T.Data3DTexture(new Uint8Array(1), 1, 1, 1); Object.assign(VACIO, { format: T.RedFormat, needsUpdate: true });
function volumen(g, n = 44) {
  const P = g.attributes.position.array, e = n / 2 / RADIO_VOL, paso = 1 / e * .8; let A = new Float32Array(n ** 3), B = new Float32Array(n ** 3);
  for (let i = 0; i < P.length; i += 9) {
    const ax = P[i], ay = P[i + 1], az = P[i + 2], ux = P[i + 3] - ax, uy = P[i + 4] - ay, uz = P[i + 5] - az, vx = P[i + 6] - ax, vy = P[i + 7] - ay, vz = P[i + 8] - az, k = Math.min(40, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)) / paso));
    for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) { const s = a / k, t = b / k, x = Math.floor((ax + ux * s + vx * t + RADIO_VOL) * e), y = Math.floor((ay + uy * s + vy * t + RADIO_VOL) * e), z = Math.floor((az + uz * s + vz * t + RADIO_VOL) * e); if (x > 0 && y > 0 && z > 0 && x < n - 1 && y < n - 1 && z < n - 1) A[x + n * (y + n * z)] = 1; if (!k) break; }
  }
  for (const d of [1, n, n * n]) { for (let i = d; i < A.length - d; i++) B[i] = A[i] * .5 + (A[i - d] + A[i + d]) * .25; [A, B] = [B, A]; }
  const D = new Uint8Array(A.length); for (let i = 0; i < D.length; i++) D[i] = Math.min(255, A[i] * 255);
  const t = new T.Data3DTexture(D, n, n, n); Object.assign(t, { format: T.RedFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true }); return t;
}

// el pedestal y los tesoros que hay alrededor
function pedestal() {
  const c = MARMOL, L = [pieza(cil(1.30, 1.38, .16, 64), { c, p: [0, .08, 0] }), pieza(cil(1.12, 1.18, .14, 64), { c, p: [0, .23, 0] })], g = new T.CylinderGeometry(.66, .74, .82, 96, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = Math.hypot(x, z); if (q < .3) continue; const k = 1 - .05 * (Math.round(Math.atan2(z, x) / (Math.PI / 48)) & 1); P.setX(i, x * k); P.setZ(i, z * k); } g.computeVertexNormals();
  L.push(pieza(g, { c, p: [0, .72, 0] }), pieza(toro(.76, .055, 72), { c: ORO, m: 1, p: [0, .34, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.70, .040, 72), { c: ORO, m: 1, p: [0, 1.12, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.98, .74, .14, 64), { c, p: [0, 1.20, 0] }), pieza(cil(1.0, 1.0, .10, 64), { c, p: [0, 1.32, 0] }), pieza(toro(1.0, .032, 80), { c: ORO, m: 1, p: [0, 1.32, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.80, .80, .012, 64), { c: [.30, .10, .20], p: [0, 1.375, 0] })); return L;
}
function tesoro() {
  const L = [], azar = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
  for (const s of [-1, 1]) {
    L.push(...mueve(columna(4.6, .26, { c: [.44, .40, .50] }), { p: [s * 2.55, 0, -4.2] }));
    // monedas en montones
    for (let i = 0; i < 240; i++) { const a = azar(i + s) * TAU, r = Math.sqrt(azar(i * 1.7 + s)) * 1.15, h = Math.max(0, .62 * (1 - r / 1.05)) * (.4 + .6 * azar(i * 2.3)); L.push(pieza(cil(.085, .085, .020, 12), { c: azar(i * 3.1) > .2 ? ORO : [.82, .86, .95], m: 1, p: [s * 2.35 + Math.cos(a) * r, .02 + h, -1.7 + Math.sin(a) * r * .85], r: [(azar(i * 5.3) - .5) * 1.5, 0, (azar(i * 7.1) - .5) * 1.5] })); }
    const an = new T.LatheGeometry([[.001, 0], [.13, 0], [.12, .05], [.25, .24], [.30, .48], [.24, .72], [.11, .84], [.10, .98], [.16, 1.04], [.13, 1.05]].map(p => new T.Vector2(...p)), 40); L.push(...mueve([pieza(an, { c: s < 0 ? [.62, .28, .16] : [.80, .50, .28], m: s < 0 ? 0 : 1 }), pieza(toro(.295, .014, 48), { c: ORO, m: 1, p: [0, .48, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.255, .012, 48), { c: ORO, m: 1, p: [0, .68, 0], r: [Math.PI / 2, 0, 0] }), ...[-1, 1].map(q => pieza(new T.TorusGeometry(.15, .026, 8, 24, Math.PI), { c: ORO, m: 1, p: [q * .16, .80, 0], r: [0, 0, -q * Math.PI / 2 + (q < 0 ? 0 : 0)] }))], { p: [s * 1.95, 0, -2.9], s: 1.45 }));
    L.push(pieza(caja(1.0, .52, .62), { c: [.34, .19, .11], p: [s * 2.75, .26, -2.6], r: [0, -s * .35, 0] }), pieza(new T.CylinderGeometry(.31, .31, 1.0, 24, 1, false, 0, Math.PI), { c: [.34, .19, .11], p: [s * 2.75, .52, -2.6], r: [0, -s * .35, Math.PI / 2] }), ...[-.36, .36].map(x => pieza(toro(.325, .030, 32), { c: ORO, m: 1, p: [s * 2.75 + x * Math.cos(.35), .50, -2.6 + s * x * Math.sin(.35)], r: [0, Math.PI / 2 - s * .35, 0], s: [1, 1.0, 1] })));
  } return L;
}

class Tesoro extends Base {
  constructor(M) {
    super(M); M.cam.fov = 40; const { esc, s } = this; Object.assign(s, { vin: .50, brillo: .62, croma: .0010 }); this.luzD = [-.3, .7, .6]; this.luzC = [1, .9, .7]; this.flashC = [1, .95, .85]; this.co = [1.4, 1.0, .6]; this.coM = [...this.co];
    this.fondo = new Fondo(F_FONDO, { uK: { value: 0 }, uCo: { value: new T.Vector3 }, uLuzR: { value: 0 } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    this.uS = { uLp: { value: new T.Vector3(0, ALTO - .1, .5) }, uLc: { value: new T.Vector3(1, 1, 1) }, uK: { value: 1 }, uEsc: { value: 1 }, uFx: { value: 0 }, uLuna: { value: .55 } }; const simple = malla(junta([...pedestal(), ...tesoro()]), materialPiedra(this.uS)); esc.add(simple); this.uTinte = { value: new T.Vector3(1, 1, 1) }; this.lamparas = [];
    // la cámara preparada en el taller: la luz de la reliquia viene blanca y acá toma el color de cada una; los pebeteros están siempre prendidos
    this.relevo = new Relevo('camara', l => { quita(simple); esc.add(mallaLugar(l, { uK: this.uS.uK, uFx: this.uS.uFx, uTinte: this.uTinte }, { max: 14, noche: 1 }));
      for (const x of [-1, 1]) for (const [X, z] of [[3.95, -3.9], [7.0, -4.2], [11.4, -4.2]]) { const f = fuego([2.6, .95, .28], .46, .85), h = resplandor([2.0, .95, .40], 2.6); f.position.set(x * X, 1.74, z); h.position.set(x * X, 2.05, z); esc.add(h, f); this.lamparas.push({ f, h, s: x * X }); } });
    // la mascarilla de lo ya limpio: un mapa chico, visto de frente
    this.datos = new Uint8Array(N * N); this.li = new T.DataTexture(this.datos, N, N, T.RedFormat); this.li.minFilter = this.li.magFilter = T.LinearFilter; this.li.needsUpdate = true;
    this.uR = { uT: G.uT, uN: G.uN, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, tLi: { value: this.li }, uCo: { value: new T.Vector3 }, uVer: { value: new T.Vector3 }, uPiedra: { value: 0 }, uToda: { value: 0 }, uVelo: { value: 1 }, uFx: { value: 0 }, uBri: { value: 0 }, uEspejo: { value: 0 }, uPulido: { value: 0 }, tVol: { value: VACIO } };
    this.rel = malla(new T.BufferGeometry, new T.ShaderMaterial({ vertexShader: V_RELIQUIA, fragmentShader: F_RELIQUIA, uniforms: this.uR, side: T.DoubleSide })); this.rel.visible = false; esc.add(this.rel);
    this.haces = new Haces([1, 1, 1], 8, 3); esc.add(this.haces); this.brillo = resplandor([1, 1, 1], 5); this.brillo.renderOrder = 4; this.col = rayo([1, 1, 1], 2.6, 6.5); esc.add(this.brillo, this.col);
    this.motas = new Particulas({ tipo: 'polvo', n: 110, semilla: 12, orden: 22, gen: r => ({ p: [(r() - .5) * 5, .4 + r() * 5, -3 + r() * 5], v: [(r() - .5) * .08, -.02 - r() * .05, 0], t0: -r() * 12, vida: 12, tam: .008 + r() * .017 }), arr: .01, bucle: 12, turb: .8, c0: [1.1, .85, .45], c1: [.7, .65, 1.2] }); esc.add(this.motas);
    this.humo = new Humo({ n: 18, semilla: 6, orden: 6, prof: true, nace: false, gen: r => ({ p: [(r() - .5) * 6, .1 + r() * .4, -4 + r() * 5], v: [(r() - .5) * .16, .02, 0], t0: -r() * 15, vida: 15, tam: 1 + r() * 1.3 }), arr: .02, bucle: 15, turb: .3, c0: [.05, .04, .11], c1: [.22, .18, .36], foco: [0, 1.8, 0], focoC: [.3, .2, .1], radio: 2.2, k: .22 }); esc.add(this.humo);
    // migas de piedra: se van reponiendo donde pasa el dedo
    this.migas = new Particulas({ tipo: 'ceniza', n: 260, semilla: 4, orden: 21, gen: () => ({ p: [0, -50, 0], t0: -99, vida: .1 }), arr: .6, grav: [0, -5.2, 0], suelo: 1.38, c0: [.95, .75, .5], c1: [.30, .28, .34] }); this.migas.geometry.attributes.aP.setUsage(T.DynamicDrawUsage); esc.add(this.migas); this.miga = 0;
    this.chispas = new Particulas({ tipo: 'chispa', n: 190, semilla: 8, orden: 24, reloj: 1, gen: r => { const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z), v = 1.5 + r() * 4.5; return { p: [Math.cos(a) * q * .5, ALTO + Math.sin(a) * q * .5, z * .3], v: [Math.cos(a) * q * v, Math.sin(a) * q * v, z * v * .6], t0: r() * .10, vida: .8 + r() * 1.4, tam: .018 + r() * .026 }; }, arr: 1.8, grav: [0, -1.4, 0], estira: .05, c0: [3, 2.2, 1], c1: [2, .8, .3] }); this.anillo = new Anillo([1, 1, 1], { tam: 3.4 }); this.anillo.position.set(0, ALTO, .2); esc.add(this.chispas, this.anillo);
    this.rayoT = new T.Raycaster; this.estado = 'velada'; this.k = 0; this.va = 1e9; this.fin = null; this.g = { x: 0, y: 0, vx: 0, vy: 0, dedo: false }; this.entra = 1; this.luz = 0; this.velo = 1; this.zona = () => [.5, .4, 380]; this.z = null; this.hasta = 20; this.v = { toda: 0, bri: 0, an: 1, sube: 0, giro: 0, luz: 0 }; for (const x of ['pointerdown', 'focusin', 'pointermove']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 20; });
  }
  get activa() { return !!this.fin || !!this.sola || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  // `estado`: velada, piedra o entera
  pon(id, estado) {
    if (this.id === id && this.estado === estado) return; const mismo = this.id === id, r = RELIQUIAS[id]; this.estado = estado; this.sola = null; this.v.toda = 0; this.v.luz = 0; this.va = 1e9; this.tl = gsap.timeline({ paused: true });
    if (!mismo) {
      this.id = id; this.rel.geometry.dispose(); this.rel.geometry = formaDe(id); this.coM = r.color; if (!this.rel.visible) this.co = [...r.color]; this.rel.visible = true; this.entra = this.M.reducido ? 1 : 0; Object.assign(this.g, { x: 0, y: 0, vx: 0, vy: 0 }); this.velo = estado === 'velada' ? 1 : 0;
      if (this.uR.tVol.value !== VACIO) this.uR.tVol.value.dispose(); this.uR.tVol.value = r.pulido ? volumen(this.rel.geometry) : VACIO;
      // qué partes del mapa tienen reliquia debajo: sobre eso se cuenta cuánto falta
      const P = this.rel.geometry.attributes.position, C = this.cubre = new Uint8Array(N * N); this.total = 0; for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, q = Math.floor((x / RADIO / 2 + .5) * N) + N * Math.floor((y / RADIO / 2 + .5) * N); if (q >= 0 && q < N * N && !C[q]) { C[q] = 1; this.total++; } }
    }
    this.datos.fill(0); this.li.needsUpdate = true; this.uR.uEspejo.value = r.espejo || 0; this.uR.uPulido.value = r.pulido || 0;
  }
  // de un punto de la pantalla al plano de la reliquia
  local(px, py) {
    const { M } = this, R = this.rayoT; R.setFromCamera(new T.Vector2(px / M.w * 2 - 1, 1 - py / M.h * 2), M.cam); const inv = this.rel.matrixWorld.clone().invert(), o = R.ray.origin.clone().applyMatrix4(inv), d = R.ray.direction.clone().transformDirection(inv), t = -(o.z - .15) / d.z; return o.addScaledVector(d, t);
  }
  frota(x, y, fuerza = 1) {
    if (this.estado !== 'piedra' || this.fin) return 0; const c = (x / RADIO / 2 + .5) * N, f = (y / RADIO / 2 + .5) * N, R = .25 / RADIO / 2 * N; let toca = 0;
    for (let j = Math.max(0, Math.floor(f - R)); j <= Math.min(N - 1, f + R); j++) for (let i = Math.max(0, Math.floor(c - R)); i <= Math.min(N - 1, c + R); i++) { const d = Math.hypot(i + .5 - c, j + .5 - f) / R; if (d > 1) continue; const q = j * N + i, a = this.datos[q], b = Math.min(255, a + (1 - d * d) * 105 * fuerza); if (this.cubre[q] && a < 150 && b > a) toca++; this.datos[q] = b; }
    this.li.needsUpdate = true; if (toca) this.tira(x, y, Math.min(5, 1 + toca >> 2) + 1); return toca;
  }
  tira(x, y, n) {
    const g = this.migas.geometry.attributes, p = new T.Vector3, t = G.uT.value; for (let i = 0; i < n; i++) { const q = this.miga = (this.miga + 1) % 260; p.set(x + (Math.random() - .5) * .3, y + (Math.random() - .5) * .3, .3).applyMatrix4(this.rel.matrixWorld); g.aP.setXYZ(q, p.x, p.y, p.z); g.aV.setXYZ(q, (Math.random() - .5) * 1.6, .4 + Math.random() * 1.5, .3 + Math.random() * 1.1); g.aD.setXYZW(q, t, .8 + Math.random() * .7, .018 + Math.random() * .040, Math.random()); } g.aP.needsUpdate = g.aV.needsUpdate = g.aD.needsUpdate = true;
  }
  // hace caer piedra hasta llegar a `meta`, siempre la que está más cerca de los dedos
  lima(meta, puntos) {
    if (this.estado !== 'piedra' || this.fin) return; const L = puntos.map(p => this.local(...p));
    for (let v = 0; v < 24 && this.limpio(VISTA) < meta; v++) { const p = L[v % L.length]; let mejor = null, menos = 1e9; for (let q = 0; q < N * N; q++) { if (!this.cubre[q] || this.datos[q] > VISTA) continue; const x = ((q % N + .5) / N - .5) * RADIO * 2, y = ((Math.floor(q / N) + .5) / N - .5) * RADIO * 2, d = Math.hypot(x - p.x, y - p.y); if (d < menos) { menos = d; mejor = [x, y]; } } if (!mejor) return; this.frota(...mejor, 1.3); }
  }
  limpio(desde = 120) { let n = 0; for (let i = 0; i < N * N; i++) if (this.cubre[i] && this.datos[i] > desde) n++; return n / Math.max(1, this.total); }
  // la piedra que queda salta toda junta
  rescata(t) {
    this.sola = null; const { v } = this, tl = this.tl = gsap.timeline({ paused: true }), p = .42; for (let i = 0; i < 60; i++) this.tira((Math.random() - .5) * 1.7, (Math.random() - .5) * 1.7, 1);
    this.golpe(p, { flash: .32, temblor: .4, onda: .035, zoom: .12, expo: 1.35 }); tl.fromTo(v, { toda: 0 }, { toda: .45, duration: p, ease: 'power2.in' }, 0).to(v, { toda: 1, duration: .35, ease: 'power2.out' }, p).fromTo(v, { bri: 0 }, { bri: .06, duration: p, ease: 'power3.in' }, 0).to(v, { bri: 0, duration: .7 }, p + .04).fromTo(v, { an: 0 }, { an: 1, duration: 1.1, ease: 'none', immediateRender: false }, p)
      .fromTo(v, { luz: 0 }, { luz: 1, duration: .3 }, p - .08).to(v, { luz: .35, duration: 1.6 }, p + .5).fromTo(v, { giro: 0 }, { giro: TAU, duration: 1.9, ease: 'power2.inOut' }, p - .1).fromTo(v, { sube: 0 }, { sube: .16, duration: .6, ease: 'back.out(2)' }, p).to(v, { sube: 0, duration: .8, ease: 'sine.inOut' }, p + .9); this.p0 = p; this.final = p + 2.0; this.va = t;
  }
  cada(t) {
    const { M, s, v, g } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = x => q ? 1 - Math.exp(-dt * x) : 1; this.tA = t; const kS = this.relevo.paso(dt, this.k); if (!this.relevo.espera) this.k += (1 - this.k) * va(2.6); this.entra += (1 - this.entra) * va(4.2); this.co.forEach((x, i) => { this.co[i] += (this.coM[i] - x) * va(3.5); });
    this.velo += ((this.estado === 'velada' ? 1 : 0) - this.velo) * va(4); const L = this.luz += (({ velada: 0, piedra: .28, entera: .75 })[this.estado] + v.luz * .9 - this.luz) * va(6);
    // la cámara se acomoda para que la reliquia llene el hueco que deja la pantalla
    const [cx, cy, alto, ancho] = this.zona(), Z = this.z ??= [cx, cy, alto, ancho]; [cx, cy, alto, ancho].forEach((b, i) => { Z[i] += (b - Z[i]) * va(5); }); const f = M.h / 2 / Math.tan(c.fov * Math.PI / 360), D = f * 2.75 / Math.max(120, Math.min(Z[2] * .94, Z[3] * .96)), j = s.temblor * s.temblor * .10;
    c.position.set(M.incl.x * .5 * q * (g.dedo ? 0 : 1) + Math.sin(t * 61) * j, ALTO + .55 + M.incl.y * .15 * q * (g.dedo ? 0 : 1) + Math.sin(t * 73) * j, D); c.lookAt(0, ALTO - .02, 0); c.updateMatrixWorld(); c.setViewOffset(M.w, M.h, (.5 - Z[0]) * M.w, (.5 - Z[1]) * M.h, M.w, M.h);
    // el giro: con el dedo si ya está entera; si no, apenas se mece
    if (this.estado === 'entera' && !g.dedo) { g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= Math.exp(-dt * 2.2); g.vy *= Math.exp(-dt * 3); if (Math.abs(g.vx) < .25) { const m = Math.round(g.x / TAU) * TAU; g.x += (m - g.x) * va(.9); } g.y += -g.y * va(1.5); }
    const R = RELIQUIAS[this.id]; if (R) { const mece = this.estado === 'piedra' ? .10 : .42, e = 1 - (1 - this.entra) ** 3; this.rel.position.set(0, ALTO + Math.sin(t * 1.2) * .035 * q + v.sube - (1 - e) * .5, 0); this.rel.rotation.set(g.y + Math.sin(t * .7) * .04 * q, (this.estado === 'piedra' ? R.giro * .5 : R.giro) + Math.sin(t * .55) * mece * q + g.x + v.giro + (1 - e) * 2.2, 0, 'XYZ'); this.rel.scale.setScalar(.72 + .28 * e); this.rel.updateMatrixWorld(); }
    if (this.sola) this.sola(dt);
    const U = this.uR; U.uCo.value.set(...this.co); U.uVer.value.set(this.estado === 'entera' ? 1 : 0, 0, 0); U.uVelo.value = this.velo; U.uPiedra.value = this.estado === 'piedra' ? 1 : 0; U.uToda.value = v.toda; U.uBri.value = v.bri; U.uFx.value = this.k * this.entra;
    const p = t - this.va - (this.p0 ?? 0); this.chispas.u.uT.value = this.va < 1e8 && p > 0 ? p : -9; this.chispas.u.uC0.value.set(...this.co.map(x => x * 1.6 + .5)); this.anillo.pone(this.va < 1e8 && p > 0 ? v.an : 1); this.anillo.u.uC.value.set(...this.co.map(x => x * 1.4)); this.foco = [0, ALTO, 0];
    const F = this.fondo.u; F.uK.value = this.k; F.uCo.value.set(...this.co).multiplyScalar(.62); F.uLuzR.value = L; this.fondo.prepara(M); this.uS.uFx.value = this.k * kS * 1.1; this.uTinte.value.set(...this.co).multiplyScalar(.8).addScalar(.25); for (const { f, h, s: o } of this.lamparas) { const l = q ? 1 + .08 * Math.sin(t * 8.3 + o * 2) + .05 * Math.sin(t * 13.1 + o) : 1; f.material.uniforms.uK.value = .60 * l * this.k * kS; h.material.uniforms.uK.value = .26 * l * this.k * kS; } this.uS.uK.value = .55 + L * .9; this.uS.uLc.value.set(...this.co.map(x => x * .7 + .5));
    this.haces.position.set(0, ALTO, -1.2); this.haces.u.uC.value.set(...this.co); this.haces.u.uK.value = (.05 + L * .34) * this.k; this.brillo.position.set(0, ALTO, -.9); this.brillo.material.uniforms.uC.value.set(...this.co); this.brillo.material.uniforms.uK.value = (.10 + L * .30) * this.k; this.col.position.set(0, 1.3, -.8); this.col.material.uniforms.uC.value.set(...this.co); this.col.material.uniforms.uK.value = (.03 + L * .16 + v.luz * .25) * this.k;
    this.humo.u.uFocoC.value.set(...this.co).multiplyScalar(.12 + L * .25); this.humo.u.uK.value = .22 * this.k; G.uLuzK.value = .35 + L * .3;
  }
  despues(t) { if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; this.estado = 'entera'; Object.assign(this.v, { toda: 0, giro: 0, sube: 0, bri: 0, an: 1 }); this.va = 1e9; this.tl = gsap.timeline({ paused: true }); f(); } }
}

/* Arranca la cámara del tesoro en `lienzo` y devuelve con qué manejarla. */
export async function abrirCamara(lienzo) {
  const v = await vivir(lienzo, M => new Tesoro(M), { inclina: true }), { M, E } = v; let antes = null;
  return {
    alCortarse(f) { v.alCortarse(() => { const g = E.fin; E.fin = null; f(); g?.(); }); },
    // el hueco libre: centro (0 a 1), alto y ancho en píxeles
    zona(f) { E.zona = f; },
    pon(id, estado) { E.pon(id, estado); },
    // la piedra cae cerca de `puntos` (en píxeles) hasta que quede limpia la parte `meta`
    lima(meta, puntos) { E.lima(meta, puntos); },
    // el dedo hace girar la reliquia si ya está entera
    toca(x, y, tipo) {
      const g = E.g; if (tipo === 'suelta') { g.dedo = false; antes = null; return; }
      if (E.estado === 'entera' && !E.fin) { if (antes) { const dx = (x - antes.x) / 110, dy = (y - antes.y) / 160; g.x += dx; g.y = Math.max(-.9, Math.min(.9, g.y + dy)); g.vx = g.vx * .6 + dx * 60 * .4; g.vy = 0; } g.dedo = true; antes = { x, y }; }
    },
    // se limpia sola, de lado a lado, para quien no puede o no quiere frotar
    solita(alAvanzar) { let k = 0; E.sola = dt => { k += dt * .62; for (let i = 0; i < 5; i++) { const q = k + i * .004; E.frota(Math.sin(q * 34) * 1.05, 1.15 - q * 2.3, .8); } const l = E.limpio(); if (k >= 1) E.sola = null; alAvanzar(k >= 1 ? 1 : l); }; },
    rescata() { if (M.reducido) { E.estado = 'entera'; return Promise.resolve(); } E.rescata(v.t); return new Promise(ok => { E.fin = ok; }); },
    apura() { if (E.fin && v.t - E.va > .5) E.va = v.t - E.final; },
    prueba: v,
    // para generar las imágenes fijas: la reliquia sola, sobre transparente
    retrato(id, final) {
      const lado = final * 2;
      E.pon(id, 'entera'); v.vivo = false; E.velo = 0; E.k = E.entra = 1; for (let i = 0; i < 40; i++) v.cuadro(.05, false); E.rel.rotation.set(.05, RELIQUIAS[id].giro, 0); E.rel.position.set(0, 0, 0); E.rel.scale.setScalar(1); E.rel.updateMatrixWorld(); E.uR.uFx.value = 1; E.uR.uVelo.value = 0;
      const rt = new T.WebGLRenderTarget(lado, lado, { samples: 4 }), cam = new T.PerspectiveCamera(24, 1, .1, 50), es = new T.Scene, d = new Uint8Array(lado * lado * 4); cam.position.set(0, .5, 6.3); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); es.add(E.rel); M.r.setRenderTarget(rt); M.r.setClearColor(0, 0); M.r.clear(); M.r.render(es, cam); M.r.readRenderTargetPixels(rt, 0, 0, lado, lado, d); E.esc.add(E.rel); M.r.setClearColor(0, 1);
      const l = document.createElement('canvas'); l.width = l.height = lado; const x = l.getContext('2d'), im = x.createImageData(lado, lado); for (let j = 0; j < lado; j++) im.data.set(d.subarray((lado - 1 - j) * lado * 4, (lado - j) * lado * 4), j * lado * 4); for (let i = 0; i < im.data.length; i += 4) { const a = im.data[i + 3] / 255; if (a > 0 && a < 1) for (let k = 0; k < 3; k++) im.data[i + k] /= a; } x.putImageData(im, 0, 0); const f = document.createElement('canvas'); f.width = f.height = final; const y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(l, 0, 0, final, final); return f.toDataURL('image/webp', .90);
    },
  };
}
