# Lo común del taller: materiales, mallas, despliegue y cálculo de sombras y luz. Lo usan isla.py y lugar.py. Ver README.md
import bpy, bmesh, json, sys, math, random, os, time
import numpy as np
from mathutils import Vector, noise, Matrix
AQUI = os.getcwd()  # la carpeta de trabajo
ID, MODO = sys.argv[1], sys.argv[2]
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 48
rnd = random.Random(sum(map(ord, ID)))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 3
S.cycles.sample_clamp_indirect = 4; S.view_settings.view_transform = 'Standard'
a_b = lambda x, y, z: (x, -z, y)          # del juego (Y arriba) a Blender (Z arriba)

# ---------- materiales ----------
class Nodos:
    def __init__(s, nombre):
        s.m = bpy.data.materials.new(nombre); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
    def n(s, tipo, e=None, **k):
        q = s.t.nodes.new('ShaderNode' + tipo)
        for a, b in k.items(): setattr(q, a, b)
        for a, b in (e or {}).items(): s.pon(q.inputs[a], b)
        return q
    def pon(s, ent, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, ent)
        else: ent.default_value = (*v, 1) if isinstance(v, (tuple, list)) and len(v) == 3 and ent.type == 'RGBA' else v
    def mat(s, op, a, b=0, c=None):
        q = s.t.nodes.new('ShaderNodeMath'); q.operation = op; s.pon(q.inputs[0], a); s.pon(q.inputs[1], b)
        if c is not None: s.pon(q.inputs[2], c)
        return q.outputs[0]
    def rampa(s, v, a, b, x=0, y=1): return s.n('MapRange', {0: v, 1: a, 2: b, 3: x, 4: y}, interpolation_type='SMOOTHSTEP').outputs[0]
    def mezcla(s, k, a, b, modo='MIX'):
        q = s.t.nodes.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = modo; s.pon(q.inputs[0], k); s.pon(q.inputs[6], a); s.pon(q.inputs[7], b); return q.outputs[2]
    def ruido(s, esc, det=5, dis=0, rug=.55, vec=None):
        e = {'Scale': esc, 'Detail': det, 'Distortion': dis, 'Roughness': rug, 'Vector': vec or s.pos()}; return s.n('TexNoise', e).outputs[0]
    def pos(s):
        if not hasattr(s, '_p'): s._p = s.n('TexCoord').outputs['Object']
        return s._p
    def xyz(s): q = s.n('SeparateXYZ', {0: s.pos()}); return q.outputs
    def ao(s, d=.06): return s.n('AmbientOcclusion', {'Distance': d}, samples=6).outputs['AO']
    def cierra(s, color, alto=None, fuerza=.5, dist=.02, brillo=0):
        d = s.n('BsdfDiffuse', {'Color': color, 'Roughness': .6})
        if alto is not None: s.t.links.new(s.n('Bump', {'Height': alto, 'Strength': fuerza, 'Distance': dist}).outputs[0], d.inputs['Normal'])
        o = s.n('OutputMaterial'); f = d
        if brillo:
            g = s.n('BsdfGlossy', {'Color': (1, 1, 1), 'Roughness': brillo}); [s.t.links.new(l.from_socket, g.inputs['Normal']) for l in list(d.inputs['Normal'].links)]
            f = s.n('MixShader', {0: s.n('Fresnel', {'IOR': 1.55}).outputs[0]}); s.t.links.new(d.outputs[0], f.inputs[1]); s.t.links.new(g.outputs[0], f.inputs[2])
        s.t.links.new(f.outputs[0], o.inputs[0]); s.color = color; s.salida = o; s.bsdf = d; return s.m

MATS = {}; INFO = {}
def material(clase, c):
    k = (clase, tuple(round(x, 3) for x in c))
    if k in MATS: return MATS[k]
    N = Nodos(clase); P = N.xyz(); emis = 0
    if clase in ('marmol', 'junta', 'marmolG'):      # marmolG: para piezas de varios metros
        gr = 2.6 if clase == 'marmolG' else 1; g = N.ruido(3.2 / gr, 6, .4); v = N.ruido(5 / gr, 7, 1.6); f = N.ruido(42 / gr, 4); m = N.ruido(14 / gr, 6, .3)
        col = N.mezcla(N.rampa(g, .35, .68), tuple(x * .66 for x in c), tuple(min(1, x * 1.16) for x in c))
        col = N.mezcla(N.rampa(m, .52, .72, 0, .55), col, (c[0] * .62, c[1] * .54, c[2] * .50))        # manchas del tiempo
        veta = N.mat('ABSOLUTE', N.mat('SUBTRACT', v, .5)); col = N.mezcla(N.rampa(veta, .022, .0, 0, .55), col, (c[0] * .40, c[1] * .40, c[2] * .52))
        ao = N.ao(.05); col = N.mezcla(N.rampa(ao, .85, .35, 0, .75), col, (c[0] * .26, c[1] * .22, c[2] * .24))
        verdin = N.mat('MULTIPLY', N.rampa(P[2], .22, .0), N.rampa(N.ruido(9, 5), .50, .66)); col = N.mezcla(N.mat('MULTIPLY', verdin, .75), col, (.10, .15, .06))
        pozo = N.rampa(N.ruido(24, 3), .36, .26); alto = N.mat('SUBTRACT', N.mat('ADD', N.mat('MULTIPLY', f, .35), N.mat('MULTIPLY', m, .7)), N.mat('MULTIPLY', pozo, .8))
        if clase == 'junta':       # bloques: juntas en abanico, corridas en cada escalón
            an = N.mat('DIVIDE', N.mat('ARCTAN2', P[1], P[0]), 6.28318); fila = N.mat('FLOOR', N.mat('DIVIDE', P[2], .05)); u = N.mat('FRACT', N.mat('ADD', N.mat('MULTIPLY', an, 18), N.mat('MULTIPLY', fila, .5)))
            r = N.mat('SQRT', N.mat('ADD', N.mat('MULTIPLY', P[0], P[0]), N.mat('MULTIPLY', P[1], P[1]))); d = N.mat('MULTIPLY', N.mat('ABSOLUTE', N.mat('SUBTRACT', u, .5)), N.mat('MULTIPLY', r, .349)); raya = N.rampa(d, .0065, .002)
            aro = N.mat('ABSOLUTE', N.mat('SUBTRACT', N.mat('FRACT', N.mat('ADD', N.mat('DIVIDE', r, .26), .15)), .5)); raya = N.mat('MAXIMUM', raya, N.mat('MULTIPLY', N.rampa(aro, .020, .008), N.rampa(r, .10, .16)))
            col = N.mezcla(N.mat('MULTIPLY', raya, .8), col, tuple(x * .16 for x in c)); alto = N.mat('SUBTRACT', alto, N.mat('MULTIPLY', raya, 2.2))
        N.cierra(col, alto, .55, .012)
    elif clase in ('sillar', 'losa', 'muro', 'losa2'):              # pared de bloques, o piso de losas pulidas
        piso = clase.startswith('losa'); grande = clase in ('muro', 'losa2'); v = N.n('CombineXYZ', {'sillar': {0: P[1], 1: P[2]}, 'muro': {0: P[0], 1: P[2]}}.get(clase, {0: P[1], 1: P[0]})).outputs[0]; an, al = {'sillar': (.62, .30), 'losa': (.78, .467), 'muro': (1.65, .87), 'losa2': (1.5, 1.12)}[clase]; clase = 'losa' if piso else 'sillar'; gr = 2.4 if grande else 1
        def bloques(a, b, junta): q = N.n('TexBrick', {'Vector': v, 'Color1': (a,) * 3, 'Color2': (b,) * 3, 'Mortar': (0, 0, 0), 'Scale': 1, 'Mortar Size': junta * gr, 'Mortar Smooth': .3, 'Brick Width': an, 'Row Height': al}, offset=.5); return q
        q = bloques(*((.62, 1.12, .0045) if clase == 'sillar' else (.45, 1.30, .0075))); g = N.ruido(2.6 / gr, 7, .6); veta = N.mat('ABSOLUTE', N.mat('SUBTRACT', N.ruido(2.3 / gr, 8, 2.2), .5)); m = N.ruido(13 / gr, 6, .4); f = N.ruido(60 / gr, 4)
        col = N.mezcla(N.rampa(g, .32, .70), tuple(x * .62 for x in c), tuple(min(1, x * 1.2) for x in c)); col = N.mezcla(N.rampa(veta, .016, .0, 0, .45 if clase == 'losa' else .35), col, (c[0] * 1.7, c[1] * 1.6, c[2] * 1.6) if clase == 'losa' else tuple(x * .45 for x in c))
        col = N.mezcla(1, col, q.outputs['Color'], 'MULTIPLY'); col = N.mezcla(N.rampa(q.outputs['Fac'], .2, .8, 0, .9), col, tuple(x * .10 for x in c)); col = N.mezcla(N.rampa(N.ao(.10), .85, .3, 0, .7), col, tuple(x * .15 for x in c))
        N.cierra(col, N.mat('SUBTRACT', N.mat('ADD', N.mat('MULTIPLY', m, .8 if clase == 'sillar' else .10), N.mat('MULTIPLY', f, .3 if clase == 'sillar' else .02)), N.mat('MULTIPLY', q.outputs['Fac'], 2.0 if clase == 'sillar' else .5)), .6, .010 * gr, brillo=.26 if clase == 'losa' else 0)
    elif clase == 'signos':                        # arenisca con signos tallados y restos de pintura (signos.png; los signos no dicen nada)
        im = N.n('TexImage', {'Vector': N.n('CombineXYZ', {0: N.n('Attribute', attribute_name='u').outputs['Fac'], 1: N.n('Attribute', attribute_name='v').outputs['Fac']}).outputs[0]}); im.image = bpy.data.images.load(f'{AQUI}/signos.png'); im.image.colorspace_settings.name = 'Non-Color'; s_ = N.rampa(im.outputs[0], .15, .6)
        g = N.ruido(3.2, 7, .5); m = N.ruido(15, 6, .4); f = N.ruido(70, 4); hil = N.ruido(1, 5, .3, vec=N.n('Mapping', {0: N.pos(), 3: (1.2, 1.2, 9)}).outputs[0]); gasta = N.rampa(N.ruido(2.4, 6, .4), .38, .60)
        col = N.mezcla(N.rampa(g, .30, .70), tuple(x * .66 for x in c), tuple(min(1, x * 1.22) for x in c)); col = N.mezcla(N.rampa(hil, .5, .72, 0, .45), col, tuple(x * .6 for x in c)); pint = N.mezcla(N.rampa(N.ruido(1.7, 2), .45, .55), (.10, .26, .42), (.50, .14, .07))
        col = N.mezcla(N.mat('MULTIPLY', s_, .85), col, N.mezcla(gasta, tuple(x * .22 for x in c), pint)); col = N.mezcla(N.rampa(N.ao(.05), .85, .35, 0, .7), col, tuple(x * .2 for x in c)); N.cierra(col, N.mat('SUBTRACT', N.mat('ADD', N.mat('MULTIPLY', m, .7), N.mat('MULTIPLY', f, .3)), N.mat('MULTIPLY', s_, 1.6)), .7, .011)
    elif clase == 'tallada':                       # piedra volcánica con dibujos tallados y restos de turquesa (tallas.png: rojo, lo hundido; verde, lo pintado)
        im = N.n('TexImage', {'Vector': N.n('CombineXYZ', {0: N.n('Attribute', attribute_name='u').outputs['Fac'], 1: N.n('Attribute', attribute_name='v').outputs['Fac']}).outputs[0]}); im.image = bpy.data.images.load(f'{AQUI}/tallas.png', check_existing=True); im.image.colorspace_settings.name = 'Non-Color'; q = N.n('SeparateColor', {0: im.outputs[0]}).outputs
        g = N.ruido(2.2, 7, .5); m = N.ruido(9, 6, .4); f = N.ruido(46, 4); poro = N.rampa(N.ruido(30, 3), .37, .28); gr = N.n('TexVoronoi', {'Scale': 2.1, 'Vector': N.n('VectorMath', {0: N.pos(), 1: N.n('VectorMath', {0: N.n('TexNoise', {'Scale': 3.1, 'Detail': 6, 'Vector': N.pos()}).outputs[1], 1: (.5, .5, .5)}, operation='MULTIPLY').outputs[0]}).outputs[0]}, feature='DISTANCE_TO_EDGE').outputs[0]
        grieta = N.mat('MULTIPLY', N.rampa(gr, .016, .0), N.rampa(N.ruido(1.3, 3), .50, .62)); hondo = N.rampa(q[0], .2, .7); gasta = N.rampa(N.ruido(5, 6, .5), .34, .56)
        col = N.mezcla(N.rampa(g, .30, .70), tuple(x * .62 for x in c), tuple(min(1, x * 1.25) for x in c)); col = N.mezcla(N.rampa(m, .54, .72, 0, .5), col, (c[0] * 1.35, c[1] * 1.15, c[2] * .85))
        col = N.mezcla(N.mat('MULTIPLY', hondo, .72), col, tuple(x * .22 for x in c)); col = N.mezcla(N.mat('MULTIPLY', N.rampa(q[1], .3, .6), N.mat('ADD', .25, N.mat('MULTIPLY', gasta, .75))), col, (.05, .50, .47))
        col = N.mezcla(N.mat('MULTIPLY', grieta, .85), col, tuple(x * .10 for x in c)); col = N.mezcla(N.rampa(N.ao(.07), .85, .3, 0, .8), col, tuple(x * .16 for x in c))
        N.cierra(col, N.mat('SUBTRACT', N.mat('ADD', N.mat('MULTIPLY', m, .9), N.mat('MULTIPLY', f, .35)), N.mat('ADD', N.mat('ADD', N.mat('MULTIPLY', hondo, 1.5), N.mat('MULTIPLY', grieta, 1.6)), N.mat('MULTIPLY', poro, .5))), .75, .016)
    elif clase == 'arena':                         # arena con las ondas que le deja el viento
        g = N.ruido(1.4, 5, .5); d = N.n('VectorMath', {0: N.pos(), 1: N.n('VectorMath', {0: N.n('TexNoise', {'Scale': .9, 'Detail': 4, 'Vector': N.pos()}).outputs[1], 1: (.9, .9, .9)}, operation='MULTIPLY').outputs[0]}).outputs[0]; o_ = N.n('TexWave', {'Scale': 2.6, 'Distortion': 1.6, 'Detail': 2, 'Vector': d}, bands_direction='Y').outputs['Fac']; f = N.ruido(60, 3)
        col = N.mezcla(N.rampa(g, .30, .70), tuple(x * .86 for x in c), tuple(min(1, x * 1.08) for x in c)); col = N.mezcla(N.mat('MULTIPLY', N.mat('SUBTRACT', 1, o_), .22), col, tuple(x * .55 for x in c)); col = N.mezcla(N.rampa(f, .60, .72, 0, .35), col, tuple(x * .5 for x in c)); N.cierra(N.mezcla(N.rampa(N.ao(.10), .85, .35, 0, .6), col, tuple(x * .35 for x in c)), N.mat('ADD', o_, N.mat('MULTIPLY', f, .25)), .55, .012)
    elif clase == 'barro':
        g = N.ruido(5, 6, .4); N.cierra(N.mezcla(N.rampa(N.ao(.08), .85, .35, 0, .6), N.mezcla(N.rampa(g, .32, .70), tuple(x * .72 for x in c), tuple(x * 1.25 for x in c)), tuple(x * .25 for x in c)), N.ruido(40, 4), .25, .006)
    elif clase == 'negro':                         # madera pintada de negro, lustrada
        g = N.ruido(6, 5); N.cierra(N.mezcla(N.rampa(g, .35, .7), tuple(x * .7 for x in c), tuple(x * 1.5 for x in c)), N.ruido(50, 4), .12, .004, brillo=.24)
    elif clase == 'tela':                          # tapiz: guarda y sol de hilo dorado sobre el color
        U = N.n('Attribute', attribute_name='u').outputs['Fac']; V = N.n('Attribute', attribute_name='v').outputs['Fac']; AS = 2.6      # u de -1 a 1; v de 0 (abajo) a 2·AS
        bo = N.mat('MINIMUM', N.mat('SUBTRACT', 1, N.mat('ABSOLUTE', U)), N.mat('MINIMUM', V, N.mat('SUBTRACT', 2 * AS, V))); raya = lambda x, a, e=.02: N.rampa(N.mat('ABSOLUTE', N.mat('SUBTRACT', x, a)), e, e * .5)
        du, dv = U, N.mat('SUBTRACT', V, AS * 1.12); R = N.mat('SQRT', N.mat('ADD', N.mat('MULTIPLY', du, du), N.mat('MULTIPLY', dv, dv))); A = N.mat('ARCTAN2', dv, du)
        ray = N.mat('ABSOLUTE', N.mat('SUBTRACT', N.mat('FRACT', N.mat('DIVIDE', A, 6.28318 / 16)), .5)); punta = N.mat('MULTIPLY', N.rampa(N.mat('SUBTRACT', N.mat('MULTIPLY', N.mat('SUBTRACT', .56, R), 1.7), ray), 0, .04), N.rampa(R, .26, .28))
        oro = N.mat('MAXIMUM', N.mat('MAXIMUM', raya(bo, .10, .026), raya(bo, .24, .014)), N.mat('MAXIMUM', N.mat('MAXIMUM', N.rampa(R, .23, .215), punta), N.mat('MAXIMUM', raya(R, .63, .022), raya(R, .70, .010))))
        hoja = N.mat('MULTIPLY', N.rampa(N.mat('ABSOLUTE', N.mat('SUBTRACT', bo, .17)), .05, .035), N.rampa(N.mat('ABSOLUTE', N.mat('SUBTRACT', N.mat('FRACT', N.mat('MULTIPLY', N.mat('ADD', U, V), 7)), .5)), .20, .14)); oro = N.mat('MAXIMUM', oro, hoja)
        hilo = N.ruido(1, 3, vec=N.n('Mapping', {0: N.pos(), 3: (160, 160, 40)}).outputs[0]); col = N.mezcla(N.rampa(N.ruido(4, 5), .3, .7), tuple(x * .7 for x in c), tuple(x * 1.25 for x in c)); col = N.mezcla(oro, col, (.95, .60, .20)); col = N.mezcla(N.rampa(hilo, .35, .6, .45, 0), col, (0, 0, 0))
        N.cierra(col, N.mat('ADD', hilo, N.mat('MULTIPLY', oro, .6)), .3, .004)
    elif clase == 'techo':
        g = N.ruido(4, 6, .4); az = N.n('TexVoronoi', {'Scale': 11, 'Vector': N.pos()}).outputs['Color']; q = N.n('SeparateColor', {0: az}).outputs[0]
        col = N.mezcla(q, tuple(x * .55 for x in c), tuple(min(1, x * 1.25) for x in c)); col = N.mezcla(N.rampa(g, .5, .75, 0, .5), col, (.20, .19, .17)); col = N.mezcla(N.rampa(N.ao(.03), .85, .3, 0, .8), col, (.06, .035, .03))
        N.cierra(col, N.ruido(40, 4), .3, .008)
    elif clase == 'isla':
        at = N.n('Attribute', attribute_name='pasto').outputs['Fac']; cr = N.n('Attribute', attribute_name='roca').outputs['Color']; cp = N.n('Attribute', attribute_name='verde').outputs['Color']
        # roca: estratos, grietas y cantos gastados
        est = N.ruido(1, 5, .3, vec=N.n('Mapping', {0: N.pos(), 3: (1.6, 1.6, 9)}).outputs[0]); g = N.ruido(5, 8, .5, .62); gr = N.n('TexVoronoi', {'Scale': 4.2, 'Vector': N.n('VectorMath', {0: N.n('Mapping', {0: N.pos(), 3: (1.4, 1.4, .8)}).outputs[0], 1: N.n('VectorMath', {0: N.n('TexNoise', {'Scale': 3.5, 'Detail': 6, 'Vector': N.pos()}).outputs[1], 1: (.55, .55, .55)}, operation='MULTIPLY').outputs[0]}, operation='ADD').outputs[0]}, feature='DISTANCE_TO_EDGE').outputs[0]
        ro = N.mezcla(N.rampa(est, .32, .68), N.mezcla(1, cr, (.62, .60, .70), 'MULTIPLY'), N.mezcla(1, cr, (1.55, 1.42, 1.40), 'MULTIPLY')); ro = N.mezcla(N.rampa(g, .55, .75, 0, .6), ro, N.mezcla(1, cr, (1.7, 1.35, 1.1), 'MULTIPLY'))
        ro = N.mezcla(N.mat('MULTIPLY', N.rampa(gr, .028, .0, 0, .55), N.rampa(N.ruido(2.2, 4), .42, .60)), ro, N.mezcla(1, cr, (.18, .16, .24), 'MULTIPLY')); ro = N.mezcla(N.rampa(N.ao(.16), .75, .2, 0, .8), ro, N.mezcla(1, cr, (.16, .14, .22), 'MULTIPLY'))
        musgo = N.mat('MULTIPLY', N.rampa(P[2], -.55, -.05), N.rampa(N.ruido(6, 6, .6), .48, .60)); ro = N.mezcla(N.mat('MULTIPLY', musgo, .7), ro, N.mezcla(1, cp, (.75, .85, .6), 'MULTIPLY'))
        # pasto: manojos claros y oscuros, tierra asomando
        a = N.ruido(3.5, 5, .3); b = N.ruido(46, 5, .8); pa = N.mezcla(N.rampa(a, .35, .65), N.mezcla(1, cp, (.62, .74, .60), 'MULTIPLY'), N.mezcla(1, cp, (1.55, 1.45, 1.0), 'MULTIPLY')); pa = N.mezcla(N.rampa(b, .40, .62, .0, .75), N.mezcla(1, pa, (.35, .38, .36), 'MULTIPLY'), pa)
        pa = N.mezcla(N.rampa(N.ruido(7, 5, .5), .62, .72, 0, .75), pa, (.17, .115, .075))
        N.cierra(N.mezcla(at, ro, pa), N.mezcla(at, N.mat('ADD', N.mat('MULTIPLY', g, 1.1), N.mat('MULTIPLY', N.rampa(gr, .0, .05), .22)), b), .75, .035)
    elif clase == 'hoja':
        q = N.n('Attribute', attribute_name='tono').outputs['Fac']; col = N.mezcla(q, tuple(x * .55 for x in c), (c[0] * 2.1, c[1] * 1.9, c[2] * 1.3)); N.cierra(col)
    elif clase == 'madera':
        v = N.ruido(1, 6, .8, vec=N.n('Mapping', {0: N.pos(), 3: (34, 34, 5)}).outputs[0]); col = N.mezcla(N.rampa(v, .32, .68), tuple(x * .45 for x in c), tuple(x * 1.5 for x in c)); N.cierra(col, v, .4, .008)
    elif clase == 'metal':
        N.cierra(tuple(min(1, x * .6) for x in c))
    elif clase == 'luz':
        N.cierra((0, 0, 0))
    else:                                    # piedra lisa: arena, roca volcánica, cristales
        g = N.ruido(4, 7, .5); f = N.ruido(30, 5); gr = N.n('TexVoronoi', {'Scale': 7, 'Vector': N.pos()}, feature='DISTANCE_TO_EDGE').outputs[0]
        col = N.mezcla(N.rampa(g, .32, .70), tuple(x * .55 for x in c), tuple(min(1, x * 1.3) for x in c)); col = N.mezcla(N.rampa(gr, .025, .0, 0, .5), col, tuple(x * .25 for x in c)); col = N.mezcla(N.rampa(N.ao(.05), .85, .3, 0, .75), col, tuple(x * .2 for x in c))
        N.cierra(col, N.mat('ADD', f, N.mat('MULTIPLY', N.rampa(gr, 0, .04), .8)), .5, .012)
    N.m['clase'] = clase; MATS[k] = N.m; INFO[N.m.name] = (N, clase, c); return N.m

# ---------- mallas ----------
OBJ = []
def malla(nombre, V, F, mat, suave=None, **attr):
    me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); me.materials.append(mat)
    o = bpy.data.objects.new(nombre, me); S.collection.objects.link(o); OBJ.append(o)
    for k, v in attr.items():
        v = np.asarray(v, dtype=np.float32)
        if v.ndim == 1: me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', v)
        else: me.attributes.new(k, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[v, np.ones(len(v))].astype(np.float32).ravel())
    if suave is not None: me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(suave))
    return o
def modif(o, tipo, **k):
    m = o.modifiers.new(tipo, tipo)
    for a, b in k.items(): setattr(m, a, b)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=m.name); return o
def funde(P):                                  # junta los puntos repetidos
    P = np.array(P).reshape(-1, 3); P = np.c_[P[:, 0], -P[:, 2], P[:, 1]]; k, i, j = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True)
    F = j.reshape(-1, 3); ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); return P[i], F[ok], i

def hace_isla(q, n, verde=None):
    V, F, i = funde(q['p']); C = np.array(q['c']).reshape(-1, 3)[i]
    chica = np.ptp(V[:, 0]) < 1.2
    mat = material('isla', (0, 0, 0)); o = malla(f'isla{n}', V, F, mat)
    vieja = V.copy()
    modif(o, 'SUBSURF', levels=2 if not chica else 1, render_levels=2, subdivision_type='SIMPLE')
    me = o.data; W = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', W); W = W.reshape(-1, 3); No = np.empty(len(W) * 3, np.float32); me.vertices.foreach_get('normal', No); No = No.reshape(-1, 3)
    # pasto arriba, roca abajo; el borde se come de a ratos
    s = rnd.random() * 50; pas = np.zeros(len(W)); X = W.copy(); esc = np.ptp(V[:, 0]) / 2
    for a, (p, m) in enumerate(zip(W, No)):
        v = Vector(p); h = noise.fractal(v * 4 / esc + Vector((s, 0, 0)), 1, 2, 4)
        k = min(1, max(0, (m[2] - .50 + .30 * h) * 5)); pas[a] = k
        if k < 1:
            w = v / esc * 2.3 + Vector((s, 3, 1)); r = noise.ridged_multi_fractal(w, .9, 2.1, 6, 1.0, 2.0) * .11 - .12; e = noise.cell(Vector((v.x / esc * 3 + s, v.y / esc * 3, v.z * 2))) * .05
            est = math.sin(v.z * 26 + 5 * noise.noise(w * .7)) * .016; X[a] += np.array(m) * (r + e + est) * (1 - k) * esc * np.array([1, 1, .6])
        if k > 0: X[a][2] += k * .018 * noise.fractal(v * 9 / esc, 1, 2, 3)
    me.vertices.foreach_set('co', X.astype(np.float32).ravel()); me.update()
    # los colores de siempre, separados en roca y pasto
    alto = V[:, 2] > -.03; top = np.median(C[alto], axis=0) if alto.any() else C.mean(0); bajo = np.median(C[V[:, 2] < -.35 * esc], axis=0) if (V[:, 2] < -.35 * esc).any() else C.mean(0)
    if verde is not None: top = np.array(verde)
    osc = np.where(W[:, 2] < -.1, np.maximum(.55, 1 + W[:, 2] * .30), 1)[:, None]
    for k, v in (('pasto', pas),): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', v.astype(np.float32))
    for k, v in (('roca', bajo * 1.35 * osc), ('verde', np.repeat(top[None] * 1.15, len(W), 0))): me.attributes.new(k, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[v, np.ones(len(v))].astype(np.float32).ravel())
    modif(o, 'DECIMATE', ratio=min(1, (9500 if not chica else 2500) / len(me.polygons)))
    o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(48)); return o, top

def matas(o, top, cuantas=420, tam=.05):          # manojos de pasto donde hay lugar
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); otros = [BVHTree.FromObject(q, dg) for q in OBJ if q is not o]; yo = BVHTree.FromObject(o, dg); V = []; F = []; t = []
    c = [(v.co.x, v.co.y) for v in o.data.vertices]; R = max(math.hypot(*p) for p in c); n = 0
    for _ in range(cuantas * 6):
        if n >= cuantas: break
        a = rnd.random() * 6.283; r = math.sqrt(rnd.random()) * R; x, y = math.cos(a) * r, math.sin(a) * r; h = yo.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1)))
        if h[0] is None or h[1].z < .72 or h[0].z < -.13 or noise.noise(Vector((x * 4, y * 4, 7))) < -.15: continue
        if any((k := q.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1))))[0] is not None and k[0].z > h[0].z - .01 for q in otros): continue
        n += 1; e = tam * (.5 + rnd.random() * .8); tono = rnd.random()
        for _ in range(5):
            b = rnd.random() * 6.283; d = Vector((math.cos(b), math.sin(b), 0)); l = Vector((-d.y, d.x, 0)) * e * .11; p = h[0] + d * e * .18 * rnd.random() - Vector((0, 0, .004)); k = len(V); z = e * (.7 + rnd.random() * .6)
            V += [p - l, p + l, p + d * e * .22 + Vector((0, 0, z * .6)) + l * .6, p + d * e * .55 + Vector((0, 0, z))]; F += [(k, k + 1, k + 2), (k, k + 2, k + 3)]; t += [tono * .4, tono * .4, tono * .7 + .15, min(1, tono + .3)]
    if V: malla('matas', V, F, material('hoja', tuple(top * 1.1)), tono=t)

def cipres(V, c):                                # hojas chicas en vez de un cono liso
    x, y = V[:, 0].mean(), V[:, 1].mean(); z0, z1 = V[:, 2].min(), V[:, 2].max(); h = z1 - z0; r = np.hypot(V[:, 0] - x, V[:, 1] - y).max() * .95; W = []; F = []; t = []
    n = int(700 * min(1, h / .6)) if h < 1.5 else 2400; ho = .062 if h < 1.5 else .036
    for i in range(n):
        q = (i + rnd.random()) / n; a = i * 2.39996 + rnd.random() * .5; perfil = math.sin(min(1, q * 5 + .25) * 1.5708) * (1 - q) ** .72; R = r * perfil * (.72 + .36 * rnd.random()) * (1 + .22 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, q * 7 + x * 9))))
        p = Vector((x + math.cos(a) * R, y + math.sin(a) * R, z0 + q * h * .97)); e = h * ho * (.7 + .6 * rnd.random()) * (1 - q * .45); fuera = Vector((math.cos(a), math.sin(a), 0)); l = Vector((-fuera.y, fuera.x, 0)) * e * .36; up = Vector((0, 0, 1)) * e
        k = len(W); W += [p - fuera * e * .5, p - l + up * .45, p + fuera * e * .18 + up * 1.35, p + l + up * .45]; F += [(k, k + 3, k + 2), (k, k + 2, k + 1)]; s = rnd.random(); t += [s * .15, s * .6, .5 + s * .5, s * .6]
    k = len(W); m = 9; C = [(x + math.cos(i / m * 6.283) * r * .70 * w, y + math.sin(i / m * 6.283) * r * .70 * w, z0 + v * h) for v, w in ((.02, .4), (.14, .95), (.45, .74), (.95, .05)) for i in range(m)]; W += [Vector(p) for p in C]; t += [0] * len(C)
    for j in range(3): F += [(k + j * m + i, k + j * m + (i + 1) % m, k + (j + 1) * m + (i + 1) % m, k + (j + 1) * m + i) for i in range(m)]
    malla('cipres', W, F, material('hoja', c), tono=t)

def techo(V, c):                                 # tejas de verdad sobre las dos aguas
    # la pieza es un prisma: cumbrera y dos aleros, girado con el templo
    P = V; z1 = P[:, 2].max(); z0 = P[:, 2].min(); cu = P[P[:, 2] > z1 - 1e-3]; al = P[P[:, 2] < z0 + 1e-3]
    a, b = cu[np.argmin(cu[:, 1])], cu[np.argmax(cu[:, 1])]; eje = (b - a) / np.linalg.norm(b - a); lado = np.array([-eje[1], eje[0], 0]); an = max(np.abs((al - a) @ lado)); lar = np.linalg.norm(b - a); W = []; F = []
    nf, nt = 9, 22
    for s in (-1, 1):
        baja = s * lado * an + np.array([0, 0, z0 - z1]); u = baja / np.linalg.norm(baja); no = np.cross(eje, u); no = no if no[2] > 0 else -no; L = np.linalg.norm(baja) * 1.04
        for f in range(nf):
            for q in range(nt):
                an2 = lar / nt; o = a + eje * (q + .5) * an2 + u * (f * L / nf); g = .0045 * (rnd.random() - .5); k = len(W); w = an2 * .47; l = L / nf * 1.22; al1, al2 = .004 + g, .016 + g
                for (d, e, h) in ((0, -w, al1), (0, 0, al1 + .013), (0, w, al1), (l, -w, al2), (l, 0, al2 + .015), (l, w, al2), (l, -w, al2 - .012), (l, 0, al2 + .002), (l, w, al2 - .012)): W.append(o + u * d + eje * e + no * h)
                F += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4), (k + 3, k + 4, k + 7, k + 6), (k + 4, k + 5, k + 8, k + 7), (k, k + 3, k + 6), (k + 2, k + 8, k + 5)]
    o = malla('tejas', W, F, material('techo', c)); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    k = 10; W = [a + eje * (i / k * lar) + np.array([0, 0, .012]) for i in range(k + 1)]        # cumbrera
    bm = bmesh.new()
    for i in range(k): bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=.021, radius2=.018, depth=lar / k * 1.1, matrix=Matrix.Translation((W[i] + W[i + 1]) / 2) @ Vector(eje).to_track_quat('Z', 'Y').to_matrix().to_4x4())
    me = bpy.data.meshes.new('cumbrera'); bm.to_mesh(me); me.materials.append(material('techo', c)); o = bpy.data.objects.new('cumbrera', me); S.collection.objects.link(o); OBJ.append(o); me.shade_smooth(); me.set_sharp_from_angle(angle=.7)

def igual(c, d, t=.02): return all(abs(a - b) < t for a, b in zip(c, d))
def prop(c, d, t=.06): k = sum(c) / sum(d); return .3 < k < 1.9 and all(abs(a / k - b) < t for a, b in zip(c, d))

# Despliegue a medida: cada cara se proyecta desde una de pocas direcciones, las vecinas se emparejan y los pedazos se acomodan en estantes
def despliega(no, ve, lv, vco, TAM, peso, vista=None, guia=None):
    r = lambda a, e: np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)]); EJ = np.array([r(0, .12), r(-1.05, .1), r(1.05, .1), r(0, 1.45), r(0, -.9)])
    q = np.where(ve)[0]; F = lv[q]; n = no[q]; m = (n if guia is None else guia[q]) @ EJ.T; et = (m + np.array([.12, 0, 0, .05, -.1])).argmax(1); N = len(q)
    # vecinas por arista
    e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1).astype(np.int64); c = e[:, 0] * 10**7 + e[:, 1]; de = np.tile(np.arange(N), 3); o = np.argsort(c, kind='stable'); c, de = c[o], de[o]; w = c[1:] == c[:-1]; A, B2 = de[:-1][w], de[1:][w]
    for _ in range(14):
        v = np.zeros((N, 5)); np.add.at(v, (A, et[B2]), 1); np.add.at(v, (B2, et[A]), 1); v[np.arange(N), et] += .9; v[m < .24] = -1; v[np.arange(N), m.argmax(1)] += .01; et = v.argmax(1)
    pa = np.arange(N)                              # pedazos: vecinas con la misma dirección
    def raiz(x):
        while pa[x] != x: pa[x] = pa[pa[x]]; x = pa[x]
        return x
    for a, b in zip(A, B2):
        if et[a] == et[b]:
            a, b = raiz(a), raiz(b)
            if a != b: pa[a] = b
    ra = np.array([raiz(x) for x in range(N)])
    U = np.stack([np.cross(EJ, [0, 0, 1]), np.zeros((5, 3))], 1); U[:, 0] /= -np.linalg.norm(U[:, 0], axis=1)[:, None]; U[:, 1] = np.cross(EJ, -U[:, 0]) * -1
    P = vco[F]; p = np.einsum('nij,nkj->nik', P, U[et])
    la = np.stack([p[:, 1] - p[:, 0], p[:, 2] - p[:, 1], p[:, 0] - p[:, 2]], 1); la = (la ** 2).sum(2).argmax(1); me_ = (p[np.arange(N), la] + p[np.arange(N), (la + 1) % 3]) / 2   # el medio del lado más largo: las dos mitades de un cuadrado van juntas
    ce = np.floor(me_ / .30 + 1e-4).astype(np.int64); _, ch = np.unique(ra * 10000 + (ce[:, 0] + 50) * 100 + ce[:, 1] + 50, return_inverse=True); nc = ch.max() + 1; fina = np.zeros((nc, 2)); w = np.repeat(peso[q][:, None], 2, 1)
    if vista is not None:                          # desde adentro: cada pedazo recibe los puntos que ocupa en la pantalla, a lo ancho y a lo alto
        for k in range(2): w[:, k] *= (np.sqrt(np.clip(1 - np.einsum('dij,ij->di', vista[0][:, q], U[et][:, k]) ** 2, .01, 1)) * np.minimum(1.15, 4 / vista[1][:, q])).max(0)
    np.maximum.at(fina, ch, w); mi = np.full((nc, 2), 1e9); ma = -mi
    for k in range(3): np.minimum.at(mi, ch, p[:, k]); np.maximum.at(ma, ch, p[:, k])
    t = ma - mi; orden = np.argsort(-t[:, 1] * fina[:, 1]); mg = 2.6
    def acomoda(esc):
        x = y = al = 0; L = np.zeros((nc, 2)); s = np.maximum(1.5, t * esc * fina) + mg
        for k in orden:
            a, b = s[k]
            if a > TAM: return None
            if x + a > TAM: x = 0; y += al; al = 0
            al = max(al, b)
            if y + b > TAM: return None
            L[k] = x, y; x += a
        return L
    lo, hi = 1, 4000
    for _ in range(18):
        md = (lo + hi) / 2
        if acomoda(md) is None: hi = md
        else: lo = md
    L = acomoda(lo); print(ID, 'pedazos', nc, 'puntos por unidad', round(lo), flush=True)
    if os.environ.get('MIDE'):
        ar = np.abs(np.linalg.det(np.stack([p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]], 1))) / 2 * (fina[ch, 0] * fina[ch, 1]) * lo * lo; cajas = (t * lo * fina).prod(1).sum()
        print('util', ar.sum() / TAM ** 2, 'cajas', cajas / TAM ** 2, 'con margen', (np.maximum(1.5, t * lo * fina) + mg).prod(1).sum() / TAM ** 2);print('puntos', len(np.unique(F)), 'caras', len(F)); sys.exit()
    s = np.maximum(1.5, t * lo * fina) / np.maximum(t, 1e-6); out = np.full((len(no), 3, 2), -5.); out[q] = ((p - mi[ch][:, None]) * s[ch][:, None] + L[ch][:, None] + mg / 2) / TAM; return out

def saca_motas(a):                               # los puntos sueltos que deja el cálculo toman el valor del medio de sus vecinos
    for c in range(3):
        for y in range(0, len(a), 512):
            y0 = max(0, y - 1); q = a[y0:y + 513, :, c]; p = np.pad(q, 1, mode='edge'); me = np.median(np.stack([p[i:i + q.shape[0], j:j + q.shape[1]] for i in range(3) for j in range(3)]), axis=0); w = np.abs(q - me) > me * .22 + .01; r = np.where(w, me, q); a[y:y + 512, :, c] = r[y - y0:y - y0 + 512]
    return a

# Calcula todo y lo deja en <id>.bin y <id>.png. `luces(noche, propia)` prende cada juego de luces.
# Desde dónde se mira: `dirs` (de lejos, siempre las mismas direcciones) o `ojos` (de adentro: puntos donde puede estar la cámara; lo de lejos recibe menos detalle)
def hornear(luces, dirs=None, ojos=None, campo=None, E=3.2, pulido=False):
    TAM = int(os.environ.get('TAM', 1536)); from PIL import Image, ImageDraw; t0 = time.time()
    for o in OBJ:                                  # el pasto y las hojas miran para adelante
        if o.name.startswith('matas'):
            me = o.data; bm = bmesh.new(); bm.from_mesh(me); [f.normal_flip() for f in bm.faces if f.normal.dot(Vector((0, -.92, .39))) < 0]; bm.to_mesh(me); bm.free()
    CL = {'metal': 1, 'luz': 2}
    for o in OBJ:
        me = o.data; N = INFO[me.materials[0].name]; me.attributes.new('cl', 'FLOAT', 'FACE').data.foreach_set('value', [float(CL.get(N[1], 0))] * len(me.polygons)); col = me.attributes.new('cc', 'FLOAT_COLOR', 'FACE'); c = list(N[2]); e = o.get('e', 0)
        col.data.foreach_set('color', (c + [e]) * len(me.polygons))
    for o in OBJ: o.data.attributes.new('peso', 'FLOAT', 'FACE').data.foreach_set('value', [float(o.get('peso', 1))] * len(o.data.polygons))      # cuánto detalle merece
    bpy.ops.object.select_all(action='DESELECT')
    for o in OBJ: o.select_set(True)
    bpy.context.view_layer.objects.active = OBJ[0]; luces(1, 0); bpy.ops.object.join(); O = OBJ[0]; OBJ[:] = [O]; me = O.data
    modif(O, 'TRIANGULATE')
    no = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('normal', no); no = no.reshape(-1, 3); ce = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('center', ce); ce = ce.reshape(-1, 3)
    if ojos is None: DI = np.repeat(dirs[:, None], len(ce), 1); di = None
    else:
        DI = np.array(ojos)[:, None] - ce[None]; di = np.linalg.norm(DI, axis=2); DI = DI / di[:, :, None]
    mira = np.einsum('dij,ij->di', DI, no).max(0); ve = mira > .0
    if campo is not None: ve &= campo(ce)
    # caras tapadas: si ningún rayo hacia la cámara sale, tampoco hacen falta
    from mathutils.bvhtree import BVHTree
    B = BVHTree.FromObject(O, bpy.context.evaluated_depsgraph_get()); vco = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', vco); vco = vco.reshape(-1, 3); lv = np.empty(len(me.polygons) * 3, np.int32); me.loops.foreach_get('vertex_index', lv); lv = lv.reshape(-1, 3)
    for i in np.where(ve)[0]:
        n = Vector(no[i]); libre = False; pts = [ce[i]] + [ce[i] * .15 + vco[k] * .85 for k in lv[i]]
        for d in range(len(DI)):
            dv = Vector(DI[d, i])
            if n.dot(dv) <= 0: continue
            for p in pts:
                if B.ray_cast(Vector(p) + n * .002 + dv * .001, dv, 1e4 if ojos is None else di[d, i])[0] is None: libre = True; break
            if libre: break
        ve[i] = libre
    guia = None                                    # las columnas estriadas se despliegan como si fueran lisas
    if 'guia' in me.attributes: guia = np.empty(len(no) * 3, np.float32); me.attributes['guia'].data.foreach_get('vector', guia); guia = guia.reshape(-1, 3); guia = np.where(np.abs(guia).sum(1)[:, None] > 0, guia, no)
    if ojos is not None:                           # y el metal, de frente y en pocos pedazos: partido en tiras finas se le ven las costuras
        guia = no.copy() if guia is None else guia; cm = np.empty(len(no), np.float32); me.attributes['cl'].data.foreach_get('value', cm); fr = (cm > 0) & (no[:, 1] < -.12); guia[fr] = (0, -1, 0)
    pv = np.zeros(len(me.vertices), bool); pv[lv[ve].ravel()] = True; ve = ve | (pv[lv].any(1) & (mira > .05))   # y las vecinas, para que no queden agujeros
    print(ID, 'visibles', int(ve.sum()), 'de', len(ve), round(time.time() - t0), 's', flush=True)
    me.uv_layers.new(name='uv'); me.uv_layers.active = me.uv_layers['uv']; pe = np.empty(len(me.polygons), np.float32); me.attributes['peso'].data.foreach_get('value', pe); hj = np.array([m['clase'] == 'hoja' for m in me.materials]); mi_ = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi_); uv = despliega(no, ve, lv, vco, TAM, np.where(hj[mi_], .55, 1) * pe, None if ojos is None else (DI, di), guia); me.uv_layers['uv'].data.foreach_set('uv', uv.astype(np.float32).ravel()); print(ID, 'desplegada', round(time.time() - t0), 's', flush=True)
    cl = np.empty(len(me.polygons), np.float32); me.attributes['cl'].data.foreach_get('value', cl)
    if not os.environ.get('MALLA'):                # MALLA=1: vuelve a sacar solo la malla
        IM = {k: bpy.data.images.new(f'b{k}', TAM // k, TAM // k, float_buffer=True, alpha=False) for k in (1, 2)}; NI = []
        for m in me.materials: q = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = q; NI.append(q)
        S.cycles.max_bounces = S.cycles.diffuse_bounces = 2; S.render.bake.margin = 2; S.render.bake.margin_type = 'EXTEND'; bpy.ops.object.select_all(action='DESELECT'); O.select_set(True)
        def hornea(tipo, spp, f=None, k=1):             # k=2: a la mitad, para lo que se guarda chico o es parejo
            T = TAM // k; img = IM[k]; S.cycles.samples = spp
            for q in NI: q.image = img
            bpy.ops.object.bake(type=tipo, **({'pass_filter': f} if f else {}), use_clear=True); a = np.empty(T * T * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(T, T, 4)[::-1, :, :3].copy()
            return a if k == 1 else np.asarray(np.stack([np.asarray(Image.fromarray(a[:, :, c]).resize((TAM, TAM), Image.BILINEAR)) for c in range(3)], -1))
        CO = hornea('DIFFUSE', 6, {'COLOR'}); print(ID, 'color', round(time.time() - t0), 's', flush=True)
        for N, cla, c in INFO.values():               # para las luces alcanza el color parejo: el detalle ya está en `CO`
            e = N.bsdf.inputs['Color']
            for l in list(e.links): N.t.links.remove(l)
            me_ = {'isla': (.16, .17, .16)}.get(cla, tuple(min(1, x * .85) for x in c)); e.default_value = (*me_, 1)
        A = CO * saca_motas(hornea('DIFFUSE', SPP, {'DIRECT', 'INDIRECT'})); print(ID, 'noche', round(time.time() - t0), 's', flush=True)
        me2 = 2 if TAM > 2048 else 1
        def luces2():                                  # ya unida, la luz propia se enciende por material
            luces(0, 1)
            for m in me.materials:
                N = INFO.get(m.name)
                if N and N[1] == 'luz': N[0].em.inputs['Strength'].default_value = max(N[2]) * 2.2
        luces2(); P = CO * saca_motas(hornea('DIFFUSE', SPP * me2, {'DIRECT', 'INDIRECT'}, me2)); print(ID, 'propia', round(time.time() - t0), 's', flush=True)
        if pulido:                                     # lo que se refleja en lo pulido, visto desde donde está la cámara
            S.render.bake.view_from = 'ACTIVE_CAMERA'; Q = {'DIRECT', 'INDIRECT', 'COLOR'}
            P = P + hornea('GLOSSY', SPP * 4, Q, 2).clip(0, .35); luces(1, 0); A = A + hornea('GLOSSY', SPP * 2, Q, 2).clip(0, .35); print(ID, 'reflejos', round(time.time() - t0), 's', flush=True)
        S.world.light_settings.distance = .25; AO = hornea('AO', 8, None, 2)[:, :, :1]
        cl = np.empty(len(me.polygons), np.float32); me.attributes['cl'].data.foreach_get('value', cl); cc = np.empty(len(me.polygons) * 4, np.float32); me.attributes['cc'].data.foreach_get('color', cc); cc = cc.reshape(-1, 4)
        K = Image.new('L', (TAM, TAM)); C = [Image.new('F', (TAM, TAM)) for _ in range(4)]; dk = ImageDraw.Draw(K); dc = [ImageDraw.Draw(x) for x in C]
        for i in np.where(ve & (cl > 0))[0]:
            p = [(u * TAM, (1 - v) * TAM) for u, v in uv[i]]; dk.polygon(p, fill=int(cl[i])); dk.line(p + p[:1], fill=int(cl[i]), width=2)
            for j in range(4): dc[j].polygon(p, fill=float(cc[i, j])); dc[j].line(p + p[:1], fill=float(cc[i, j]), width=2)
        K = np.array(K)[:, :, None]; C = np.stack([np.array(x) for x in C], -1)
        A = np.where(K == 1, C[:, :, :3] * (.25 + .75 * AO), np.where(K == 2, C[:, :, :3] * C[:, :, 3:] * .22, A)); P = np.where(K == 2, C[:, :, :3] * C[:, :, 3:] * 1.5, P)
        im = (np.sqrt(np.clip(np.concatenate([A, P], 0) / 4, 0, 1)) * 255 + .5).astype(np.uint8); Image.fromarray(im).save(f'{ID}.png')
    # la malla: posición (y qué es) en enteros de 16, uv en 16, normal en 8
    nl = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', nl); nl = nl.reshape(-1, 3, 3); pos = vco[lv]; J = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1)
    pos = J(pos)[ve].reshape(-1, 3); nl = J(nl)[ve].reshape(-1, 3); u = uv[ve].reshape(-1, 2); k = np.repeat(cl[ve], 3); met = k == 1
    nq = np.where(met[:, None], np.round(nl * 127), 0).astype(np.int8); pq = np.round(pos / E * 32767).astype(np.int16); uq = np.round(np.c_[u[:, 0], 1 - u[:, 1]] * 65535).astype(np.uint16)
    fila = np.zeros(len(pq), dtype=[('p', '<i2', 3), ('m', '<i2'), ('u', '<u2', 2), ('n', 'i1', 4)]); fila['p'] = pq; fila['m'] = met; fila['u'] = uq; fila['n'][:, :3] = nq
    v, ix = np.unique(fila, return_inverse=True)
    with open(f'{ID}.bin', 'wb') as f: f.write(np.array([len(v), len(ix)], '<u4').tobytes()); f.write(v.tobytes()); f.write(ix.astype('<u2' if len(v) < 65536 else '<u4').tobytes())
    print(ID, 'puntos', len(v), 'caras', len(ix) // 3, 'kB', os.path.getsize(f'{ID}.bin') // 1024, 'uso', round(float(np.abs(np.linalg.det(np.stack([uv[ve][:, 1] - uv[ve][:, 0], uv[ve][:, 2] - uv[ve][:, 0]], 1))).sum() / 2), 2), round(time.time() - t0), 's', flush=True)
