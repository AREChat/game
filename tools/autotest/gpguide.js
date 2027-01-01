// 入口の 案内人（詳しく聞く／入る／やめる）を、まねした コントローラー（navigator.getGamepads を すりかえ）で えらべるか。
// 使い方: node tools/autotest/gpguide.js [id…]（ENV: PORT）  ※実機の コントローラーでの 確認の かわりには ならない
const {chromium}=require('playwright'); let ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{ const pad={id:'Test Pad (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}; window.__pad=pad; Object.defineProperty(navigator,'getGamepads',{configurable:true,writable:true,value:()=>[pad,null,null,null]}); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
// はじめる ボタンが 押せるように なるまで 待つ（2027-01-01：決まった 秒数で 押すと、間に合わない ときに さいしょの 1件が NG に なった）
await p.waitForFunction(()=>{ const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block'&&s.onclick; },null,{timeout:90000}); await p.waitForTimeout(1500);
await p.evaluate(()=>{ const t=document.querySelector('#areTips .ok'); if(t) t.click(); }); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(2500);
await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); });
// sky・mine・worldjet・aurora・loop は ランダムコースターの 中で のる（自分の 入口の 案内人は ない）。parade は のりものでは ない。
const NOGUIDE=['parade','sky','mine','worldjet','aurora','loop'];
if(!ids.length) ids=await p.evaluate((no)=>window.__df.att.map(a=>a.id).filter(id=>!no.includes(id)),NOGUIDE);
const frames=(n)=>p.evaluate((n)=>new Promise(res=>{ let i=0; const f=()=>{ if(++i>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }),n);
const press=async(btn)=>{ await p.evaluate((b)=>{ const q=window.__pad.buttons[b]; q.pressed=true; q.value=1; },btn); await frames(2); await p.evaluate((b)=>{ const q=window.__pad.buttons[b]; q.pressed=false; q.value=0; },btn); await frames(3); };
const state=()=>p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const bs=[...document.querySelectorAll('[data-ch]')]; return {menu:!!(ui.modal&&ui.modal.nav), labels:bs.map(b=>b.textContent), sel:bs.findIndex(b=>b.style.outline&&b.style.outline!=='none'&&!/^none/.test(b.style.outline)), dlg:ui.dlg?ui.dlg.i:null, lines:ui.dlg?ui.dlg.lines.length:0, mode:g.mode}; });
const A=1, DOWN=13; let ok=0;
for(const id of ids){
  const bad=[]; await p.evaluate((id)=>{ const g=window.__df.game; const a=window.__df.att.find(q=>q.id===id); g.guide(a); },id); await frames(4);
  let s=await state(); if(!(s.menu&&s.labels.length===3&&s.sel===0)) bad.push('えらぶ まど '+JSON.stringify(s));
  await press(A); s=await state(); if(!(s.dlg===0&&!s.menu)) bad.push('詳しく聞く '+JSON.stringify(s));
  for(let k=0;k<12&&s.dlg!==null;k++){ await press(A); s=await state(); }
  if(!(s.menu&&s.sel===0)) bad.push('説明の あと まどに もどる '+JSON.stringify(s));
  await press(DOWN); await press(DOWN); s=await state(); if(s.sel!==2) bad.push('下へ 2回で「やめる」 '+JSON.stringify(s));
  await press(A); s=await state(); if(!(!s.menu&&s.mode==='walk')) bad.push('やめる '+JSON.stringify(s));
  await p.evaluate((id)=>{ const g=window.__df.game; g.guide(window.__df.att.find(q=>q.id===id)); },id); await frames(4);
  await press(DOWN); s=await state(); if(!(s.sel===1&&s.labels[1]==='入る')) bad.push('下へ 1回で「入る」 '+JSON.stringify(s));
  await press(A); await frames(10); s=await state(); if(!(!s.menu&&s.mode==='ride')) bad.push('入る '+JSON.stringify(s));
  // つぎの ために おりて、ならんだ 画面や 会話を とじる
  await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; if(g.ride) g.endRide(false); ui.close(); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); }); await frames(6);
  if(!bad.length) ok++; console.log(id.padEnd(12), bad.length?'NG '+bad.join(' / '):'OK');
}
console.log('結果：', ok+'/'+ids.length, '／エラー', errs.length, errs.slice(0,3).join(' | '));
await b.close();})();
