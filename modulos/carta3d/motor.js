// Motor: dibujo, brillo (bloom), cámara, puntero. Todo lo que comparten las escenas.
import * as T from '../../lib/three.module.min.js';
T.ColorManagement.enabled = false;
export { T };

export const G = { uT: { value: 0 }, uN: { value: null }, uLuz: { value: new T.Color(1, .8, .5) }, uLuzDir: { value: new T.Vector3(0, -.6, .8).normalize() }, uLuzK: { value: 0 } };

export const RUIDO = /* glsl */`
uniform sampler2D uN; uniform float uT;
float fb(vec2 p){return texture2D(uN,p).r;}
float fl(vec2 p){return textureLod(uN,p,0.).r;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;

const cargador = new T.TextureLoader(), RAIZ = new URL('../../', import.meta.url).href;
export function textura(ruta, { rep = false, mips = true, aniso = 4 } = {}) {
  return cargador.loadAsync(RAIZ + ruta).then(t => {
    t.colorSpace = T.NoColorSpace;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    if (!mips) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; }
    else t.anisotropy = aniso;
    return t;
  });
}

// Las capas viajan en una sola imagen gris: arriba el recorte, abajo la profundidad. Acá pasan a los canales rojo y verde.
export async function texturaCapas(ruta) {
  const im = await new T.ImageLoader().loadAsync(RAIZ + ruta), w = im.width, h = im.height / 2;
  const canal = (y, color) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, y, w, h, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, w, h); return c; };
  const c = canal(0, '#f00'), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; x.drawImage(canal(h, '#0f0'), 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

const VERT_PLENO = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

export class Motor {
  constructor(lienzo) {
    this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', alpha: false });
    this.r.outputColorSpace = T.LinearSRGBColorSpace;
    this.r.autoClear = true;
    this.cam = new T.PerspectiveCamera(32, 1, .1, 60);
    this.calidad = 1;
    this.puntero = { x: 0, y: 0, activo: false };
    this.incl = { x: 0, y: 0, vx: 0, vy: 0 };
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), null);
    this.quad.frustumCulled = false;
    this.escQuad = new T.Scene(); this.escQuad.add(this.quad);
    this.camQuad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._materiales();
    this.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  _materiales() {
    const m = (frag, u) => new T.ShaderMaterial({ vertexShader: VERT_PLENO, fragmentShader: frag, uniforms: u, depthTest: false, depthWrite: false });
    this.mBaja = m(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float umbral;
      vec3 s(vec2 o){return min(texture2D(t,vUv+o*px).rgb,vec3(7.));}
      void main(){vec3 a=s(vec2(0.))*4.;a+=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));
      a+=(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.5;a/=10.;
      if(umbral>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(umbral,umbral+.9,l);}gl_FragColor=vec4(a,1.);}`,
      { t: { value: null }, px: { value: new T.Vector2 }, umbral: { value: 0 } });
    this.mSube = m(`varying vec2 vUv;uniform sampler2D t,t2;uniform vec2 px;uniform float k;
      vec3 s(vec2 o){return texture2D(t,vUv+o*px).rgb;}
      void main(){vec3 a=s(vec2(0.))*4.;a+=(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.;
      a+=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));gl_FragColor=vec4(texture2D(t2,vUv).rgb+a/16.*k,1.);}`,
      { t: { value: null }, t2: { value: null }, px: { value: new T.Vector2 }, k: { value: 1 } });
    this.mFin = m(RUIDO + `varying vec2 vUv;uniform sampler2D t,tb;uniform float asp,brillo,croma,zoom,expo,vin,calor;uniform vec4 onda;uniform vec4 flash;uniform vec2 foco;
      vec3 lee(vec2 u){return texture2D(t,u).rgb;}
      void main(){vec2 u=vUv;vec2 q=(u-onda.xy)*vec2(asp,1.);float l=length(q);
      if(onda.w>0.){float b=(l-onda.z)*9.;u-=normalize(q+1e-5)/vec2(asp,1.)*exp(-b*b)*onda.w*b;}
      if(calor>0.){vec2 n=vec2(fb(u*vec2(1.6,1.)+vec2(0.,-uT*.25)),fb(u*vec2(1.6,1.)+vec2(.5,-uT*.22)))-.5;u+=n*calor*smoothstep(1.,.1,u.y);}
      vec2 d=u-.5;vec3 c;float ca=croma*dot(d,d)*4.+croma*.25;
      c=vec3(lee(u+d*ca).r,lee(u).g,lee(u-d*ca).b);
      if(zoom>0.){vec3 s=vec3(0.);float j=hash(gl_FragCoord.xy*.013);for(int i=0;i<10;i++){float k=(float(i)+j)/10.;s+=min(lee(mix(u,foco,k*zoom)),vec3(4.));}c=mix(c,s/10.,.75);}
      c+=texture2D(tb,u).rgb*brillo*.22;c*=expo;c=mix(c,flash.rgb,flash.a);
      float vv=1.-vin*smoothstep(.25,.95,length(d*vec2(min(asp*1.25,1.),1.)*1.25));c*=vv;
      vec3 x=max(c-.78,0.);c=min(c,.78)+.22*(1.-exp(-x/.22*.55));
      float m=max(x.r,max(x.g,x.b));c=mix(c,vec3(1.),smoothstep(1.2,7.,m)*.85);
      c+=(hash(gl_FragCoord.xy*.0071+fract(uT*7.))-.5)*.022;gl_FragColor=vec4(c,1.);}`,
      { t: { value: null }, tb: { value: null }, asp: { value: 1 }, brillo: { value: .55 }, croma: { value: .004 }, zoom: { value: 0 }, expo: { value: 1 }, vin: { value: .55 }, calor: { value: 0 }, onda: { value: new T.Vector4(.5, .5, 0, 0) }, flash: { value: new T.Vector4(1, 1, 1, 0) }, foco: { value: new T.Vector2(.5, .55) }, uN: G.uN, uT: G.uT });
  }
  medida(w, h, dpr) {
    this.w = w; this.h = h;
    const p = Math.min(dpr, 2) * this.calidad;
    this.r.setPixelRatio(p); this.r.setSize(w, h, false);
    const W = Math.round(w * p), H = Math.round(h * p);
    this.W = W; this.H = H;
    this.rt?.dispose(); this.niveles?.forEach(n => { n.a.dispose(); n.b.dispose(); });
    const op = { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    this.rt = new T.WebGLRenderTarget(W, H, { ...op, depthBuffer: true, samples: p >= 1.9 ? 2 : 4 });
    this.niveles = [];
    let a = W, b = H;
    for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.niveles.push({ a: new T.WebGLRenderTarget(a, b, op), b: new T.WebGLRenderTarget(a, b, op) }); }
    this.cam.aspect = w / h;
    this.vertical = w / h < .9;
    // la carta (2,1 × 2,8) ocupa el 68% del ancho en vertical y el 58% del alto en apaisado
    const alto = Math.max(2.1 / .68 / this.cam.aspect, 2.8 / .60);
    this.altoVista = alto; this.anchoVista = alto * this.cam.aspect;
    this.dist = alto / 2 / Math.tan(this.cam.fov * Math.PI / 360);
    this.cam.updateProjectionMatrix();
    this.mFin.uniforms.asp.value = w / h;
  }
  _pasa(mat, destino) { this.quad.material = mat; this.r.setRenderTarget(destino); this.r.render(this.escQuad, this.camQuad); }
  dibuja(escena) {
    const r = this.r;
    r.setRenderTarget(this.rt); r.render(escena, this.cam);
    const B = this.mBaja.uniforms, S = this.mSube.uniforms, N = this.niveles;
    let t = this.rt.texture, w = this.W, h = this.H;
    N.forEach((n, i) => { B.t.value = t; B.px.value.set(1 / w, 1 / h); B.umbral.value = i ? 0 : .96; this._pasa(this.mBaja, n.a); t = n.a.texture; w = n.a.width; h = n.a.height; });
    for (let i = N.length - 2; i >= 0; i--) {
      const de = i === N.length - 2 ? N[i + 1].a : N[i + 1].b;
      S.t.value = de.texture; S.t2.value = N[i].a.texture; S.px.value.set(1 / de.width, 1 / de.height); S.k.value = .95; this._pasa(this.mSube, N[i].b);
    }
    this.mFin.uniforms.t.value = this.rt.texture; this.mFin.uniforms.tb.value = N[0].b.texture;
    this._pasa(this.mFin, null);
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
