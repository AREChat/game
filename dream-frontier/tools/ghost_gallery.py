# ゴースト・ギャラリー「おやしき ツアー」ごせんぞの かいろうの だまし絵（9まい）を 作る。
#   python3 dream-frontier/tools/ghost_gallery.py            （--preview で /tmp/gh_gallery_N.png も 出す）
# 「おやしきの あるじ」（ghost_portrait.py）と おなじ しくみ：
#   gh_ptN_f.webp … がくぶち つきの 肖像画（480x600px = 2.4m x 3.0m、1px = 5mm）。目は まっすぐ 前を 見ている
#   gh_ewN_f.webp … 白目だけ（絵の 目の 上に かさねて、えがいてある 黒目を かくす）
#   gh_epN_f.webp … 黒目（ゲームの 中で のっている人の ほうへ うごく）
# 目の 大きさ・ばしょは df-x-ghostour.js の PORTRAITS と そろえること。
# 虫の 絵は いっさい 入れない（クモの巣 も なし）。キャラクターは ぜんぶ オリジナル。
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "chara")
W, H, S, F = 480, 600, 4, 46
INK = (26, 22, 46)
WH = (240, 246, 255)
FONT = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"

def s(v): return int(round(v * S))
def box(cx, cy, rx, ry): return [s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)]
def pts(*p): return [(s(x), s(y)) for x, y in p]
def lerpc(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

# ---------- 目（白目＋黒目）----------
def eye_white(d, cx, cy, E):
    erx, ery, eow = E["ew"]
    d.ellipse(box(cx, cy, erx + eow, ery + eow), fill=INK)
    d.ellipse(box(cx, cy, erx, ery), fill=E.get("white", (255, 255, 255)))
    d.ellipse(box(cx, cy + ery * .55, erx * .8, ery * .35), fill=E.get("shade", (236, 238, 252)))

def eye_iris(d, cx, cy, E):
    irx, iry = E["ir"]; c1, c2 = E["iris"]
    if E.get("slit"):                                   # ねこの 目：たての ほそい ひとみ
        d.ellipse(box(cx, cy, irx, iry), fill=(20, 16, 30))
        d.ellipse(box(cx - irx * .2, cy - iry * .45, irx * .45, irx * .45), fill=(255, 255, 255))
        return
    d.ellipse(box(cx, cy, irx, iry), fill=c1)
    d.ellipse(box(cx, cy + 3, irx - 4, iry - 6), fill=c2)
    d.ellipse(box(cx, cy, irx * .48, iry * .48), fill=(12, 10, 24))
    d.ellipse(box(cx - irx * .32, cy - iry * .36, irx * .32, iry * .32), fill=(255, 255, 255))
    d.ellipse(box(cx + irx * .32, cy + iry * .32, irx * .14, iry * .14), fill=(255, 255, 255))

def eyes(d, E):
    for cx, cy in E["at"]:
        eye_white(d, cx, cy, E); eye_iris(d, cx, cy, E)          # 黒目は まんなか＝まっすぐ 前を 見る

# ---------- はいけい・からだ・しあげ ----------
def background(top, bot, halo, pattern, pc):
    bg = Image.new("RGBA", (s(W - 2 * F), s(H - 2 * F)))
    bd = ImageDraw.Draw(bg)
    for y in range(bg.size[1]):
        bd.line([(0, y), (bg.size[0], y)], fill=lerpc(top + (255,), bot + (255,), y / bg.size[1]))
    hl = Image.new("RGBA", bg.size, (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([s(240 - F - 175), s(250 - F - 170), s(240 - F + 175), s(250 - F + 170)], fill=halo + (120,))
    bg = Image.alpha_composite(bg, hl.filter(ImageFilter.GaussianBlur(s(55))))
    pat = Image.new("RGBA", bg.size, (0, 0, 0, 0)); pd = ImageDraw.Draw(pat); a = pc + (18,)
    if pattern == "stripe":
        for x in range(0, W, 36): pd.rectangle([s(x), 0, s(x + 12), bg.size[1]], fill=a)
    elif pattern == "dots":
        for gy in range(0, 12):
            for gx in range(0, 9): pd.ellipse(box(gx * 48 + (24 if gy % 2 else 0), gy * 48, 5, 5), fill=a)
    elif pattern == "stars":
        for gy in range(0, 11):
            for gx in range(0, 8):
                cx, cy = gx * 56 + (28 if gy % 2 else 0), gy * 56; r1, r2 = 9, 4
                pd.polygon([(s(cx + math.cos(k * math.pi / 5 - math.pi / 2) * (r1 if k % 2 == 0 else r2)), s(cy + math.sin(k * math.pi / 5 - math.pi / 2) * (r1 if k % 2 == 0 else r2))) for k in range(10)], fill=a)
    elif pattern == "waves":
        for gy in range(0, 12):
            for x in range(0, W, 8): pd.ellipse(box(x, gy * 48 + 6 * math.sin(x / 18), 2.2, 2.2), fill=a)
    elif pattern == "hearts":
        for gy in range(0, 11):
            for gx in range(0, 8):
                cx, cy = gx * 54 + (27 if gy % 2 else 0), gy * 54
                pd.ellipse(box(cx - 4, cy, 5, 5), fill=a); pd.ellipse(box(cx + 4, cy, 5, 5), fill=a); pd.polygon(pts((cx - 9, cy + 2), (cx + 9, cy + 2), (cx, cy + 12)), fill=a)
    else:   # ダイヤ
        for gy in range(-1, 12):
            for gx in range(-1, 9):
                cx, cy = gx * 50 + (25 if gy % 2 else 0), gy * 50
                pd.polygon(pts((cx, cy - 10), (cx + 7, cy), (cx, cy + 10), (cx - 7, cy)), fill=a)
    bg = Image.alpha_composite(bg, pat)
    im = Image.new("RGBA", (s(W), s(H)), (0, 0, 0, 0)); im.paste(bg, (s(F), s(F)))
    return im

def ghost(im, hx=240, hy=262, hr=128, hry=122, sh=(118, 362, 80, 400), shy=300, glowc=(170, 240, 255)):
    """ぼんやり ひかる おばけの あたまと かた"""
    g = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    gd.ellipse(box(hx, hy, hr + 22, hry + 20), fill=glowc + (150,)); gd.rectangle([s(sh[2] + 20), s(shy), s(sh[3] - 20), s(H - F)], fill=glowc + (110,))
    im = Image.alpha_composite(im, g.filter(ImageFilter.GaussianBlur(s(20))))
    d = ImageDraw.Draw(im)
    d.polygon(pts((sh[0], shy), (sh[1], shy), (sh[3], H - F), (sh[2], H - F)), fill=WH)
    d.ellipse(box(hx, hy, hr, hry), fill=WH)
    d.ellipse(box(hx, hy + hry * .3, hr, hry * .58), fill=WH)
    d.ellipse(box(hx - hr * .28, hy - hry * .33, hr * .46, hry * .33), fill=(252, 254, 255))   # ひたいの つや
    return im, d

def cheeks(d, cx, cy, dx, c=(255, 170, 196), rx=22, ry=13):
    for sx in (-1, 1): d.ellipse(box(cx + sx * dx, cy, rx, ry), fill=c)

def finish(im, name, fr):
    """まわりを すこし くらく → がくぶち → なふだ"""
    vig = Image.new("L", im.size, 0); vd = ImageDraw.Draw(vig)
    vd.rectangle([s(F), s(F), s(W - F), s(H - F)], fill=110); vd.rectangle([s(F + 40), s(F + 40), s(W - F - 40), s(H - F - 40)], fill=0)
    vig = vig.filter(ImageFilter.GaussianBlur(s(30)))
    dark = Image.new("RGBA", im.size, (10, 6, 20, 255)); dark.putalpha(vig)
    inner = Image.new("L", im.size, 0); ImageDraw.Draw(inner).rectangle([s(F), s(F), s(W - F), s(H - F)], fill=255)
    im = Image.composite(Image.alpha_composite(im, dark), im, inner)
    d = ImageDraw.Draw(im)
    G0, G1, G2, G3 = fr
    d.rectangle([0, 0, s(W), s(H)], outline=G0, width=s(4))
    for i, c in enumerate([G1, G2, G1, G0, G2, G1]):
        o = 4 + i * 7
        d.rectangle([s(o), s(o), s(W - o), s(H - o)], outline=c, width=s(7))
    d.rectangle([s(F - 4), s(F - 4), s(W - F + 4), s(H - F + 4)], outline=G0, width=s(4))
    for i in range(64):
        t = i / 64; per = 2 * (W - 52) + 2 * (H - 52); p = t * per; x0, y0 = 26, 26
        if p < W - 52: x, y = x0 + p, y0
        elif p < W - 52 + H - 52: x, y = W - 26, y0 + p - (W - 52)
        elif p < 2 * (W - 52) + H - 52: x, y = W - 26 - (p - (W - 52) - (H - 52)), H - 26
        else: x, y = x0, H - 26 - (p - 2 * (W - 52) - (H - 52))
        d.ellipse(box(x, y, 3.2, 3.2), fill=G3)
    for cx, cy in [(26, 26), (W - 26, 26), (26, H - 26), (W - 26, H - 26), (W / 2, 22)]:
        for k in range(6):
            a = k / 6 * math.tau
            d.ellipse(box(cx + math.cos(a) * 9, cy + math.sin(a) * 9, 7, 7), fill=G2, outline=G0, width=s(1.5))
        d.ellipse(box(cx, cy, 7, 7), fill=G3, outline=G0, width=s(1.5))
    f = ImageFont.truetype(FONT, s(17)); tw = d.textlength(name, font=f) / S
    d.rounded_rectangle([s(240 - tw / 2 - 14), s(H - 40), s(240 + tw / 2 + 14), s(H - 8)], radius=s(6), fill=G2, outline=G0, width=s(2))
    d.text((s(240), s(H - 24)), name, font=f, fill=lerpc(G0, (0, 0, 0), .45), anchor="mm")
    return im.resize((W, H), Image.LANCZOS)

GOLD = ((92, 64, 20), (176, 132, 52), (226, 186, 92), (255, 232, 160))
SILVER = ((70, 74, 92), (150, 156, 178), (206, 212, 230), (250, 252, 255))
ROSE = ((110, 50, 60), (190, 112, 118), (236, 170, 170), (255, 226, 220))
WOOD = ((60, 34, 18), (120, 74, 40), (168, 112, 62), (232, 196, 140))
JADE = ((30, 74, 62), (66, 140, 116), (120, 196, 164), (210, 250, 230))

# ---------- 9にんの ごせんぞ ----------
def knight(E):        # 1 きしの ごせんぞ：かぶと（まえは あけて いる）・はねかざり・よろい
    im = background((38, 46, 76), (14, 16, 34), (150, 190, 255), "diamond", (220, 230, 255))
    im, d = ghost(im, hy=280, hr=116, hry=110)
    d.polygon(pts((70, H - F), (104, 390), (188, 360), (292, 360), (376, 390), (410, H - F)), fill=(150, 160, 186))       # よろい
    for sx in (-1, 1): d.ellipse(box(240 + sx * 132, 410, 62, 44), fill=(176, 186, 210), outline=(90, 96, 120), width=s(4))   # かたの まるい よろい
    d.polygon(pts((240, 420), (196, 432), (200, 500), (240, 528), (280, 500), (284, 432)), fill=(70, 96, 190), outline=(230, 196, 90), width=s(4))   # たて
    d.polygon(pts((240, 446), (252, 470), (240, 494), (228, 470)), fill=(255, 220, 110))
    # かぶと：あたまの まわりを かこむ（かおの ところは あいている）
    d.pieslice(box(240, 260, 138, 138), 180, 360, fill=(170, 180, 204), outline=(90, 96, 120), width=s(5))
    d.rectangle([s(102), s(258), s(130), s(372)], fill=(170, 180, 204), outline=(90, 96, 120), width=s(4))
    d.rectangle([s(350), s(258), s(378), s(372)], fill=(170, 180, 204), outline=(90, 96, 120), width=s(4))
    d.rounded_rectangle([s(150), s(178), s(330), s(200)], radius=s(8), fill=(130, 140, 166))           # あげた まえだて
    for k in range(5):                                                                                  # あかい はねかざり（かぶとの てっぺん）
        d.ellipse(box(246 + k * 15, 116 - k * 8 + k * k * 2, 24, 13), fill=lerpc((230, 60, 80), (255, 140, 120), k / 5))
    d.ellipse(box(240, 122, 12, 10), fill=(230, 196, 90))
    d.ellipse(box(240, 236, 92, 76), fill=WH); d.rectangle([s(148), s(236), s(332), s(340)], fill=WH)  # かお
    d.ellipse(box(240, 330, 92, 44), fill=WH)
    eyes(d, E)
    d.line([s(176), s(240), s(216), s(250)], fill=(130, 140, 180), width=s(6)); d.line([s(304), s(240), s(264), s(250)], fill=(130, 140, 180), width=s(6))   # きりっと まゆ
    cheeks(d, 240, 320, 62, rx=16, ry=10)
    d.arc(box(240, 322, 16, 10), 20, 160, fill=INK, width=s(4))
    return finish(im, "きしの ごせんぞ", SILVER)

def great_grandpa(E):  # 2 ひいおじいさま：まるい めがね・ながい おひげ・チョッキ
    im = background((44, 34, 26), (18, 12, 10), (255, 210, 150), "stripe", (255, 220, 180))
    im, d = ghost(im, hy=250, glowc=(255, 236, 200))
    d.polygon(pts((92, H - F), (128, 392), (210, 372), (240, 420), (270, 372), (352, 392), (388, H - F)), fill=(70, 110, 74))   # みどりの チョッキ
    for by in (450, 490, 530): d.ellipse(box(240, by, 6, 6), fill=(230, 196, 90))
    for k in range(9):                                                                                  # ながい しろい おひげ
        t = k / 8; x = 168 + t * 144
        d.ellipse(box(x, 360 + 36 * math.sin(t * math.pi), 30, 54 + 30 * math.sin(t * math.pi)), fill=(250, 252, 255), outline=(200, 206, 226), width=s(2))
    d.ellipse(box(240, 330, 70, 30), fill=(250, 252, 255))
    for sx in (-1, 1): d.ellipse(box(240 + sx * 30, 312, 34, 14), fill=(226, 230, 244))                # くちひげ
    d.ellipse(box(240, 290, 14, 12), fill=(250, 200, 210))                                              # はな
    for k in range(3): d.arc(box(232 + k * 8, 140, 16, 26), 200, 330, fill=(220, 226, 240), width=s(4))  # てっぺんの ひとふさ
    eyes(d, E)
    erx, ery, eow = E["ew"]
    for cx, cy in E["at"]: d.ellipse(box(cx, cy, erx + eow + 9, ery + eow + 9), outline=(200, 160, 70), width=s(6))   # めがねの ふち（白目の そと）
    d.line([s(E["at"][0][0] + erx + eow + 9), s(E["at"][0][1]), s(E["at"][1][0] - erx - eow - 9), s(E["at"][1][1])], fill=(200, 160, 70), width=s(5))
    for cx, cy in E["at"]: d.arc(box(cx, cy - ery - 22, 30, 10), 200, 340, fill=(230, 234, 246), width=s(6))   # しろい まゆ
    cheeks(d, 240, 286, 92, rx=18, ry=11)
    return finish(im, "ひいおじいさま", WOOD)

def chef(E):          # 3 コックの ごせんぞ：コックぼうし・スカーフ・いちごの ケーキ
    im = background((60, 34, 36), (22, 12, 16), (255, 200, 170), "dots", (255, 230, 210))
    im, d = ghost(im, hy=290, hr=118, hry=112, glowc=(255, 230, 220))
    d.polygon(pts((86, H - F), (122, 400), (200, 380), (280, 380), (358, 400), (394, H - F)), fill=(250, 250, 255))   # しろい コックふく
    for k in range(2):
        for by in (440, 490): d.ellipse(box(214 + k * 52, by, 6, 6), fill=(190, 190, 210))
    d.polygon(pts((198, 376), (282, 376), (240, 420)), fill=(226, 62, 70))                             # あかい スカーフ
    # ケーキ（いちごの ショートケーキ）
    d.ellipse(box(240, 540, 90, 16), fill=(230, 230, 240))
    d.rectangle([s(170), s(482), s(310), s(536)], fill=(255, 236, 210)); d.rectangle([s(170), s(502), s(310), s(512)], fill=(240, 120, 140))
    d.ellipse(box(240, 482, 70, 12), fill=(255, 250, 246))
    for k in range(5): d.ellipse(box(186 + k * 27, 474, 9, 10), fill=(230, 40, 60))
    d.rectangle([s(237), s(440), s(243), s(472)], fill=(150, 200, 255)); d.ellipse(box(240, 434, 5, 8), fill=(255, 210, 90))
    # コックぼうし
    d.rounded_rectangle([s(150), s(160), s(330), s(196)], radius=s(8), fill=(250, 250, 255), outline=(200, 200, 220), width=s(3))
    for cx, cy, r in [(178, 128, 46), (240, 104, 58), (302, 128, 46), (210, 150, 40), (270, 150, 40)]: d.ellipse(box(cx, cy, r, r), fill=(250, 250, 255))
    eyes(d, E)
    for cx, cy in E["at"]: d.arc(box(cx, cy - E["ew"][1] - 18, 26, 9), 200, 340, fill=(150, 160, 200), width=s(5))
    d.ellipse(box(240, 330, 12, 10), fill=(250, 200, 210))
    for sx in (-1, 1): d.chord(box(240 + sx * 32, 344, 36, 16), 0, 180, fill=(120, 90, 70))           # ぴんと した おひげ
    cheeks(d, 240, 322, 92, rx=18, ry=11)
    return finish(im, "コックの ごせんぞ", ROSE)

def captain(E):       # 4 せんちょうの ごせんぞ：せんちょうぼうし（いかり）・きんの かたかざり・ぼうえんきょう
    im = background((26, 52, 74), (8, 18, 34), (140, 220, 255), "waves", (200, 240, 255))
    im, d = ghost(im, hy=278, hr=120, hry=114)
    d.polygon(pts((84, H - F), (118, 396), (204, 376), (240, 440), (276, 376), (362, 396), (396, H - F)), fill=(30, 44, 96))   # こんの コート
    d.polygon(pts((210, 384), (270, 384), (240, 436)), fill=(250, 250, 255))
    for sx in (-1, 1):
        d.rounded_rectangle(box(240 + sx * 120, 404, 46, 14), radius=s(6), fill=(230, 190, 80))        # かたかざり
        for k in range(5): d.line([s(240 + sx * 120 - 36 + k * 18), s(416), s(240 + sx * 120 - 36 + k * 18), s(440)], fill=(230, 190, 80), width=s(4))
    for by in (470, 516): d.ellipse(box(196, by, 7, 7), fill=(230, 190, 80)); d.ellipse(box(284, by, 7, 7), fill=(230, 190, 80))
    d.rounded_rectangle([s(292), s(470), s(392), s(494)], radius=s(8), fill=(200, 150, 70), outline=(110, 74, 30), width=s(3))   # ぼうえんきょう
    d.rectangle([s(374), s(466), s(392), s(498)], fill=(230, 190, 80))
    # せんちょうぼうし
    d.ellipse(box(240, 180, 140, 26), fill=(20, 22, 40))
    d.polygon(pts((120, 176), (360, 176), (380, 120), (240, 90), (100, 120)), fill=(30, 44, 96))
    d.rectangle([s(116), s(150), s(364), s(176)], fill=(20, 26, 60))
    d.ellipse(box(240, 136, 20, 20), fill=(230, 190, 80))
    d.line([s(240), s(124), s(240), s(150)], fill=(30, 44, 96), width=s(4)); d.arc(box(240, 140, 12, 9), 20, 160, fill=(30, 44, 96), width=s(4))   # いかりの しるし
    d.line([s(232), s(130), s(248), s(130)], fill=(30, 44, 96), width=s(3))
    eyes(d, E)
    for cx, cy in E["at"]: d.arc(box(cx, cy - E["ew"][1] - 18, 28, 9), 200, 340, fill=(140, 150, 190), width=s(6))
    d.chord(box(240, 342, 74, 40), 0, 180, fill=(236, 238, 250))                                       # まるい おひげ
    d.arc(box(240, 338, 16, 10), 20, 160, fill=INK, width=s(4))
    cheeks(d, 240, 316, 90, rx=18, ry=11)
    return finish(im, "せんちょうの ごせんぞ", GOLD)

def princess(E):      # 5 ゆうれいの おひめさま：かんむり・ながい かみ・リボンの ドレス
    im = background((64, 30, 64), (24, 10, 30), (255, 170, 230), "hearts", (255, 200, 240))
    im, d = ghost(im, hy=270, hr=118, hry=114, glowc=(255, 220, 245))
    hair = (250, 196, 226)
    d.ellipse(box(240, 240, 140, 124), fill=hair)
    d.rounded_rectangle([s(100), s(240), s(150), s(470)], radius=s(24), fill=hair); d.rounded_rectangle([s(330), s(240), s(380), s(470)], radius=s(24), fill=hair)
    d.polygon(pts((92, H - F), (130, 410), (200, 388), (280, 388), (350, 410), (388, H - F)), fill=(236, 120, 180))   # ピンクの ドレス
    d.polygon(pts((200, 388), (280, 388), (260, 430), (220, 430)), fill=(255, 220, 236))
    d.polygon(pts((240, 448), (196, 428), (196, 470)), fill=(255, 250, 255)); d.polygon(pts((240, 448), (284, 428), (284, 470)), fill=(255, 250, 255))   # リボン
    d.ellipse(box(240, 448, 10, 10), fill=(255, 210, 90))
    d.ellipse(box(240, 278, 104, 100), fill=WH)                                                         # かお
    d.chord(box(240, 214, 110, 60), 180, 360, fill=hair)                                                # まえがみ
    for k in range(5):                                                                                  # かんむり
        x = 176 + k * 32; d.polygon(pts((x - 14, 158), (x, 118 - (12 if k == 2 else 0)), (x + 14, 158)), fill=(255, 210, 90))
    d.rectangle([s(162), s(150), s(318), s(170)], fill=(255, 210, 90))
    for k, c in enumerate([(120, 200, 255), (255, 90, 140), (120, 200, 255)]): d.ellipse(box(208 + k * 32, 160, 6, 6), fill=c)
    eyes(d, E)
    for cx, cy in E["at"]:                                                                              # まつげ（白目の そと）
        sx = -1 if cx < 240 else 1; ex = cx + sx * (E["ew"][0] - 4)
        d.line([s(ex), s(cy - E["ew"][1] + 4), s(ex + sx * 16), s(cy - E["ew"][1] - 8)], fill=INK, width=s(4))
    cheeks(d, 240, 330, 80, rx=20, ry=12)
    d.arc(box(240, 338, 14, 10), 20, 160, fill=INK, width=s(4))
    return finish(im, "ゆうれいの おひめさま", ROSE)

def lady(E):          # 6 おやしきの おくさま：おだんごの かみ・しんじゅの くびかざり・イヤリング
    im = background((46, 30, 70), (16, 10, 30), (200, 170, 255), "diamond", (230, 210, 255))
    im, d = ghost(im, hy=278, hr=114, hry=110, glowc=(230, 210, 255))
    hair = (170, 140, 220)
    d.ellipse(box(240, 120, 62, 52), fill=hair); d.ellipse(box(240, 112, 40, 30), fill=(190, 162, 236))   # おだんご
    d.ellipse(box(240, 236, 130, 104), fill=hair)
    d.polygon(pts((94, H - F), (126, 400), (196, 378), (284, 378), (354, 400), (386, H - F)), fill=(110, 60, 150))   # むらさきの ドレス
    d.chord(box(240, 380, 70, 40), 0, 180, fill=WH)
    for k in range(13):                                                                                 # しんじゅ
        a = math.pi * (.15 + .7 * k / 12); d.ellipse(box(240 + math.cos(a) * 62, 380 + math.sin(a) * 34, 7, 7), fill=(255, 250, 246), outline=(200, 190, 210), width=s(1))
    d.ellipse(box(240, 286, 100, 98), fill=WH)
    d.chord(box(240, 222, 104, 52), 180, 360, fill=hair)
    d.ellipse(box(296, 180, 16, 12), fill=(255, 120, 160)); d.ellipse(box(312, 176, 10, 8), fill=(255, 160, 190))   # かみかざりの はな
    for sx in (-1, 1): d.ellipse(box(240 + sx * 100, 330, 7, 7), fill=(255, 210, 90)); d.ellipse(box(240 + sx * 100, 348, 9, 11), fill=(120, 220, 255))   # イヤリング
    eyes(d, E)
    for cx, cy in E["at"]:
        sx = -1 if cx < 240 else 1; ex = cx + sx * (E["ew"][0] - 2)
        d.line([s(ex), s(cy - E["ew"][1] + 6), s(ex + sx * 14), s(cy - E["ew"][1] - 4)], fill=INK, width=s(4))
    d.ellipse(box(240, 338, 12, 8), fill=(220, 80, 120))                                                # おちょぼ ぐち
    cheeks(d, 240, 320, 76, rx=18, ry=11)
    return finish(im, "おやしきの おくさま", GOLD)

def boy(E):           # 7 ちいさな ぼっちゃん：セーラーカラー・ベレーぼう・ぐるぐる キャンディ
    im = background((30, 56, 60), (10, 22, 26), (150, 255, 220), "dots", (210, 255, 240))
    im, d = ghost(im, hy=300, hr=112, hry=106, sh=(130, 350, 100, 380), shy=360, glowc=(200, 255, 240))
    d.polygon(pts((100, H - F), (130, 418), (350, 418), (380, H - F)), fill=(250, 250, 255))           # セーラーふく
    d.polygon(pts((140, 410), (340, 410), (300, 470), (240, 500), (180, 470)), fill=(40, 70, 150))     # えり
    d.polygon(pts((180, 420), (300, 420), (240, 486)), fill=(250, 250, 255))
    d.line([s(150), s(420), s(206), s(470)], fill=(250, 250, 255), width=s(4)); d.line([s(330), s(420), s(274), s(470)], fill=(250, 250, 255), width=s(4))
    d.polygon(pts((240, 486), (220, 520), (260, 520)), fill=(226, 62, 70))
    d.rectangle([s(332), s(400), s(340), s(520)], fill=(250, 250, 255))                                 # キャンディ
    for k in range(4): d.ellipse(box(336, 376, 40 - k * 10, 40 - k * 10), fill=[(255, 110, 150), (255, 230, 110), (120, 220, 255), (255, 255, 255)][k])
    d.ellipse(box(336, 376, 40, 40), outline=(220, 70, 110), width=s(3))
    d.ellipse(box(240, 196, 120, 32), fill=(40, 70, 150)); d.ellipse(box(240, 178, 96, 40), fill=(50, 84, 170))   # ベレーぼう
    d.ellipse(box(240, 136, 9, 9), fill=(50, 84, 170)); d.line([s(240), s(136), s(240), s(146)], fill=(50, 84, 170), width=s(4))
    eyes(d, E)
    cheeks(d, 240, 350, 84, rx=22, ry=14)
    d.chord(box(240, 352, 20, 16), 0, 180, fill=(170, 50, 80))                                          # にこっと あいた くち
    return finish(im, "ちいさな ぼっちゃん", JADE)

def witch_grandma(E):  # 8 まほうの おばあさま：とんがりぼうし（ほし）・ショール・ほしの つえ
    im = background((40, 28, 66), (12, 8, 28), (180, 160, 255), "stars", (255, 240, 180))
    im, d = ghost(im, hy=290, hr=116, hry=110, glowc=(220, 210, 255))
    d.polygon(pts((84, H - F), (112, 404), (240, 380), (368, 404), (396, H - F)), fill=(90, 50, 120))   # ローブ
    d.polygon(pts((108, 410), (240, 388), (372, 410), (330, 470), (240, 500), (150, 470)), fill=(60, 150, 140))   # ショール
    for k in range(9): d.line([s(150 + k * 22), s(468 + 30 * math.sin(k / 8 * math.pi)), s(150 + k * 22), s(492 + 30 * math.sin(k / 8 * math.pi))], fill=(60, 150, 140), width=s(4))
    d.ellipse(box(240, 412, 12, 12), fill=(255, 210, 90))
    d.line([s(118), s(540), s(158), s(420)], fill=(150, 100, 60), width=s(8))                          # つえ
    r1, r2, cx, cy = 26, 11, 162, 404
    d.polygon([(s(cx + math.cos(k * math.pi / 5 - math.pi / 2) * (r1 if k % 2 == 0 else r2)), s(cy + math.sin(k * math.pi / 5 - math.pi / 2) * (r1 if k % 2 == 0 else r2))) for k in range(10)], fill=(255, 220, 90))
    for sx in (-1, 1):                                                                                  # くるくるの はいいろの かみ
        for k in range(4): d.ellipse(box(240 + sx * (106 + (k % 2) * 8), 236 + k * 30, 26, 22), fill=(206, 206, 222))
    # とんがりぼうし
    d.ellipse(box(240, 196, 150, 30), fill=(60, 34, 90))
    d.polygon(pts((160, 192), (320, 192), (280, 120), (300, 58), (230, 100)), fill=(80, 46, 120))
    d.rectangle([s(166), s(170), s(316), s(190)], fill=(255, 190, 90))
    d.ellipse(box(240, 180, 9, 9), fill=(255, 250, 220))
    eyes(d, E)
    for cx, cy in E["at"]: d.arc(box(cx, cy - E["ew"][1] - 16, 24, 8), 200, 340, fill=(200, 200, 220), width=s(5))
    d.ellipse(box(240, 330, 12, 12), fill=(250, 200, 210))
    d.arc(box(240, 348, 22, 12), 20, 160, fill=INK, width=s(4))
    cheeks(d, 240, 330, 86, rx=18, ry=11)
    return finish(im, "まほうの おばあさま", JADE)

def cat(E):           # 9 おやしきの ねこ：おばけねこ・リボン・クッション
    im = background((56, 40, 30), (20, 14, 10), (255, 220, 160), "diamond", (255, 230, 200))
    d0 = ImageDraw.Draw(im)
    g = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    gd.ellipse(box(240, 300, 170, 160), fill=(255, 240, 220, 150)); im = Image.alpha_composite(im, g.filter(ImageFilter.GaussianBlur(s(20))))
    d = ImageDraw.Draw(im)
    d.ellipse(box(240, 520, 150, 40), fill=(170, 40, 70)); d.ellipse(box(240, 512, 140, 30), fill=(200, 60, 90))   # クッション
    for sx in (-1, 1): d.ellipse(box(240 + sx * 140, 520, 10, 10), fill=(255, 210, 90))
    d.ellipse(box(240, 440, 116, 92), fill=WH)                                                          # からだ
    d.ellipse(box(338, 470, 22, 60), fill=WH)                                                           # しっぽ
    for sx in (-1, 1): d.polygon(pts((240 + sx * 64, 186), (240 + sx * 132, 112), (240 + sx * 132, 236)), fill=WH); d.polygon(pts((240 + sx * 84, 194), (240 + sx * 124, 140), (240 + sx * 122, 214)), fill=(255, 190, 210))   # みみ
    d.ellipse(box(240, 276, 136, 116), fill=WH)
    d.ellipse(box(204, 214, 56, 34), fill=(252, 254, 255))
    d.polygon(pts((240, 376), (200, 358), (200, 396)), fill=(90, 120, 230)); d.polygon(pts((240, 376), (280, 358), (280, 396)), fill=(90, 120, 230))   # リボン
    d.ellipse(box(240, 376, 9, 9), fill=(255, 210, 90))
    eyes(d, E)
    d.polygon(pts((230, 310), (250, 310), (240, 320)), fill=(255, 140, 170))                            # はな
    d.arc(box(229, 324, 11, 8), 0, 160, fill=INK, width=s(3)); d.arc(box(251, 324, 11, 8), 20, 180, fill=INK, width=s(3))
    for sx in (-1, 1):
        for k in range(3): d.line([s(240 + sx * 70), s(316 + k * 10), s(240 + sx * 130), s(306 + k * 16)], fill=(190, 196, 220), width=s(3))   # ひげ
    cheeks(d, 240, 322, 92, rx=18, ry=11)
    for k in range(3): d.ellipse(box(196 + k * 44, 528, 16, 10), fill=WH)                               # まえあし
    return finish(im, "おやしきの ねこ", WOOD)

# 目の 大きさ（ew：白目の 半径よこ・たて・ふち、ir：黒目の 半径よこ・たて）と ばしょ（絵の 左上から px）
# ※ df-x-ghostour.js の PORTRAITS と おなじ 数字に すること
DESIGNS = {
    1: (knight,        dict(at=[(200, 268), (280, 268)], ew=(30, 34, 4), ir=(17, 17), iris=((50, 80, 140), (80, 120, 190)))),
    2: (great_grandpa, dict(at=[(196, 246), (284, 246)], ew=(28, 31, 4), ir=(16, 16), iris=((96, 70, 40), (140, 104, 62)))),
    3: (chef,          dict(at=[(198, 272), (282, 272)], ew=(32, 37, 4), ir=(19, 19), iris=((60, 110, 60), (90, 160, 90)))),
    4: (captain,       dict(at=[(198, 262), (282, 262)], ew=(32, 37, 4), ir=(19, 19), iris=((30, 90, 140), (60, 140, 200)))),
    5: (princess,      dict(at=[(196, 274), (284, 274)], ew=(38, 46, 4), ir=(24, 26), iris=((150, 50, 120), (210, 90, 170)))),
    6: (lady,          dict(at=[(200, 280), (280, 280)], ew=(32, 38, 4), ir=(19, 20), iris=((90, 50, 140), (130, 90, 200)))),
    7: (boy,           dict(at=[(198, 296), (282, 296)], ew=(38, 44, 4), ir=(24, 24), iris=((40, 110, 100), (70, 170, 150)))),
    8: (witch_grandma, dict(at=[(200, 272), (280, 272)], ew=(29, 32, 4), ir=(17, 17), iris=((110, 60, 150), (160, 110, 210)))),
    9: (cat,           dict(at=[(194, 262), (286, 262)], ew=(36, 40, 4), ir=(8, 26), slit=True, iris=((0, 0, 0), (0, 0, 0)), white=(250, 222, 96), shade=(236, 200, 70))),
}

def part(fn, rx, ry, E, k=2):
    global S
    pw, ph = int(math.ceil(rx + 2)) * 2, int(math.ceil(ry + 2)) * 2
    im = Image.new("RGBA", (pw * k * S, ph * k * S), (0, 0, 0, 0))
    s0 = S; S = s0 * k
    fn(ImageDraw.Draw(im), pw / 2, ph / 2, E)
    S = s0
    return im.resize((pw * k, ph * k), Image.LANCZOS), (pw, ph)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    only = [int(a) for a in sys.argv[1:] if a.isdigit()] or list(DESIGNS)
    for n in only:
        fn, E = DESIGNS[n]
        p = fn(E); p.convert("RGB").save(os.path.join(OUT, "gh_pt%d_f.webp" % n), "WEBP", quality=82, method=6)
        erx, ery, eow = E["ew"]; irx, iry = E["ir"]
        ew, esz = part(eye_white, erx + eow, ery + eow, E); ew.save(os.path.join(OUT, "gh_ew%d_f.webp" % n), "WEBP", quality=90, method=6)
        ep, psz = part(eye_iris, irx, iry, E); ep.save(os.path.join(OUT, "gh_ep%d_f.webp" % n), "WEBP", quality=90, method=6)
        print(n, fn.__name__, "portrait", p.size, "eyew", ew.size, esz, "eyep", ep.size, psz)
        if "--preview" in sys.argv: p.save("/tmp/gh_gallery_%d.png" % n)
