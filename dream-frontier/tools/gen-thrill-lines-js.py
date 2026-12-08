# tools/thrill_lines.py ＋ 声の ながさ（voice_manifest.json）から js/df-x-thrill-lines.js を つくる。 使い方：python3 gen-thrill-lines-js.py <manifest.json> [<manifest2.json> ...]
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from thrill_lines import L as TL
man = {}
for p in sys.argv[1:]: man.update(json.load(open(p)))
old = {}
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "df-x-thrill-lines.js")
if os.path.exists(here):
    for m in re.finditer(r'^ "([^"]+)": \["(\w+)", "((?:[^"\\]|\\.)*)", ([0-9.]+)\]', open(here, encoding="utf-8").read(), re.M): old[m.group(1)] = [m.group(2), json.loads('"' + m.group(3) + '"'), float(m.group(4))]
out = {}
for i, (v, t) in TL.items():
    if i in ("s8p", "s8q") or i.startswith("spl_") or re.match(r"^pr\d$", i): continue
    key = i[len("cs3_x_"):] if i.startswith("cs3_x_") else i
    who = re.sub(r"_s$", "", v)
    if i in man: out[key] = [who, t, man[i]["d"]]
    elif key in old: out[key] = old[key]
    else: raise SystemExit("声の ながさが ありません: " + i)
js = "// スリルの せりふ（tools/thrill_lines.py を Kokoro で 声に した もの。 tools/gen-thrill-lines-js.py で じどう せいせい）\n//   z＝コスモクルーズ（cs3_x_z…）／ j＝チーズいせき（cheese_j…）／ tw_＝スカイ・ドロップ ／ gh_＝ゴースト・ギャラリー。 [だれ, せりふ, ながさ(びょう)]\nexport const TL = {\n" + ",\n".join(" %s: %s" % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in out.items()) + "\n};\n"
open(here, "w", encoding="utf-8").write(js); print(len(out), "せりふ")
