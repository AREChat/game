const {chromium}=require('playwright');
const ids=process.argv.slice(2);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
for(const id of ids){
 await p.evaluate(([id])=>{const g=window.__df.game, ui=window.__df.ui; if(g.ride){try{g.endRide(false,true)}catch(e){}} g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; g._stnSkip=null; const a=window.__df.att.find(q=>q.id===id); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); if(!window.__upd) window.__upd=g.update.bind(g); g.update=function(){}; },[id]);
 // seat まで すすめる
 const T=await p.evaluate(()=>{const g=window.__df.game,R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(!R.seat&&n<4000){R.u+=.05; window.__upd(.0001,inp); n++;} for(let q=0;q<10;q++){R.u+=.05; window.__upd(.0001,inp);} document.querySelectorAll('.xh,#toast,#dfCap,.xbig').forEach(e=>e.style.display='none'); return R.u;});
 await p.waitForTimeout(600); await p.screenshot({path:`/tmp/dft/tour/seat_${id}.png`}); console.log(id,T);
}
console.log('ERR',JSON.stringify(errs.slice(0,4)));
await b.close();})();
