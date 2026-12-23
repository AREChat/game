# 「明示」：voice/ の mp3 から ながさを しらべて、gen-meiji-js.py に わたす manifest を つくる（python3 mk-mj-manifest.py > /tmp/mj_man.json）
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from meiji_lines import ZONES, PRE
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "voice")
def dur(n):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(V, n + ".mp3")])), 2)
man = {}
for _, ls in ZONES:
    for l in ls: man["mj_" + l[0]] = {"d": dur("mj_" + l[0])}
for k, w, t in PRE: man["qs_meiji_" + k] = {"d": dur("qs_meiji_" + k)}
print(json.dumps(man))
