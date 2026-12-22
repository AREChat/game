// node swapseq.js id [前コマ数=5] [後コマ数=6]  : のりば→ライド本編 の 世界の入れ替えの まえあとを 1コマずつ 撮る（フラッシュ・1フレームだけ ちがう場所 の さがし）
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const id=process.argv[2], NB=+(process.argv[3]||5), NA=+(process.argv[4]||6); const W=+(process.env.W||480), H=+(process.env.H||270);
const JUMP=+(process.env.JUMP||0), TH=+(process.env.TH||30), SKIP=!!process.env.SKIP;   // JUMP=k：のりば→ライド ではなく、乗車中の k 番めの 大きな カメラの飛び（距離>TH）の まえあとを 撮る。 SKIP=1：のりばを とばす
const start=async(b)=>{ const p=await b.newPage({viewport:{width:W,height:H}}); await p.addInitScript((sk)=>{ window.__skipStn=sk; },SKIP); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  await p.evaluate((id)=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; if(window.__skipStn) g._stnSkip=a.id; g.board(a); window.__upd=g.update.bind(g); window.__inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; },id);
  return [p,errs]; };
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
// 1回め：入れ替えが 何コマ目か さがす（撮らない）
let [p,errs]=await start(b);
const N=await p.evaluate(([JUMP,TH])=>{const g=window.__df.game, ui=window.__df.ui; let wasStn=false, prev=null, nj=0; for(let i=0;i<60000;i++){ window.__upd(.05,window.__inp); if(ui.dlg) ui.advance(); const R=g.ride; const stn=g.mode==='ride'&&R&&R.a&&/^stn_/.test(R.a.id||'');
  if(JUMP){ if(g.mode!=='ride'||!R) { prev=null; continue; } if(stn){ prev=null; continue; } const e=g.camera().eye; if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH && ++nj===JUMP) return i; } prev=e.slice(); continue; }
  if(stn) wasStn=true; if(wasStn&&!stn) return i; } return -1; },[JUMP,TH]);
console.log(id,'swap step',N); await p.close();
if(N<0){ console.log('のりば→ライドの入れ替えが 見つからない'); await b.close(); process.exit(1); }
// 2回め：その まえあとを 撮る
[p,errs]=await start(b);
await p.evaluate((n)=>{const ui=window.__df.ui; for(let i=0;i<n;i++){ window.__upd(.05,window.__inp); if(ui.dlg) ui.advance(); } window.__df.game.update=function(){}; document.querySelectorAll('#toast,.toast,.xh').forEach(e=>e.remove()); },N-NB);
const files=[]; 
for(let k=-NB;k<=NA;k++){
  await p.waitForTimeout(+(process.env.WAIT||350));
  const info=await p.evaluate(()=>{const g=window.__df.game,R=g.ride; const c=g.camera(); const e=g.env(); return {step:0,mode:g.mode,ride:R&&R.a&&R.a.id,eye:c.eye.map(v=>+v.toFixed(1)),yaw:+c.yaw.toFixed(2),fog:e.fog.map(v=>+v.toFixed(2)),far:+e.far.toFixed(0)};});
  const f=`${OUT}/swap_${id}_${String(k+NB).padStart(2,'0')}.png`; await p.screenshot({path:f}); files.push(f);
  if(process.env.TINY&&k===0){ await p.evaluate(()=>{ window.__upd(.001,window.__inp); }); await p.waitForTimeout(+(process.env.WAIT||350)); await p.screenshot({path:`${OUT}/swap_${id}_tiny.png`}); }
  console.log((k<0?'':'+')+k, JSON.stringify(info));
  await p.evaluate(()=>{ window.__upd(.05,window.__inp); const ui=window.__df.ui; if(ui.dlg) ui.advance(); });
}
console.log('ERR',JSON.stringify(errs.slice(0,4)));
console.log(JSON.stringify(files));
await b.close();})();
