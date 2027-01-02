// node tools/autotest/btnovl.js id… : 乗車中の いろいろな 時刻で、おせる ボタンどうしが かさなって いないかを 実時間の 画面で しらべる（2026-12-25）。
//  ENV: VPS=844x390,667x375（画面の 大きさ）  T=1,8,20,45,90,150,300,600,900（乗車の 秒）  OUT=重なりの 画面を 保存  PORT  FULL=1（のりばから）
//  ボタン・「おりる」などの 丸ボタン・メニュー・更新 を 対象に、小さい方の 面積の 20%以上が かさなる 組と、字幕(#dfCap span)・操作ヒントが ボタンに 25%以上 かくれる 組を 出す。
const OUT=process.env.OUT; const {chromium}=require('playwright'); const ids=process.argv.slice(2);
const VPS=(process.env.VPS||'844x390,667x375').split(',').map(s=>s.split('x').map(Number)); const TS=(process.env.T||'1,8,20,45,90,150,300,600,900').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids) for(const [vw,vh] of VPS){
  const tch=vw<=900; const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:tch,isMobile:tch,deviceScaleFactor:1}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.addInitScript(()=>{ window.__raf=window.requestAnimationFrame.bind(window); window.__hold=false; window.requestAnimationFrame=(cb)=>window.__raf((ts)=>{ if(window.__hold){ window.requestAnimationFrame(cb); return; } cb(ts); }); });
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForFunction(()=>{ const s=document.getElementById('startBtn'); return s && s.style.display==='inline-block'; },null,{timeout:120000});   // 2027-01-02：準備が おわる まえに 押すと タイトルの まま 調べて いた
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none';},null,{timeout:20000}).catch(()=>{}); await p.waitForTimeout(600); await p.evaluate(()=>{ const l=document.getElementById('loading'); if(l) l.style.display='none'; });
  await p.evaluate(([id,FULL])=>{ const t=document.getElementById('areTips'); if(t) t.remove(); const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; if(!FULL) g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); window.__t0=g.t; g.board(a); window.__hold=true; },[id,!!process.env.FULL]);
  const found={}; let shots=0;
  for(const T of TS){
    const alive=await p.evaluate((T)=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(g.t-window.__t0<T && n++<200000){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='walk'&&!g.ride) return false; } return g.mode!=='walk'; },T);
    if(!alive) break;
    await p.evaluate(()=>{ window.__hold=false; }); await p.waitForTimeout(650); await p.evaluate(()=>{ window.__hold=true; });
    const r=await p.evaluate(()=>{ const vis=(e)=>{ for(let x=e;x&&x!==document.documentElement;x=x.parentElement){ const cs=getComputedStyle(x); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.3) return false; } const q=e.getBoundingClientRect(); return q.width>6&&q.height>6&&q.right>0&&q.bottom>0&&q.left<innerWidth&&q.top<innerHeight; };
      const box=(e)=>{ const q=e.getBoundingClientRect(); return [q.left,q.top,q.right,q.bottom]; };
      const nm=(e)=>(e.id?'#'+e.id:'.'+String(e.className).trim().split(/\s+/).slice(0,2).join('.'))+'「'+(e.textContent||'').trim().slice(0,8)+'」';
      const btns=[...document.querySelectorAll('button,.tb,.xbtn,#arePwaUpdBtn,#areOffFab,#stick,.dfskip,.dfcabbtn,.xsk,.bs')].filter(vis).filter((e)=>!e.parentElement.closest('button,.tb,.xbtn'));
      const texts=[...document.querySelectorAll('#dfCap span,.xhint')].filter(vis);
      const ov=(a,c)=>{ const x=Math.min(a[2],c[2])-Math.max(a[0],c[0]), y=Math.min(a[3],c[3])-Math.max(a[1],c[1]); return x>0&&y>0?x*y:0; }, ar=(a)=>(a[2]-a[0])*(a[3]-a[1]);
      const hit=[]; for(let i=0;i<btns.length;i++){ for(let j=i+1;j<btns.length;j++){ const A=box(btns[i]),C=box(btns[j]); const f=ov(A,C)/Math.min(ar(A),ar(C)); if(f>.2) hit.push([nm(btns[i])+' × '+nm(btns[j]),+f.toFixed(2),A.map(Math.round),C.map(Math.round)]); } for(const t of texts){ const A=box(btns[i]),C=box(t); const f=ov(A,C)/ar(C); if(f>.25) hit.push([nm(btns[i])+' が '+(t.parentElement.id==='dfCap'?'字幕':'ヒント')+'を かくす',+f.toFixed(2),A.map(Math.round),C.map(Math.round)]); } }
      return hit; });
    for(const h of r){ const key=h[0].replace(/「[^」]*」/g,(m)=>m.length>6?m.slice(0,5)+'」':m); if(!found[key]) found[key]={T,f:h[1],a:h[2],c:h[3]}; }
    if(OUT && r.length && shots<3){ shots++; await p.screenshot({path:`${OUT}/bo_${id}_${vw}_${T}.png`}); }
  }
  const k=Object.entries(found);
  console.log((id+' '+vw+'x'+vh).padEnd(18), k.length?'重なり '+k.length:'OK', errs.length?'ERR '+JSON.stringify(errs.slice(0,2)):'');
  for(const [n,v] of k) console.log('     ',n,'初回(秒)',v.T,'割合',v.f,JSON.stringify(v.a),JSON.stringify(v.c));
  await ctx.close();
}
await b.close();})();
