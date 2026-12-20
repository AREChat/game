// AREBuild：C++（WebAssembly）版と JS 版の 世界・メッシュが ビットまで おなじか くらべる
//   使い方：python3 -m http.server 8098 &  →  NODE_PATH=（playwright の 場所） node tools/g17-cpp-parity.js [URL]
//   できていれば「gen」「edit」の bad が 0
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
 const p=await b.newPage({viewport:{width:800,height:600}});
 const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.message)); p.on('console',m=>{if(m.type()==='error')logs.push(m.text())});
 await p.goto((process.argv[2]||'http://127.0.0.1:8098/game17/index.html'),{waitUntil:'load'}); await p.waitForTimeout(3000);
 const r=await p.evaluate(()=>{
   const A=AREBUILD; const W=A.World; const out={engine:A.engine()};
   const a=new W({noWasm:true}), c=new W(); out.cellsEqual=a.cells.length===c.cells.length && a.cells.every((v,i)=>v===c.cells[i]);
   const cmp=(w1,w2)=>{ let bad=0,n=0; for(let cz=0;cz<4;cz++)for(let cx=0;cx<4;cx++){ const r1=w1.buildChunk(cx,cz),r2=w2.buildChunk(cx,cz);
      for(const k of ['opaque','glass']){ const g1=r1[k],g2=r2[k]; if(!g1&&!g2) continue; if(!g1||!g2){bad++;continue;}
        for(const at of ['position','normal','uv','color']){ const x=g1.attributes[at].array,y=g2.attributes[at].array; n++; if(x.length!==y.length){bad++;continue;} for(let i=0;i<x.length;i++) if(x[i]!==y[i]){bad++;break;} }
        const i1=g1.index.array,i2=g2.index.array; n++; if(i1.length!==i2.length) bad++; else for(let i=0;i<i1.length;i++) if(i1[i]!==i2[i]){bad++;break;} } } return {bad,n}; };
   out.gen=cmp(a,c);
   // へんしゅう（ドア・ガラス・ぷるぷる・たいまつ・木・れんが）をして くらべる
   let seed=12345; const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
   for(let i=0;i<900;i++){ const x=Math.floor(rnd()*64),z=Math.floor(rnd()*64),y=Math.floor(rnd()*12); const id=[0,1,2,3,4,8,9,10,7][Math.floor(rnd()*9)]; a.set(x,y,z,id,true); c.set(x,y,z,id,true); }
   out.cells2=a.cells.every((v,i)=>v===c.cells[i]); out.edit=cmp(a,c); out.fb=c.useWasm;
   const t0=performance.now(); for(let k=0;k<3;k++) for(let cz=0;cz<4;cz++)for(let cx=0;cx<4;cx++) c.buildChunk(cx,cz); out.msWasm=(performance.now()-t0)/3;
   const t1=performance.now(); for(let k=0;k<3;k++) for(let cz=0;cz<4;cz++)for(let cx=0;cx<4;cx++) a.buildChunk(cx,cz); out.msJs=(performance.now()-t1)/3;
   const t2=performance.now(); new W({noWasm:true}); out.genJs=performance.now()-t2; const t3=performance.now(); new W(); out.genWasm=performance.now()-t3;
   return out; });
 console.log(JSON.stringify(r)); console.log(JSON.stringify(logs.slice(0,4)));
 await b.close();
})();
