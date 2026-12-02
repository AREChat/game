#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ひとこと発言（100本×4言語）の データ tools/py/quips_data.py から、shared/are-say.js を つくる。
   python3 tools/py/gen_quips.py          … つくる
   python3 tools/py/gen_quips.py --check  … いまの ファイルと 同じか しらべる（ちがえば 失敗）
   データを ふやす・なおす ときは quips_data.py を 直して 再生成。100本ちょうどで なければ 失敗。"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from quips_data import Q
assert len(Q) == 100, "ひとことは 100本ちょうど（いま %d）" % len(Q)
for q in Q:
    assert len(q) == 5 and all(isinstance(x, str) and x.strip() for x in q), q
cats = {}
for q in Q: cats.setdefault(q[0], []).append(list(q[1:]))
data = json.dumps(cats, ensure_ascii=False, separators=(",", ":"))
tpl = open(os.path.join(HERE, "are_say.tpl.js"), encoding="utf-8").read()
out = tpl.replace("/*__QUIPS__*/{}", data)
dst = os.path.join(ROOT, "shared", "are-say.js")
if "--check" in sys.argv:
    cur = open(dst, encoding="utf-8").read() if os.path.exists(dst) else ""
    if cur != out: print("× shared/are-say.js が データと ずれています（python3 tools/py/gen_quips.py で つくりなおして）"); sys.exit(1)
    print("OK: are-say.js は 最新（100本・%d カテゴリ）" % len(cats)); sys.exit(0)
open(dst, "w", encoding="utf-8").write(out); print("つくりました:", dst, "（100本・%d カテゴリ）" % len(cats))
