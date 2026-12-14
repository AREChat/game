#!/usr/bin/env node
// ドリーム・フロンティア：「つかって いない 絵」が 0 か しらべる（2026-12-15）
//  img/pk/ の 524まい（index.json）が、どれも ホールの 立て絵・かべの タイル・ポスター・メダル／スタンプ の どれかで 世界に 出ているか。
//  つかいかた：node tools/check-art-usage.js        （1まいでも 出ていなければ しっぱい）
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dream-frontier") + "/";
const idx = JSON.parse(fs.readFileSync(root + "img/pk/index.json", "utf8"));
const all = []; for(const k of Object.keys(idx)) for(const e of idx[k]) all.push(`pk/${k}/${e[0]}`);
const art = await import(root + "js/df-art-index.js");
const q = await import(root + "js/df-qthemes.js");
const A = await import(root + "js/df-album.js");
let bad = 0; const fail = (m) => { console.log("NG  " + m); bad++; };
// 1) index.json と df-art-index.js が おなじ
const a2 = []; for(const k of Object.keys(art.PK_INDEX)) for(const e of art.PK_INDEX[k]) a2.push(`pk/${k}/${e[0]}`);
if(a2.length !== all.length || a2.some((n) => all.indexOf(n) < 0)) fail("df-art-index.js と img/pk/index.json が ちがう（" + a2.length + " / " + all.length + "）");
// 2) ファイルが ある
for(const n of all) if(!fs.existsSync(root + "img/" + n + ".webp")) fail("ファイルが ない：" + n);
// 3) 世界に 出る 絵（ホールの たて絵・タイル・ポスター ＋ メダル・スタンプ）
const props = q.queueProps(() => true), used = new Map();
for(const p of props) if(p.img.startsWith("pk/")) used.set(p.img, (used.get(p.img) || 0) + 1);
for(const n of Object.values(A.MEDAL)) used.set("pk/P2/" + String(n).padStart(2, "0"), 1);
for(const n of Object.values(A.INK)) used.set("pk/P3/" + String(n).padStart(2, "0"), 1);
const un = all.filter((n) => !used.has(n));
if(un.length) fail("つかって いない 絵 " + un.length + "まい：" + un.slice(0, 12).join(", ") + (un.length > 12 ? " ..." : ""));
// 4) おなじ 場所に かさなって いない（たて絵・タイル どうし）
const key = (p) => [p.x.toFixed(1), (p.y || 0).toFixed(1), p.z.toFixed(1)].join(",");
const seen = new Map(); let dup = 0; for(const p of props){ if(!p.img.startsWith("pk/")) continue; const k = key(p); if(seen.has(k)){ dup++; } else seen.set(k, p.img); }
if(dup) fail("おなじ 場所に かさなる 絵 " + dup + "こ");
console.log(`絵 ${all.length}まい ／ せかいに 出る ${used.size}まい ／ のべ ${[...used.values()].reduce((s, v) => s + v, 0)}こ ／ つかって いない ${un.length}`);
process.exit(bad ? 1 : 0);
