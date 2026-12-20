"""モンスター絵の 道具（cairo）。ぜんぶ オリジナルの かんたんな 形の くみあわせ。虫・クモ・エビカニ・かたつむり・ミミズ系は 描かない。"""
import math, colorsys
import cairocffi as cairo

W = H = 512
GROUND = 470

def C(h, s=0.7, l=0.58):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360.0, max(0, min(1, l)), max(0, min(1, s))); return (r, g, b)
def lighten(c, k): return tuple(min(1, v + (1 - v) * k) for v in c)
def darken(c, k):
    h, l, s = colorsys.rgb_to_hls(*c); r, g, b = colorsys.hls_to_rgb(h, max(0, l * (1 - k)), min(1, s * 1.05)); return (r, g, b)
def outline_of(c):
    h, l, s = colorsys.rgb_to_hls(*c); return colorsys.hls_to_rgb(h, max(0.1, min(0.26, l * 0.38)), min(1, s * 0.9 + 0.05))
def rgba(c, a=1.0): return (c[0], c[1], c[2], a)

# ---- パス（形） ----
def ell(cx, cy, rx, ry, rot=0):
    def f(ctx):
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(rx, ry); ctx.new_sub_path(); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    return f
def rrect(x, y, w, h, r):
    def f(ctx):
        r2 = min(r, w / 2, h / 2); ctx.new_sub_path()
        ctx.arc(x + w - r2, y + r2, r2, -math.pi / 2, 0); ctx.arc(x + w - r2, y + h - r2, r2, 0, math.pi / 2)
        ctx.arc(x + r2, y + h - r2, r2, math.pi / 2, math.pi); ctx.arc(x + r2, y + r2, r2, math.pi, 1.5 * math.pi); ctx.close_path()
    return f
def poly(pts, round_=0):
    def f(ctx):
        ctx.new_sub_path(); ctx.move_to(*pts[0])
        for p in pts[1:]: ctx.line_to(*p)
        ctx.close_path()
    return f
def blob(pts):   # なめらかな とじた 曲線（Catmull-Rom）
    def f(ctx):
        n = len(pts); ctx.new_sub_path(); ctx.move_to(*pts[0])
        for i in range(n):
            p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
            ctx.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
        ctx.close_path()
    return f
def dome(cx, by, w, h):   # 平らな そこの まるい やま
    def f(ctx):
        ctx.new_sub_path(); ctx.move_to(cx - w / 2, by - h * 0.12)
        ctx.curve_to(cx - w / 2, by - h * 0.78, cx - w * 0.3, by - h, cx, by - h); ctx.curve_to(cx + w * 0.3, by - h, cx + w / 2, by - h * 0.78, cx + w / 2, by - h * 0.12)
        ctx.curve_to(cx + w / 2, by - h * 0.02, cx + w * 0.4, by, cx + w * 0.3, by); ctx.line_to(cx - w * 0.3, by); ctx.curve_to(cx - w * 0.4, by, cx - w / 2, by - h * 0.02, cx - w / 2, by - h * 0.12); ctx.close_path()
    return f
def star(cx, cy, ro, ri, n=5, rot=-math.pi / 2):
    pts = []
    for i in range(n * 2):
        r = ro if i % 2 == 0 else ri; a = rot + i * math.pi / n; pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return poly(pts)

# ---- ぬる ----
def _bbox(ctx, parts):
    ctx.new_path()
    for p in parts: p(ctx)
    x0, y0, x1, y1 = ctx.path_extents(); ctx.new_path(); return x0, y0, x1, y1

def shape(ctx, parts, col, ow=7, shine=True, flat=False, outline=None, alpha=1.0, shine_at=None):
    if not isinstance(parts, (list, tuple)): parts = [parts]
    oc = outline or outline_of(col)
    x0, y0, x1, y1 = _bbox(ctx, parts); w, h = x1 - x0, y1 - y0
    if ow > 0:
        ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(ow * 2)
        for p in parts: ctx.new_path(); p(ctx); ctx.set_source_rgba(*rgba(oc)); ctx.stroke()
    if flat: g = cairo.SolidPattern(*rgba(col, alpha))
    else:
        g = cairo.RadialGradient(x0 + w * 0.36, y0 + h * 0.28, 0, x0 + w * 0.5, y0 + h * 0.5, max(w, h) * 0.78)
        g.add_color_stop_rgba(0, *rgba(lighten(col, 0.42), alpha)); g.add_color_stop_rgba(0.5, *rgba(col, alpha)); g.add_color_stop_rgba(1, *rgba(darken(col, 0.24), alpha))
    for p in parts: ctx.new_path(); p(ctx); ctx.set_source(g); ctx.fill()
    if shine and not flat and w > 60 and h > 50:
        ctx.save(); ctx.new_path()
        for p in parts: p(ctx)
        ctx.clip()
        sx, sy = shine_at or (x0 + w * 0.3, y0 + h * 0.2)
        ctx.new_path(); ell(sx, sy, w * 0.17, h * 0.085, -0.5)(ctx); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.fill()
        ctx.new_path(); ell(sx - w * 0.12, sy + h * 0.1, w * 0.035, w * 0.035)(ctx); ctx.set_source_rgba(1, 1, 1, 0.4); ctx.fill()
        # したの てりかえし
        ctx.new_path(); ell(x0 + w * 0.5, y1 - h * 0.04, w * 0.4, h * 0.1)(ctx); ctx.set_source_rgba(*lighten(col, 0.5), 0.22); ctx.fill()
        ctx.restore()
    ctx.new_path()

def line(ctx, pts, col, wd=6, cap=True):
    ctx.set_line_width(wd); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_source_rgba(*rgba(col))
    ctx.new_path(); ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    ctx.stroke()
def curve(ctx, p0, p1, p2, p3, col, wd=6):
    ctx.set_line_width(wd); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*rgba(col)); ctx.new_path(); ctx.move_to(*p0); ctx.curve_to(*p1, *p2, *p3); ctx.stroke()
def fill(ctx, path, col, a=1.0): ctx.new_path(); path(ctx); ctx.set_source_rgba(*rgba(col, a)); ctx.fill(); ctx.new_path()

INK = (0.1, 0.09, 0.14)
PINK = (1.0, 0.55, 0.65)

# ---- かお ----
def face(ctx, x, y, s, eye="round", mouth="smile", cheek=True, ink=INK, cheek_col=PINK, brow=False, gap=0.27):
    """x,y＝目の たかさの まんなか。s＝かおの はば の めやす"""
    ex = s * gap
    if eye in ("round", "big", "angry", "tiny"):
        rx, ry = {"round": (0.075, 0.105), "big": (0.1, 0.14), "angry": (0.075, 0.1), "tiny": (0.045, 0.06)}[eye]
        for sg in (-1, 1):
            cx = x + sg * ex
            fill(ctx, ell(cx, y, s * rx, s * ry), ink)
            if eye != "tiny":
                fill(ctx, ell(cx - s * rx * 0.25, y - s * ry * 0.35, s * rx * 0.38, s * rx * 0.38), (1, 1, 1))
                fill(ctx, ell(cx + s * rx * 0.3, y + s * ry * 0.35, s * rx * 0.2, s * rx * 0.2), (1, 1, 1), 0.8)
            if eye == "angry": line(ctx, [(cx + sg * s * 0.1, y - s * 0.2), (cx - sg * s * 0.08, y - s * 0.1)], ink, max(4, s * 0.035))
    elif eye == "happy":
        for sg in (-1, 1): curve(ctx, (x + sg * ex - s * 0.08, y + s * 0.03), (x + sg * ex - s * 0.04, y - s * 0.1), (x + sg * ex + s * 0.04, y - s * 0.1), (x + sg * ex + s * 0.08, y + s * 0.03), ink, max(4, s * 0.035))
    elif eye == "sleep":
        for sg in (-1, 1): curve(ctx, (x + sg * ex - s * 0.08, y - s * 0.02), (x + sg * ex - s * 0.04, y + s * 0.07), (x + sg * ex + s * 0.04, y + s * 0.07), (x + sg * ex + s * 0.08, y - s * 0.02), ink, max(4, s * 0.035))
    elif eye == "one":
        fill(ctx, ell(x, y, s * 0.2, s * 0.24), (1, 1, 1)); ctx.new_path(); ell(x, y, s * 0.2, s * 0.24)(ctx); ctx.set_source_rgba(*rgba(ink)); ctx.set_line_width(max(4, s * 0.03)); ctx.stroke()
        fill(ctx, ell(x + s * 0.02, y + s * 0.02, s * 0.11, s * 0.14), ink); fill(ctx, ell(x - s * 0.02, y - s * 0.04, s * 0.04, s * 0.04), (1, 1, 1))
    elif eye == "hollow":   # ガイコツ・おばけ：まっくろな あな
        for sg in (-1, 1): fill(ctx, ell(x + sg * ex, y, s * 0.1, s * 0.13), ink); fill(ctx, ell(x + sg * ex - s * 0.025, y - s * 0.04, s * 0.025, s * 0.025), (1, 1, 1), 0.9)
    elif eye == "star":
        for sg in (-1, 1): fill(ctx, star(x + sg * ex, y, s * 0.12, s * 0.055), ink)
    my = y + s * 0.2
    if cheek:
        for sg in (-1, 1): fill(ctx, ell(x + sg * (ex + s * 0.1), y + s * 0.13, s * 0.09, s * 0.055), cheek_col, 0.75)
    lw = max(4, s * 0.032)
    if mouth == "smile": curve(ctx, (x - s * 0.09, my), (x - s * 0.04, my + s * 0.07), (x + s * 0.04, my + s * 0.07), (x + s * 0.09, my), ink, lw)
    elif mouth == "open":
        def m(c): c.new_sub_path(); c.move_to(x - s * 0.11, my - s * 0.02); c.curve_to(x - s * 0.1, my + s * 0.16, x + s * 0.1, my + s * 0.16, x + s * 0.11, my - s * 0.02); c.close_path()
        fill(ctx, m, (0.78, 0.2, 0.32)); fill(ctx, ell(x, my + s * 0.085, s * 0.055, s * 0.035), PINK)
        ctx.new_path(); m(ctx); ctx.set_source_rgba(*rgba(ink)); ctx.set_line_width(lw * 0.8); ctx.stroke()
    elif mouth == "cat":
        curve(ctx, (x - s * 0.1, my - s * 0.005), (x - s * 0.07, my + s * 0.06), (x - s * 0.02, my + s * 0.05), (x, my), ink, lw); curve(ctx, (x, my), (x + s * 0.02, my + s * 0.05), (x + s * 0.07, my + s * 0.06), (x + s * 0.1, my - s * 0.005), ink, lw)
    elif mouth == "fang":
        def m(c): c.new_sub_path(); c.move_to(x - s * 0.12, my - s * 0.03); c.curve_to(x - s * 0.1, my + s * 0.14, x + s * 0.1, my + s * 0.14, x + s * 0.12, my - s * 0.03); c.close_path()
        fill(ctx, m, (0.5, 0.1, 0.2)); fill(ctx, poly([(x - s * 0.1, my - s * 0.025), (x - s * 0.05, my - s * 0.025), (x - s * 0.075, my + s * 0.045)]), (1, 1, 1)); fill(ctx, poly([(x + s * 0.1, my - s * 0.025), (x + s * 0.05, my - s * 0.025), (x + s * 0.075, my + s * 0.045)]), (1, 1, 1))
        ctx.new_path(); m(ctx); ctx.set_source_rgba(*rgba(ink)); ctx.set_line_width(lw * 0.8); ctx.stroke()
    elif mouth == "o": fill(ctx, ell(x, my + s * 0.02, s * 0.045, s * 0.055), (0.6, 0.15, 0.25)); ctx.new_path(); ell(x, my + s * 0.02, s * 0.045, s * 0.055)(ctx); ctx.set_source_rgba(*rgba(ink)); ctx.set_line_width(lw * 0.7); ctx.stroke()
    elif mouth == "flat": line(ctx, [(x - s * 0.07, my + s * 0.02), (x + s * 0.07, my + s * 0.02)], ink, lw)
    elif mouth == "teeth":
        def m(c): c.new_sub_path(); rrect(x - s * 0.16, my - s * 0.03, s * 0.32, s * 0.1, s * 0.03)(c)
        fill(ctx, m, (1, 1, 1)); ctx.new_path(); m(ctx); ctx.set_source_rgba(*rgba(ink)); ctx.set_line_width(lw * 0.8); ctx.stroke()
        for i in range(-2, 3): line(ctx, [(x + i * s * 0.065, my - s * 0.03), (x + i * s * 0.065, my + s * 0.07)], ink, lw * 0.5)
    elif mouth == "beak": pass

def new_canvas():
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(sf); ctx.set_antialias(cairo.ANTIALIAS_BEST); return sf, ctx
def ground_shadow(ctx, cx, rx, ry=16, a=0.18):
    fill(ctx, ell(cx, GROUND + 6, rx, ry), (0, 0, 0), a)
