# ドリームフロンティア 自動テスト用スクリプト（ヘッドレス）

使い方（リポジトリのルートで）:
1. `python3 -m http.server 8098 &`
2. `export NODE_PATH=$(npm root -g):$(npm root -g)/@playwright/mcp/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`
3. 例: `node tools/autotest/flow.js ghost 170`（待ち列→のりば→乗車のカメラ飛びを検出）

| スクリプト | 用途 |
|---|---|
| flow.js `id 秒` | 待ち列→プレーショー→乗車→降車→出口を自動で通し、カメラ位置の飛び（瞬間移動）と ERR を出す |
| lum.js / lum2.js `id 手前秒 実秒` | 実際の描画フレームの明るさを測り、暗転・ちらつき（SPIKE/STEP）を検出 |
| seat.js `id…` | 座席視点の画面を撮影（前のレールが見えるか） |
| east.js `id 名` | のりば東壁（EXIT・飾り文字）をデバッグカメラで撮影 |
| ssnap/qsnap/snap/gsnap | のりば・待ち列・ゴーストの定点撮影 |
| chx.js / exq.js | 待ち列→のりば、降車→外 の切り替え前後の撮影 |

注意: ヘッドレス（SwiftShader）なので実機の見た目・音・速度は確認できない。
