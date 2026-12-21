# オリジナル曲「いせきの たんけん マーチ」（ニ短調 → ヘ長調 → ニ短調、4分の4・120）。既存の 映画音楽の メロディには 似せていない
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arr import *
T = dict(tpt=Track(0, 56, 100, 70, 60), hrn=Track(1, 60, 96, 52, 62), tbn=Track(2, 57, 94, 58, 55), tuba=Track(3, 58, 90, 64, 50),
         strg=Track(4, 48, 88, 64, 70), stac=Track(5, 48, 92, 76, 55), timp=Track(6, 47, 100, 64, 55), xyl=Track(7, 13, 70, 84, 50),
         drum=Track(9, 48, 90, 64, 45), cel=Track(10, 8, 70, 40, 60))
A = [[("D4",1.5),("A4",.5),("A4",2)], [("Bb4",.5),("A4",.5),("G4",.5),("F4",.5),("E4",2)], [("F4",1),("G4",1),("A4",1),("D5",1)], [("C5",3),("r",1)],
     [("Bb4",1.5),("A4",.5),("G4",1),("F4",1)], [("E4",.5),("F4",.5),("G4",1),("A4",2)], [("D5",1),("C5",1),("Bb4",1),("E4",1)], [("D4",3),("r",1)]]
PA = ["Dm", ["Gm","A"], "Dm", "C", "Gm", "A7", ["Bb","A"], "Dm"]
B = [[("A4",1),("C5",1),("F5",1.5),("E5",.5)], [("D5",1),("C5",1),("A4",2)], [("Bb4",1),("D5",1),("G5",1.5),("F5",.5)], [("E5",1),("C5",1),("C5",2)],
     [("D5",1.5),("E5",.5),("F5",1),("D5",1)], [("C5",1),("A4",1),("G4",2)], [("A4",1),("Bb4",1),("C5",1),("E5",1)], [("F5",3),("r",1)]]
PB = ["F", ["Bb","F"], "Gm", "C", "Bb", ["F","C"], ["F","C7"], "F"]
BAR = 4 * Q; t = 0
# イントロ：ティンパニと 弦の きざみ
for i in range(4):
    T["timp"].note(t + i * BAR, Q, "D2", 84 + 4 * i); T["timp"].note(t + i * BAR + 2 * Q, Q // 2, "A1", 76); T["timp"].note(t + i * BAR + 3 * Q, Q // 2, "D2", 80)
harm(T, t, ["Dm", "Dm", "Gm", "A"], 70, ost="stac", bass="tuba")
t += 4 * BAR
# A：ホルン（しずかめ）
mel(T["hrn"], t, A, 88); harm(T, t, PA, 66, ost="stac", bass="tuba", pad="strg"); drums(T, t, 8, 62)
t += 8 * BAR
# A：トランペット（大きく）＋ シロフォン
mel(T["tpt"], t, A, 100); mel(T["xyl"], t, A, 70, oct=1, legato=.5); harm(T, t, PA, 76, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 8, 76)
for i in range(8): T["timp"].note(t + i * BAR, Q, "D2" if PA[i] in ("Dm", "Gm") else "A1", 80)
t += 8 * BAR
# B：ヘ長調で 明るく（弦の うた＋ ホルン）
mel(T["strg"], t, B, 96, legato=.98); mel(T["hrn"], t, B, 86); harm(T, t, PB, 68, ost="stac", bass="tuba", brass="tbn"); drums(T, t, 8, 70)
t += 8 * BAR
# A：ぜんぶ
mel(T["tpt"], t, A, 104); mel(T["hrn"], t, A, 92, oct=-1); harm(T, t, PA, 80, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 8, 82)
for i in range(8): T["timp"].note(t + i * BAR, Q, "D2", 84)
t += 8 * BAR
# つなぎ：太鼓だけ → もりあがり
drums(T, t, 3, 74); 
for i in range(4): T["timp"].note(t + 3 * BAR + i * Q, Q, "A1", 70 + 8 * i)
harm(T, t, ["Gm", "Gm", "A", "A7"], 64, ost="stac", bass="tuba")
t += 4 * BAR
# B：トランペットで 大きく
mel(T["tpt"], t, B, 104); mel(T["strg"], t, B, 90, oct=1, legato=.98); harm(T, t, PB, 80, ost="stac", bass="tuba", brass="hrn"); drums(T, t, 8, 84)
t += 8 * BAR
# A：さいご（ゆっくり おわる）
mel(T["tpt"], t, A[:7], 104); mel(T["hrn"], t, A[:7], 94, oct=-1); harm(T, t, PA[:7], 82, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 7, 84)
t += 7 * BAR
for tr, ps, v in (("tpt", ["D4","A4","D5"], 104), ("hrn", ["F4","A4"], 96), ("tbn", ["D3","A3"], 96), ("strg", ["D3","F3","A3","D4"], 90)):
    [T[tr].note(t, BAR * 2, p, v) for p in ps]
T["tuba"].note(t, BAR * 2, "D1", 96); T["drum"].note(t, BAR, 49, 96); T["drum"].note(t, Q, 36, 100)
for j in range(8): T["timp"].note(t + j * Q // 4, Q // 4, "D2", 70 + 3 * j)
write(sys.argv[1], list(T.values()), bpm=float(sys.argv[2]) if len(sys.argv) > 2 else 120, ts=(4, 4))
print("bars", t // BAR + 2)
