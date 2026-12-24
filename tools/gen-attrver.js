#!/usr/bin/env node
"use strict";
// ドリーム・フロンティア：アトラクションごとの「かいていばん（ハッシュ）」を作る  →  dream-frontier/js/df-attr-ver.js
//   そのアトラクションの 定義（df-data.js の 1件）と、専用の コードが かわると ハッシュが かわる。
//   あそんだ人の ✓（スタンプ）は、ハッシュが かわった アトラクションの ぶんだけ はずれる（df-game.js の migrate）。
//   ✓が ひとつでも はずれると「むせいげん」は おしまい → 時短チケットは コインが いる。
//   手で 番号を あげなくても、アトラクションを 更新して 出せば（このツールは gen-precache.js が よぶ）じどうで はずれる。
//   使い方:  node tools/gen-attrver.js          （gen-precache.js が じどうで よびます）
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const root = path.resolve(__dirname, ".."), js = path.join(root, "dream-frontier", "js");
const X_COMMON = ["df-x-queue.js", "df-x-seasonfx.js"];
const FILES = {
    cosmo: ["df-x-cosmo*.js"],
    ghost: ["df-ghost.js", "df-x-ghostpre.js", "df-x-ghostour*.js", "df-x-thrill*.js"].concat(X_COMMON),
    splash: ["df-x-splash*.js"].concat(X_COMMON),
    cheese: ["df-x-cheese*.js", "df-x-dropfx.js"].concat(X_COMMON),
    loop: ["df-x-loop*.js"].concat(X_COMMON),
    safari: ["df-x-safari*.js", "df-x-dropfx.js"],
    yarisugi: ["df-x-yarisugi*.js", "df-x-dropfx.js"],
    drop: ["df-x-tower*.js", "df-x-dropfx.js"],
    meiji: ["df-x-story*.js", "df-x-meiji*.js", "df-x-dropfx.js"],
    kiki: ["df-x-story*.js", "df-x-kiki*.js", "df-x-dropfx.js"],
    shoku: ["df-x-story*.js", "df-x-shoku*.js", "df-x-dropfx.js"],
    ship: ["df-x-dock.js"],
    wheel: ["df-x-dock.js"],
    devil: ["df-x-story*.js", "df-x-devil*.js", "df-x-dropfx.js"],
    aigaku: ["df-x-aigaku*.js", "df-x-dropfx.js"],
};
FILES.cosmo = FILES.cosmo.concat(X_COMMON);
const KIND_FILES = {coaster: ["df-coaster.js", "df-ride.js"], track: ["df-ride.js", "df-stages.js", "df-stages2.js"]};
const glob = (pat) => { const re = new RegExp("^" + pat.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"); return fs.readdirSync(js).filter((f) => re.test(f)).sort(); };
const src = "import('" + "file://" + path.join(js, "df-data.js") + "').then(m=>console.log(JSON.stringify(m.ATTRACTIONS)))";
const A = JSON.parse(cp.execFileSync(process.execPath, ["--input-type=module", "-e", src], {encoding: "utf8"}));
const out = {};
// 2026-12-18：「更新した アトラクションだけ ✓が はずれる」に もどした。
//   アトラクションごとに「中身の ハッシュ（ATTR_CONTENT）」を つくり、かわった ものだけ 公開ごとの 新しい ハッシュ（ATTR_HASH）に する。かわって いない ものは ATTR_HASH を そのまま のこす（＝ ✓は はずれない）。
//   はじめて この しくみに した ときは、いまの ATTR_HASH を そのまま もとにする（だれの ✓も はずれない）。 → 先に sw.js の CACHE を あげてから gen-precache.js を よぶこと
const swSrc = fs.readFileSync(path.join(root, "sw.js"), "utf8"), CACHE = (swSrc.match(/const CACHE = "([^"]+)"/) || [])[1] || "";
if(!CACHE) throw new Error("sw.js の CACHE が みつかりません");
const dst = path.join(js, "df-attr-ver.js");
let OLD_HASH = {}, OLD_CONTENT = {};
if(fs.existsSync(dst)){ const t = fs.readFileSync(dst, "utf8"); const m1 = t.match(/ATTR_HASH = (\{[^;]*\});/), m2 = t.match(/ATTR_CONTENT = (\{[^;]*\});/); try{ if(m1) OLD_HASH = JSON.parse(m1[1]); if(m2) OLD_CONTENT = JSON.parse(m2[1]); }catch(e){} }
const content = {};
for(const a of A){
    const h = crypto.createHash("md5"); h.update(JSON.stringify(a));
    const files = new Set(); for(const p of (FILES[a.id] || []).concat(KIND_FILES[a.kind] || [])) for(const f of glob(p)) files.add(f);
    for(const f of [...files].sort()){ h.update("\n" + f + "\n"); h.update(fs.readFileSync(path.join(js, f))); }
    const c = h.digest("hex").slice(0, 12); content[a.id] = c;
    if(OLD_HASH[a.id] && (OLD_CONTENT[a.id] === c || (!Object.keys(OLD_CONTENT).length))) out[a.id] = OLD_HASH[a.id];   // かわって いない（または はじめての 取りこみ）→ ✓は そのまま
    else out[a.id] = crypto.createHash("md5").update(c + "#deploy:" + CACHE).digest("hex").slice(0, 8);
}
const body = "// 自動生成（node tools/gen-attrver.js）。手で 書きかえない。アトラクションの 定義・専用コードが かわると ハッシュが かわり、あそんだ人の ✓が はずれる。\nexport const ATTR_HASH = " + JSON.stringify(out) + ";\nexport const ATTR_CONTENT = " + JSON.stringify(content) + ";\n";
if(!fs.existsSync(dst) || fs.readFileSync(dst, "utf8") !== body) fs.writeFileSync(dst, body);
console.log("attr-ver:", Object.keys(out).length, "アトラクション");
