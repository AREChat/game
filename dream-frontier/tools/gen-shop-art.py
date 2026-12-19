#!/usr/bin/env python3
# ドリーム・フロンティア：お店・入園口の かんばん絵を つくる（img/bld/stall_*.webp・resto_*.webp、img/prop/sign_*.webp）
#   もとの お店の 絵（img/bld/shop_1〜6.webp）の 名ふだ（クリーム色の いた）に 文字を 入れて、屋根の 赤を 色がえした ものも つくる。
#   つかいかた: python3 dream-frontier/tools/gen-shop-art.py   （PIL・numpy・scipy が いる。日本語フォント Noto Sans CJK JP）
import colorsys, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, "..", "img")
FONT = next((p for p in ["/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"] if os.path.exists(p)), None)
if not FONT: sys.exit("日本語フォントが ありません")
def font(sz): return ImageFont.truetype(FONT, sz, index=0)
INK = (88, 52, 24, 255)

def fit_text(draw, box, lines, ink=INK, maxsz=200, pad=.12):
    """box=(x0,y0,x1,y1) の なかに lines を ぴったり いれる"""
    x0, y0, x1, y1 = box; w = (x1 - x0) * (1 - pad * 2); h = (y1 - y0) * (1 - pad * 1.6); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2
    for sz in range(maxsz, 8, -2):
        f = font(sz); bb = [draw.textbbox((0, 0), t, font=f) for t in lines]; tw = max(b[2] - b[0] for b in bb); lh = sz * 1.12; th = lh * len(lines)
        if tw <= w and th <= h: break
    y = cy - th / 2
    for t in lines:
        b = draw.textbbox((0, 0), t, font=f); draw.text((cx - (b[0] + b[2]) / 2, y - b[1] + (lh - (b[3] - b[1])) / 2), t, font=f, fill=ink); y += lh

def plaque_box(a):
    H, W = a.shape[:2]
    m = (a[..., 3] > 200) & (a[..., 0] > 232) & (a[..., 1] > 205) & (a[..., 2] > 150) & (a[..., 2] < 236) & (a[..., 0] - a[..., 2] > 14)
    m[:int(.25 * H)] = 0; m[int(.56 * H):] = 0; m[:, :int(.15 * W)] = 0; m[:, int(.85 * W):] = 0
    lab, k = ndi.label(m); sz = ndi.sum(m, lab, range(1, k + 1)); i = int(np.argmax(sz)) + 1; ys, xs = np.where(lab == i)
    return xs.min(), ys.min(), xs.max(), ys.max()

def recolor_red(im, hue):
    """あかい 屋根・ひさし（いろ あいが 赤）だけ hue(0〜1) へ。ドアの 茶色・まどの 黄色は そのまま"""
    a = np.array(im.convert("RGBA")).astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = mx - mn + 1e-6; s = d / (mx + 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6.0
    sel = ((h > .93) | (h < .025)) & (s > .45) & (mx > .35) & (a[..., 3] > .5)
    out = a.copy(); idx = np.where(sel)
    for y, x in zip(*idx):
        rr, gg, bb = colorsys.hsv_to_rgb(hue, min(1, s[y, x] * 1.0), mx[y, x]); out[y, x, :3] = (rr, gg, bb)
    return Image.fromarray((out * 255).astype(np.uint8), "RGBA")

def stall(src, name, lines, hue=None, maxsz=200):
    im = Image.open(os.path.join(IMG, "bld", src)).convert("RGBA")
    if hue is not None: im = recolor_red(im, hue)
    a = np.array(im); x0, y0, x1, y1 = plaque_box(a); d = ImageDraw.Draw(im)
    inset_x = (x1 - x0) * .1; inset_y = (y1 - y0) * .06
    fit_text(d, (x0 + inset_x, y0 + inset_y, x1 - inset_x, y1 - inset_y), lines, maxsz=maxsz)
    im.save(os.path.join(IMG, "bld", name + ".webp"), quality=88, method=6); print("bld/" + name, im.size)

def board(name, lines, size=(900, 300), fill=(255, 243, 205, 255), edge=(255, 140, 60, 255), ink=INK):
    W, H = size; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, W - 7, H - 7), radius=H // 5, fill=edge); d.rounded_rectangle((22, 22, W - 23, H - 23), radius=H // 6, fill=fill)
    for x, y in [(52, 52), (W - 52, 52), (52, H - 52), (W - 52, H - 52)]: d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=(255, 190, 40, 255))
    fit_text(d, (60, 40, W - 60, H - 40), lines, ink=ink, maxsz=220, pad=.04)
    im.save(os.path.join(IMG, "prop", name + ".webp"), quality=90, method=6); print("prop/" + name, im.size)

if __name__ == "__main__":
    # 広場の 6けん（もとは 名ふだが 空）
    stall("shop_4.webp", "stall_resto_c", ["ガーデン", "テラス"]); stall("shop_5.webp", "stall_toy", ["おもちゃ"]); stall("shop_1.webp", "stall_sweets", ["スイーツ"])
    stall("shop_6.webp", "stall_bake", ["ベーカリー"]); stall("shop_2.webp", "stall_gift", ["おみやげ"]); stall("shop_3.webp", "stall_hat", ["ぼうし"])
    # エリアごとの レストラン（屋根の 赤を 色がえ）
    stall("shop_4.webp", "resto_grove", ["きのこ", "しょくどう"], hue=.38); stall("shop_4.webp", "resto_lagoon", ["ブルー", "ダイナー"], hue=.55)
    stall("shop_4.webp", "resto_yari", ["やりすぎ", "しょくどう"], hue=.84); stall("shop_4.webp", "resto_east", ["スター", "カフェ"], hue=.72)
    stall("shop_2.webp", "stall_ticket", ["チケット"])
    # 入園口まわりの かんばん
    board("sign_open", ["ドリーム・", "フロンティア", "開園口　OPEN"], size=(780, 500), edge=(255, 106, 138, 255))
    board("sign_bag", ["手荷物けんさ"], size=(760, 220), edge=(70, 160, 255, 255)); board("sign_detector", ["きんぞくたんち"], size=(760, 220), edge=(120, 90, 220, 255))
    board("sign_gate", ["入園ゲート"], size=(700, 220), edge=(255, 170, 60, 255))
    # 入園口の うらがわ（かえる ときに みえる がわ）の かんばん：「退園」ひょうき
    board("sign_leave_open", ["ドリーム・", "フロンティア", "退園口　EXIT"], size=(780, 500), edge=(255, 106, 138, 255)); board("sign_leave_gate", ["退園ゲート"], size=(700, 220), edge=(255, 170, 60, 255))
    board("sign_leave_bag", ["またね！"], size=(760, 220), edge=(70, 160, 255, 255)); board("sign_leave_detector", ["ごりよう", "ありがとう"], size=(760, 300), edge=(120, 90, 220, 255))
    # エリアの もんの かんばん（2026-12-19：エリアの かこい。もんを くぐると 入る エリアの なまえ）
    board("sign_area_center", ["セントラル・ガーデン"], size=(900, 260), edge=(255, 140, 60, 255)); board("sign_area_grove", ["ファンタジー・グローブ"], size=(900, 260), fill=(226, 255, 226, 255), edge=(60, 170, 90, 255))
    board("sign_area_lagoon", ["ブルー・ラグーン"], size=(900, 260), fill=(222, 244, 255, 255), edge=(60, 150, 230, 255)); board("sign_area_yari", ["やりすぎタウン"], size=(900, 260), fill=(255, 226, 244, 255), edge=(230, 70, 160, 255))
    # 店の 中の かんばん（内装）
    board("sign_exit", ["でぐち"], size=(560, 200), fill=(210, 255, 220, 255), edge=(40, 170, 90, 255))
    board("sign_counter", ["ちゅうもん", "ここで どうぞ"], size=(640, 330), edge=(255, 106, 138, 255))
    for sid, nm in [("resto_c", ["ガーデン・テラス"]), ("resto_g", ["きのこ", "しょくどう"]), ("resto_l", ["ブルー・ダイナー"]), ("resto_y", ["やりすぎ", "しょくどう"]), ("resto_e", ["スター・カフェ"]),
                    ("toy", ["ドリーム・", "トイボックス"]), ("snack_sw", ["スイーツ"]), ("snack_bk", ["ベーカリー"]), ("gift", ["おみやげ"]), ("hat", ["ぼうし"])]:
        board("sign_in_" + sid, nm, size=(900, 300 if len(nm) == 1 else 380))
