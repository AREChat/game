// node tools/autotest/kbchoice.js [id…] : キーボードだけで 入口の 案内人の まど（詳しく聞く／入る／やめる）を えらべるか（← → と A D）。メニューの ↑↓ も 確かめる。PORT で ポート
//  ※はじめの「あそぶ！」は ボタンを 押して 始める（Enter は「はじめての 案内」を とじるのに 使われ、始まらないことが ある）
const {chromium}=require('playwright'); let ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:120000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(2000);
await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t&&!t.hidden){ const o=t.querySelector('.ok'); if(o) o.click(); } const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); });
const frames=(n)=>p.evaluate((n)=>new Promise(res=>{ let i=0; const f=()=>{ if(++i>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }),n);
const key=async(k)=>{ await p.keyboard.down(k); await frames(3); await p.keyboard.up(k); await frames(3); };
const state=()=>p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const bs=[...document.querySelectorAll('[data-ch]')]; return {modal:!!ui.modal, n:bs.length, sel:bs.findIndex(x=>x.style.outlineStyle==='solid'), padsel:(document.querySelector('#modal .padsel')||{}).textContent||'', dlg:!!ui.dlg, mode:g.mode}; });
const NOGUIDE=['parade','sky','mine','worldjet','aurora','loop'];
if(!ids.length) ids=await p.evaluate((no)=>window.__df.att.map(a=>a.id).filter(id=>!no.includes(id)),NOGUIDE);
let ok=0;
for(const id of ids){
  const bad=[]; await p.evaluate((id)=>window.__df.game.guide(window.__df.att.find(q=>q.id===id)),id); await frames(3);
  let s=await state(); if(!(s.modal&&s.n===3&&s.sel===0)) bad.push('まど '+JSON.stringify(s));
  for(const [k,want] of [['ArrowRight',1],['ArrowRight',2],['ArrowLeft',1],['KeyD',2],['KeyA',1]]){ await key(k); s=await state(); if(s.sel!==want) bad.push(k+'→'+s.sel+'（'+want+' のはず）'); }
  await key('Enter'); await frames(4); s=await state(); if(!(!s.modal&&s.mode==='ride')) bad.push('Enter で「入る」 '+JSON.stringify(s));
  await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; if(g.ride) g.endRide(false); ui.close(); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); }); await frames(4);
  if(!bad.length) ok++; console.log(id.padEnd(12), bad.length?'NG '+bad.join(' / '):'OK');
}
await key('KeyM'); await key('ArrowDown'); const a=(await state()).padsel; await key('ArrowDown'); const c=(await state()).padsel; await key('KeyM'); const m=await state();   // 小さい画面の メニューは 1列なので ↑↓ で 確かめる
console.log('メニュー', a&&c&&a!==c&&!m.modal?'OK':'NG', JSON.stringify([a,c,m.modal]));
console.log('OK', ok, '/', ids.length, 'ERR', JSON.stringify(errs.slice(0,3)));
await b.close();})();
