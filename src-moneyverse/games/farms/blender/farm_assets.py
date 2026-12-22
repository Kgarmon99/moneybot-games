"""
BotFarms 3D asset kit, modeled procedurally in Blender (bpy 5.x).
Run:  /home/claude/blendenv/bin/python farm_assets.py out.glb
Every asset is one joined mesh (a few materials) named for the game: tractor_1..4, coop_1..4, ...
Blender is Z-up; the glTF exporter turns it into Y-up. "Front" faces Blender -Y (the game camera).
"""
import bpy, bmesh, math, sys, random
from math import radians, pi, sin, cos
from mathutils import Vector

OUT = sys.argv[-1] if sys.argv[-1].endswith('.glb') else '/tmp/farm.glb'
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene

# ------------------------------------------------------------------ materials
MATS = {}
def M(key, hex_, rough=.75, metal=0.0, alpha=1.0, emit=None):
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(key)
    pass
    b = m.node_tree.nodes['Principled BSDF']
    h = hex_.lstrip('#')
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb]
    b.inputs['Base Color'].default_value = (*lin, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    if emit:
        b.inputs['Emission Color'].default_value = (*lin, 1)
        b.inputs['Emission Strength'].default_value = emit
    MATS[key] = m
    return m

C = dict(
    red=M('barnRed', '#C8352B', .7), redD=M('barnRedDark', '#8E2620', .75), white=M('trim', '#F4EFE6', .6),
    wood=M('wood', '#A8743F', .85), woodD=M('woodDark', '#6E4A28', .9), woodL=M('woodLight', '#D6A866', .8),
    roof=M('roofGrey', '#4B5563', .6, .2), roofB=M('roofBrown', '#7A4A2B', .8), roofG=M('roofGreen', '#2F6B3F', .7),
    tire=M('tire', '#1F2328', .9), rim=M('rimYellow', '#F5C518', .45, .2), metal=M('metal', '#B8C0C8', .35, .8),
    metalD=M('metalDark', '#5B636C', .4, .7), steel=M('steel', '#D6DCE2', .3, .9),
    rust=M('rust', '#C0632B', .65, .15), tRed=M('tractorRed', '#D62F2F', .4, .1), tGreen=M('tractorGreen', '#2E8B3E', .4, .1),
    tYel=M('tractorYellow', '#F2B90F', .45, .1), glass=M('glass', '#BFE6FF', .05, 0, .45), black=M('black', '#16181B', .6),
    leaf=M('leaf', '#4FA83D', .8), leafD=M('leafDark', '#2F7D32', .85), leafL=M('leafLight', '#8BCB4A', .8),
    trunk=M('trunk', '#7B5434', .9), apple=M('apple', '#E0312E', .45), pump=M('pumpkin', '#F08A1C', .55),
    corn=M('corn', '#F7D046', .6), wheat=M('wheat', '#E8C25A', .8), straw=M('straw', '#E2B85C', .9),
    hay=M('hay', '#D9AE4E', .95), soil=M('soil', '#6B4426', 1), soilD=M('soilDark', '#4E2F19', 1),
    water=M('water', '#4FB6E8', .1, 0, .8), blue=M('blue', '#2F7FD1', .45), sky=M('panel', '#1C3D6E', .2, .5),
    cream=M('cream', '#FFF6E0', .6), pink=M('pink', '#F4A7B9', .7), cowB=M('cowBlack', '#1E1E1E', .7),
    beak=M('beak', '#F7A21B', .5), comb=M('comb', '#E33B3B', .6), stone=M('stone', '#9CA3AF', .9),
    carrot=M('carrot', '#F07A1C', .6), tomato=M('tomato', '#E5372C', .5), lettuce=M('lettuce', '#7BC043', .7),
    berry=M('berry', '#E0283C', .4), awnW=M('awnWhite', '#FFFFFF', .7), awnR=M('awnRed', '#E23D3D', .7),
    awnG=M('awnGreen', '#3BA55C', .7), awnY=M('awnYellow', '#F5C518', .7), flowerY=M('flowerY', '#FFD43B', .7),
    flowerP=M('flowerP', '#C77DFF', .7), flowerW=M('flowerW', '#FFFFFF', .7), light=M('lamp', '#FFF3C4', .4, 0, 1, 2.0),
    solarF=M('solarFrame', '#C9D1D9', .3, .8), gold=M('gold', '#E9B949', .3, .9),
)

# ------------------------------------------------------------------ primitives
LIVE = []  # parts of the asset being built

def _fin(o, mat, bevel=0.0, smooth=False, sharp=35):
    if mat is not None:
        o.data.materials.append(mat)
    if bevel > 0:
        md = o.modifiers.new('bev', 'BEVEL')
        md.width = bevel
        md.segments = 2 if bevel >= .04 else 1
        md.limit_method = 'ANGLE'
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=md.name)
    if smooth or bevel > 0:
        o.data.shade_smooth()
        try:
            o.data.set_sharp_from_angle(angle=radians(sharp))
        except Exception:
            pass
    LIVE.append(o)
    return o

def box(sx, sy, sz, x=0, y=0, z=0, mat=None, bevel=.04, rx=0, ry=0, rz=0):
    """Box with its BOTTOM at z (sizes are full lengths)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2), rotation=(rx, ry, rz))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    return _fin(o, mat, min(bevel, sx / 3, sy / 3, sz / 3) if bevel else 0)

def cyl(r, h, x=0, y=0, z=0, mat=None, v=16, r2=None, rx=0, ry=0, rz=0, bevel=0.0, smooth=True, cap=True):
    """Cylinder/cone standing on z. Rotations tip it over around its own base center."""
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=(0, 0, h / 2),
                                            end_fill_type='NGON' if cap else 'NOTHING')
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=(0, 0, h / 2))
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True)  # origin at the base center
    o.rotation_euler = (rx, ry, rz)
    bpy.ops.object.transform_apply(rotation=True)
    o.location = (x, y, z)
    return _fin(o, mat, bevel, smooth)

def ball(r, x=0, y=0, z=0, mat=None, sx=1, sy=1, sz=1, sub=2, jitter=0.0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    if jitter:
        for vtx in o.data.vertices:
            vtx.co += Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * jitter * r
    return _fin(o, mat, 0, True)

def wheel(r, w, x, y, z, rimmat, tiremat=None):
    """Tire + rim facing sideways (axis along X)."""
    cyl(r, w, x - w / 2, y, z, tiremat or C['tire'], v=20, ry=radians(90), bevel=r * .18)
    cyl(r * .6, w * 1.06, x - w * .53, y, z, rimmat, v=14, ry=radians(90))
    cyl(r * .18, w * 1.12, x - w * .56, y, z, C['metalD'], v=10, ry=radians(90))

def gable(w, d, h, x=0, y=0, z=0, mat=None, over=.12):
    """Triangular-prism roof: ridge along Y (depth d), width w, height h, eaves overhang."""
    bm = bmesh.new()
    hw = w / 2 + over
    hd = d / 2 + over
    pts = [(-hw, -hd, 0), (hw, -hd, 0), (0, -hd, h), (-hw, hd, 0), (hw, hd, 0), (0, hd, h)]
    vs = [bm.verts.new(p) for p in pts]
    for f in [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('roof')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('roof', me)
    SC.collection.objects.link(o)
    o.location = (x, y, z)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    s = bpy.ops.object.transform_apply(location=False)
    o.modifiers.new('sol', 'SOLIDIFY').thickness = .06
    return _fin(o, mat, .015)

def gambrel(w, d, h, x=0, y=0, z=0, mat=None, over=.15):
    """Classic barn roof (two slopes per side), ridge along Y."""
    bm = bmesh.new()
    hw, hd = w / 2 + over, d / 2 + over
    prof = [(-hw, 0), (-hw * .62, h * .62), (0, h), (hw * .62, h * .62), (hw, 0)]
    front = [bm.verts.new((px, -hd, pz)) for px, pz in prof]
    back = [bm.verts.new((px, hd, pz)) for px, pz in prof]
    bm.faces.new(front[::-1])
    bm.faces.new(back)
    for i in range(len(prof) - 1):
        bm.faces.new([front[i], front[i + 1], back[i + 1], back[i]])
    bm.faces.new([front[-1], front[0], back[0], back[-1]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('gam')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('gam', me)
    SC.collection.objects.link(o)
    o.location = (x, y, z)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.ops.object.transform_apply(location=False)
    o.modifiers.new('sol', 'SOLIDIFY').thickness = .07
    return _fin(o, mat, .015)

def prism_wall(w, d, h, peak, x=0, y=0, z=0, mat=None):
    """A house body with a gable end (pentagon prism), ridge along Y."""
    bm = bmesh.new()
    hw, hd = w / 2, d / 2
    prof = [(-hw, 0), (hw, 0), (hw, h), (0, h + peak), (-hw, h)]
    f = [bm.verts.new((px, -hd, pz)) for px, pz in prof]
    b = [bm.verts.new((px, hd, pz)) for px, pz in prof]
    bm.faces.new(f[::-1])
    bm.faces.new(b)
    n = len(prof)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([f[i], f[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('pw')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('pw', me)
    SC.collection.objects.link(o)
    o.location = (x, y, z)
    bpy.context.view_layer.objects.active = o
    return _fin(o, mat, .03)

def gambrel_wall(w, d, h, rh, x=0, y=0, z=0, mat=None):
    bm = bmesh.new()
    hw, hd = w / 2, d / 2
    prof = [(-hw, 0), (hw, 0), (hw, h), (hw * .62, h + rh * .62), (0, h + rh), (-hw * .62, h + rh * .62), (-hw, h)]
    f = [bm.verts.new((px, -hd, pz)) for px, pz in prof]
    b = [bm.verts.new((px, hd, pz)) for px, pz in prof]
    bm.faces.new(f[::-1])
    bm.faces.new(b)
    n = len(prof)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([f[i], f[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('gw')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('gw', me)
    SC.collection.objects.link(o)
    o.location = (x, y, z)
    bpy.context.view_layer.objects.active = o
    return _fin(o, mat, .03)

def plank_x(w, h, x, y, z, mat=None, t=.05):
    """An X brace on a door (front face at y)."""
    L = math.hypot(w, h)
    a = math.atan2(h, w)
    box(L, t, .09, x, y, z + h / 2 - .045, mat or C['white'], .01, ry=-a)
    box(L, t, .09, x, y, z + h / 2 - .045, mat or C['white'], .01, ry=a)

def done(name):
    """Join everything built since the last done() into one object called name."""
    global LIVE
    objs = [o for o in LIVE if o.name in bpy.data.objects]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    o.data.name = name
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    LIVE = []
    return o

# ------------------------------------------------------------------ helpers for repeated bits
def door_barn(w, h, x, y, z, frame=C['white'], fill=C['redD']):
    box(w, .06, h, x, y, z, fill, .01)
    box(w + .1, .07, .08, x, y - .005, z + h, frame, .01)
    box(.08, .07, h, x - w / 2, y - .005, z, frame, .01)
    box(.08, .07, h, x + w / 2, y - .005, z, frame, .01)
    plank_x(w * .92, h * .92, x, y - .03, z + h * .04, frame)

def window(w, h, x, y, z, frame=C['white']):
    box(w, .05, h, x, y, z, C['glass'], .005)
    box(w + .08, .06, .06, x, y - .005, z + h, frame, .01)
    box(w + .08, .06, .06, x, y - .005, z - .05, frame, .01)
    box(.05, .06, h, x, y - .01, z, frame, .005)

def tree_round(x, y, s=1.0, fruit=None, mat=None, seed=0):
    random.seed(seed)
    cyl(.09 * s, 1.0 * s, x, y, 0, C['trunk'], v=8, r2=.06 * s)
    m = mat or C['leaf']
    ball(.62 * s, x, y, 1.25 * s, m, sub=2, jitter=.08)
    ball(.45 * s, x + .38 * s, y + .1 * s, 1.05 * s, m, sub=2, jitter=.1)
    ball(.42 * s, x - .36 * s, y - .12 * s, 1.1 * s, C['leafD'], sub=2, jitter=.1)
    ball(.38 * s, x + .05 * s, y - .3 * s, 1.55 * s, C['leafL'], sub=1, jitter=.08)
    if fruit:
        for k in range(9):
            a = k * 2.4
            ball(.075 * s, x + cos(a) * .55 * s, y + sin(a) * .5 * s - .12 * s, (1.05 + (k % 3) * .2) * s, fruit, sub=1)

def crate(x, y, z, fill=None, s=1.0):
    box(.42 * s, .3 * s, .2 * s, x, y, z, C['woodL'], .015)
    if fill:
        for i in range(3):
            for j in range(2):
                ball(.06 * s, x - .13 * s + i * .13 * s, y - .07 * s + j * .14 * s, z + .2 * s, fill, sub=1)

def awning(w, d, x, y, z, a=C['awnR'], b=C['awnW'], n=6, tilt=.28):
    sw = w / n
    for i in range(n):
        box(sw, d, .04, x - w / 2 + sw * (i + .5), y, z, a if i % 2 == 0 else b, .01, rx=tilt)
        # scallop
        ball(sw * .5, x - w / 2 + sw * (i + .5), y - d / 2 * cos(tilt) - .01, z - d / 2 * sin(tilt) + .02,
             a if i % 2 == 0 else b, sx=1, sy=.25, sz=.45, sub=1)

# =================================================================== STATIONS
# ---------------- tractors
def tractor(kind):
    if kind == 1:   # rusty old tractor
        body, hood = C['rust'], C['rust']
    elif kind == 2:
        body, hood = C['tRed'], C['tRed']
    else:
        body, hood = C['tGreen'], C['tGreen']
    s = 1.0 if kind < 3 else 1.15
    # chassis + hood
    box(.62 * s, 1.15 * s, .42 * s, 0, -.18 * s, .42 * s, body, .08)
    box(.5 * s, .7 * s, .34 * s, 0, -.42 * s, .8 * s, hood, .1)
    box(.44 * s, .05, .3 * s, 0, -.78 * s, .5 * s, C['metalD'], .02)  # grille
    for i in range(4):
        box(.36 * s, .02, .025, 0, -.81 * s, (.55 + i * .06) * s, C['steel'], .005)
    box(.74 * s, .62 * s, .5 * s, 0, .35 * s, .55 * s, body, .07)  # rear body / fenders
    cyl(.05 * s, .55 * s, -.15 * s, -.55 * s, 1.05 * s, C['metalD'] if kind > 1 else C['black'], v=10)  # exhaust
    if kind == 1:
        cyl(.07 * s, .06 * s, -.15 * s, -.55 * s, 1.58 * s, C['rust'], v=10)
    box(.36 * s, .3 * s, .1 * s, 0, .32 * s, 1.05 * s, C['black'], .04)  # seat
    box(.36 * s, .08 * s, .3 * s, 0, .48 * s, 1.1 * s, C['black'], .03)
    cyl(.02, .3 * s, 0, .0, 1.05 * s, C['metalD'], v=6, rx=radians(-25))
    cyl(.13 * s, .03, 0, -.12 * s, 1.31 * s, C['black'], v=14, rx=radians(-25))
    rim = C['rim'] if kind != 1 else C['metalD']
    wheel(.42 * s, .26 * s, .53 * s, .35 * s, .42 * s, rim)
    wheel(.42 * s, .26 * s, -.27 * s, .35 * s, .42 * s, rim)
    wheel(.24 * s, .16 * s, .4 * s, -.55 * s, .24 * s, rim)
    wheel(.24 * s, .16 * s, -.24 * s, -.55 * s, .24 * s, rim)
    if kind >= 2:   # roll cage / canopy
        for xx in (-.33, .33):
            box(.05, .05, .9 * s, xx * s, .6 * s, 1.0 * s, C['black'], .01)
            box(.05, .05, .9 * s, xx * s, .05 * s, 1.0 * s, C['black'], .01)
        box(.82 * s, .78 * s, .06, 0, .33 * s, 1.9 * s, C['white'] if kind == 2 else C['tYel'], .03)
    if kind >= 3:   # glass cab + lights
        box(.62 * s, .5 * s, .8 * s, 0, .33 * s, 1.08 * s, C['glass'], .02)
        for xx in (-.18, .18):
            ball(.05 * s, xx * s, -.8 * s, .95 * s, C['light'], sub=1)
        box(.8 * s, .25 * s, .18 * s, 0, .95 * s, .25 * s, C['metalD'], .03)  # plow hitch
        for i in range(4):
            box(.08, .3 * s, .3 * s, (-.3 + i * .2) * s, 1.1 * s, .05, C['metal'], .02, rx=radians(30))

def combine():
    s = 1.0
    box(1.1, 1.6, .9, 0, .25, .55, C['tGreen'], .12)
    box(.95, 1.2, .5, 0, .45, 1.45, C['tGreen'], .1)
    box(.7, .6, .75, 0, -.25, 1.45, C['glass'], .04)
    box(.82, .7, .08, 0, -.25, 2.22, C['tYel'], .03)
    wheel(.55, .3, .7, -.15, .55, C['rim'])
    wheel(.55, .3, -.4, -.15, .55, C['rim'])
    wheel(.32, .2, .62, .85, .32, C['rim'])
    wheel(.32, .2, -.42, .85, .32, C['rim'])
    # header reel at the front
    box(2.3, .5, .22, 0, -.95, .12, C['tYel'], .05)
    cyl(.22, 2.2, -1.1, -1.05, .55, C['tYel'], v=12, ry=radians(90))
    for i in range(6):
        a = i * pi / 3
        box(2.1, .04, .04, 0, -1.05 + cos(a) * .22, .55 + sin(a) * .22, C['metalD'], .005)
    box(.2, .5, .3, 0, -.65, .35, C['tGreen'], .03)
    # unloading auger
    cyl(.09, 1.6, .45, .9, 1.6, C['tYel'], v=10, rx=radians(-90), rz=radians(-35))
    cyl(.05, .5, 0, .9, 1.9, C['metalD'], v=8)

# ---------------- coops (chickens are added by the game, they wander)
def coop(kind):
    if kind == 1:
        for xx in (-.45, .45):
            for yy in (-.3, .3):
                box(.07, .07, .35, xx, yy, 0, C['woodD'], .01)
        box(1.1, .8, .65, 0, 0, .35, C['red'], .05)
        gable(1.1, .8, .45, 0, 0, 1.0, C['roofB'])
        box(.3, .05, .3, -.2, -.42, .5, C['black'], .01)
        box(.25, .6, .04, -.2, -.8, .02, C['woodL'], .01, rx=radians(30))
        box(.18, .05, .18, .28, -.42, .7, C['cream'], .01)
    elif kind == 2:
        box(1.4, 1.0, .9, 0, .2, 0, C['red'], .05)
        gable(1.4, 1.0, .55, 0, .2, .9, C['roofB'])
        door_barn(.45, .6, -.25, -.31, 0)
        window(.3, .25, .35, -.31, .45)
        # wire yard in front
        for i in range(6):
            x = -.95 + i * .38
            cyl(.03, .5, x, -.95, 0, C['woodD'], v=6)
        box(1.95, .02, .03, 0, -.95, .48, C['woodD'], .005)
        box(1.95, .01, .4, 0, -.96, .05, C['metal'], 0)
    elif kind == 3:
        gambrel_wall(1.7, 1.4, .8, .7, 0, .1, 0, C['red'])
        gambrel(1.7, 1.4, .7, 0, .1, .8, C['roof'])
        door_barn(.6, .7, 0, -.61, 0)
        window(.32, .26, 0, -.61, 1.05)
        for xx in (-.6, .6):
            window(.25, .2, xx, -.61, .45)
        box(1.8, 1.6, .05, 0, .1, 0, C['woodD'], .01)
    else:
        box(2.3, 1.2, .8, 0, .2, 0, C['white'], .05)
        gable(2.3, 1.2, .5, 0, .2, .8, C['red'])
        for i in range(5):
            box(.28, .05, .2, -.9 + i * .45, -.41, .45, C['glass'], .01)
        for i in range(3):
            cyl(.12, .35, -.7 + i * .7, .2, 1.15, C['metal'], v=12)
            cyl(.16, .06, -.7 + i * .7, .2, 1.5, C['metal'], v=12)
        door_barn(.5, .6, .9, -.41, 0)
        box(.5, .2, .25, -.85, -.55, 0, C['woodL'], .02)  # egg crates
        for i in range(3):
            ball(.05, -1.0 + i * .14, -.55, .27, C['cream'], sub=1, sz=1.25)

# ---------------- irrigation
def well(kind):
    if kind == 1:   # hand pump + trough
        box(1.1, .45, .35, .15, 0, 0, C['wood'], .04)
        box(.98, .35, .05, .15, 0, .31, C['water'], 0)
        cyl(.08, .75, -.55, 0, 0, C['tGreen'], v=12)
        box(.12, .3, .12, -.55, -.12, .55, C['tGreen'], .02)
        cyl(.025, .45, -.55, .08, .75, C['metalD'], v=6, rx=radians(55))
        cyl(.14, .1, -.55, 0, 0, C['stone'], v=12)
    elif kind == 2:  # sprinkler line
        cyl(.05, 2.0, -1.0, 0, .12, C['metal'], v=10, ry=radians(90))
        for i in range(3):
            x = -.75 + i * .75
            cyl(.03, .35, x, 0, .12, C['metalD'], v=8)
            cyl(.07, .06, x, 0, .47, C['tYel'], v=10)
            box(.18, .03, .03, x, 0, .5, C['metalD'], .005)
        box(.4, .3, .35, 1.05, 0, 0, C['blue'], .04)
        cyl(.08, .1, 1.05, -.16, .2, C['metalD'], v=10, rx=radians(90))
    else:  # water tower + drip
        for xx in (-.35, .35):
            for yy in (-.35, .35):
                box(.07, .07, 1.3, xx, yy, 0, C['woodD'], .01)
        box(.85, .85, .06, 0, 0, 1.3, C['woodD'], .01)
        cyl(.5, .8, 0, 0, 1.36, C['blue'], v=20, bevel=.04)
        cyl(.55, .22, 0, 0, 2.16, C['blue'], v=20, r2=.05)
        cyl(.04, 1.3, .2, -.2, 0, C['metal'], v=8)
        for i in range(3):
            cyl(.02, 1.8, -.9, -.8 + i * .5, .02, C['black'], v=6, ry=radians(90))

# ---------------- farm stand
def stand(kind):
    if kind == 1:
        box(1.5, .6, .75, 0, 0, 0, C['wood'], .04)
        for xx in (-.72, .72):
            box(.07, .07, 1.5, xx, .28, 0, C['woodD'], .01)
            box(.07, .07, 1.25, xx, -.28, 0, C['woodD'], .01)
        awning(1.7, .8, 0, 0, 1.45, C['awnR'], C['awnW'])
        crate(-.45, -.05, .75, C['tomato'])
        crate(0, -.05, .75, C['carrot'])
        crate(.45, -.05, .75, C['lettuce'])
        box(.7, .04, .3, 0, -.31, .35, C['cream'], .01)
    elif kind == 2:
        prism_wall(1.8, 1.3, 1.0, .5, 0, .2, 0, C['woodL'])
        gable(1.8, 1.3, .5, 0, .2, 1.0, C['roofG'])
        box(1.2, .05, .5, 0, -.46, .45, C['glass'], .01)
        door_barn(.4, .75, .6, -.46, 0, C['white'], C['woodD'])
        awning(1.9, .5, 0, -.6, 1.05, C['awnG'], C['awnW'], n=7)
        crate(-.5, -.75, 0, C['pump'])
        crate(-.05, -.75, 0, C['apple'])
        box(.9, .05, .3, 0, -.47, 1.15, C['cream'], .01)
    else:
        for i, (xx, a, b) in enumerate([(-.65, C['awnR'], C['awnW']), (.65, C['awnY'], C['awnW'])]):
            box(1.0, .7, .65, xx, 0, 0, C['wood'], .03)
            for x2 in (-.45, .45):
                for y2 in (-.32, .32):
                    cyl(.03, 1.45, xx + x2, y2, 0, C['metal'], v=6)
            cyl(.75, .45, xx, 0, 1.45, a, v=4, r2=.02, rz=radians(45))
            crate(xx - .22, -.05, .65, C['berry'] if i == 0 else C['corn'])
            crate(xx + .22, -.05, .65, C['lettuce'] if i == 0 else C['pump'])
        box(.6, .05, .7, 0, -.55, 0, C['woodD'], .01)

# ---------------- silos
def corrugate(r, h, x, y, z, mat, rings=6):
    cyl(r, h, x, y, z, mat, v=24)
    for i in range(rings):
        cyl(r + .015, .03, x, y, z + (i + .5) * h / rings, C['metalD'], v=24)

def silo(kind):
    if kind == 1:
        corrugate(.6, .9, 0, 0, 0, C['metal'], 4)
        cyl(.66, .45, 0, 0, .9, C['metal'], v=24, r2=.08)
        cyl(.1, .12, 0, 0, 1.33, C['metalD'], v=10)
        box(.25, .05, .35, 0, -.6, 0, C['metalD'], .01)
    elif kind == 2:
        cyl(.5, 2.6, 0, 0, 0, C['white'], v=24, bevel=.02)
        for i in range(5):
            cyl(.515, .05, 0, 0, .3 + i * .5, C['red'], v=24)
        ball(.5, 0, 0, 2.6, C['red'], sz=.75, sub=2)
        for i in range(10):
            box(.16, .03, .03, 0, -.52, .2 + i * .24, C['metalD'], .005)
        box(.03, .03, 2.4, -.08, -.53, .1, C['metalD'], 0)
        box(.03, .03, 2.4, .08, -.53, .1, C['metalD'], 0)
    else:
        for xx in (-.5, .5):
            cyl(.45, 2.9, xx, 0, 0, C['steel'], v=24, bevel=.02)
            for i in range(6):
                cyl(.465, .03, xx, 0, .25 + i * .45, C['metalD'], v=24)
            cyl(.48, .4, xx, 0, 2.9, C['steel'], v=24, r2=.08)
        cyl(.06, 1.2, -.5, 0, 3.2, C['metalD'], v=8, ry=radians(90))
        box(.7, .5, .6, 0, -.6, 0, C['red'], .04)
        gable(.7, .5, .25, 0, -.6, .6, C['roof'])

# ---------------- barns for cows (cows are added by the game)
def cowbarn(kind):
    if kind == 1:
        prism_wall(1.5, 1.2, .9, .5, 0, .1, 0, C['red'])
        gable(1.5, 1.2, .5, 0, .1, .9, C['roof'])
        door_barn(.55, .7, 0, -.51, 0)
        box(.12, .05, .12, 0, -.51, 1.1, C['white'], .01)
    elif kind == 2:
        gambrel_wall(2.0, 1.5, .95, .8, 0, .1, 0, C['red'])
        gambrel(2.0, 1.5, .8, 0, .1, .95, C['roof'])
        door_barn(.7, .85, 0, -.66, 0)
        box(.4, .05, .3, 0, -.66, 1.15, C['white'], .01)
        box(.32, .055, .22, 0, -.665, 1.19, C['woodD'], .01)
        for xx in (-.7, .7):
            window(.25, .22, xx, -.66, .5)
    else:
        gambrel_wall(2.4, 1.6, 1.05, .9, -.3, .1, 0, C['red'])
        gambrel(2.4, 1.6, .9, -.3, .1, 1.05, C['roof'])
        door_barn(.8, .95, -.3, -.71, 0)
        window(.4, .3, -.3, -.71, 1.35)
        cyl(.45, 2.8, 1.35, .2, 0, C['white'], v=20)
        ball(.45, 1.35, .2, 2.8, C['roof'], sz=.7)
        for i in range(4):
            cyl(.46, .05, 1.35, .2, .4 + i * .6, C['red'], v=20)

# ---------------- orchards
def orchard(kind):
    if kind == 1:
        for i, (x, y) in enumerate([(-.6, -.3), (.1, .3), (.65, -.35)]):
            cyl(.04, .7, x, y, 0, C['trunk'], v=6)
            ball(.28, x, y, .85, C['leafL'], sub=1, jitter=.1)
            cyl(.015, .8, x + .12, y, 0, C['woodL'], v=4)
            cyl(.12, .05, x, y, 0, C['soilD'], v=10)
    elif kind == 2:
        for i, (x, y) in enumerate([(-.6, -.45), (.6, -.45), (-.6, .55), (.6, .55)]):
            tree_round(x, y, .72, C['apple'], seed=i)
    else:
        for i, (x, y) in enumerate([(-.8, -.5), (0, -.6), (.8, -.5), (-.8, .5), (0, .45), (.8, .5)]):
            tree_round(x, y, .62, C['apple'], seed=10 + i)
        for i in range(3):
            crate(-.4 + i * .4, -1.05, 0, C['apple'], .9)
        box(.06, .06, 1.2, .38, -.85, 0, C['woodL'], .01, rx=radians(-15))

# ---------------- greenhouse
def greenhouse(kind):
    w, d = (1.8, 1.3) if kind == 1 else (2.3, 1.6)
    h = .8 if kind == 1 else .95
    box(w + .1, d + .1, .12, 0, 0, 0, C['white'], .02)
    for y in (-d / 2, d / 2):
        box(w, .03, h, 0, y, .12, C['glass'], 0)
    for x in (-w / 2, w / 2):
        box(.03, d, h, x, 0, .12, C['glass'], 0)
    # arched roof made of panels
    n = 8
    for i in range(n):
        a0 = pi * i / n
        a1 = pi * (i + 1) / n
        xm = -cos((a0 + a1) / 2) * w / 2
        zm = .12 + h + sin((a0 + a1) / 2) * w * .32
        seg = math.hypot((cos(a1) - cos(a0)) * w / 2, (sin(a1) - sin(a0)) * w * .32)
        ang = math.atan2((sin(a1) - sin(a0)) * w * .32, -(cos(a1) - cos(a0)) * w / 2)
        box(seg + .01, d, .02, xm, 0, zm - .01, C['glass'], 0, ry=-ang)
        box(.04, d + .04, .04, -cos(a1) * w / 2, 0, .12 + h + sin(a1) * w * .32 - .02, C['white'], .01)
    for x in (-w / 2, w / 2):
        for y in (-d / 2, d / 2):
            box(.05, .05, h, x, y, .12, C['white'], .01)
    for row in range(3):
        y = -d / 3 + row * d / 3
        box(w * .85, .22, .18, 0, y, .12, C['soil'], .02)
        for k in range(6):
            ball(.09, -w * .38 + k * w * .15, y, .38, C['leaf'] if (k + row) % 2 else C['leafL'], sub=1, jitter=.15)
            if kind == 2 and k % 2 == 0:
                ball(.04, -w * .38 + k * w * .15 + .05, y - .05, .42, C['tomato'], sub=1)
    if kind == 2:
        for x in (-.5, .5):
            box(.35, .05, .3, x, -d / 2 - .03, .6, C['metalD'], .01)
            cyl(.12, .04, x, -d / 2 - .06, .75, C['steel'], v=10, rx=radians(90))
        box(.5, .4, .5, w / 2 + .35, 0, 0, C['white'], .04)

# ---------------- solar
def solar(kind):
    rows = 2 if kind == 1 else 3
    cols = 3 if kind == 1 else 4
    for r in range(rows):
        y = -.55 + r * (1.1 / max(1, rows - 1)) if rows > 1 else 0
        for c in range(cols):
            x = -(cols - 1) * .32 + c * .64
            cyl(.03, .45, x, y + .1, 0, C['metal'], v=6)
            box(.6, .42, .03, x, y, .5, C['solarF'], .01, rx=radians(-28))
            box(.56, .38, .02, x, y - .005, .515, C['sky'], .005, rx=radians(-28))
            for k in range(1, 3):
                box(.005, .38, .025, x - .28 + k * .186, y - .005, .517, C['solarF'], 0, rx=radians(-28))
    if kind == 2:
        box(.35, .3, .55, 1.45, .3, 0, C['white'], .04)
        box(.2, .03, .12, 1.45, .14, .35, C['tGreen'], .01)

# =================================================================== ENVIRONMENT
def big_barn():
    gambrel_wall(6.0, 4.2, 2.6, 2.2, 0, 0, 0, C['red'])
    gambrel(6.0, 4.2, 2.2, 0, 0, 2.6, C['roof'])
    door_barn(2.0, 2.2, 0, -2.11, 0)
    box(1.1, .06, .9, 0, -2.11, 3.0, C['redD'], .02)
    box(1.2, .07, .08, 0, -2.12, 3.9, C['white'], .01)
    box(1.2, .07, .08, 0, -2.12, 3.0, C['white'], .01)
    for xx in (-2.1, 2.1):
        window(.6, .5, xx, -2.11, 1.3)
        box(.14, .1, 2.6, xx * 1.42, -2.11, 0, C['white'], .02)
    cyl(.18, .5, 0, 0, 4.8, C['white'], v=4, rz=radians(45))
    gable(.5, .5, .35, 0, 0, 5.3, C['roof'], .06)
    box(.6, .04, .3, 0, -2.13, 4.25, C['cream'], .01)

def farmhouse():
    prism_wall(3.0, 2.4, 1.8, 1.1, 0, 0, 0, C['cream'])
    gable(3.0, 2.4, 1.1, 0, 0, 1.8, C['redD'])
    box(3.4, .9, .12, 0, -1.6, 0, C['woodL'], .02)
    for xx in (-1.5, 1.5, -.4, .4):
        box(.08, .08, 1.15, xx, -1.95, .12, C['white'], .01)
    box(3.3, 1.0, .06, 0, -1.6, 1.25, C['roofB'], .02, rx=radians(-12))
    door_barn(.5, 1.0, 0, -1.21, 0, C['white'], C['woodD'])
    for xx in (-.95, .95):
        window(.5, .5, xx, -1.21, .6)
    window(.4, .4, 0, -1.21, 2.05)
    box(.4, .4, 1.0, .9, .5, 2.4, C['stone'], .03)

def windmill():
    cyl(.75, 4.6, 0, 0, 0, C['white'], v=8, r2=.35, bevel=.03)
    cyl(.42, .5, 0, 0, 4.6, C['red'], v=8, r2=.1)
    box(.5, .4, .4, 0, -.25, 4.4, C['red'], .04)
    window(.3, .35, 0, -.6, .2)
    box(.3, .05, .4, 0, -.52, 2.0, C['glass'], .01)

def windmill_blades():
    cyl(.12, .3, 0, 0, 0, C['woodD'], v=10, rx=radians(90))
    for i in range(4):
        a = i * pi / 2 + radians(12)
        box(.12, .06, 2.2, 0, -.15, 0, C['woodL'], .01, ry=a)
        cx, cz = sin(a) * 1.4, cos(a) * 1.4
        box(.55, .03, 1.5, cx + cos(a) * .25, -.18, cz - sin(a) * .25 - .75, C['white'], .01, ry=a)

def hay_round():
    cyl(.5, .7, -.35, 0, .5, C['hay'], v=18, ry=radians(90), bevel=.06)
    cyl(.2, .72, -.36, 0, .5, C['straw'], v=12, ry=radians(90))

def hay_square():
    box(.9, .5, .45, 0, 0, 0, C['hay'], .06)
    box(.92, .04, .47, 0, -.13, -.01, C['woodD'], .005)
    box(.92, .04, .47, 0, .13, -.01, C['woodD'], .005)

def fence_seg():
    for x in (-.55, .55):
        box(.1, .1, .85, x, 0, 0, C['woodL'], .02)
    for z in (.3, .62):
        box(1.2, .05, .1, 0, 0, z, C['woodL'], .015)

def fence_white():
    for x in (-.55, 0, .55):
        box(.08, .06, .7, x, 0, 0, C['white'], .01)
        cyl(.06, .08, x, 0, .7, C['white'], v=4, r2=.0)
    box(1.2, .04, .07, 0, -.04, .45, C['white'], .01)
    box(1.2, .04, .07, 0, -.04, .2, C['white'], .01)

def pine(s=1):
    cyl(.1, .5, 0, 0, 0, C['trunk'], v=8)
    for i, (r, h, z) in enumerate([(.85, 1.3, .4), (.65, 1.1, 1.1), (.42, .9, 1.75)]):
        cyl(r, h, 0, 0, z, C['leafD'] if i % 2 == 0 else C['leaf'], v=9, r2=.02, bevel=.03)

def bush():
    ball(.45, 0, 0, .3, C['leaf'], sz=.75, jitter=.12)
    ball(.35, .35, .1, .25, C['leafD'], sz=.75, jitter=.12)
    ball(.3, -.3, -.05, .22, C['leafL'], sz=.8, jitter=.12)

def flowers():
    for i in range(7):
        a = i * 2.3
        x, y = cos(a) * .3 * (i % 3 + 1) / 2, sin(a) * .3 * (i % 3 + 1) / 2
        cyl(.012, .25, x, y, 0, C['leafD'], v=4)
        ball(.06, x, y, .27, [C['flowerY'], C['flowerP'], C['flowerW']][i % 3], sub=1, sz=.6)

def rock():
    ball(.4, 0, 0, .12, C['stone'], sz=.55, sub=1, jitter=.18)
    ball(.25, .35, .1, .07, C['stone'], sz=.6, sub=1, jitter=.2)

def scarecrow():
    box(.06, .06, 1.5, 0, 0, 0, C['woodD'], .01)
    box(1.0, .06, .06, 0, 0, 1.05, C['woodD'], .01)
    box(.4, .2, .55, 0, 0, .7, C['blue'], .05)
    box(.9, .14, .16, 0, 0, 1.0, C['awnR'], .04)
    ball(.17, 0, 0, 1.42, C['straw'], sub=2)
    cyl(.32, .04, 0, 0, 1.52, C['straw'], v=16)
    cyl(.16, .22, 0, 0, 1.55, C['straw'], v=16, r2=.1)

def mailbox():
    box(.06, .06, .9, 0, 0, 0, C['woodD'], .01)
    box(.22, .4, .2, 0, 0, .9, C['metal'], .06)
    box(.03, .03, .2, .13, .05, 1.05, C['awnR'], .005)

def trough():
    box(1.0, .4, .35, 0, 0, 0, C['metalD'], .04)
    box(.9, .3, .02, 0, 0, .3, C['water'], 0)

def lamp_post():
    cyl(.05, 2.2, 0, 0, 0, C['black'], v=8)
    box(.5, .05, .05, .22, 0, 2.15, C['black'], .01)
    cyl(.14, .14, .45, 0, 1.95, C['black'], v=10, r2=.06)
    ball(.08, .45, 0, 1.95, C['light'], sub=1)

# ---------------- animals (single meshes; the game moves and bobs them)
def cow():
    box(.9, .5, .5, 0, 0, .45, C['cream'], .14)
    for (x, y, s) in [(.15, -.26, .16), (-.25, .26, .13), (-.3, -.26, .1), (.25, .26, .1)]:
        ball(s, x, y, .78, C['cowB'], sx=1.2, sy=.25, sz=.9, sub=1)
    for x in (-.32, .32):
        for y in (-.17, .17):
            box(.12, .12, .45, x, y, 0, C['cream'], .03)
            box(.13, .13, .08, x, y, 0, C['cowB'], .02)
    box(.32, .32, .3, .52, 0, .75, C['cream'], .1)
    box(.12, .26, .16, .72, 0, .74, C['pink'], .05)
    for y in (-.12, .12):
        cyl(.025, .14, .55, y, 1.02, C['cream'], v=6, rx=radians(-40 if y < 0 else 40))
        box(.06, .14, .07, .5, y * 1.9, .92, C['cowB'], .02)
        ball(.035, .66, y * .8, .88, C['black'], sub=1)
    cyl(.02, .35, -.46, 0, .55, C['cream'], v=6, ry=radians(-25))
    ball(.07, -.42, 0, .62, C['pink'], sub=1, sz=.8)

def chicken():
    ball(.17, 0, 0, .2, C['white'], sx=1.2, sz=1.0, sub=2)
    ball(.1, .14, 0, .38, C['white'], sub=2)
    box(.07, .05, .04, .25, 0, .37, C['beak'], .01)
    box(.06, .03, .08, .14, 0, .47, C['comb'], .01)
    ball(.02, .19, -.07, .41, C['black'], sub=1)
    ball(.02, .19, .07, .41, C['black'], sub=1)
    ball(.09, -.16, 0, .28, C['white'], sx=.8, sy=.5, sz=1.1, sub=1)
    for y in (-.05, .05):
        cyl(.015, .1, 0, y, 0, C['beak'], v=4)

def pig():
    ball(.3, 0, 0, .32, C['pink'], sx=1.4, sz=.95, sub=2)
    cyl(.09, .05, .42, 0, .34, C['pink'], v=12, ry=radians(90))
    for y in (-.1, .1):
        box(.08, .1, .1, .3, y, .52, C['pink'], .02, ry=radians(20))
        ball(.025, .36, y * .7, .42, C['black'], sub=1)
    for x in (-.22, .22):
        for y in (-.13, .13):
            box(.08, .08, .14, x, y, 0, C['pink'], .02)

# ---------------- crops (one plant; the game instances whole rows)
def sprout():
    for i in range(2):
        box(.08, .03, .14, (i - .5) * .06, 0, .05, C['leafL'], .01, ry=radians(-30 + i * 60))
    cyl(.01, .07, 0, 0, 0, C['leafL'], v=4)

def lettuce():
    for i in range(7):
        a = i * 2.4
        ball(.12, cos(a) * .07, sin(a) * .07, .09, C['lettuce'] if i % 2 else C['leafL'], sx=1.1, sz=.7, sub=1, jitter=.1)
    ball(.09, 0, 0, .14, C['leafL'], sub=1)

def corn():
    cyl(.025, 1.2, 0, 0, 0, C['leaf'], v=5)
    for i in range(4):
        a = i * 1.7
        box(.5, .03, .07, cos(a) * .2, sin(a) * .2, .35 + i * .2, C['leafL'] if i % 2 else C['leaf'], .01,
            rz=a, ry=radians(-25))
    ball(.06, .05, .03, .62, C['corn'], sz=2.4, sub=1)
    cyl(.015, .2, 0, 0, 1.2, C['wheat'], v=4)

def pumpkin():
    for i in range(3):
        a = i * 2.1
        box(.3, .03, .14, cos(a) * .15, sin(a) * .15, .02, C['leaf'], .02, rz=a)
    for i in range(6):
        a = i * pi / 3
        ball(.12, cos(a) * .07, sin(a) * .07, .12, C['pump'], sx=.8, sy=.8, sz=1.0, sub=1)
    cyl(.025, .1, 0, 0, .2, C['trunk'], v=5)

def wheat():
    for i in range(7):
        a = i * 2.5
        x, y = cos(a) * .05 * (i % 3), sin(a) * .05 * (i % 3)
        cyl(.008, .55, x, y, 0, C['wheat'], v=4, rx=radians(5 * (i % 3 - 1)))
        ball(.025, x, y, .62, C['wheat'], sz=3, sub=1)

def strawberry():
    for i in range(5):
        a = i * 1.3
        box(.16, .03, .12, cos(a) * .06, sin(a) * .06, .04, C['leaf'] if i % 2 else C['leafD'], .02, rz=a, ry=radians(-20))
    for i in range(3):
        a = i * 2.1 + .5
        ball(.04, cos(a) * .12, sin(a) * .12, .05, C['berry'], sz=1.3, sub=1)

def carrots():
    for i in range(4):
        box(.03, .1, .22, (i - 1.5) * .03, 0, .02, C['leafL'], .01, rx=radians(-15 + i * 10))
    cyl(.04, .05, 0, 0, 0, C['carrot'], v=8)

def crop_row():
    """A long mounded soil bed the crops sit on."""
    box(4.2, .42, .1, 0, 0, 0, C['soil'], .04)

def apple_tree_big():
    tree_round(0, 0, 1.4, C['apple'], seed=3)

def tree_a():
    tree_round(0, 0, 1.25, None, seed=5)

def tree_b():
    tree_round(0, 0, 1.0, None, C['leafL'], seed=9)

def sign_post():
    box(.08, .08, 1.3, -.5, 0, 0, C['woodD'], .01)
    box(.08, .08, 1.3, .5, 0, 0, C['woodD'], .01)
    box(1.3, .08, .55, 0, -.02, .7, C['woodL'], .03)

# =================================================================== BUILD
ASSETS = [
    ('tractor_1', lambda: tractor(1)), ('tractor_2', lambda: tractor(2)), ('tractor_3', lambda: tractor(3)), ('tractor_4', combine),
    ('coop_1', lambda: coop(1)), ('coop_2', lambda: coop(2)), ('coop_3', lambda: coop(3)), ('coop_4', lambda: coop(4)),
    ('well_1', lambda: well(1)), ('well_2', lambda: well(2)), ('well_3', lambda: well(3)),
    ('stand_1', lambda: stand(1)), ('stand_2', lambda: stand(2)), ('stand_3', lambda: stand(3)),
    ('silo_1', lambda: silo(1)), ('silo_2', lambda: silo(2)), ('silo_3', lambda: silo(3)),
    ('cow_1', lambda: cowbarn(1)), ('cow_2', lambda: cowbarn(2)), ('cow_3', lambda: cowbarn(3)),
    ('orchard_1', lambda: orchard(1)), ('orchard_2', lambda: orchard(2)), ('orchard_3', lambda: orchard(3)),
    ('green_1', lambda: greenhouse(1)), ('green_2', lambda: greenhouse(2)),
    ('solar_1', lambda: solar(1)), ('solar_2', lambda: solar(2)),
    ('big_barn', big_barn), ('farmhouse', farmhouse), ('windmill', windmill), ('windmill_blades', windmill_blades),
    ('hay_round', hay_round), ('hay_square', hay_square), ('fence_seg', fence_seg), ('fence_white', fence_white),
    ('pine', pine), ('bush', bush), ('flowers', flowers), ('rock', rock), ('scarecrow', scarecrow), ('mailbox', mailbox),
    ('trough', trough), ('lamp_post', lamp_post), ('tree_a', tree_a), ('tree_b', tree_b), ('apple_tree', apple_tree_big),
    ('sign_post', sign_post),
    ('cow', cow), ('chicken', chicken), ('pig', pig),
    ('crop_sprout', sprout), ('crop_lettuce', lettuce), ('crop_corn', corn), ('crop_pumpkin', pumpkin),
    ('crop_wheat', wheat), ('crop_strawberry', strawberry), ('crop_carrot', carrots), ('crop_row', crop_row),
]

only = [a for a in sys.argv if a.startswith('only=')]
names = only[0][5:].split(',') if only else None
built = []
for name, fn in ASSETS:
    if names and name not in names:
        continue
    bpy.context.scene.cursor.location = (0, 0, 0)
    fn()
    o = done(name)
    built.append(o)
    print(f'{name}: {len(o.data.polygons)} faces')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                          export_normals=True, export_materials='EXPORT', export_cameras=False,
                          export_lights=False, export_animations=False)
print('exported', OUT, len(built), 'assets')
