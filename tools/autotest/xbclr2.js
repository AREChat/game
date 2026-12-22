const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
const XB0=await p.evaluate(async()=>{const t=await (await fetch('/dream-frontier/js/df-x-station.js')).text(); const m=t.match(/const XB = (\{[^}]*\});/); return m?(new Function('return '+m[1]))():null;});   // 出口小屋の位置表は df-x-station.js の XB から読む
if(!XB0){ console.log('XB が読めない'); process.exit(1); }
const out=await p.evaluate((XB)=>{const g=window.__df.game, W=g.world;
 const lakeIn=(x,z)=>x>-28&&x<36&&z>60.4&&z<96&&!(Math.abs(x)<4.8&&z<62.6);
 // rect: a in [-5.6, 1.0] along (dx,dz), l in [-1.9,1.9]
 function rectClear(q){ const dx=Math.sin(q[2]), dz=Math.cos(q[2]), rx=-dz, rz=dx; let worst=1e9, ws=null; const lake=[];
   for(const s of W.solids){ // distance from circle center to rect in local coords
     const ax=(s.x-q[0])*dx+(s.z-q[1])*dz, lx=(s.x-q[0])*rx+(s.z-q[1])*rz;
     const cx=Math.max(-5.6,Math.min(1.0,ax)), cl=Math.max(-1.9,Math.min(1.9,lx)); const d=Math.hypot(ax-cx,lx-cl)-s.r;
     if(d<worst){worst=d; ws=[+s.x.toFixed(1),+s.z.toFixed(1),+s.r.toFixed(1)];} }
   let inLake=false; for(let a=-5.6;a<=1;a+=.4) for(const l of [-1.9,0,1.9]){ if(lakeIn(q[0]+dx*a+rx*l,q[1]+dz*a+rz*l)) inLake=true; }
   return {clear:+worst.toFixed(2), solid:ws, inLake}; }
 const res={}; for(const [id,q] of Object.entries(XB)) res[id]=rectClear(q);
 return {res, bounds:W.bounds}; },XB0);
console.log(JSON.stringify(out.bounds)); for(const [k,v] of Object.entries(out.res)) console.log(k.padEnd(9),JSON.stringify(v));
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
