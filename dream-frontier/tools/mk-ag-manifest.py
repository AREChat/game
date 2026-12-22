# AI学園：voice/ の mp3 から ながさを しらべて、gen-aigaku-js.py に わたす manifest を つくる（python3 mk-ag-manifest.py > /tmp/ag_man.json）
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aigaku_lines import ZONES, PRE
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "voice")
def dur(n):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(V, n + ".mp3")])), 2)
man = {}
for _, ls in ZONES:
    for l in ls: man["aig_" + l[0]] = {"d": dur("aig_" + l[0])}
for k, w, t in PRE: man["qs_aigaku_" + k] = {"d": dur("qs_aigaku_" + k)}
print(json.dumps(man))
