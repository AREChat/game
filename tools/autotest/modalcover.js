// node modalcover.js : まど（メニュー・スタンプちょう・まち時間ひょう・そうさ説明・案内人・お店・しょうめいしょ など）を
//   開いた ときに、ハブ共通の 浮いた ボタン（ホームへ・⚙・オフライン準備・電波・全画面・学習サイト）が
//   まどの 中身の 上に のって いないかを、画面の 大きさを かえて 数える。 SHOT=dir で 画像。
const {chromium}=require('playwright'); const fs=require('fs');
const SIZES=(process.env.VPS||'844x390,667x375,568x320,390x844,320x568,1280x720,1024x768').split(',').map(s=>s.split('x').map(Number));
const FL=['areDock','areGameBackBtn','areNetBadge','arefp-btn','areGear','areOffFab','areStudyLink','areBgmNow','areBgmBtn','arePwaUpdBtn'];
const WINS={menu:'__KEY__',stamps:'ui.showStamps(g)',waits:'ui.showWaits?ui.showWaits(g):null',help:'ui.help()',choice:'ui.choice("案内人","こちらは テストです",[["詳しく聞く",()=>{}],["入る",()=>{}],["やめる",null]])',cert:'ui.cert(g)'};
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
let total=0;
for(const [w,h] of SIZES){
  const touch=w<1000||h<500;
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; const bt=[...t.querySelectorAll('button')].find(x=>x.textContent.includes('わかった'))||t.querySelector('button'); bt&&bt.click(); } });
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1800);
  const line=[];
  for(const [name,code] of Object.entries(WINS)){
    let opened=await p.evaluate((code)=>{ const ui=window.__df.ui,g=window.__df.game; for(let i=0;i<20&&ui.dlg;i++) ui.advance(); ui.close&&ui.close(); if(code==='__KEY__') return 'key'; try{ eval(code); }catch(e){ return 'ERR '+e.message; } return document.getElementById('modal').classList.contains('on'); },code);
    if(opened==='key'){ await p.waitForTimeout(600); await p.keyboard.press('KeyM'); await p.waitForTimeout(2500); opened=await p.evaluate(()=>document.getElementById('modal').classList.contains('on')); }
    if(opened!==true){ line.push(name+':未確認('+opened+')'); continue; }
    await p.waitForTimeout(1300);
    const hit=await p.evaluate((FL)=>{ const c=document.querySelector('#modal .card')||document.querySelector('#modal > *'); if(!c) return []; const cr=c.getBoundingClientRect(); const out=[];
      for(const id of FL){ const e=document.getElementById(id); if(!e) continue; const st=getComputedStyle(e); if(st.display==='none'||st.visibility==='hidden'||+st.opacity===0) continue; const r=e.getBoundingClientRect(); if(r.width<1) continue;
        const ox=Math.min(r.right,cr.right)-Math.max(r.left,cr.left), oy=Math.min(r.bottom,cr.bottom)-Math.max(r.top,cr.top); if(ox>2&&oy>2){ const top=document.elementFromPoint(Math.max(r.left,cr.left)+ox/2,Math.max(r.top,cr.top)+oy/2); if(top&&(top===e||e.contains(top)||(st.pointerEvents==='none'))) out.push(id); } } return out; },FL);
    if(process.env.SHOT){ fs.mkdirSync(process.env.SHOT,{recursive:true}); await p.screenshot({path:process.env.SHOT+'/'+name+'_'+w+'x'+h+'.png'}); }
    total+=hit.length; if(hit.length) line.push(name+':'+hit.join('+'));
    await p.evaluate(()=>window.__df.ui.close());
  }
  await p.waitForTimeout(1200);
  const back=await p.evaluate((FL)=>FL.filter(id=>{const e=document.getElementById(id); if(!e) return false; const s=getComputedStyle(e); return s.display!=='none'&&s.visibility!=='hidden';}),FL);
  console.log((w+'x'+h).padEnd(9), line.length?line.join(' / '):'重なり なし', '| 閉じた後に 出ている:', back.join(','), errs.length?JSON.stringify(errs.slice(0,3)):'');
  await p.close();
}
console.log('重なりの 合計', total);
await b.close();})();
