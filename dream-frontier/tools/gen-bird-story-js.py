#!/usr/bin/env python3
# バードスプラッシュ 20わの おはなしを js/df-x-splash-story.js に まとめる（声の ながさは voice_manifest.json から）
# 使い方：python3 tools/gen-bird-story-js.py <voice_manifest.json の ある フォルダ>...
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from bird_story_voice import STORIES, GROUPS, SUB, GEN, parse, check, L
ROOT = os.path.dirname(HERE)
e = check()
if e: print("\n".join(e)); sys.exit(1)
man = {}
for d in sys.argv[1:] + [HERE]:
    f = os.path.join(d, "voice_manifest.json")
    if os.path.exists(f):
        for k, v in json.load(open(f, encoding="utf-8")).items():
            if k.startswith("spl_s") or k in ("spl_g32", "spl_g65", "spl_g95", "spl_g116"): man[k] = v["d"]
miss = 0
def dur(k, t):
    global miss
    if k not in man: miss += 1
    return man.get(k, round(0.15 * len(t) + 0.6, 2))
lines = {}; meta = {}
for n, s in sorted(STORIES.items()):
    ids = {}
    for g in GROUPS:
        ids[g] = []
        for i, line in enumerate(s[g]):
            w, t, fe = parse(line); k = "s%02d_%s%d" % (n, g, i)
            lines[k] = [SUB[w], t, dur("spl_" + k, t)]; ids[g].append(k)
    meta[n] = {"title": s["title"], "names": s["names"], "ids": ids}
for k, (v, t) in GEN.items(): lines[k] = [SUB[{"gf": "g", "hiro": "h"}[v]], t, dur("spl_" + k, t)]
out = ["// バードスプラッシュ 20わの おはなし（tools/bird_stories.py を tools/gen-bird-story-js.py で じどう せいせい）。 4わめ は これまでの「アカリと マユミ」（df-x-splash-lines.js）",
       "import {SPLASH_LINES} from \"./df-x-splash-lines.js\";",
       "export const BSTORY = " + json.dumps(meta, ensure_ascii=False) + ";",
       "export const BSTORY_N = 20;",
       "Object.assign(SPLASH_LINES, " + json.dumps(lines, ensure_ascii=False) + ");"]
open(os.path.join(ROOT, "js", "df-x-splash-story.js"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("wrote js/df-x-splash-story.js ・ %d せりふ ・ 声の ながさ みそくてい %d本" % (len(lines), miss))
