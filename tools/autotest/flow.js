// node flow.js id [maxSec]  : queue→preshow→ride→dismount→exit を自動で通し、カメラ位置の飛びを調べる
const {chromium}=require('playwright');
const id=process.argv[2], MAX=+process.argv[3]||900;
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:480,height:270}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
const out=await p.evaluate(async ([id,MAX])=>{
  const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null;
  const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'};
  g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null;
  g.board(a);
  const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
  let prev=null, jumps=[], phases=[], lastKey="", t=0, left=false, still=0, started=false, rideSeen=false;
  const key=()=>{const R=g.ride; return g.mode+"|"+(R&&R.a&&R.a.id)+"|"+(R&&R.a&&R.a.kind==="queue"?"Q":"")+"|"+(R&&(R.ph||R.phase||""))};
  for(let i=0;i<MAX*20;i++){
    g.update(.05,inp); if(ui.dlg) ui.advance(); t+=.05;
    let e; try{ e=g.camera().eye; }catch(_e){ e=null; }
    const k=key(); if(k!==lastKey){ phases.push([+t.toFixed(1),k,e?e.map(v=>+v.toFixed(1)):null]); lastKey=k; }
    if(e&&prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>2.2) jumps.push([+t.toFixed(2),+d.toFixed(1),k,prev.map(v=>+v.toFixed(1)),e.map(v=>+v.toFixed(1))]); }
    prev=e;
    if(g.mode==='ride') rideSeen=true;
    if(g.mode==='walk' && rideSeen && g.ride==null){ still++; if(still>60) break; } else still=0;
  }
  return {t:+t.toFixed(1), mode:g.mode, phases:phases.slice(0,60), jumps:jumps.slice(0,40), nj:jumps.length, pos:[g.x,g.z]};
},[id,MAX]);
console.log(JSON.stringify(out,null,0));
console.log('ERR',JSON.stringify(errs.slice(0,5)));
await b.close();})();
