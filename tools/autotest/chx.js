const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=false; g._wk=null; const a=window.__df.att.find(q=>q.id==='cheese'); g.setAuto(false); g.board(a); const R=g.ride; R.t=R.secs+R.gExit-3.2; window.__upd=g.update.bind(g); g.update=function(){};});
const step=async(n,tag)=>{ await p.evaluate((n)=>{const g=window.__df.game; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<n;i++) window.__upd(.05,inp); document.querySelectorAll('.xh,#toast,#dfCap,.xbig').forEach(e=>e.style.display='none');},n); await p.waitForTimeout(500); const id=await p.evaluate(()=>{const g=window.__df.game,R=g.ride;const c=g.camera();return [R.a.id,R.t&&+R.t.toFixed(2),c.eye.map(v=>+v.toFixed(2)),+c.yaw.toFixed(2),+c.pitch.toFixed(3)]}); console.log(tag,JSON.stringify(id)); await p.screenshot({path:`/tmp/dft/tour/chx_${tag}.png`}); };
let last='';
for(let i=0;i<40;i++){ await step(2,'a'+String(i).padStart(2,'0')); const id=await p.evaluate(()=>window.__df.game.ride.a.id); if(id!=='q_cheese' && last==='q_cheese'){ break;} last=id; }
for(let i=0;i<3;i++) await step(4,'z'+i);
console.log('ERR',JSON.stringify(errs.slice(0,4))); await b.close();})();
