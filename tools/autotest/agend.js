// AI学園：おわりの 演出を 時刻ごとに スクショ（node agend.js T1 T2 ...   ENV: PRE, W, H, FULL=1 なら さいごまで 通す）
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const ts=process.argv.slice(2).map(Number); const W=+(process.env.W||960), H=+(process.env.H||540), pre=process.env.PRE||'age';
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300))); p.on('response',r=>{ if(r.status()>=400) errs.push('HTTP'+r.status()+' '+r.url().replace('http://localhost:8098','')); }); p.on('console',m=>{ if(m.type()==='error') errs.push('console:'+m.text().slice(0,200)); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; g._stnSkip='aigaku'; const a=window.__df.att.find(q=>q.id==='aigaku'); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); window.__upd=g.update.bind(g); g.update=function(){}; });
const info=await p.evaluate(()=>{const R=window.__df.game.ride; return {mode:window.__df.game.mode, ok:!!R}; });
console.log('boarded',JSON.stringify(info));
let i=0; for(const T of ts){
  const r=await p.evaluate((T)=>{const g=window.__df.game, R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(g.mode==='ride' && R.t<T && n<200000){ window.__upd(.05,inp); n++; } return {t:+R.t.toFixed(2), mode:g.mode, zone:R.zone&&R.zone.id, bgm:R.A&&R.A.bgm};},T);
  if(process.env.HIDE){ await p.evaluate((sel)=>document.querySelectorAll(sel).forEach(e=>e.style.visibility='hidden'), process.env.HIDE); } await p.waitForTimeout(450); await p.screenshot({path:`${OUT}/${pre}_${i}.png`}); console.log(i,JSON.stringify(r)); i++;
}
console.log('ERR',JSON.stringify(errs.slice(0,8)));
await b.close();})();
