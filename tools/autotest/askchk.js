// ドラマの 乗り物の 大事な 場面の「A・タップ」ボタンが、画面の どの 場所でも おせるか（elementFromPoint で 6点）。
// 使い方: node tools/autotest/askchk.js meiji aigaku kiki shoku devil   （ENV: VPS=320x568,844x390  OUT=撮影の出力先  PORT）
const OUT=process.env.OUT; const {chromium}=require('playwright'); const ids=process.argv.slice(2);
const VPS=(process.env.VPS||'320x568,844x390').split(',').map(s=>s.split('x').map(Number));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids) for(const [vw,vh] of VPS){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
  const ok=await p.evaluate((id)=>{ const t=document.getElementById('areTips'); if(t) t.remove(); const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const u=g.update.bind(g);
    for(let i=0;i<60000;i++){ u(.05,inp); if(ui.dlg) ui.advance(); const R=g.ride; if(R&&R.ask&&!R.ask.done&&R.t>R.ask.t0+.4){ g.update=function(){}; return true; } if(!R) break; } return false; },id);
  await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{ const btns=[...document.querySelectorAll('#xRoot button')].filter(b=>getComputedStyle(b).display!=='none'); const c=document.querySelector('#dfCap span'); const rc=(e)=>{ if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]; }; const hit=btns.map(b=>{const q=b.getBoundingClientRect(); let n=0,tot=0; for(const fx of [.15,.5,.85]) for(const fy of [.3,.7]){ tot++; const e=document.elementFromPoint(q.left+q.width*fx,q.top+q.height*fy); if(e===b) n++; else if(tot===2) window.__top=(e&&(e.id||e.className||e.tagName))+' pe='+getComputedStyle(b).pointerEvents; } return n+'/'+tot+' '+(window.__top||''); }); return {hit, btn:btns.map(b=>({t:b.textContent, r:rc(b)})), cap:rc(c)}; });
  console.log(id, vw+'x'+vh, ok, JSON.stringify(r), errs.length?JSON.stringify(errs):'');
  if(OUT) await p.screenshot({path:`${OUT}/ask_${id}_${vw}.png`});
  await ctx.close();
}
await b.close();})();
