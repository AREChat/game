#!/usr/bin/env python3
"""ドリーム・フロンティアの クリスマス BGM（bgm/xmas/31〜39.mp3）を つくる（2026-12-13）。

ちょさくけんの きれた 有名な クリスマス曲の メロディを、このスクリプトの なかで 音を つくって（シンセ）
えんそうします。録音では ないので、ノイズ（シャー・パチパチ）・歌・小鳥の 声は はいりません。
和音は メロディから 自動で つけます（I・ii・IV・V・vi・V/V）。

つかいかた:  python3 tools/df_xmas_synth.py [出力フォルダ]   （ふつうは dream-frontier/bgm/xmas）
いるもの: ffmpeg, numpy
"""
import math, os, subprocess, sys, re
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "dream-frontier/bgm/xmas"
TARGET_LUFS = -18.0

# ---------- 曲（メロディ） ----------
# "音名オクターブ/拍" を ならべ、"|" で 小節を くぎる（拍＝four/four・three/four は 4分音符、six/eight は 8分音符）
TUNES = [
    dict(no=31, name="ジングル・ベル", key="G", bar=4, bpm=112, mel="""
        D4/1 B4/1 A4/1 G4/1 | D4/3 D4/.5 D4/.5 | D4/1 B4/1 A4/1 G4/1 | E4/4 |
        E4/1 C5/1 B4/1 A4/1 | F#4/4 | D5/1 D5/1 C5/1 A4/1 | B4/4 |
        D4/1 B4/1 A4/1 G4/1 | D4/4 | D4/1 B4/1 A4/1 G4/1 | E4/3 E4/1 |
        E4/1 C5/1 B4/1 A4/1 | D5/1 D5/1 D5/1 D5/1 | E5/1 D5/1 C5/1 A4/1 | G4/4 |
        B4/1 B4/1 B4/2 | B4/1 B4/1 B4/2 | B4/1 D5/1 G4/1.5 A4/.5 | B4/4 |
        C5/1 C5/1 C5/1.5 C5/.5 | C5/1 B4/1 B4/1 B4/.5 B4/.5 | B4/1 A4/1 A4/1 B4/1 | A4/2 D5/2 |
        B4/1 B4/1 B4/2 | B4/1 B4/1 B4/2 | B4/1 D5/1 G4/1.5 A4/.5 | B4/4 |
        C5/1 C5/1 C5/1.5 C5/.5 | C5/1 B4/1 B4/1 B4/.5 B4/.5 | D5/1 D5/1 C5/1 A4/1 | G4/4"""),
    dict(no=32, name="きよしこの夜", key="C", bar=6, bpm=160, strong=(0, 3), mel="""
        G4/3 A4/1 G4/2 | E4/6 | G4/3 A4/1 G4/2 | E4/6 | D5/4 D5/2 | B4/6 | C5/4 C5/2 | G4/6 |
        A4/4 A4/2 | C5/3 B4/1 A4/2 | G4/3 A4/1 G4/2 | E4/6 | A4/4 A4/2 | C5/3 B4/1 A4/2 | G4/3 A4/1 G4/2 | E4/6 |
        D5/4 D5/2 | F5/3 D5/1 B4/2 | C5/6 | E5/6 | C5/3 G4/1 E4/2 | G4/3 F4/1 D4/2 | C4/6 | C4/6"""),
    dict(no=33, name="おめでとうクリスマス（We Wish You a Merry Christmas）", key="G", bar=3, bpm=138, pickup=1, mel="""
        D4/1 | G4/1 G4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 E4/1 E4/1 | A4/1 A4/.5 B4/.5 A4/.5 G4/.5 | F#4/1 D4/1 D4/1 |
        B4/1 B4/.5 C5/.5 B4/.5 A4/.5 | G4/1 E4/1 D4/.5 D4/.5 | E4/1 A4/1 F#4/1 | G4/2"""),
    dict(no=34, name="ひいらぎかざろう", key="F", bar=4, bpm=120, mel="""
        C5/1.5 Bb4/.5 A4/1 G4/1 | F4/1 G4/1 A4/1 F4/1 | G4/.5 A4/.5 Bb4/.5 G4/.5 A4/1.5 G4/.5 | F4/1 E4/1 F4/2 |
        C5/1.5 Bb4/.5 A4/1 G4/1 | F4/1 G4/1 A4/1 F4/1 | G4/.5 A4/.5 Bb4/.5 G4/.5 A4/1.5 G4/.5 | F4/1 E4/1 F4/2 |
        G4/1.5 A4/.5 Bb4/1 G4/1 | A4/1.5 Bb4/.5 C5/1 G4/1 | A4/.5 B4/.5 C5/1 D5/.5 E5/.5 F5/1 | E5/1 D5/1 C5/2 |
        C5/1.5 Bb4/.5 A4/1 G4/1 | F4/1 G4/1 A4/1 F4/1 | D5/.5 D5/.5 D5/.5 D5/.5 C5/1.5 Bb4/.5 | A4/1 G4/1 F4/2"""),
    dict(no=35, name="もろびとこぞりて", key="D", bar=2, bpm=96, mel="""
        D5/1 C#5/.75 B4/.25 | A4/1.5 G4/.5 | F#4/1 E4/1 | D4/1.5 A4/.5 | B4/1.5 B4/.5 | C#5/1.5 C#5/.5 | D5/2 |
        D5/.5 C#5/.5 B4/.5 A4/.5 | A4/.75 G4/.25 F#4/1 | D5/.5 C#5/.5 B4/.5 A4/.5 | A4/.75 G4/.25 F#4/1 |
        F#4/.5 F#4/.5 F#4/.5 F#4/.25 G4/.25 | A4/1.5 G4/.25 F#4/.25 | E4/.5 E4/.5 E4/.5 E4/.25 F#4/.25 | G4/1.5 F#4/.25 E4/.25 |
        D4/.5 D5/1 B4/.5 | A4/.75 G4/.25 F#4/.5 G4/.5 | F#4/1 E4/1 | D4/2"""),
    dict(no=36, name="牧人ひつじを（The First Noel）", key="C", bar=3, bpm=120, pickup=1, mel="""
        E4/.5 D4/.5 | C4/1.5 D4/.5 E4/.5 F4/.5 | G4/2 A4/.5 B4/.5 | C5/1 B4/1 A4/1 | G4/2 A4/.5 B4/.5 |
        C5/1 B4/1 A4/1 | G4/1 A4/1 B4/1 | C5/1 G4/1 F4/1 | E4/2 E4/.5 D4/.5 |
        C4/1.5 D4/.5 E4/.5 F4/.5 | G4/2 A4/.5 B4/.5 | C5/1 B4/1 A4/1 | G4/2 A4/.5 B4/.5 |
        C5/1 B4/1 A4/1 | G4/1 A4/1 B4/1 | C5/1 G4/1 F4/1 | E4/2"""),
    dict(no=37, name="神の御子は今宵しも（O Come, All Ye Faithful）", key="G", bar=4, bpm=96, pickup=1, mel="""
        G4/1 | G4/2 D4/1 G4/1 | A4/2 D4/2 | B4/1 A4/1 B4/1 C5/1 | B4/2 A4/1 G4/1 |
        G4/2 F#4/1 E4/1 | F#4/1 G4/1 A4/1 B4/1 | F#4/2 E4/1.5 D4/.5 | D4/3 G4/1 |
        D5/2 C5/1 B4/1 | C5/2 B4/2 | A4/1 B4/1 G4/1 A4/1 | F#4/1.5 E4/.5 D4/1 G4/1 |
        G4/1 F#4/1 G4/1 A4/1 | G4/2 D4/1 B4/1 | B4/1 A4/1 B4/1 C5/1 | B4/2 A4/1 B4/1 |
        C5/1 B4/1 A4/1 G4/1 | F#4/2 G4/1 C5/1 | B4/2 A4/1.5 G4/.5 | G4/3"""),
    dict(no=38, name="天には栄え（Hark! The Herald Angels Sing）", key="G", bar=4, bpm=104, mel="""
        D4/1 G4/1 G4/1.5 F#4/.5 | G4/1 B4/1 B4/1 A4/1 | D5/1 D5/1 D5/1.5 C5/.5 | B4/1 A4/1 B4/2 |
        D4/1 G4/1 G4/1.5 F#4/.5 | G4/1 B4/1 B4/1 A4/1 | D5/1 A4/1 A4/1.5 F#4/.5 | F#4/1 E4/1 D4/2 |
        D5/1 D5/1 D5/1 G4/1 | C5/1 B4/1 B4/1 A4/1 | D5/1 D5/1 D5/1 G4/1 | C5/1 B4/1 B4/1 A4/1 |
        E5/1 E5/1 E5/1 D5/1 | C5/1 B4/1 C5/2 | A4/1 B4/.5 C5/.5 D5/1.5 G4/.5 | G4/1 A4/1 B4/2 |
        E5/1.5 E5/.5 E5/1 D5/1 | C5/1 B4/1 C5/2 | A4/1 B4/.5 C5/.5 D5/1.5 G4/.5 | G4/1 A4/1 G4/2"""),
    dict(no=39, name="荒野の果てに（Angels We Have Heard on High）", key="F", bar=4, bpm=100, mel="""
        A4/1 A4/1 A4/1 C5/1 | C5/1.5 Bb4/.5 A4/2 | A4/1 G4/1 A4/1 C5/1 | A4/1.5 G4/.5 F4/2 |
        A4/1 A4/1 A4/1 C5/1 | C5/1.5 Bb4/.5 A4/2 | A4/1 G4/1 A4/1 C5/1 | A4/1.5 G4/.5 F4/2 |
        C5/2 D5/.5 C5/.5 Bb4/.5 A4/.5 | Bb4/2 C5/.5 Bb4/.5 A4/.5 G4/.5 | A4/2 Bb4/.5 A4/.5 G4/.5 F4/.5 | G4/1.5 C4/.5 C4/2 |
        F4/1 G4/1 A4/1 Bb4/1 | A4/2 G4/2 |
        C5/2 D5/.5 C5/.5 Bb4/.5 A4/.5 | Bb4/2 C5/.5 Bb4/.5 A4/.5 G4/.5 | A4/2 Bb4/.5 A4/.5 G4/.5 F4/.5 | G4/1.5 C4/.5 C4/2 |
        F4/1 G4/1 A4/1 Bb4/1 | A4/2 G4/2 | F4/4"""),
]

PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

def midi(s):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", s)
    if not m: raise ValueError(s)
    return 12 * (int(m.group(3)) + 1) + PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]

def parse(t):
    bars = []
    for b in t["mel"].split("|"):
        notes = []
        for tok in b.split():
            p, d = tok.split("/")
            notes.append((None if p == "R" else midi(p), float(d)))
        bars.append(notes)
    pick = t.get("pickup", 0)
    for i, b in enumerate(bars):
        L = sum(d for _, d in b)
        want = pick if (i == 0 and pick) else t["bar"]
        if i == len(bars) - 1 and pick: want = t["bar"] - pick
        if abs(L - want) > 1e-6: raise ValueError(f'{t["name"]} 小節{i + 1}: {L} != {want}')
    notes, pos = [], 0.0
    for b in bars:
        for p, d in b:
            if p is not None: notes.append([pos, d, p])
            pos += d
    return notes, pos, pick

# ---------- 和音を つける ----------
CHORDS = {  # 主音からの 半音
    "I": ([0, 4, 7], 0.25), "ii": ([2, 5, 9], 0.0), "IV": ([5, 9, 0], 0.2), "V": ([7, 11, 2], 0.2),
    "vi": ([9, 0, 4], 0.05), "V/V": ([2, 6, 9], -0.15),
}

def harmonize(notes, total, t, tonic):
    bar, pick = t["bar"], t.get("pickup", 0)
    strong = t.get("strong", (0,) if bar == 3 else (0, bar // 2))
    starts = [0.0] + [pick + k * bar for k in range(int((total - pick) / bar) + 1)] if pick else [k * bar for k in range(int(total / bar) + 1)]
    starts = sorted(set(s for s in starts if s < total - 1e-6))
    segs = [(s, (starts[i + 1] if i + 1 < len(starts) else total)) for i, s in enumerate(starts)]

    def score(a, b, ch, _=True):
        pcs, prior = CHORDS[ch]
        sc, tot = 0.0, 0.0
        for (p0, d, m) in notes:
            o0, o1 = max(p0, a), min(p0 + d, b)
            if o1 <= o0: continue
            beat = (p0 + (bar - pick if pick else 0)) % bar
            on = p0 < a or (abs(beat - round(beat)) < 1e-6 and int(round(beat)) % bar in strong)
            w = (o1 - o0) * (1.6 if on else 1.0)
            r = (m - tonic) % 12
            tot += w
            if r in pcs: sc += w
            elif ch == "V" and r == 5: sc += 0.4 * w
            else: sc -= 0.7 * w
        return sc / max(tot, 1e-9), prior

    out = []
    for i, (a, b) in enumerate(segs):
        halves = [(a, b)]
        if b - a >= 4 - 1e-6:  # 4拍の 小節は 半分に わける ことも ある
            best1 = max(sum(score(a, b, c, True)) for c in CHORDS)
            if best1 < 0.75: halves = [(a, (a + b) / 2), ((a + b) / 2, b)]
        for (x, y) in halves:
            last = abs(y - total) < 1e-6
            best, bc = -9, "I"
            for c in CHORDS:
                s, prior = score(x, y, c, True)
                s += prior
                if out and out[-1][2] == c: s += 0.05
                if x == 0 and c == "I": s += 0.3
                if last: s += 3.0 if c == "I" else 0
                if s > best: best, bc = s, c
            out.append([x, y, bc])
    # おわりの まえは V に よせる
    if len(out) >= 2 and out[-2][2] not in ("V", "IV", "ii", "V/V"):
        x, y, _ = out[-2]
        if score(x, y, "V", True)[0] > 0.2: out[-2][2] = "V"
    return out

# ---------- 楽器（音を つくる） ----------
def env_adsr(n, a, d, s, r_start, r):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4)))
    rel = np.clip(1 - (t - r_start) / r, 0, 1)
    return e * rel

def celesta(f, d, v):
    L = min(d + 1.6, 3.0); n = int(L * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, tau in ((1, 1.0, 1.3), (2, 0.30, 0.55), (3, 0.12, 0.3), (4.0, 0.05, 0.15)):
        if f * ratio < 9000: y += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / tau)
    y *= np.minimum(1, t / 0.003) * np.clip(1 - (t - (L - 0.2)) / 0.2, 0, 1)
    return v * y

def epiano(f, d, v):
    L = d + 0.35; n = int(L * SR); t = np.arange(n) / SR
    idx = 1.2 * np.exp(-t / 0.35) + 0.15
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    y += 0.15 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
    return v * y * env_adsr(n, 0.004, 1.2, 0.25, d, 0.3)

def flute(f, d, v):
    L = d + 0.12; n = int(L * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    return v * y * env_adsr(n, 0.06, 0.4, 0.8, d, 0.12)

def pad(f, d, v):
    L = d + 0.6; n = int(L * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for det in (-0.0025, 0.0, 0.0025):
        for h in range(1, 7):
            if f * h < 5000: y += (1 / h ** 1.6) * np.sin(2 * np.pi * f * (1 + det) * h * t + h * det * 400)
    return v * y / 3 * env_adsr(n, 0.35, 1.0, 0.85, d, 0.55)

def bass(f, d, v):
    L = d + 0.1; n = int(L * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.3)
    return v * y * env_adsr(n, 0.006, 0.7, 0.45, d, 0.1)

def chime(f, d, v):
    L = 4.0; n = int(L * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, tau in ((1, 1.0, 2.2), (2.0, 0.5, 1.2), (3.0, 0.25, 0.8), (4.2, 0.12, 0.4), (5.4, 0.08, 0.25)):
        if f * ratio < 9000: y += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / tau)
    return v * y * np.minimum(1, t / 0.002) * np.clip(1 - (t - 3.6) / 0.4, 0, 1)

INST = {"cel": (celesta, 0.25), "ep": (epiano, -0.2), "fl": (flute, 0.1), "pad": (pad, 0.0), "bass": (bass, 0.0), "chime": (chime, 0.3)}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# ---------- ならべる ----------
def voicing(tonic, ch, prev):
    pcs = [(tonic + x) % 12 for x in CHORDS[ch][0]]
    cands = []
    for inv in range(3):
        o = pcs[inv:] + pcs[:inv]
        base = 55
        vs, cur = [], base
        for pc in o:
            m = cur + ((pc - cur) % 12)
            vs.append(m); cur = m + 1
        for sh in (-12, 0, 12):
            v = [x + sh for x in vs]
            if 52 <= v[0] and v[-1] <= 74: cands.append(v)
    if prev is None: return min(cands, key=lambda v: abs(sum(v) / 3 - 62))
    return min(cands, key=lambda v: sum(abs(a - b) for a, b in zip(v, prev)))

def arrange(t, rng):
    notes, total, pick = parse(t)
    tonic = 60 + PC[t["key"][0]] + (1 if "#" in t["key"] else -1 if t["key"].endswith("b") else 0)
    if tonic > 65: tonic -= 12
    chords = harmonize(notes, total, t, tonic)
    spb = 60.0 / t["bpm"]
    bar = t["bar"]
    pass_sec = total * spb
    n_pass = max(3, math.ceil(110 / pass_sec))
    ev = []  # (秒, 長さ秒, midi, 楽器, 強さ)
    tt = 0.0
    def add(sec, dur, m, inst, v):
        ev.append((sec + rng.normal(0, 0.004) if inst not in ("pad", "bass") else sec, dur, m, inst, v * (1 + rng.normal(0, 0.05))))
    # イントロ：主和音を 2小節
    ib = bar * 2 * spb
    v0 = voicing(tonic, "I", None)
    add(0, ib, tonic - 24, "bass", 0.32)
    for m in v0: add(0, ib, m, "pad", 0.06)
    add(0, 1, tonic + 24, "chime", 0.10)
    step = 0.5 if bar != 6 else 1
    k = 0
    for x in np.arange(0, bar * 2, step):
        add(x * spb, step * spb * 1.5, v0[[0, 1, 2, 1][k % 4]] + 12, "cel", 0.07); k += 1
    tt = ib - (pick * spb)
    prev = v0
    for ps in range(n_pass):
        last = ps == n_pass - 1
        tr = 2 if (last and n_pass >= 3) else 0
        style = "A" if ps == 0 else ("C" if last else ("B" if ps % 2 else "A2"))
        for (p0, d, m) in notes:
            sec, dur = tt + p0 * spb, d * spb * 0.95
            if last and abs(p0 + d - total) < 1e-6: dur = d * spb + bar * spb * 1.5
            mm = m + tr
            if style == "A": add(sec, dur, mm + 12, "cel", 0.30)
            elif style == "A2": add(sec, dur, mm + 12, "cel", 0.26); add(sec, dur, mm, "ep", 0.10)
            elif style == "B": add(sec, dur, mm, "fl", 0.22)
            else: add(sec, dur, mm, "fl", 0.17); add(sec, dur, mm + 12, "cel", 0.22)
        for (a, b, ch) in chords:
            if pick and a == 0 and b - a < bar: continue  # 弱起（アウフタクト）は 和音なし
            v = voicing(tonic, ch, prev); prev = v
            root = (tonic + CHORDS[ch][0][0]) % 12
            bm = 36 + ((root - 36) % 12)
            if bm > 45: bm -= 12
            sec, seg = tt + a * spb, (b - a) * spb
            fin = last and abs(b - total) < 1e-6
            if fin: seg += bar * spb * 1.5
            for m in v: add(sec, seg * 0.98, m + tr, "pad", 0.045 if style != "B" else 0.055)
            half = (b - a) / 2
            if fin or (b - a) < 2 or bar == 3:
                add(sec, seg * 0.95, bm + tr, "bass", 0.34)
            else:
                add(sec, half * spb * 0.95, bm + tr, "bass", 0.34)
                add(sec + half * spb, half * spb * 0.95, bm + 7 + tr - (12 if bm + 7 > 47 else 0), "bass", 0.28)
            # 分散和音
            if fin:
                add(sec, 3, v[0] + tr + 12, "chime", 0.06)
                continue
            if bar == 3:
                for x in (1, 2):
                    if a + x < b - 1e-6:
                        for m in v: add(sec + x * spb, 0.6 * spb, m + tr, "ep", 0.045)
            else:
                stp = 1 if bar == 6 else 0.5
                pat = [0, 1, 2, 1]
                inst, vel, sh = ("cel", 0.06, 12) if style == "B" else ("ep", 0.05, 0)
                k = 0
                for x in np.arange(a, b - 1e-6, stp):
                    add(tt + x * spb, stp * spb * 1.2, v[pat[k % 4]] + tr + sh, inst, vel); k += 1
        tt += total * spb
    end = tt + bar * spb * 1.5 + 3.5
    return ev, end

def render(ev, end):
    n = int(end * SR) + SR
    L, R = np.zeros(n), np.zeros(n)
    for (sec, dur, m, inst, v) in ev:
        fn, pan = INST[inst]
        y = fn(hz(m), max(dur, 0.05), v)
        i = max(0, int(sec * SR)); y = y[: n - i]
        L[i:i + len(y)] += y * math.cos((pan + 1) * math.pi / 4)
        R[i:i + len(y)] += y * math.sin((pan + 1) * math.pi / 4)
    return L, R

def reverb_ir(seed, sec=2.4):
    rng = np.random.default_rng(seed)
    n = int(sec * SR); t = np.arange(n) / SR
    w = rng.standard_normal(n)
    W = np.fft.rfft(w); f = np.fft.rfftfreq(n, 1 / SR)
    ir = np.zeros(n)
    for lo, hi, rt in ((0, 500, 1.9), (500, 2000, 1.6), (2000, 5000, 1.1), (5000, 9000, 0.6)):
        band = np.fft.irfft(W * ((f >= lo) & (f < hi)), n)
        ir += band * np.exp(-6.9 * t / rt)
    ir[: int(0.018 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum())

def convolve(x, h):
    N = 1 << int(math.ceil(math.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[: len(x)]

def lufs(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])

def make(t):
    rng = np.random.default_rng(t["no"])
    ev, end = arrange(t, rng)
    L, R = render(ev, end)
    wet = 0.30
    L2 = L + wet * convolve(L, reverb_ir(1)) + 0.5 * wet * convolve(R, reverb_ir(3))
    R2 = R + wet * convolve(R, reverb_ir(2)) + 0.5 * wet * convolve(L, reverb_ir(4))
    st = np.stack([L2, R2], 1)
    nz = np.where(np.abs(st).max(1) > 1e-4)[0]
    st = st[: nz[-1] + int(0.3 * SR)]
    fo = int(2.0 * SR); st[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    st /= np.abs(st).max() / 0.5
    tmp = f"/tmp/df_xmas_{t['no']}.wav"
    write_wav(tmp, st)
    g = 10 ** ((TARGET_LUFS - lufs(tmp)) / 20)
    g = min(g, 0.89 / np.abs(st).max())
    write_wav(tmp, st * g)
    out = os.path.join(OUT, f"{t['no']:02d}.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100", "-ac", "2", out], check=True)
    os.remove(tmp)
    print(f"{out}  {t['name']}  {len(st) / SR:.0f}びょう  {lufs(out):.1f} LUFS")

def write_wav(path, st):
    import wave
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if __name__ == "__main__":
    only = set(int(a) for a in sys.argv[2:])
    for t in TUNES:
        if not only or t["no"] in only: make(t)
