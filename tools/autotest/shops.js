// 10けんの お店を、入口で「はいる」→ へやの 中を 歩いて カウンターへ → 全部の しなものを 買う → 歩いて 出口 → 外で 動ける、まで 通す。
// 使い方: node tools/autotest/shops.js（ENV: PORT, OUT=画像の出力先）
const OUT=process.env.OUT; const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html?tips=0&q=0'); await p.waitForFunction(()=>getComputedStyle(document.getElementById('startBtn')).display!=='none',null,{timeout:60000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
const ids=await p.evaluate(async()=>{ const d=await import('./js/df-x-shops.js'); window.__S=d; const g=window.__df.game, ui=window.__df.ui; for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.sv.entered=true; g.entry=null; g.setAuto(false); return d.SHOPS.map((s)=>s.id); });
let ok=0;
for(const id of ids){
  const r=await p.evaluate((id)=>{ const g=window.__df.game, ui=window.__df.ui, S=window.__S, s=S.shopById(id); const bad=[];
    const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const step=(n,o)=>{ for(let i=0;i<n;i++){ g.update(.05,Object.assign({},inp,o||{})); } };
    const walkTo=(tx,tz,stop)=>{ let last=[g.x,g.z], stuck=0; for(let i=0;i<1200;i++){ if(stop()) return true; g.yaw=Math.atan2(tx-g.x,tz-g.z); step(1,{my:1}); if(i%20===19){ if(Math.hypot(g.x-last[0],g.z-last[1])<.2) stuck++; else stuck=0; last=[g.x,g.z]; if(stuck>3) return false; } } return stop(); };
    // 1) 外から 入口へ（店の 南・北・東・西の どれからでも「はいる」が 出るか）
    const sides=[]; for(const [dx,dz] of [[0,6],[0,-6],[6,0],[-6,0]]){ g.ride=null; g.mode='walk'; g.x=s.x+dx; g.z=s.z+dz; step(2); if(g.near&&g.near.kind==='shop'&&g.near.s.id===id) sides.push(dx+','+dz); }
    if(!sides.length) return {bad:['入口の「はいる」が 出ない']};
    const [dx,dz]=sides[0].split(',').map(Number); g.x=s.x+dx; g.z=s.z+dz; step(2); const from=[g.x,g.z]; g.interact(); step(2);
    if(!g.inShop) return {bad:['へやに 入れない']};
    // 2) カウンターまで 歩く
    const INT=window.__shopint.INT[id]; const got=walkTo(INT.counter.x,INT.counter.z,()=>g.near&&g.near.kind==='shopcounter'&&Math.hypot(g.x-INT.counter.x,g.z-INT.counter.z)<4.1); if(!got) bad.push('カウンターに 着かない '+[g.x-INT.cx,g.z-INT.cz].map(v=>v.toFixed(1)));
    // 3) 全部 買う
    g.sv.coins=20000; delete g.sv.meals; delete g.sv.goods; delete g.sv.mealsDone; delete g.sv.goodsDone; g.interact(); for(let k=0;k<20&&ui.dlg;k++) ui.advance();
    if(!ui.modal) bad.push('お店の まどが 出ない');
    const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}); const want=s.items.reduce((t,it)=>t+S.priceOf(s,it,day),0); let n=0;
    for(const it of s.items){ const btn=ui.el.modal.querySelector('[data-buy="'+it.id+'"]'); if(!btn){ bad.push('ボタンなし '+it.id); continue; } if(btn.disabled){ bad.push('おせない '+it.id); continue; } btn.click(); n++; }
    const coins=g.sv.coins, expect=20000-want+1000; if(coins!==expect) bad.push('お金が 合わない '+coins+' ≠ '+expect);
    if(S.triedOf(g.sv,s)!==s.items.length) bad.push('ためした 数 '+S.triedOf(g.sv,s));
    // 2回目：おもちゃ・おみやげは「遊ぶ」（お金は へらない）。ごはんは また 食べられる
    const toy=s.kind==='toy'||s.kind==='goods'; const first=s.items[0]; const before=g.sv.coins; const b2=ui.el.modal.querySelector(toy?'[data-play="'+first.id+'"]':'[data-buy="'+first.id+'"]'); if(!b2) bad.push('2回目の ボタンなし'); else b2.click(); const diff=before-g.sv.coins; if(toy?diff!==0:diff!==S.priceOf(s,first,day)) bad.push('2回目の お金 '+diff);
    // お金が たりない
    g.sv.coins=0; delete g.sv.meals; delete g.sv.goods; g.interact(); for(let k=0;k<20&&ui.dlg;k++) ui.advance(); const dis=[...ui.el.modal.querySelectorAll('[data-buy]')]; if(!dis.length||dis.some((x)=>!x.disabled)) bad.push('お金 0 でも おせる');
    ui.close(); for(let k=0;k<20&&ui.dlg;k++) ui.advance(); g.sv.coins=20000;
    // 4) 出口まで 歩いて 出る
    const out=walkTo(INT.door.x,INT.door.z,()=>g.near&&g.near.kind==='shopexit'); if(!out) bad.push('出口に 着かない '+[g.x-INT.cx,g.z-INT.cz].map(v=>v.toFixed(1))); g.interact(); step(2);
    if(g.inShop) bad.push('外へ 出られない'); if(Math.hypot(g.x-from[0],g.z-from[1])>.6) bad.push('もどる 場所が ちがう '+[g.x,g.z].map(v=>v.toFixed(1)));
    // 5) 外で 動ける（4方向の どれかへ 2m 以上）
    const at=[g.x,g.z]; let moved=0; for(const y of [0,Math.PI/2,Math.PI,-Math.PI/2]){ g.x=at[0]; g.z=at[1]; g.yaw=y; step(12,{my:1}); moved=Math.max(moved,Math.hypot(g.x-at[0],g.z-at[1])); } if(moved<2) bad.push('外で 動けない '+moved.toFixed(1));
    g.x=at[0]; g.z=at[1];
    return {bad, sides:sides.length, bought:n};
  },id);
  if(!r.bad.length) ok++; console.log(id.padEnd(10), r.bad.length?'NG '+r.bad.join(' / '):'OK 買った '+r.bought+'こ・入れる向き '+r.sides);
  if(OUT){ await p.evaluate((id)=>{ const g=window.__df.game; if(g.inShop) window.__shopint.exitShop(g,true); window.__shopint.enterShop(g,window.__S.shopById(id)); g.z-=1; },id); await p.waitForTimeout(5500); await p.screenshot({path:OUT+'/shop_'+id+'.png'}); await p.evaluate(()=>{ const g=window.__df.game; if(g.inShop) window.__shopint.exitShop(g,true); }); }
}
console.log('結果：', ok+'/'+ids.length, '／エラー', errs.length, errs.slice(0,3).join(' | '));
await b.close();})();
