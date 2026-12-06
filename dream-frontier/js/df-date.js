// ===== ドリームフロンティア：ひづけ（きせつ）せってい（2026-12-06）=====
//  ふだんは「いまの ひづけ」。 ⚙ せっていの「ひづけ」で はる・なつ・あき・ふゆを えらぶと、 そのきせつの ひづけとして あつかう。
//  きせつで えんしゅつが かわる のりものは、 ぜんぶ dfNow(g) / dfSeason(g) を みる（のるときに よみこむ）。
const REP = [null, [3, 15], [6, 20], [9, 20], [11, 15]];   // はる=4/15, なつ=7/20, あき=10/20, ふゆ=12/15（0 はじまりの つき）
export const SEAS = ["auto", "spring", "summer", "autumn", "winter"];
export function dfMode(g){
    if(g && g._dfd != null) return g._dfd | 0;
    try{ return (window.AREsettings && window.AREsettings.get().dfd) | 0; }catch(_e){ return 0; }
}
// ひづけ（Date）：せっていが あれば その きせつの だいひょうび（じこくは いまの まま）
export function dfNow(g){
    const m = dfMode(g), now = new Date(); if(!m || !REP[m]) return now;
    const r = REP[m]; return new Date(now.getFullYear(), r[0], r[1], now.getHours(), now.getMinutes(), now.getSeconds());
}
export function dfSeason(g){
    const mo = dfNow(g).getMonth() + 1;
    return mo >= 3 && mo <= 5 ? "spring" : mo >= 6 && mo <= 8 ? "summer" : mo >= 9 && mo <= 11 ? "autumn" : "winter";
}
export const dfIsAuto = (g) => !dfMode(g);
