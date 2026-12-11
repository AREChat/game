"use strict";
// ===== ジェット・ワールドツアー（ランダムコースターの 中に 出る）の 専用曲が、ほかで ぜったいに ながれない ことを しらべる（2026-12-11）=====
//  mars.mp3 … 火星の ジェットコースター（第1幕）だけ ／ jupiter.mp3 … 木星の ジェットコースター（第2幕）だけ。どちらも いつも おなじ 曲（ランダムに ならない）
// 使い方:  node tools/df-bgm-jet-only.js      （ブラウザ なしで うごく。NG が 1つでも あれば 終了コード 1）
//  1. 2曲の ファイル・パスを 書いて いい ファイルは 下の きまった ものだけ
//  2. ドリームフロンティアの BGM（js/audio.js）を その場で うごかし、どの きせつ・どの BGM 設定・どの のりもの・園内でも ほかでは えらばれない／火星と 木星で 入れかわらない
//  3. ドライブの BGM（shared/are-bgm.js）：ドライブの フォルダに 2曲が 入って いても、ドリームフロンティアでは 一覧から はずれる
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), FILE_RE = /(^|[^a-z0-9])(mars|jupiter)\.(mp3|ogg|wav|m4a)|bgm\/(mars|jupiter)\b/i, NAMES = ["mars", "jupiter"];
let ng = 0, ok = 0;
const check = (cond, msg) => { if(cond){ ok++; } else { ng++; console.log("NG: " + msg); } };

// ---------- 1. ファイル ----------
const ALLOW = new Set([
    "dream-frontier/bgm/mars.mp3", "dream-frontier/bgm/jupiter.mp3",
    "dream-frontier/THIRD_PARTY_NOTICES.md", "dream-frontier/README.md",
    "precache.json", "precache-manifest.js",
    "tools/df-bgm-own-e2e.js", "tools/df-bgm-jet-only.js"
]);
let files = [];
try{ files = cp.execFileSync("git", ["ls-files", "-z"], {cwd: ROOT, maxBuffer: 1 << 28}).toString("utf8").split("\0").filter(Boolean); }catch(_e){}
const TEXT = /\.(js|mjs|cjs|json|html|htm|css|md|txt|webmanifest|svg|yml|yaml|gs|sh|py|cpp|h|c)$/i;
for(const f of files){
    if(/^(mars|jupiter)\.(mp3|ogg|wav|m4a)$/i.test(path.basename(f))) check(ALLOW.has(f), "2曲の ファイルが きまった 場所 いがいに ある: " + f);
    if(!TEXT.test(f) || ALLOW.has(f)) continue;
    let s = ""; try{ const st = fs.statSync(path.join(ROOT, f)); if(st.size > 8e6) continue; s = fs.readFileSync(path.join(ROOT, f), "utf8"); }catch(_e){ continue; }
    check(!FILE_RE.test(s), "火星・木星の 曲の ファイルを ほかの ファイルが よんで いる: " + f);
}
check(files.length > 100, "git ls-files で ファイルを 読めた (" + files.length + ")");
const html = fs.readFileSync(path.join(ROOT, "dream-frontier/index.html"), "utf8");
const skipAttr = (html.match(/<html[^>]*data-bgm-skip="([^"]*)"/) || [])[1] || "";
for(const n of NAMES) check(skipAttr.split(",").map((x) => x.trim()).indexOf(n) >= 0, "dream-frontier/index.html の data-bgm-skip に " + n + " が ある");
const audioSrc = fs.readFileSync(path.join(ROOT, "dream-frontier/js/audio.js"), "utf8");
const TOK = /["'](mars|jupiter)["']/;
for(const v of ["RAND_POOL", "WALK_POOL"]){ const m = audioSrc.match(new RegExp("const " + v + " = [^;]*;")); check(!!m && !TOK.test(m[0]), v + "（ランダム・歩く曲の ふくろ）に 2曲が 入って いない"); }
const rp = audioSrc.match(/const randPool = [\s\S]*?\};/); check(!!rp && !TOK.test(rp[0]), "randPool（のりものの ランダム曲）に 2曲が 入って いない");
check(/OWN_BGM = \{[^}]*mars: "worldjet"[^}]*jupiter: "worldjet"/.test(audioSrc), "OWN_BGM で 2曲の 持ち主が ジェット・ワールドツアー (worldjet)");
const dataSrc = fs.readFileSync(path.join(ROOT, "dream-frontier/js/df-data.js"), "utf8");
check(/\{id: "mars",[^\n]*music: "mars"/.test(dataSrc) && /\{id: "jupiter",[^\n]*music: "jupiter"/.test(dataSrc), "df-data.js：火星の 幕＝mars／木星の 幕＝jupiter");
check(/pool: \[[^\]]*"worldjet"/.test(dataSrc), "ランダムコースターの 中に ジェット・ワールドツアーが ある");

// ---------- 2. ドリームフロンティアの BGM を その場で うごかす ----------
async function runAudio(){
    const store = {}, settings = {dfd: 0}, held = [];
    class FakeAudio{ constructor(){ this.paused = true; this.volume = 0; this.currentTime = 0; } addEventListener(){} removeEventListener(){} play(){ this.paused = false; return Promise.resolve(); } pause(){ this.paused = true; } load(){} }
    Object.assign(globalThis, {
        window: globalThis, Audio: FakeAudio,
        localStorage: {getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }},
        document: {hidden: false, addEventListener(){}, removeEventListener(){}, visibilityState: "visible"},
        AREsettings: {get: () => settings},
        AREBgm: {hold: (v) => held.push(!!v), owns: () => false}
    });
    if(!globalThis.addEventListener) globalThis.addEventListener = () => {};
    if(!globalThis.removeEventListener) globalThis.removeEventListener = () => {};
    const {Snd} = await import(require("url").pathToFileURL(path.join(ROOT, "dream-frontier/js/audio.js")).href);
    const game = {mode: "walk", ride: null};
    globalThis.__df = {game};
    const RIDES = ["wheel", "drop", "randcoaster", "mine", "loop", "aurora", "sky", "parade", "ghost", "splash", "safari", "ship", "cosmo", "sweets", "cheese", "akane", "x"];
    const styles = Snd.bgmStyles();
    check(styles.length >= 7, "BGM の 設定が 読めた (" + styles.join(",") + ")");
    let tried = 0;
    for(let dfd = 0; dfd <= 4; dfd++){
        settings.dfd = dfd;
        for(const st of styles){
            Snd.setBgmStyle(st);
            game.mode = "walk"; game.ride = null;   // 園内・エントランス
            for(const raw of ["walk:center", "walk:grove", "walk:sky", "walk:lagoon", "walk:", "mars", "jupiter", "rand:worldjet:a1"]){
                for(let i = 0; i < 4; i++){ Snd.setBgm(raw); tried++; check(NAMES.indexOf(Snd.currentKey()) < 0, "園内で " + Snd.currentKey() + " が えらばれた（" + raw + " / " + st + " / ひづけ" + dfd + "）"); }
            }
            for(const id of RIDES){   // ほかの のりもの（ランダムコースターの ならぶ間・ほかの コースター も）
                for(const A of [undefined, {music: "mars"}, {id: "jupiter", music: "jupiter"}]){
                    game.mode = "ride"; game.ride = {a: {id}, A};
                    for(const raw of ["rand:" + id + ":" + dfd + st, "rand:" + id + ":z9", "mars", "jupiter", "walk:center"]){
                        Snd.setBgm(raw); tried++;
                        check(NAMES.indexOf(Snd.currentKey()) < 0, id + " で " + Snd.currentKey() + " が えらばれた（" + raw + " / " + st + " / ひづけ" + dfd + "）");
                    }
                }
            }
            // ジェット・ワールドツアー：火星の コースター＝いつも mars ／ 木星の コースター＝いつも jupiter
            for(let i = 0; i < 3; i++){
                game.mode = "ride"; game.ride = {a: {id: "worldjet"}, A: {id: "mars", music: "mars"}};
                for(const raw of ["mars", "jupiter"]){ held.length = 0; Snd.setBgm(raw); check(Snd.currentKey() === "mars", "火星の コースターで " + Snd.currentKey() + "（" + raw + " / " + st + " / ひづけ" + dfd + "）"); check(held[held.length - 1] === true, "火星の コースターで ドライブの BGM を とめて いない"); }
                game.ride = {a: {id: "worldjet"}, A: {id: "jupiter", music: "jupiter"}};
                for(const raw of ["jupiter", "mars"]){ held.length = 0; Snd.setBgm(raw); check(Snd.currentKey() === "jupiter", "木星の コースターで " + Snd.currentKey() + "（" + raw + " / " + st + " / ひづけ" + dfd + "）"); check(held[held.length - 1] === true, "木星の コースターで ドライブの BGM を とめて いない"); }
            }
            game.mode = "walk"; game.ride = null; held.length = 0; Snd.setBgm("walk:center");
            check(NAMES.indexOf(Snd.currentKey()) < 0 && held[held.length - 1] === false, "おりた あとも 専用曲が のこった: " + Snd.currentKey());
        }
    }
    check(tried > 1000, "ためした 回数 " + tried);
}

// ---------- 3. ドライブの BGM（全ゲーム共通）----------
function runDrive(){
    const src = fs.readFileSync(path.join(ROOT, "shared/are-bgm.js"), "utf8");
    const mk = (skip, pathname) => {
        const w = {};
        const store = {};
        Object.assign(w, {
            window: w, top: null, location: {pathname, href: "https://example.invalid" + pathname},
            localStorage: {getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }},
            sessionStorage: {getItem: () => null, setItem(){}, removeItem(){}},
            navigator: {onLine: false}, addEventListener(){}, removeEventListener(){}, setInterval(){ return 0; }, setTimeout(){ return 0; }, clearTimeout(){}, clearInterval(){},
            Audio: class{ addEventListener(){} setAttribute(){} }, URL, Promise, JSON, Math, Date, String, Object, Array,
            document: {readyState: "loading", hidden: false, currentScript: {src: "https://example.invalid/shared/are-bgm.js", dataset: {}},
                documentElement: {getAttribute: (n) => (n === "data-bgm-skip" ? skip : null)}, addEventListener(){}, removeEventListener(){}, createElement(){ return {style: {}, setAttribute(){}, addEventListener(){}, appendChild(){}}; }, head: {appendChild(){}}, body: {appendChild(){}}, getElementById(){ return null; }}
        });
        w.top = w;
        vm.runInNewContext(src, w, {filename: "are-bgm.js"});
        return w.AREBgm;
    };
    const T = (title) => ({id: title, title, v: 1, size: 1});
    const man = {games: {
        "dream-frontier": [T("mars.mp3"), T("fm_classic.mp3"), T("jupiter.mp3"), T("marshmallow.mp3"), T("01_Mars (1).mp3"), T("JUPITER.MP3")],
        "dream-frontier_spring": [T("jupiter"), T("fm_spring.mp3")],
        _all: [T("mars.mp3"), T("town.mp3")]
    }};
    const df = mk(skipAttr, "/dream-frontier/index.html");
    check(!!(df && df._want), "ドライブの BGM（AREBgm）が 読みこめた");
    if(!df || !df._want) return;
    const got = df._want(man);
    check(got.length === 2 && got.indexOf("marshmallow.mp3") >= 0 && got.indexOf("fm_classic.mp3") >= 0, "ドリームフロンティアの ドライブの 曲から 2曲が はずれる: " + JSON.stringify(got));
    check(JSON.stringify(df._want({games: {_all: man.games._all}})) === JSON.stringify(["town.mp3"]), "共通の 曲（game_bgm 直下）からも はずれる");
    const other = mk("", "/game7/index.html");
    check(!!(other && other._want) && other._want({games: {game7: [T("mars.mp3"), T("b.mp3")]}}).length === 2, "ほかの ゲームの ドライブの 曲は いままで どおり");
}

(async () => {
    try{ await runAudio(); }catch(e){ check(false, "audio.js を うごかせなかった: " + (e && e.stack || e)); }
    try{ runDrive(); }catch(e){ check(false, "are-bgm.js を うごかせなかった: " + (e && e.stack || e)); }
    console.log((ng ? "✖" : "✔") + " 火星・木星の 専用曲: OK " + ok + " / NG " + ng);
    process.exit(ng ? 1 : 0);
})();
