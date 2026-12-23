/* La Balanza de Maat: la Sala de la Doble Verdad, con la gran balanza de oro, el
   corazón en un plato y la pluma en el otro. No sabe de frases ni de respuestas:
   el módulo le dice cuántas piedras hay en el corazón y ella hace el resto. La cruz
   se mueve como una balanza de verdad, con peso y vaivén.
   Los signos de la pared son decorativos: no dicen nada. */
import { T, G, azar } from './motor.js';
import { Base, vivir } from './base.js';
import { Particulas, Humo, Fondo, Anillo } from './efectos.js';
import { Relevo, quita, mallaLugar } from './islas-listas.js';
import { caja, cil, toro, bola, pieza, mueve, junta, ruido, materialPiedra, malla, plano, resplandor, rayo, fuego } from './formas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], ARENA = [.66, .50, .36], AZUL = [.10, .24, .52], ROJO = [.52, .15, .09], VERDE = [.10, .36, .30], NEGRO = [.055, .05, .075];
const EJE = 1.42, BRAZO = .70, CADENA = .62, PIEDRAS = 6;
const torno = (pts, lados = 40) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), lados);

const F_FONDO = /* glsl */`uniform float uK;void main(){
  vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y);float n=fb(p*.45+vec2(uT*.005,-uT*.008)),m=fb(p*1.2+n*.4-vec2(0.,uT*.012));
  vec3 c=mix(vec3(.13,.065,.035),vec3(.026,.018,.050),smoothstep(.30,.95,vUv.y))*(.45+n*.95);
  // la luz baja por una abertura del techo
  vec2 q=p-vec2(.02,1.30);float a=atan(q.x,-q.y);c+=vec3(1.05,.70,.32)*pow(fl(vec2(a*.8+uT*.003,.24))*fl(vec2(a*1.7-uT*.004,.61))*2.6,1.5)*smoothstep(.55,.03,abs(a))*smoothstep(1.4,.1,length(q))*.62*(.6+m);
  gl_FragColor=vec4(c*uK,1.);}`;

// columna con forma de haz de papiro: lisa, pintada y con el capitel abierto
function papiro(h, r) {
  const L = [pieza(cil(r * 1.35, r * 1.5, r * .5, 32), { c: ARENA, p: [0, r * .25, 0] }), pieza(torno([[r * .78, 0], [r * 1.06, h * .10], [r, h * .45], [r * .80, h * .82], [r * .78, h * .86]]), { c: ARENA, p: [0, r * .5, 0] })], y = r * .5 + h * .86;
  L.push(pieza(torno([[r * .78, 0], [r * .92, h * .03], [r * 1.25, h * .08], [r * 1.85, h * .13], [r * 1.80, h * .135], [0, h * .13]]), { c: VERDE, p: [0, y, 0] }), pieza(caja(r * 1.9, h * .05, r * 1.9), { c: ARENA, p: [0, y + h * .155, 0] }));
  [[.74, AZUL], [.77, ORO], [.80, ROJO], [.83, ORO], [.12, ROJO], [.15, ORO], [.18, AZUL]].forEach(([k, c]) => { const q = r * (k > .5 ? .86 : 1.07); L.push(pieza(cil(q, q, h * .022, 32), { c, m: c === ORO ? 1 : 0, p: [0, r * .5 + h * k, 0] })); });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L.push(pieza(caja(r * .16, h * .10, .01), { c: i % 2 ? ORO : AZUL, m: i % 2, p: [Math.sin(a) * r * 1.32, y + h * .07, Math.cos(a) * r * 1.32], r: [.62 * Math.cos(a), a, 0] })); }
  return L;
}

// chacal acostado sobre su cofre, de guardia
function chacal() {
  const L = [pieza(caja(.34, .30, .74), { c: ORO, m: 1, p: [0, .15, 0] }), pieza(caja(.38, .05, .80), { c: NEGRO, p: [0, .32, 0] }), pieza(caja(.38, .04, .80), { c: NEGRO, p: [0, .02, 0] })];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) L.push(pieza(caja(.012, .17, .05), { c: i % 2 ? AZUL : ROJO, p: [s * .172, .16, -.26 + i * .13] }));
  const b = (r, o) => L.push(pieza(bola(r, 3), { c: NEGRO, ...o }));
  b(.10, { p: [0, .45, -.14], s: [.95, .92, 2.3] }); b(.105, { p: [0, .47, -.27], s: [1.05, 1, 1] }); b(.10, { p: [0, .50, .10], s: [.9, 1.15, 1.05] });
  L.push(pieza(cil(.055, .085, .20, 16), { c: NEGRO, p: [0, .64, .17], r: [.38, 0, 0] })); b(.072, { p: [0, .76, .22], s: [.95, .95, 1.15] });
  L.push(pieza(cil(.022, .046, .17, 14), { c: NEGRO, p: [0, .738, .335], r: [Math.PI / 2 + .10, 0, 0] }));
  for (const s of [-1, 1]) {
    L.push(pieza(new T.ConeGeometry(.034, .20, 10), { c: NEGRO, p: [s * .042, .895, .185], s: [1, 1, .55], r: [-.10, 0, -s * .10] }), pieza(bola(.011, 1), { c: [2.4, 1.6, .6], e: 1.2, p: [s * .043, .775, .285] }));
    L.push(pieza(cil(.026, .030, .36, 10), { c: NEGRO, p: [s * .062, .372, .27], r: [Math.PI / 2, 0, 0] }));
  }
  L.push(pieza(toro(.074, .016, 28), { c: ORO, m: 1, p: [0, .60, .150], r: [Math.PI / 2 + .38, 0, 0] }), pieza(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .47, -.40], [0, .40, -.45], [0, .22, -.44], [0, .12, -.45]].map(v => new T.Vector3(...v))), 14, .024, 8), { c: NEGRO }));
  return L;
}

function sala() {
  const L = [pieza(caja(16, .06, 10), { c: [.30, .22, .19], p: [0, -.03, 1.2] })];
  for (let i = 0; i < 20; i++) L.push(pieza(caja(16, .006, .010), { c: [.09, .06, .07], p: [0, .002, 4.2 - i * .42] }));
  for (let i = -9; i < 10; i++) L.push(pieza(caja(.010, .006, 9), { c: [.09, .06, .07], p: [i * .54, .002, .9] }));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push(...mueve(papiro(2.7, .17), { p: [s * 1.42, 0, -.55 - i * .85] }));
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 1; i < 4; i += 2) L.push(...mueve(papiro(2.7, .17), { p: [s * (2.35 + j * .95), 0, -.55 - i * .85] }));
  for (const s of [-1, 1]) L.push(pieza(caja(.42, .20, 4.4), { c: ARENA, p: [s * 1.42, 3.05, -1.7] }));
  // la pared del fondo con el disco del sol alado
  L.push(pieza(caja(16, 3.4, .1), { c: [.50, .36, .25], p: [0, 1.7, -3.55] }));
  L.push(pieza(cil(.15, .15, .05, 40), { c: [2.2, .75, .22], e: .9, p: [0, 2.52, -3.46], r: [Math.PI / 2, 0, 0] }), pieza(toro(.16, .018, 48), { c: ORO, m: 1, p: [0, 2.52, -3.45] }));
  for (const s of [-1, 1]) for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { const l = .20 - f * .035; L.push(pieza(caja(.052, l, .02), { c: f === 0 ? AZUL : f === 1 ? VERDE : ORO, m: f === 2 ? 1 : 0, p: [s * (.20 + i * .062 + f * .0), 2.60 - f * .015 - i * .008 - l * .5 + (2 - f) * -.045, -3.46 + f * .008], r: [0, 0, s * (.05 + i * .035)] })); }
  for (const s of [-1, 1]) L.push(...mueve(chacal(), { p: [s * .40, 0, -1.05], r: [0, s * .50, 0], s: 1.02 }));
  // los braseros
  for (const s of [-1, 1]) { L.push(pieza(cil(.022, .05, .62, 16), { c: ORO, m: 1, p: [s * .98, .31, .10] }), pieza(cil(.13, .05, .11, 28), { c: ORO, m: 1, p: [s * .98, .66, .10] }), pieza(toro(.13, .012, 36), { c: ORO, m: 1, p: [s * .98, .715, .10], r: [Math.PI / 2, 0, 0] }), pieza(cil(.118, .118, .02, 24), { c: [2, .7, .16], e: 1.5, p: [s * .98, .712, .10] })); }
  return junta(L);
}

// el pie de la balanza: gradas, fuste con flor de loto y el eje
function pie() {
  const L = [0, 1, 2].map(i => pieza(caja(.86 - i * .17, .055, .56 - i * .12), { c: i === 1 ? AZUL : [.13, .11, .15], p: [0, .0275 + i * .055, 0] }));
  for (let i = 0; i < 9; i++) L.push(pieza(caja(.055, .030, .01), { c: ORO, m: 1, p: [-.30 + i * .075, .082, .222] }));
  L.push(pieza(torno([[.085, 0], [.060, .05], [.034, .12], [.030, .60], [.034, 1.02], [.030, 1.05]], 28), { c: ORO, m: 1, p: [0, .165, 0] }));
  for (const y of [.36, .62, .92, 1.12]) L.push(pieza(toro(.036, .010, 28), { c: ORO, m: 1, p: [0, y, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.037, .037, .035, 24), { c: AZUL, p: [0, y + .028, 0] }));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; L.push(pieza(new T.ConeGeometry(.022, .15, 6), { c: i % 2 ? ORO : [.16, .42, .72], m: i % 2, p: [Math.cos(a) * .058, 1.255, Math.sin(a) * .058], r: [Math.sin(a) * .32, 0, -Math.cos(a) * .32], s: [1, 1, .5] })); }
  L.push(pieza(cil(.045, .03, .05, 24), { c: ORO, m: 1, p: [0, 1.32, 0] }), pieza(caja(.024, .20, .05), { c: ORO, m: 1, p: [0, 1.40, -.050] }), pieza(bola(.034, 2), { c: ORO, m: 1, p: [0, 1.53, -.05] }));
  return junta(L);
}
function cruz() {
  const L = [pieza(cil(.022, .022, BRAZO * 2, 20), { c: ORO, m: 1, r: [0, 0, Math.PI / 2] }), pieza(bola(.052, 3), { c: ORO, m: 1 }), pieza(toro(.060, .012, 32), { c: [.16, .42, .72], p: [0, 0, .01] })];
  for (const s of [-1, 1]) {
    for (const x of [.14, .30, .46]) L.push(pieza(toro(.026, .008, 24), { c: ORO, m: 1, p: [s * x, 0, 0], r: [0, Math.PI / 2, 0] }));
    L.push(pieza(torno([[.022, 0], [.030, .03], [.060, .09], [.056, .092], [0, .08]], 24), { c: [.10, .42, .34], p: [s * BRAZO, 0, 0], r: [0, 0, -s * Math.PI / 2] }), pieza(toro(.018, .006, 18), { c: ORO, m: 1, p: [s * BRAZO, -.032, 0] }));
  }
  L.push(pieza(new T.ConeGeometry(.016, .26, 10), { c: ORO, m: 1, p: [0, -.16, .03], r: [Math.PI, 0, 0] }));
  return junta(L);
}
function plato() {
  const L = [pieza(torno([[0, -.055], [.12, -.045], [.205, -.012], [.232, .022], [.240, .020], [.212, -.022], [.12, -.060], [0, -.070]], 48), { c: ORO, m: 1, p: [0, -CADENA, 0] }), pieza(toro(.236, .010, 56), { c: ORO, m: 1, p: [0, -CADENA + .021, 0], r: [Math.PI / 2, 0, 0] })];
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, X = Math.cos(a) * .232, Z = Math.sin(a) * .232, l = Math.hypot(.232, CADENA - .06); const g = cil(.0048, .0048, l, 6), v = new T.Vector3(X, -CADENA + .06, Z).normalize(), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), v)); L.push(pieza(g, { c: ORO, m: 1, p: [X / 2, (-CADENA + .02 - .04) / 2, Z / 2], r: [q.x, q.y, q.z] })); }
  L.push(pieza(bola(.018, 2), { c: ORO, m: 1, p: [0, -.04, 0] })); return junta(L);
}
// el corazón: la vasija con asas con que se lo escribía, en cornalina
function corazon() {
  const C = [.62, .085, .035], L = [pieza(torno([[0, 0], [.055, .008], [.098, .05], [.118, .105], [.108, .155], [.070, .190], [.052, .205], [.060, .235], [.072, .250], [.050, .252], [0, .240]], 40), { c: C, e: .34 })];
  for (const s of [-1, 1]) L.push(pieza(bola(.036, 2), { c: C, e: .34, p: [s * .118, .145, 0], s: [1, 1.1, .8] }));
  L.push(pieza(toro(.058, .010, 32), { c: ORO, m: 1, p: [0, .206, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.066, .008, 32), { c: ORO, m: 1, p: [0, .248, 0], r: [Math.PI / 2, 0, 0] })); return junta(L);
}
// la pluma de avestruz, parada, con la punta que se dobla
function pluma() {
  const L = [], n = 46, B = [.80, .74, .62], eje = t => [Math.pow(t, 3.2) * .10, t * .46]; for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const t = .10 + i / n * .88, [x, y] = eje(t), w = .082 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62) * (t > .9 ? .8 : 1), a = .42 + t * .34 + (t > .8 ? (t - .8) * 2.4 : 0);
    L.push(pieza(caja(w, .0125, .006), { c: B.map(q => q * (i % 2 ? 1 : .80)), e: .22, p: [x + s * w * .46 * Math.cos(a), y + w * .46 * Math.sin(a) * (s > 0 && t > .8 ? .3 : 1), Math.sin(i * 1.7) * .004], r: [0, s * .22, s * a] }));
  }
  for (let i = 0; i < 16; i++) { const [x, y] = eje(i / 16), [u, v] = eje((i + 1) / 16); L.push(pieza(cil(.0045, .0055, Math.hypot(u - x, v - y) * 1.1, 6), { c: [.92, .74, .42], e: .2, p: [(x + u) / 2, (y + v) / 2, .004], r: [0, 0, -Math.atan2(u - x, v - y)] })); }
  return junta(L);
}
function piedra(s) { const g = bola(.056, 3), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = new T.Vector3().fromBufferAttribute(P, i), k = 1 + .34 * ruido(v.x * 22 + s * 9, v.y * 22, v.z * 22) + .12 * ruido(v.x * 60, v.y * 60 + s, v.z * 60); P.setXYZ(i, v.x * k, v.y * k * .86, v.z * k); } g.computeVertexNormals(); return junta([pieza(g, { c: [.15, .12, .17] })]); }

// signos sueltos para la pared, dibujados a mano sobre un lienzo
function signos() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round';
  const S = ['M20 34V58M8 38H32M20 34C8 22 11 6 20 6S32 22 20 34', 'M4 28Q20 10 36 28Q20 40 4 28M20 19a7 7 0 1 0 .1 0M14 37L10 54M24 37Q28 52 38 48', 'M4 20l5-7 5 7 5-7 5 7 5-7 5 7M4 34l5-7 5 7 5-7 5 7 5-7 5 7M4 48l5-7 5 7 5-7 5 7 5-7 5 7', 'M20 14a14 14 0 1 0 .1 0M20 26a3 3 0 1 0 .1 0', 'M14 58C10 36 12 10 24 6C34 6 34 16 27 18C31 34 24 48 18 58Z', 'M6 50H36M10 50V34C10 22 22 16 26 8L32 12L28 18C32 30 26 40 14 40M18 50V40', 'M20 4V60M12 12H28M12 19H28M12 26H28M12 33H28', 'M5 30C14 10 30 14 35 26C28 22 24 26 26 34C18 44 8 42 5 30M14 42V56M22 40V56', 'M4 46H36V34C36 24 26 24 26 34H14C14 24 4 24 4 34Z', 'M20 6L34 56H6Z', 'M8 8V56M8 8H30Q36 20 30 28H8', 'M4 40Q20 62 36 40M4 40H36M20 40V8M20 12L32 32H20'].map(d => new Path2D(d)), r = azar(5);
  for (let x = 0; x < 9; x++) { const X = x * 57 + 6; g.globalAlpha = .55; g.fillRect(X - 6, 0, 2, 1024); let y = 14, ant = -1; while (y < 960) { let k; do k = Math.floor(r() * S.length); while (k === ant); ant = k; g.globalAlpha = .55 + r() * .45; g.save(); g.translate(X, y); g.stroke(S[k]); g.restore(); y += 70; } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t;
}

class Sala extends Base {
  constructor(M) {
    super(M); const { esc, s, tl } = this; Object.assign(s, { vin: .46, brillo: .62, croma: .0010 }); this.luzC = [1.7, 1.05, .5]; this.luzD = [0, .4, .7]; this.flashC = [1, .92, .74]; this.zona = () => null; this.k = 0; this.a = 0; this.va = 0; this.peso = 0; this.claro = 0; this.claroM = 0; this.cola = [];
    this.fondo = new Fondo(F_FONDO, { uK: { value: 0 } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    const g = this.g = new T.Group; esc.add(g); const u = this.u = { uLp: { value: new T.Vector3(0, 1.1, .75) }, uLc: { value: new T.Vector3(1.9, 1.10, .52) }, uK: { value: 0 }, uEsc: { value: 1 }, uFx: { value: 0 }, uLuna: { value: .30 } }, mat = materialPiedra(u), cerca = materialPiedra({ ...u, uLuna: { value: .85 } });
    const simple = [malla(sala(), mat), malla(pie(), cerca)]; g.add(...simple);
    // la sala preparada en el taller trae seis pebeteros más, que alumbran las columnas del fondo
    this.relevo = new Relevo('sala', l => { quita(...simple); g.add(mallaLugar(l, { uK: u.uK, uFx: u.uFx }, { max: 8, noche: 1.5, fin: 2.6 })); for (const x of [-1, 1]) for (const [X, z] of [[2.0, -1.40], [3.9, -.35], [5.4, -1.8]]) this.fuegos.push(this.fuego(x * X, .945, z)); });
    const w = new T.Mesh(new T.PlaneGeometry(3.0, 2.1), new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D t,uN;uniform float uK,uT;void main(){float a=texture2D(t,vUv).r;float n=texture2D(uN,vUv*.5+vec2(uT*.006,-uT*.012)).r;float o=exp(-pow(abs(vUv.y-fract(uT*.05)*1.6+.3)*5.,2.));gl_FragColor=vec4(vec3(1.5,.86,.32)*a*uK*(.16+.42*n*n+.75*o),0.);}', uniforms: { t: { value: signos() }, uN: G.uN, uT: G.uT, uK: { value: 0 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor })); w.position.set(0, 1.15, -3.48); w.renderOrder = 3; g.add(w); this.pared = w.material.uniforms;
    // la cruz y los dos platos, que siempre cuelgan derechos
    this.cruz = malla(cruz(), cerca); this.cruz.position.set(0, EJE, 0); g.add(this.cruz); const pl = plato(); this.platos = [-1, 1].map(() => { const q = new T.Group; q.add(malla(pl, cerca)); g.add(q); return q; });
    this.uCor = { ...u, uK: { value: 1 }, uLuna: { value: .7 }, uLp: { value: new T.Vector3(.1, .30, .32) }, uLc: { value: new T.Vector3(1.0, .42, .24) } }; this.cor = malla(corazon(), materialPiedra(this.uCor)); this.cor.position.y = -CADENA - .040; this.halo = resplandor([1.8, .42, .18], .95); this.halo.position.y = -CADENA + .10; this.platos[0].add(this.cor, this.halo);
    this.plu = new T.Group; const uP = { ...u, uK: { value: .55 }, uLuna: { value: .8 }, uLp: { value: new T.Vector3(0, .25, .40) }, uLc: { value: new T.Vector3(.75, .75, .8) } }; this.plu.add(malla(pluma(), materialPiedra(uP))); this.plu.position.y = -CADENA - .05; this.haloP = resplandor([.75, .85, 1.25], 1.1); this.haloP.position.y = -CADENA + .2; this.platos[1].add(this.plu, this.haloP);
    this.piedras = Array.from({ length: PIEDRAS }, (_, i) => { const m = malla(piedra(i + 1), cerca), a = i * 2.4 + .9; m.visible = false; m.userData = { x: Math.cos(a) * .150, z: Math.sin(a) * .125 + .02, y: -CADENA + .035 + (i > 3 ? .06 : 0), t: -1, s: -1, r: i }; this.platos[0].add(m); return m; });
    // fuegos, polvo dorado, humo del incienso
    this.fuego = (x, y, z) => { const f = fuego([2.6, .95, .28], .34, .52), h = resplandor([2.0, .95, .40], 1.7); f.position.set(x, y, z); h.position.set(x, y + .16, z); g.add(f, h); return { f, h }; }; this.fuegos = [-1, 1].map(q => this.fuego(q * .98, .70, .10));
    this.rayo = rayo([1.25, .85, .42], 2.0, 3.2); this.rayo.rotation.z = Math.PI; this.rayo.position.set(0, .05, -.4); g.add(this.rayo);
    g.add(this.motas = new Particulas({ tipo: 'polvo', n: 130, semilla: 12, orden: 22, gen: r => ({ p: [(r() - .5) * 2.6, r() * 2.6, (r() - .6) * 2.4], v: [(r() - .5) * .05, .015 + r() * .05, 0], t0: -r() * 11, vida: 11, tam: .004 + r() * .008 }), arr: .01, bucle: 11, turb: .35, c0: [1.6, 1.05, .42], c1: [1.1, .7, .5] }));
    g.add(this.humo = new Humo({ n: 22, semilla: 6, orden: 5, prof: true, nace: false, gen: r => ({ p: [(r() - .5) * 2.4, 0, -2.6 + r() * .8], v: [(r() - .5) * .10, .10 + r() * .14, 0], t0: -r() * 14, vida: 14, tam: .5 + r() * .7 }), arr: .03, bucle: 14, turb: .4, c0: [.07, .038, .030], c1: [.32, .19, .11], foco: [0, .9, -1.6], focoC: [.55, .30, .12], radio: 1.4, k: .26 }));
    for (const q of [-1, 1]) g.add(new Particulas({ tipo: 'brasa', n: 26, semilla: 3 + q, orden: 21, gen: r => ({ p: [q * .98 + (r() - .5) * .16, .72, .10 + (r() - .5) * .16], v: [(r() - .5) * .12, .22 + r() * .34, (r() - .5) * .1], t0: -r() * 4, vida: 2 + r() * 2, tam: .005 + r() * .008 }), arr: .1, bucle: 4, turb: .3, c0: [3, 1.5, .5], c1: [2, .5, .3] }));
    // la frase, que sube como una luz hasta el corazón, y lo que hace al llegar
    this.frase = resplandor([2.4, 1.7, .8], .55); this.frase.visible = false; g.add(this.frase);
    const golpe = (tipo, c0, c1, n, gen, o) => { const p = new Particulas({ reloj: true, tipo, n, gen, c0, c1, orden: 24, ...o }); this.platos[0].add(p); return { p, t: -99 }; };
    this.oro = golpe('brasa', [3, 2.1, .8], [1.8, 1.1, .5], 90, r => { const a = r() * TAU, v = .15 + r() * .5; return { p: [Math.cos(a) * .10, -CADENA + .10 + r() * .1, Math.sin(a) * .10], v: [Math.cos(a) * v * .6, .25 + r() * .6, Math.sin(a) * v * .6], t0: r() * .15, vida: .9 + r() * 1.3, tam: .006 + r() * .012 }; }, { arr: 1.4, turb: .5 });
    this.polvo = golpe('chispa', [.95, .70, .55], [.35, .22, .30], 60, r => { const a = r() * TAU, v = .3 + r() * .7; return { p: [Math.cos(a) * .13, -CADENA + .03, Math.sin(a) * .13], v: [Math.cos(a) * v, .3 + r() * .7, Math.sin(a) * v], t0: 0, vida: .35 + r() * .5, tam: .005 + r() * .009 }; }, { arr: 2.5, grav: [0, -2.2, 0], estira: .02 });
    this.anillo = new Anillo([2.2, 1.5, .6], { piso: true, tam: 1.0 }); this.anillo.position.y = -CADENA + .02; this.platos[0].add(this.anillo); this.aT = -99;
  }
  // quieta, alcanza con la mitad de los cuadros
  get activa() { return !!this.viaje || this.k < .97 || (this.tA ?? 0) < (this.hasta ?? 0); }
  alLiviano() { [this.humo, this.motas].forEach(h => { h.visible = false; }); }
  alMedir() {
    const { M } = this, c = M.cam, z = this.zona() ?? { x: M.w / 2, y: M.h * .4, ancho: M.w, alto: M.h * .6 }, tg = Math.tan(c.fov * Math.PI / 360);
    // entra la balanza completa: 1,95 de ancho por 1,85 de alto
    this.d = Math.max(1.90 / (2 * tg) * M.h / z.alto, 2.0 / (2 * tg) * M.h / z.ancho); c.setViewOffset(M.w, M.h, M.w / 2 - z.x, M.h / 2 - z.y, M.w, M.h);
  }
  cada(t) {
    const { M, u } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t; const kS = this.relevo.paso(dt, this.k); if (!this.relevo.espera) this.k += (1 - this.k) * (q ? 1 - Math.exp(-dt * 2.2) : 1); this.claro += (this.claroM - this.claro) * (1 - Math.exp(-dt * 2.2));
    const d = this.d * (1 + (1 - this.k) * .22), n = Math.sin(t * 61) * Math.max(0, this.s.temblor) * .012; c.position.set(M.incl.x * .30 * q + n, 1.02 + M.incl.y * .14 * q, d); c.lookAt(M.incl.x * .04 * q, .86, 0); c.updateMatrixWorld();
    // la cruz: resorte con amortiguación, que se pasa un poco y vuelve
    const meta = Math.min(.36, this.peso * .095) - .0; this.va += ((meta - this.a) * 26 - this.va * 2.1) * dt; this.a += this.va * dt; if (!q) { this.a = meta; this.va = 0; }
    const A = this.a + Math.sin(t * .9) * .006 * q; this.cruz.rotation.z = A; this.platos.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(Math.cos(A) * BRAZO * s, EJE + Math.sin(A) * BRAZO * s - .035, 0); p.rotation.z = -this.va * .10 * q; p.rotation.y = Math.sin(t * .4 + i * 2) * .05 * q; });
    const la = q ? 1 + .06 * Math.sin(t * 8.7) + .05 * Math.sin(t * 13.9 + 1) : 1, lat = Math.pow(.5 + .5 * Math.sin(t * 2.5), 6), osc = Math.min(1, this.peso / 4);
    u.uK.value = (1.15 + this.claro * .75) * la; u.uFx.value = this.k * kS; this.pared.uK.value = this.k * (.50 + this.claro * 1.1); this.uCor.uK.value = 1.05 - osc * .55 + lat * .35; this.halo.material.uniforms.uK.value = (.26 + lat * .16) * (1 - osc * .65) * this.k; this.haloP.material.uniforms.uK.value = (.20 + this.claro * .30) * this.k;
    this.plu.rotation.set(0, Math.sin(t * .7) * .22 * q, Math.sin(t * 1.1) * .03 * q); this.cor.scale.setScalar(1 + lat * .022 * q);
    for (const { f, h } of this.fuegos) { f.material.uniforms.uK.value = .85 * la * this.k; h.material.uniforms.uK.value = .36 * la * this.k; } this.rayo.material.uniforms.uK.value = (.05 + this.claro * .26) * this.k;
    // las piedras caen al plato o se deshacen
    for (const m of this.piedras) { const o = m.userData; if (o.t < 0) { m.visible = false; continue; } const e = t - o.t, b = Math.min(1, e / .36), sale = o.s >= 0 ? Math.min(1, (t - o.s) / .5) : 0; m.visible = sale < 1; const y = e < .36 ? (1 - b * b) * 1.0 : Math.abs(Math.sin((e - .36) * 13)) * .045 * Math.exp(-(e - .36) * 7); m.position.set(o.x, o.y + y * q + sale * .16, o.z); m.rotation.set(o.r + (1 - b) * 5, o.r * 2.1, o.r + (1 - b) * 3); m.scale.setScalar(Math.max(.001, 1 - sale)); if (sale >= 1) o.t = o.s = -1; }
    for (const x of [this.oro, this.polvo]) { x.p.u.uT.value = t - x.t; x.p.visible = t - x.t < 3; } this.anillo.pone(Math.min(1, Math.max(0, (t - this.aT) / .8)));
    // la frase en camino
    if (this.viaje) { const v = this.viaje, x = Math.min(1, (t - v.t) / .62), e = 1 - (1 - x) ** 2, P = this.platos[0].position; this.frase.visible = x < 1; this.frase.position.set(P.x * e, .0 + (P.y - CADENA + .35 - 0) * e + Math.sin(x * Math.PI) * .22, .55 * (1 - e) + .05); this.frase.material.uniforms.uK.value = .9 * Math.sin(Math.min(1, x * 1.2 + .15) * Math.PI * .5); if (x >= 1) { this.viaje = null; v.f(); } }
    this.s.temblor *= Math.exp(-dt * 5); this.fondo.u.uK.value = this.k * (1 + this.claro * .5); this.fondo.prepara(M);
  }
}

/* Arranca la sala en `lienzo` y devuelve con qué manejarla. */
export async function abrirSala(lienzo) {
  const v = await vivir(lienzo, M => new Sala(M), { inclina: true }), { M, E } = v;
  const manda = f => { if (M.reducido) { f(); return Promise.resolve(); } return new Promise(ok => { E.viaje = { t: v.t, f: () => { f(); ok(); } }; }); };
  const manejo = {
    alCortarse(f) { v.alCortarse(() => { const x = E.viaje; f(); x?.f(); }); },
    // dónde entra la balanza: centro (x, y), ancho y alto en píxeles
    zona(f) { E.zona = f; E.alMedir(); },
    // corazón nuevo: sin piedras
    vacia() { E.piedras.forEach(m => { if (m.userData.t >= 0) m.userData.s = v.t; }); E.peso = 0; E.claroM = 0; },
    // la frase es verdad: sube y se vuelve oro
    verdad() { return manda(() => { E.oro.t = E.aT = v.t; E.va += .16; }); },
    // la frase pesa: cae una piedra
    pesa(alCaer) { return manda(() => { const m = E.piedras.find(x => x.userData.t < 0); if (m) { m.userData.t = v.t; m.userData.s = -1; } setTimeout(() => { E.polvo.t = v.t; E.peso++; E.va += .5; E.s.temblor = 1; alCaer?.(); }, M.reducido ? 0 : 350); }); },
    // lo reparado deja de pesar
    alivia() { return manda(() => { const m = E.piedras.findLast(x => x.userData.t >= 0 && x.userData.s < 0); if (m) { m.userData.s = v.t; E.peso = Math.max(0, E.peso - 1); } E.oro.t = E.aT = v.t; E.va -= .5; }); },
    // la balanza duda: se sacude y no cambia nada
    duda() { E.va += 1.1; E.s.temblor = .5; },
    // la sala se enciende al terminar
    luz(si) { E.claroM = si ? 1 : 0; },
    prueba: v,
  };
  // cada orden despierta la escena por unos segundos
  for (const [k, f] of Object.entries(manejo)) if (typeof f === 'function') manejo[k] = (...a) => { E.hasta = v.t + 3; return f(...a); };
  if (M.liviano) E.alLiviano();
  return manejo;
}
