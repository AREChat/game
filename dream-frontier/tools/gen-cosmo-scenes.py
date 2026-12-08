#!/usr/bin/env python3
# コスモクルーズ／ほしのたまご：100シーンの せりふ＋ながさ を js/df-x-cosmo-scenes.js に まとめる
# 使い方：python3 tools/gen-cosmo-scenes.py [マニフェストの フォルダ…]   （tools/cs3_voice_manifest.json か 引数の フォルダの voice_manifest.json から ながさを よむ）
import sys, os, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cosmo_scenes import SCENES, EXTRA, check
ROOT = os.path.dirname(HERE)
man = {}
cands = [os.path.join(HERE, "cs3_voice_manifest.json")] + [os.path.join(d, "voice_manifest.json") for d in sys.argv[1:]]
for c in cands:
    if os.path.exists(c):
        for k, v in json.load(open(c, encoding="utf-8")).items():
            if k.startswith("cs3_"): man[k] = v["d"]
errs = check()
if errs: print("\n".join(errs)); sys.exit(1)
WM = {"po": "po", "do": "do", "pi": "pico", "cm": "cmd", "gf": "gf", "gv": "gov"}
def dur(i, t): return man.get(i, round(0.15 * len(t) + 0.6, 2))
miss = [("cs3_%03d_%d" % (i, j)) for i, s in enumerate(SCENES) for j in range(6) if ("cs3_%03d_%d" % (i, j)) not in man]
miss += ["cs3_x_" + k for k in EXTRA if ("cs3_x_" + k) not in man]
out = ["// コスモクルーズ／ほしのたまごの 100シーン（tools/gen-cosmo-scenes.py で 自動生成。 せりふは tools/cosmo_scenes_r*.py）",
       "// S[i] = [なまえ, パレット(0-11), わくせい(-1-11), [[だれ, せりふ, ながさ(びょう)] ×6]]   だれ：po=ポンコ do=ドスコ pico=ピコ cmd=キャプテン・ポッド gf=ガイド",
       "// X[なまえ] = [だれ, せりふ, ながさ]（イントロ・ワープ・エンディング・ぶつかった とき）。 声ファイルは voice/cs3_<3けた>_<0-5>.mp3 ／ voice/cs3_x_<なまえ>.mp3",
       "export const CS3 = {", " S: ["]
for i, (nm, pal, pl, ls) in enumerate(SCENES):
    rows = ",".join(json.dumps([WM[w], t, dur("cs3_%03d_%d" % (i, j), t)], ensure_ascii=False) for j, (w, t) in enumerate(ls))
    out.append("  [%s,%d,%d,[%s]]," % (json.dumps(nm, ensure_ascii=False), pal, pl, rows))
out.append(" ],"); out.append(" X: {")
for k, (w, t) in EXTRA.items():
    out.append("  %s: %s," % (k, json.dumps([WM[w], t, dur("cs3_x_" + k, t)], ensure_ascii=False)))
out.append(" }"); out.append("};")
open(os.path.join(ROOT, "js", "df-x-cosmo-scenes.js"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("wrote js/df-x-cosmo-scenes.js ・ 声の ながさ：実測 %d本 / すいてい %d本" % (len(man), len(miss)))
if miss and len(miss) < 12: print("  すいてい：", miss)
