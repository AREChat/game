# マーチ用の 小さな 編曲ヘルパー
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from midi import Track, write, n
Q = 480
CH = {"Dm":("D2",["D3","F3","A3"]),"Gm":("G1",["G3","Bb3","D4"]),"A":("A1",["A3","C#4","E4"]),"A7":("A1",["G3","C#4","E4"]),
      "C":("C2",["C3","E3","G3"]),"Bb":("Bb1",["Bb3","D4","F4"]),"F":("F1",["F3","A3","C4"]),"C7":("C2",["Bb3","E3","G3"]),
      "Em":("E2",["E3","G3","B3"]),"Am":("A1",["A3","C4","E4"]),"B7":("B1",["A3","D#4","F#4"]),"G":("G1",["G3","B3","D4"]),
      "D":("D2",["D3","F#3","A3"]),"B":("B1",["B3","D#4","F#4"])}
def mel(tr, t, bars, vel, oct=0, legato=.9, bar=4):
    for b in bars:
        tt = t
        for p, d in b:
            if p != "r": tr.note(tt, int(d * Q * legato), n(p) + 12 * oct, vel + (8 if tt == t else 0))
            tt += int(d * Q)
        t += bar * Q
    return t
def harm(T, t, prog, vel, pad=None, bass=None, ost=None, brass=None, bar=4, ost_pat=(0, 0, 1, 0, 0, 1, 0, 2)):
    # prog: 小節ごとの 和音の リスト（1つ＝1小節、2つ＝2拍ずつ, 4つ＝1拍ずつ）
    for i, chs in enumerate(prog):
        if isinstance(chs, str): chs = [chs]
        span = bar * Q // len(chs)
        for k, c in enumerate(chs):
            r, tri = CH[c]; tt = t + i * bar * Q + k * span
            if pad: [T[pad].note(tt, span - 20, p, vel - 8) for p in tri]
            if brass: [T[brass].note(tt, span - 60, n(p) + 12, vel - 4) for p in tri[1:]]
            if bass: T[bass].note(tt, span - 60, r, vel + 4)
            if ost:
                steps = span // (Q // 2)
                for j in range(steps):
                    pat = ost_pat[(k * steps + j) % len(ost_pat)]
                    p = n(r) + 12 + (0 if pat == 0 else 7 if pat == 1 else 12)
                    T[ost].note(tt + j * Q // 2, Q // 2 - 70, p, vel - (0 if j % 2 == 0 else 10))
def drums(T, t, nbars, vel, style="march", bar=4, crash_first=True):
    d = T["drum"]
    for i in range(nbars):
        b = t + i * bar * Q
        if crash_first and i == 0: d.note(b, Q, 49, vel)
        if style == "march":
            d.note(b, Q, 36, vel); d.note(b + 2 * Q, Q, 36, vel - 10)
            for j in range(bar * 2):
                if j in (2, 6): d.note(b + j * Q // 2, Q // 2, 38, vel - 4)
                elif j % 2 == 1: d.note(b + j * Q // 2, Q // 4, 38, vel - 26)
            if i % 4 == 3:
                for j in range(4): d.note(b + 3 * Q + j * Q // 4, Q // 4, 38, vel - 16 + 4 * j)
        elif style == "jungle":
            for j, k in enumerate((45, 0, 47, 45, 0, 50, 47, 45)):
                if k: d.note(b + j * Q // 2, Q // 2, k, vel - (0 if j in (0, 3) else 12))
            for j in range(8): d.note(b + j * Q // 2, Q // 4, 82, vel - 34)
            d.note(b, Q, 36, vel)
