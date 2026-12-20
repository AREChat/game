#!/usr/bin/env python3
"""AREBuild：ふつうの スライム（あお）を、まるい もちがた（ドーム）で 描きなおす。正面 _f・横 _s・うしろ _b の 3まい。
使い方: python3 tools/py/g17_blue_slime.py game17/sprites"""
import sys, os, io
sys.path.insert(0, os.path.dirname(__file__))
from g17_monsters_lib import *
from PIL import Image
import cairocffi as cairo

dst = sys.argv[1]; SW, SH = 800, 680; BY = 630; WD, HT = 660, 410
col = C(203, 0.88, 0.63)

def draw(view):
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, SW, SH); ctx = cairo.Context(sf); ctx.set_antialias(cairo.ANTIALIAS_BEST)
    cx = SW / 2; w = WD if view != "s" else WD * 0.9
    shape(ctx, dome(cx, BY, w, HT), col, ow=9, shine_at=(cx - w * 0.2, BY - HT * 0.78))
    # ほほ・ハイライトの ふやし（大きな つや）
    ctx.save(); ctx.new_path(); dome(cx, BY, w, HT)(ctx); ctx.clip()
    ctx.new_path(); ell(cx + w * 0.3, BY - HT * 0.62, w * 0.05, HT * 0.1, 0.5)(ctx); ctx.set_source_rgba(1, 1, 1, 0.35); ctx.fill(); ctx.restore()
    if view == "f": face(ctx, cx, BY - HT * 0.5, 420, "big", "open", gap=0.25)
    elif view == "s": face(ctx, cx - w * 0.27, BY - HT * 0.5, 380, "big", "open", gap=0.12)
    buf = io.BytesIO(); sf.write_to_png(buf); buf.seek(0); return Image.open(buf).convert("RGBA")

ims = {v: draw(v) for v in "fsb"}
import numpy as np
H = 0; boxes = {}
for v, im in ims.items():
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 8); boxes[v] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); H = max(H, ys.max() + 1 - ys.min())
sc = 0.88; HOUT = 520   # たかさは ほかの スライムの 箱（520）に そろえ、本体は ひくめ（頭の うえは あけておく）
for v, im in ims.items():
    x0, y0, x1, y1 = boxes[v]; pad = 4; cv = Image.new("RGBA", (x1 - x0 + pad * 2, round(HOUT / sc)), (0, 0, 0, 0))
    cv.alpha_composite(im.crop((x0, y0, x1, y1)), (pad, cv.height - (y1 - y0) - pad))
    cv = cv.resize((round(cv.width * sc), HOUT), Image.LANCZOS); fn = os.path.join(dst, f"slime_{v}.png"); cv.save(fn, optimize=True); print(fn, cv.size)
