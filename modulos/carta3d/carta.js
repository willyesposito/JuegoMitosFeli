// La carta: metal con relieve, ventana con profundidad y personaje que sale del marco.
import { T, G, RUIDO, EQUIPO, textura, texturaCapas } from './motor.js';

export const AN = 2.1, AL = 2.8, RC = .12;
export const METAL = { oro: [1, .70, .27], plata: [.80, .86, .96], bronce: [.86, .50, .29] };

// Lo que se ajustó a mano: color de la luz y por qué lados puede salir del marco (izquierda, derecha, arriba).
const AJUSTES = {
  ares: { luz: [2.1, .55, .25] }, thor: { luz: [.5, 1.0, 2.3], sale: [1, 0, 1] }, poseidon: { luz: [.25, 1.45, 1.4], sale: [0, 1, 1] }, hades: { luz: [1.1, .5, 2.2] }, atenea: { luz: [1.9, 1.25, .5] },
  heracles: { luz: [2.1, 1.05, .3] }, loki: { luz: [.4, 1.7, .8], sale: [0, 1, 1] }, freya: { luz: [2.0, .75, 1.3] }, fenrir: { luz: [.6, 1.1, 1.6] }, dido: { luz: [1.7, .7, 1.7] }, minotauro: { luz: [2.1, .7, .3] },
  pandora: { luz: [1.8, .9, 1.4], sale: [0, 1, 1] }, teseo: { luz: [2.1, .9, .35] }, medusa: { luz: [.45, 1.5, .75] },
};
const MARCOS = ['griega', 'nordica', 'romana', 'egipcia', 'hindu', 'azteca'];
// Sin ajuste propio, la luz sale del color de la carta, más viva y siempre con la misma fuerza.
function luzDe(hex) {
  const c = new T.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s < .08 ? .25 : .7, .5); const k = 3.3 / (c.r + c.g + c.b); return [c.r, c.g, c.b].map(x => Math.min(2.3, x * k));
}
// ficha visual de un personaje de personajes.json
export function fichaDe(p, metal) {
  const a = AJUSTES[p.id] ?? {}; return { nombre: p.nombre, titulo: p.titulo, imagen: p.imagen, metal, marco: MARCOS.includes(p.mitologia) ? p.mitologia : 'griega', color: p.colorCarta, sale: a.sale ?? [1, 1, 1], luz: a.luz ?? luzDe(p.colorCarta) };
}

export const AMBIENTE = /* glsl */`
uniform vec3 uLuz,uLuzDir;uniform float uLuzK;
vec3 ambiente(vec3 r){
  float h=r.y*.5+.5;
  vec3 c=mix(vec3(.07,.06,.09),vec3(.50,.50,.56),smoothstep(.30,1.,h));
  c+=vec3(1.,.97,.92)*2.6*pow(max(dot(r,normalize(vec3(-.42,.62,.66))),0.),14.);
  c+=vec3(.85,.9,1.)*1.0*exp(-pow((r.x*.9+r.y*.45-.34)*6.5,2.));
  c+=vec3(1.,.9,.8)*.55*exp(-pow((r.x*.9+r.y*.45+.42)*9.,2.));
  c+=uLuz*uLuzK*pow(max(dot(r,uLuzDir),0.),2.5);
  return c;}
vec3 metalico(vec3 nW,vec3 vW,vec3 tinte,float cav){
  vec3 r=reflect(-vW,nW);vec3 e=ambiente(r);float f=pow(1.-max(dot(nW,vW),0.),4.);
  vec3 c=e*mix(tinte,vec3(1.),f*.5)*cav;float l=dot(e,vec3(.33));
  return c*1.12+pow(l,3.)*.16*mix(tinte,vec3(1.),.6);}
`;

const COMUN = RUIDO + AMBIENTE + /* glsl */`
varying vec3 vP,vW;varying vec2 vU;
uniform mat4 modelMatrix;
uniform vec3 uCamL,uTinte,uCol,uFuego;uniform float uQuema,uTraza,uFundido,uBrillo,uLuzG,uCorte,uMojado,uOro,uConv,uGris,uVelo,uArco;uniform vec3 uTinte2,uVeloC;
vec3 arc(float h){return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67)));}
vec3 irisa(vec2 u,vec2 q){return arc(u.x*.75+u.y*1.15+q.x*1.5-q.y*1.1+uT*.05);}
float conv(vec2 u){float n=fb(u*vec2(.5,.6)+.2)*.7+fb(u*vec2(1.6,1.9))*.3;return mix(-.42,1.42,uConv)-(u.y+(n-.5)*.7);}
vec3 tinte(vec2 u){return mix(uTinte,mix(uTinte2,uTinte,uArco),smoothstep(0.,.03,conv(u)));}
float hayArco(vec2 u){return uArco*smoothstep(0.,.06,conv(u));}
vec3 filo(vec2 u){float k=conv(u);return mix(uTinte2,arc(u.x*1.2-u.y*.4+uT*.15)*1.35+.1,uArco)*(exp(-abs(k)*42.)*3.2+exp(-max(k,0.)*7.)*step(0.,k)*.55)*step(.001,uConv)*step(uConv,.999);}
vec3 apaga(vec3 c,vec2 u){float g=uGris*(1.-smoothstep(0.,.05,conv(u)));return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.80,.76,.74),g);}
// el metal de la carta: el reflejo fuerte se frena antes de quemarse, así el dibujo del marco se ve siempre
vec3 metalCarta(vec3 nW,vec3 vW,vec3 t,float cav){
  vec3 r=reflect(-vW,nW);vec3 e=ambiente(r);float m=max(e.r,max(e.g,e.b));e*=m>1.?(1.+.75*(1.-exp(1.-m)))/m:1.;float f=pow(1.-max(dot(nW,vW),0.),4.);
  float l=dot(e,vec3(.33));return (e*mix(t,vec3(1.),f*.5)*1.12+pow(l,3.)*.16*mix(t,vec3(1.),.6))*cav;}
float placa(vec2 u){vec2 p=vec2((u.x-.5)*768.,(u.y-104./1024.)*1024.);p=abs(p);return max(p.y-46.,(p.x-268.)+p.y*.55);}
float quema(vec2 u){float n=fb(u*vec2(.55,.75))*.7+fb(u*vec2(1.7,2.2)+.3)*.3;return mix(-.45,1.45,uQuema)-(u.y+(n-.5)*.85);}
vec3 brasa(float t){return vec3(1.55,.36,.05)*t+vec3(.55,.75,.30)*t*t*t;}
float perimetro(vec2 u){vec2 p=(u-.5)*vec2(${AN},${AL});return atan(abs(p.x),p.y)/3.14159;}
vec3 agua(vec2 u,inout vec3 n,out float gota){vec2 q=u*vec2(1.5,.75);float a=fb(q+vec2(0.,uT*.32)),b=fb(q+vec2(.012,uT*.32)),c=fb(q+vec2(0.,uT*.32+.012));
  vec2 g=vec2(a-b,a-c)*16.;vec2 q2=u*vec2(4.,3.)+vec2(0.,uT*.05);float d=texture2D(uN,q2).b,d1=texture2D(uN,q2+vec2(.006,0.)).b,d2=texture2D(uN,q2+vec2(0.,.006)).b;gota=smoothstep(.75,.98,d);
  g+=vec2(d-d1,d-d2)*5.*gota;n=normalize(vec3(g*uMojado,1.));return vec3(g,0.);}
`;

const V_CARTA = `varying vec3 vP,vW;varying vec2 vU;void main(){vP=position;vU=position.xy/vec2(${AN},${AL})+.5;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

const F_FRENTE = COMUN + /* glsl */`
uniform sampler2D tFondo,tCapas,tMarco,tNombre,tArte;uniform float uSombra,uTapa,uSil,uLat;uniform vec3 uTapaC;
void main(){
  if(vW.y<uCorte)discard;
  vec3 V=normalize(uCamL-vP);vec2 px=V.xy/max(V.z,.3);px=clamp(px,-1.2,1.2);
  vec4 m=texture2D(tMarco,vU);float metal=smoothstep(.30,.40,m.b);vec3 n=normalize(vec3(m.r*2.-1.,1.-m.g*2.,.0)+vec3(0.,0.,sqrt(max(.05,1.-dot(m.rg*2.-1.,m.rg*2.-1.)))));
  mat3 R=mat3(modelMatrix);vec3 vV=normalize(cameraPosition-vW);
  float per=perimetro(vU);float qf=quema(vU);
  float verMarco=step(per,uTraza);float verDentro=step(0.,qf);
  if(metal>.5?verMarco<.5:verDentro<.5)discard;
  float gota=0.;vec3 nA=vec3(0.,0.,1.);vec2 ref=vec2(0.);
  if(uMojado>.001)ref=agua(vU,nA,gota).xy*uMojado;
  // ventana
  float z=texture2D(tCapas,vU).g;vec2 ub=vU-px*mix(.15,.02,z)*vec2(1.,.75)+ref*.006;
  ub+=(vec2(fb(vU*.5+uT*.012),fb(vU*.5+.4-uT*.011))-.5)*.012*smoothstep(.35,.9,vU.y);
  ub=clamp(ub,.004,.996);
  vec3 c=texture2D(tFondo,ub).rgb;
  #ifdef FINO
  c=mix(texture2D(tArte,ub).rgb,c,smoothstep(.0,.6,texture2D(tCapas,ub).b)); // lejos del personaje, la ilustración original
  #endif
  float s=0.;vec2 o=vec2(.018,-.016)+px*.045;
  s+=texture2D(tCapas,vU+o).r*.4+texture2D(tCapas,vU+o*1.5+vec2(.012,0.)).r*.15+texture2D(tCapas,vU+o*.6+vec2(-.01,.004)).r*.2+texture2D(tCapas,vU+o*1.4-vec2(.012,.01)).r*.25;
  s*=uSombra;c*=1.-.42*s;
  // sombra interior del marco: le da profundidad de vitrina
  vec2 bo=min(vU-vec2(.0716,.0537),vec2(.9284,.9463)-vU)*vec2(${AN},${AL})+px*vec2(.05,.05);float v=min(bo.x,bo.y);c*=mix(.38,1.,smoothstep(-.02,.17,v));
  float banda=exp(-pow((vU.x+vU.y*.55-.78+px.x*1.5-px.y*.9)*3.2,2.));c+=c*banda*.30*uOro+vec3(1.,.86,.55)*banda*.05*uOro;
  // placa con el nombre
  float pl=placa(vU);
  if(pl<0.){vec3 e=uCol*.5*(.32+.5*smoothstep(-60.,0.,-abs(pl+30.)))*(.7+.6*vU.x);vec3 r=reflect(-vV,normalize(R*vec3(0.,0.,1.)));e+=ambiente(r)*.10;
    vec2 un=vec2((vU.x-.5)*768./536.+.5,(vU.y*1024.-104.)/92.+.5);float t=texture2D(tNombre,un,-.8).r;float t2=texture2D(tNombre,un+vec2(-.0025,.018)).r;
    e*=1.-.6*t2*(1.-t);c=mix(mix(e,vec3(.03,.03,.05)+e*.0,uVelo),mix(tinte(vU),vec3(1.,.96,.87),.8)*.95,t*(1.-uVelo));}
  else if(uVelo>.001){vec2 g=(vU-vec2(.5,.56))*vec2(.75,1.);float n=fb(vU*.5+vec2(uT*.01,-uT*.025));vec3 ve=uVeloC*(.05+1.15*exp(-dot(g,g)*9.)*(.45+n))+uVeloC*.35*pow(n,3.);c=mix(c,ve*mix(.35,1.,smoothstep(-.02,.17,v)),uVelo);}
  // tapada: una bruma de luz esconde al personaje y el nombre. uLat: cada latido · uSil: cuánto se adivina la silueta. Se rompe del centro hacia afuera
  if(uTapa>.001){vec2 q=(vU-vec2(.5,.55))*vec2(.75,1.);float d=length(q),an=atan(q.y,q.x)/6.28318;float bo2=d+(fb(vU*vec2(.7,.9)+.1)-.5)*.42-((1.-uTapa)*1.25-.25);float ta=smoothstep(0.,.02,bo2);
    float re=fb(vec2(an*3.+d*1.6-uT*.05,d*.6-uT*.16))*.6+fb(vec2(an*5.-d*1.2+uT*.06,d*1.3-uT*.24))*.4;vec3 cu=uTapaC*(.030+pow(re,2.2)*(.55+uLat*.9)*exp(-d*2.2)+(.26+uLat*.80)*exp(-d*d*16.));cu+=mix(uTapaC,vec3(2.),.4)*pow(max(0.,re-.52),2.)*(1.6+uLat*5.);
    float si=texture2D(tCapas,vU-px*.02).r;cu*=1.-.94*si*uSil;cu*=mix(.30,1.,smoothstep(-.02,.17,v));if(pl<0.)cu=vec3(.020,.016,.022)+uTapaC*.05*(.4+uLat);c=mix(c,cu,ta)+(uTapaC*1.6+.8)*(exp(-abs(bo2)*30.)*1.5+exp(-abs(bo2)*9.)*.35)*step(uTapa,.999)*step(.002,uTapa);}
  float ia=hayArco(vU);vec3 ir=irisa(vU,px);if(ia>0.){float bb=.5+.5*sin((vU.x+vU.y*.6+px.x*1.4-px.y)*9.);c+=ir*ia*(.03+.13*bb*bb)*(.35+dot(c,vec3(.33)));}
  c=apaga(c,vU)+filo(vU)*.22;
  if(uMojado>.001){vec3 rA=reflect(-vV,normalize(R*nA));c=mix(c,c*.86+pow(ambiente(rA),vec3(1.6))*.12,uMojado);}
  // metal
  float cav=smoothstep(.36,1.,m.b);cav=.35+.85*cav;vec3 nM=normalize(n+nA*vec3(1.,1.,0.)*.16);
  vec3 me=metalCarta(normalize(R*nM),vV,tinte(vU),cav)*(1.-.45*s)+filo(vU)*(.4+cav);
  if(ia>0.){float lm=dot(me,vec3(.33));me=mix(me,me*(.30+ir*1.55)+ir*(.10+.35*lm)*cav,ia*.8);}
  vec2 ce=floor(vU*vec2(230.,307.));float h=hash(ce);me+=tinte(vU)*3.*step(.972,h)*pow(max(0.,sin(h*91.+dot(px,vec2(17.,-13.))*(1.+h)+uT*.4)),36.);
  float ff=clamp(uFundido*1.35-(1.-cav)*.35,0.,1.);me=mix(me,brasa(ff*ff*1.1)*(.18+1.05*cav*cav),smoothstep(0.,.45,ff));
  float cab=exp(-max(uTraza-per,0.)*26.)*step(uTraza,1.02);me+=brasa(1.5)*cab*uFundido*1.6;
  c=mix(c,me,metal);
  if(metal<.5){float b=exp(-qf*11.);c=mix(c,vec3(.02),b*.6*step(uQuema,.999));c+=uFuego*(exp(-qf*34.)*3.4+b*.5)*step(uQuema,.999);}
  c=c*uLuzG+uBrillo*mix(vec3(1.),uTinte,.35);
  gl_FragColor=vec4(c,1.);}
`;

const F_DORSO = COMUN + /* glsl */`
uniform sampler2D tMarco;
void main(){
  if(vW.y<uCorte||quema(vU)<0.)discard;
  vec2 u=vec2(1.-vU.x,vU.y);vec4 m=texture2D(tMarco,u);float metal=smoothstep(.30,.40,m.b);
  vec2 g=vec2(1.-m.r*2.,1.-m.g*2.);vec3 n=normalize(vec3(g,-sqrt(max(.05,1.-dot(g,g)))));mat3 R=mat3(modelMatrix);vec3 vV=normalize(cameraPosition-vW);
  vec3 V=normalize(uCamL-vP);vec2 px=V.xy/max(-V.z,.3);
  float ne=fb(u*.6+px*.05);float d=length((u-.5)*vec2(.75,1.));
  vec3 c=mix(vec3(.10,.065,.27),vec3(.035,.022,.115),smoothstep(.05,.62,d))*(.55+ne*.95);
  float es=step(.9965,hash(floor((u+px*.03)*vec2(150.,200.))));c+=vec3(.6,.6,1.)*es*(.5+.5*sin(uT*2.+u.x*90.));
  vec3 r=reflect(-vV,normalize(R*vec3(0.,0.,-1.)));c+=ambiente(r)*.09;
  float cav=.35+.85*smoothstep(.36,1.,m.b);c=mix(c,metalico(normalize(R*n),vV,vec3(1.,.70,.27),cav),metal);
  c+=vec3(1.,.72,.3)*uOro*exp(-d*7.)*metal*max(0.,uBrillo)*2.;
  gl_FragColor=vec4(c*uLuzG+uBrillo*vec3(1.,.8,.5)*(.12+metal*.9),1.);}
`;

const F_CANTO = COMUN + `varying vec3 vN;void main(){if(vW.y<uCorte||quema(vU)<0.||perimetro(vU)>uTraza)discard;
  vec3 c=metalCarta(normalize(mat3(modelMatrix)*vN),normalize(cameraPosition-vW),tinte(vU),.9);{float ia=hayArco(vU);c=mix(c,c*(.3+irisa(vU,vN.xy*.3)*1.6),ia*.8);}c=mix(c,brasa(uFundido),smoothstep(0.,.4,uFundido));gl_FragColor=vec4(c*uLuzG+uBrillo*uTinte,1.);}`;
const V_CANTO = `varying vec3 vP,vW,vN;varying vec2 vU;void main(){vP=position;vN=normal;vU=position.xy/vec2(${AN},${AL})+.5;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

const F_PERS = COMUN + /* glsl */`
uniform sampler2D tArte,tCapas;uniform vec3 uSale;uniform float uVida;
void main(){
  if(vW.y<uCorte)discard;
  vec3 V=normalize(uCamL-vP);vec2 px=clamp(V.xy/max(V.z,.3),-1.2,1.2);
  vec2 u=vU;float z=texture2D(tCapas,u).g;u+=px*(z-.55)*.035;
  float alto=smoothstep(.12,.9,u.y);
  u.x+=(sin(uT*1.1+u.y*4.)*.0016+(fb(u*.35+uT*.03)-.5)*.010*smoothstep(.0,.5,abs(u.x-.5)*1.4))*alto*uVida;u.y-=sin(uT*1.5)*.0018*alto*uVida;
  float a=texture2D(tCapas,u).r;
  // dentro de la ventana, o por encima del marco donde la ficha lo permite
  vec2 lo=vU-vec2(.069,.052),hi=vec2(.931,.948)-vU;float w=.004;
  if(uSale.x<.5)a*=smoothstep(-w,w,lo.x);if(uSale.y<.5)a*=smoothstep(-w,w,hi.x);if(uSale.z<.5)a*=smoothstep(-w,w,hi.y);
  a*=smoothstep(-w,w,lo.y)*smoothstep(-1.5,1.5,placa(vU));
  a*=smoothstep(0.,.012,min(u.x,1.-u.x))*smoothstep(0.,.006,1.-u.y);
  float qf=quema(vU);if(qf<0.||a<.004)discard;
  vec3 c=apaga(texture2D(tArte,u).rgb,vU)+filo(vU)*.22;
  {float ia=hayArco(vU);if(ia>0.){float bb=.5+.5*sin((vU.x+vU.y*.6+px.x*1.8-px.y*1.3)*9.);c+=irisa(vU,px*1.2)*ia*(.02+.10*bb*bb)*(.3+dot(c,vec3(.33)));}}
  float l=dot(c,vec3(.3,.6,.1));float banda=exp(-pow((vU.x+vU.y*.55-.78+px.x*1.9-px.y*1.1)*3.6,2.));c+=c*banda*.34*uOro;
  // luz de escena rasante sobre el contorno
  float bo=a-texture2D(tCapas,u+vec2(-uLuzDir.x,-uLuzDir.y)*.016).r;c+=uLuz*max(bo,0.)*uLuzK*.7+c*uLuz*uLuzK*.16;
  if(uMojado>.001){vec3 nA;float gota;agua(vU,nA,gota);vec3 rA=reflect(-normalize(cameraPosition-vW),normalize(mat3(modelMatrix)*nA));c+=pow(ambiente(rA),vec3(1.6))*.09*uMojado;}
  if(uVelo>.001){float bi=a-min(texture2D(tCapas,u+vec2(.010,.004)).r,texture2D(tCapas,u+vec2(-.010,.004)).r);c=mix(c,vec3(.010,.009,.016)+uVeloC*max(bi,0.)*.9,uVelo);}
  float b=exp(-qf*11.)*step(uQuema,.999);c=mix(c,vec3(.02),b*.6);c+=uFuego*(exp(-qf*34.)*3.4*step(uQuema,.999)+b*.5);
  c=c*uLuzG+uBrillo;gl_FragColor=vec4(c*a,a);}
`;

function formaRedonda(an, al, r) {
  const s = new T.Shape(), x = an / 2, y = al / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}

export const contorno = () => formaRedonda(AN, AL, RC).getPoints(10);

// solo el nombre, lo más grande que entre: el título va en texto común al pie de la escena
function rotulo(f) {
  const c = document.createElement('canvas'); c.width = 1072; c.height = 184; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1072, 184); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.letterSpacing = '4px'; let t = 138; const n = f.nombre.toUpperCase(); do { x.font = `800 ${t -= 2}px Cinzel, serif`; } while (x.measureText(n).width > 980); x.fillText(n, 538, 92 + t * .35);
  const t2 = new T.CanvasTexture(c); t2.colorSpace = T.NoColorSpace; t2.anisotropy = 8; return t2;
}

const cache = {}, C3D = 'imagenes/carta3d/';
const una = (r, carga = textura) => cache[r] ??= carga(r).catch(e => { delete cache[r]; throw e; });
const propias = (id, f) => [f.imagen, `${C3D}${id}-fondo.webp`, `${C3D}${id}-capas.webp`];
export function suelta(c) { for (const r of propias(c.idp, c.ficha)) { cache[r]?.then(t => t.dispose()); delete cache[r]; } c.u.tNombre.value.dispose(); c.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose()); }); }

export class Carta extends T.Group {
  static async crea(p, metal) {
    const f = fichaDe(p, metal), [a, b, c] = propias(p.id, f);
    const [arte, fondo, capas, marco, dorso] = await Promise.all([una(a), una(b), una(c, texturaCapas), una(`${C3D}comun/marco-${f.marco}.webp`), una(`${C3D}comun/dorso.webp`)]);
    return new Carta(p.id, f, { arte, fondo, capas, marco, dorso });
  }
  constructor(id, f, t) {
    super(); this.idp = id; this.ficha = f;
    const u = this.u = {
      uN: G.uN, uT: G.uT, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK,
      uCamL: { value: new T.Vector3(0, 0, 8) }, uTinte: { value: new T.Vector3(...METAL[f.metal]) }, uCol: { value: new T.Color(f.color) }, uFuego: { value: new T.Color(1.6, .55, .14) },
      uQuema: { value: 1 }, uTraza: { value: 1.1 }, uFundido: { value: 0 }, uTinte2: { value: new T.Vector3(...METAL[f.metal]) }, uConv: { value: 0 }, uGris: { value: 0 }, uVelo: { value: 0 }, uVeloC: { value: new T.Vector3(1, .7, .3) }, uTapa: { value: 0 }, uTapaC: { value: new T.Vector3(1, .7, .3) }, uSil: { value: 0 }, uLat: { value: 0 }, uArco: { value: 0 }, uBrillo: { value: 0 }, uLuzG: { value: 1 }, uCorte: { value: -99 }, uMojado: { value: 0 }, uOro: { value: f.metal === 'oro' ? 1 : .55 },
      uSombra: { value: 1 }, uVida: { value: 1 }, uSale: { value: new T.Vector3(...f.sale) },
      tFondo: { value: t.fondo }, tCapas: { value: t.capas }, tMarco: { value: t.marco }, tNombre: { value: rotulo(f) }, tArte: { value: t.arte },
    };
    const forma = formaRedonda(AN, AL, RC), geo = new T.ShapeGeometry(forma, 10);
    const mat = (vs, fs, extra) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, transparent: true, blending: T.NoBlending, ...extra });
    this.frente = new T.Mesh(geo, mat(V_CARTA, (EQUIPO.liviano ? '' : '#define FINO\n') + F_FRENTE)); this.frente.position.z = .022;
    this.atras = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: V_CARTA, fragmentShader: F_DORSO, uniforms: { ...u, tMarco: { value: t.dorso } }, side: T.BackSide, transparent: true, blending: T.NoBlending })); this.atras.position.z = -.022;
    this.canto = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: .044, bevelEnabled: false, curveSegments: 10 }), [new T.MeshBasicMaterial({ visible: false }), mat(V_CANTO, F_CANTO)]); this.canto.position.z = -.022;
    this.pers = new T.Mesh(new T.PlaneGeometry(AN, AL), mat(V_CARTA, F_PERS, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    this.saliente = .13; this.pers.position.z = .15;
    [this.frente, this.atras, this.canto].forEach(m => m.renderOrder = 10); this.pers.renderOrder = 11;
    this.add(this.frente, this.atras, this.canto, this.pers);
    this._v = new T.Vector3;
  }
  prepara(cam) {
    this.updateWorldMatrix(true, true);
    this.u.uCamL.value.copy(this.worldToLocal(this._v.copy(cam.position)));
    this.pers.position.z = .024 + this.saliente; this.pers.visible = this.u.uCamL.value.z > .05 && this.u.uTapa.value < .35;
    this.inversa ??= new T.Matrix4; this.inversa.copy(this.matrixWorld).invert();
  }
}

/* Una carta sin abrir: solo el dorso, sin nada del personaje, así no hace falta
   cargarlo (ni se puede espiar quién es). `uOroK` la enciende. */
export class Cerrada extends T.Group {
  static async crea() { return new Cerrada(await una(`${C3D}comun/dorso.webp`)); }
  constructor(dorso) {
    super(); const u = this.u = { uN: G.uN, uT: G.uT, uLuz: G.uLuz, uLuzDir: G.uLuzDir, uLuzK: G.uLuzK, uCamL: { value: new T.Vector3(0, 0, -8) }, uTinte: { value: new T.Vector3(...METAL.oro) }, uTinte2: { value: new T.Vector3(...METAL.oro) }, uCol: { value: new T.Color('#33276e') }, uFuego: { value: new T.Color(1.6, .55, .14) }, uQuema: { value: 1 }, uTraza: { value: 1.1 }, uFundido: { value: 0 }, uConv: { value: 0 }, uGris: { value: 0 }, uVelo: { value: 0 }, uVeloC: { value: new T.Vector3 }, uArco: { value: 0 }, uBrillo: { value: 0 }, uLuzG: { value: 1 }, uCorte: { value: -99 }, uMojado: { value: 0 }, uOro: { value: 1 }, tMarco: { value: dorso } };
    const forma = formaRedonda(AN, AL, RC), dos = { transparent: true, blending: T.NoBlending };
    const cara = new T.Mesh(new T.ShapeGeometry(forma, 10), new T.ShaderMaterial({ vertexShader: V_CARTA, fragmentShader: F_DORSO, uniforms: u, side: T.BackSide, ...dos })), canto = new T.Mesh(new T.ExtrudeGeometry(forma, { depth: .044, bevelEnabled: false, curveSegments: 10 }), [new T.MeshBasicMaterial({ visible: false }), new T.ShaderMaterial({ vertexShader: V_CANTO, fragmentShader: F_CANTO, uniforms: u, ...dos })]);
    cara.position.z = canto.position.z = -.022; for (const m of [cara, canto]) { m.renderOrder = 10; this.add(m); } this._v = new T.Vector3;
  }
  prepara(cam) { this.updateWorldMatrix(true, true); this.u.uCamL.value.copy(this.worldToLocal(this._v.copy(cam.position))); }
}
