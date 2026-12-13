# ゴースト・ギャラリー「おやしき ツアー」の だまし絵（どこから 見ても こっちを 見る 肖像画）を 作る。
#   python3 dream-frontier/tools/ghost_portrait.py
# できるもの（dream-frontier/img/chara/）:
#   gh_portrait_f.webp … がくぶち つきの 肖像画（おやしきの あるじ）。目は まっすぐ 前を 見ている（モナリザ効果）
#   gh_eyew_f.webp     … 白目だけ（絵の 目の 上に かさねて、えがいてある 黒目を かくす）
#   gh_eyep_f.webp     … 黒目（ゲームの 中で のっている人の ほうへ うごく）
# 虫の 絵は いっさい 入れない。キャラクターは オリジナル。
# ゲーム側の 数字（df-x-ghostour.js の PORTRAIT）と そろえること：絵は 480x600px = 2.4m x 3.0m（1px = 5mm）
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "chara")
W, H, S = 480, 600, 4                      # 仕上がりの 大きさ（px）と、なめらかに する ための 拡大率
EYES = [(195, 258), (285, 258)]            # 目の 中心（絵の 左上から px）
ERX, ERY, EOW = 40, 47, 4                  # 白目の 半径（よこ・たて）と ふちの 太さ
IRIS, PUP = 25, 12                         # 黒目・瞳の 半径
INK = (26, 22, 46)

def s(v): return int(round(v * S))
def box(cx, cy, rx, ry): return [s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)]

def eye_white(d, cx, cy):
    d.ellipse(box(cx, cy, ERX + EOW, ERY + EOW), fill=INK)
    d.ellipse(box(cx, cy, ERX, ERY), fill=(255, 255, 255))
    d.ellipse(box(cx, cy + ERY * .55, ERX * .8, ERY * .35), fill=(236, 238, 252))   # 下の ほうに うすい かげ

def eye_iris(d, cx, cy):
    d.ellipse(box(cx, cy, IRIS, IRIS), fill=(58, 48, 120))
    d.ellipse(box(cx, cy + 4, IRIS - 5, IRIS - 7), fill=(84, 70, 160))
    d.ellipse(box(cx, cy, PUP, PUP), fill=(12, 10, 24))
    d.ellipse(box(cx - 8, cy - 9, 8, 8), fill=(255, 255, 255))
    d.ellipse(box(cx + 8, cy + 8, 3.5, 3.5), fill=(255, 255, 255))

def lerpc(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

def portrait():
    im = Image.new("RGBA", (s(W), s(H)), (0, 0, 0, 0))
    F = 46                                  # がくぶちの 太さ
    # ---- 絵の うしろ（こい むらさき ＋ あたまの うしろの あかり）----
    bg = Image.new("RGBA", (s(W - 2 * F), s(H - 2 * F)))
    bd = ImageDraw.Draw(bg)
    for y in range(bg.size[1]):
        bd.line([(0, y), (bg.size[0], y)], fill=lerpc((52, 30, 72, 255), (18, 12, 34, 255), y / bg.size[1]))
    halo = Image.new("RGBA", bg.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(halo)
    hd.ellipse([s(240 - F - 175), s(250 - F - 170), s(240 - F + 175), s(250 - F + 170)], fill=(120, 200, 210, 120))
    bg = Image.alpha_composite(bg, halo.filter(ImageFilter.GaussianBlur(s(55))))
    # かべがみの もよう（ダイヤ）
    pat = Image.new("RGBA", bg.size, (0, 0, 0, 0)); pd = ImageDraw.Draw(pat)
    for gy in range(-1, 12):
        for gx in range(-1, 9):
            cx, cy = gx * 50 + (25 if gy % 2 else 0), gy * 50
            pd.polygon([(s(cx), s(cy - 10)), (s(cx + 7), s(cy)), (s(cx), s(cy + 10)), (s(cx - 7), s(cy))], fill=(255, 220, 255, 14))
    bg = Image.alpha_composite(bg, pat)
    im.paste(bg, (s(F), s(F)))
    d = ImageDraw.Draw(im)
    # ---- おばけの からだ（ぼんやり ひかる）----
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse(box(240, 262, 150, 142), fill=(170, 240, 255, 150)); gd.rectangle([s(100), s(300), s(380), s(H - F)], fill=(170, 240, 255, 110))
    im = Image.alpha_composite(im, glow.filter(ImageFilter.GaussianBlur(s(20))))
    d = ImageDraw.Draw(im)
    WH, WH2 = (240, 246, 255), (214, 226, 250)
    d.polygon([(s(118), s(300)), (s(362), s(300)), (s(400), s(H - F)), (s(80), s(H - F))], fill=WH)          # かた から 下
    d.ellipse(box(240, 262, 128, 122), fill=WH)                                                            # あたま
    d.ellipse(box(240, 300, 128, 70), fill=WH)
    d.ellipse(box(205, 222, 60, 40), fill=(252, 254, 255))                                                 # ひたいの つや
    # ---- うわぎ（こん）・シャツ・ちょうネクタイ ----
    d.polygon([(s(92), s(H - F)), (s(128), s(392)), (s(200), s(372)), (s(240), s(470)), (s(280), s(372)), (s(352), s(392)), (s(388), s(H - F))], fill=(40, 36, 78))
    d.polygon([(s(200), s(372)), (s(240), s(470)), (s(214), s(470)), (s(176), s(382))], fill=(62, 56, 110))   # えり
    d.polygon([(s(280), s(372)), (s(240), s(470)), (s(266), s(470)), (s(304), s(382))], fill=(62, 56, 110))
    d.polygon([(s(212), s(380)), (s(268), s(380)), (s(240), s(468))], fill=(250, 250, 255))                # シャツ
    for by in (420, 446): d.ellipse(box(240, by, 4, 4), fill=(200, 200, 220))
    d.polygon([(s(240), s(392)), (s(202), s(374)), (s(202), s(410))], fill=(214, 52, 86))                  # ちょうネクタイ
    d.polygon([(s(240), s(392)), (s(278), s(374)), (s(278), s(410))], fill=(214, 52, 86))
    d.ellipse(box(240, 392, 9, 9), fill=(255, 206, 80))
    d.ellipse(box(140, 512, 7, 7), fill=(255, 206, 80)); d.ellipse(box(340, 512, 7, 7), fill=(255, 206, 80))   # うわぎの ボタン
    # ---- シルクハット ----
    d.ellipse(box(240, 150, 112, 20), fill=(24, 20, 40))
    d.rounded_rectangle([s(168), s(56), s(312), s(150)], radius=s(10), fill=(30, 26, 50))
    d.rectangle([s(168), s(120), s(312), s(140)], fill=(200, 48, 82))
    d.ellipse(box(240, 58, 72, 10), fill=(44, 38, 70))
    d.line([s(182), s(70), s(182), s(116)], fill=(70, 62, 110), width=s(5))                                # つや
    # ---- かお ----
    d.arc(box(195, 202, 30, 14), 200, 340, fill=(150, 160, 200), width=s(5))                               # まゆ
    d.arc(box(285, 202, 30, 14), 200, 340, fill=(150, 160, 200), width=s(5))
    for (cx, cy) in EYES:
        eye_white(d, cx, cy); eye_iris(d, cx, cy)                                                          # 黒目は まんなか＝まっすぐ 前を 見る
    for sx in (-1, 1): d.ellipse(box(240 + sx * 84, 326, 22, 13), fill=(255, 170, 196))                    # ほっぺ
    d.arc(box(240, 334, 18, 12), 20, 160, fill=INK, width=s(4))                                            # にっこり
    for sx in (-1, 1):                                                                                     # くるんと した おひげ
        d.ellipse(box(240 + sx * 20, 320, 22, 8), fill=(150, 158, 196))
        d.ellipse(box(240 + sx * 45, 314, 9, 9), fill=(150, 158, 196))
        d.ellipse(box(240 + sx * 45, 317, 4.5, 4.5), fill=WH)
    # ---- まわりを すこし くらく ----
    vig = Image.new("L", im.size, 0); vd = ImageDraw.Draw(vig)
    vd.rectangle([s(F), s(F), s(W - F), s(H - F)], fill=110); vd.rectangle([s(F + 40), s(F + 40), s(W - F - 40), s(H - F - 40)], fill=0)
    vig = vig.filter(ImageFilter.GaussianBlur(s(30)))
    dark = Image.new("RGBA", im.size, (10, 6, 20, 255)); dark.putalpha(vig)
    inner = Image.new("L", im.size, 0); ImageDraw.Draw(inner).rectangle([s(F), s(F), s(W - F), s(H - F)], fill=255)
    im = Image.composite(Image.alpha_composite(im, dark), im, inner)
    d = ImageDraw.Draw(im)
    # ---- きんの がくぶち ----
    G0, G1, G2, G3 = (92, 64, 20), (176, 132, 52), (226, 186, 92), (255, 232, 160)
    d.rectangle([0, 0, s(W), s(H)], outline=G0, width=s(4))
    for i, c in enumerate([G1, G2, G1, G0, G2, G1]):
        o = 4 + i * 7
        d.rectangle([s(o), s(o), s(W - o), s(H - o)], outline=c, width=s(7))
    d.rectangle([s(F - 4), s(F - 4), s(W - F + 4), s(H - F + 4)], outline=G0, width=s(4))
    for i in range(0, 64):                                                                                  # つぶつぶの かざり
        t = i / 64; per = 2 * (W - 52) + 2 * (H - 52); p = t * per; x0, y0 = 26, 26
        if p < W - 52: x, y = x0 + p, y0
        elif p < W - 52 + H - 52: x, y = W - 26, y0 + p - (W - 52)
        elif p < 2 * (W - 52) + H - 52: x, y = W - 26 - (p - (W - 52) - (H - 52)), H - 26
        else: x, y = x0, H - 26 - (p - 2 * (W - 52) - (H - 52))
        d.ellipse(box(x, y, 3.2, 3.2), fill=G3)
    for (cx, cy) in [(26, 26), (W - 26, 26), (26, H - 26), (W - 26, H - 26), (W / 2, 22)]:                 # かどの はな かざり
        for k in range(6):
            a = k / 6 * math.tau
            d.ellipse(box(cx + math.cos(a) * 9, cy + math.sin(a) * 9, 7, 7), fill=G2, outline=G0, width=s(1.5))
        d.ellipse(box(cx, cy, 7, 7), fill=G3, outline=G0, width=s(1.5))
    # ---- なふだ ----
    d.rounded_rectangle([s(158), s(H - 40), s(322), s(H - 8)], radius=s(6), fill=G2, outline=G0, width=s(2))
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc", s(17))
        d.text((s(240), s(H - 24)), "おやしきの あるじ", font=f, fill=(70, 40, 10), anchor="mm")
    except OSError:
        pass
    return im.resize((W, H), Image.LANCZOS)

def part(fn, rx, ry, k=2):
    global S
    pw, ph = int(math.ceil(rx + 2)) * 2, int(math.ceil(ry + 2)) * 2
    im = Image.new("RGBA", (pw * k * S, ph * k * S), (0, 0, 0, 0))
    s0 = S; S = s0 * k
    fn(ImageDraw.Draw(im), pw / 2, ph / 2)
    S = s0
    return im.resize((pw * k, ph * k), Image.LANCZOS), (pw, ph)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    p = portrait(); p.convert("RGB").save(os.path.join(OUT, "gh_portrait_f.webp"), "WEBP", quality=82, method=6)
    ew, esz = part(eye_white, ERX + EOW, ERY + EOW); ew.save(os.path.join(OUT, "gh_eyew_f.webp"), "WEBP", quality=90, method=6)
    ep, psz = part(eye_iris, IRIS, IRIS); ep.save(os.path.join(OUT, "gh_eyep_f.webp"), "WEBP", quality=90, method=6)
    print("portrait", p.size, "eyew", ew.size, "(painting px", esz, ")", "eyep", ep.size, "(painting px", psz, ")")
    if "--preview" in sys.argv: p.save("/tmp/gh_portrait_preview.png")
