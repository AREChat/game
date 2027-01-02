# 使い方：pip install kokoro-onnx pyopenjtalk soundfile（と ffmpeg）。kokoro.onnx・voices.bin を おいて、python3 make-voice.py <出力フォルダ>
# Kokoro（日本語）：espeak ではなく、pyopenjtalk の読み（日本語用）を IPA に変換して わたす
import soundfile as sf, subprocess, json, os, re, sys
import pyopenjtalk
from kokoro_onnx import Kokoro
from voice_lines import L   # このフォルダの voice_lines.py
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/voice_new"
FN = lambda i: i if i.startswith(("cosmo_", "ann_", "spl_", "saf_", "yar_", "cs3_", "tw_", "gh_", "qs_", "qa_", "stn_", "aig_", "mj_", "kk_", "sk_", "db_")) else "cheese_" + i   # cosmo_ / ann_ で はじまる ものは そのまま ファイル名に する
os.makedirs(OUT, exist_ok=True)
try:   # 作り直した 声は ファイル名に 版を つける（js/df-voice-rev.js）
    VREV = dict((k, int(n)) for k, n in re.findall(r'"([A-Za-z0-9_]+)": *(\d+)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "df-voice-rev.js"), encoding="utf-8").read()))
except OSError:
    VREV = {}
RV = lambda i: ".r%d" % VREV[i] if i in VREV else ""
V = {"gf": ("jf_tebukuro", 1.0, 1.0), "gm": ("jm_kumo", 1.0, 1.0), "gaku": ("jm_kumo", 1.0, 1.14), "mimi": ("jf_alpha", 1.0, 1.10),
     "cat": ("jm_kumo", 0.98, 0.82), "mouse": ("jf_nezumi", 1.05, 1.38),
     "cmd": ("jm_kumo", 0.97, 0.80), "gov": ("jm_kumo", 0.80, 0.64), "pico": ("jf_nezumi", 1.02, 1.38), "bot": ("jf_nezumi", 1.0, 1.22), "pilot": ("jm_kumo", 1.04, 1.02),
     "pyon": ("jf_alpha", 1.08, 1.34), "fox": ("jm_kumo", 1.1, 1.02), "bear": ("jm_kumo", .8, .6), "doll": ("jf_tebukuro", 1.0, 1.2),
     "po": ("jf_alpha", 1.1, 1.3), "do": ("jf_gongitsune", 1.1, .9),
     "hiro": ("jm_kumo", 1.02, 1.08), "yuna": ("jf_alpha", 1.0, 1.12), "manami": ("jf_tebukuro", 1.04, 1.18), "mei": ("jf_gongitsune", 1.06, 1.04),
     "pri": ("jm_kumo", .86, .72), "piyo": ("jf_nezumi", 1.05, 1.42),
     "manami_s": ("jf_tebukuro", 1.14, 1.34), "manami_c": ("jf_tebukuro", .94, 1.3), "mei_s": ("jf_gongitsune", 1.18, 1.24), "mei_c": ("jf_gongitsune", .96, 1.26), "mei_a": ("jf_gongitsune", 1.12, 1.14),
     "hiro_s": ("jm_kumo", 1.16, 1.2), "yuna_s": ("jf_alpha", 1.14, 1.28), "yuna_a": ("jf_alpha", 1.1, 1.2), "piyo_s": ("jf_nezumi", 1.12, 1.5)}   # バードスプラッシュ：ヒロ・ユウ・アカリ・マユミ・こうちょうせんせい・ピヨ
try:
    from thrill_lines import EXTRA_VOICES as _TV, L as _TL
    V.update(_TV); L.update(_TL)
except ImportError:
    pass
try:
    from ghost_tour import VOICES as _GV
    V.update(_GV)   # おばけの こ
except ImportError:
    pass
try:
    from aigaku_lines import L as _AL, VOICES as _AV2
    V.update(_AV2); L.update(_AL)   # AI学園（2026-12-21）
except ImportError:
    pass
try:
    from meiji_lines import L as _MJL, VOICES as _MJV
    V.update(_MJV); L.update(_MJL)   # 明示（2026-12-24）
except ImportError:
    pass
try:
    from kiki_lines import L as _KKL, VOICES as _KKV
    V.update(_KKV); L.update(_KKL)   # 危機一髪（2026-12-24）
except ImportError:
    pass
try:
    from shoku_lines import L as _SKL, VOICES as _SKV
    V.update(_SKV); L.update(_SKL)   # 職業選択（2026-12-24）
except ImportError:
    pass
try:
    from devil_lines import L as _DBL, VOICES as _DBV
    V.update(_DBV); L.update(_DBL)   # デビルバイト（2026-12-24）
except ImportError:
    pass
try:
    from station_lines import L as _SL
    L.update(_SL)   # のりば・出口列の アナウンス（stn_）
except ImportError:
    pass
try:
    from ann_extra import VOICES as _AV
    V.update(_AV)   # ルル・ハカセ・ボン・ばあや・ジョー
except ImportError:
    pass
try:
    from safari_lines import VOICES as _SV
    V.update(_SV)   # しゃしょうさん（ふしぎサファリ）
except ImportError:
    pass
MAP = {"a": "a", "i": "i", "u": "ɯ", "e": "e", "o": "o", "A": "a", "I": "i", "U": "ɯ", "E": "e", "O": "o", "N": "ɴ", "cl": "ʔ",
       "k": "k", "g": "ɡ", "s": "s", "sh": "ɕ", "z": "z", "j": "ʥ", "t": "t", "ts": "ʦ", "ch": "ʨ", "d": "d", "n": "n", "ny": "ɲ", "h": "h", "hy": "ç", "f": "ɸ",
       "b": "b", "p": "p", "m": "m", "y": "j", "r": "ɾ", "w": "w", "ky": "kʲ", "gy": "ɡʲ", "py": "pʲ", "by": "bʲ", "my": "mʲ", "ry": "ɾʲ", "dy": "dʲ", "ty": "tʲ", "v": "b"}
def chunk_ph(txt):
    ph = pyopenjtalk.g2p(txt).split(" "); out = []
    for p in ph:
        if p in ("pau", "sil", ""): continue
        m = MAP.get(p)
        if m is None: print("??", p); continue
        # ー と 同じ母音の れんぞくは 長音に
        if out and m in "aieoɯ" and out[-1] == m and p.islower(): out[-1] = m + "ː"; continue
        out.append(m)
    return "".join(out)
# 読みの 直し（2026-12-19）：かなだけだと pyopenjtalk が よみまちがえる ことばを、よみの ときだけ 漢字に する（字幕は そのまま）
#   てきのふね→「てきの ふね」が「テキノーネ」／ふる ひを→「フルイヲ」／ひゃっかい ひいたら→「ヒャッカイ イイタラ」と 読まれて しまう
READ_FIX = [("てきのふね", "てきの船"), ("ふるひを", "降る日を"), ("ひゃっかいひいたら", "百回引いたら"), ("ひゃっかいひいても", "百回引いても"), ("ひゃっかいひくと", "百回引くと")]
def read_fix(seg):
    for a, b in READ_FIX: seg = seg.replace(a, b)
    return seg
# 2027-01-02：ことばの 読み違いを 直す（読みの ときだけ。字幕は そのまま）
#   光が→コウガ／案内人→アンナイジン／何の→ナニノ／笑い声「ははは」→ワワワ などに なるのを 直す
PRE_FIX = [
    (r"ふは{2,}", lambda m: "フ" + "ハ" * (len(m.group(0)) - 1)),
    (r"(?<![ぁ-ゖ一-鿿])は{2,}(?=[。！？!?…ー～〜）」、]|$)", lambda m: "ハ" * len(m.group(0))),
    (r"(?<![ぁ-ゖ一-鿿])はあっ", "ハアッ"),
    ("案内人", "あんないにん"), ("何の", "なんの"), ("何ですか", "なんですか"), ("何なの", "なんなの"), ("何だ", "なんだ"), ("何とか", "なんとか"),
    ("光が", "ひかりが"), ("光は", "ひかりは"), ("七色", "なないろ"), ("オレンジ色", "オレンジいろ"), ("時を くら", "ときを くら"),
    ("趣味 悪", "しゅみ わる"), ("あなた方", "あなたがた"), ("先生方", "せんせいがた"),
]
# 「方」は 人を さすときは「かた」、向きや くらべる ときは「ほう」なので、せりふ ごとに 直す
LINE_FIX = {
    "kk_c6": [("あの方", "あのかた")], "kk_h3": [("あの方", "あのかた")], "kk_k15": [("すごい 方", "すごい かた")],
    "kk_s6": [("穏やかな 方", "穏やかな かた")], "qa_devil_5": [("苦手な 方は", "苦手な かたわ")],
    "kk_j11": [("はるか 下", "はるか した")], "db_n14": [("山道", "やまみち")],
}
def pre_fix(text, i=None):
    for a, b in PRE_FIX + LINE_FIX.get(i, []): text = re.sub(a, b, text)
    return text
def _kn(n):   # 0〜9999 を 漢数字に（読みの ため）
    D = "〇一二三四五六七八九"; o = ""
    for v, u in ((1000, "千"), (100, "百"), (10, "十")):
        q, n = divmod(n, v)
        if q: o += ("" if q == 1 else D[q]) + u
    return o + (D[n] if n else "")
def fix_counters(t):
    # openjtalk は「４じ」を ヨンジ、「９じ」を キュージ、「４にん」を ヨンニン、「１０かい」を ジューカイ と 読みまちがえる（2026-12-19）。
    #   ここで ふつうの 読み（よじ・くじ・よにん・じっかい・しがつ…）に そろえる
    z = str.maketrans("０１２３４５６７８９", "0123456789")
    def f(m):
        n = int(m.group(1).translate(z)); d = n % 10; u = m.group(2)
        if n > 9999: return m.group(0)
        if n in (1, 2) and u == "にん": return "ひとり" if n == 1 else "ふたり"
        if d == 4 and u in ("じ", "じかん", "にん"): r = "よ"
        elif d == 9 and u in ("じ", "じかん"): r = "く"
        elif d == 4 and u == "がつ": r = "し"
        elif d == 7 and u == "がつ": r = "しち"
        elif d == 9 and u == "がつ": r = "く"
        else: return m.group(0)
        return (_kn(n - d) if n - d else "") + r + u
    t = re.sub(r"([０-９0-9]+)(じかん|じ|にん|がつ)", f, t)
    t = re.sub(r"(?<![０-９0-9])[１1][０0]かい", "じっかい", t)
    # 2027-01-02：「１かい」が「イチカイ」と 読まれる（6・8 も 同じ）
    for d, y in (("[１1]", "いっかい"), ("[６6]", "ろっかい"), ("[８8]", "はっかい")):
        t = re.sub(r"(?<![０-９0-9])" + d + "かい", y, t)
    return t
def fix_words(seg):
    # 2027-01-02：ひらがなの 文は 空白で ことばが 分かれている。空白を けすと「はなして」の は を「わ」、
    #   「ロボは」の は を「は」と 読みちがえる ことが あるので、ことばの 形を 見て 先に 直しておく
    #   ・ことばの 頭の は → カタカナの ハ   ・ことばの おしまいの 助詞の は → わ
    out = []
    for w in re.split(r"\s+", seg):
        if not w: continue
        if len(w) > 1 and w[0] == "は": w = "ハ" + w[1:]   # 頭の「へ」は そのままで 正しく 読める（ヘにすると「エ」と 読まれる）
        if len(w) > 1 and w[-1] == "は":
            toks = pyopenjtalk.run_frontend(w)
            if toks and toks[-1]["string"] == "は" and toks[-1]["pos"] == "助詞": w = w[:-1] + "わ"
        out.append(w)
    return "".join(out)
def phon(text, i=None):
    text = fix_counters(pre_fix(text.replace("　", " "), i)); parts = re.split(r"([、。！？!?])", text); s = ""
    for i in range(0, len(parts), 2):
        seg = read_fix(fix_words(parts[i])); p = parts[i + 1] if i + 1 < len(parts) else ""
        if seg: s += chunk_ph(seg)
        s += {"、": ", ", "。": ". ", "！": "! ", "!": "! ", "？": "? ", "?": "? ", "": " "}[p]
    return s.strip()
if __name__ == "__main__":
    k = Kokoro(os.environ.get("KOKORO_MODEL", "kokoro.onnx"), os.environ.get("KOKORO_VOICES", "voices.bin")); man = {}
    only = set(sys.argv[2:]) if len(sys.argv) > 2 else None
    def want(i):   # 引数：id そのもの／"前方一致*"／"re:正規表現"
        if not only: return True
        return any(i == o or (o.endswith("*") and i.startswith(o[:-1])) or (o.startswith("re:") and re.search(o[3:], i)) for o in only)
    for i, tp in L.items():
        who, text = tp[0], tp[1]; st = tp[2] if len(tp) > 2 else ""   # 3つめ：声の きもち（s＝さけぶ／c＝なきさけぶ／a＝おこる）
        if not want(i): continue
        v, sp, pit = V[who + "_" + st] if st else V[who]; ph = phon(text, i); print(i, ph)
        s, sr = k.create(ph, voice=v, speed=sp, lang="ja", is_phonemes=True)
        wav = f"/tmp/{i}.wav"; sf.write(wav, s, sr)
        af = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        if abs(pit - 1) > .001: af = f"asetrate={int(sr*pit)},aresample={sr},atempo={1/pit:.4f}," + af
        af += ",loudnorm=I=-18:TP=-2,afade=t=in:d=0.02"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", af, "-ac", "1", "-b:a", "56k", "-ar", "24000", f"{OUT}/{FN(i)}{RV(FN(i))}.mp3"], check=True)
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUT}/{FN(i)}{RV(FN(i))}.mp3"]))
        man[i] = {"w": who, "t": text, "d": round(d, 2)}; print("  ->", round(d, 2))
    json.dump(man, open(f"{OUT}/voice_manifest.json", "w"), ensure_ascii=False, indent=1)
