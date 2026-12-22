// node hudfit.js : スマホの 画面（320x568・360x640・390x844・280x653 タッチあり）で、おもな ボタン・表示（#hudObj #bTp #bAuto #arePwaUpdBtn #bMenu #dfDateBtn #areNetBadge #areGear #areOffFab #engineTag #prompt など）の 四角の かさなりを 数え、画面を /tmp/lay/fix_<サイズ>.png に 保存する（2026-12-23）。「重なり []」が 理想（280px は 折りたたみスマホの 外側画面ぐらいの せまさで、更新×日付ボタンの かさなりは 未対応）
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const [vw,vh] of [[320,568],[360,640],[390,844],[280,653]]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,deviceScaleFactor:2}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; for(let k=0;k<60&&ui.dlg;k++) ui.advance(); ui.hud(g);});
  await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const sel=['#hudObj','#bTp','#bAuto','#arePwaUpdBtn','#bMenu','#dfDateBtn','#areNetBadge','#areGear','#areOffFab','#engineTag','#hudStamps','#hudCoins','#prompt'];
    const E=sel.map(s=>{const e=document.querySelector(s); if(!e) return null; const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') return null; const r=e.getBoundingClientRect(); if(r.width<2) return null; return {s,t:(e.innerText||'').trim().slice(0,28),l:Math.round(r.left),t0:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)};}).filter(Boolean);
    const ov=[]; for(let i=0;i<E.length;i++) for(let j=i+1;j<E.length;j++){const a=E[i],c=E[j]; const w=Math.min(a.r,c.r)-Math.max(a.l,c.l), h=Math.min(a.b,c.b)-Math.max(a.t0,c.t0); if(w>2&&h>2) ov.push(a.s+' x '+c.s+' ['+w+'x'+h+']');}
    return {E,ov};});
  console.log(vw+'x'+vh,'ERR',JSON.stringify(errs),'\n  hudObj',JSON.stringify(r.E.find(e=>e.s==='#hudObj')),'\n  netBadge',JSON.stringify(r.E.find(e=>e.s==='#areNetBadge')),'\n  重なり',JSON.stringify(r.ov));
  await p.screenshot({path:`/tmp/fix_${vw}x${vh}.png`});
  await ctx.close();
}
await b.close();})();
