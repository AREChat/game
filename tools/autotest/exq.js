const {chromium}=require('playwright');
const id=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(([id])=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; const a=window.__df.att.find(q=>q.id===id); g.x=a.board.x; g.z=a.board.z+3; g.board(a); const R=g.ride; R.t=(R.dur||R.secs||60)-.3; window.__upd=g.update.bind(g); g.update=function(){};},[id]);
const inp="{mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}";
let prev=null,n=0;
for(let i=0;i<4000;i++){
 const r=await p.evaluate(()=>{const g=window.__df.game; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; window.__upd(.05,inp); const R=g.ride; return [g.mode,R&&R.a&&R.a.id,R&&R.u&&+R.u.toFixed(1)];});
 const key=r[0]+'|'+r[1];
 if(prev && prev.startsWith('ride|stn_') && key.startsWith('walk')){ console.log('exit end ->',key); await p.screenshot({path:`/tmp/dft/tour/ex_${id}_after.png`}); break;}
 if(prev && prev.startsWith('ride|stn_')) { n++; if(n%1==0) await p.screenshot({path:`/tmp/dft/tour/ex_${id}_before.png`}); }
 prev=key;
}
console.log('ERR',JSON.stringify(errs.slice(0,3)));await b.close();})();
