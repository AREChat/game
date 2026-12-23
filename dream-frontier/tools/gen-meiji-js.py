# tools/meiji_lines.py ＋ 声の ながさから js/df-x-meiji-lines.js と QS_LINES の 1行を つくる（gen-aigaku-js.py と おなじ 作り）。
#  使い方：python3 gen-meiji-js.py <manifest.json> [...]
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from meiji_lines import ZONES, PRE, parse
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
        rows.append("  [%s, %s, %s, %s%s]" % (json.dumps(k), json.dumps(w), json.dumps(t, ensure_ascii=False), d("mj_" + k), (", %s" % pause) if pause is not None else ""))
    out.append(" {id: %s, lines: [\n%s\n ]}" % (json.dumps(zid), ",\n".join(rows)))
js = "// 「明示」の せりふ（tools/meiji_lines.py を Kokoro で 声に した もの。 tools/gen-meiji-js.py で じどう せいせい）。 [キー, だれ, せりふ, ながさ(びょう), あとの ま]\nexport const MJ_ZONES = [\n" + ",\n".join(out) + "\n];\n"
open(os.path.join(here, "df-x-meiji-lines.js"), "w", encoding="utf-8").write(js)
t = 1.5; q = []
for k, w, tx in PRE:
    dd = d("qs_meiji_" + k); q.append([round(t, 2), "qs_meiji_" + k, w, tx, dd]); t += dd + .6
line = " meiji: {dur: %.1f, lines: %s}" % (t + .8, json.dumps(q, ensure_ascii=False))
open("/tmp/meiji_qs_line.txt", "w", encoding="utf-8").write(line)
print(sum(len(l) for _, l in ZONES), "せりふ", line[:120])
