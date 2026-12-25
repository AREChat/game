// node reallum.js id 前進ステップ数(0.05秒ごと) 実時間秒 : のりばを とばして 乗車まで 高速で すすめた あと、実際の ループ（rAF）で 動かし、描画ごとの 中央の 平均輝度を 記録する
//  ENV: STN=1＝のりばも ふくめる（待ち列→プレーショー→のりば→乗車）。JUMP=k（乗車中の k番めの 大きな カメラの飛びの 手前から はじめる。このとき 前進ステップ数は 手前に すすめる 数 = 飛びの コマ - 引数）
//  出力: 輝度が 急に ぬける／あがる コマ（SPIKE: 前後と 比べて 14以上 ちがう 1コマ、STEP: 25 以上の 段差）と、その まわりの 状態
const {chromium}=require('playwright'); const id=process.argv[2], BACK=+(process.argv[3]||20), SEC=+(process.argv[4]||8); const JUMP=+(process.env.JUMP||0), TH=+(process.env.TH||30);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const mk=async()=>{ const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
  if(process.env.STN) await p.addInitScript(()=>{ window.__stn=1; });   // STN=1：のりばを とばさず、待ち列から 通す（のりばの 出入りの 切りかえも 調べる）
  await p.addInitScript(()=>{ window.__L=[]; window.__rec=false; const raf=window.requestAnimationFrame.bind(window); const c2=document.createElement('canvas'); c2.width=16; c2.height=9; const x=c2.getContext('2d',{willReadFrequently:true});
    window.requestAnimationFrame=(cb)=>raf((ts)=>{ cb(ts); try{ if(!window.__rec) return; const cv=[...document.querySelectorAll('canvas')].find(c=>c.id==='view'); if(cv){ x.drawImage(cv,0,0,16,9); const d=x.getImageData(0,0,16,9).data; let s=0,n=0; for(let yy=1;yy<8;yy++) for(let xx=3;xx<13;xx++){ const i=(yy*16+xx)*4; s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11; n++; } const g=window.__df&&window.__df.game, R=g&&g.ride; const xf=document.getElementById('dfXf'); window.__L.push([+(s/n).toFixed(1), g&&g.mode, R&&R.a&&R.a.id, R&&+(+R.t||0).toFixed(2), g&&+g.t.toFixed(2), xf?+(+getComputedStyle(xf).opacity).toFixed(2):null, g&&g.camera().eye.map(v=>+v.toFixed(0))]); } }catch(e){} }); });
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  await p.evaluate((id)=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; const a=window.__df.att.find(q=>q.id===id); if(window.__stn){ g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null; }else{ g.setAuto(false); g._noQueue=true; g._stnSkip=a.id; } g.board(a); window.__inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; },id);
  return [p,errs]; };
let N=0; if(JUMP){ const [p0]=await mk(); N=await p0.evaluate(([JUMP,TH])=>{const g=window.__df.game, ui=window.__df.ui; let prev=null, nj=0; const upd=g.update.bind(g); g.update=function(){}; for(let i=0;i<60000;i++){ upd(.05,window.__inp); if(ui.dlg) ui.advance(); const R=g.ride; if(g.mode!=='ride'||!R){ prev=null; continue; } const e=g.camera().eye; if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH && ++nj===JUMP) return i; } prev=e.slice(); } return -1; },[JUMP,TH]); console.log('jump step',N); await p0.close(); if(N<0){ await b.close(); return; } }
const [p,errs]=await mk();
await p.evaluate(([n,u])=>{const g=window.__df.game, ui=window.__df.ui; const upd=g.update.bind(g); if(u){ const f=new Function('g','return '+u); for(let i=0;i<60000&&!f(g);i++){ upd(.05,window.__inp); if(ui.dlg) ui.advance(); } } else for(let i=0;i<n;i++){ upd(.05,window.__inp); if(ui.dlg) ui.advance(); } window.__L.length=0; window.__rec=true; },[Math.max(0,N-BACK),process.env.UNTIL||'']);   // UNTIL='式'：g の 式が 成り立つまで すすめてから 撮る（歩きの おわりなど）
await p.waitForTimeout(SEC*1000);
const L=await p.evaluate(()=>window.__L); await p.evaluate(()=>{window.__rec=false;});
console.log('frames',L.length,'range',Math.min(...L.map(l=>l[0])),Math.max(...L.map(l=>l[0])));
const flags=[]; for(let i=1;i<L.length-1;i++){ const d=Math.abs(L[i][0]-L[i-1][0]); if(d>14&&Math.abs(L[i][0]-L[i+1][0])>14) flags.push(['SPIKE',i]); else if(d>25) flags.push(['STEP',i]); }
for(const [k,i] of flags.slice(0,12)){ console.log(k,'frame',i); for(let j=Math.max(0,i-3);j<=Math.min(L.length-1,i+3);j++) console.log('   ',j,JSON.stringify(L[j])); }
if(!flags.length) console.log('SPIKE/STEP なし');
// カメラの 大きな 飛び（>TH）の まわりも 必ず 表示（輝度が ぬけたかを 見る）
for(let i=1;i<L.length;i++){ const a=L[i-1][6], c=L[i][6]; if(a&&c&&Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])>TH){ console.log('飛び frame',i); for(let j=Math.max(0,i-4);j<=Math.min(L.length-1,i+4);j++) console.log('   ',j,JSON.stringify(L[j])); } }
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
