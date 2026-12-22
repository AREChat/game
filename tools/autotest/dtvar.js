// node dtvar.js id… : フレームレート（dt）を かえて 通し（のりばを とばして 乗車→降車→出口）を 3とおり（1/60 固定、1/30 固定、でこぼこ dt）実行し、
//  所要時間・場面の数・カメラの 数値の おかしさ（NaN/Infinity）・同じ場所での 大きな 飛びを くらべる。 dt に よって 長さが 2%以上 ちがえば「フレーム数に 依存する しくみ」の うたがい。
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const arg of ids){ const [id,pat]=arg.split(':');
 const res={};
 for(const mode of ['d60','d30','rough']){
  const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
  res[mode]=await p.evaluate(([id,mode,pat])=>{ if(pat) window.__df.game._cosPat=pat;const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; const q0=ui._quiet; ui._quiet=true; try{ g.board(a); }finally{ ui._quiet=q0; }
   const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let t=0, gt0=g.t, phases=0, last='', bad=0, nan=0, rideSeen=false, still=0, prev=null, bigLocal=0, steps=0; const J=[]; let seed=12345; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
   const key=()=>{const R=g.ride; return g.mode+'|'+(R&&R.a&&R.a.id);};
   for(let i=0;i<400000;i++){
     const dt = mode==='d60' ? 1/60 : mode==='d30' ? 1/30 : (rnd()<.03 ? .1 : .004+rnd()*.03);
     g.update(dt,inp); t+=dt; steps++; if(ui.dlg) ui.advance();
     let c=null; try{ c=g.camera(); }catch(_e){ bad++; }
     if(c){ const e=c.eye; if(!e.every(Number.isFinite) || !Number.isFinite(c.yaw) || !Number.isFinite(c.pitch)) nan++; else if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>2.2 && d<1000){ bigLocal++; if(J.length<4) J.push([+(g.ride?g.ride.t:0).toFixed(2), +d.toFixed(2), +dt.toFixed(4), prev.map(v=>+v.toFixed(1)), e.map(v=>+v.toFixed(1))]); } } prev=c?c.eye.slice():null; }
     const k=key(); if(k!==last){ phases++; last=k; }
     if(g.mode==='ride') rideSeen=true; if(g.mode==='walk' && rideSeen && g.ride==null){ if(++still>20) break; } else still=0;
   }
   return {J, t:+(g.t-gt0).toFixed(1), nominal:+t.toFixed(1), phases, nan, bad, bigLocal, steps, mode:g.mode};},[id,mode,pat]);
  res[mode].err=errs.slice(0,2); if(process.env.DEBUGJ && res[mode].J.length) console.log('   ',arg,mode,JSON.stringify(res[mode].J)); await p.close();
 }
 const T=['d60','d30','rough'].map(m=>res[m].t); const ref=T[0]; const dev=T.map(x=>+(100*(x-ref)/ref).toFixed(1));
 const flag=(dev.some(d=>Math.abs(d)>2)?' ★所要時間の差>2%':'')+(['d60','d30','rough'].some(m=>res[m].nan||res[m].bad)?' ★NaN/例外':'')+(['d60','d30','rough'].some(m=>res[m].err.length)?' ★ページエラー':'');
 console.log(arg.padEnd(11),'ゲーム内時間(秒)',JSON.stringify(T),'差(%)',JSON.stringify(dev),'場面数',JSON.stringify(['d60','d30','rough'].map(m=>res[m].phases)),'局所の飛び(2.2〜1000)',JSON.stringify(['d60','d30','rough'].map(m=>res[m].bigLocal)),'NaN',JSON.stringify(['d60','d30','rough'].map(m=>res[m].nan)),flag);
}
await b.close();})();
