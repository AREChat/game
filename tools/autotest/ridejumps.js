// node ridejumps.js id... : 乗車中（のりばを とばして）の カメラの 大きな 飛び（場面の きりかえ）を、乗車時間 R.t つきで 出す
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const TH=+(process.env.TH||30);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids){
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1800);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1000);
const out=await p.evaluate(([id,TH])=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; g.board(a);
 const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const J=[]; let prev=null; let n=0;
 for(let i=0;i<60000;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode!=='ride'||!g.ride) break; const R=g.ride; if(R.a&&/^stn_/.test(R.a.id||'')) break; const c=g.camera(); const e=c.eye; if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH) J.push([+(+R.t).toFixed(2), +d.toFixed(0), prev.map(v=>+v.toFixed(0)), e.map(v=>+v.toFixed(0)), R.ai!=null?R.ai:null, R.mi!=null?R.mi:null]); } prev=e.slice(); n=i; }
 const R=g.ride; return {J, steps:n, endT:R&&+(+R.t).toFixed(1), mode:g.mode};},[id,TH]);
console.log(id.padEnd(9),'steps',out.steps,'endT',out.endT,'mode',out.mode,'jumps',out.J.length,'ERR',JSON.stringify(errs.slice(0,2))); for(const j of out.J) console.log('   ',JSON.stringify(j));
await p.close(); }
await b.close();})();
