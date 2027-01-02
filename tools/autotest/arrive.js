// node arrive.js : 入口の アーチが ある 7か所へ 瞬間移動して、［E］の案内・案内人の まど・まっすぐ前・自動で 同じ のりものに 乗るか（PC と スマホ縦）。画像は $OUT/arrive_*.png
const {chromium} = require('playwright');
(async () => {
const b = await chromium.launch({args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const [w,h,touch,tag] of [[960,540,false,'pc'],[390,844,true,'sp']]){
const c = await b.newContext({viewport:{width:w,height:h}, hasTouch:touch, isMobile:touch, serviceWorkers:'block'}); const p = await c.newPage(); const errs=[]; p.on('pageerror',(e)=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{ window.__dfNoEntry = true; });
await p.goto('http://localhost:8098/dream-frontier/index.html');
await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
await p.waitForTimeout(1600);
await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; t.querySelector('button').click(); } document.getElementById('startBtn').click(); });
await p.waitForTimeout(1200);
const settle=()=>p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0,K:{},P:{}}; for(let i=0;i<60;i++){ if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); g.update(.05,inp); } });
await settle(); await p.waitForTimeout(3000);
for(const id of ['sweets','yarisugi','aigaku','meiji','kiki','shoku','devil']){
  await settle();
  await p.evaluate((id)=>window.__df.game.teleport(id), id);
  await settle(); await p.waitForTimeout(3600);
  await p.screenshot({path: (process.env.OUT||'/tmp')+'/arrive_'+tag+'_'+id+'.png'});
  const r = await p.evaluate(async (id)=>{ const g=window.__df.game, ui=window.__df.ui; const inp=(o)=>Object.assign({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0,K:{},P:{}},o||{});
    const out={pos:[+g.x.toFixed(1),+g.z.toFixed(1)], near:g.near&&g.near.id};
    g.update(.05,inp({act:1})); g.update(.05,inp()); await new Promise(r=>setTimeout(r,300));
    const m=document.querySelector('#modal, .modal, #dlg'); out.modal=!!ui.modal; out.text=(ui.modal?(document.body.innerText.match(/こちらは[^\n]{0,30}/)||[''])[0]:''); if(ui.modal) ui.close(); g.update(.05,inp());
    const x0=g.x,z0=g.z; for(let i=0;i<60;i++){ if(ui.dlg) ui.advance(); g.update(.05,inp({my:1})); } out.fwd=+Math.hypot(g.x-x0,g.z-z0).toFixed(1);
    g.teleport(id); for(let i=0;i<40;i++){ if(ui.dlg) ui.advance(); g.update(.05,inp()); }
    g.setAuto(true); let rid=null; for(let i=0;i<1200;i++){ if(ui.dlg) ui.advance(); if(ui.modal) ui.close(); g.update(.05,inp()); if(g.ride&&g.ride.a){ rid=g.ride.a.id; break; } } out.auto=rid;
    g.setAuto(false); if(g.ride) g.dismount&&g.dismount(); return out; }, id);
  console.log(tag, id, JSON.stringify(r));
  await p.reload();
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.waitForTimeout(800); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
}
console.log('ERR', JSON.stringify(errs.slice(0,5)));
await c.close();
}
await b.close();
})();
