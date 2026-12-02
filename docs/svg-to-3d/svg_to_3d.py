#!/usr/bin/env python3
"""SVG → 立体（押し出し）GLB / OBJ。無料・ローカル・AI不要の動くサンプル。
使い方:  python3 svg_to_3d.py in.svg out.glb [--depth 0.2] [--scale 0.01] [--samples 24]
必要: pip install trimesh shapely svgpathtools mapbox_earcut numpy
色つきSVG: 図形の fill 色をそのまま使います（fill が無い図形は灰色）。
"""
import sys, re, argparse
import numpy as np
from svgpathtools import svg2paths2
import trimesh
from shapely.geometry import Polygon
from shapely.ops import unary_union

def hex_rgba(c):
    if not c or c in ("none", "transparent"): return None
    c = c.strip().lower()
    names = {"black": "#000000", "white": "#ffffff", "red": "#ff0000", "green": "#008000", "blue": "#0000ff", "yellow": "#ffff00", "orange": "#ffa500", "gray": "#808080", "grey": "#808080"}
    c = names.get(c, c)
    m = re.match(r"#([0-9a-f]{6})$", c) or re.match(r"#([0-9a-f]{3})$", c)
    if not m: return [160, 160, 160, 255]
    h = m.group(1)
    if len(h) == 3: h = "".join(x * 2 for x in h)
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)] + [255]

def subpath_points(path, samples):
    pts = []
    for seg in path:
        n = 2 if seg.__class__.__name__ == "Line" else samples
        for i in range(n):
            z = seg.point(i / n); pts.append((z.real, -z.imag))   # SVGのy下向き → 3Dのy上向き
    return pts

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("svg"); ap.add_argument("out")
    ap.add_argument("--depth", type=float, default=0.2, help="厚み（モデル単位）"); ap.add_argument("--scale", type=float, default=0.01, help="SVGの1px → 何単位か")
    ap.add_argument("--samples", type=int, default=24, help="曲線の分割数"); ap.add_argument("--layer", type=float, default=0.02, help="色ごとに少し厚みを足して重なりを表現")
    a = ap.parse_args()
    paths, attrs, _ = svg2paths2(a.svg)
    meshes = []; z0 = 0.0
    for path, at in zip(paths, attrs):
        fill = at.get("fill"); st = (at.get("style") or "")
        m = re.search(r"fill:\s*([^;]+)", st)
        if m: fill = m.group(1)
        rgba = hex_rgba(fill if fill is not None else "#999999")
        if rgba is None: continue
        polys = []
        for sp in path.continuous_subpaths():
            pts = subpath_points(type(path)(*sp), a.samples)
            if len(pts) >= 3:
                p = Polygon(pts)
                if not p.is_valid: p = p.buffer(0)
                if not p.is_empty: polys.append(p)
        if not polys: continue
        # 穴（ドーナツ）: 面積の大きい順に、内側に入るものは 穴として ひく
        polys.sort(key=lambda p: -p.area); shape = polys[0]
        for p in polys[1:]:
            shape = shape.difference(p) if shape.contains(p) else shape.union(p)
        geoms = list(shape.geoms) if hasattr(shape, "geoms") else [shape]
        for g in geoms:
            if g.is_empty or g.area <= 0: continue
            mesh = trimesh.creation.extrude_polygon(g, a.depth / a.scale)
            mesh.apply_translation([0, 0, z0 / a.scale]); mesh.visual.face_colors = rgba
            meshes.append(mesh)
        z0 += a.layer
    if not meshes: sys.exit("図形が 見つかりませんでした（path / rect / circle などを使った SVG にしてください）")
    scene = trimesh.util.concatenate(meshes)
    scene.apply_scale(a.scale); scene.apply_translation(-scene.bounds.mean(axis=0) * [1, 1, 0])
    scene.export(a.out)
    print("OK", a.out, "頂点", len(scene.vertices), "面", len(scene.faces), "サイズ", np.round(scene.extents, 3))

if __name__ == "__main__": main()
