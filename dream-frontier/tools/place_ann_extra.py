#!/usr/bin/env python3
"""のりものの おしゃべり（tools/ann_extra.py）を、声が かさならない 場所に ならべて js/df-announce-lines.js に いれる。
  1) Kokoro で 声を つくる（make-voice.py → voice_manifest.json）、mp3 を voice/ に おく
  2) DUMP=/tmp/ride_times.json node tools/df-rides-voice-e2e.js   ← のりものごとの ながさと、いまの 声の はじまりの じこく
  3) python3 tools/place_ann_extra.py <manifestフォルダ…> /tmp/ride_times.json
  なんどでも 実行できる（まえに いれた 「_x」の せりふは いれなおす）。"""
import json, re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from ann_extra import X, NAMES
LINES = os.path.join(HERE, "..", "js", "df-announce-lines.js")
PAD = .95            # 声と 声の あいだの さいてい あき（びょう）
NC = {"rhythm", "kart"}   # 字幕を 出さない のりもの（もともとの せりふも nc）
src = open(LINES, encoding="utf-8").read()
head, rest = src.split("export const ANN_LINES = {\n", 1); body, tail = rest.split("\n};\nexport const ANN_END", 1); tail = "\n};\nexport const ANN_END" + tail
ents = {}
for m in re.finditer(r"^    (\w+): \[(.*?)\],$", body, re.M | re.S):
    ls = []
    for e in re.finditer(r'\{w: ("?[\w.]+"?), id: "([^"]+)", who: "(\w+)", tx: "([^"]*)", d: ([\d.]+), fx: "([^"]*)"(, nc: 1)?\}', m.group(2)):
        w = e.group(1); w = w.strip('"') if w.startswith('"') else float(w)
        ls.append({"w": w, "id": e.group(2), "who": e.group(3), "tx": e.group(4), "d": float(e.group(5)), "fx": e.group(6), "nc": bool(e.group(7))})
    ents[m.group(1)] = ls
man = {}; times = None
for a in sys.argv[1:]:
    if a.endswith(".json") and "ride_times" in a: times = json.load(open(a))
    elif os.path.isdir(a): man.update(json.load(open(os.path.join(a, "voice_manifest.json"))))
    elif a.endswith(".json"): man.update(json.load(open(a)))
if not times: sys.exit("ride_times.json が ひつよう")
dropped = []; added = 0
for ride, extra in X.items():
    base = [e for e in ents[ride] if "_x" not in e["id"]]
    T = times.get(ride)
    if not T: print("じこく なし:", ride); ents[ride] = base; continue
    D = T["dur"]; start = {f: t for f, t in T["lines"]}
    occ = []
    for e in base:
        t = start.get(e["id"])
        if t is None: print("  ", ride, e["id"], "じこくが ない（ほんにんの せりふが 鳴って いない）"); continue
        occ.append([t - PAD * .4, t + e["d"] + PAD])
    lo, hi = 3.0, D - 3.2        # さいしょと さいごは あけておく（ガイドの あいさつ・おわりの ひとこと）
    new = []
    for k, (who, text) in enumerate(extra):
        id_ = "ann_%s_x%d" % (ride, k + 1); mm = man.get(id_)
        if not mm: print("  声が ない:", id_); continue
        d = mm["d"]; occ.sort(); gaps = []; cur = lo
        for a_, b_ in occ:
            if a_ > cur: gaps.append((cur, min(a_, hi)))
            cur = max(cur, b_)
        if cur < hi: gaps.append((cur, hi))
        gaps = [g for g in gaps if g[1] - g[0] >= d + PAD * 1.4]
        if not gaps: dropped.append(id_); continue
        g = max(gaps, key=lambda g: g[1] - g[0]); t = round((g[0] + g[1]) / 2 - d / 2, 1)
        occ.append([t - PAD * .4, t + d + PAD]); new.append({"w": "t%g" % t, "t": t, "id": id_, "who": who, "tx": text, "d": d, "fx": "", "nc": ride in NC}); added += 1
    ents[ride] = base + new
def tkey(e, T, D):   # ならべる じゅん（じこく）
    return e["t"] if "t" in e else (dict((f, t) for f, t in T["lines"]).get(e["id"], 9999) if T else 9999)
out = []
for ride, ls in ents.items():
    T = times.get(ride); ls = sorted(ls, key=lambda e: tkey(e, T, 0))
    def fm(e):
        w = ('"%s"' % e["w"]) if isinstance(e["w"], str) else ("%g" % e["w"])
        return '{w: %s, id: "%s", who: "%s", tx: "%s", d: %g, fx: "%s"%s}' % (w, e["id"], e["who"], e["tx"], e["d"], e["fx"], ", nc: 1" if e["nc"] else "")
    out.append("    %s: [%s]," % (ride, (",\n        ").join(fm(e) for e in ls)))
open(LINES, "w", encoding="utf-8").write(head + "export const ANN_LINES = {\n" + "\n".join(out) + tail)
print("いれた", added, "本 / いれられなかった", len(dropped), dropped)
