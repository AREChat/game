// node xbwalk.js id… : 乗り物を とばして 乗車→降車→出口列 を すすめ、公園がわの 出口小屋に でた あと（じどう歩き）を 0.3秒おきに 描画して PNG で ほぞん（OUT=ディレクトリ）。 とびらを でるまで、足もとの かたち・かべ・かんばんが つながって 見えるか を 目で 見る ため。
const OUT=process.env.OUT||require('os').tmpdir(), N=+(process.env.N||14), EVERY=+(process.env.EVERY||6), VW=+(process.env.VW||480), VH=+(process.env.VH||270);
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const arg of ids){ const [id,pat]=arg.split(':');
 const p=await b.newPage({viewport:{width:VW,height:VH}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
 const out=await p.evaluate(([id,pat,N,EVERY])=>{const g=window.__df.game, ui=window.__df.ui, B=window.__df.B; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; ui.dissolve=()=>true; g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
   let rideSeen=false, swapped=false, k=0, step=0; const shots=[]; const cv=document.getElementById('view');
   for(let i=0;i<400000;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); const c=g.camera(); if(g.mode==='ride') rideSeen=true; if(!swapped && g.mode==='walk' && rideSeen && !g.ride){ swapped=true; step=0; }
     if(swapped){ if(step%EVERY===0){ (window.__df.syncStage&&window.__df.syncStage(),B).frame(c,g.env(),g.dyn(g.t),g.t); shots.push([step,cv.toDataURL('image/png'),[+g.x.toFixed(1),+g.z.toFixed(1)],!!g._xb]); if(shots.length>=N) break; } step++; } }
   return shots;},[id,pat,N,EVERY]);
 fs.mkdirSync(OUT,{recursive:true}); for(const [s,u] of out) fs.writeFileSync(OUT+'/xw_'+id+'_'+String(s).padStart(3,'0')+'.png',Buffer.from(u.split(',')[1],'base64'));
 console.log(id,'保存',out.length,'まい 位置',JSON.stringify(out.map(o=>o[2]).slice(0,3)),'… 自動歩き',JSON.stringify(out.map(o=>o[3]?1:0)),'ERR',JSON.stringify(errs.slice(0,2)));
 await p.close(); }
await b.close();})();
