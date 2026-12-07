# aregames（Kotlin版）

ゲームの一覧（`shared/games-registry.json`）を読んで、見る（list）・検査する（lint）道具です。Go版（`tools/go/aregames`）と同じ一覧を読みます。外のライブラリは使いません。

```sh
kotlinc AreGames.kt -include-runtime -d aregames.jar
java -jar aregames.jar list -root ../../..
java -jar aregames.jar lint -root ../../.. [-strict]
```

**確認状況（2026-12-07）**：書いた環境には Kotlin のコンパイラが無く、コンパイルして動かした確認はまだ できていません。手元で `kotlinc` が通らないときは、エラーの行を教えてください（Go版と同じ検査内容なので、結果は Go版 `go run . lint` と見くらべられます）。
