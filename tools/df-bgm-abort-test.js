"use strict";
// ===== 曲の さいせいが とちゅうで とめられても、その曲が「こわれた」あつかいに ならない ことを しらべる（2026-12-13）=====
// 使い方:  node tools/df-bgm-abort-test.js      （ブラウザ なしで うごく。NG が 1つでも あれば 終了コード 1）
//  ブラウザは、play() が おわる 前に pause() されると AbortError で しっぱいを かえす。
//  これを「曲の ファイルが こわれた」と まちがえると、ページを ひらきなおすまで その曲が 二度と ならなかった
//  （チーズいせきで ならぶ間の 曲が ならず、クリスマスの 曲が ながれた まま に なっていた）。
const path = require("path");
const ROOT = path.join(__dirname, "..");
let ng = 0, ok = 0;
const check = (cond, msg) => { if(cond){ ok++; } else { ng++; console.log("NG: " + msg); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
    try{
        const store = {}, all = [];
        class FakeAudio{
            constructor(src){ this.src = String(src || ""); this.paused = true; this.volume = 0; this.currentTime = 0; this.loop = false; this._p = null; all.push(this); }
            addEventListener(){} removeEventListener(){} setAttribute(){} load(){}
            // ほんものの ブラウザと おなじ：すこし あとで はじまる。その 前に pause() されたら AbortError
            play(){
                this.paused = false;
                return new Promise((res, rej) => { this._p = {res, rej}; setTimeout(() => { if(this._p){ this._p = null; res(); } }, 20); });
            }
            pause(){
                this.paused = true;
                if(this._p){ const p = this._p; this._p = null; const e = new Error("The play() request was interrupted by a call to pause()."); e.name = "AbortError"; p.rej(e); }
            }
        }
        Object.assign(globalThis, {
            window: globalThis, Audio: FakeAudio,
            localStorage: {getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }},
            document: {hidden: false, addEventListener(){}, removeEventListener(){}, visibilityState: "visible"},
            AREsettings: {get: () => ({dfd: 0})},
            AREBgm: {hold(){}, owns: () => false},
            requestAnimationFrame: (f) => setTimeout(() => f(performance.now() + 1000), 0)
        });
        if(!globalThis.addEventListener) globalThis.addEventListener = () => {};
        if(!globalThis.removeEventListener) globalThis.removeEventListener = () => {};
        const {Snd} = await import(require("url").pathToFileURL(path.join(ROOT, "dream-frontier/js/audio.js")).href);
        const game = {mode: "ride", ride: {a: {id: "cheese"}}};
        globalThis.__df = {game};
        const playingNames = () => all.filter((a) => !a.paused).map((a) => a.src.split("/").pop());
        Snd.resume();
        Snd.setBgm("cheeseq"); await wait(80);
        check(playingNames().join() === "cheeseq.mp3", "さいしょに cheeseq が なる: " + playingNames());
        // cheeseride を はじめた すぐ あとに（さいせいが はじまる 前に）cheeseq へ もどす → cheeseride の play() は AbortError
        Snd.setBgm("cheeseride"); Snd.setBgm("cheeseq"); await wait(80);
        check(playingNames().join() === "cheeseq.mp3", "とちゅうで もどしたら cheeseq だけ: " + playingNames());
        // そのあと、ふつうに cheeseride に かわれば ちゃんと なる（こわれた あつかいに なって いない）
        Snd.setBgm("cheeseride"); await wait(80);
        check(playingNames().join() === "cheeseride.mp3", "とめられた あとでも cheeseride が なる: " + playingNames());
        // 逆向き（ならぶ間の 曲が とめられる）も おなじ
        game.mode = "walk"; game.ride = null; Snd.setBgm("walk:center"); await wait(80);
        game.mode = "ride"; game.ride = {a: {id: "cheese"}};
        Snd.setBgm("cheeseq"); Snd.setBgm("cheeseride"); await wait(80);
        Snd.setBgm("cheeseq"); await wait(80);
        check(playingNames().join() === "cheeseq.mp3", "とめられた あとでも cheeseq が なる: " + playingNames());
    }catch(e){ check(false, "audio.js を うごかせなかった: " + (e && e.stack || e)); }
    console.log((ng ? "✖" : "✔") + " 曲の さいせいが とめられた とき: OK " + ok + " / NG " + ng);
    process.exit(ng ? 1 : 0);
})();
