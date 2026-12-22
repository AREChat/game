const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
const o=await p.evaluate(()=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=false; g._wk=null; const a=window.__df.att.find(q=>q.id==='cheese'); g.board(a); const R=g.ride; return {env:R.A.env, zk:Object.keys(window.__df.zones||{}).length,show:!!R.show,vx:R.vx,gx:R.gx,th:!!R.th,secs:R.secs,walk:R.walk,pre:R.pre,gExit:R.gExit,id:R.id,A:R.A&&R.A.stage};});
console.log(JSON.stringify(o)); await b.close();})();
