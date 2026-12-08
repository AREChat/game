# aregames（Swift版）

ゲームの一覧（`shared/games-registry.json`）を読んで、見る（list）・検査する（lint）道具です。Go版・Kotlin版と同じ一覧を読みます。Foundation だけで動きます。

```sh
swift build -c release
.build/release/aregames list -root ../../..
.build/release/aregames lint -root ../../.. [-strict]
```

**確認状況（2026-12-07）**：書いた環境には Swift のコンパイラが無く、コンパイルして動かした確認はまだ できていません。手元で `swift build` が通らないときは、エラーの行を教えてください（Go版と同じ検査内容なので、結果は Go版 `go run . lint` と見くらべられます）。
