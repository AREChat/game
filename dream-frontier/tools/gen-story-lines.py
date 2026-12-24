# ものがたりの 4D ライド（危機一髪など）：tools/<id>_lines.py ＋ voice/ の 声の ながさ から
#   js/df-x-<id>-lines.js（<CONST>_ZONES）を つくり、df-qth-lines.js（プレーショー）と df-qth-pa.js（まちれつの アナウンス）の <id> の 行を 入れかえる。
#  使い方：python3 tools/gen-story-lines.py <id> <声の まえ字> <CONST>    例）python3 tools/gen-story-lines.py kiki kk_ KK
import importlib, json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
AID, PFX, CONST = sys.argv[1], sys.argv[2], sys.argv[3]
M = importlib.import_module(AID + "_lines")
JS = os.path.join(here, "..", "js"); V = os.path.join(here, "..", "voice")
def dur(n):
    p = os.path.join(V, n + ".mp3")
    if not os.path.exists(p): raise SystemExit("声が ありません: " + p)
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p])), 2)
J = lambda s: json.dumps(s, ensure_ascii=False)
out, total, n = [], 0.0, 0
for zid, ls in M.ZONES:
    rows = []
    for l in ls:
        k, w, t, pause, _st = M.parse(l); d = dur(PFX + k); total += d; n += 1
        rows.append("  [%s, %s, %s, %s%s]" % (J(k), J(w), J(t), d, (", %s" % pause) if pause is not None else ""))
    out.append(" {id: %s, lines: [\n%s\n ]}" % (J(zid), ",\n".join(rows)))
name = getattr(M, "TITLE", AID)
js = "// 「%s」の せりふ（tools/%s_lines.py を Kokoro で 声に した もの。 tools/gen-story-lines.py で じどう せいせい）。 [キー, だれ, せりふ, ながさ(びょう), あとの ま]\nexport const %s_ZONES = [\n%s\n];\n" % (name, AID, CONST, ",\n".join(out))
open(os.path.join(JS, "df-x-%s-lines.js" % AID), "w", encoding="utf-8").write(js)

def put(path, key, line):   # ファイルの 中の「 key: …」の 行を 入れかえる（なければ さいごに 足す）
    s = open(path, encoding="utf-8").read().rstrip("\n").split("\n")
    end = max(i for i, x in enumerate(s) if x.startswith("};"))
    for i in range(end):
        if s[i].startswith(" " + key + ":"):
            s[i] = line + ("," if s[i].rstrip().endswith(",") else ""); break
    else:
        if not s[end - 1].rstrip().endswith(","): s[end - 1] = s[end - 1].rstrip() + ","
        s.insert(end, line)
    open(path, "w", encoding="utf-8").write("\n".join(s) + "\n")

t, q = 1.5, []
for k, w, tx in M.PRE:
    d = dur("qs_%s_%s" % (AID, k)); q.append([round(t, 2), "qs_%s_%s" % (AID, k), w, tx, d]); t += d + .6
put(os.path.join(JS, "df-qth-lines.js"), AID, " %s: {dur: %.1f, lines: %s}" % (AID, t + .8, J(q)))
pa = [["qa_%s_%s" % (AID, k), w, tx, dur("qa_%s_%s" % (AID, k))] for k, w, tx in M.PA]
put(os.path.join(JS, "df-qth-pa.js"), AID, " %s: %s" % (AID, J(pa)))
print(AID, n, "せりふ、声の 合計", round(total), "びょう／プレーショー", round(t + .8, 1), "びょう／アナウンス", len(pa))
