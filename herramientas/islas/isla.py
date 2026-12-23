# Modela una isla de la portada con Blender y le calcula sombras, luz y texturas. Ver README.md
from taller import *
D = json.load(open(f'{AQUI}/{ID}.json')); CRUCE = ID.startswith('cruce-')      # los lugares de la Encrucijada: apoyados en el piso y vistos de frente
def separa(q):                                 # una pieza ya pintada por partes se separa por color
    P = np.array(q['p']).reshape(-1, 9); k = np.c_[np.array(q['aC']).reshape(-1, 9)[:, :3], np.array(q['aX']).reshape(-1, 6)[:, :2]]; u, i = np.unique(np.round(k, 3), axis=0, return_inverse=True)
    return [{'p': P[i.ravel() == j].ravel().tolist(), 'c': x[:3].tolist(), 'm': round(x[3]), 'e': x[4]} for j, x in enumerate(u)]
D['piezas'] = [y for q in D['piezas'] for y in (separa(q) if 'aC' in q else [q])]

islas = []; metales = []
for n, q in enumerate(D['piezas']):
    c, m, e = q['c'], q['m'], q['e']
    if m == 2: continue
    if len(c) > 3: islas.append(hace_isla(q, n)); continue
    V, F, i = funde(q['p']); t = np.ptp(V, axis=0); u = (V - V.mean(0))[F]
    if (np.cross(u[:, 0], u[:, 1]) * u[:, 2]).sum() < -1e-6: F = F[:, ::-1]   # vino con las caras para adentro
    if CRUCE and igual(c, [.30, .27, .34]) and len(F) > 600: o, _ = hace_isla({'p': q['p'], 'c': c * (len(q['p']) // 3)}, n, (.10, .16, .10)); o['e'] = 0; continue   # peñasco: roca de verdad, con musgo arriba
    if 0 < e < .5: c = [min(1, x * .62) for x in c]                            # apenas encendida: recibe luz como cualquiera
    if m == 1: clase = 'metal'
    elif e > .5: clase = 'luz'
    elif e > 0: clase = 'piedra'
    elif igual(c, [.07, .13, .10]): cipres(V, c); continue
    elif igual(c, [.60, .36, .28]) or CRUCE and any(igual(c, x) for x in ([.62, .42, .36], [.44, .28, .26], [.42, .24, .20])): clase = 'techo'
    elif prop(c, [.34, .21, .12], .05) and sum(c) < 1.2: clase = 'madera'
    elif igual(c, [.16, .11, .08]) : clase = 'madera'
    elif ID == 'mictlan' and max(c) - min(c) < .15: clase = 'piedra'
    elif prop(c, [.74, .70, .68]) or prop(c, [.62, .47, .30]): clase = 'junta' if ID in ('oraculo', 'cielo', 'espejo', 'encrucijada') and max(t[0], t[1]) > .75 and t[2] < .12 else 'marmol'
    else: clase = 'piedra'
    o = malla(f'{clase}{n}', V, F, material(clase, c), None)
    if clase in ('marmol', 'junta', 'piedra', 'madera') and min(t) > .012 and len(F) < 900:      # cantos gastados: agarran la luz
        modif(o, 'BEVEL', width=min(.010, min(t) * .16), segments=2, limit_method='ANGLE', angle_limit=math.radians(50))
    o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(40)); o['e'] = e; o['c'] = c
    if clase == 'techo': techo(V, c)
for o, top in islas:
    if max(v.co.x for v in o.data.vertices) - min(v.co.x for v in o.data.vertices) > 1.2: matas(o, top, 60 if any(q['m'] == 2 for q in D['piezas']) else 420)
if CRUCE: bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); bpy.context.object.data.materials.append(material('piedra', (.16, .14, .20)))   # el piso lo dibuja el juego: acá está para que tape y rebote la luz
print(ID, 'objetos', len(OBJ), 'caras', sum(len(o.data.polygons) for o in OBJ), flush=True)

# ---------- luces: noche (luna y cielo) y la luz propia del lugar ----------
W = bpy.data.worlds.new('noche'); S.world = W; W.use_nodes = True; T = W.node_tree; T.nodes.clear()
tc = T.nodes.new('ShaderNodeTexCoord'); sp = T.nodes.new('ShaderNodeSeparateXYZ'); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mix = T.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = (.10, .06, .17, 1); mix.inputs[7].default_value = (.23, .21, .46, 1); bg = T.nodes.new('ShaderNodeBackground'); ou = T.nodes.new('ShaderNodeOutputWorld')
T.links.new(tc.outputs['Generated'], sp.inputs[0]); T.links.new(sp.outputs[2], mr.inputs[0]); T.links.new(mr.outputs[0], mix.inputs[0]); T.links.new(mix.outputs[2], bg.inputs[0]); T.links.new(bg.outputs[0], ou.inputs[0])
sol = bpy.data.lights.new('luna', 'SUN'); sol.color = (.62, .70, 1.0); sol.angle = .05; ls = bpy.data.objects.new('luna', sol); S.collection.objects.link(ls); ls.rotation_mode = 'QUATERNION'; ls.rotation_quaternion = Vector(a_b(-.52, .62, .42)).to_track_quat('Z', 'Y')
pu = bpy.data.lights.new('propia', 'POINT'); pu.shadow_soft_size = .07; mx = max(D['color']); fuerza = {'encrucijada': .45, 'mictlan': .7}.get(ID, 1); pu.color = [x / mx for x in D['color']]; lp = bpy.data.objects.new('propia', pu); S.collection.objects.link(lp); lp.location = a_b(*D['luz'])
def luces(noche, propia):
    bg.inputs[1].default_value = 1.15 * noche; sol.energy = 3.6 * noche; pu.energy = 14 * mx * fuerza * propia
    for o in OBJ:
        N = INFO.get(o.data.materials[0].name)
        if N and N[1] == 'luz' and not N[0].salida.get('x'):
            N[0].salida['x'] = 1; em = N[0].n('Emission', {'Color': tuple(x / max(N[2]) for x in N[2]), 'Strength': 0}); N[0].em = em; N[0].t.links.new(em.outputs[0], N[0].salida.inputs[0])
        if N and N[1] == 'luz': N[0].em.inputs['Strength'].default_value = max(N[2]) * o.get('e', 1) * 2.2 * propia

if MODO == 'ver':
    luces(1, 1); cam = bpy.data.cameras.new('c'); cam.angle = math.radians(20); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
    el = .05 if CRUCE else .30; d = 14 if CRUCE else 7.6; co.location = (0, -math.cos(el) * d, math.sin(el) * d); co.rotation_mode = 'QUATERNION'; tgt = Vector((0, 0, 1.2 if CRUCE else -.12)); co.rotation_quaternion = (Vector(co.location) - tgt).to_track_quat('Z', 'Y')
    S.render.resolution_x = S.render.resolution_y = int(os.environ.get("TAM", 900)); S.cycles.use_denoising = True; S.render.filepath = f'{AQUI}/ver-{ID}.png'; S.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

if MODO == 'hornear':
    mira = lambda A, E_: np.array([(math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)) for a in A for e in E_])
    if CRUCE: hornear(luces, dirs=mira((-.2, 0, .2), (0, .1)), campo=lambda P: P[:, 2] > -.03, E=9 if ID == 'cruce-arboles' else 3.2)
    else: hornear(luces, dirs=mira((-.6, -.3, 0, .3, .6), (-.1, .12, .35, .6)))
