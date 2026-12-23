// Motor: dibujo, brillo (bloom), cámara, puntero. Todo lo que comparten las escenas.
import * as T from '../../lib/three.module.min.js';
T.ColorManagement.enabled = false;
export { T };

/* Lo que rinde este equipo. Todos arrancan con la calidad completa y solo el que
   no llega baja, de a poco: primero la resolución y después el modo liviano
   (30 cuadros, fondo aparte y más chico, menos humo). En el modo liviano la
   resolución se busca sola y por pantalla: sube mientras al equipo le sobra, y
   cuando un escalón no entra vuelve al anterior y se queda ahí. Si ni con el piso
   alcanza, esa pantalla pasa a las imágenes fijas. Se recuerda en el dispositivo,
   fuera de la partida, y cada día vuelve a probar, para que una lentitud pasajera
   no deje marca.
   Al que le sobra, en cambio, se le sube la resolución por encima de la de siempre
   (`extra`), de a un escalón: si con el nuevo pierde cuadros, vuelve al anterior y
   ese día no insiste. */
// subir EDICION cuando una escena pasa a costar bastante menos o más: cada equipo vuelve a medirse, sin esperar al otro día
const EDICION = 2, CLAVE = 'mitos-equipo', AQUI = location.pathname.split('/').pop() || 'index.html';
// nunca menos que poco más de medio punto por punto de pantalla: por debajo se ven los cuadraditos
export const piso = () => Math.max(.45, .55 / Math.min(2, devicePixelRatio || 1));
export const EQUIPO = { calidad: 1, liviano: false, plano: false, techo: 1, cambios: 0, extra: 1, techoAlto: 9 };
// hasta dónde vale la pena subir: dos puntos por punto en una pantalla común, los propios en una fina, y nunca más de 6 millones
function extraMaximo() {
  if ((navigator.deviceMemory ?? 8) <= 4) return 1;
  const d = devicePixelRatio || 1, p = Math.min(d, 2), alto = d < 1.5 ? 2 : Math.min(3, Math.max(2.5, d));
  return Math.max(1, Math.min(alto / p, Math.sqrt(6e6 / (innerWidth * innerHeight)) / p, EQUIPO.techoAlto));
}
let tope = 0, paginas = {}, altas = {}; try { tope = +sessionStorage.getItem(CLAVE) || 0; } catch { /* sin memoria */ }
const hoy = () => new Date().toLocaleDateString('sv');
try {
  const g = JSON.parse(localStorage.getItem(CLAVE)) ?? {}, nueva = g.ed !== EDICION, mismo = g.dia === hoy() && !nueva;
  if (g.fijo) Object.assign(EQUIPO, g); // para las pruebas: no se ajusta solo
  else if (g.liviano) {
    if (g.paginas) { paginas = g.paginas; if (!mismo) for (const x of Object.values(paginas)) { x.techo = 1; x.plano = false; } }
    const a = paginas[AQUI];
    // al que ayer le sobraba en modo liviano se le prueba el completo
    if (mismo || !(a?.calidad > .97)) Object.assign(EQUIPO, { liviano: true, calidad: Math.max(piso(), a?.calidad ?? .7), techo: a?.techo ?? 1, plano: !!a?.plano });
  } else if (g.calidad < 1) EQUIPO.calidad = Math.min(1, Math.max(.45, mismo ? g.calidad : nueva ? 1 : g.calidad / .82));
  if (!g.fijo && !EQUIPO.liviano && EQUIPO.calidad === 1 && g.altas) { altas = g.altas; if (!mismo) for (const x of Object.values(altas)) x.techoAlto = 9; Object.assign(EQUIPO, altas[AQUI]); EQUIPO.extra = Math.min(EQUIPO.extra, extraMaximo()); }
} catch { /* sin memoria: arranca completo */ }
const marca = () => document.documentElement.classList.toggle('equipo-lento', EQUIPO.liviano); marca();
function recuerda() {
  if (EQUIPO.liviano) EQUIPO.extra = 1;
  const { calidad, liviano, techo, plano, extra, techoAlto, base } = EQUIPO; EQUIPO.cambios++; marca(); if (liviano) paginas[AQUI] = { calidad, techo, plano }; else altas[AQUI] = { extra, techoAlto, base };
  try { localStorage.setItem(CLAVE, JSON.stringify({ liviano, calidad, dia: hoy(), ed: EDICION, paginas, altas: liviano ? undefined : altas })); } catch { /* sigue sin recordar */ }
}

/* Decide en qué cuadros se dibuja y mide si el equipo llega. Lo usan los dos
   bucles: el de las escenas vivas y el de la apertura de cartas. */
export class Ritmo {
  // `quieta` dice si es buen momento para subir: cambiar la resolución en medio de una animación se nota
  constructor(quieta = () => true) { this.quieta = quieta; this.bien = 0; this.n = 0; this.firme = false; this.reinicia(); }
  reinicia() { this.antes = 0; this.d = []; this.suma = 0; this.salta = 4; }
  // milisegundos desde el dibujo anterior, o -1 si este cuadro no se dibuja
  toca(ms, activa = true) {
    // mientras busca hasta dónde subir, mide siempre a 30 cuadros: es lo que después va a necesitar al jugar
    // y al que todavía puede subir, a todos los cuadros: las pantallas de fondo andan a la mitad y ahí no se sabe si le sobra
    if (!activa && this.puedeSubir()) activa = true;
    const L = EQUIPO.liviano, ideal = L ? (activa || !this.firme ? 33.4 : 50) : activa ? 16.7 : 33.4; if (ideal !== this.ideal) { this.ideal = ideal; this.reinicia(); }
    const d = this.antes ? ms - this.antes : 0; if (L ? d && d < ideal - 6 : !activa && this.n++ % 2) return -1;
    this.antes = ms; if (d) this.mide(d); return d;
  }
  mide(d) {
    if (d > 3000) return; if (this.salta > 0) { this.salta--; return; } // los primeros cuadros cargan cosas
    this.d.push(d); this.suma += d; if (this.d.length < 50 && (this.suma < 1500 || this.d.length < 5)) return;
    const m = this.d.sort((a, b) => a - b)[this.d.length >> 1], falta = m / this.ideal; this.d = []; this.suma = 0; this.salta = 4; this.decide(falta);
  }
  decide(falta) {
    const E = EQUIPO, p = this.prueba; if (E.fijo) return; if (E.liviano) { this.busca(falta); return; }
    if (!p && this.alta(falta)) return;
    this.prueba = null; if (falta <= Math.max(1.14, tope)) return;
    // hay teléfonos que con poca batería se clavan en 30 cuadros: si bajar dos veces no cambia nada, se devuelve la calidad
    if (p && falta > p.falta * .92) {
      if (p.n < 2) { E.calidad *= .75; E.cambios++; this.prueba = { ...p, n: 2 }; } else { E.calidad = p.calidad; E.cambios++; tope = p.falta * 1.1; try { sessionStorage.setItem(CLAVE, tope); } catch { /* vale por esta pantalla */ } }
      return;
    }
    const k = Math.min(.88, Math.max(.5, 1 / Math.sqrt(falta))), antes = E.calidad;
    if (falta > 2.4 || antes * k < .55) { E.liviano = true; E.calidad = Math.min(antes, .7); recuerda(); }
    else { E.calidad *= k; E.cambios++; this.prueba = { falta, calidad: antes, n: 1 }; }
  }
  puedeSubir() { const E = EQUIPO; return !E.fijo && !E.liviano && E.calidad === 1 && !this.prueba && extraMaximo() - E.extra > .04 && this.quieta(); }
  // le sobra: un escalón más de resolución. Se compara con lo que tardaba antes, así una pantalla de 120 cuadros no baja a 60
  alta(falta) {
    const E = EQUIPO, m = falta * this.ideal, lenta = this.ideal > 20;
    if (E.extra > 1 && (falta > 1.14 || !lenta && m > E.base * 1.2)) { E.extra = E.techoAlto = Math.max(1, E.extra / 1.25); this.bien = 0; recuerda(); return true; }
    if (lenta || falta > 1.14 || E.calidad < 1) { this.bien = 0; return false; }
    E.base = Math.min(E.base ?? m, m); const hasta = extraMaximo();
    if (hasta - E.extra > .04 && this.quieta() && ++this.bien > 1) { this.bien = 0; E.extra = Math.min(hasta, E.extra * 1.25); recuerda(); }
    return true;
  }
  // modo liviano: la resolución más alta con la que se mantienen los 30 cuadros
  busca(falta) {
    const E = EQUIPO, c = E.calidad, P = piso(), vino = this.subio; this.subio = 0;
    if (falta <= 1.14) { if (E.techo - c > .03) { this.subio = c; E.calidad = Math.min(E.techo, c * 1.15); recuerda(); } else this.firme = true; return; }
    this.firme = false;
    if (vino) { E.calidad = E.techo = vino; recuerda(); }
    else if (c > P) { E.techo = Math.max(P, c * .94); E.calidad = Math.max(P, c * Math.min(.88, Math.max(.6, 1 / Math.sqrt(falta)))); recuerda(); }
    else if (falta > 1.9) { E.plano = true; recuerda(); }
  }
}

export const G = { uT: { value: 0 }, uN: { value: null }, uNP: { value: null }, uLuz: { value: new T.Color(1, .8, .5) }, uLuzDir: { value: new T.Vector3(0, -.6, .8).normalize() }, uLuzK: { value: 0 } };

// En el borde de una figura el valor puede pasarse apenas de su límite, y una potencia de un número negativo da un punto roto: el brillo lo agranda y queda una raya de luz.
export const RUIDO = /* glsl */`
#define pow(a,b) pow(abs(a),b)
uniform sampler2D uN; uniform float uT;
float fb(vec2 p){return texture2D(uN,p).r;}
float fl(vec2 p){return textureLod(uN,p,0.).r;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;

const cargador = new T.TextureLoader(), RAIZ = new URL('../../', import.meta.url).href;
export function textura(ruta, { rep = false, mips = true, aniso = EQUIPO.liviano ? 2 : 8 } = {}) {
  return cargador.loadAsync(RAIZ + ruta).then(t => {
    t.colorSpace = T.NoColorSpace;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    if (!mips) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; }
    else t.anisotropy = aniso;
    return t;
  });
}

// Las capas viajan en una sola imagen gris: arriba el recorte, abajo la profundidad. Acá pasan a los canales rojo y verde.
// En el azul va el recorte ensanchado: lejos del personaje, el fondo es la ilustración original y se puede mostrar con todo su detalle.
export async function texturaCapas(ruta) {
  const im = await new T.ImageLoader().loadAsync(RAIZ + ruta), w = im.width, h = im.height / 2;
  const canal = (y, color) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, y, w, h, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, w, h); return c; };
  const c = canal(0, '#f00'), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; x.drawImage(canal(h, '#0f0'), 0, 0);
  const chico = (q) => { const c = document.createElement('canvas'); c.width = w / q; c.height = h / q; const x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; return [c, x]; };
  const [a, xa] = chico(4), [b, xb] = chico(4); for (let i = 0; i < 12; i++) xa.drawImage(im, 0, 0, w, h, 0, 0, a.width, a.height);
  for (const r of [2, 4]) for (let i = 0; i < 12; i++) xb.drawImage(a, Math.cos(i * Math.PI / 6) * r, Math.sin(i * Math.PI / 6) * r);
  xb.globalCompositeOperation = 'multiply'; xb.fillStyle = '#00f'; xb.fillRect(0, 0, b.width, b.height); x.drawImage(b, 0, 0, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = EQUIPO.liviano ? 2 : 8; return t;
}

// El mismo ruido con su pendiente al lado (verde y azul), para el relieve de la piedra
export const PENDIENTE = 16;
export function conPendiente(t) {
  const im = t.image, n = im.width, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); const d = x.getImageData(0, 0, n, n), D = d.data, h = new Float32Array(n * n), q = v => (v + n) % n;
  for (let i = 0; i < n * n; i++) h[i] = D[i * 4] / 255;
  const k = n / 2 / PENDIENTE * 255; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; D[o + 1] = 128 + (h[j * n + q(i + 1)] - h[j * n + q(i - 1)]) * k; D[o + 2] = 128 + (h[q(j - 1) * n + i] - h[q(j + 1) * n + i]) * k; D[o + 3] = 255; }
  x.putImageData(d, 0, 0); const r = new T.CanvasTexture(c); r.colorSpace = T.NoColorSpace; r.wrapS = r.wrapT = T.RepeatWrapping; r.minFilter = T.LinearMipmapLinearFilter; r.anisotropy = EQUIPO.liviano ? 2 : 8; return r;
}

const VERT_PLENO = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export class Motor {
  constructor(lienzo) {
    this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', alpha: false });
    this.r.outputColorSpace = T.LinearSRGBColorSpace;
    this.r.autoClear = true;
    this.cam = new T.PerspectiveCamera(32, 1, .1, 60);
    this.puntero = { x: 0, y: 0, activo: false };
    this.incl = { x: 0, y: 0, vx: 0, vy: 0 };
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), null);
    this.quad.frustumCulled = false;
    this.escQuad = new T.Scene(); this.escQuad.add(this.quad);
    this.camQuad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._materiales();
    this.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  get liviano() { return EQUIPO.liviano; }
  _materiales() {
    const m = (frag, u) => new T.ShaderMaterial({ vertexShader: VERT_PLENO, fragmentShader: frag, uniforms: u, depthTest: false, depthWrite: false });
    this.mBaja = m(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float umbral;
      vec3 s(vec2 o){return clamp(texture2D(t,vUv+o*px).rgb,0.,7.);}
      void main(){vec3 a=s(vec2(0.))*4.;a+=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));
      a+=(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.5;a/=10.;
      if(umbral>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(umbral,umbral+.9,l);}gl_FragColor=vec4(a,1.);}`,
      { t: { value: null }, px: { value: new T.Vector2 }, umbral: { value: 0 } });
    this.mSube = m(`varying vec2 vUv;uniform sampler2D t,t2;uniform vec2 px;uniform float k;
      vec3 s(vec2 o){return texture2D(t,vUv+o*px).rgb;}
      void main(){vec3 a=s(vec2(0.))*4.;a+=(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.;
      a+=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));gl_FragColor=vec4(texture2D(t2,vUv).rgb+a/16.*k,1.);}`,
      { t: { value: null }, t2: { value: null }, px: { value: new T.Vector2 }, k: { value: 1 } });
    const fin = `varying vec2 vUv;uniform sampler2D t,tb;uniform float asp,brillo,croma,zoom,expo,vin,calor;uniform vec4 onda;uniform vec4 flash;uniform vec2 foco,px;
      vec3 lee(vec2 u){return max(texture2D(t,u).rgb,0.);}
      #ifdef LIVIANO
      // la escena viene más chica que la pantalla: al agrandarla se afila, sin pasarse de los puntos vecinos
      vec3 agranda(vec2 u){vec3 m=lee(u),a=lee(u+vec2(px.x,0.)),b=lee(u-vec2(px.x,0.)),c=lee(u+vec2(0.,px.y)),d=lee(u-vec2(0.,px.y));
      return clamp(m+(m-(a+b+c+d)*.25)*.8,min(m,min(min(a,b),min(c,d))),max(m,max(max(a,b),max(c,d))));}
      #endif
      void main(){vec2 u=vUv;vec2 q=(u-onda.xy)*vec2(asp,1.);float l=length(q);
      if(onda.w>0.){float b=(l-onda.z)*9.;u-=normalize(q+1e-5)/vec2(asp,1.)*exp(-b*b)*onda.w*b;}
      if(calor>0.){vec2 n=vec2(fb(u*vec2(1.6,1.)+vec2(0.,-uT*.25)),fb(u*vec2(1.6,1.)+vec2(.5,-uT*.22)))-.5;u+=n*calor*smoothstep(1.,.1,u.y);}
      vec2 d=u-.5;vec3 c;float ca=croma*dot(d,d)*4.+croma*.25;
      #ifdef LIVIANO
      c=agranda(u);
      #else
      c=vec3(lee(u+d*ca).r,lee(u).g,lee(u-d*ca).b);
      #endif
      if(zoom>0.){vec3 s=vec3(0.);float j=hash(gl_FragCoord.xy*.013);for(int i=0;i<10;i++){float k=(float(i)+j)/10.;s+=min(lee(mix(u,foco,k*zoom)),vec3(4.));}c=mix(c,s/10.,.75);}
      c+=texture2D(tb,u).rgb*brillo*.22;c*=expo;c=mix(c,flash.rgb,flash.a);
      float vv=1.-vin*smoothstep(.25,.95,length(d*vec2(min(asp*1.25,1.),1.)*1.25));c*=vv;
      vec3 x=max(c-.78,0.);c=min(c,.78)+.22*(1.-exp(-x/.22*.55));
      float m=max(x.r,max(x.g,x.b));c=mix(c,vec3(1.),smoothstep(1.2,7.,m)*.85);
      c+=(hash(gl_FragCoord.xy*.0071+fract(uT*7.))-.5)*.022;gl_FragColor=vec4(c,1.);}`;
    this.mFin = m(RUIDO + fin, { t: { value: null }, tb: { value: null }, asp: { value: 1 }, px: { value: new T.Vector2 }, brillo: { value: .55 }, croma: { value: .004 }, zoom: { value: 0 }, expo: { value: 1 }, vin: { value: .55 }, calor: { value: 0 }, onda: { value: new T.Vector4(.5, .5, 0, 0) }, flash: { value: new T.Vector4(1, 1, 1, 0) }, foco: { value: new T.Vector2(.5, .55) }, uN: G.uN, uT: G.uT });
    this.mFinL = m('#define LIVIANO\n' + RUIDO + fin, this.mFin.uniforms);
    // el fondo del modo liviano: se dibuja aparte y acá se estira
    this.mCopia = new T.ShaderMaterial({ vertexShader: `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`, fragmentShader: `varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}`, uniforms: { t: { value: null } }, blending: T.NoBlending, depthWrite: false });
  }
  medida(w, h, dpr) {
    this.w = w; this.h = h;
    const L = this.liviano, p = Math.min(dpr, 2) * EQUIPO.calidad * EQUIPO.extra; this.cambios = EQUIPO.cambios;
    // en modo liviano la escena se achica pero el lienzo no: el último paso la agranda con cuidado
    this.r.setPixelRatio(L ? Math.max(p, Math.min(dpr, 1.25)) : p); this.r.setSize(w, h, false);
    const W = Math.round(w * p), H = Math.round(h * p);
    this.W = W; this.H = H;
    this.rt?.dispose(); this.rtF?.dispose(); this.rtF = null; this.niveles?.forEach(n => { n.a.dispose(); n.b.dispose(); });
    const op = { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    let bordes = p >= 1.9 ? 2 : 4;
    if (L) {
      // la mitad de memoria por punto, y con eso se paga el alisado de bordes; en el piso se apaga
      const gl = this.r.getContext(); op.type = T.UnsignedInt101111Type; op.format = T.RGBFormat;
      bordes = EQUIPO.calidad > piso() + .01 && Math.max(0, ...gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R11F_G11F_B10F, gl.SAMPLES) ?? []) >= 4 ? 4 : 0;
    }
    this.rt = new T.WebGLRenderTarget(W, H, { ...op, depthBuffer: true, samples: bordes });
    if (L || this.aparte) this.rtF = new T.WebGLRenderTarget(2, 2, { ...op, depthBuffer: true });
    this.niveles = [];
    // el brillo se calcula siempre del mismo tamaño: si no, al subir la resolución se achicaría
    let a = L ? W >> 1 : Math.round(W / EQUIPO.extra), b = L ? H >> 1 : Math.round(H / EQUIPO.extra);
    for (let i = 0; i < (L ? 5 : 6); i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.niveles.push({ a: new T.WebGLRenderTarget(a, b, op), b: new T.WebGLRenderTarget(a, b, op) }); }
    this.cam.aspect = w / h;
    this.vertical = w / h < .9;
    // la carta (2,1 × 2,8) ocupa el 68% del ancho en vertical y el 58% del alto en apaisado
    const alto = Math.max(2.1 / .68 / this.cam.aspect, 2.8 / .60);
    this.altoVista = alto; this.anchoVista = alto * this.cam.aspect;
    this.dist = alto / 2 / Math.tan(this.cam.fov * Math.PI / 360);
    this.cam.updateProjectionMatrix();
    this.mFin.uniforms.asp.value = w / h; this.mFin.uniforms.px.value.set(1 / W, 1 / H);
  }
  _pasa(mat, destino) { this.quad.material = mat; this.r.setRenderTarget(destino); this.r.render(this.escQuad, this.camQuad); }
  dibuja(escena) {
    const r = this.r;
    if (this.rtF) this._conFondoAparte(escena); else { r.setRenderTarget(this.rt); r.render(escena, this.cam); }
    const B = this.mBaja.uniforms, S = this.mSube.uniforms, N = this.niveles;
    let t = this.rt.texture, w = this.W, h = this.H;
    N.forEach((n, i) => { B.t.value = t; B.px.value.set(1 / w, 1 / h); B.umbral.value = i ? 0 : .96; this._pasa(this.mBaja, n.a); t = n.a.texture; w = n.a.width; h = n.a.height; });
    for (let i = N.length - 2; i >= 0; i--) {
      const de = i === N.length - 2 ? N[i + 1].a : N[i + 1].b;
      S.t.value = de.texture; S.t2.value = N[i].a.texture; S.px.value.set(1 / de.width, 1 / de.height); S.k.value = .95; this._pasa(this.mSube, N[i].b);
    }
    this.mFin.uniforms.t.value = this.rt.texture; this.mFin.uniforms.tb.value = N[0].b.texture;
    this._pasa(this.liviano ? this.mFinL : this.mFin, null);
  }
  // los fondos cubren toda la pantalla y son lo más pesado, pero son humo, agua y cielo: chicos se ven casi igual (userData.fondo dice cuánto se achican)
  // Una escena puede pedirlo siempre (`aparte`) y poner lo fino encima, a resolución completa, con su propio material (userData.encima)
  _conFondoAparte(escena) {
    const { r, cam } = this, F = []; escena.traverseVisible(o => { if (o.userData.fondo) F.push([o, o.material]); });
    if (F.length === 1) {
      const [f, m] = F[0], u = f.userData, k = this.liviano ? u.fondo === true ? .45 : u.fondo : u.pleno / EQUIPO.extra, copia = u.encima ?? this.mCopia, w = Math.max(2, Math.round(this.W * k)), h = Math.max(2, Math.round(this.H * k)); if (this.rtF.width !== w || this.rtF.height !== h) this.rtF.setSize(w, h);
      f.layers.enable(1); cam.layers.set(1); r.setRenderTarget(this.rtF); r.render(escena, cam); cam.layers.set(0);
      copia.uniforms.t.value = this.rtF.texture; copia.transparent = m.transparent; copia.depthTest = m.depthTest; f.material = copia; r.setRenderTarget(this.rt); r.render(escena, cam); f.material = m;
    } else { r.setRenderTarget(this.rt); r.render(escena, cam); }
  }
  // resorte del dedo + vaivén suave cuando nadie toca
  mueve(dt, t) {
    const i = this.incl, p = this.puntero;
    const g = this.giro, ox = p.activo ? p.x * .62 : Math.sin(t * .55) * .24 + (g ? g.x * .9 : 0), oy = p.activo ? p.y * .5 : Math.sin(t * .83 + 1) * .13 + (g ? g.y * .7 : 0);
    const k = p.activo ? 60 : 9, f = p.activo ? 11 : 5; dt = Math.min(dt, .033);
    i.vx += ((ox - i.x) * k - i.vx * f) * dt; i.vy += ((oy - i.y) * k - i.vy * f) * dt;
    i.x += i.vx * dt; i.y += i.vy * dt;
  }
  pantalla(v) { const p = v.clone().project(this.cam); return new T.Vector2(p.x * .5 + .5, p.y * .5 + .5); }
}

export const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const mezcla = (a, b, k) => a + (b - a) * k;
export const paso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
