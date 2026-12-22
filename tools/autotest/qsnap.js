// node qsnap.js id prefix t1 t2 ... ; t = 秒（"e3" = 待ち列おわりから3秒後）。待ち列(ride=queue)を直接 R.t で撮る
const {chromium}=require('playwright');
const [id,pre,...ts]=process.argv.slice(2); const W=+(process.env.W||960), H=+(process.env.H||540);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(([id])=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=false; g._wk=null; const a=window.__df.att.find(q=>q.id===id); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); window.__upd=g.update.bind(g); g.update=function(){}; },[id]);
const info=await p.evaluate(()=>{const R=window.__df.game.ride; return {k:R&&R.a&&R.a.id, secs:R&&R.secs, walk:R&&R.walk, w:R&&R.w, gx:R&&R.gExit}}); console.log(JSON.stringify(info));
let i=0; for(const T0 of ts){ await p.evaluate((T0)=>{const g=window.__df.game, R=g.ride; const T=String(T0)[0]==='e'? R.secs+ +String(T0).slice(1) : +T0; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let q=0;q<45;q++){ if(g.ride!==R) break; R.t=T-.05; window.__upd(.05,inp);} document.querySelectorAll('.xh,#toast,#dfCap,.xbig').forEach(e=>e.style.display='none'); window.__last={mode:g.mode, k:g.ride&&g.ride.a&&g.ride.a.id, eye:g.camera().eye};},T0); await p.waitForTimeout(500); console.log(T0, JSON.stringify(await p.evaluate(()=>window.__last))); await p.screenshot({path:`/tmp/dft/tour/${pre}_${i}.png`}); i++; }
console.log('ERR',JSON.stringify(errs.slice(0,6)));
await b.close();})();
