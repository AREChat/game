# Kokoro で せりふの 音声ファイルを つくる（つづきから 作れる：できている ファイルは とばす）
#   準備：pip install kokoro-onnx pyopenjtalk soundfile numpy（と ffmpeg）、kokoro.onnx・voices.bin を /tmp/kk に おく
#   使い方：python3 tools/voice/render.py <plan.json> <出力フォルダ> [--part 0/2] [--max-min 分] [--morae]
#     --part i/N … N 人で わけて つくる（i は 0 から）。CPU が 2つ なら 0/2 と 1/2 を 同時に 動かす
#     --morae   … 主人公の なまえ用の「1音」ファイル（<出力>/m/あ.mp3 と f/あ.mp3）を つくる
import sys, os, json, re, time, subprocess, argparse
import glob
import numpy as np, soundfile as sf
import pyopenjtalk, onnxruntime as ort
from kokoro_onnx import Kokoro
ap = argparse.ArgumentParser(); ap.add_argument("plan"); ap.add_argument("out"); ap.add_argument("--part", default="0/1"); ap.add_argument("--max-min", type=float, default=0); ap.add_argument("--morae", action="store_true")
ap.add_argument("--model", default="/tmp/kk/kokoro.onnx"); ap.add_argument("--voices", default="/tmp/kk/voices.bin"); ap.add_argument("--bitrate", default="32k")
a = ap.parse_args(); pi, pn = [int(x) for x in a.part.split("/")]
MAP = {"a": "a", "i": "i", "u": "ɯ", "e": "e", "o": "o", "A": "a", "I": "i", "U": "ɯ", "E": "e", "O": "o", "N": "ɴ", "cl": "ʔ",
       "k": "k", "g": "ɡ", "s": "s", "sh": "ɕ", "z": "z", "j": "ʥ", "t": "t", "ts": "ʦ", "ch": "ʨ", "d": "d", "n": "n", "ny": "ɲ", "h": "h", "hy": "ç", "f": "ɸ",
       "b": "b", "p": "p", "m": "m", "y": "j", "r": "ɾ", "w": "w", "ky": "kʲ", "gy": "ɡʲ", "py": "pʲ", "by": "bʲ", "my": "mʲ", "ry": "ɾʲ", "dy": "dʲ", "ty": "tʲ", "v": "b"}
# pyopenjtalk が 読みちがえる 名前・ことば（かな に 直してから 読ませる）。ファイル名は もとの 文の ハッシュなので そのまま
READ_FIX = [
    ("神楽坂澄", "かぐらざかすみ"), ("莉央", "りお"), ("凪空良", "なぎそらりょう"), ("日向ミナ", "ひなたミナ"), ("朔", "さく"), ("高峰", "たかみね"),
    ("千秋", "ちあき"), ("灯島", "とうじま"), ("大和", "やまと"), ("黒羽", "くろばね"), ("大人気", "だいにんき"), ("店人公[、,]てんじんこう", "てんじんこう"), ("店人公", "てんじんこう"), ("黄色", "きいろ"),
    ("(?<=[ァ-ヶー])色", "いろ"), ("黒い", "くろい"), ("波音", "なみおと"), ("作り手", "つくりて"), ("守り手", "まもりて"), ("情報通", "じょうほうつう"),
    ("いたずら者", "いたずらもの"), ("一場面", "ひとばめん"), ("宝物", "たからもの"), ("扱い", "あつかい"), ("刷り", "すり"), ("光が", "ひかりが"),
    ("灯り", "あかり"), ("描け", "えがけ"), ("並べて", "ならべて"), ("出たい", "でたい"), ("その分", "そのぶん"), ("人かい", "ひとかい"),
    ("四文字", "よもじ"), ("ライン引き", "ラインひき"), ("し者", "しもの"), ("いちばん上の", "いちばんうえの"), ("今夜中", "こんやじゅう"),
    ("玲也", "れいや"), ("蒼太", "そうた"), ("七海", "ななみ"), ("羽奈", "ハナ"), ("羽鳥彦", "ハトリヒコ"), ("多鹿", "たか"), ("丹羽鳥島", "にわとりじま"),
    ("紘", "ひろ"), ("優花", "ゆうか"), ("なにか用", "なにかよう"), ("上の階", "うえのかい"), ("いちばん上", "いちばんうえ"), ("みんな外へ", "みんなそとへ"),
    ("行商人", "ぎょうしょうにん"), ("案内人", "あんないにん"), ("あまり人と", "あまりひとと"), ("みたい人は", "みたいひとは"), ("いい人", "いいひと"),
    ("一行だった", "いちぎょうだった"), ("雨くも", "あまぐも"),
    # 2027-01-02：pyopenjtalk が 漢字＋「は／が」を べつの ことばに 読む ところなど（光は→コウハ、勝ったら→マサッタラ …）
    (r"(?<![\u4e00-\u9fff])光は", "ひかりは"), (r"(?<![\u4e00-\u9fff])勝っ(?=た)", "かっ"), (r"(?<![\u4e00-\u9fff])中は", "なかは"),
    (r"(?<![\u4e00-\u9fff])朝が", "あさが"), ("強そう", "つよそう"), ("雪の上", "雪のうえ"), ("畳一間", "じょうひとま"), ("ひと間", "ひとま"),
    ("さし出し人", "さしだしにん"), ("依頼人", "いらいにん"), ("首をひね", "くびをひね"), ("ひき車", "ひきぐるま"), ("事務所の前", "事務所のまえ"),
    ("白髪", "しらが"), ("その間", "そのあいだ"), ("宗介", "そうすけ"), ("海風", "うみかぜ"), ("最終話", "さいしゅうわ"), ("責めに", "せめに"),
    # 2027-01-02（2回目）：人を さす「方」、「何の」→ナニノ、「1かい」→イチカイ、「ふははは」→フワワワ
    ("面会の方", "面会のかた"), ("先生方", "せんせいがた"), ("何の", "なんの"), (r"(?<![0-9０-９])[1１]かい", "いっかい"),
    (r"ふは{2,}", lambda m: "フ" + "ハ" * (len(m.group(0)) - 1)),
    # 笑い声の「ははは」を「ワワワ」と 読ませない（母の「はは」も 読みは 同じ）
    (r"(?<![\u3041-\u3096\u4e00-\u9fff])は{2,}(?=[はあぁっッ、。！？!?…ー～〜）」]|$)", lambda m: "ハ" * len(m.group(0))),
]
def fixread(text):
    t = re.sub(r"\s+", "", text.replace("　", " "))   # 空白は 読みに 関係ない（名前の 姓名の あいだ など）
    for a, b in READ_FIX: t = re.sub(a, b, t)
    return t
def chunk_ph(txt):   # dream-frontier/tools/make-voice.py と おなじ：pyopenjtalk の 読み → Kokoro の 音
    out = []
    for p in pyopenjtalk.g2p(txt).split(" "):
        if p in ("pau", "sil", ""): continue
        m = MAP.get(p)
        if m is None: continue
        if out and m in "aieoɯ" and out[-1] == m and p.islower(): out[-1] = m + "ː"; continue
        out.append(m)
    return "".join(out)
def phon(text):
    text = fixread(text); parts = re.split(r"([、。！？!?])", text); s = ""
    for i in range(0, len(parts), 2):
        seg = re.sub(r"\s+", "", parts[i]); p = parts[i + 1] if i + 1 < len(parts) else ""
        if seg: s += chunk_ph(seg)
        s += {"、": ", ", "。": ". ", "！": "! ", "!": "! ", "？": "? ", "?": "? ", "": " "}[p]
    return s.strip()
so = ort.SessionOptions(); so.intra_op_num_threads = 1; so.inter_op_num_threads = 1
K = Kokoro.from_session(ort.InferenceSession(a.model, sess_options=so, providers=["CPUExecutionProvider"]), a.voices)
TARGET_RMS = 10 ** (-21 / 20)   # -21 dBFS（しゃべっている ところの 平均）
def make(text, kv, sp, pit, dest):
    ph = phon(text)
    if not re.sub(r"[ ,.!?]", "", ph): return "empty"
    s, sr = K.create(ph, voice=kv, speed=sp, lang="ja", is_phonemes=True)
    tmp = dest + ".tmp.wav"; sf.write(tmp, s, sr)
    af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    if abs(pit - 1) > .001: af = f"asetrate={int(sr*pit)},aresample={sr},atempo={1/pit:.4f}," + af
    raw = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    os.remove(tmp); x = np.frombuffer(raw, dtype=np.float32).copy()
    if x.size < 240: return "short"
    act = x[np.abs(x) > 0.02]; rms = float(np.sqrt(np.mean(act ** 2))) if act.size else 0.0
    if rms <= 1e-5: return "silent"
    g = min(TARGET_RMS / rms, 0.97 / max(1e-6, float(np.max(np.abs(x)))) * 1.0); x = x * g
    n = min(480, x.size // 4); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)   # ぷつっ という 音を ふせぐ
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "-", "-b:a", a.bitrate, dest], input=x.astype(np.float32).tobytes(), check=True)
    return "ok"
P = json.load(open(a.plan, encoding="utf-8")); V = P["voices"]; os.makedirs(a.out, exist_ok=True); t0 = time.time(); done = skip = bad = 0; audio = 0.0
if a.morae:
    jobs = [(m, f, V["M0" if f == "m" else "F0"]) for f in ("m", "f") for m in P["morae"]]
    for k, (m, f, v) in enumerate(jobs):
        if k % pn != pi: continue
        d = os.path.join(a.out, f); os.makedirs(d, exist_ok=True); dest = os.path.join(d, m + ".mp3")
        if os.path.exists(dest): skip += 1; continue
        r = make(m.translate({c: c + 96 for c in range(0x3041, 0x3097)}), v["kv"], 1.0, 1.0, dest); print("mora", f, m, r, flush=True); done += (r == "ok"); bad += (r != "ok")
else:
    clips = P["clips"]
    for k, c in enumerate(clips):
        if k % pn != pi: continue
        dest = os.path.join(a.out, c["f"] + ".mp3")
        if os.path.exists(dest) or glob.glob(os.path.join(a.out, c["f"] + ".r*.mp3")): skip += 1; continue
        if a.max_min and (time.time() - t0) / 60 > a.max_min: print("じかん（分）のうえげん。ここまで", flush=True); break
        v = V[c["vid"]]
        try: r = make(c["text"], v["kv"], v["sp"], v["pit"], dest)
        except Exception as e: r = "error " + str(e)[:80]
        if r == "ok": done += 1
        else: bad += 1; print("NG", c["f"], r, ascii(c["text"][:30]), flush=True)
        if done % 25 == 0 and done: print(f"[{pi}/{pn}] できた {done}／のこり目安 {len(clips)//pn - done - skip}  {round((time.time()-t0)/60,1)}分", flush=True)
print(f"[{pi}/{pn}] おわり できた {done} とばした {skip} だめだった {bad} {round((time.time()-t0)/60,1)}分", flush=True)
