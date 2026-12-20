#!/usr/bin/env python3
"""AREBuild：ChatGPT の 設定画シート（白背景・複数の むき）→ 透明 PNG（むき べつ）／ブロック絵 → タイル行 に 切りだす。
使い方: python3 tools/py/g17_slice_sprites.py <シートの ある フォルダ> game17/sprites
  入力: hero.png slime.png slime_green.png slime_king.png fire.png bloc.png（中身が PNG で、SVG に 包まれていれば 自動で ほどく）
  出力: hero_f/s/b.png slime*_f/s/b.png torch_f.png tiles.png
"""
import sys, re, base64, io, os
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

src, dst = sys.argv[1], sys.argv[2]
OUT_H = 512

def load(name):
    p = os.path.join(src, name); raw = open(p, "rb").read()
    if raw[:5] == b"<?xml" or raw[:4] == b"<svg":
        m = re.search(rb'href="data:image/png;base64,([^"]+)"', raw); raw = base64.b64decode(m.group(1))
    return Image.open(io.BytesIO(raw)).convert("RGB")

def matte(im):
    """白い 背景を はがして RGBA に。ふちから つながる まっ白だけを 背景に する（なかの 白い ハイライトは のこす）"""
    a = np.asarray(im).astype(np.float32); mn = a.min(axis=2)
    near = mn >= 236
    lab, n = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # ふちの 2px：白との まざりぐあいから 半透明に して、白い ふちどりを とる
    band = ndi.binary_dilation(bg, iterations=3) & ~bg
    alpha = np.where(bg, 0.0, 1.0)
    w = np.clip((mn - 196) / (254 - 196), 0, 1)
    alpha = np.where(band, np.minimum(1.0, 1.0 - w * 0.95), alpha)
    alpha = np.clip(alpha, 0, 1)
    c = a.copy()
    k = np.maximum(alpha, 0.12)[..., None]
    c = np.where(band[..., None], np.clip((a - (1 - alpha[..., None]) * 255) / k, 0, 255), a)
    out = np.dstack([c, alpha * 255]).astype(np.uint8)
    return out

def split_views(rgba, n_expect):
    al = rgba[..., 3] > 20
    for wd in (61, 41, 25, 15, 9):   # よこに ひろげて 同じ むきの パーツを つなぐ。ひろげすぎて 隣の むきと くっついたら せまく する
        lab, n = ndi.label(ndi.binary_dilation(al, structure=np.ones((1, wd))))
        boxes = []
        for i in range(1, n + 1):
            ys, xs = np.where((lab == i) & al)
            if len(xs) < 2000: continue
            boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        boxes.sort()
        if len(boxes) == n_expect: return boxes
    raise AssertionError((len(boxes), n_expect, boxes))

def save_views(rgba, boxes, base, use):
    use_boxes = [boxes[i] for i in use]
    H = max(b[3] - b[1] for b in use_boxes); sc = OUT_H / H
    for suf, i in zip("fsb", use):
        x0, y0, x1, y1 = boxes[i]; h = y1 - y0
        pad = 4
        cv = np.zeros((H + pad, (x1 - x0) + pad * 2, 4), np.uint8)
        cv[H + pad - h: H + pad, pad: pad + (x1 - x0)] = rgba[y0:y1, x0:x1]
        im = Image.fromarray(cv, "RGBA"); im = im.resize((max(1, round(im.width * sc)), round((H + pad) * sc)), Image.LANCZOS)
        fn = os.path.join(dst, f"{base}_{suf}.png"); im.save(fn, optimize=True); print(fn, im.size, os.path.getsize(fn) // 1024, "KB")

os.makedirs(dst, exist_ok=True)
for base, nv in (("hero", 3), ("slime", 4), ("slime_green", 4), ("slime_king", 4)):
    r = matte(load(base + ".png")); b = split_views(r, nv); save_views(r, b, base, (0, 1, 2))   # 4まい目（ななめ上）は つかわない
r = matte(load("fire.png")); b = split_views(r, 3)
x0, y0, x1, y1 = b[0]; im = Image.fromarray(r[y0:y1, x0:x1], "RGBA"); sc = OUT_H / im.height; im = im.resize((round(im.width * sc), OUT_H), Image.LANCZOS); im.save(os.path.join(dst, "torch_f.png"), optimize=True); print("torch", im.size)

# ブロック：4×2 → よこ いっぽんの 8タイル（くさ上・くさ横・つち・いし・もくざい・レンガ・ぷるぷる・ガラス）
bl = load("bloc.png"); W, H = bl.size; T = 128; row = Image.new("RGBA", (T * 8, T))
for i in range(8):
    c, rr = i % 4, i // 4
    tile = bl.crop((round(c * W / 4), round(rr * H / 2), round((c + 1) * W / 4), round((rr + 1) * H / 2))).resize((T, T), Image.LANCZOS).convert("RGBA")
    if i == 7:   # ガラス：中は すけて、わくと ひかりの すじは しっかり
        a = np.asarray(tile).copy(); yy, xx = np.mgrid[0:T, 0:T]; rim = (xx < 9) | (yy < 9) | (xx > T - 10) | (yy > T - 10)
        lum = a[..., :3].min(axis=2); streak = lum > 232
        a[..., 3] = np.where(rim, 245, np.where(streak, 225, 150)); tile = Image.fromarray(a, "RGBA")
    row.paste(tile, (i * T, 0))
fn = os.path.join(dst, "tiles.png"); row.save(fn, optimize=True); print(fn, row.size, os.path.getsize(fn) // 1024, "KB")
