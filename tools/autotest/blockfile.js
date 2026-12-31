// node blockfile.js [ファイル名の一部…] : 部品を 1つずつ 読みこめなく して（通信の失敗の まね）、
//   ゲームが 始まって 歩けるか、始まらない なら 理由の 画面（しんだん）か「よみこめません」の 案内が 出るか を 調べる。
const {chromium}=require('playwright');
const DEF=['shared/are-dock.js','shared/are-sync.js','shared/are-padmap.js','shared/are-orient.js','shared/are-say.js','shared/are-fnkey.js','/protect.js',
  'shared/are-offline.js','shared/first-tips.js','shared/title-secrets.js','js/boot.js','css/style.css','js/dreamfrontier.wasm.js','js/pystats.js',
  'vendor/three/build/three.module.min.js','js/df-datebtn.js','js/df-x-safari.js','js/df-panel-fix.js','/img/','/bgm/','/voice/'];
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const pat of (process.argv.length>2?process.argv.slice(2):DEF)){
  const ctx=await b.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  let hit=0; await ctx.route(u=>u.href.includes(pat),r=>{ hit++; r.abort(); });
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html',{waitUntil:'domcontentloaded'});
  const ready=await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:30000}).then(()=>true).catch(()=>false);
  let r={ready};
  if(ready){ await p.waitForTimeout(500);
    await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; const bt=[...t.querySelectorAll('button')].find(x=>x.textContent.includes('わかった'))||t.querySelector('button'); bt&&bt.click(); } });
    await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
    r.walk=await p.evaluate(()=>{ const g=window.__df&&window.__df.game, ui=window.__df&&window.__df.ui; if(!g) return 'no game'; const inp={mx:0,my:1,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<20&&ui.dlg;i++) ui.advance(); const z0=[g.x,g.z]; for(let i=0;i<60;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); } return {mode:g.mode,moved:+Math.hypot(g.x-z0[0],g.z-z0[1]).toFixed(1)}; }).catch(e=>'ERR '+e.message.slice(0,100));
  } else {
    await p.waitForTimeout(12000);
    r.diag=await p.evaluate(()=>{ const d=document.getElementById('bootDiag'); const m=document.getElementById('loadMsg'); return {diag:!!d, diagBtn:(document.getElementById('diagBtn')||{}).style?.display, msg:m&&m.textContent.slice(0,80)}; });
  }
  console.log(pat.padEnd(42),'blocked='+hit,JSON.stringify(r),errs.length?'ERR '+JSON.stringify(errs.slice(0,3)):'');
  await ctx.close();
}
await b.close();})();
