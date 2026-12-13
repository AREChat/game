#!/usr/bin/env python3
"""ドリーム・フロンティアの BGM の ノイズを しらべる（2026-12-13）。

つかいかた:  python3 tools/df_bgm_noise_audit.py [mp3 ...]
  （ファイルを わたさないと dream-frontier/bgm/ の ぜんぶ）
いるもの: ffmpeg, numpy

しらべること（しずかな ところ＝音量の 下から 10% の ところ で みる）:
  hiss  … しずかな ところの 4〜10kHz の 音の 大きさ（大きな ところの 音楽 100Hz〜4kHz と くらべた dB）
  flat  … しずかな ところの 音の ひらたさ（1 に ちかいほど ホワイトノイズ＝シャー）
  clip  … 音われ（0.999 いじょうの サンプル、100万あたり）
NG の めやす: hiss > -30 dB かつ flat > 0.01（古い SP 盤の 録音で、しずかな ところが ノイズで うまる）
"""
import glob, json, subprocess, sys
import numpy as np

SR = 32000

def decode(path, mono=True):
    args = ["ffmpeg", "-v", "error", "-i", path] + (["-ac", "1", "-ar", str(SR)] if mono else []) + ["-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)

def audit(path):
    x = decode(path)
    st = np.abs(decode(path, mono=False))
    N, H = 2048, 1024
    nf = (len(x) - N) // H
    fr = x[np.arange(N)[None, :] + H * np.arange(nf)[:, None]] * np.hanning(N)
    S = np.abs(np.fft.rfft(fr, axis=1)) ** 2 + 1e-20
    f = np.fft.rfftfreq(N, 1 / SR)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-12)
    act = db > db.max() - 50
    quiet = db <= np.percentile(db[act], 10)
    loud = db >= np.percentile(db[act], 90)
    band = lambda lo, hi, m: 10 * np.log10(S[m][:, (f >= lo) & (f < hi)].sum(1).mean())
    hiss = band(4000, 10000, quiet) - band(100, 4000, loud)
    sq = S[quiet][:, (f > 200) & (f < 12000)]
    flat = float(np.median(np.exp(np.log(sq).mean(1)) / sq.mean(1)))
    clip = float((st >= 0.999).mean() * 1e6)
    ng = bool(hiss > -30 and flat > 0.01)
    return {"file": path, "sec": round(len(x) / SR), "hiss_db": round(float(hiss), 1), "flat": round(flat, 3), "clip_ppm": round(clip, 1), "noisy": ng}

if __name__ == "__main__":
    files = sys.argv[1:] or sorted(glob.glob("dream-frontier/bgm/**/*.mp3", recursive=True))
    bad = 0
    for p in files:
        r = audit(p); bad += r["noisy"]
        print(json.dumps(r, ensure_ascii=False))
    print(f"ノイズが 大きい 曲: {bad} / {len(files)}")
    sys.exit(1 if bad else 0)
