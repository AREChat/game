// AI学園・おわり：ほんとうの 時間で（main.js の ループを とめずに）流して、字幕・声・オーバーレイの ようすを きろく
// node agreal.js START SECONDS [PRE]   ENV: W,H
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const [st,secs,pre]=process.argv.slice(2); const START=+st, SECS=+secs; const W=+(process.env.W||640), H=+(process.env.H||360);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300))); p.on('console',m=>{ if(m.type()==='error'&&!/version.json|404/.test(m.text())) errs.push('console:'+m.text().slice(0,200)); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate((START)=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; g._stnSkip='aigaku'; const a=window.__df.att.find(q=>q.id==='aigaku'); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance();
  const R=g.ride; R.t=START; let k=0; while(k<R.ev.length && R.ev[k].t<START) k++; R.evi=k; },START);
const t0=Date.now(); let n=0; const log=[];
while(Date.now()-t0 < SECS*1000){
  await p.waitForTimeout(2500);
  const info=await p.evaluate(()=>{const g=window.__df.game,R=g.ride; if(!R||g.mode!=='ride') return {mode:g.mode}; const cap=document.getElementById('dfCap'); const age=document.querySelector('.age'); return {t:+R.t.toFixed(1),zone:R.zone&&R.zone.id,cap:(cap&&cap.textContent||'').slice(0,34),age:age?+(+age.style.opacity||0).toFixed(2):null,fps:window.__dfFps,bgm:R.A&&R.A.bgm,musO:R.musO};});
  log.push(info); console.log(JSON.stringify(info));
  if(info.mode && info.mode!=='ride') break;
  if(n%3===0 && pre){ await p.screenshot({path:`${OUT}/${pre}_${n/3}.png`}); } n++;
}
console.log('ERR',JSON.stringify(errs.slice(0,8)));
await b.close();})();
