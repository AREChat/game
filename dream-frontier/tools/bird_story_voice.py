# バードスプラッシュ 20わの おはなし：声（spl_s<NN>_<G|B|C|D|E|F><番号>）。 tools/bird_stories.py から じどうで つくる
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bird_stories import STORIES
GROUPS = "AGBCDEF"
# はなす人 → こえの なまえ（make-voice.py の V）／かお（じまくの なまえ：df-voice.js の WHO）
VOICE = {"h": "hiro", "y": "yuna", "k": "piyo", "g": "gf", "a": "manami", "b": "mei", "p": "pri"}
SUB = {"h": "hiro", "y": "yuna", "k": "piyo", "g": "gf", "a": "manami", "b": "mei", "p": "pri"}
FEEL = {("h", "s"): "hiro_s", ("y", "s"): "yuna_s", ("y", "a"): "yuna_a", ("k", "s"): "piyo_s", ("a", "s"): "manami_s", ("a", "c"): "manami_c", ("b", "s"): "mei_s", ("b", "c"): "mei_c", ("b", "a"): "mei_a"}
# きょうつうの ガイド（ストーリー4・のぼり・ビッグドロップ の ところで つかう）
GEN = {"g32": ("hiro", "でも、ひとつだけ やくそく。 ネットの ことは、ぜったいに わるい ことに つかっては いけないよ。"),
       "g65": ("gf", "いまの じそく、ごじゅっ キロ！ ここから、おはなしが うごきだします！"),
       "g95": ("gf", "いまの じそく、ごじゅっ キロ！ ここから、たねあかしの じかんです！"),
       "g116": ("gf", "おはなしも クライマックス！ さいごは いちばん たかい ところから、ビッグ・ドロップです！")}
def parse(line):
    p = line.split("|"); who = p[0]; text = p[1]; fe = p[2] if len(p) > 2 else ""
    return who, text, fe
def vkey(who, fe): return FEEL.get((who, fe), VOICE[who])
L = {}
for n, s in STORIES.items():
    for g in GROUPS:
        for i, line in enumerate(s[g]):
            w, t, fe = parse(line); L["spl_s%02d_%s%d" % (n, g, i)] = (vkey(w, fe), t)
for k, v in GEN.items(): L["spl_" + k] = v
def check():
    errs = []
    import re
    for n, s in STORIES.items():
        for g, c in zip(GROUPS, (2, 3, 4, 5, 5, 4, 3)):
            if len(s[g]) != c: errs.append("%d%s: かず %d" % (n, g, len(s[g])))
            for line in s[g]:
                w, t, fe = parse(line)
                if w not in VOICE: errs.append("%d%s: しらない はなす人 %s" % (n, g, w))
                if re.search(r"[一-龥]", t): errs.append("%d%s: かんじ %s" % (n, g, t[:20]))
                if len(t) > 120: errs.append("%d%s: ながい %s" % (n, g, t[:20]))
                for bw in ("ハチ", "チョウ", "ムシ", "むし", "クモ", "ゴキ", "カブト", "セミ", "てんとう"):
                    if bw in t: errs.append("%d%s: ことば %s" % (n, g, bw))
    return errs
if __name__ == "__main__":
    e = check(); print("\n".join(e) if e else "OK %d わ・%d こえ" % (len(STORIES), len(L))); sys.exit(1 if e else 0)
