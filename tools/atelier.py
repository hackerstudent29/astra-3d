"""Generate original fittings in Blender. Dimensions in metres, Y up in glTF."""

import bpy, bmesh, os, sys
from math import sin, cos, pi
from mathutils import Vector

out = sys.argv[sys.argv.index("--") + 1]


def v(x, y, z):
    return Vector((x, -z, y))


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export(name):
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(os.path.abspath(out), name + ".glb"),
        export_format="GLB",
        export_apply=True,
    )


def mat(name, c, metal=0, r=0.4):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*c, 1)
    m.metallic = metal
    m.roughness = r
    return m


def mesh(m, pts, faces, smooth=False, bevel=0):
    data = bpy.data.meshes.new(m.name)
    data.from_pydata(pts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(data)
    bm.free()
    o = bpy.data.objects.new(m.name, data)
    bpy.context.scene.collection.objects.link(o)
    data.materials.append(m)
    if smooth or bevel:
        for f in data.polygons:
            f.use_smooth = True
    if bevel:
        mod = o.modifiers.new("Edge", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return o


def loft(m, rings, smooth=False, b=0):
    n = len(rings[0])
    faces = [list(range(n)), list(range(n * (len(rings) - 1), n * len(rings)))]
    for j in range(len(rings) - 1):
        for i in range(n):
            k = j * n + i
            l = j * n + (i + 1) % n
            faces.append([k, l, l + n, k + n])
    return mesh(m, sum(rings, []), faces, smooth, b)


def box(m, x, y, z, w, h, d, b=0.004):
    return loft(
        m,
        [
            [
                v(x + i * w / 2, y + s * h / 2, z + j * d / 2)
                for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            ]
            for s in [-1, 1]
        ],
        False,
        b,
    )


def rod(m, a, c, r, n=12, end=None):
    a = v(*a)
    c = v(*c)
    axis = (c - a).normalized()
    u = axis.orthogonal().normalized()
    w = axis.cross(u)
    return loft(
        m,
        [
            [
                p + rad * (u * cos(i * 2 * pi / n) + w * sin(i * 2 * pi / n))
                for i in range(n)
            ]
            for p, rad in [(a, r), (c, end or r)]
        ],
        True,
        min(0.003, r * 0.1),
    )


def ball(m, x, y, z, w, h, d):
    return loft(
        m,
        [
            [
                v(
                    x + w * cos(a) * cos(i * pi / 12),
                    y + h * sin(a),
                    z + d * cos(a) * sin(i * pi / 12),
                )
                for i in range(24)
            ]
            for a in [(j - 6) * 0.26 for j in range(13)]
        ],
        True,
    )


def palette():
    global dark, chrome, glass, led, red, brass, coal
    dark = mat("Obsidian", (0.009, 0.011, 0.015), 0.25, 0.32)
    chrome = mat("Platinum", (0.59, 0.62, 0.67), 0.91, 0.19)
    glass = mat("Smoke", (0.025, 0.045, 0.062), 0.56, 0.083)
    led = mat("Glow", (0.98, 0.8, 0.52))
    red = mat("Ruby", (0.48, 0.006, 0.008), 0.37, 0.17)
    brass = mat("Champagne", (0.59, 0.337, 0.136), 0.81, 0.25)
    coal = mat("Graphite", (0.036, 0.034, 0.038), 0.25, 0.37)


start()
palette()
paint = mat("Argent", (0.59, 0.64, 0.71), 0.77, 0.18)
tire = mat("Tyre", (0.013, 0.012, 0.014), 0, 0.71)


# Sculpted shoulders, narrowing at the waist and rising over the wheel arches.
def body(m, stations):
    rings = []
    for z, w, y, h in stations:
        half = [
            (0, 1),
            (0.5, 0.99),
            (0.78, 1.02),
            (0.93, 0.94),
            (0.99, 0.78),
            (1, 0.58),
            (0.97, 0.33),
            (0.9, 0.08),
            (0.82, 0),
        ]
        rings.append(
            [
                v(i * w, y + j * h, z)
                for i, j in half + [(-i, j) for i, j in half[:0:-1]]
            ]
        )
    loft(m, rings, True)


body(
    paint,
    [
        (-2.36, 0.63, 0.17, 0.32),
        (-2.29, 0.88, 0.15, 0.41),
        (-2.08, 0.97, 0.14, 0.51),
        (-1.72, 1, 0.15, 0.63),
        (-1.45, 1, 0.15, 0.655),
        (-1.13, 0.98, 0.15, 0.635),
        (-0.84, 0.96, 0.15, 0.6),
        (-0.28, 0.94, 0.15, 0.55),
        (0.35, 0.94, 0.15, 0.54),
        (0.88, 1, 0.15, 0.62),
        (1.35, 1.02, 0.15, 0.69),
        (1.68, 1.02, 0.15, 0.66),
        (2.13, 0.98, 0.15, 0.56),
        (2.29, 0.91, 0.15, 0.52),
    ],
)
body(
    glass,
    [
        (-1.13, 0.8, 0.695, 0.043),
        (-0.91, 0.85, 0.69, 0.12),
        (-0.36, 0.8, 0.677, 0.413),
        (-0.05, 0.78, 0.668, 0.528),
        (0.36, 0.78, 0.663, 0.547),
        (0.74, 0.81, 0.67, 0.51),
        (1.34, 0.88, 0.704, 0.265),
        (1.86, 0.82, 0.746, 0.044),
    ],
)
body(
    paint,
    [
        (-0.39, 0.624, 1.076, 0.038),
        (-0.23, 0.69, 1.126, 0.05),
        (0.04, 0.722, 1.164, 0.062),
        (0.48, 0.718, 1.166, 0.067),
        (0.83, 0.73, 1.12, 0.069),
        (1.5, 0.76, 0.87, 0.06),
        (1.94, 0.69, 0.757, 0.04),
    ],
)
box(dark, 0, 0.13, 0, 1.86, 0.086, 4.53, 0.038)
box(dark, 0, 0.118, -2.21, 1.89, 0.053, 0.45, 0.025)
for s in [-1, 1]:
    for z in [-1.48, 1.46]:
        # Wheels, ventilated discs and split spokes
        def hub(m, x, r, d):
            rod(m, (s * x, 0.365, z), (s * (x + d), 0.365, z), r, 56)

        hub(tire, 0.81, 0.365, 0.229)
        hub(dark, 1.038, 0.294, 0.009)
        hub(coal, 1.047, 0.215, 0.008)
        box(red, 1.056 * s, 0.365, z + 0.16, 0.02, 0.199, 0.066, 0.009)
        for i in range(10):
            a = i * pi / 5
            for j in [-1, 1]:
                rod(
                    chrome,
                    (1.08 * s, 0.365 + 0.057 * cos(a), z + 0.057 * sin(a)),
                    (
                        1.056 * s,
                        0.365 + 0.273 * cos(a + j * 0.13),
                        z + 0.273 * sin(a + j * 0.13),
                    ),
                    0.012,
                    6,
                    0.007,
                )
        hub(chrome, 1.055, 0.061, 0.032)
        hub(dark, 1.087, 0.037, 0.004)
        for i in range(32):
            a = i * pi / 16
            b = a + pi / 16
            rod(
                chrome,
                (1.055 * s, 0.365 + 0.274 * cos(a), z + 0.274 * sin(a)),
                (1.055 * s, 0.365 + 0.274 * cos(b), z + 0.274 * sin(b)),
                0.009,
                6,
            )
    box(dark, s * 0.606, 0.312, -2.301, 0.54, 0.279, 0.128, 0.06)
    for i in range(9):
        box(coal, s * (0.394 + i * 0.053), 0.31, -2.369, 0.009, 0.214, 0.009, 0)
    for i in range(4):
        x = s * (0.514 + i * 0.092)
        box(dark, x, 0.547 + i * 0.012, -2.236, 0.114, 0.067, 0.136, 0.022)
        box(led, x, 0.549 + i * 0.012, -2.308, 0.068, 0.022, 0.012, 0.005)
    rod(paint, (s * 0.85, 0.742, -0.98), (s * 0.667, 1.144, -0.22), 0.034)
    rod(dark, (s * 0.82, 0.819, -0.63), (s * 1.04, 0.861, -0.59), 0.019)
    ball(paint, s * 1.052, 0.875, -0.601, 0.127, 0.06, 0.085)
    ball(glass, s * 1.052, 0.875, -0.56, 0.105, 0.045, 0.059)
    box(dark, s * 0.946, 0.178, 0, 0.087, 0.094, 2.33, 0.027)
    loft(
        dark,
        [
            [
                v(s * x, y, z)
                for y, z in [(0.23, 0.32), (0.61, 0.7), (0.69, 1.12), (0.25, 1.05)]
            ]
            for x in [0.91, 1.002]
        ],
        False,
        0.025,
    )
    for i in range(20):

        def arc(a):
            return (
                s * (0.76 + 0.245 * sin(a)),
                0.718 + 0.443 * cos(a),
                0.402 + 0.639 * sin(a),
            )

        rod(paint, arc(pi * i / 20), arc(pi * (i + 1) / 20), 0.032)
    box(red, s * 0.49, 0.554, 2.284, 0.78, 0.033, 0.028, 0.01)
    rod(chrome, (s * 0.61, 0.225, 2.19), (s * 0.61, 0.225, 2.32), 0.085, 24)
    rod(dark, (s * 0.61, 0.225, 2.32), (s * 0.61, 0.225, 2.326), 0.071, 24)
box(chrome, 0, 0.335, -2.358, 0.591, 0.462, 0.117, 0.058)
box(dark, 0, 0.331, -2.373, 0.556, 0.441, 0.119, 0.055)
for i in range(-7, 8):
    box(coal, i * 0.032, 0.34, -2.435, 0.008, 0.351, 0.009, 0)
ball(brass, 0, 0.481, -2.444, 0.034, 0.023, 0.009)
export("car")
start()
palette()
white = mat("Porcelain", (0.88, 0.874, 0.83), 0.24, 0.23)
teak = mat("Teak", (0.385, 0.175, 0.068))


# Waterline at local y=0
def deck(m, x0, x1, y, h, w, sweep=0, b=0.06):
    def loop(a, l, r, width):
        path = [
            (l, 0.74),
            (l + 0.2, 0.94),
            (l + 0.8, 1),
            (r - (r - l) * 0.36, 1),
            (r - (r - l) * 0.22, 0.93),
            (r - (r - l) * 0.1, 0.72),
            (r - 0.48, 0.31),
            (r, 0.035),
        ]
        return [
            v(x, a, s * width * z)
            for s in (1, -1)
            for x, z in (path if s == 1 else path[::-1])
        ]

    loft(m, [loop(y, x0, x1, w), loop(y + h, x0 + sweep, x1 + sweep, w)], False, b)


deck(dark, -12, 10.6, -0.84, 1.03, 2.72, 0.64)
deck(white, -11.6, 11.1, 0.15, 2.16, 2.83, 1.25)
deck(teak, -10.45, 12.31, 2.31, 0.064, 2.8)
deck(white, -12.48, -9, 0.29, 0.17, 2.42)
for k, (left, right, width) in enumerate(
    [(-8.8, 7.6, 2.49), (-7.25, 5.61, 2.24), (-4.36, 3.2, 1.67)]
):
    y = 2.37 + k * 2.18
    deck(white, left, right, y, 0.38, width, -0.25)
    deck(glass, left - 0.25, right - 0.25, y + 0.38, 1.46, width, -0.94)
    deck(white, left - 1.97, right - 0.51, y + 1.84, 0.34, width + 0.24, -0.21)
    for s in [-1, 1]:
        for j in range(int((right - left) * 0.61)):
            x = left + 0.4 + j
            box(led, x, y + 1.67, s * (width + 0.012), 0.95, 0.068, 0.022)
            box(brass, x - 0.48, y + 1.11, s * width, 0.046, 1.47, 0.05)
            box(led, x - 0.27, y + 0.598, s * (width + 0.013), 0.365, 0.35, 0.022)
        for j in range(4):
            x = left - 1.69 + j * 0.42
            rod(chrome, (x, y, s * width), (x, y + 0.79, s * width), 0.021)
        rod(
            chrome,
            (left - 1.69, y + 0.79, s * width),
            (left, y + 0.79, s * width),
            0.032,
        )
for s in [-1, 1]:
    box(glass, -3.3, 1.31, s * 2.836, 9.87, 0.58, 0.06, 0.029)
    for i in range(10):
        box(led, -7.77 + i, 1.39, s * 2.87, 0.723, 0.253, 0.021)
        box(white, -8.24 + i, 1.32, s * 2.88, 0.063, 0.63, 0.04)
    for j in range(18):

        def rail(t):
            return (t, 3.17, s * (2.72 - 0.055 * max(0, t - 4) ** 2))

        a = rail(2 + j * 0.5)
        b = rail(2.5 + j * 0.5)
        rod(chrome, a, b, 0.028)
        rod(chrome, a, (a[0], 2.34, a[2]), 0.016)
    ball(white, -2.3, 9.45, s * 0.97, 0.47, 0.57, 0.47)
    rod(white, (-1.52, 8.76, s * 0.87), (-2.56, 10.05, s * 0.3), 0.18)
rod(chrome, (-2.53, 9.76, 0), (-2.95, 11.36, 0), 0.068)
box(white, -2.56, 10, 0, 0.45, 0.173, 2.9)
export("boat")
start()
palette()
stone = mat("Nero", (0.065, 0.052, 0.046), 0.13, 0.19)
tile = [
    mat(
        "Zellige" + str(i),
        (0.027 + i * 0.009, 0.025 + i * 0.009, 0.029 + i * 0.01),
        0.31,
        0.23 + i * 0.038,
    )
    for i in range(4)
]
# Full-height wall of handleless joinery with recessed, tiled working niche
box(dark, -10.79, 1.34, 9, 0.085, 2.68, 4.97)
for z in [6.961, 11.039]:
    box(coal, -10.43, 1.348, z, 0.704, 2.68, 0.881, 0.009)
    for y, h in [(0.455, 0.87), (1.46, 1.1), (2.349, 0.65)]:
        box(dark, -10.062, y, z, 0.03, h, 0.865)
    box(brass, -10.035, 1.46, z + 0.337, 0.023, 0.99, 0.014)
for y in [1.218, 1.789]:
    box(glass, -10.03, y, 6.961, 0.047, 0.54, 0.78)
    box(chrome, -9.993, y + 0.162, 6.961, 0.035, 0.023, 0.664)
    box(led, -9.999, y + 0.214, 6.961, 0.017, 0.012, 0.078)
box(dark, -10.455, 0.45, 9, 0.661, 0.857, 3.19)
for i in range(5):
    for y in [0.284, 0.672]:
        box(coal, -10.099, y, 7.724 + i * 0.638, 0.05, 0.373, 0.63)
for j in range(5):
    for i in range(34):
        box(
            tile[(i * 17 + j * 3 + i * j) % 4],
            -10.734,
            1.055 + j * 0.303,
            7.45 + i * 0.094,
            0.034,
            0.298,
            0.09,
            0.003,
        )
for y in [1.72, 2.109, 2.52]:
    box(dark, -10.583, y, 9, 0.319, 0.024, 3.205)
    box(led, -10.451, y - 0.015, 9, 0.026, 0.008, 3.177, 0)
box(coal, -10.46, 2.607, 9, 0.768, 0.165, 3.199)
# Separate stone pieces surround actual openings for two basins
for x, w in [(-10.735, 0.13), (-10.085, 0.17)]:
    box(stone, x, 0.887, 9, w, 0.05, 3.2)
for z, d in [(7.94, 1.08), (9, 0.04), (10.06, 1.08)]:
    box(stone, -10.42, 0.887, z, 0.501, 0.05, d)
for z in [8.74, 9.26]:
    box(dark, -10.42, 0.788, z, 0.5, 0.031, 0.478)
    for s in [-1, 1]:
        box(dark, -10.42, 0.844, z + s * 0.232, 0.5, 0.129, 0.014)
        box(dark, -10.42 + s * 0.24, 0.844, z, 0.019, 0.129, 0.478)
    rod(chrome, (-10.42, 0.801, z), (-10.42, 0.806, z), 0.039)
rod(dark, (-10.682, 0.91, 9), (-10.682, 1.19, 9), 0.019)
for i in range(16):

    def tap(t):
        return (-10.553 - 0.129 * cos(t), 1.19 + 0.129 * sin(t), 9)

    rod(dark, tap(i * pi / 16), tap((i + 1) * pi / 16), 0.018)
rod(brass, (-10.424, 1.19, 9), (-10.424, 1.137, 9), 0.019)
box(dark, -8.39, 0.44, 9.2, 0.781, 0.87, 3.139)
box(stone, -8.3, 0.893, 9.2, 1.125, 0.074, 3.29, 0.009)
for s in [-1, 1]:
    for j in range(20):
        box(coal, -8.78 + j * 0.047, 0.459, 9.2 + s * 1.585, 0.026, 0.791, 0.057)
for i in range(66):
    box(coal, -7.99, 0.458, 7.666 + i * 0.047, 0.052, 0.791, 0.026)
box(brass, -7.964, 0.827, 9.2, 0.016, 0.009, 3.138)
box(glass, -8.49, 0.936, 9.3, 0.594, 0.012, 0.886)
for z in [8.16, 9.19, 10.22]:
    box(dark, -7.458, 0.69, z, 0.418, 0.071, 0.487, 0.034)
    for j in [-1, 1]:
        for s in [-1, 1]:
            rod(
                coal,
                (-7.458 + 0.19 * j, 0.013, z + 0.223 * s),
                (-7.458 + 0.135 * j, 0.661, z + 0.153 * s),
                0.016,
            )
        rod(
            brass,
            (-7.458 + 0.177 * j, 0.206, z - 0.205),
            (-7.458 + 0.177 * j, 0.206, z + 0.205),
            0.01,
        )
for s in [-1, 1]:
    rod(dark, (-8.3, 2.7, 9.2 + s), (-8.3, 2.083, 9.2 + s), 0.006)
    rod(brass, (-8.3, 2.08, 9.2 + s), (-8.3 + 0.25 * s, 2.08, 9.2 + 1.22 * s), 0.014)
for i in [0, 1]:
    a = (-8.3 - 0.25 * i, 2.08 + 0.063 * i, 7.91)
    c = (-8.3 + 0.25 * i, 2.08 - 0.063 * i, 10.49)
    rod(brass, a, c, 0.018)
    rod(led, (a[0], a[1] - 0.016, a[2]), (c[0], c[1] - 0.016, c[2]), 0.009)
for x, y, z, r in [(-8.49, 0.945, 9.28, 0.16), (-10.57, 1.735, 8.11, 0.114)]:
    rod(red, (x, y, z), (x, y + r * 0.78, z), r, 36)
    ball(red, x, y + r * 0.78, z, r, 0.034, r)
    ball(brass, x, y + r * 0.78 + 0.044, z, 0.03, 0.02, 0.03)
    for s in [-1, 1]:
        box(red, x, y + r * 0.58, z + s * r, 0.041, 0.024, 0.11)
for z in [8.05, 8.17, 8.29]:
    rod(red, (-8.11, 0.93, z), (-8.11, 1.026, z), 0.045, 24)
export("kitchen")
