// ===== 全アトラクションの アナウンス（声・字幕・こうか）2026-11-27 =====
//  どの のりものでも、はじまり・みどころ・おわりに ガイドさんの 声と 字幕、こうかおん・ぱっと ひかる・おおきな もじ が はいる。
//  せりふの 表は df-announce-lines.js（tools/ann_data.py から 自動生成）。コスモ・チーズいせきは 自前の 声なので ここでは なにもしない。
//  声は すべて この ゲームの オリジナル（音声合成）。
import {speak, stopVoices, preloadVoices, voiceTick, capShow, capHide, fxFlash, fxBoom, fxClear, trackAudio, playOneShot, WHO} from "./df-voice.js";
import {ANN_LINES, ANN_END} from "./df-announce-lines.js";
import {rideTotal} from "./df-ride.js";
import {Snd} from "./audio.js";

const OWN = {cosmo: 1, cheese: 1, queue: 1, splash: 1, drop: 1, safari: 1, yarisugi: 1, aigaku: 1, meiji: 1, kiki: 1, shoku: 1, devil: 1};
const BASE = new URL("../voice/", import.meta.url).href;
const SFX = new Set(["bell", "door", "clack", "belt", "whoosh", "sparkle", "rumble", "warp", "alarm", "boing", "pop", "cheer", "crash", "smash", "boo", "drop", "splash", "gold", "coin", "start", "fan", "hit", "shot"]);

function progress(g, R, a){
    try{
        if(a.kind === "coaster" && R.before !== undefined) return clamp01((R.before + (R.ct || 0)) / Math.max(1, rideTotal(a)));
        if(a.kind === "drop") return clamp01(R.t / 16.2);
        if(typeof R.frac === "number") return clamp01(R.frac);
        if(a.dur) return clamp01(R.t / a.dur);
    }catch(_e){}
    return 0;
}
const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

function fire(g, R, a, L){
    const nc = L.nc;
    speak(g, R, L.id, L.who, L.tx, L.d, nc);
    for(const tok of (L.fx || "").split("+")){
        if(!tok) continue;
        if(tok === "flash") fxFlash(.55, a.kind === "track" && a.env === "ghost" ? "#cfe4ff" : "#f2f8ff");
        else if(tok.indexOf("boom:") === 0) fxBoom(tok.slice(5), 1.2);
        else if(SFX.has(tok)) g.sfx(tok);
    }
}

// のりものが 自分で 出す「ふきだし」の 文が、アナウンスの せりふと おなじ なら true（おなじ 文を 2回 出さない：字幕は 声に あわせて 出す）
const nz = (t) => String(t || "").replace(/[\s\u3000。、！？!?…♪・「」（）()]/g, "");
export function annHas(id, text){
    if(OWN[id]) return false; const ls = ANN_LINES[id]; if(!ls) return false; const n = nz(text);
    return !!n && ls.some((L) => !L.nc && nz(L.tx) === n);
}

// 毎フレーム（updateRide の さいしょ）
export function annTick(g, R, a){
    if(OWN[a.id] || R.preshow || R.tour || a._ext) return;   // _ext：つづきの 新エリア（本編の 声の 表は つかわない）
    const lines = ANN_LINES[a.id]; if(!lines) return;
    const st = R.ann || (R.ann = {done: {}});
    if(!st.pre){ st.pre = 1; stopVoices(R); preloadVoices(lines.map((L) => L.id)); }   // さいしょの 1回：まえの 声を とめて、この のりものの 声を 先読み
    const fr = progress(g, R, a);
    for(let i = 0; i < lines.length; i++){
        const L = lines[i]; if(st.done[i]) continue; const w = L.w; let go = false;
        if(typeof w === "number") go = fr >= w;
        else if(w === "peak"){ const p = g.paths && g.paths[a.id]; go = !!p && R.s >= (p.peak || 1e9) - 3; }
        else if(typeof w === "string" && w[0] === "t") go = R.t >= parseFloat(w.slice(1));
        if(go){ st.done[i] = 1; fire(g, R, a, L); break; }   // 1フレームに 1つだけ（かさなりを さける）
    }
    if(R.cap) capShow(R, g); else voiceTick(g);
}

// のりものを おりる ときに（endRide から）：声を とめて、おわりの ひとこと
export function annEnd(g, R, a, ok, silent){
    if(!R || OWN[a.id] || R.endPose) return;   // endPose：歩いて おりた（ムーンシップ・観覧車）。おわりの こえは のりばの あいさつに まかせる
    stopVoices(R); capHide();
    if(silent || !ok || !ANN_LINES[a.id] || !Snd.isOn()) return;   // silent：つづきの 新エリアへ すすむ とき（おわりの ひとことは 最後に 1回）
    const keys = Object.keys(ANN_END), k = keys[Math.floor(Math.random() * keys.length)], L = ANN_END[k];
    try{ playOneShot(BASE + "ann_" + k + ".mp3", .7 + Snd.getSeVol() * .6); }catch(_e){}
    try{ g.ui.toast((WHO[L.who] || "") + "：" + L.tx, 2600); }catch(_e){}
}
