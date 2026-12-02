#!/usr/bin/env python3
# コスモクルーズの 絵（緑の せなか つき）を ぬきとって、ゲームで つかう 形（webp・すきとおり）に する道具。
#   使いかた：python3 tools/cut-cosmo-images.py <cosmo2_*.webp が はいった フォルダ>
#   キャラ（captain / soldier / zelba / pico / crew）は 前・右・左・後ろの 4方向に きりわけ、img/chara/ に。
#   わくせい・たまご・ふね・きちは img/chara/<名前>_f.webp（1まいだけの 絵）、スタンプは img/prop/ に（3つ ならんだ ものは 1つずつに わける）。カードは 背景つきの まま img/bld/ に。
import sys, os, numpy as np
from PIL import Image
SRC = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, "..", "img")

def key(path):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)                          # みどりの つよさ
    al = np.clip(1.0 - (d - 30.0) / 130.0, 0, 1)      # 30 いかは そのまま、160 いじょうは すきとおる
    spill = (d > 0) & (al < 1.0)
    g2 = np.where(spill, np.maximum(r, b), g)         # ふちの 緑かぶりを けす
    out = np.dstack([r, g2, b, al * 255.0]).clip(0, 255).astype(np.uint8)
    m = out[..., 3] > 8
    er = m.copy(); er[1:] &= m[:-1]; er[:-1] &= m[1:]; er[:, 1:] &= m[:, :-1]; er[:, :-1] &= m[:, 1:]
    out[..., 3] = np.where(er, out[..., 3], np.minimum(out[..., 3], 60))   # ふちを 1pxだけ けずる
    return Image.fromarray(out, "RGBA")

def bbox(im, th=10):
    al = np.asarray(im)[..., 3]; ys, xs = np.where(al > th)
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
def trim(im, pad=2):
    x0, y0, x1, y1 = bbox(im); return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
def segments(im, minw):
    cols = (np.asarray(im)[..., 3] > 10).sum(axis=0) > 0; segs = []; i = 0
    while i < len(cols):
        if cols[i]:
            j = i
            while j < len(cols) and cols[j]: j += 1
            segs.append([i, j]); i = j
        else: i += 1
    return [s for s in segs if s[1] - s[0] > minw]
def splitN(im, n):
    segs = segments(im, im.width * 0.04)
    while len(segs) > n:   # いちばん ちいさい かたまりを となりに くっつける
        k = min(range(len(segs)), key=lambda q: segs[q][1] - segs[q][0]); m = k - 1 if k > 0 else 1
        segs[m] = [min(segs[m][0], segs[k][0]), max(segs[m][1], segs[k][1])]; del segs[k]
    if len(segs) != n:
        w = im.width // n; segs = [[q * w, (q + 1) * w] for q in range(n)]
    return [trim(im.crop((s[0], 0, s[1], im.height))) for s in segs]
def save(im, path, h=None, q=84):
    if h and im.height != h: im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path, "WEBP", quality=q, method=6); return im.size

# キャラ：4方向（おなじ 縮尺で そろえる）
for src, name in (("cosmo2_captain", "cos_captain"), ("cosmo2_soldier", "cos_soldier"), ("cosmo2_zelba", "cos_zelba"), ("cosmo2_pico", "cos_pico"), ("cosmo2_crew", "cos_bot")):
    views = splitN(key(os.path.join(SRC, src + ".webp")), 4); tall = max(v.height for v in views); sc = 256.0 / tall
    for v, k in zip(views, "frlb"):
        v2 = v.resize((max(1, round(v.width * sc)), max(1, round(v.height * sc))), Image.LANCZOS); print(name, k, save(v2, os.path.join(IMG, "chara", name + "_" + k + ".webp")))
# 3つ ならんだ もの（わくせい・たまご）：ひかりが となりに にじんで いても、つながった かたまり（ふくらませて つなぐ）ごとに わける
def blobs(im, n, grow=6):
    from scipy import ndimage as ndi
    al = np.asarray(im)[..., 3] > 10; lab, k = ndi.label(ndi.binary_dilation(al, iterations=grow))
    area = ndi.sum(al, lab, range(1, k + 1)); top = sorted(np.argsort(area)[::-1][:n]); top.sort(key=lambda q: ndi.center_of_mass(lab == q + 1)[1])
    out = []
    for q in top:
        m = (lab == q + 1); arr = np.asarray(im).copy(); arr[..., 3] = np.where(m, arr[..., 3], 0); out.append(trim(Image.fromarray(arr, "RGBA")))
    return out
for src, base in (("cosmo2_planets", "cos_planet"), ("cosmo2_egg", "cos_egg")):
    parts = blobs(key(os.path.join(SRC, src + ".webp")), 3)
    for q, p in enumerate(parts): print(base + "abc"[q], save(p, os.path.join(IMG, "chara", base + "_" + "abc"[q] + "_f.webp"), 320))   # 1まいだけの 絵（どの 向きからも おなじ）
# 1つだけ の もの
for src, name, h in (("cosmo2_starship", "cos_starship", 320), ("cosmo2_shuttle", "cos_shuttle", 320), ("cosmo2_dart", "cos_dart", 256), ("cosmo2_ironcrown", "cos_ironcrown", 384), ("cosmo2_base", "cos_base", 512), ("cosmo2_stamp", "cos_stamp", 192)):
    print(name, save(trim(key(os.path.join(SRC, src + ".webp"))), os.path.join(IMG, "chara" if name != "cos_stamp" else "prop", name + ("_f" if name != "cos_stamp" else "") + ".webp"), h))
# カード（せなかの ない そのまま の 絵）
im = Image.open(os.path.join(SRC, "cosmo2_card.webp")).convert("RGB"); im = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
os.makedirs(os.path.join(IMG, "bld"), exist_ok=True); im.save(os.path.join(IMG, "bld", "cos_card.webp"), "WEBP", quality=82, method=6); print("cos_card", im.size)
