// 実時間で：乗りはじめの 知らせ(toast)・場所表示(.xtop)・字幕(#dfCap)の 重なりを 調べる。使い方: node tools/autotest/toastchk.js wheel cosmo …（ENV: VPS WAITS OUT ALL FULL PORT）
const OUT=process.env.OUT; const {chromium}=require('playwright'); const ids=process.argv.slice(2);
const VPS=(process.env.VPS||'320x568,390x844').split(',').map(s=>s.split('x').map(Number)); const WAITS=(process.env.WAITS||'1500').split(',').map(Number); const STN=!process.env.FULL;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
for(const id of ids) for(const [vw,vh] of VPS){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,deviceScaleFactor:1}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none';},null,{timeout:15000}).catch(()=>{}); await p.waitForTimeout(500);
  await p.evaluate(([id,STN])=>{ const t=document.getElementById('areTips'); if(t) t.remove(); const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; if(STN) g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); g.board(a); },[id,STN]);
  let k=0;
  for(const w of WAITS){ await p.waitForTimeout(w); k++;
    const r=await p.evaluate(()=>{ const vis=(e)=>{ if(!e) return null; for(let x=e;x&&x!==document.documentElement;x=x.parentElement){ const cs=getComputedStyle(x); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.3) return null; } const rs=[]; const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(!n.textContent.trim()) continue; const rg=document.createRange(); rg.selectNodeContents(n); for(const q of rg.getClientRects()) if(q.width>3) rs.push(q); } if(!rs.length) return null; const l=Math.min(...rs.map(q=>q.left)),t=Math.min(...rs.map(q=>q.top)),rr=Math.max(...rs.map(q=>q.right)),bb=Math.max(...rs.map(q=>q.bottom)); return {l:Math.round(l),t:Math.round(t),r:Math.round(rr),b:Math.round(bb)}; };
      const toast=vis(document.querySelector('#toast.on')); const tops=[...document.querySelectorAll('.xtop')].map(vis).filter(Boolean); const cap=vis(document.getElementById('dfCap'))||vis(document.querySelector('.xcap'));
      const hit=(a,c)=>a&&c&&Math.min(a.r,c.r)-Math.max(a.l,c.l)>2&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>2;
      return {toast, tops, cap, toastHit: tops.some(t=>hit(toast,t)), capMid: cap? cap.t < innerHeight*0.55 : false}; });
    console.log(id, vw+'x'+vh, 'w'+k, JSON.stringify(r), errs.length?JSON.stringify(errs.slice(0,2)):'');
    if(OUT && (r.toastHit||r.capMid||process.env.ALL)) await p.screenshot({path:`${OUT}/t_${id}_${vw}_${k}.png`});
  }
  await ctx.close();
}
await b.close();})();
