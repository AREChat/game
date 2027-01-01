// ===== あるいている ときの 声（2026-11-30 #142）=====
//  のりものに のって いない ときの 声：パレードの じっきょう（ひろばの ちかくに いる ときだけ）と、ミステリー・マナーの きんこ（てがかり・ひらく・まちがえる）。
//  声は df-voice.js の 1本道（のりものの 声と かさならない）。字幕は ふつうの のりもの と おなじ ばしょに 出る。声は すべて オリジナルの 音声合成。
import {speak, capShow, preloadVoices, stopVoices} from "./df-voice.js";
import {PARADE_K, PARADE, PUZZLE} from "./df-walkvoice-lines.js";

const PLAZA = [0, 17], NEAR = 32;       // パレードの ひろばの まんなか／この きょりより とおいと 声は 出さない
const R = {cap: null, voices: []};       // 字幕の いれもの（のりもの いがいの とき）
let st = {cyc: -1, done: {}, pre: false};

export function wvReset(){ st = {cyc: -1, done: {}, pre: false}; R.cap = null; }
function say(g, L){ speak(g, R, L.id, L.who, L.tx, L.d, false, {}); }
// できごとの 声：key＝PUZZLE の キー
export function wvSay(g, key){ const L = PUZZLE[key]; if(L && (g.mode === "walk" || g.mode === "talk")) say(g, L); }
// まいフレーム（あるいている とき）：パレードの 声と、字幕の ひょうじ
export function wvTick(g){
    if(g.mode === "walk" || g.mode === "talk"){
        const ps = g.paradeState();
        if(!ps.on){ st.cyc = -1; }
        else {
            // 2027-01-01：パレード 1回に つき、せりふは 1本ずつ 1回だけ。まえは むかしの「150秒ごとの パレード」の 区切りが 残っていて、
            //   区切りが せりふの 直後に 来ると 同じ せりふが もう一度 鳴った。 しばらく（200秒より 長く）見て いなければ、次の 回の パレード。
            const now = Date.now(); if(st.cyc !== 1 || now - st.at > 200000){ st.cyc = 1; st.done = {}; } st.at = now;
            if(!st.pre && Math.hypot(g.x - PLAZA[0], g.z - PLAZA[1]) < NEAR + 25){ st.pre = true; preloadVoices(PARADE.map((L) => L.id)); }
            if(Math.hypot(g.x - PLAZA[0], g.z - PLAZA[1]) < NEAR){
                for(let i = 0; i < PARADE.length; i++){
                    if(st.done[i] || ps.k < PARADE_K[i]) continue;
                    st.done[i] = 1; if(ps.k - PARADE_K[i] > 4) continue;   // とちゅうから ひろばに きた：もう すぎた せりふは とばす
                    say(g, PARADE[i]); break;                              // 1フレームに 1つ
                }
            }
        }
        capShow(R, g);   // 声の じゅんばんの すすめ（voiceTick）と 字幕の ひょうじ・けす
    }
}
