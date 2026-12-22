const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
const XB0=await p.evaluate(async()=>{const t=await (await fetch('/dream-frontier/js/df-x-station.js')).text(); const m=t.match(/const XB = (\{[^}]*\});/); return m?(new Function('return '+m[1]))():null;});   // 出口小屋の位置表は df-x-station.js の XB から読む
if(!XB0){ console.log('XB が読めない'); process.exit(1); }
const out=await p.evaluate(([ids,XB])=>{const g=window.__df.game, W=g.world, att=window.__df.att;
 const lakeIn=(x,z)=>x>-28&&x<36&&z>60.4&&z<96&&!(Math.abs(x)<4.8&&z<62.6);
 function clearRect(x,z,yaw,a0,a1,l0,l1){ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; let worst=1e9; for(const s of W.solids){ const ax=(s.x-x)*dx+(s.z-z)*dz, lx=(s.x-x)*rx+(s.z-z)*rz; const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); const d=Math.hypot(ax-cx,lx-cl)-s.r; if(d<worst) worst=d; } return worst; }
 function lakeRect(x,z,yaw,a0,a1,l0,l1){ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; for(let a=a0;a<=a1;a+=.5) for(let l=l0;l<=l1;l+=.5) if(lakeIn(x+dx*a+rx*l,z+dz*a+rz*l)) return true; return false; }
 const res={};
 for(const id of ids){ const q=XB[id]; const A=att.find(t=>t.id===id); const cands=[];
   for(let ox=-16;ox<=16;ox+=1) for(let oz=-16;oz<=16;oz+=1) for(let k=0;k<16;k++){ const yaw=k*Math.PI/8; const x=q[0]+ox, z=q[1]+oz;
     if(x<W.bounds.x0+6||x>W.bounds.x1-6||z<W.bounds.z0+6||z>W.bounds.z1-6) continue;
     const c1=clearRect(x,z,yaw,-5.8,1.2,-2.1,2.1); if(c1<.9) continue; const c2=clearRect(x,z,yaw,1.2,5,-1.8,1.8); if(c2<.7) continue;
     if(lakeRect(x,z,yaw,-5.8,5,-2.1,2.1)) continue;
     { const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; let bad=false; for(const pr of W.props){ if((pr.y||0)>2.5) continue; const ax=(pr.x-x)*dx+(pr.z-z)*dz, lx=(pr.x-x)*rx+(pr.z-z)*rz; const r=Math.max((pr.w||0)/2*.7,(pr.h||0)*.25,.4); const dist=(a0,a1,l0,l1)=>{const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); return Math.hypot(ax-cx,lx-cl)-r;}; if(dist(-5.6,1.0,-1.9,1.9)<.5||dist(1.0,4.5,-1.5,1.5)<.2){ bad=true; break; } } if(bad) continue; }
     let tooNear=false; for(const [oid,o] of Object.entries(XB)) if(oid!==id && Math.hypot(o[0]-x,o[1]-z)<14) tooNear=true; if(tooNear) continue;
     // do not sit inside any other attraction's board area
     let inBoard=false; for(const t of att){ if(t.id!==id && t.board && Math.hypot(t.board.x-x,t.board.z-z)<t.board.r+2.5) inBoard=true; } if(inBoard) continue;
     const dist=Math.hypot(ox,oz), dyaw=Math.abs(Math.atan2(Math.sin(yaw-q[2]),Math.cos(yaw-q[2])));
     cands.push({x,z,yaw:+yaw.toFixed(3),c1:+c1.toFixed(2),c2:+c2.toFixed(2),dist:+dist.toFixed(1),score:dist+dyaw*2}); }
   cands.sort((u,v)=>u.score-v.score); res[id]={board:A&&A.board, n:cands.length, top:cands.slice(0,6)}; }
 return res; },[ids,XB0]);
for(const [k,v] of Object.entries(out)) { console.log(k, JSON.stringify(v.board), v.n); for(const c of v.top) console.log('  ',JSON.stringify(c)); }
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
