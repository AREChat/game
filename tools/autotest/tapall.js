// タッチ端末のふりで、乗車中の いろいろな 時刻に、見えている ボタンが「本当に 指で おせるか」を しらべる（上に 別の 物が かぶさっていないか）。
// さいごに 本物の タップで「おりる」を おして、おりられるかも 確かめる。
// 使い方: node tools/autotest/tapall.js id…（ENV: VPS=844x390,667x375  T=2,20,60,150,400  PORT  OUT=NGの画像）
const OUT=process.env.OUT; const {chromium}=require('playwright'); const ids=process.argv.slice(2);
const VPS=(process.env.VPS||'844x390').split(',').map(s=>s.split('x').map(Number)); const TS=(process.env.T||'2,12,40,100,240,500').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
let total=0, ng=0;
for(const [vw,vh] of VPS){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html?tips=0&q=0'); await p.waitForFunction(()=>getComputedStyle(document.getElementById('startBtn')).display!=='none',null,{timeout:60000});
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
  for(const id of ids){
    await p.evaluate((id)=>{ const g=window.__df.game, ui=window.__df.ui; if(g.ride) g.endRide(false); ui.close(); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; window.__t0=g.t; g.board(a); },id);
    const bad={}; let seen=0, last=0;
    for(const T of TS){
      const alive=await p.evaluate((T)=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(g.t-window.__t0<T && n++<200000){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='walk'&&!g.ride) return false; } return g.mode!=='walk'; },T);
      if(!alive) break; last=T; await p.waitForTimeout(450);
      const r=await p.evaluate(()=>{ const vis=(e)=>{ for(let x=e;x&&x!==document.documentElement;x=x.parentElement){ const cs=getComputedStyle(x); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.3) return false; } const q=e.getBoundingClientRect(); return q.width>6&&q.height>6&&q.right>0&&q.bottom>0&&q.left<innerWidth&&q.top<innerHeight; };
        const nm=(e)=>!e?'なし':(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className).trim().split(/\s+/).slice(0,2).join('.'))+'「'+(e.textContent||'').trim().slice(0,10)+'」';
        const btns=[...document.querySelectorAll('button,.tb,[role=button]')].filter(vis).filter((e)=>!e.disabled&&!e.parentElement.closest('button,.tb'));
        const out=[]; for(const e of btns){ const q=e.getBoundingClientRect(); let ok=0, cover=null, n=0; for(const [fx,fy] of [[.5,.5],[.3,.5],[.7,.5],[.5,.3],[.5,.7]]){ const x=q.left+q.width*fx, y=q.top+q.height*fy; if(x<0||y<0||x>=innerWidth||y>=innerHeight) continue; n++; const m=document.elementFromPoint(x,y); if(m&&(m===e||e.contains(m))) ok++; else cover=m; } if(n && ok<n) out.push({el:nm(e), ok:ok+'/'+n, cover:nm(cover), box:[q.left,q.top,q.right,q.bottom].map(Math.round)}); }
        return {n:btns.length, out}; });
      seen+=r.n; for(const h of r.out){ const k=h.el.replace(/\d+/g,'#')+' ← '+h.cover.replace(/「.*」/,''); if(!bad[k]) bad[k]={T,...h}; }
      if(OUT && r.out.length) await p.screenshot({path:`${OUT}/tap_${id}_${vw}_${T}.png`});
    }
    // 本物の タップで「おりる」（乗りなおして 20秒の 所で）
    let exit='—';
    await p.evaluate((id)=>{ const g=window.__df.game, ui=window.__df.ui; if(g.ride) g.endRide(false); ui.close(); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.sv.coins=100000; const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<400&&g.ride;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); } },id); await p.waitForTimeout(450);
    const q=await p.evaluate(()=>{ const g=window.__df.game; if(g.mode==='walk') return null; const e=document.getElementById('bExit'); const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return (cs.display!=='none'&&r.width>6)?{x:r.left+r.width/2,y:r.top+r.height/2}:{hidden:true}; });
    if(q && !q.hidden){ const before=await p.evaluate(()=>window.__df.game.mode+'|'+(window.__df.game.ride&&(window.__df.game.ride.ph||window.__df.game.ride.phase||'')));
      await p.touchscreen.tap(q.x,q.y); await p.waitForTimeout(1300);
      let st=await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<20*150 && !(g.mode==='walk'&&!g.ride);i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); } return {walk:g.mode==='walk'&&!g.ride, mode:g.mode}; });
      if(!st.walk){ await p.touchscreen.tap(q.x,q.y); await p.waitForTimeout(1300); st=await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<20*150 && !(g.mode==='walk'&&!g.ride);i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); } return {walk:g.mode==='walk'&&!g.ride, mode:g.mode}; }); exit=st.walk?'OK(2回)':'NG '+st.mode; }
      else exit='OK';
    } else exit=q?'ボタンなし':'乗車が おわっていた';
    const k=Object.entries(bad); total++; if(k.length||/^NG/.test(exit)) ng++;
    console.log((id+' '+vw+'x'+vh).padEnd(20), k.length?'おせない所 '+k.length:'OK', 'ボタン のべ'+seen, '最後の時刻'+last, 'おりる='+exit);
    for(const [n,v] of k) console.log('     ',v.el,'←',v.cover,'点',v.ok,'秒',v.T,JSON.stringify(v.box));
  }
  console.log('ERR', errs.length, errs.slice(0,3).join(' | '));
  await ctx.close();
}
console.log('結果：', (total-ng)+'/'+total);
await b.close();})();
