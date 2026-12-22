// node lum.js id [pre=10] [realSec=30] : 実rAFごとに描画直後のcanvasを縮小して平均輝度を記録（撮影の都合を除く）
const {chromium}=require('playwright');
const id=process.argv[2], PRE=+(process.argv[3]||10), SEC=+(process.argv[4]||30);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.addInitScript(()=>{ window.__L=[]; const raf=window.requestAnimationFrame.bind(window); const c2=document.createElement('canvas'); c2.width=16; c2.height=9; const x=c2.getContext('2d',{willReadFrequently:true});
  window.requestAnimationFrame=(cb)=>raf((ts)=>{ cb(ts); try{ const cv=[...document.querySelectorAll('canvas')].find(c=>c.width>100&&c!==c2); if(cv){ x.drawImage(cv,0,0,16,9); const d=x.getImageData(0,0,16,9).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11; const g=window.__df&&window.__df.game, R=g&&g.ride; window.__L.push([+(s/144).toFixed(1), g&&g.mode, R&&R.a&&R.a.id, R&&+(+R.t||0).toFixed(2), R&&R.u!=null?+(+R.u).toFixed(2):null]); } }catch(e){} }); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(([id,PRE])=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=false; g._wk=null; const a=window.__df.att.find(q=>q.id===id); g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); const R=g.ride; R.t=Math.max(0,R.secs-PRE); window.__L.length=0; },[id,PRE]);
await p.waitForTimeout(SEC*1000);
const L=await p.evaluate(()=>window.__L);
let n=0, big=[]; for(let i=1;i<L.length-1;i++){ const d=Math.abs(L[i][0]-L[i-1][0]); if(d>14 && Math.abs(L[i][0]-L[i+1][0])>14 ) big.push(['SPIKE',i,L[i-1][0],L[i][0],L[i+1][0],L[i][1],L[i][2],L[i][3],L[i][4]]); else if(d>25) big.push(['STEP',i,L[i-1][0],L[i][0],L[i][1],L[i][2],L[i][3],L[i][4]]); }
console.log('frames',L.length,'range',Math.min(...L.map(l=>l[0])),Math.max(...L.map(l=>l[0])));
console.log(big.slice(0,25).map(x=>JSON.stringify(x)).join('\n')); console.log('ERR',JSON.stringify(errs.slice(0,4)));
const seg=[];let last='';for(let i=0;i<L.length;i++){const k=String(L[i][1])+'|'+String(L[i][2]);if(k!==last){last=k;seg.push([i,k,L[i][0],L[i][3]]);}} console.log('SEG',JSON.stringify(seg.slice(0,40)));const dk=[];for(let i=0;i<L.length;i+=15)if(L[i][0]<50)dk.push([i,L[i][0],L[i][1],L[i][2],L[i][3]]);console.log('DARK',JSON.stringify(dk.slice(0,40)));console.log('SEQ',JSON.stringify(L.filter((_,i)=>i%12===0||(i>2040&&i<2100)).map(l=>[l[0],l[2]&&l[2].slice(0,5),l[3],l[4]])));console.log('last',JSON.stringify(L.slice(-3)));
await b.close();})();
