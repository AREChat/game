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

## 2026-12-22 夜に追加したスクリプト
| スクリプト | 用途 |
|---|---|
| flow2.js `id 秒` / runflow2.sh | flow.js の改良版（止まったら次へ進まずに終了、320×180）。runflow2.sh は全16を2つずつ通す。出力は `$OUT/flowout2/<id>.out`（既定 /tmp/autotest） |
| exj2.js `id…` | 降車→出口小屋までの歩きで、1フレームの移動量の最大値と最後の位置を出す（上限 0.14 を超えたら瞬間移動） |
| xbclr2.js | 全出口小屋の長方形（奥行き5.6m×幅3.8m）と、世界の当たり判定（solids）・湖との最小すき間を出す。XB の表は df-x-station.js から自動で読む |
| xbprops.js | 同じ長方形と、地面の飾り（props）との重なりを出す（大きな背景の絵は目視で確認） |
| xbsearch.js `id…` | 出口小屋を置ける空き位置の候補を近い順に出す |
| xbaerial.js `id` | 出口小屋を、手前・右・左・うしろ・真上からのカメラで撮る（`OUT=…`で出力先） |
| agend.js / agseq.js / agreal.js / agflick.js | AI学園の結末の確認用（時刻を指定して撮影、コマ送り、実時間ループ、明るさの変化の検出） |
| blank.js | 公園で立ったまま連続撮影し、「全面が空いろ・白の1フレーム」が出ないか調べる |
| darkcheck.js `id…` | のりばを とばして 乗車→降車→出口まで 通し、画面を 暗くする ui.fade（DARK）と ディゾルブ（ui.dissolve）の 呼び出しを 時刻つきで 出す。DARK が 空であること |
| ridejumps.js `id…` | 乗車中の カメラの 大きな 飛び（場面の きりかえ）を 乗車時間つきで 出す（ENV: TH） |
| ridecut.js `id T 前 後` | 乗車時間 T の きりかえの まえあとを 1コマずつ 撮る。`XFMS=600000` で ディゾルブを わざと ながく して 重なる絵を 確認 |
| swapseq.js `id 前 後` | のりば→本編の 切り替えを 1コマずつ 撮る。`JUMP=k SKIP=1` で 乗車中の k番めの 飛びを 撮る。コマ送り特有の 黒いコマが 出ることが あるので、疑わしい ときは reallum.js で 実際の ループを 確認 |
| swapwait.js `id` | 飛んだ 直後に 更新を 止めて、絵が 出るまでの 輝度を 測る |
| reallum.js `id 前進ステップ 実時間秒` | 実際の rAF ループで 描画ごとの 中央の 輝度を 記録し、SPIKE/STEP と カメラの飛びの まわりを 出す（`JUMP=k` で k番めの 飛びの 手前から） |
