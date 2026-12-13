#!/usr/bin/env node
"use strict";
// ドリーム・フロンティア：ブラウザなしで しらべる 2つ（2026-12-11）
//   1) よみこみが 8びょうより おそいと じどうで 出る 診断画面が、じゅんび できたら きえる（boot.js）。
//      「しんだん」ボタン・?diag=1 で 出した ものは のこる。
//   2) 証明書を もらった あと（むせいげん）は、右上の 目標が「証明書を もらおう」の ままに ならない（df-game.js objective）。
//      前から 証明書を もっている セーブ（done:true）でも 同じ。
//   使い方:  node tools/df-boot-objective-test.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, ".."), js = path.join(root, "dream-frontier", "js");
let ok = 0, ng = 0;
const check = (name, cond) => { if(cond){ ok++; console.log("OK  " + name); } else { ng++; console.log("NG  " + name); } };

// ---- 1) boot.js を 小さな にせ DOM で うごかす ----
function bootSandbox(search){
    const timers = []; const kids = [];
    const mk = (tag) => { const el = {tagName: tag, id: "", style: {}, attrs: {}, textContent: "", onclick: null,
        setAttribute(k, v){ this.attrs[k] = String(v); }, getAttribute(k){ return k in this.attrs ? this.attrs[k] : null; },
        remove(){ const i = kids.indexOf(this); if(i >= 0) kids.splice(i, 1); }, getContext(){ return null; } };
        Object.defineProperty(el, "innerHTML", {set(h){ /* bootLog・ボタンを つくる */ const sub = ["bootLog", "bootCopy", "bootClose"].map((id) => { const c = mk("x"); c.id = id; return c; }); el._sub = sub; }, get(){ return ""; }});
        return el; };
    const document = {createElement: mk, body: {appendChild(el){ kids.push(el); }},
        getElementById(id){ for(const k of kids){ if(k.id === id) return k; for(const c of k._sub || []) if(c.id === id) return c; } return null; }};
    const win = {document, location: {search: search || "", hostname: "example.github.io", protocol: "https:", href: "https://example.github.io/game/dream-frontier/"}, navigator: {userAgent: "test"},
        addEventListener(){}, setTimeout(fn, ms){ timers.push({fn, ms}); return timers.length; }, fetch(){ return Promise.resolve({ok: true, status: 200}); }};
    win.window = win;
    vm.createContext(win); vm.runInContext(fs.readFileSync(path.join(js, "boot.js"), "utf8"), win);
    const runTimers = (upto) => { for(const t of timers.splice(0)) if(t.ms <= upto) t.fn(); };
    return {win, runTimers, diag: () => document.getElementById("bootDiag")};
}
{
    const S = bootSandbox(); S.runTimers(8000);
    check("8びょう たっても じゅんび できていないと 診断画面が 出る", !!S.diag());
    check("main.js が よぶ __dfBootReady が ある", typeof S.win.__dfBootReady === "function");
    S.win.__dfBootReady();
    check("じゅんび できたら じどうで 出た 診断画面は きえる", !S.diag());
    check("じゅんび できた しるし（__dfBoot）も つく", S.win.__dfBoot === "ready");
}
{
    const S = bootSandbox(); S.win.__dfBootReady(); S.runTimers(8000);
    check("8びょう より まえに じゅんび できたら 診断画面は 出ない", !S.diag());
}
{
    const S = bootSandbox(); S.win.__showDiag(); S.win.__dfBootReady();
    check("「しんだん」ボタンで 出した 診断画面は じゅんび できても のこる", !!S.diag());
}
{
    const main = fs.readFileSync(path.join(js, "main.js"), "utf8");
    check("main.js が じゅんび かんりょうで __dfBootReady を よぶ", /window\.__dfBootReady\s*\(\s*\)/.test(main));
}

// ---- 2) objective ----
(async () => {
    globalThis.window = globalThis;
    const D = await import("file://" + path.join(js, "df-data.js"));
    const G = await import("file://" + path.join(js, "df-game.js"));
    const P = G.Game.prototype, all = {}; for(const id of D.STAMPS) all[id] = true;
    const obj = (sv) => P.objective.call({sv, x: 0, z: 20, posOf: P.posOf});
    const before = obj({stamps: all, unl: false});
    check("ぜんぶ ✓・証明書 まだ → 「証明書を もらおう」", /証明書を もらおう/.test(before.text) && Array.isArray(before.at));
    const after = obj({stamps: all, unl: true});
    check("証明書を もらった あと → 「もらおう」では ない", !/もらおう/.test(after.text) && /全制覇/.test(after.text));
    check("証明書を もらった あと → ナビの ほしは ふんすいを ささない", !after.at);
    const some = Object.assign({}, all); delete some[D.STAMPS[0]];
    const left = obj({stamps: some, unl: false});
    check("✓が のこっている とき → その アトラクションへ あんない", /に のろう/.test(left.text) && Array.isArray(left.at));
    // 前から 証明書を もっている セーブ（done:true・mig5 まだ）でも 目標が かわる
    const {ATTR_HASH} = await import("file://" + path.join(js, "df-attr-ver.js"));
    const sv = {stamps: Object.assign({}, all), done: true, stampVer: Object.assign({}, D.ATTR_VER), stampHash: Object.assign({}, ATTR_HASH), mig3: 1};
    G.__migrate(sv);
    check("前から 証明書を もっている セーブも むせいげん に なる", sv.unl === true);
    check("前から 証明書を もっている セーブ → 「もらおう」では ない", !/もらおう/.test(obj(sv).text));
    console.log("\n" + ok + " OK / " + ng + " NG");
    process.exit(ng ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
