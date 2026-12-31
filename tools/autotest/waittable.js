// node waittable.js : まち時間ひょうの 列の はば（px）と 1行の 高さ。列が 1文字ずつに つぶれて いないか。 SHOT=dir で 画像。
const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const S=process.env.SHOT; if(S) fs.mkdirSync(S,{recursive:true});
for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1280,720]]){
  const touch=w<1000; const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; const bt=[...t.querySelectorAll('button')].find(x=>x.textContent.includes('わかった'))||t.querySelector('button'); bt&&bt.click(); } });
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(2500);
  const m=await p.evaluate(()=>{ const ui=window.__df.ui,g=window.__df.game; for(let i=0;i<20&&ui.dlg;i++) ui.advance(); ui.close(); ui.showWaits(g); const c=document.querySelector('#modal .card'); const t=c.querySelector('table'); const d=t.parentElement; c.scrollTop=d.offsetTop-10;
    const rows=[...t.querySelectorAll('tbody tr')]; return {tw:t.offsetWidth, dw:d.clientWidth, dh:d.clientHeight, cols:[...t.querySelectorAll('thead th')].map(x=>x.offsetWidth), rowH:Math.round(rows.reduce((a,r)=>a+r.offsetHeight,0)/rows.length)}; });
  console.log(w+'x'+h, JSON.stringify(m));
  if(S){ await p.waitForTimeout(1200); await p.screenshot({path:S+'/w_'+w+'x'+h+'.png'}); } await p.close();
}
await b.close();})();
