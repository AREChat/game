# SVG（2Dの絵）→ 3D にする 無料ツール 調査メモ

調べた日: 2026-11-30 ／ 目的: ゲーム用の SVG 絵を、立体（3D）にしたい。お金をかけず、できれば ブラウザだけで。

## まず 結論（迷ったらこれ）

| やりたいこと | おすすめ | 理由 |
|---|---|---|
| **SVGを そのまま 立体に（かたちは かえない）** | ① 3D AI Studio の「SVG to 3D」 または ② このフォルダの `svg_to_3d.py` | 押し出し（AIなし）。無料・登録なし・ブラウザの中だけで処理。ふちの丸み（ベベル）も つけられる |
| **絵から「それらしい 立体」を AI に つくらせたい** | Tripo AI / Meshy の 無料枠（まず1〜2枚ためす） | 見えない裏がわも AI が 想像して つくる。無料は 月に 10〜15回 くらいまで |
| **自分の PC で 回数ぎりなし** | TripoSR（軽い）/ Stable Fast 3D（軽い）/ TRELLIS.2・Hunyuan3D（きれい・大きいGPU が必要） | 無料・ローカル。ただし GPU（グラボ）と 設定が いる |

> かんたんな ゲーム絵（星・ハート・ロゴ・ボタン）は **押し出し** が いちばん きれいで 速い。
> キャラ・生き物・小物のような「奥ゆきが あるもの」は **AI（画像→3D）** が 向いています。

## 比較表

| ツール | 方式 | 無料の範囲 | 出力 | 登録 | 向き・ちゅうい |
|---|---|---|---|---|---|
| 3D AI Studio「SVG to 3D」 | 押し出し（AIなし） | 無料・回数なし・5MBまで | GLB / PNG | 不要 | 厚み1〜250・ベベル調整。重なる図形は先に 1つに まとめる。細い線画は 立体にすると 弱い |
| Vecto3d（OSS） | 押し出し | 無料 | STL / OBJ など | 不要 | 3Dプリント向け。ブラウザ |
| **このフォルダ `svg_to_3d.py`** | 押し出し（Python） | 無料・ローカル | GLB / OBJ | 不要 | 色（fill）を そのまま 使う。穴あき（ドーナツ）対応。ゲームに そのまま 入れやすい |
| Tripo AI | AI（画像→3D） | 月200クレジット／ダウンロード月15回（H2.5）。無料は 非商用 | GLB / FBX / OBJ / STL | 要 | 速い。商用は 有料プラン |
| Meshy | AI（画像→3D） | 月100クレジット／ダウンロード月10回（Meshy 6 Lite） | GLB / OBJ / FBX / USDZ / STL | 要 | 新しいモデルの ダウンロードは 有料 |
| TripoSR | AI・ローカル | 無料（MIT） | OBJ（GLBも可） | 不要 | VRAM 約6GB か CPU。かたちは 単純。裏がわは 合わないことも |
| Stable Fast 3D | AI・ローカル | 無料（年商$1M未満の組織まで） | GLB（UV・材質つき） | HuggingFace 承認 | VRAM 約6GB。ポリゴンの 整理が 必要なことが 多い |
| TRELLIS.2 | AI・ローカル | 無料（MIT） | GLB（PBR材質） | 不要 | NVIDIA 24GB 以上。きれい。小さな穴が できることも |
| Hunyuan3D-2.1 | AI・ローカル | 無料 | OBJ / GLB | 不要 | VRAM 10〜29GB。ライセンスが EU・英国・韓国を 除く（ちゅうい） |

※ 無料枠の 数字は 変わります。使う前に 各サイトの 最新の 表示を 見てください。

## 手順

### A. ブラウザだけ（いちばん かんたん）
1. SVG を 用意（図形は 「パス」に 変換。重なる図形は 先に 結合。細い線は 太くする）。
2. 「SVG to 3D」（下のリンク）を ひらいて SVG を ドラッグ。5MB まで。
3. 厚み・ベベル・材質を 調整 → **GLB** で 書き出し。
4. ゲーム（three.js など）では GLB を 読み込むだけ。

### B. このフォルダの サンプルを 動かす（PC に Python が あれば）
```bash
pip install trimesh shapely svgpathtools mapbox_earcut numpy
python3 svg_to_3d.py sample.svg sample.glb --depth 0.15   # 厚み 0.15
python3 svg_to_3d.py my.svg my.obj --depth 0.3 --scale 0.01
```
- `sample.svg` → `sample.glb` / `sample.obj`（変換ずみ。穴あき・色つき・閉じた立体＝3Dプリントも できる形）
- 見た目の確認: `sample-preview.png`（簡易プレビュー）。実際は Blender や https://gltf-viewer.donmccurdy.com/ に GLB を ドラッグ。
- つかえる図形: `path`（M L C Q A Z）、`rect`、`circle`、`ellipse`、`polygon`。`fill` の色を 引きつぐ。`evenodd` の 穴は 内側の 輪が 穴に なる。
- うまく いかない時: 文字（text）は 先に 「パスに変換」。グラデは 単色に なる。

### C. AI（画像→3D）を 使う
1. SVG を **PNG（背景 透明・正面・影なし・1024px くらい）** に 書き出す。
2. Tripo AI か Meshy に アップロード → 「Image to 3D」。
3. できた 立体を GLB で 保存。形が 変なら、同じ絵の「ななめ前」版を 作って もう一度。
4. ゲーム用に 軽くする（ポリゴン 数千〜1万 以下）→ Blender の Decimate など。

## ChatGPT に 貼りつける プロンプト（コピペ用）

**① SVG を 押し出しの 3D（three.js）に してもらう**
```
あなたは three.js の 専門家です。次の SVG を、SVGLoader と ExtrudeGeometry で 立体にする
単一の HTML ファイルを 書いてください。条件:
- 外部ファイルなし（three.js は cdnjs の r160 以降を 使う）
- fill の色を そのまま 材質の色に する。穴あき（evenodd）も 正しく 抜く
- 厚み depth と ベベルの 大きさを スライダーで 変えられる。マウスで 回転・ズーム
- 「GLBで 保存」ボタン（GLTFExporter）を つける
- スマホでも 動く（タッチ操作）
SVG:
<ここに SVG を 貼る>
```

**② 画像→3D AI 用に「絵」を 整えてもらう（指示文づくり）**
```
次の絵（キャラクター）を、画像→3D の AI（Tripo / Meshy）で きれいに 立体化したい。
AI に 渡す 画像の 条件（背景・向き・影・ポーズ・色数・解像度）と、
生成後に 直すべき 点（裏がわ・足元・ポリゴン数）を、チェックリストで 教えてください。
絵の 説明: <ここに 説明を 書く>
```

**③ Blender で 自動変換する Python を 書いてもらう**
```
Blender 4.x の Python（bpy）で、フォルダ内の すべての SVG を 読み込み、
カーブを メッシュに 変換して 厚み 0.2 で 押し出し、ベベル 0.01 を つけて、
同じ名前の GLB として 書き出す スクリプトを 書いてください。
コマンドは  blender -b -P script.py -- ./svg_folder  で 動くように。
```

## ゲームに 入れるときの めやす
- 1モデル あたり **ポリゴン 〜1万・GLB 〜500KB**（スマホで 重くならない）。
- 色は 頂点カラーか 単色材質が 軽い。テクスチャは 512px まで。
- 4言語・スマホ対応は ゲーム側の 仕事。モデルは 言語に 依存しない 形に する（文字は 3Dに しない）。

## 出典
- [SVG to 3D（3D AI Studio ドキュメント）](https://docs.3daistudio.com/3d-generation/svg-to-3d)
- [7 Best Free AI Image-to-3D Model Generators in 2026（scriptbyai）](https://www.scriptbyai.com/best-free-ai-image-to-3d-generators/)
- [Best Free AI 3D Model Generators in 2026（3D AI Studio）](https://www.3daistudio.com/blog/best-free-ai-3d-model-generators-2026)
- [Vector to 3D Model（Hyper3D）](https://hyper3d.ai/blog/vector-to-3d-model)
- [Vecto3d（AlternativeTo）](https://alternativeto.net/software/vecto3d/about)
