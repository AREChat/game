# 声の 音声フォルダの 一覧（manifest.json）を つくる：ゲームは これを 見て「どの せりふに 声が あるか」を 知る
#   使い方：python3 tools/voice/build-manifest.py game/voice [game2/quest2/voice ...]
#   1音ファイル（shared/voice-mora/m と f）が そろっている 音だけ「morae」に のせる
import sys, os, json
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
mdir = os.path.join(root, "shared", "voice-mora")
def have(f): return {x[:-4] for x in os.listdir(os.path.join(mdir, f))} if os.path.isdir(os.path.join(mdir, f)) else set()
morae = sorted(have("m") & have("f"))
for d in sys.argv[1:]:
    files = sorted(x[:-4] for x in os.listdir(d) if x.endswith(".mp3"))
    json.dump({"v": 1, "files": files, "morae": morae}, open(os.path.join(d, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(d, "音声", len(files), "1音", len(morae))
