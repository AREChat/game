# ⚠ 消してはいけないファイル（DO NOT DELETE）

GitHub の画面から、次を **削除・移動・名前変更しないでください**。
消してしまったら `git log --diff-filter=D -- <パス>` で探し、`git checkout <コミット>^ -- <パス>` で戻せます。

- `index.html`、`sw.js` … 入口ページとオフライン動作
- `shared/` … 全ゲーム共通（`games-registry.json` が一覧の元データ。JSON なのでファイル内に注意書きを書けません。`games-data.js` は `node tools/build-registry.js` で作ります）
- `precache*.json`、`precache-manifest.js` … 自動で作る一覧（`node tools/gen-precache.js`）。消さずに作りなおす
- 各ゲームのフォルダ（`dream-frontier/`、`guide/` ほか）と音・画像
- `tools/` … 自動作成の道具（テストは 2026-12-13 に削除ずみ。必要なら `git log --diff-filter=D -- tools` で探して戻せます）
