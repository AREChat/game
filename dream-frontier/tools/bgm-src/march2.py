# オリジナル曲「ジャングル・ジープ」（ホ短調 → ト長調 → ホ短調、4分の4・138）。既存の 映画音楽の メロディには 似せていない
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arr import *
T = dict(tpt=Track(0, 56, 98, 74, 55), hrn=Track(1, 60, 94, 50, 60), tbn=Track(2, 57, 92, 58, 50), tuba=Track(3, 58, 92, 64, 45),
         strg=Track(4, 48, 88, 64, 65), stac=Track(5, 48, 92, 80, 50), timp=Track(6, 47, 96, 64, 50), xyl=Track(7, 13, 84, 44, 45),
         drum=Track(9, 0, 88, 64, 40), mar=Track(10, 12, 80, 90, 45), fl=Track(11, 72, 80, 70, 55))
A = [[("E4",.5),("E4",.5),("G4",.5),("E4",.5),("B4",1),("A4",1)], [("G4",.5),("F#4",.5),("E4",.5),("F#4",.5),("G4",2)],
     [("A4",.5),("A4",.5),("C5",.5),("A4",.5),("E5",1),("D5",1)], [("C5",.5),("B4",.5),("A4",.5),("B4",.5),("B4",2)],
     [("E5",1),("D5",.5),("C5",.5),("B4",1),("A4",1)], [("G4",1),("A4",.5),("B4",.5),("E4",2)],
     [("C5",1),("B4",.5),("A4",.5),("G4",1),("F#4",1)], [("E4",3),("r",1)]]
PA = ["Em", "Em", "Am", ["Am","B7"], ["C","Am"], "Em", ["Am","B7"], "Em"]
B = [[("G4",1),("B4",1),("D5",1.5),("B4",.5)], [("C5",1),("E5",1),("D5",2)], [("B4",1),("G4",1),("A4",1.5),("B4",.5)], [("C5",.5),("B4",.5),("A4",1),("D4",2)],
     [("G4",1),("B4",1),("D5",1.5),("E5",.5)], [("F#5",1),("E5",1),("D5",2)], [("E5",1),("C5",1),("A4",1),("B4",1)], [("B4",3),("r",1)]]
PB = ["G", ["C","G"], ["G","Em"], ["Am","D"], "G", "D", ["C","Am"], "B7"]
BAR = 4 * Q; t = 0
# イントロ：タムと マリンバの きざみ
drums(T, t, 4, 70, style="jungle", crash_first=False); harm(T, t, ["Em"] * 4, 66, ost="mar", ost_pat=(0, 1, 0, 2, 0, 1, 2, 1))
t += 4 * BAR
# A：シロフォン＋ フルート（ピッコロ）
mel(T["xyl"], t, A, 92, legato=.5); mel(T["fl"], t, A, 76, oct=1); harm(T, t, PA, 66, ost="mar", bass="tuba", ost_pat=(0, 1, 0, 2, 0, 1, 2, 1)); drums(T, t, 8, 74, style="jungle")
t += 8 * BAR
# A：トランペット
mel(T["tpt"], t, A, 100); mel(T["xyl"], t, A, 78, oct=1, legato=.5); harm(T, t, PA, 76, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 8, 82, style="jungle")
t += 8 * BAR
# B：ト長調（ホルン＋ 弦）
mel(T["hrn"], t, B, 94); mel(T["strg"], t, B, 84, oct=1, legato=.98); harm(T, t, PB, 70, ost="stac", bass="tuba", brass="tbn"); drums(T, t, 8, 78, style="march")
t += 8 * BAR
# つなぎ：太鼓の かけあい
drums(T, t, 4, 84, style="jungle")
for i in range(4): T["timp"].note(t + i * BAR, Q, "E2", 80); T["timp"].note(t + i * BAR + 2 * Q + Q // 2, Q // 2, "B1", 74)
harm(T, t, ["Em", "Em", "C", "B7"], 62, ost="mar", ost_pat=(0, 1, 0, 2, 0, 1, 2, 1))
t += 4 * BAR
# A：ぜんぶ
mel(T["tpt"], t, A, 104); mel(T["hrn"], t, A, 94, oct=-1); mel(T["xyl"], t, A, 80, oct=1, legato=.5)
harm(T, t, PA, 80, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 8, 86, style="jungle")
t += 8 * BAR
# B：トランペットで 大きく
mel(T["tpt"], t, B, 104); mel(T["strg"], t, B, 88, oct=1, legato=.98); harm(T, t, PB, 80, ost="stac", bass="tuba", brass="hrn"); drums(T, t, 8, 86, style="march")
t += 8 * BAR
# A：さいご
mel(T["tpt"], t, A[:7], 104); mel(T["xyl"], t, A[:7], 82, oct=1, legato=.5); harm(T, t, PA[:7], 82, ost="stac", bass="tuba", brass="tbn", pad="strg"); drums(T, t, 7, 88, style="jungle")
t += 7 * BAR
for tr, ps, v in (("tpt", ["E4","B4","E5"], 104), ("hrn", ["G4","B4"], 96), ("tbn", ["E3","B3"], 96), ("strg", ["E3","G3","B3","E4"], 90)):
    [T[tr].note(t, BAR * 2, p, v) for p in ps]
T["tuba"].note(t, BAR * 2, "E1", 96); T["drum"].note(t, BAR, 49, 96); T["drum"].note(t, Q, 36, 100); T["timp"].note(t, Q, "E2", 96)
write(sys.argv[1], list(T.values()), bpm=float(sys.argv[2]) if len(sys.argv) > 2 else 138, ts=(4, 4))
print("bars", t // BAR + 2)
