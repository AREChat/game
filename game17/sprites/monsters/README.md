# AREBuild：モンスター 100体の 絵（WebP）

- `mon001.webp` 〜 `mon100.webp`：512×512、背景は 透明。足もとは どれも 下から 21px の 同じ 高さ（まんなかが x=256）
- `catalog.json`：番号・ファイル名・なまえ・なかま分け
- `_一覧.webp`：100体を ならべた 見本（1600×1600）
- つくりかた：`python3 tools/py/g17_monsters.py game17/sprites/monsters --sheet /tmp/sheet.png`（`tools/py/g17_monsters_lib.py`・`g17_monsters_bodies.py` で 描いています。cairo が 必要：`pip install cairocffi`）

## きまり
- 虫・クモ・エビカニ・かたつむり・ミミズ系は **1体も 描いていません**（頭の 触角・たくさんの 足・うすい はね も なし）
- ぜんぶ オリジナルの 形の くみあわせで、既存の ゲーム・アニメの キャラクターを まねして いません
- ここは 素材置き場です。ゲームの オフライン用 一覧（precache）には 入れていません。ゲームで つかう ときは、`sprites/` の 外に 移すか、`tools/gen-precache.js` の 除外を 外してください
