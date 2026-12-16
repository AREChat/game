# 新しい チーズいせきの 声（make-voice.py の 出力フォルダ）を voice/ に うつして、js/df-x-cheese-lines.js の LINES に つけたす
# 使い方：python3 add-cheese-lines.py /tmp/vnew
import json, sys, shutil, os, re
src = sys.argv[1]; man = json.load(open(src + "/voice_manifest.json", encoding="utf-8"))
here = os.path.dirname(os.path.abspath(__file__)); js = os.path.join(here, "../js/df-x-cheese-lines.js"); vd = os.path.join(here, "../voice")
s = open(js, encoding="utf-8").read(); add = []
for i, m in man.items():
    if not os.path.exists(f"{src}/cheese_{i}.mp3"): continue
    shutil.copy(f"{src}/cheese_{i}.mp3", f"{vd}/cheese_{i}.mp3")
    line = '    %s: ["%s","%s",%s],\n' % (i, m["w"], m["t"], m["d"])
    if re.search(r"^\s+%s:" % re.escape(i), s, re.M): s = re.sub(r"^\s+%s:.*\n" % re.escape(i), line, s, flags=re.M)
    else: add.append(line)
if add:
    k = s.rindex("};"); body = s[:k]
    if not body.rstrip().endswith(","): body = body.rstrip() + ",\n"
    s = body + "".join(add).rstrip(",\n") + "\n" + s[k:]
open(js, "w", encoding="utf-8").write(s); print("added", len(add), "total", len(man))
