// 自動モードで 乗り物を おりて 出口小屋から出たあと、つぎの入口まで 歩けるか（出口小屋×行き先の 全組み合わせ）
// 使い方: node tools/autotest/autoxb.js [出口小屋のid…]（ENV: PORT）
const {chromium}=require('playwright'); const only=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html?tips=0&q=0');
await p.waitForFunction(()=>getComputedStyle(document.getElementById('startBtn')).display!=='none',null,{timeout:90000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
const huts=await p.evaluate(async()=>{ const S=await import('./js/df-x-station.js'); const D=await import('./js/df-data.js'); window.__S=S; window.__D=D;
  const g=window.__df.game, ui=window.__df.ui; for(let k=0;k<80&&ui.dlg;k++) ui.advance(); if(g.entry) g.finishEntry(true); g.sv.entered=true; g.board=(a)=>{ window.__arr=a.id; }; g.setAuto(true);
  return Object.keys(S.XB).filter(k=>k!=='wheel'&&k!=='ship'); });
let total=0, ng=0; const bad=[];
for(const hut of (only.length?only:huts)){
  const r=await p.evaluate((hut)=>{ const g=window.__df.game, ui=window.__df.ui, S=window.__S, D=window.__D; const out=[];
    const targets=D.SHOWN.filter(a=>a.board&&a.kind!=='quest'&&a.kind!=='show');
    const pick0=g.autoPick;
    for(const a of targets){
      ui.close(); for(let k=0;k<20&&ui.dlg;k++) ui.advance(); g.ride=null; g.mode='walk'; S.toExitHut(g,hut,0); window.__arr=null;
      const A=g.auto; A.on=true; A.tgt=null; A.wait=2.4; A.t=5; A.skip=null; g.autoPick=()=>a; let picked=false, i=0;
      for(;i<3400&&!window.__arr;i++){ if(ui.busy()){ ui.close(); for(let k=0;k<20&&ui.dlg;k++) ui.advance(); } g.update(.05,{mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}); g.dyn(g.t); if(A.tgt) picked=true; if(picked&&!A.tgt&&!window.__arr) break; }
      out.push({t:a.id, ok:window.__arr===a.id, sec:Math.round(i*.05), redo:A.redo, end:[+g.x.toFixed(1),+g.z.toFixed(1)]});
    }
    g.autoPick=pick0; return out; }, hut);
  total+=r.length; const n=r.filter(x=>!x.ok); ng+=n.length;
  console.log(hut.padEnd(9), 'ng', n.length+'/'+r.length, n.map(x=>x.t+'@'+x.end.join(',')).join(' '));
}
console.log('合計', total, 'NG', ng, 'errors', errs.length, errs.slice(0,3)); await b.close();})();
