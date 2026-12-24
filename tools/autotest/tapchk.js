// 上の 大事な ボタンを、本物の タップ と マウス クリックで おせるか（2回ある ので 両方）。使い方: node tools/autotest/tapchk.js meiji kiki …（ENV: PORT）
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids) for(const touch of [true,false]){
  const ctx=await b.newContext(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
  const res=[];
  for(let n=0;n<2;n++){
    const ok=await p.evaluate(([id,n])=>{ const t=document.getElementById('areTips'); if(t) t.remove(); const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      if(n===0){ g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); g.board(a); window.__u=g.update.bind(g); g.update=function(){}; }
      for(let i=0;i<60000;i++){ window.__u(.05,inp); if(ui.dlg) ui.advance(); const R=g.ride; if(R&&R.ask&&!R.ask.done&&R.t>R.ask.t0+.4) return true; if(!R) break; } return false; },[id,n]);
    if(!ok){ res.push('ask'+n+': でない'); break; }
    await p.waitForTimeout(300);
    const box=await p.evaluate(()=>{ const bt=[...document.querySelectorAll('#xRoot button')].find(b=>getComputedStyle(b).display!=='none'); if(!bt) return null; const q=bt.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2]; });
    if(!box){ res.push('ask'+n+': ボタンなし'); break; }
    if(touch) await p.touchscreen.tap(box[0],box[1]); else await p.mouse.click(box[0],box[1]);
    const done=await p.evaluate(()=>{ const R=window.__df.game.ride; return !!(R&&R.ask&&R.ask.done); });
    res.push('ask'+n+': '+(done?'押せた':'押せない'));
    await p.evaluate(()=>{ const g=window.__df.game, inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<400&&g.ride&&g.ride.ask;i++) window.__u(.05,inp); });
  }
  console.log(id, touch?'タッチ':'マウス', res.join(' / '), errs.length?JSON.stringify(errs):'');
  await ctx.close();
}
await b.close();})();
