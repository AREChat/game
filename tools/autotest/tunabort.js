// node tunabort.js id… : のりば⇔本編の「つなぎトンネル」を 通って いる 最中に、おりる／とばす／メニューキーを 押す（2026-12-31）
//  トンネルの 中（g.tb が ある 間）の 操作で、固まらず・エラーなく・歩ける ところまで 戻れるかを 調べる。
//  PH="out,in"（出る／入る）  ACT="act2,skip,esc"  AT="0.3,1.2"（トンネルに 入ってから 何秒で 押すか）  PORT（既定 8098）
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
const PHS=(process.env.PH||'out,in').split(','), ACTS=(process.env.ACT||'act2,skip,esc').split(','), ATS=(process.env.AT||'0.3,1.2').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']}); let total=0,bad=0,skipped=0;
for(const id of ids){
 const p=await b.newPage({viewport:{width:320,height:180}}); let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 for(const ph of PHS) for(const act of ACTS) for(const at of ATS){
  errs=[]; await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ localStorage.clear(); }); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(700);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  const r=await p.evaluate(([id,ph,act,at])=>{ const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'};
    g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null; g.board(a);
    const inp=()=>({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}); const step=()=>{ g.update(.05,inp()); if(ui.dlg) ui.advance(); };
    let hit=false; for(let i=0;i<60000;i++){ step(); if(g.tb&&g.tb.k===ph&&g.mode==='ride'){ hit=true; break; } if(g.mode==='walk'&&!g.ride&&i>100) break; }
    if(!hit) return {nohit:true};
    for(let i=0;i<Math.round(at/.05);i++) step();
    if(g.mode!=='ride') return {nohit:true};
    const pre={u:g.ride&&g.ride.u, stn:g.ride&&g.ride.a&&g.ride.a.stn||'', tb:g.tb&&g.tb.k||''};
    if(act==='skip') g.secretSkip(); else { const e=inp(); e[act]=true; g.update(.05,e); }
    let walk=null; for(let i=0;i<60000;i++){ step(); if(g.mode==='walk'&&!g.ride&&!g.dm){ walk=+(i*.05).toFixed(1); break; } }
    for(let i=0;i<20;i++){ const q=inp(); q.my=1; g.update(.05,q); }
    const cap=document.getElementById('dfCap'), capOn=cap&&cap.getClientRects().length&&getComputedStyle(cap).display!=='none'&&+getComputedStyle(cap).opacity>.2&&cap.textContent.trim();
    const inside=(g.world.solids||[]).find(s=>Math.hypot(g.x-s.x,g.z-s.z)<s.r+.15);
    return {pre,walk,mode:g.mode,ride:!!g.ride,dm:!!g.dm,tb:!!g.tb,x:+g.x.toFixed(1),z:+g.z.toFixed(1),cap:capOn||'',cls:document.body.className,inside:!!inside,modal:!!ui.modal}; },[id,ph,act,at]);
  if(r.nohit){ skipped++; console.log(id,ph,act,at,'（この 場面は なかった）'); continue; }
  const bads=[]; if(r.walk===null) bads.push('STUCK'); if(r.ride||r.mode!=='walk') bads.push('RIDE'); if(r.tb) bads.push('TB'); if(!isFinite(r.x)||!isFinite(r.z)||Math.abs(r.x)>400||Math.abs(r.z)>400) bads.push('POS '+r.x+','+r.z); if(r.inside) bads.push('かべの中'); if(r.cap) bads.push('字幕のこり'); if(/\briding\b|\bx-mod\b/.test(r.cls||'')) bads.push('CLASS '+r.cls); if(errs.length) bads.push('ERR '+errs.slice(0,2).join(' / '));
  total++; if(bads.length) bad++;
  console.log(id,ph,act,at,bads.length?'NG':'OK','押した時:',r.pre.stn||'本編',r.pre.tb||'-','歩けるまで',r.walk, r.modal?'（まど あり）':'', bads.join(' ; '));
 }
 await p.close();
}
console.log('合計',total,'回、NG',bad,'回（場面なし',skipped,'）'); await b.close();})();
