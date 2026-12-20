#!/usr/bin/env python3
"""AREBuild：モンスター 100体ぶんの 絵（WebP・透明・512px）を つくる。
使い方: python3 tools/py/g17_monsters.py game17/sprites/monsters   （一覧画像も 出す: --sheet /tmp/sheet.png）
ぜんぶ オリジナルの 形の くみあわせ。虫・クモ・エビカニ・かたつむり・ミミズ系は 描かない。"""
import sys, os, json, io
sys.path.insert(0, os.path.dirname(__file__))
from g17_monsters_lib import *
from g17_monsters_bodies import *
from PIL import Image

def P(h, s=0.7, l=0.6): return C(h, s, l)
def pal(h1, h2=None, h3=None, s=0.7, l=0.6): return {"c1": C(h1, s, l), "c2": C(h2 if h2 is not None else h1 + 20, 0.6, 0.72), "c3": C(h3 if h3 is not None else h1 + 40, 0.7, 0.6)}

M = []   # (なまえ, ぞく, からだ, パレット, オプション)
def add(name, fam, fn, p, **o): M.append((name, fam, fn, p, o))
SL, GH, GO, MU, FL, CA, TU, ST, PU, AP, CL, SN, SK, FI, IC = "スライムの なかま", "おばけ", "いわの ゴーレム", "きのこ", "はな", "さぼてん", "やさい", "きの", "かぼちゃ", "くだもの", "てんき", "ゆき", "そら", "ほのお", "こおり"
AN = "どうぶつ"; BI = "とり"; FS = "さかな"; UD = "ガイコツ"; RB = "ロボット"; DR = "ドラゴン"; TR = "たから"; EG = "たまご"; JW = "ほうせき"

# ぜりー（ドームがた）
add("ぽよりん", SL, b_slime, pal(150, 150, 120, 0.65, 0.62), acc="sprout")
add("みかんぜりー", SL, b_slime, pal(30, 30, 30, 0.9, 0.58), acc="leaf", mouth="open")
add("ぶどうぜりー", SL, b_slime, pal(280, 270, 300, 0.55, 0.6), acc="horns", mouth="fang", eye="angry")
add("さくらもち", SL, b_slime, pal(340, 340, 340, 0.8, 0.78), acc="bow", eye="happy")
add("ソーダぜりー", SL, b_slime, pal(190, 190, 190, 0.85, 0.6), acc="ice", eye="big", mouth="open")
add("ほのおぜりー", SL, b_slime, pal(8, 8, 8, 0.85, 0.58), acc="flame", eye="angry", mouth="fang")
add("おうごんぜりー", SL, b_slime, pal(46, 46, 46, 0.95, 0.58), acc="crown", sx=1.1, sy=0.95, eye="happy", mouth="open")
# おばけ
add("おばけん", GH, b_ghost, pal(210, 210, 210, 0.7, 0.92), mouth="o")
add("まじょおばけ", GH, b_ghost, dict(pal(270, 270, 270, 0.45, 0.88), acc=P(275, 0.55, 0.38)), acc="hat", mouth="smile", eye="big")
add("ねむおばけ", GH, b_ghost, dict(pal(220, 220, 220, 0.6, 0.9), acc=P(215, 0.6, 0.6)), acc="nightcap", eye="sleep", mouth="o")
add("ゆきおばけ", GH, b_ghost, pal(195, 195, 195, 0.7, 0.9), acc="ice", eye="round", mouth="smile")
add("ほしおばけ", GH, b_ghost, pal(50, 50, 50, 0.7, 0.9), acc="star", eye="big", mouth="open")
add("かぼちゃおばけ", GH, b_ghost, dict(pal(28, 28, 28, 0.9, 0.62), acc=P(115, 0.6, 0.45)), acc="sprout", eye="happy", mouth="open")
add("りぼんおばけ", GH, b_ghost, dict(pal(330, 330, 330, 0.6, 0.9), acc=P(345, 0.85, 0.62)), acc="bow", eye="happy", mouth="smile")
# いわ
add("ころりん", GO, b_golem, pal(210, 210, 40, 0.1, 0.62), top="crystal", mouth="flat")
add("こけいわん", GO, b_golem, pal(150, 150, 100, 0.12, 0.55), top="moss", mouth="smile")
add("すなごろ", GO, b_golem, pal(38, 38, 20, 0.5, 0.68), mouth="open", eye="big")
add("くろいわ", GO, b_golem, pal(260, 260, 20, 0.12, 0.3), top="lava", eye="angry", mouth="fang", cheek=False)
add("ひすいごーれむ", GO, b_golem, pal(160, 160, 165, 0.5, 0.58), top="crystal", mouth="smile")
add("こおりいわ", GO, b_golem, pal(195, 195, 200, 0.6, 0.78), top="crystal", eye="happy")
# きのこ
add("きのこん", MU, b_mushroom, {"c1": C(2, 0.8, 0.55), "c2": C(40, 0.5, 0.9), "c3": (1, 1, 1)})
add("しいたん", MU, b_mushroom, {"c1": C(28, 0.5, 0.42), "c2": C(40, 0.45, 0.88), "c3": C(35, 0.4, 0.6)}, eye="happy")
add("あおきのこ", MU, b_mushroom, {"c1": C(210, 0.75, 0.58), "c2": C(200, 0.4, 0.9), "c3": C(190, 0.8, 0.85)}, eye="big")
add("むらさきのこ", MU, b_mushroom, {"c1": C(285, 0.55, 0.52), "c2": C(300, 0.3, 0.9), "c3": C(50, 0.9, 0.7)}, eye="angry", mouth="fang")
add("しろきのこ", MU, b_mushroom, {"c1": C(340, 0.5, 0.88), "c2": C(40, 0.4, 0.93), "c3": C(345, 0.7, 0.7)}, eye="sleep", mouth="o")
# はな
add("ひまわりん", FL, b_flower, {"c1": C(48, 0.95, 0.58), "c2": C(25, 0.6, 0.38), "c3": C(48, 0.9, 0.6)}, petals=12)
add("ばらりん", FL, b_flower, {"c1": C(350, 0.8, 0.5), "c2": C(345, 0.75, 0.62), "c3": C(350, 0.8, 0.5)}, eye="happy", petals=7)
add("すみれん", FL, b_flower, {"c1": C(275, 0.6, 0.55), "c2": C(48, 0.9, 0.62), "c3": C(275, 0.6, 0.55)}, petals=5, eye="big")
add("ひなぎく", FL, b_flower, {"c1": C(340, 0.5, 0.95), "c2": C(48, 0.92, 0.62), "c3": C(340, 0.5, 0.95)}, petals=14, mouth="open")
# さぼてん
add("さぼてん", CA, b_cactus, {"c1": C(130, 0.5, 0.52)}, acc="flower", pot=True)
add("ぴんくさぼ", CA, b_cactus, {"c1": C(165, 0.45, 0.62), "acc": C(335, 0.85, 0.7)}, acc="flower", eye="happy")
add("まるさぼ", CA, b_cactus, {"c1": C(95, 0.55, 0.55), "acc": C(50, 0.95, 0.62)}, acc="flower", mouth="open", eye="big")
# やさい
add("かぶりん", TU, b_turnip, {"c1": C(330, 0.35, 0.93), "c2": C(320, 0.6, 0.78)}, tip=True)
add("にんじん", TU, b_turnip, {"c1": C(24, 0.95, 0.56), "c2": C(20, 0.9, 0.5)}, eye="happy")
add("たまねぎん", TU, b_turnip, {"c1": C(38, 0.7, 0.78), "c2": C(30, 0.6, 0.6)}, mouth="o", eye="sleep")
# きりかぶ
add("きりかぶん", ST, b_stump, {"c1": C(28, 0.45, 0.46), "c2": C(115, 0.55, 0.5)})
add("もりのぬし", ST, b_stump, {"c1": C(40, 0.35, 0.4), "c2": C(140, 0.5, 0.42)}, eye="angry", mouth="fang")
# かぼちゃ・くだもの
add("かぼちゃん", PU, b_pumpkin, {"c1": C(28, 0.95, 0.54)})
add("ジャックかぼ", PU, b_pumpkin, {"c1": C(24, 0.95, 0.5)}, carve=True)
add("りんごん", AP, b_apple, {"c1": C(2, 0.85, 0.52)}, eye="happy")
add("ももこ", AP, b_apple, {"c1": C(8, 0.85, 0.82)}, mouth="open")
# てんき
add("ふわりん", CL, b_cloud, {"c1": C(205, 0.5, 0.95)})
add("あめふらし", CL, b_cloud, {"c1": C(215, 0.25, 0.72)}, rain=True, eye="sleep", mouth="o")
add("かみなりん", CL, b_cloud, {"c1": C(250, 0.25, 0.52)}, bolt=True, eye="angry", mouth="fang")
add("ゆきだるまん", SN, b_snow, {"c1": C(200, 0.4, 0.98), "c3": C(0, 0.8, 0.5)}, snowman=True, hat=True)
add("ゆきだま", SN, b_snow, {"c1": C(205, 0.55, 0.96), "c2": C(205, 0.5, 0.85)}, acc="tuft", eye="happy")
add("おひさまん", SK, b_sky, {"c1": C(46, 0.95, 0.6), "c2": C(30, 0.95, 0.58)}, kind="sun", mouth="open", eye="happy")
add("おつきん", SK, b_sky, {"c1": C(52, 0.85, 0.78)}, kind="moon")
add("ほしのこ", SK, b_sky, {"c1": C(50, 0.95, 0.62)}, kind="star")
add("きらぼし", SK, b_sky, {"c1": C(200, 0.9, 0.7)}, kind="star", eye="big", mouth="open")
# ほのお・こおり
add("ひのこ", FI, b_flame, {"c1": C(18, 0.95, 0.55), "c2": C(48, 0.95, 0.65)}, eye="round")
add("ほむらん", FI, b_flame, {"c1": C(5, 0.9, 0.5), "c2": C(30, 0.95, 0.62)}, eye="angry", mouth="fang")
add("あおび", FI, b_flame, {"c1": C(215, 0.85, 0.55), "c2": C(190, 0.9, 0.78)}, eye="sleep", mouth="o")
add("こおりん", IC, b_ice, {"c1": C(195, 0.75, 0.8), "c2": C(205, 0.7, 0.88)})
add("ひょうが", IC, b_ice, {"c1": C(210, 0.7, 0.72), "c2": C(190, 0.6, 0.85)}, eye="angry", mouth="fang")
# どうぶつ
add("みけにゃん", AN, b_cat, {"c1": C(38, 0.3, 0.96), "c2": C(25, 0.9, 0.6)}, patch=True)
add("くろねこん", AN, b_cat, {"c1": C(260, 0.2, 0.28), "c2": C(260, 0.2, 0.4)}, eye="angry")
add("とらにゃん", AN, b_cat, {"c1": C(30, 0.9, 0.56), "c2": C(38, 0.6, 0.9)}, stripe=True)
add("ころわん", AN, b_dog, {"c1": C(30, 0.65, 0.58), "c2": C(25, 0.6, 0.4)})
add("ぶちわん", AN, b_dog, {"c1": C(40, 0.3, 0.97), "c2": C(25, 0.3, 0.2)}, spot=True)
add("うさもち", AN, b_bunny, {"c1": C(40, 0.3, 0.97), "c2": C(350, 0.6, 0.9)})
add("ぴんくうさ", AN, b_bunny, {"c1": C(340, 0.7, 0.82), "c2": C(340, 0.5, 0.94)}, eye="happy")
add("くろうさ", AN, b_bunny, {"c1": C(270, 0.2, 0.3), "c2": C(270, 0.15, 0.45)}, eye="big")
add("ゆきうさ", AN, b_bunny, {"c1": C(200, 0.4, 0.97), "c2": C(200, 0.5, 0.86)})
add("くまごろ", AN, b_bear, {"c1": C(25, 0.5, 0.45), "c2": C(35, 0.5, 0.72)})
add("しろくまん", AN, b_bear, {"c1": C(205, 0.25, 0.97), "c2": C(205, 0.3, 0.88), "inner": (0.8, 0.88, 0.96)}, eye="sleep")
add("きつねっこ", AN, b_fox, {"c1": C(24, 0.95, 0.56), "c2": C(15, 0.7, 0.36)})
add("ゆきぎつね", AN, b_fox, {"c1": C(205, 0.35, 0.93), "c2": C(210, 0.4, 0.8)}, eye="sleep")
add("ちゅーた", AN, b_mouse, {"c1": C(220, 0.12, 0.7), "c2": C(220, 0.1, 0.92)})
add("ねずみん", AN, b_mouse, {"c1": C(30, 0.4, 0.62), "c2": C(35, 0.5, 0.88)}, eye="happy")
add("ぶたまる", AN, b_pig, {"c1": C(350, 0.7, 0.82), "c2": C(345, 0.7, 0.72)})
add("ぶちぶた", AN, b_pig, {"c1": C(40, 0.3, 0.94), "c2": C(350, 0.6, 0.78)}, eye="sleep")
add("けろりん", AN, b_frog, {"c1": C(115, 0.65, 0.56), "c2": C(80, 0.6, 0.85)})
add("あまがえる", AN, b_frog, {"c1": C(195, 0.75, 0.6), "c2": C(60, 0.5, 0.9)}, eye="happy")
add("ぺんた", BI, b_penguin, {"c1": C(225, 0.3, 0.28), "c3": C(35, 0.95, 0.58)})
add("きんぺん", BI, b_penguin, {"c1": C(48, 0.3, 0.3), "c3": C(40, 0.95, 0.58)}, acc="crown", eye="angry")
add("こおりぺん", BI, b_penguin, {"c1": C(205, 0.65, 0.55), "c3": C(30, 0.95, 0.6)}, acc="ice", eye="happy")
add("ひよこん", BI, b_bird, {"c1": C(52, 0.95, 0.66), "c2": C(48, 0.9, 0.6), "c3": C(48, 0.9, 0.78)})
add("ことりん", BI, b_bird, {"c1": C(200, 0.75, 0.66), "c2": C(210, 0.7, 0.55), "c3": C(45, 0.4, 0.94)}, eye="happy")
add("ふくろん", BI, b_owl, {"c1": C(30, 0.45, 0.46), "c2": C(25, 0.45, 0.36), "c3": C(38, 0.5, 0.78)})
add("もりふく", BI, b_owl, {"c1": C(140, 0.3, 0.42), "c2": C(130, 0.3, 0.32), "c3": C(80, 0.4, 0.78)})
add("おさかなん", FS, b_fish, {"c1": C(205, 0.8, 0.6), "c2": C(190, 0.7, 0.88), "c3": C(215, 0.8, 0.5)})
add("きんぎょん", FS, b_fish, {"c1": C(18, 0.95, 0.58), "c2": C(40, 0.9, 0.85), "c3": C(10, 0.9, 0.62)})
add("ふぐりん", FS, b_fish, {"c1": C(48, 0.85, 0.62), "c2": C(48, 0.5, 0.92), "c3": C(35, 0.8, 0.55)}, puffer=True)
add("かめきち", AN, b_turtle, {"c1": C(120, 0.5, 0.45), "c2": C(80, 0.5, 0.7)})
# ガイコツ・ロボ・ドラゴン・たから・たまご・ほうせき
add("どくろん", UD, b_skull, {"c1": C(48, 0.3, 0.93)})
add("ほねっこ", UD, b_skull, {"c1": C(48, 0.25, 0.9)}, bones=True)
add("ぼうしどくろ", UD, b_skull, {"c1": C(48, 0.3, 0.92), "acc": C(215, 0.5, 0.35)}, acc="hat")
add("ろぼた", RB, b_robot, {"c1": C(205, 0.2, 0.72), "c2": C(215, 0.25, 0.5), "c3": C(120, 0.9, 0.6)}, kind="box")
add("まるろぼ", RB, b_robot, {"c1": C(8, 0.7, 0.62), "c2": C(30, 0.3, 0.55), "c3": C(50, 0.95, 0.62)}, kind="round")
add("ちびろぼ", RB, b_robot, {"c1": C(160, 0.55, 0.68), "c2": C(170, 0.25, 0.5), "c3": C(330, 0.9, 0.68)}, kind="box", gear=False)
add("ちびどら", DR, b_dragon, {"c1": C(10, 0.8, 0.58), "c2": C(40, 0.9, 0.6)})
add("あおどら", DR, b_dragon, {"c1": C(200, 0.8, 0.58), "c2": C(170, 0.7, 0.7)}, mouth="open")
add("みどりどら", DR, b_dragon, {"c1": C(120, 0.6, 0.52), "c2": C(50, 0.8, 0.6)}, eye="happy", mouth="smile")
add("たからばこん", TR, b_chest, {"c1": C(28, 0.6, 0.42), "c2": C(48, 0.9, 0.58)})
add("ぎんばこ", TR, b_chest, {"c1": C(215, 0.15, 0.6), "c2": C(215, 0.2, 0.8)})
add("たまごん", EG, b_egg, {"c1": C(40, 0.5, 0.94), "c2": C(18, 0.8, 0.7)})
add("ひびたま", EG, b_egg, {"c1": C(150, 0.45, 0.88), "c2": C(200, 0.6, 0.72)}, crack=True, eye="big")
add("きらいし", JW, b_gem, {"c1": C(195, 0.8, 0.68)})
add("ルビーん", JW, b_gem, {"c1": C(350, 0.85, 0.55)}, eye="happy", mouth="open")

def render(i, name, fam, fn, pa, o):
    sf, ctx = new_canvas(); fn(ctx, pa, o)
    buf = io.BytesIO(); sf.write_to_png(buf); buf.seek(0); im = Image.open(buf).convert("RGBA")
    # はしに ぶつかる ものは、足もと（256, 491）を 中心に ちぢめて おさめる
    import numpy as np
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 8)
    f = min(1.0, (491 - 10) / max(1, 491 - ys.min()), 244 / max(1, 256 - xs.min()), 244 / max(1, xs.max() - 256))
    if f < 0.999:
        sm = im.resize((round(W * f), round(H * f)), Image.LANCZOS); out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        out.alpha_composite(sm, (round(256 - 256 * f), round(491 - 491 * f))); im = out
    return im

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); sheet = None
    if "--sheet" in sys.argv: sheet = sys.argv[sys.argv.index("--sheet") + 1]
    cat = []; ims = []
    for i, (name, fam, fn, pa, o) in enumerate(M, 1):
        im = render(i, name, fam, fn, pa, o); ims.append(im)
        fn_ = f"mon{i:03d}.webp"; im.save(os.path.join(out, fn_), "WEBP", quality=88, method=6, alpha_quality=95)
        cat.append({"id": i, "file": fn_, "name": name, "family": fam})
    json.dump({"count": len(cat), "size": 512, "monsters": cat}, open(os.path.join(out, "catalog.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(cat), "体", sum(os.path.getsize(os.path.join(out, c["file"])) for c in cat) // 1024, "KB")
    if sheet:
        cols = 10; t = 160; rows = (len(ims) + cols - 1) // cols; sh = Image.new("RGBA", (cols * t, rows * t), (214, 232, 214, 255))
        for k, im in enumerate(ims): sh.alpha_composite(im.resize((t, t), Image.LANCZOS), ((k % cols) * t, (k // cols) * t))
        sh.convert("RGB").save(sheet)
