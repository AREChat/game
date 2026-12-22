const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright'); const mode=process.argv[2]||'check';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
const XB0=await p.evaluate(async()=>{const t=await (await fetch('/dream-frontier/js/df-x-station.js')).text(); const m=t.match(/const XB = (\{[^}]*\});/); return m?(new Function('return '+m[1]))():null;});   // 出口小屋の位置表は df-x-station.js の XB から読む
if(!XB0){ console.log('XB が読めない'); process.exit(1); }
const out=await p.evaluate((XB)=>{const g=window.__df.game, W=g.world;
 const res={};
 for(const [id,q] of Object.entries(XB)){ const dx=Math.sin(q[2]), dz=Math.cos(q[2]), rx=-dz, rz=dx; const hits=[];
   for(const pr of W.props){ if((pr.y||0)>2.5) continue; const ax=(pr.x-q[0])*dx+(pr.z-q[1])*dz, lx=(pr.x-q[0])*rx+(pr.z-q[1])*rz; const r=Math.max((pr.w||0)/2*.7,(pr.h||0)*.25,.4);
     // hut rect a in [-5.6,1.0] l in [-1.9,1.9]; apron a in [1.0,4.5], l in [-1.5,1.5]
     const dist=(a0,a1,l0,l1)=>{const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); return Math.hypot(ax-cx,lx-cl)-r;};
     const d1=dist(-5.6,1.0,-1.9,1.9), d2=dist(1.0,4.5,-1.5,1.5);
     if(d1<0.2||d2<0.1) hits.push({img:pr.img.replace('prop/',''),x:+pr.x.toFixed(1),z:+pr.z.toFixed(1),y:pr.y||0,h:pr.h,w:pr.w,a:+ax.toFixed(1),l:+lx.toFixed(1),r:+r.toFixed(1),hut:+d1.toFixed(2),apron:+d2.toFixed(2)}); }
   res[id]=hits; }
 return res;},XB0);
for(const [k,v] of Object.entries(out)){ console.log(k.padEnd(9), v.length? '': 'OK'); for(const h of v) console.log('    ',JSON.stringify(h)); }
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
