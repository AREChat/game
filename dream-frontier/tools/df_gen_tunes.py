"""オリジナル曲（自動作曲）の メロディを つくる（df_season_synth.py が つかう）。 df_xmas_synth.py の TUNES と おなじ 書式（"音名オクターブ/拍" を "|" で くぎる）。"""
import random
SCALE = [0, 2, 4, 5, 7, 9, 11]
NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
RH4 = [[1, 1, 1, 1], [1.5, .5, 1, 1], [2, 1, 1], [1, 1, 2], [.5, .5, 1, 1, 1], [1, .5, .5, 1, 1], [.5, .5, .5, .5, 1, 1],
       [1, 1, .5, .5, 1], [1.5, .5, 2], [1, 1, 1, .5, .5], [2, 2]]
RH3 = [[1, 1, 1], [2, 1], [1.5, .5, 1], [1, 2], [.5, .5, 1, 1], [1, 1, .5, .5], [1, .5, .5, 1]]
RH6 = [[1, 1, 1, 1, 1, 1], [2, 1, 2, 1], [3, 3], [2, 1, 1, 1, 1], [1, 1, 1, 3], [1, 1, 2, 2]]
PROG = [["I", "V", "vi", "IV"], ["I", "IV", "V", "I"], ["I", "vi", "IV", "V"], ["I", "IV", "I", "V"], ["I", "iii", "IV", "V"], ["vi", "IV", "I", "V"]]
CH = {"I": [0, 2, 4], "ii": [1, 3, 5], "iii": [2, 4, 6], "IV": [3, 5, 7], "V": [4, 6, 8], "vi": [5, 7, 9]}

def tonic_midi(key):
    pc = PC[key[0]] + (1 if "#" in key else -1 if key.endswith("b") else 0)
    t = 60 + pc
    return t - 12 if t > 65 else t

def name(m):
    return f"{NOTE[m % 12]}{m // 12 - 1}"

def deg2midi(d, tonic):
    return tonic + SCALE[d % 7] + 12 * (d // 7)

def make_mel(seed, key, bar, form, lo=0, hi=11, busy=0.5):
    rnd = random.Random(seed)
    tonic = tonic_midi(key)
    rhs = {4: RH4, 3: RH3, 6: RH6}[bar]
    def pick_rh():
        # 少し ゆったり（busy が 小さいと 長い 音が おおい）
        w = [1.0 / (1 + busy * (len(r) - 2)) if busy < 0.5 else 1.0 + busy * (len(r) - 3) * 0.3 for r in rhs]
        return rnd.choices(rhs, [max(x, 0.2) for x in w])[0]
    def bar_notes(rh, chord, prev, goal, strong_first=True, final=None):
        out, p, pos = [], prev, 0.0
        ct = [c + 7 * o for c in CH[chord] for o in (-1, 0, 1, 2)]
        for i, d in enumerate(rh):
            last = i == len(rh) - 1
            if final is not None and last:
                n = final
            elif i == 0 and strong_first:
                n = min([c for c in ct if c != p] or ct, key=lambda c: abs(abs(c - p) - rnd.choice([1, 2, 2, 3, 4])) + abs(c - goal) * 0.15 + rnd.random() * 0.8)
            elif pos % 1 == 0 and pos % 2 == 0:
                n = min([c for c in ct if c != p] or ct, key=lambda c: abs(abs(c - p) - rnd.choice([2, 2, 3])) + abs(c - goal) * 0.1 + rnd.random() * 0.8)
            else:
                step = rnd.choice([-2, -1, -1, 1, 1, 2])
                if goal > p: step = abs(step) if rnd.random() < .65 else step
                if goal < p: step = -abs(step) if rnd.random() < .65 else step
                n = p + step
            if n > hi: n = hi - (n - hi)
            if n < lo: n = lo + (lo - n)
            n = max(lo, min(hi, n))
            out.append((n, d)); p = n; pos += d
        return out
    def phrase(prog, start, goal_end, bars_mel=None, ending=None):
        """4小節の フレーズ。 bars_mel が あれば、その 最初の 2小節を くりかえす（動機）"""
        res, p = [], start
        for b in range(4):
            if bars_mel and b < 2:
                res.append(bars_mel[b]); p = bars_mel[b][-1][0]; continue
            rh = pick_rh()
            fin = ending if (b == 3) else None
            goal = goal_end if b >= 2 else (start + goal_end) // 2
            nn = bar_notes(rh, prog[b], p, goal, final=fin)
            res.append(nn); p = nn[-1][0]
        return res
    mel = []
    prog1 = rnd.choice(PROG); prog2 = rnd.choice(PROG); prog3 = rnd.choice(PROG)
    start = rnd.choice([0, 2, 4, 7])
    a = phrase(prog1, start, 4, ending=rnd.choice([1, 4, 2]))         # 半終止（そのまま つづく）
    a2 = phrase(prog1, start, 0, bars_mel=a, ending=0)                # 主音で おわる（動機は おなじ）
    mel += a + a2
    for f in form:
        if f == "B":
            b = phrase(prog3, rnd.choice([4, 5, 7, 9]), 5, ending=rnd.choice([4, 6, 1]))
            b2 = phrase(prog3, b[0][0][0], 2, bars_mel=b, ending=rnd.choice([1, 4]))
            mel += b + b2
        elif f == "A":
            mel += phrase(prog1, start, 4, bars_mel=a, ending=rnd.choice([1, 4, 2])) + phrase(prog1, start, 0, bars_mel=a, ending=0)
    # さいごは 主音 ながく
    last = mel[-1]
    mel[-1] = last[:-1] + [(0 + (7 if last[-1][0] >= 5 else 0), last[-1][1])]
    txt = []
    for b in mel:
        txt.append(" ".join(f"{name(deg2midi(n, tonic))}/{d:g}" for n, d in b))
    return " |\n        ".join(txt)

if __name__ == "__main__":
    print(make_mel(1, "C", 4, ["B", "A"]))
