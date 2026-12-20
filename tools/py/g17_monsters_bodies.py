from g17_monsters_lib import *
import math

G = GROUND
def acc(ctx, kind, x, y, w, c):
    """あたまの うえの かざり。 x,y＝あたまの てっぺん、w＝あたまの はば"""
    g1, g2 = C(115, 0.6, 0.45), C(100, 0.6, 0.55)
    if kind == "sprout":
        curve(ctx, (x, y + 6), (x, y - w * 0.08), (x, y - w * 0.1), (x, y - w * 0.14), outline_of(g1), 7)
        shape(ctx, ell(x - w * 0.1, y - w * 0.16, w * 0.1, w * 0.05, -0.5), g2, ow=4, shine=False); shape(ctx, ell(x + w * 0.1, y - w * 0.18, w * 0.1, w * 0.05, 0.5), g2, ow=4, shine=False)
    elif kind == "leaf":
        shape(ctx, ell(x + w * 0.06, y - w * 0.05, w * 0.13, w * 0.06, -0.7), g2, ow=4, shine=False)
    elif kind == "horns":
        for sg in (-1, 1): shape(ctx, poly([(x + sg * w * 0.2, y + 14), (x + sg * w * 0.34, y + 22), (x + sg * w * 0.33, y - w * 0.16)]), (0.97, 0.92, 0.78), ow=5, shine=False)
    elif kind == "bow":
        bx, by = x + w * 0.2, y + w * 0.04; col = c.get("acc", C(340, 0.8, 0.65))
        shape(ctx, poly([(bx, by), (bx - w * 0.15, by - w * 0.09), (bx - w * 0.15, by + w * 0.09)]), col, ow=4, shine=False); shape(ctx, poly([(bx, by), (bx + w * 0.15, by - w * 0.09), (bx + w * 0.15, by + w * 0.09)]), col, ow=4, shine=False); shape(ctx, ell(bx, by, w * 0.04, w * 0.04), darken(col, 0.15), ow=4, shine=False)
    elif kind == "crown":
        shape(ctx, poly([(x - w * 0.2, y + 12), (x - w * 0.22, y - w * 0.14), (x - w * 0.1, y - w * 0.04), (x, y - w * 0.17), (x + w * 0.1, y - w * 0.04), (x + w * 0.22, y - w * 0.14), (x + w * 0.2, y + 12)]), (1, 0.82, 0.2), ow=5, shine=False)
        for dx in (-0.1, 0.1): fill(ctx, ell(x + w * dx, y - w * 0.015, w * 0.025, w * 0.025), (0.9, 0.2, 0.3))
        fill(ctx, ell(x, y - w * 0.015, w * 0.03, w * 0.03), (0.3, 0.6, 1))
    elif kind == "hat":
        col = c.get("acc", C(270, 0.55, 0.38))
        shape(ctx, poly([(x - w * 0.16, y + 14), (x + w * 0.16, y + 14), (x + w * 0.06, y - w * 0.3), (x - w * 0.04, y - w * 0.36)]), col, ow=5, shine=False)
        shape(ctx, ell(x, y + 14, w * 0.3, w * 0.06), col, ow=5, shine=False); fill(ctx, rrect(x - w * 0.15, y - w * 0.02, w * 0.3, w * 0.05, 4), (1, 0.8, 0.3))
    elif kind == "nightcap":
        col = c.get("acc", C(220, 0.55, 0.6))
        shape(ctx, blob([(x - w * 0.22, y + 16), (x - w * 0.12, y - w * 0.12), (x + w * 0.12, y - w * 0.2), (x + w * 0.3, y - w * 0.12), (x + w * 0.22, y + 16)]), col, ow=5, shine=False); shape(ctx, ell(x + w * 0.3, y - w * 0.08, w * 0.05, w * 0.05), (1, 1, 1), ow=4, shine=False)
    elif kind == "flame":
        shape(ctx, blob([(x, y - w * 0.22), (x + w * 0.07, y - w * 0.08), (x + w * 0.11, y), (x, y + 10), (x - w * 0.11, y), (x - w * 0.06, y - w * 0.1)]), (1, 0.55, 0.12), ow=4, shine=False)
        fill(ctx, ell(x, y - w * 0.03, w * 0.04, w * 0.06), (1, 0.9, 0.35))
    elif kind == "ice":
        for dx, hh in ((-0.14, 0.13), (0, 0.2), (0.14, 0.12)): shape(ctx, poly([(x + w * dx - w * 0.05, y + 12), (x + w * dx + w * 0.05, y + 12), (x + w * dx, y - w * hh)]), (0.75, 0.93, 1), ow=4, shine=False)
    elif kind == "star":
        shape(ctx, star(x, y - w * 0.1, w * 0.1, w * 0.045), (1, 0.85, 0.25), ow=4, shine=False)
    elif kind == "halo":
        ctx.new_path(); ell(x, y - w * 0.06, w * 0.17, w * 0.045)(ctx); ctx.set_source_rgba(1, 0.85, 0.3, 1); ctx.set_line_width(9); ctx.stroke()
    elif kind == "flower":
        col = c.get("acc", C(340, 0.8, 0.7))
        for i in range(5): a = i * 2 * math.pi / 5; fill(ctx, ell(x + math.cos(a) * w * 0.05, y - w * 0.05 + math.sin(a) * w * 0.05, w * 0.04, w * 0.04), col)
        fill(ctx, ell(x, y - w * 0.05, w * 0.025, w * 0.025), (1, 0.85, 0.3))
    elif kind == "tuft":   # はね 1まい
        shape(ctx, ell(x + w * 0.02, y - w * 0.02, w * 0.03, w * 0.075, 0.45), c["c1"], ow=4, shine=False)


def hemi(ctx, pts_x0, pts_x1, y, n, amp):
    """うえから みて したの はしを なみ形に（ゆうれいの すそ）"""
    w = (pts_x1 - pts_x0) / n
    for i in range(n):
        xa, xb = pts_x1 - i * w, pts_x1 - (i + 1) * w
        ctx.curve_to(xa - w * 0.1, y + amp * 1.3, xb + w * 0.1, y + amp * 1.3, xb, y)

# ---------- からだ ----------
def b_slime(ctx, c, o):
    ground_shadow(ctx, 256, 190); w, h = 380 * o.get("sx", 1), 290 * o.get("sy", 1)
    shape(ctx, dome(256, G, w, h), c["c1"])
    face(ctx, 256, G - h * 0.5, 300 * o.get("sx", 1), o.get("eye", "round"), o.get("mouth", "smile")); acc(ctx, o.get("acc"), 256, G - h, w * 0.8, c)

def b_ghost(ctx, c, o):
    ground_shadow(ctx, 256, 140, 12, 0.12)
    def body(cx):
        cx.new_sub_path(); cx.move_to(118, 420); cx.curve_to(108, 170, 170, 56, 256, 56); cx.curve_to(342, 56, 404, 170, 394, 420)
        hemi(cx, 118, 394, 420, 4, 34); cx.close_path()
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 150, 290, 36, 24, sg * 0.7), c["c1"], ow=6, shine=False)
    shape(ctx, body, c["c1"], shine_at=(190, 120))
    face(ctx, 256, 230, 290, o.get("eye", "round"), o.get("mouth", "o")); acc(ctx, o.get("acc"), 256, 74, 250, c)

def b_golem(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    for sg in (-1, 1): shape(ctx, rrect(256 + sg * 160 - 40, 260, 80, 150, 36), c["c2"], ow=6)
    shape(ctx, [rrect(120, 150, 272, 300, 56), ell(256, 160, 120, 38)], c["c1"])
    for sg in (-1, 1): shape(ctx, rrect(256 + sg * 70 - 38, 430, 76, 40, 18), c["c2"], ow=6, shine=False)
    for p in o.get("cracks", [((150, 380), (190, 330), (170, 290)), ((350, 200), (320, 240), (350, 280))]): line(ctx, p, outline_of(c["c1"]), 5)
    k = o.get("top")
    if k == "moss":
        for x, y, r in ((170, 150, 30), (230, 138, 26), (330, 150, 34), (400, 262, 22)): fill(ctx, ell(x, y, r, r * 0.6), C(110, 0.6, 0.5))
        acc(ctx, "sprout", 300, 120, 260, c)
    elif k == "crystal":
        for dx, hh, col in ((-60, 90, c["c3"]), (0, 130, lighten(c["c3"], 0.2)), (60, 80, c["c3"])): shape(ctx, poly([(256 + dx - 26, 150), (256 + dx + 26, 150), (256 + dx, 150 - hh)]), col, ow=5, shine=False)
    elif k == "lava": 
        for p in ((150, 380, 190, 330, 170, 290), (350, 200, 320, 240, 350, 280)): line(ctx, [(p[0], p[1]), (p[2], p[3]), (p[4], p[5])], (1, 0.55, 0.1), 7)
    face(ctx, 256, 270, 250, o.get("eye", "round"), o.get("mouth", "flat"), cheek=o.get("cheek", True))

def b_mushroom(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    shape(ctx, [rrect(176, 230, 160, 240, 60)], c["c2"], ow=7)
    shape(ctx, ell(256, 200, 215, 130), c["c1"])
    for x, y, r in o.get("spots", ((170, 160, 26), (256, 110, 32), (345, 165, 26), (300, 215, 17), (205, 215, 15))): fill(ctx, ell(x, y, r, r * 0.8), c["c3"])
    face(ctx, 256, 340, 190, o.get("eye", "round"), o.get("mouth", "smile"))

def b_flower(ctx, c, o):
    ground_shadow(ctx, 256, 130, 12)
    gcol = C(115, 0.55, 0.45)
    shape(ctx, rrect(240, 280, 32, 190, 10), gcol, ow=5, shine=False)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 70, 410, 62, 24, -sg * 0.5), C(110, 0.6, 0.52), ow=5, shine=False)
    n = o.get("petals", 8); pcol = c["c1"]
    for i in range(n):
        a = i * 2 * math.pi / n; shape(ctx, ell(256 + math.cos(a) * 118, 190 + math.sin(a) * 118, 62, 44, a), pcol, ow=5, shine=False)
    shape(ctx, ell(256, 190, 98, 98), c["c2"], ow=6)
    face(ctx, 256, 190, 170, o.get("eye", "round"), o.get("mouth", "smile"))

def b_cactus(ctx, c, o):
    ground_shadow(ctx, 256, 130)
    for sg in (-1, 1):
        shape(ctx, [rrect(256 + sg * 108 - 28, 280, 56, 36, 18), rrect(256 + sg * 108 - 28, 200 + (0 if sg < 0 else 20), 56, 110, 28)], c["c1"], ow=6, shine=False)
    shape(ctx, rrect(160, 90, 192, 380, 94), c["c1"])
    for i in range(7):
        y = 150 + i * 44
        for dx in (-70, 70, 0): line(ctx, [(256 + dx * (1 if i % 2 else 0.7), y), (256 + dx * (1 if i % 2 else 0.7) + (6 if dx > 0 else -6), y - 7)], (1, 1, 0.85), 3)
    if o.get("pot"): shape(ctx, [rrect(176, 400, 160, 70, 16)], C(20, 0.6, 0.5), ow=6)
    if o.get("acc"): acc(ctx, o["acc"], 256, 90, 200, c)
    face(ctx, 256, 250, 150, o.get("eye", "round"), o.get("mouth", "smile"))

def b_turnip(ctx, c, o):
    ground_shadow(ctx, 256, 170)
    for dx, rot in ((-64, -0.55), (0, 0), (64, 0.55)): shape(ctx, ell(256 + dx, 110 - abs(dx) * 0.15, 38, 100, rot), C(115, 0.55, 0.45), ow=5, shine=False)
    shape(ctx, ell(256, 320, 190, 150), c["c1"])
    if o.get("tip"): fill(ctx, ell(256, 400, 140, 60), c["c2"], 0.55)
    face(ctx, 256, 310, 260, o.get("eye", "round"), o.get("mouth", "smile"))

def b_stump(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    for sg in (-1, 1):
        curve(ctx, (256 + sg * 90, 190), (256 + sg * 140, 150), (256 + sg * 170, 130), (256 + sg * 190, 90), outline_of(c["c1"]), 14); curve(ctx, (256 + sg * 90, 190), (256 + sg * 140, 150), (256 + sg * 170, 130), (256 + sg * 190, 90), c["c1"], 8)
        for dx, dy in ((0, 0), (-26, 22), (24, 20)): shape(ctx, ell(256 + sg * 190 + dx, 84 + dy, 34, 20, 0.4 * sg), c["c2"], ow=5, shine=False)
    shape(ctx, [rrect(130, 150, 252, 320, 40)], c["c1"])
    shape(ctx, ell(256, 150, 126, 38), lighten(c["c1"], 0.35), ow=6); 
    for r in (90, 55, 20): ctx.new_path(); ell(256, 150, r, r * 0.3)(ctx); ctx.set_source_rgba(*rgba(darken(c["c1"], 0.25), 0.7)); ctx.set_line_width(4); ctx.stroke()
    face(ctx, 256, 300, 200, o.get("eye", "round"), o.get("mouth", "smile"))

def b_pumpkin(ctx, c, o):
    ground_shadow(ctx, 256, 200)
    shape(ctx, poly([(244, 150), (268, 150), (278, 80), (240, 84)]), C(100, 0.45, 0.35), ow=5, shine=False)
    shape(ctx, ell(300, 120, 54, 26, -0.5), C(115, 0.55, 0.45), ow=4, shine=False)
    shape(ctx, [ell(150, 310, 115, 150), ell(362, 310, 115, 150), ell(204, 310, 110, 156), ell(308, 310, 110, 156), ell(256, 310, 106, 160)], c["c1"])
    for dx in (-52, 52): ctx.new_path(); ctx.move_to(256 + dx, 168); ctx.curve_to(256 + dx * 1.4, 250, 256 + dx * 1.4, 370, 256 + dx, 456); ctx.set_source_rgba(*rgba(darken(c["c1"], 0.3), 0.6)); ctx.set_line_width(4); ctx.stroke()
    if o.get("carve"):
        for sg in (-1, 1): fill(ctx, poly([(256 + sg * 70 - 26, 290), (256 + sg * 70 + 26, 290), (256 + sg * 70, 240)]), (1, 0.9, 0.45))
        fill(ctx, poly([(190, 350), (222, 372), (256, 354), (290, 372), (322, 350), (310, 400), (256, 388), (202, 400)]), (1, 0.85, 0.35))
    else: face(ctx, 256, 300, 230, o.get("eye", "round"), o.get("mouth", "smile"))

def b_apple(ctx, c, o):
    ground_shadow(ctx, 256, 170)
    curve(ctx, (256, 130), (256, 100), (262, 80), (270, 60), (0.35, 0.2, 0.1), 12)
    shape(ctx, ell(310, 90, 56, 26, -0.4), C(115, 0.55, 0.45), ow=4, shine=False)
    shape(ctx, [ell(196, 320, 120, 150), ell(316, 320, 120, 150), ell(256, 340, 110, 130)], c["c1"])
    face(ctx, 256, 320, 250, o.get("eye", "round"), o.get("mouth", "smile"))

def b_cloud(ctx, c, o):
    ground_shadow(ctx, 256, 160, 12, 0.1)
    puffs = [ell(150, 270, 84, 78), ell(256, 200, 108, 100), ell(370, 260, 92, 82), ell(256, 290, 150, 70)]
    shape(ctx, puffs, c["c1"], shine_at=(210, 140))
    face(ctx, 256, 270, 260, o.get("eye", "round"), o.get("mouth", "smile"))
    if o.get("rain"):
        for x in (170, 256, 340): shape(ctx, blob([(x, 360), (x + 14, 392), (x, 410), (x - 14, 392)]), (0.45, 0.72, 1), ow=3, shine=False)
    if o.get("bolt"): shape(ctx, poly([(270, 350), (226, 410), (258, 410), (240, 470), (310, 392), (276, 392), (296, 350)]), (1, 0.9, 0.25), ow=5, shine=False)

def b_snow(ctx, c, o):
    ground_shadow(ctx, 256, 170)
    if o.get("snowman"):
        shape(ctx, ell(256, 360, 128, 108), c["c1"]); shape(ctx, ell(256, 195, 94, 88), c["c1"])
        for dy in (330, 370): fill(ctx, ell(256, dy, 9, 9), INK)
        shape(ctx, rrect(176, 262, 160, 30, 12), c["c3"], ow=5, shine=False); shape(ctx, rrect(222, 262, 34, 70, 10), c["c3"], ow=5, shine=False)
        shape(ctx, [rrect(200, 70, 112, 34, 4), rrect(214, 14, 84, 70, 8)], INK if False else (0.2, 0.22, 0.3), ow=5, shine=False) if o.get("hat") else None
        shape(ctx, poly([(256, 200), (312, 214), (256, 224)]), (1, 0.55, 0.15), ow=4, shine=False)
        face(ctx, 256, 190, 170, o.get("eye", "round"), "smile", cheek=True)
    else:
        shape(ctx, ell(256, 290, 200, 180), c["c1"]); 
        for x, y in ((150, 380), (360, 400), (190, 210), (340, 190)): fill(ctx, ell(x, y, 14, 10), c["c2"], 0.5)
        face(ctx, 256, 280, 280, o.get("eye", "round"), o.get("mouth", "smile")); acc(ctx, o.get("acc"), 256, 112, 280, c)

def b_sky(ctx, c, o):   # おひさま・おつき・ほし
    ground_shadow(ctx, 256, 130, 10, 0.1); k = o["kind"]
    if k == "sun":
        for i in range(12):
            a = i * math.pi / 6; cx, cy = 256 + math.cos(a) * 140, 250 + math.sin(a) * 140
            shape(ctx, poly([(256 + math.cos(a - 0.2) * 118, 250 + math.sin(a - 0.2) * 118), (256 + math.cos(a + 0.2) * 118, 250 + math.sin(a + 0.2) * 118), (256 + math.cos(a) * 192, 250 + math.sin(a) * 192)]), c["c2"], ow=5, shine=False)
        shape(ctx, ell(256, 250, 128, 128), c["c1"]); face(ctx, 256, 245, 220, o.get("eye", "round"), o.get("mouth", "smile"))
    elif k == "moon":   # みかづき：まるから ずらした まるを くりぬく
        ctx.push_group(); shape(ctx, ell(250, 250, 150, 160), c["c1"])
        ctx.new_path(); ell(335, 225, 120, 140)(ctx); ctx.set_operator(cairo.OPERATOR_CLEAR); ctx.fill(); ctx.set_operator(cairo.OPERATOR_OVER)
        ctx.pop_group_to_source(); ctx.paint()
        ctx.save(); ctx.new_path(); ell(250, 250, 150, 160)(ctx); ctx.clip(); ctx.new_path(); ell(335, 225, 120, 140)(ctx); ctx.set_source_rgba(*rgba(outline_of(c["c1"]))); ctx.set_line_width(14); ctx.stroke(); ctx.restore()
        face(ctx, 190, 270, 150, o.get("eye", "sleep"), o.get("mouth", "smile"))
    else:
        shape(ctx, star(256, 262, 200, 98), c["c1"]); face(ctx, 256, 270, 170, o.get("eye", "round"), o.get("mouth", "smile"))

def b_flame(ctx, c, o):
    ground_shadow(ctx, 256, 130, 10, 0.1)
    shape(ctx, blob([(256, 28), (300, 120), (360, 190), (385, 300), (340, 420), (256, 462), (172, 420), (127, 300), (150, 210), (205, 150), (222, 80)]), c["c1"], shine=False)
    shape(ctx, blob([(256, 190), (300, 280), (310, 370), (256, 424), (202, 370), (212, 280)]), c["c2"], ow=0, shine=False)
    face(ctx, 256, 330, 190, o.get("eye", "round"), o.get("mouth", "smile"))

def b_ice(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    shape(ctx, poly([(256, 30), (370, 130), (350, 440), (256, 470), (162, 440), (142, 130)]), c["c1"])
    fill(ctx, poly([(256, 30), (370, 130), (256, 180)]), lighten(c["c1"], 0.5), 0.8); fill(ctx, poly([(256, 30), (142, 130), (256, 180)]), lighten(c["c1"], 0.25), 0.8)
    for dx, hh in ((-120, 150), (125, 120)): shape(ctx, poly([(256 + dx - 40, 440), (256 + dx + 40, 440), (256 + dx, 440 - hh)]), c["c2"], ow=6, shine=False)
    face(ctx, 256, 290, 190, o.get("eye", "round"), o.get("mouth", "smile"))

def _ears(ctx, kind, c, x, y, w):
    ic = c.get("inner", (1, 0.7, 0.75))
    for sg in (-1, 1):
        ex = x + sg * w * 0.33
        if kind == "tri":
            shape(ctx, poly([(ex - sg * w * 0.14, y + 34), (ex + sg * w * 0.12, y + 40), (ex + sg * w * 0.02, y - w * 0.22)]), c["c1"], ow=6, shine=False); fill(ctx, poly([(ex - sg * w * 0.06, y + 22), (ex + sg * w * 0.06, y + 24), (ex + sg * w * 0.01, y - w * 0.1)]), ic)
        elif kind == "long":
            shape(ctx, ell(x + sg * w * 0.22, y - w * 0.22, w * 0.1, w * 0.3, sg * 0.18), c["c1"], ow=6, shine=False); fill(ctx, ell(x + sg * w * 0.22, y - w * 0.2, w * 0.05, w * 0.22, sg * 0.18), ic)
        elif kind == "round":
            shape(ctx, ell(ex, y + 6, w * 0.14, w * 0.14), c["c1"], ow=6, shine=False); fill(ctx, ell(ex, y + 8, w * 0.08, w * 0.08), ic)
        elif kind == "floppy":
            shape(ctx, ell(x + sg * w * 0.44, y + w * 0.16, w * 0.12, w * 0.24, sg * -0.3), c["c2"], ow=6, shine=False)

def b_cat(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    curve(ctx, (390, 400), (460, 400), (470, 300), (430, 250), outline_of(c["c1"]), 38); curve(ctx, (390, 400), (460, 400), (470, 300), (430, 250), c["c1"], 24)
    _ears(ctx, "tri", c, 256, 110, 340)
    shape(ctx, [ell(256, 290, 190, 170)], c["c1"])
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 80, 452, 46, 26), c["c2"], ow=6, shine=False)
    if o.get("stripe"):
        for dx in (-60, 0, 60): line(ctx, [(256 + dx, 134), (256 + dx, 170)], darken(c["c1"], 0.35), 12)
    if o.get("patch"): fill(ctx, ell(330, 250, 64, 60), c["c2"], 0.9)
    face(ctx, 256, 290, 290, o.get("eye", "round"), "cat")
    for sg in (-1, 1):
        for dy in (-6, 14): line(ctx, [(256 + sg * 62, 340 + dy), (256 + sg * 130, 330 + dy * 2)], (0.95, 0.95, 0.95) if False else INK, 3)

def b_dog(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    shape(ctx, ell(256, 290, 190, 170), c["c1"])
    _ears(ctx, "floppy", c, 256, 140, 360)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 80, 452, 46, 26), c["c1"], ow=6, shine=False)
    if o.get("spot"): fill(ctx, ell(190, 230, 46, 50), c["c2"], 0.95)
    shape(ctx, ell(256, 345, 86, 62), (0.99, 0.94, 0.86), ow=5, shine=False); fill(ctx, ell(256, 322, 30, 20), INK); fill(ctx, ell(250, 316, 8, 5), (1, 1, 1), 0.8)
    face(ctx, 256, 260, 290, o.get("eye", "round"), "smile" if False else "flat", cheek=False)
    curve(ctx, (256, 342), (256, 358), (236, 372), (222, 364), INK, 5); curve(ctx, (256, 342), (256, 358), (276, 372), (290, 364), INK, 5)
    fill(ctx, ell(256, 384, 24, 16), (1, 0.5, 0.6))

def b_bunny(ctx, c, o):
    ground_shadow(ctx, 256, 170)
    _ears(ctx, "long", c, 256, 140, 300)
    shape(ctx, ell(256, 320, 180, 148), c["c1"])
    fill(ctx, ell(256, 390, 98, 62), c["c2"], 0.8)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 78, 458, 44, 24), c["c1"], ow=6, shine=False)
    shape(ctx, ell(256, 340, 18, 12), (1, 0.55, 0.65), ow=4, shine=False)
    face(ctx, 256, 292, 290, o.get("eye", "round"), "cat", cheek=True)
    shape(ctx, ell(420, 420, 34, 34), (1, 1, 1), ow=5, shine=False)

def b_bear(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    _ears(ctx, "round", c, 256, 118, 330)
    shape(ctx, ell(256, 290, 190, 170), c["c1"])
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 82, 452, 48, 26), c["c1"], ow=6, shine=False)
    shape(ctx, ell(256, 336, 76, 56), c["c2"], ow=5, shine=False); fill(ctx, ell(256, 322, 24, 16), INK)
    face(ctx, 256, 262, 290, o.get("eye", "round"), "flat", cheek=True)
    curve(ctx, (256, 334), (256, 352), (238, 364), (226, 356), INK, 5); curve(ctx, (256, 334), (256, 352), (274, 364), (286, 356), INK, 5)

def b_fox(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    shape(ctx, blob([(380, 440), (470, 410), (480, 320), (430, 270), (400, 330)]), c["c1"], ow=6, shine=False); shape(ctx, blob([(440, 300), (480, 320), (470, 360), (430, 340)]), (1, 1, 1), ow=0, shine=False)
    _ears(ctx, "tri", dict(c, inner=(0.25, 0.15, 0.15)), 256, 120, 340)
    shape(ctx, ell(256, 290, 190, 160), c["c1"])
    for sg in (-1, 1): fill(ctx, poly([(256 + sg * 180, 330), (256 + sg * 60, 300), (256 + sg * 48, 400), (256 + sg * 130, 392)]), (1, 0.97, 0.92))
    fill(ctx, ell(256, 370, 100, 66), (1, 0.97, 0.92)); fill(ctx, ell(256, 330, 20, 14), INK)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 80, 452, 44, 26), c["c2"], ow=6, shine=False)
    face(ctx, 256, 268, 280, o.get("eye", "round"), "smile", cheek=False)

def b_mouse(ctx, c, o):
    ground_shadow(ctx, 256, 170)
    curve(ctx, (360, 430), (450, 440), (470, 360), (440, 310), outline_of(c["c1"]), 16); curve(ctx, (360, 430), (450, 440), (470, 360), (440, 310), (1, 0.75, 0.78), 8)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 118, 142, 84, 84), c["c1"], ow=6, shine=False); fill(ctx, ell(256 + sg * 118, 146, 54, 54), (1, 0.72, 0.78))
    shape(ctx, ell(256, 320, 170, 148), c["c1"]); fill(ctx, ell(256, 390, 90, 56), c["c2"], 0.9)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 76, 458, 40, 22), c["c1"], ow=6, shine=False)
    shape(ctx, ell(256, 330, 16, 12), (1, 0.5, 0.6), ow=4, shine=False)
    face(ctx, 256, 292, 280, o.get("eye", "round"), "cat")
    for sg in (-1, 1):
        for dy in (-8, 12): line(ctx, [(256 + sg * 52, 340 + dy), (256 + sg * 118, 336 + dy * 2)], INK, 3)

def b_pig(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    curve(ctx, (410, 380), (460, 360), (440, 330), (452, 310), outline_of(c["c1"]), 12)
    for sg in (-1, 1): shape(ctx, poly([(256 + sg * 70, 130), (256 + sg * 170, 150), (256 + sg * 120, 230)]), c["c2"], ow=6, shine=False)
    shape(ctx, ell(256, 290, 190, 160), c["c1"])
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 82, 452, 48, 26), c["c2"], ow=6, shine=False)
    shape(ctx, ell(256, 340, 70, 48), c["c2"], ow=5, shine=False)
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 22, 340, 8, 13), darken(c["c2"], 0.45))
    face(ctx, 256, 268, 290, o.get("eye", "round"), "flat", cheek=True)

def b_frog(ctx, c, o):
    ground_shadow(ctx, 256, 190)
    shape(ctx, dome(256, G, 400, 260), c["c1"]); fill(ctx, ell(256, 410, 120, 50), c["c2"], 0.8)
    for sg in (-1, 1):
        shape(ctx, ell(256 + sg * 100, 214, 64, 64), c["c1"], ow=7); shape(ctx, ell(256 + sg * 100, 214, 44, 46), (1, 1, 1), ow=5, shine=False)
        fill(ctx, ell(256 + sg * 100, 218, 22, 26), INK); fill(ctx, ell(256 + sg * 106, 208, 8, 8), (1, 1, 1))
        shape(ctx, ell(256 + sg * 150, 450, 54, 28), c["c1"], ow=6, shine=False)
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 120, 330, 30, 18), PINK, 0.7)
    curve(ctx, (170, 340), (210, 400), (302, 400), (342, 340), INK, 7)
    if o.get("spots"):
        for x, y in ((200, 280), (320, 300), (270, 262)): fill(ctx, ell(x, y, 14, 12), c["c3"], 0.9)

def b_penguin(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 160, 300, 40, 90, sg * 0.35), c["c1"], ow=6, shine=False)
    shape(ctx, ell(256, 270, 150, 200), c["c1"]); shape(ctx, ell(256, 320, 106, 140), (1, 1, 1), ow=0, shine=False)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 60, 466, 54, 20), c["c3"], ow=6, shine=False)
    shape(ctx, poly([(222, 262), (290, 262), (256, 306)]), c["c3"], ow=5, shine=False)
    face(ctx, 256, 220, 200, o.get("eye", "round"), "flat", cheek=True); fill(ctx, rrect(150, 196, 212, 4, 2), c["c1"], 0)
    acc(ctx, o.get("acc"), 256, 80, 220, c)

def b_bird(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    for dx, ang in ((-1, -0.3), (0, 0), (1, 0.3)): pass
    acc(ctx, "tuft", 256, 100, 280, c)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 168, 320, 44, 74, sg * 0.4), c["c2"], ow=6, shine=False)
    shape(ctx, ell(256, 290, 180, 170), c["c1"]); fill(ctx, ell(256, 360, 108, 82), c["c3"], 0.9)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 60, 468, 38, 17), (1, 0.62, 0.2), ow=5, shine=False)
    shape(ctx, poly([(226, 296), (286, 296), (256, 334)]), (1, 0.62, 0.15), ow=5, shine=False)
    face(ctx, 256, 252, 280, o.get("eye", "round"), "flat", cheek=True, gap=0.3)

def b_owl(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    for sg in (-1, 1): shape(ctx, poly([(256 + sg * 120, 100), (256 + sg * 170, 150), (256 + sg * 70, 140)]), c["c2"], ow=6, shine=False)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 168, 320, 40, 96, sg * 0.25), c["c2"], ow=6, shine=False)
    shape(ctx, ell(256, 290, 182, 190), c["c1"])
    fill(ctx, ell(256, 380, 108, 82), c["c3"], 0.9)
    for i in range(3):
        for j in range(-1, 2): ctx.new_path(); ctx.arc(256 + j * 44, 360 + i * 34, 16, math.radians(20), math.radians(160)); ctx.set_source_rgba(*rgba(darken(c["c3"], 0.3), 0.7)); ctx.set_line_width(4); ctx.stroke()
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 70, 252, 62, 62), (1, 0.97, 0.88), ow=6, shine=False); fill(ctx, ell(256 + sg * 70, 254, 30, 34), INK); fill(ctx, ell(256 + sg * 62, 242, 10, 10), (1, 1, 1))
    shape(ctx, poly([(236, 300), (276, 300), (256, 340)]), (1, 0.62, 0.15), ow=5, shine=False)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 60, 466, 46, 20), (1, 0.62, 0.15), ow=6, shine=False)

def b_fish(ctx, c, o):
    ground_shadow(ctx, 256, 170, 12, 0.1); puffer = o.get("puffer")
    if puffer:
        for i in range(10):
            a = i * math.pi / 5; fill(ctx, poly([(256 + math.cos(a - 0.12) * 178, 260 + math.sin(a - 0.12) * 178), (256 + math.cos(a + 0.12) * 178, 260 + math.sin(a + 0.12) * 178), (256 + math.cos(a) * 214, 260 + math.sin(a) * 214)]), outline_of(c["c1"]))
        shape(ctx, ell(256, 260, 186, 186), c["c1"]); fill(ctx, ell(256, 340, 120, 80), c["c2"], 0.9)
        for sg in (-1, 1): shape(ctx, ell(256 + sg * 190, 280, 28, 40), c["c3"], ow=5, shine=False)
        face(ctx, 256, 230, 270, o.get("eye", "round"), "o", cheek=True)
    else:
        shape(ctx, blob([(380, 250), (470, 160), (480, 250), (470, 340)]), c["c3"], ow=6, shine=False)
        shape(ctx, blob([(200, 130), (270, 70), (330, 130)]), c["c3"], ow=6, shine=False)
        shape(ctx, blob([(230, 400), (270, 460), (330, 400)]), c["c3"], ow=6, shine=False)
        shape(ctx, blob([(60, 260), (110, 150), (220, 110), (330, 130), (410, 210), (410, 300), (330, 390), (220, 410), (110, 370)]), c["c1"])
        fill(ctx, blob([(110, 300), (210, 350), (330, 330), (400, 290), (330, 390), (220, 410), (120, 370)]), c["c2"], 0.8)
        ctx.new_path(); ctx.arc(250, 260, 100, math.radians(-40), math.radians(40)); ctx.set_source_rgba(*rgba(darken(c["c1"], 0.3), 0.8)); ctx.set_line_width(6); ctx.stroke()
        for x, y in ((290, 230), (330, 260), (290, 290), (330, 210)): fill(ctx, ell(x, y, 10, 8), lighten(c["c1"], 0.4), 0.7)
        fill(ctx, ell(150, 240, 32, 36), (1, 1, 1)); fill(ctx, ell(146, 244, 20, 24), INK); fill(ctx, ell(140, 236, 7, 7), (1, 1, 1)); fill(ctx, ell(150, 330, 30, 12), PINK, 0.6)
        curve(ctx, (78, 292), (100, 310), (130, 312), (150, 298), INK, 6)

def b_turtle(ctx, c, o):
    ground_shadow(ctx, 256, 200)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 120, 448, 52, 30), c["c2"], ow=6, shine=False)
    shape(ctx, ell(88, 340, 76, 70), c["c2"], ow=6)
    shape(ctx, dome(290, 440, 360, 260), c["c1"])
    for x, y, r in ((290, 330, 56), (200, 380, 40), (380, 380, 40), (290, 250, 40)): ctx.new_path(); ell(x, y, r, r * 0.8)(ctx); ctx.set_source_rgba(*rgba(darken(c["c1"], 0.35), 0.7)); ctx.set_line_width(6); ctx.stroke()
    fill(ctx, ell(250, 440, 190, 24), (1, 0.94, 0.78))
    for sg in (-1,): fill(ctx, ell(70, 330, 12, 14), INK); fill(ctx, ell(66, 325, 4, 4), (1, 1, 1))
    curve(ctx, (46, 366), (62, 376), (84, 376), (100, 364), INK, 5); fill(ctx, ell(112, 350, 16, 9), PINK, 0.7)

def b_skull(ctx, c, o):
    ground_shadow(ctx, 256, 180)
    if o.get("bones"):
        for sg in (-1, 1):
            line(ctx, [(256 - sg * 160, 440), (256 + sg * 160, 350)], outline_of(c["c1"]), 36); line(ctx, [(256 - sg * 160, 440), (256 + sg * 160, 350)], (0.97, 0.95, 0.88), 22)
    shape(ctx, [ell(256, 220, 170, 150), rrect(168, 300, 176, 130, 34)], c["c1"])
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 66, 230, 44, 52), INK); fill(ctx, ell(256 + sg * 62, 218, 12, 12), (1, 1, 1), 0.85)
    fill(ctx, poly([(256, 280), (240, 306), (272, 306)]), INK)
    for i in range(-2, 3): line(ctx, [(256 + i * 28, 346), (256 + i * 28, 420)], outline_of(c["c1"]), 5)
    line(ctx, [(196, 380), (316, 380)], outline_of(c["c1"]), 5)
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 118, 300, 30, 16), PINK, 0.6)
    acc(ctx, o.get("acc"), 256, 82, 340, c)

def b_robot(ctx, c, o):
    ground_shadow(ctx, 256, 180)
    k = o.get("kind", "box")
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 170, 340, 36, 36), c["c2"], ow=6, shine=False); shape(ctx, rrect(256 + sg * 100 - 30, 410, 60, 60, 16), c["c2"], ow=6, shine=False)
    if k == "round":
        shape(ctx, ell(256, 280, 190, 180), c["c1"]); shape(ctx, ell(256, 260, 138, 100), (0.12, 0.16, 0.24), ow=6, shine=False)
        fill(ctx, rrect(190, 400, 132, 22, 8), c["c3"])
    else:
        shape(ctx, rrect(150, 300, 212, 150, 34), c["c1"]); shape(ctx, rrect(110, 90, 292, 230, 56), c["c1"]); shape(ctx, rrect(150, 130, 212, 140, 30), (0.12, 0.16, 0.24), ow=6, shine=False)
        fill(ctx, ell(256, 380, 32, 32), c["c3"]); 
    ec = c["c3"]
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 56, 210 if k != "round" else 250, 22, 30), ec); fill(ctx, ell(256 + sg * 56, 210 if k != "round" else 250, 12, 18), lighten(ec, 0.6))
    curve(ctx, (222, 262 if k != "round" else 302), (240, 284 if k != "round" else 324), (272, 284 if k != "round" else 324), (290, 262 if k != "round" else 302), ec, 7)
    if o.get("gear", True):
        gy = 76 if k != "round" else 100
        for i in range(8): a = i * math.pi / 4; shape(ctx, poly([(256 + math.cos(a - 0.2) * 40, gy + math.sin(a - 0.2) * 40), (256 + math.cos(a + 0.2) * 40, gy + math.sin(a + 0.2) * 40), (256 + math.cos(a + 0.15) * 56, gy + math.sin(a + 0.15) * 56), (256 + math.cos(a - 0.15) * 56, gy + math.sin(a - 0.15) * 56)]), c["c2"], ow=3, shine=False)
        shape(ctx, ell(256, gy, 44, 44), c["c2"], ow=5, shine=False); fill(ctx, ell(256, gy, 16, 16), (0.2, 0.22, 0.3))

def b_dragon(ctx, c, o):
    ground_shadow(ctx, 256, 200)
    curve(ctx, (380, 420), (470, 430), (480, 330), (448, 290), outline_of(c["c1"]), 52); curve(ctx, (380, 420), (470, 430), (480, 330), (448, 290), c["c1"], 36)
    shape(ctx, poly([(436, 300), (480, 290), (454, 250)]), c["c2"], ow=4, shine=False)
    for i, x in enumerate((220, 256, 292)): shape(ctx, poly([(x - 22, 112 + abs(i - 1) * 8), (x + 22, 112 + abs(i - 1) * 8), (x, 52 + abs(i - 1) * 12)]), c["c2"], ow=5, shine=False)
    for sg in (-1, 1): shape(ctx, poly([(256 + sg * 90, 120), (256 + sg * 150, 140), (256 + sg * 124, 60)]), (0.97, 0.92, 0.78), ow=5, shine=False)
    shape(ctx, ell(256, 290, 190, 170), c["c1"]); fill(ctx, ell(256, 380, 112, 84), (1, 0.95, 0.78), 0.95)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 84, 452, 48, 26), c["c1"], ow=6, shine=False)
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 178, 320, 30, 46, sg * 0.5), c["c1"], ow=6, shine=False)
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 22, 324, 7, 5), outline_of(c["c1"]))
    face(ctx, 256, 262, 280, o.get("eye", "round"), o.get("mouth", "fang"), cheek=True)

def b_chest(ctx, c, o):
    ground_shadow(ctx, 256, 200)
    shape(ctx, rrect(80, 270, 352, 200, 22), c["c1"]); 
    shape(ctx, [rrect(80, 120, 352, 170, 22), ell(256, 130, 176, 44)], c["c1"])
    for x in (130, 382): fill(ctx, rrect(x - 12, 130, 24, 340, 4), c["c2"]); 
    fill(ctx, rrect(80, 282, 352, 16, 4), c["c2"])
    fill(ctx, rrect(80, 292, 352, 90, 6), (0.45, 0.08, 0.16))
    for sg in (-1, 1):
        for i in range(4): fill(ctx, poly([(256 + sg * (30 + i * 36) - 14, 292), (256 + sg * (30 + i * 36) + 14, 292), (256 + sg * (30 + i * 36), 330)]), (1, 1, 1))
    fill(ctx, ell(256, 370, 70, 30), (0.9, 0.35, 0.45))
    shape(ctx, ell(256, 290, 28, 28), c["c2"], ow=5, shine=False)
    for sg in (-1, 1): fill(ctx, ell(256 + sg * 76, 190, 34, 40), (1, 0.97, 0.85)); fill(ctx, ell(256 + sg * 76, 194, 18, 24), INK); fill(ctx, ell(256 + sg * 70, 184, 7, 7), (1, 1, 1))

def b_egg(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    shape(ctx, blob([(256, 30), (340, 90), (390, 220), (380, 360), (320, 450), (256, 470), (192, 450), (132, 360), (122, 220), (172, 90)]), c["c1"])
    for x, y, r in ((190, 150, 22), (330, 190, 18), (200, 400, 18), (320, 380, 24)): fill(ctx, ell(x, y, r, r * 0.8), c["c2"], 0.9)
    if o.get("crack"):
        pts = [(160, 150), (196, 190), (230, 150), (260, 200), (296, 150), (330, 196), (360, 150)]
        fill(ctx, poly(pts + [(380, 60), (256, 10), (140, 60)]), (0, 0, 0), 0) 
        line(ctx, pts, INK, 6)
    face(ctx, 256, 290, 200, o.get("eye", "round"), o.get("mouth", "smile"))
    for sg in (-1, 1): shape(ctx, ell(256 + sg * 66, 466, 40, 18), c["c2"], ow=5, shine=False)

def b_gem(ctx, c, o):
    ground_shadow(ctx, 256, 150)
    shape(ctx, poly([(170, 90), (342, 90), (440, 210), (256, 470), (72, 210)]), c["c1"])
    fill(ctx, poly([(170, 90), (342, 90), (310, 210), (202, 210)]), lighten(c["c1"], 0.4), 0.85); fill(ctx, poly([(72, 210), (170, 90), (202, 210)]), lighten(c["c1"], 0.2), 0.9); fill(ctx, poly([(440, 210), (342, 90), (310, 210)]), darken(c["c1"], 0.1), 0.9)
    fill(ctx, poly([(72, 210), (202, 210), (256, 470)]), darken(c["c1"], 0.08), 0.9); fill(ctx, poly([(440, 210), (310, 210), (256, 470)]), darken(c["c1"], 0.22), 0.9)
    face(ctx, 256, 280, 190, o.get("eye", "round"), o.get("mouth", "smile"))
