// node badsave.js : こわれた 保存データ・保存できない ブラウザでも、始まって 歩けて 乗れるかを 調べる
const {chromium}=require('playwright');
const CASES={
  '壊れたJSON':'{"stamps":{',
  'ただの文字':'hello',
  'nullだけ':'null',
  '位置がnull':JSON.stringify({stamps:{},pos:[null,null],yaw:null,coins:10000,entryDay:'TODAY'}),
  '位置が文字':JSON.stringify({stamps:{},pos:'x',yaw:'y',coins:'abc',entryDay:'TODAY'}),
  '位置なし・項目null':JSON.stringify({stamps:{},pos:null,yaw:null,coins:null,stn:null,bd:null,skipFree:null,stampVer:null,stampHash:null,clues:null,entryDay:'TODAY'}),
  '遠すぎる位置':JSON.stringify({stamps:{},pos:[2600,-1300],yaw:0,entryDay:'TODAY'}),
  '湖の中':JSON.stringify({stamps:{},pos:[0,80],yaw:0,entryDay:'TODAY'}),
  '保存できない':null, '読めない':null };
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const [name,val] of Object.entries(CASES)){
  const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.addInitScript(([name,val])=>{ const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
    if(name==='保存できない'){ Storage.prototype.setItem=function(){ throw new DOMException('full','QuotaExceededError'); }; }
    else if(name==='読めない'){ Storage.prototype.getItem=function(){ throw new DOMException('no','SecurityError'); }; Storage.prototype.setItem=function(){ throw new DOMException('no','SecurityError'); }; }
    else { const orig=Storage.prototype.getItem; Storage.prototype.getItem=function(k){ if(k==='dreamFrontier_v1'&&!window.__wrote){ return val.replace('TODAY',day); } return orig.call(this,k); }; const os=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k==='dreamFrontier_v1') window.__wrote=1; return os.call(this,k,v); }; }
  },[name,val]);
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
  let ok=await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:45000}).then(()=>true).catch(()=>false);
  let r={ok};
  if(ok) r.loaded=await p.evaluate(()=>{ const g=window.__df.game; return {pos:[g.x,g.z].map(v=>+(+v).toFixed(1)), entry:!!g.entry, coins:g.sv.coins, yaw:g.yaw}; }); const loaded=r.loaded;
  if(ok){ await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
    r=await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const t=document.getElementById('areTips'); if(t) t.remove(); if(g.entry) g.finishEntry(true);
      const s=[g.x,g.z,g.yaw]; const inp={mx:0,my:1,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<80;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); }
      const e=g.camera().eye; const w={start:s.map(v=>+(+v).toFixed(1)), after:[+(+g.x).toFixed(1),+(+g.z).toFixed(1)], eyeOk:e.every(Number.isFinite), coins:g.sv.coins, hud:(document.getElementById('hudCoins')||{}).textContent};
      g.setAuto(false); g._noQueue=true; const a=window.__df.att.find(q=>q.id==='sky'); g._stnSkip='sky'; g.board(a); inp.my=0; let n=0; while(n<9000&&!(g.mode==='walk'&&!g.ride&&n>200)){ g.update(.05,inp); if(ui.dlg) ui.advance(); n++; } w.ride=g.mode; w.pos2=[+(+g.x).toFixed(1),+(+g.z).toFixed(1)]; g.save(); return w; });
    r.ok=ok; r.loaded=loaded; }
  console.log(name, JSON.stringify(r), errs.length?'ERR '+JSON.stringify(errs.slice(0,3)):'ERR []');
  await ctx.close();
}
await b.close();})();
