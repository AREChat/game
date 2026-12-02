#!/usr/bin/env python3
"""あるいている ときの 声（パレード・ミステリー）の 表 js/df-walkvoice-lines.js を つくる。  python3 tools/gen_walkvoice.py <manifestフォルダ>"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from ann_extra import W
man = json.load(open(os.path.join(sys.argv[1], "voice_manifest.json")))
out = ["// あるいている ときの 声（パレード・ミステリー・マナーの きんこ）。 tools/gen_walkvoice.py で 自動生成（せりふは tools/ann_extra.py の W）。",
       "// PARADE[i] は パレードの はじまりから PARADE_K[i] びょうに 鳴らす。 PUZZLE[キー] は できごとの ときに 鳴らす。",
       "export const PARADE_K = [1.2, 14, 28, 42, 56, 65.5];"]
def ent(sc, k, who, t):
    m = man["ann_w_%s_%s" % (sc, k)]
    return '{id: "ann_w_%s_%s", who: "%s", tx: "%s", d: %g}' % (sc, k, who, t, m["d"])
out.append("export const PARADE = [" + ", ".join(ent("parade", k, w, t) for k, w, t in W["parade"]) + "];")
out.append("export const PUZZLE = {" + ", ".join('%s: %s' % (k, ent("puzzle", k, w, t)) for k, w, t in W["puzzle"]) + "};")
open(os.path.join(HERE, "..", "js", "df-walkvoice-lines.js"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("ok", len(W["parade"]) + len(W["puzzle"]))
