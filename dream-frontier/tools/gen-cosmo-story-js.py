#!/usr/bin/env python3
# コスモクルーズの「ものがたり フライト」を js/df-x-cosmo-story.js に まとめる（声の ながさは voice_manifest.json から）
# 使い方：python3 tools/gen-cosmo-story-js.py <voice_manifest.json の ある フォルダ>
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cosmo_story import STORY_SCENES, STORIES, WM, check
ROOT = os.path.dirname(HERE)
e = check()
if e: print("\n".join(e)); sys.exit(1)
man = {}
for d in sys.argv[1:] + [HERE]:
    for f in (os.path.join(d, "voice_manifest.json"), os.path.join(d, "cs3_voice_manifest.json")):
        if os.path.exists(f):
            for k, v in json.load(open(f, encoding="utf-8")).items():
                if k.startswith("cs3_"): man[k] = v["d"]
out = ["// コスモクルーズ ものがたり フライト（tools/cosmo_story.py を tools/gen-cosmo-story-js.py で じどう せいせい）。 CS3.S の 100よりうしろに 9まく ならべる",
       "import {CS3} from \"./df-x-cosmo-scenes.js\";",
       "export const STORIES = " + json.dumps(STORIES, ensure_ascii=False) + ";"]
miss = 0
for i, (nm, pal, pl, gag, ls) in STORY_SCENES.items():
    rows = []
    for j, (w, t) in enumerate(ls):
        k = "cs3_%03d_%d" % (i, j)
        if k not in man: miss += 1
        rows.append(json.dumps([WM[w], t, man.get(k, round(0.15 * len(t) + 0.6, 2))], ensure_ascii=False))
    out.append("CS3.S[%d] = [%s,%d,%d,[%s],%s];" % (i, json.dumps(nm, ensure_ascii=False), pal, pl, ",".join(rows), json.dumps(gag)))
open(os.path.join(ROOT, "js", "df-x-cosmo-story.js"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("wrote js/df-x-cosmo-story.js ・ 声の ながさ みそくてい %d本" % miss)
