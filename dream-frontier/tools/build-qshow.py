# プレーショーの 声を つくる（make-voice.py の しくみを つかう）。 つかい方：
#   cd dream-frontier/tools && KOKORO_MODEL=/tmp/kk/kokoro.onnx KOKORO_VOICES=/tmp/kk/voices.bin python3 build-qshow.py ../voice [アトラクションid ...]
#   → ../voice/qs_<id>_<n>.mp3 を つくり、../js/df-qth-lines.js（時間わりつき）を かきだす
import sys, os, json, re, subprocess, importlib.util
spec = importlib.util.spec_from_file_location("mv", os.path.join(os.path.dirname(os.path.abspath(__file__)), "make-voice.py"))
sys.argv = [sys.argv[0]] + sys.argv[1:]
OUTD = sys.argv[1]; only = set(sys.argv[2:])
mv = importlib.util.module_from_spec(spec); spec.loader.exec_module(mv)
from qshow_lines import SHOW
from qpa_lines import PA
import soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(os.environ.get("KOKORO_MODEL", "kokoro.onnx"), os.environ.get("KOKORO_VOICES", "voices.bin"))
DUR_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qshow_dur.json")
dur = json.load(open(DUR_FILE)) if os.path.exists(DUR_FILE) else {}
os.makedirs(OUTD, exist_ok=True)
for sid, lines in SHOW.items():
    if only and sid not in only: continue
    for n, (who, text) in enumerate(lines, 1):
        fid = f"qs_{sid}_{n}"
        v, sp, pit = mv.V[who]; ph = mv.phon(text)
        s, sr = k.create(ph, voice=v, speed=sp, lang="ja", is_phonemes=True)
        wav = f"/tmp/{fid}.wav"; sf.write(wav, s, sr)
        af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        if abs(pit - 1) > .001: af = f"asetrate={int(sr*pit)},aresample={sr},atempo={1/pit:.4f}," + af
        af += ",loudnorm=I=-18:TP=-2,afade=t=in:d=0.02"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", af, "-ac", "1", "-b:a", "56k", "-ar", "24000", f"{OUTD}/{fid}.mp3"], check=True)
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUTD}/{fid}.mp3"]))
        dur[fid] = round(d, 2); print(fid, round(d, 2))
json.dump(dur, open(DUR_FILE, "w"), indent=1)
# 時間わり：さいしょ 1.5びょう あけて、セリフの あいだは 0.6びょう
js = ["// プレーショーの 声と 時間わり（tools/build-qshow.py で じどう せいせい）。 [はじまり(びょう), ファイル, だれ, セリフ, ながさ]", "export const QS_LINES = {"]
for sid, lines in SHOW.items():
    t = 1.5; rows = []
    for n, (who, text) in enumerate(lines, 1):
        fid = f"qs_{sid}_{n}"; d = dur.get(fid)
        if d is None: rows = None; break
        rows.append([round(t, 2), fid, who, text, d]); t += d + .6
    if rows is None: continue
    js.append(f" {sid}: {{dur: {round(t + 2.5, 1)}, lines: {json.dumps(rows, ensure_ascii=False)}}},")
js.append("};")
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../js/df-qth-lines.js"), "w", encoding="utf-8").write("\n".join(js) + "\n")

# ---- アナウンス（ならんで いる あいだ ながす）：qa_<id>_<n>.mp3 と df-qth-pa.js ----
for sid, lines in PA.items():
    if only and ("pa:" + sid) not in only and sid not in only: continue
    for n, (who, text) in enumerate(lines, 1):
        fid = f"qa_{sid}_{n}"
        if os.path.exists(f"{OUTD}/{fid}.mp3") and fid in dur and os.environ.get("REDO") != "1": continue
        v, sp, pit = mv.V[who]; ph = mv.phon(text)
        s, sr = k.create(ph, voice=v, speed=sp, lang="ja", is_phonemes=True)
        wav = f"/tmp/{fid}.wav"; sf.write(wav, s, sr)
        af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        if abs(pit - 1) > .001: af = f"asetrate={int(sr*pit)},aresample={sr},atempo={1/pit:.4f}," + af
        af += ",loudnorm=I=-18:TP=-2,afade=t=in:d=0.02"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", af, "-ac", "1", "-b:a", "56k", "-ar", "24000", f"{OUTD}/{fid}.mp3"], check=True)
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUTD}/{fid}.mp3"]))
        dur[fid] = round(d, 2); print(fid, round(d, 2), flush=True)
json.dump(dur, open(DUR_FILE, "w"), indent=1)
pj = ["// 待ち列の アナウンスの 声（tools/build-qshow.py で じどう せいせい）。 PA_LINES[id] = [[ファイル, だれ, セリフ, ながさ], ...]", "export const PA_LINES = {"]
for sid, lines in PA.items():
    rows = []
    for n, (who, text) in enumerate(lines, 1):
        fid = f"qa_{sid}_{n}"; d = dur.get(fid)
        if d is None: rows = None; break
        rows.append([fid, who, text, d])
    if rows is None: continue
    pj.append(f" {sid}: {json.dumps(rows, ensure_ascii=False)},")
pj.append("};")
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../js/df-qth-pa.js"), "w", encoding="utf-8").write("\n".join(pj) + "\n")
print("OK")
