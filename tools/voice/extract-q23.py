# ARE QUEST 2／3 の せりふを ぜんぶ あつめる：data/ch/*.json（と chapters.json など）の ["say", だれ, せりふ] を 再帰で さがす
#   使い方：python3 tools/voice/extract-q23.py quest2 出力.json      （game2/quest2 を よむ）
#   主人公の なまえ {name} は 目印 \u0001 に して おく（よみがなから 1音ずつ つなぐ）
import json, sys, glob, os, re
q = sys.argv[1]; out = sys.argv[2]
root = os.path.join(os.path.dirname(__file__), "..", "..", "game2", q, "data")
seen = {}
def walk(o):
    if isinstance(o, list):
        if len(o) >= 3 and o[0] == "say" and isinstance(o[1], str) and isinstance(o[2], str):
            t = o[2].replace("{name}", "\u0001"); seen.setdefault((o[1], t), 1)
        for c in o: walk(c)
    elif isinstance(o, dict):
        for c in o.values(): walk(c)
natkey = lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", f)]
for f in sorted(glob.glob(os.path.join(root, "**", "*.json"), recursive=True), key=natkey):
    try: walk(json.load(open(f, encoding="utf-8")))
    except Exception as e: print("読めない", f, e)
rows = [{"who": w, "text": t} for (w, t) in seen]
json.dump(rows, open(out, "w", encoding="utf-8"), ensure_ascii=False)
chars = sum(len(r["text"]) for r in rows); toks = {}
for r in rows:
    for m in re.findall(r"\{[^}]*\}", r["text"]): toks[m] = toks.get(m, 0) + 1
who = {}
for r in rows: who[r["who"]] = who.get(r["who"], 0) + 1
print(q, "せりふ", len(rows), "文字", chars, "のこった {}", toks, "話す人", len(who), sorted(who.items(), key=lambda x: -x[1])[:10])
