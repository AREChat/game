// node agseq.js a b step [PRE]  : a〜b を step ごとに すすめて 1コマずつ 保存（暗転の げんいん さがし）
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const [a,bb,st,pre]=process.argv.slice(2); const A=+a,B=+bb,S=+st; const W=+(process.env.W||480), H=+(process.env.H||270);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; g._stnSkip='aigaku'; const a=window.__df.att.find(q=>q.id==='aigaku'); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); window.__upd=g.update.bind(g); g.update=function(){}; });
await p.evaluate((a)=>{const g=window.__df.game, R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(g.mode==='ride' && R.t<a && n<200000){ window.__upd(.05,inp); n++; } },A);
await p.waitForTimeout(800);
let i=0; for(let t=A;t<=B+1e-6;t+=S){
  await p.waitForTimeout(250);
  const info=await p.evaluate(()=>{const g=window.__df.game,R=g.ride; const c=g.camera(); const e=g.env(); return {t:+R.t.toFixed(2),zone:R.zone&&R.zone.id,eye:c.eye.map(v=>+v.toFixed(1)),fog:e.fog.map(v=>+v.toFixed(2)),near:+e.near.toFixed(0),far:+e.far.toFixed(0),amb:e.amb.map(v=>+v.toFixed(2)),vig:R.hud&&R.hud.vig&&R.hud.vig.style.opacity};});
  const buf=await p.screenshot({type:'png',path:`${OUT}/${pre||'seq'}_${i}.png`});
  console.log(i,JSON.stringify(info)); i++;
  await p.evaluate((st)=>{const g=window.__df.game, R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const n=Math.round(st/.05); for(let k=0;k<n;k++) window.__upd(.05,inp); },S);
}
console.log('ERR',JSON.stringify(errs.slice(0,6)));
await b.close();})();
