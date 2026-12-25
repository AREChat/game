// hudride.js port WxH[T] id [step秒] : 通しプレイの とちゅう（step秒ごと）に 長い お知らせを 出して、画面の 部品と 重なる所を 調べる
const {chromium}=require('playwright');
const [port,size,id,step='20']=process.argv.slice(2);
const touch=size.endsWith('T'); const [vw,vh]=size.replace('T','').split('x').map(Number);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:vw,height:vh},timezoneId:'Asia/Tokyo',serviceWorkers:'block',hasTouch:touch,isMobile:touch});
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:'+port+'/dream-frontier/index.html');
await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:120000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(600);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const s=document.createElement('style'); s.textContent='*{transition:none!important;animation:none!important}'; document.head.appendChild(s);});
const res=await p.evaluate(async ([id,STEP])=>{
  const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null;
  const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'};
  g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null; g.board(a);
  const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
  const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const vis=(el)=>{ for(let e=el;e&&e!==document.body;e=e.parentElement){ const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05) return null; } const r=el.getBoundingClientRect(); return r.width>1&&r.height>1?r:null; };
  const ov=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  const f=(r)=>[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];
  const SEL='.xtop .xpill, .xh.xtop, #rideHud.on span, #hudObj, #hud .pill, #dfDateBtn, #teleBtn, #autoBtn, .xbtn, .xcap, .xhint, .xfl, #prompt, #dlg';
  const hits={}; let samples=0, rideSeen=false, still=0, t=0, maxSteps=3000*20;
  const n=Math.round(+STEP*20);
  for(let i=0;i<maxSteps;i++){
    g.update(.05,inp); if(ui.dlg) ui.advance(); t+=.05;
    if(g.mode==='ride') rideSeen=true;
    if(g.mode==='walk'&&rideSeen&&g.ride==null){ still++; if(still>3) break; } else still=0;
    if(i%n!==40) continue;
    ui.toast('🔔 年末の えんしゅつ：ちょうちんの あかりと 除夜の鐘で、今年を しめくくろう',60000);
    await raf(); samples++;
    const to=document.getElementById('toast'); const tr=vis(to); if(!tr) continue;
    for(const el of document.querySelectorAll(SEL)){ if(el===to||to.contains(el)) continue; const r=vis(el); if(!r) continue; if(el.matches('.xh.xtop')&&el.querySelector('.xpill')) continue; const area=ov(r,tr); if(area>40){ const k=(el.id?'#'+el.id:el.tagName+'.'+el.className)+' @'+g.mode+'/'+((g.ride&&g.ride.a&&g.ride.a.kind)||''); if(!hits[k]||hits[k].area<area) hits[k]={area:Math.round(area),t:+t.toFixed(0),el:f(r),toast:f(tr),text:(el.textContent||'').slice(0,40)}; } }
  }
  return {t:+t.toFixed(0), mode:g.mode, samples, hits};
},[id,step]);
console.log(id, size, 't='+res.t, res.mode, 'samples='+res.samples, Object.keys(res.hits).length?'NG '+JSON.stringify(res.hits):'ok', errs.length?'ERR '+JSON.stringify(errs.slice(0,3)):'');
await b.close();})();
