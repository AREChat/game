# tools/aigaku_lines.py ＋ 声の ながさ（voice_manifest.json）から js/df-x-aigaku-lines.js と QS_LINES の 1行を つくる。
#  使い方：python3 gen-aigaku-js.py <manifest.json> [...]
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aigaku_lines import ZONES, PRE, parse
man = {}
for p in sys.argv[1:]: man.update(json.load(open(p)))
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js")
def d(k):
    if k not in man: raise SystemExit("声の ながさが ありません: " + k)
    return man[k]["d"]
out = []
for zid, ls in ZONES:
    rows = []
    for l in ls:
        k, w, t, pause, _st = parse(l)   # pause＝せりふの あとの ま（びょう）。 ないときは ぜんぶ おなじ（plan.js の GAP）
        rows.append("  [%s, %s, %s, %s%s]" % (json.dumps(k), json.dumps(w), json.dumps(t, ensure_ascii=False), d("aig_" + k), (", %s" % pause) if pause is not None else ""))
    out.append(" {id: %s, lines: [\n%s\n ]}" % (json.dumps(zid), ",\n".join(rows)))
js = "// AI学園の せりふ（tools/aigaku_lines.py を Kokoro で 声に した もの。 tools/gen-aigaku-js.py で じどう せいせい）。 [キー, だれ, せりふ, ながさ(びょう)]\nexport const AG_ZONES = [\n" + ",\n".join(out) + "\n];\n"
open(os.path.join(here, "df-x-aigaku-lines.js"), "w", encoding="utf-8").write(js)
t = 1.5; q = []
for k, w, tx in PRE:
    dd = d("qs_aigaku_" + k); q.append([round(t, 2), "qs_aigaku_" + k, w, tx, dd]); t += dd + .6
line = " aigaku: {dur: %.1f, lines: %s}" % (t + .8, json.dumps(q, ensure_ascii=False))
open("/tmp/aigaku_qs_line.txt", "w", encoding="utf-8").write(line)
print(sum(len(l) for _, l in ZONES), "せりふ", line[:120])
