# 声の 音声フォルダの 一覧（manifest.json）を つくる：ゲームは これを 見て「どの せりふに 声が あるか」を 知る
#   使い方：python3 tools/voice/build-manifest.py game/voice [game2/quest2/voice ...]
#   1音ファイル（shared/voice-mora/m と f）が そろっている 音だけ「morae」に のせる
#   読みを 直して 作り直した 声は <もとの名前>.r2.mp3 の ように 名前を かえる（保存ずみの 古い 声が 鳴り つづけないように）。rev に 番号を のせる
import sys, os, json, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
mdir = os.path.join(root, "shared", "voice-mora")
def have(f): return {x[:-4] for x in os.listdir(os.path.join(mdir, f))} if os.path.isdir(os.path.join(mdir, f)) else set()
morae = sorted(have("m") & have("f"))
for d in sys.argv[1:]:
    names, rev = set(), {}
    for x in os.listdir(d):
        if not x.endswith(".mp3"): continue
        m = re.match(r"^(.+?)\.r(\d+)$", x[:-4])
        if m: names.add(m[1]); rev[m[1]] = max(rev.get(m[1], 0), int(m[2]))
        else: names.add(x[:-4])
    files = sorted(names)
    man = {"v": 1, "files": files, "morae": morae}
    if rev: man["rev"] = {k: rev[k] for k in sorted(rev)}
    json.dump(man, open(os.path.join(d, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(d, "音声", len(files), "作り直し", len(rev), "1音", len(morae))
