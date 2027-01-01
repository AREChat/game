// node tools/autotest/datescan.mjs   2027〜2029年の 全部の日（うるう日も）× 6つの時刻 × ⚙の「ひづけ」0〜7 で、季節・年の表示・待ち時間の計算が おかしくならないか（ブラウザなし）
const RealDate = Date; let NOW = 0;
globalThis.Date = class extends RealDate { constructor(...a){ if(a.length) super(...a); else super(NOW); } static now(){ return NOW; } };
const D = await import('../../dream-frontier/js/df-date.js'), W = await import('../../dream-frontier/js/df-wait.js');
const PER = new Set(['christmas', 'yearend', 'newyear', 'winter', 'spring', 'summer', 'autumn']), SEA = new Set(['spring', 'summer', 'autumn', 'winter']);
let n = 0, ng = []; const bad = (m) => { if(ng.length < 20) ng.push(m); else ng.push(''); };
for(let t = new RealDate(2027, 0, 1); t.getFullYear() < 2030; t = new RealDate(t.getFullYear(), t.getMonth(), t.getDate() + 1)){
  for(const h of [0, 5, 10, 16, 19, 23]){
    NOW = new RealDate(t.getFullYear(), t.getMonth(), t.getDate(), h, 30).getTime();
    for(let dfd = 0; dfd < 8; dfd++){
      const g = {_dfd: dfd}; n++;
      const p = D.dfPeriod(g), s = D.dfSeason(g), y = D.dfNewYear(g), yt = D.dfYearText(g), d = D.dfNow(g), b = D.dfBgmPeriod(g);
      if(!PER.has(p) || !SEA.has(s) || !Number.isFinite(y) || !/^(LAST|START) 20\d\d$/.test(yt) || isNaN(d) || !['', 'christmas'].includes(b)) bad([t.toDateString(), h, dfd, p, s, y, yt, b].join(' '));
      if(dfd === 0 && (d.getMonth() !== t.getMonth() || d.getDate() !== t.getDate())) bad('auto date differs ' + t.toDateString());
    }
    const w = W.waitMinutes('cosmo', new Date()); if(![0, 1.25, 2, 3, 6].includes(w)) bad('wait ' + w + ' ' + t.toDateString() + ' ' + h);
  }
}
// まち時間ひょうの「導入いらいの へいきん」は 日が たつほど 計算が ふえる：開くのに かかる時間
const ids = ['randcoaster', 'cosmo', 'drop', 'cheese', 'splash', 'aigaku', 'meiji', 'kiki', 'shoku', 'devil', 'ghost', 'wheel', 'ship', 'safari', 'yarisugi'];
const times = {};
for(const y of [2027, 2028, 2030, 2036]){ NOW = new RealDate(y, 0, 2, 12).getTime(); const a = performance.now(); for(const id of ids){ const r = W.history(id, new Date()); if(!Number.isFinite(r.avg) || !Number.isFinite(r.max)) bad('history ' + id + ' ' + y); W.dayCurve(id, new Date()); } times[y] = Math.round(performance.now() - a) + 'ms'; }
console.log('調べた組', n, 'NG', ng.length, ng.slice(0, 10));
console.log('まち時間ひょうの 計算時間（この環境）', JSON.stringify(times));
