// node darkcheck.js id... : 乗車→降車→出口 のあいだに、画面を くらくする しくみ（#fade の go、coaster の gfx.fade）が 動いた回数と時刻を出す
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids){
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1800);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1000);
const out=await p.evaluate(([id])=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id;
 const calls=[]; const od=ui.dissolve.bind(ui); ui.dissolve=function(ms){ const r=od(ms); calls.push([+g.t.toFixed(2), g.mode, g.ride&&g.ride.a&&g.ride.a.id||null, g.ride?+(+g.ride.t||0).toFixed(1):null, r?'dissolve':'dissolve(使えず)']); return r; }; const of=ui.fade.bind(ui); ui.fade=function(){ calls.push([+g.t.toFixed(2), g.mode, g.ride&&g.ride.a&&g.ride.a.id||null, g.ride?+(+g.ride.t||0).toFixed(1):null, this._quiet?'quiet':'DARK']); return of(); };
 { const q0=ui._quiet; ui._quiet=true; try{ g.board(a); }finally{ ui._quiet=q0; } } const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let maxFade=0, fadeT=[], endRide=false; let walkN=0;
 for(let i=0;i<60000;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); const R=g.ride; if(R&&R.gfx&&R.gfx.fade>.05){ maxFade=Math.max(maxFade,R.gfx.fade); if(!fadeT.length||fadeT[fadeT.length-1][1]<R.t-1) fadeT.push([+(+R.t).toFixed(1),+(+R.t).toFixed(1)]); else fadeT[fadeT.length-1][1]=+(+R.t).toFixed(1); } if(g.mode==='walk'){ if(++walkN>60) break; } }
 // MutationObserver は 非同期なので すこし まつ
 return {calls,maxFade:+maxFade.toFixed(2),fadeT,mode:g.mode}; },[id]);
const dark=out.calls.filter(c=>c[4]==='DARK'), dis=out.calls.filter(c=>/dissolve/.test(c[4])); console.log(id.padEnd(9),'暗くなる',dark.length,JSON.stringify(dark),' ディゾルブ',dis.length,JSON.stringify(dis),' gfx.fade max',out.maxFade,JSON.stringify(out.fadeT),'mode',out.mode,'ERR',JSON.stringify(errs.slice(0,2)));
await p.close(); }
await b.close();})();
