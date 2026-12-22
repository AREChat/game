// node swapwait.js id : 乗車中の 1番めの 大きな カメラの飛びの 直後に、更新を止めたまま 何ms で 絵が 出るかを 測る（出るまで 真っ黒/空いろ の コマが 続くか）
//  ENV: JUMP=k(既定1) TH=30 SKIP=1(のりばを とばす, 既定1)
const OUT=process.env.OUT||require('os').tmpdir();
const {chromium}=require('playwright'); const id=process.argv[2]; const JUMP=+(process.env.JUMP||1), TH=+(process.env.TH||30); const W=+(process.env.W||480), H=+(process.env.H||270);
const start=async(b)=>{ const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  await p.evaluate((id)=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; const q0=g.ui._quiet; g.ui._quiet=true; try{ g.board(a); }finally{ g.ui._quiet=q0; } window.__upd=g.update.bind(g); window.__inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; },id);
  return [p,errs]; };
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
let [p,errs]=await start(b);
const N=await p.evaluate(([JUMP,TH])=>{const g=window.__df.game, ui=window.__df.ui; let prev=null, nj=0; for(let i=0;i<60000;i++){ window.__upd(.05,window.__inp); if(ui.dlg) ui.advance(); const R=g.ride; if(g.mode!=='ride'||!R){ prev=null; continue; } const e=g.camera().eye; if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH && ++nj===JUMP) return i; } prev=e.slice(); } return -1; },[JUMP,TH]);
console.log(id,'jump at step',N); await p.close(); if(N<0){ await b.close(); return; }
[p,errs]=await start(b);
await p.evaluate((n)=>{const ui=window.__df.ui; for(let i=0;i<n;i++){ window.__upd(.05,window.__inp); if(ui.dlg) ui.advance(); } },N);   // 飛ぶ「まえ」の 状態（N回 ぶん）
await p.waitForTimeout(600); const lum=async(tag)=>{ const buf=await p.screenshot({type:'png'}); const info=await p.evaluate(async(b64)=>{ const img=new Image(); img.src='data:image/png;base64,'+b64; await img.decode(); const c=document.createElement('canvas'); c.width=28; c.height=19; const x=c.getContext('2d'); x.drawImage(img,100,40,280,190,0,0,28,19); const d=x.getImageData(0,0,28,19).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11; return s/(d.length/4); },buf.toString('base64')); console.log(tag,'中央の 平均輝度',info.toFixed(1)); return info; };
await lum('飛ぶ まえ');
await p.evaluate(()=>{ window.__upd(.05,window.__inp); window.__df.game.update=function(){}; });   // 飛ぶ 更新を 1回だけ 行い、以後 更新を 止める
for(const ms of [60,120,250,500,1000,2000]){ await p.waitForTimeout(ms===60?60:ms-(ms/2)); await lum('飛んだ後 +'+ms+'ms（更新なし）'); }
await p.evaluate(()=>{ const g=window.__df.game; g.update=Object.getPrototypeOf(g).update; window.__upd(.05,window.__inp); window.__df.game.update=function(){}; }); await p.waitForTimeout(300); await lum('もう1回 更新した後');
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
