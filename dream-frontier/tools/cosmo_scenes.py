# コスモクルーズ／ほしのたまご 100シーン まとめ
# 各シーン：(name, pal, planet, [(who, text)×6])  gag：index%20 ではなく index ごとに固定
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cosmo_scenes_r0 import R0
from cosmo_scenes_r1 import R1
from cosmo_scenes_r2 import R2
from cosmo_scenes_r3 import R3
from cosmo_scenes_r4 import R4

KINDS = ["slalom","ring","nebula","comet","dogfight","trench","gates","wormhole","blackhole","junkyard",
         "whales","candy","lava","iceCanyon","bazaar","meteors","parade","station","sun","garden"]
GAGS = ["duck","boot","ring","cactus","donut","icecream","trophy","hat","umbrella","fish","iceCube","toast","balloons","clock","mailbox","teapot","cheese","kite","sock","cupcake",
        "gift","bathtub","pizza","melon","telescope"]
# index → gag（r0 は 0〜19 まで duck から。r1 以降は 25 ごとに循環）
def gag_of(i):
    return GAGS[i % 25]
# 3ばんめの せりふで ふれる ことば（gag ごと）
KW = {
 "duck":["アヒル"],"boot":["ながぐつ"],"ring":["うきわ"],"cactus":["サボテン"],"donut":["ドーナツ"],
 "icecream":["アイス"],"trophy":["トロフィー"],"hat":["ぼうし"],"umbrella":["かさ"],"fish":["おさかな","さかな"],
 "iceCube":["こおり","かき氷"],"toast":["パン","トースト"],"balloons":["ふうせん"],"clock":["とけい"],"mailbox":["ポスト"],
 "teapot":["ポット","きゅうす"],"cheese":["チーズ"],"kite":["たこ"],"sock":["くつした"],"cupcake":["カップケーキ"],
 "gift":["プレゼント","おくりもの"],"bathtub":["バスタブ"],"pizza":["ピザ"],"melon":["メロン"],"telescope":["ぼうえんきょう"],
}
SCENES = R0 + R1 + R2 + R3 + R4

# ---- シーンの あいだ・はじまり・おわり・ぶつかった ときの せりふ（id は cs3_x_<なまえ>）----
EXTRA = {
 "ci0": ("gf", "コスモクルーズへ ようこそ！ これから さんぷんかん、うちゅうの たびへ ごあんない します。"),
 "ci1": ("po", "あんない ロボの ポンコと、にもつ ロボの ドスコが ごいっしょ します。 どうぞ よろしく！"),
 "ci2": ("do", "しっかり つかまって いろ。 ふねが ゆれるぞ。"),
 "ei0": ("cm", "こちら キャプテン・ポッド。 この たまごは あたらしい ほしを うむ「ほしのたまご」だ。 ごふんかんで、ぶじに とどけて くれ！"),
 "ei1": ("po", "おまかせ ください。 たまごは わたくしが だいじに かかえます。"),
 "ei2": ("do", "おまえが かかえると おとしそうだ。 おれが もつ。"),
 "w0": ("po", "つぎの ばしょへ ワープ いたします。 おくちを とじて ください。"),
 "w1": ("do", "ワープだ。 しっかり つかまれ。"),
 "w2": ("po", "ワープの じかんで ございます。 しんこきゅうを。"),
 "w3": ("do", "つぎ いくぞ。 かくごを しろ。"),
 "w4": ("po", "ひかりの はやさで まいります。 すぐに つきます。"),
 "w5": ("do", "うるさい。 いくぞ。"),
 "co0": ("gf", "まもなく とうちゃく です。 コスモクルーズ、ごじょうせん ありがとうございました。"),
 "co1": ("po", "またの おこしを、こころより おまちして おります。"),
 "co2": ("do", "もう こなくて いい。 つかれた。"),
 "eo0": ("po", "あれっ！ たまごが ゆれて おります！"),
 "eo1": ("do", "われるぞ。 つかまれ。"),
 "eo2": ("pi", "ぴこっ！ ぴこぴこ！"),
 "eo3": ("cm", "ぶじに とどいた。 ぎんがに あたらしい ほしが うまれたぞ。 ありがとう、みんな！"),
 "eo4": ("po", "ごじょうせん ありがとう ございました。"),
 "h0": ("po", "ひえええっ！"),
 "h1": ("do", "いてっ！ ちゃんと よけろ！"),
 "h2": ("po", "ぶつかりました！ ぶつかりました！"),
 "h3": ("do", "おちつけ。 かすった だけだ。"),
}

# ---- すきまの おしゃべり（シーンの せりふが おわった あとの 「ポンコ→ドスコ」の 2ことの やりとり。 id は cs3_x_i<番号2けた>a / b）----
IDLE = [
 ("ところで ドスコさま、わたくしの ボディの つやは、いかが でしょう？", "いつも ぴかぴかだ。 うるさい ぐらいだ。"),
 ("ドスコさま、わたくし なんだか しんぱいで ございます。", "いつもの ことだ。 きに するな。"),
 ("ふねの なかは しずかで ございますね。", "おまえが しゃべらなければ な。"),
 ("もし ふねが こわれたら、どう いたしましょう？", "おれが なおす。 おまえは なにも さわるな。"),
 ("わたくし、さっき ねじが ひとつ ゆるんだ きが いたします。", "それは あたまの ねじだ。 もとからだ。"),
 ("ドスコさま、うちゅうって ひろい もので ございますね。", "いまさらか。 さいしょから ひろい。"),
 ("ぎんがの はてまで いったら、なにが ございましょう？", "つぎの ぎんがだ。 たぶん。"),
 ("ドスコさまは、こわく ございませんか？", "こわい。 おまえの しんぱいが。"),
 ("ひとつ おなぐさみに、なぞなぞを いかが でしょう？", "やらん。 まえを むけ。"),
 ("ドスコさま、いま わたくしを ほめて くださいました？", "ほめて ない。 ぜんぜん ほめて ない。"),
 ("ごらんください、ほしが きらきら して おります。", "さっきから ずっとだ。 すこし だまれ。"),
 ("わたくし、ロボなのに、ちょっと ねむく なって まいりました。", "ロボは ねない。 おきろ。"),
 ("ふねの おんど、ちょうど よろしゅう ございます。", "それは ふねの おんどじゃ ない。 おまえの ねつだ。"),
 ("ドスコさま、おひるごはんは なにに いたしましょう？", "ロボは たべん。 なんど いえば わかる。"),
 ("もしかして、わたくしたち、まいごでは ございませんか？", "ちがう。 ちゃんと みちは ある。 たぶん。"),
 ("ドスコさま、わたくし、ひとつ おねがいが ございます。", "きかんぞ。 だいたい わかる。 しんぱいするな。"),
]
for _i, (_a, _b) in enumerate(IDLE):
    EXTRA["i%02da" % _i] = ("po", _a); EXTRA["i%02db" % _i] = ("do", _b)

def check():
    errs = []
    if len(SCENES) != 100: errs.append("count %d" % len(SCENES))
    names = set()
    for i, (nm, pal, pl, ls) in enumerate(SCENES):
        if nm in names: errs.append("dup name %d %s" % (i, nm))
        names.add(nm)
        if len(ls) != 6: errs.append("lines %d: %d" % (i, len(ls)))
        if not (0 <= pal <= 11): errs.append("pal %d" % i)
        if not (-1 <= pl <= 11): errs.append("pl %d" % i)
        for j, (w, t) in enumerate(ls):
            if w not in ("po","do","pi","cm"): errs.append("who %d.%d %s" % (i, j, w))
            if re.search(r"[A-Za-z0-9…]", t): errs.append("latin %d.%d %s" % (i, j, t))
            if re.search(r"[一-鿿]", t): errs.append("kanji %d.%d %s" % (i, j, t))
            if len(t) > 60: errs.append("long %d.%d %d" % (i, j, len(t)))
        g = gag_of(i)
        if not any(k in ls[2][1] for k in KW[g]):
            errs.append("gag-miss %d %s: %s" % (i, g, ls[2][1]))
    for k, (w, t) in EXTRA.items():
        if w not in ("po","do","pi","cm","gf"): errs.append("who x %s" % k)
        if re.search(r"[A-Za-z0-9…]", t) or re.search(r"[\u4e00-\u9fff]", t): errs.append("chars x %s" % k)
    return errs

if __name__ == "__main__":
    e = check()
    print("scenes", len(SCENES), "errors", len(e))
    for x in e[:80]: print(" ", x)
    tot = sum(len(t) for s in SCENES for (_, t) in s[3])
    print("chars", tot)
