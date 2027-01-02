// node entrywalk.js : その日の はじめての 入園を、向きを かえず「前へ」と E だけで 公園まで 行けるか（はしらで 止まらないか）。PC・よこスマホ・たてスマホ
const {chromium} = require('playwright');
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const [w,h,touch] of [[960,540,false],[667,375,true],[390,844,true]]){
  const c = await b.newContext({viewport:{width:w,height:h}, hasTouch:touch, isMobile:touch, serviceWorkers:'block'}); const p = await c.newPage(); const errs=[]; p.on('pageerror',(e)=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:8098/dream-frontier/index.html');
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.waitForTimeout(1600);
  await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; t.querySelector('button').click(); } document.getElementById('startBtn').click(); });
  await p.waitForTimeout(1200);
  if(process.env.SHOT) await p.screenshot({path: process.env.SHOT+'_'+w+'_start.png'});
  const r = await p.evaluate(async ()=>{ const g=window.__df.game, ui=window.__df.ui; const inp=(o)=>Object.assign({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0,K:{},P:{}},o||{});
    const log=[]; let stuck=0, maxStuck=0;
    for(let i=0;i<3000 && g.z < -34;i++){
      if(ui.dlg){ ui.advance(); g.update(.05,inp()); continue; }
      if(ui.modal){ ui.close(); g.update(.05,inp()); await new Promise(r=>setTimeout(r,5)); continue; }
      const z0=g.z; g.update(.05,inp({my:1}));
      if(Math.abs(g.z-z0)<.005){ stuck++; maxStuck=Math.max(maxStuck,stuck); } else stuck=0;
      if(g.entry && g.near && stuck>3){ log.push(g.near.id+'@'+g.x.toFixed(2)+','+g.z.toFixed(1)); g.update(.05,inp({act:1})); g.update(.05,inp()); stuck=0; }
      if(stuck>80) break;
    }
    return {entry:g.entry, x:+g.x.toFixed(2), z:+g.z.toFixed(1), log, maxStuck};
  });
  console.log(w+'x'+h, JSON.stringify(r), errs.length?errs:'');
  await c.close();
}
await b.close();
})();
