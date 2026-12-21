// ===== ドリームフロンティア：ひづけ（きせつ）せってい（2026-12-06）=====
//  ふだんは「いまの ひづけ」。 ⚙ せっていの「ひづけ」で はる・なつ・あき・ふゆを えらぶと、 そのきせつの ひづけとして あつかう。
//  きせつで えんしゅつが かわる のりものは、 ぜんぶ dfNow(g) / dfSeason(g) を みる（のるときに よみこむ）。
const REP = [null, [3, 15], [6, 20], [9, 20], [11, 15], [0, 1], [0, 15]];   // はる=4/15, なつ=7/20, あき=10/20, ふゆ=12/15（クリスマス）, お正月=1/1, ふゆ=1/15（0 はじまりの つき）
export const SEAS = ["auto", "spring", "summer", "autumn", "winter"];
export function dfMode(g){
    if(g && g._dfd != null) return g._dfd | 0;
    try{ return (window.AREsettings && window.AREsettings.get().dfd) | 0; }catch(_e){ return 0; }
}
// ひづけ（Date）：せっていが あれば その きせつの だいひょうび（じこくは いまの まま）
export function dfNow(g){
    const m = dfMode(g), now = new Date(); if(!m || !REP[m]) return now;
    const r = REP[m], y = now.getFullYear() + ((m === 5 || m === 6) && now.getMonth() === 11 ? 1 : 0);   // お正月・1月：12月に えらんだら つぎの年
    return new Date(y, r[0], r[1], now.getHours(), now.getMinutes(), now.getSeconds());
}
// きせつ（えんしゅつ）：はる＝2/1〜5/31・なつ＝6/1〜8/31・あき＝9/1〜11/30・ふゆ＝12/1〜1/31（2026-12-21）
export function dfSeason(g){
    const mo = dfNow(g).getMonth() + 1;
    return mo >= 2 && mo <= 5 ? "spring" : mo >= 6 && mo <= 8 ? "summer" : mo >= 9 && mo <= 11 ? "autumn" : "winter";
}
// BGM の くぶん（ドライブの フォルダ dream-frontier_<なまえ> と おなじ 名前）：
//  christmas＝12/1〜12/25／NewYear＝12/26〜1/3／winter＝1/4〜1/31／autumn＝9/1〜11/30／""＝2/1〜8/31（はる・なつも「ふつう」＝bgm-classical だけ）
export function dfBgmPeriod(g){
    const d = dfNow(g), mo = d.getMonth() + 1, day = d.getDate();
    if(mo === 12) return day <= 25 ? "christmas" : "NewYear";
    if(mo === 1) return day <= 3 ? "NewYear" : "winter";
    return mo >= 9 && mo <= 11 ? "autumn" : "";
}
export const dfIsAuto = (g) => !dfMode(g);
// えんしゅつの 6くぶん：christmas（12/1〜12/25）／newyear（12/26〜1/3）／winter（1/4〜1/31）／spring／summer／autumn（2026-12-21）
export function dfPeriod(g){
    const d = dfNow(g), mo = d.getMonth() + 1, day = d.getDate();
    if(mo === 12) return day <= 25 ? "christmas" : "newyear";
    if(mo === 1) return day <= 3 ? "newyear" : "winter";
    return mo >= 2 && mo <= 5 ? "spring" : mo >= 6 && mo <= 8 ? "summer" : "autumn";
}
// お正月の 年（12/26〜12/31 は つぎの年）
export function dfNewYear(g){ const d = dfNow(g); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); }
