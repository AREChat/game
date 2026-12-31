// node dlgcover.js : スマホの 大きさで せりふの 窓を 出して、せりふの 文字が ほかの ボタンに どれだけ かくれているか（%）を 数える。歩き中／乗車中。 SHOT=dir で 画像。
const {chromium}=require('playwright'); const fs=require('fs');
const SIZES=['320x568','375x667','390x844','430x932','568x320','667x375','844x390','1024x768'].map(s=>s.split('x').map(Number));
const S=process.env.SHOT;
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const [w,h] of SIZES){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true});
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.evaluate(()=>{ for(let i=0;i<3;i++){ const t=document.getElementById('areTips'); if(!t) break; const bt=[...t.querySelectorAll('button')].find(x=>x.textContent.includes('わかった'))||t.querySelector('button'); bt&&bt.click(); } });
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(2500);
  const out={};
  for(const mode of ['walk','ride']){
    await p.evaluate((mode)=>{ const ui=window.__df.ui; for(let i=0;i<20&&ui.dlg;i++) ui.advance(); ui.close(); document.body.classList.toggle('riding',mode==='ride');
      ui.say('パークの あんない人',['こちらは テストの アトラクションです。ゆっくりと すすむ のりもので、急な 落下や 急な ストップは ありません。はじめての かたも あんしんして のれますよ。','おわり']); },mode);
    await p.waitForTimeout(1200);
    out[mode]=await p.evaluate(()=>{ const t=document.getElementById('dlgText'); const r=document.createRange(); r.selectNodeContents(t); const rects=[...r.getClientRects()]; const who={}; let n=0,tot=0;
      for(const rc of rects){ for(let x=rc.left+2;x<rc.right-1;x+=4){ for(let y=rc.top+4;y<rc.bottom-3;y+=4){ tot++; const e=document.elementFromPoint(x,y); if(e&&!e.closest('#dlg')){ n++; const k=(e.closest('[id]')||e).id+':'+(e.textContent||'').trim().slice(0,6); who[k]=(who[k]||0)+1; } } } }
      const d=document.getElementById('dlg').getBoundingClientRect(); return {hidden:Math.round(n*100/Math.max(1,tot))+'%',who:Object.keys(who).join(','),box:[d.left,d.top,d.right,d.bottom].map(Math.round).join(' ')}; });
    if(S){ fs.mkdirSync(S,{recursive:true}); await p.screenshot({path:S+'/'+mode+'_'+w+'x'+h+'.png'}); }
  }
  console.log(w+'x'+h, JSON.stringify(out));
  await p.close();
}
await b.close();})();
