#!/usr/bin/env python3
# ドリーム・フロンティア：画面に ならんで いなかった pk の えを「コレクション ボード」に あつめて、ならぶ へやの かべに かざる（2026-12-09）
#   使い方：python3 tools/make-boards.py   →  dream-frontier/img/pk/board/*.webp ＋ dream-frontier/js/df-boards.js を つくる
#   ・ボード 1まいは 1つの 絵（とても かるい）。中の えは どれも pk の もとの えを そのまま ならべる。
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dream-frontier")
PK = os.path.join(ROOT, "img", "pk"); OUT = os.path.join(PK, "board")
os.makedirs(OUT, exist_ok=True)
UN = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "/tmp/unused.json"))
FONT = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 26, index=0)
# ホール：[(ボード名, 見出し, [シート...], 色(ぬの), 色(わく))]
CFG = {
 "wheel": [("ムーンホイールの なかまたち", ["W1", "W2", "C1", "C2"], "#cfd8ff", "#7a8aff"), ("ぶらんこ・ティーカップ", ["item16", "item17"], "#e4dcff", "#8a7aff")],
 "drop": [("そらの のりもの・くもの うみ", ["item3", "item4", "item13", "item1"], "#d6ecff", "#5aa8ff")],
 "randcoaster": [("ジェット・ワールドツアー（火星・木星）", ["item20", "item12"], "#ece0ff", "#a070ff"), ("オーロラ・カート・ひかり", ["item21", "item22"], "#e8e0ff", "#c8a8ff")],
 "ghost": [("おやしきの ぶひん・ミラー", ["item10", "item25"], "#d8d0e8", "#8a7aa8"), ("ゴースト・ひみつの ほうもつ", ["item26", "item27"], "#d0d8e8", "#6a8ac8")],
 "splash": [("チャットの せかい", ["item31"], "#d0f0ff", "#4ab8e8")],
 "safari": [("きねんしゃしん・しゃしんわく", ["item32", "P4"], "#dff3d0", "#6ac84a")],
 "fairy": [("ひかりの もり・パレードの かざり", ["item8", "PA3", "PA1"], "#e0f8e0", "#5ad88a"), ("パレードの なかま", ["PA2"], "#f0e8ff", "#c88aff")],
 "ship": [("ごほうびの メダル", ["item18", "P2"], "#d0e8ff", "#6a9ae8"), ("ほしの スタンプ", ["P3"], "#d8e0ff", "#7a7ae0")],
 "cosmo": [("かんばん コレクション 1", ["P1:1-15"], "#dcecff", "#5a8ae8"), ("かんばん コレクション 2", ["P1:16-30"], "#dcf0ff", "#4ac8e8")],
 "sweets": [("キラキラ・スイーツ", ["item23", "item34"], "#ffe0f0", "#ff7ac0")],
 "cheese": [("チーズいせきの なかまたち", ["item36"], "#fff0b0", "#e8a82a"), ("しかけ いっぱい", ["item37"], "#ffe9a8", "#d8942a"), ("はる・なつの ぼうけん", ["item38"], "#d8f4c0", "#7ac84a"), ("あき・ふゆの ぼうけん", ["item39"], "#ffe0c0", "#d8783a"), ("いせきの ぜんけい", ["item40"], "#ffeec0", "#c8842a")],
}
def pick(spec, used):
    # 'P1:1-15' → P1 の 1〜15ばん／ふつうの シート名 → まだ ならんで いない もの ぜんぶ
    if ":" in spec:
        sh, rg = spec.split(":"); a, b = [int(x) for x in rg.split("-")]
        return [(sh, "%02d" % i) for i in range(a, b + 1) if "%02d" % i in UN.get(sh, [])]
    sh = spec
    if sh in used: return []
    used.add(sh)
    return [(sh, n) for n in UN.get(sh, [])]
def grid(n, W, H, ratios):
    best = None
    for c in range(1, n + 1):
        r = math.ceil(n / c); cw, ch = W / c, H / r
        score = min(cw, ch * 1.0) - (c * r - n) * 3
        if best is None or score > best[0]: best = (score, c, r)
    return best[1], best[2]
def hexc(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
manifest = {}; tot = 0; used = set()
for hall, boards in CFG.items():
    manifest[hall] = []
    if hall == "cheese": manifest.pop(hall, None)
    for bi, (title, specs, col, edge) in enumerate(boards):
        ims = []
        for sp in specs: ims += pick(sp, used)
        if not ims: continue
        W, H = 768, 432; im = Image.new("RGB", (W, H), hexc(col)); d = ImageDraw.Draw(im, "RGBA")
        d.rectangle([0, 0, W, H], fill=hexc(col) + (255,)); d.rounded_rectangle([5, 5, W - 6, H - 6], 18, outline=hexc(edge), width=7)
        d.rounded_rectangle([20, 14, W - 20, 56], 14, fill=hexc(edge) + (235,)); tw = d.textlength(title, font=FONT); d.text(((W - tw) / 2, 17), title, font=FONT, fill=(255, 255, 255, 255))
        gx, gy, gw, gh = 22, 66, W - 44, H - 66 - 18
        c, r = grid(len(ims), gw, gh, None); cw, ch = gw / c, gh / r
        for i, (sh, nm) in enumerate(ims):
            cx, cy = gx + (i % c) * cw, gy + (i // c) * ch
            d.rounded_rectangle([cx + 3, cy + 3, cx + cw - 3, cy + ch - 3], 10, fill=(255, 255, 255, 150))
            p = Image.open(os.path.join(PK, sh, nm + ".webp")).convert("RGBA"); s = min((cw - 14) / p.width, (ch - 14) / p.height); s = min(s, 1.6)
            p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))), Image.LANCZOS)
            im.paste(p, (int(cx + (cw - p.width) / 2), int(cy + (ch - p.height) / 2)), p)
        name = "%s_%d" % (hall, bi + 1)
        if hall == "cheese":   # チーズいせきの ステージは「たてえ」を つかわない ので、1人ずつの 絵と おなじ しくみ（img/chara/ch_bd<ばんごう>_f.webp）に おく
            f = os.path.join(ROOT, "img", "chara", "ch_bd%d_f.webp" % (bi + 1)); im.save(f, "WEBP", quality=72, method=6); tot += len(ims); print(name, len(ims), os.path.getsize(f) // 1024, "KB →", os.path.basename(f)); continue
        f = os.path.join(OUT, name + ".webp"); im.save(f, "WEBP", quality=72, method=6)
        manifest[hall].append(["pk/board/" + name, W, H]); tot += len(ims); print(name, len(ims), os.path.getsize(f) // 1024, "KB")
print("合計", tot, "まい")
js = "// ★ tools/make-boards.py が つくる ファイル（てで なおさない）。ならぶ へやの かべの「コレクション ボード」\nexport const BOARDS = " + json.dumps({k: [b[0] for b in v] for k, v in manifest.items()}, ensure_ascii=False) + ";\n"
open(os.path.join(ROOT, "js", "df-boards.js"), "w", encoding="utf-8").write(js)
