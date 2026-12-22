// node ridecut.js id T [前コマ数=4] [後コマ数=5] : 乗車中（のりばを とばして）R.t=T の きりかえの まえあとを 0.05秒ごとに 1コマずつ 撮る
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const id=process.argv[2], T=+process.argv[3], NB=+(process.argv[4]||4), NA=+(process.argv[5]||5), ST=+(process.env.ST||.05); const W=+(process.env.W||480), H=+(process.env.H||270);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(([id,T,NB,ST])=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; g.board(a); window.__upd=g.update.bind(g); window.__inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
  for(let i=0;i<60000;i++){ const R=g.ride; if(!R||R.t>=T-NB*ST-1e-6) break; window.__upd(.05,window.__inp); if(ui.dlg) ui.advance(); }
  g.update=function(){}; },[id,T,NB,ST]);
if(process.env.XFMS){ await p.evaluate((ms)=>{ const o=window.__dfXfade; if(o) window.__dfXfade=()=>o(ms); },+process.env.XFMS); }   // XFMS=ミリ秒：ディゾルブを わざと ながく して、重なっている 画像を 見る
const files=[];
for(let k=-NB;k<=NA;k++){
  await p.waitForTimeout(450);
  const info=await p.evaluate(()=>{const g=window.__df.game,R=g.ride; const c=g.camera(); const e=g.env(); return {t:R&&+(+R.t).toFixed(2),eye:c.eye.map(v=>+v.toFixed(0)),yaw:+c.yaw.toFixed(2),fog:e.fog.map(v=>+v.toFixed(2)),far:+e.far.toFixed(0),gfx:R&&R.gfx&&+(R.gfx.fade||0).toFixed(2),xf:(()=>{const x=document.getElementById('dfXf'); return x?+(+getComputedStyle(x).opacity).toFixed(2):null;})()};});
  const f=`${OUT}/cut_${id}_${String(k+NB).padStart(2,'0')}.png`; await p.screenshot({path:f}); files.push(f);
  console.log((k<0?'':'+')+k, JSON.stringify(info));
  await p.evaluate(([ST])=>{ window.__upd(ST,window.__inp); const ui=window.__df.ui; if(ui.dlg) ui.advance(); },[ST]);
}
console.log('ERR',JSON.stringify(errs.slice(0,4)));
console.log(JSON.stringify(files));
await b.close();})();
