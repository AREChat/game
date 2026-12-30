// メニュー・スタンプちょう・まち時間ひょう・しょうめいしょ・そうさ説明・きんこ・ずかん・お店の 文字が、下地と 見分けられるかを 機械で しらべる
//   使い方：リポジトリの 一番上で python3 -m http.server 8098 → node tools/autotest/contrast.js [しぼる名前（正規表現）]
const {chromium}=require('playwright');
(async()=>{
  let ng=0;
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,serviceWorkers:'block'});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('http://localhost:8098/dream-frontier/index.html');
  await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:180000});
  await p.waitForTimeout(1500);
  const tips=()=>p.evaluate(()=>{const t=document.getElementById('areTips'); if(t&&!t.hidden){const o=t.querySelector('.ok'); if(o) o.click();}});
  await tips(); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200); await tips();
  await p.evaluate(()=>{ const g=window.__df.game; while(window.__df.ui.dlg) window.__df.ui.advance(); g.sv.entered=true; g.entry=null; g.sv.stamps={ship:1,wheel:1}; g.sv.coins=999999; });
  const check=()=>p.evaluate(()=>{
    const rgb=s=>{const m=s&&s.match(/rgba?\(([^)]+)\)/); if(!m) return null; const a=m[1].split(/[ ,\/]+/).map(Number); return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1};};
    const lum=c=>{const f=v=>{v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}; return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b);};
    const bgOf=el=>{ for(let e=el;e;e=e.parentElement){ const s=getComputedStyle(e); if(s.backgroundImage&&s.backgroundImage!=='none'){ const c=rgb(s.backgroundImage); if(c&&c.a>.5) return c; } const c=rgb(s.backgroundColor); if(c&&c.a>.5) return c; } return {r:20,g:30,b:50,a:1}; };
    const root=document.getElementById('modal'); const bad=[]; let n=0;
    for(const el of root.querySelectorAll('*')){
      const t=[...el.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim(); if(!t||!el.offsetParent) continue;
      if(!/[\p{L}\p{N}]/u.test(t)) continue; n++;
      const s=getComputedStyle(el), c=rgb(s.color), bg=bgOf(el); if(!c) continue;
      const L1=lum(c), L2=lum(bg), k=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
      if(k<2.6) bad.push(k.toFixed(2)+' '+el.tagName+'.'+el.className+' '+t.slice(0,24));
    }
    return {n,bad:[...new Set(bad)].slice(0,8)};
  });
  const only=process.argv[2];
  const screens=[
    ['menu',`window.__df.ui.menu(window.__df.game,new Proxy({},{get:()=>(()=>false),has:()=>true}))`],
    ['stamps',`window.__df.ui.showStamps(window.__df.game)`],
    ['waits',`window.__df.ui.showWaits(window.__df.game)`],
    ['cert',`window.__df.ui.cert(window.__df.game)`],
    ['help',`window.__df.ui.help()`],
    ['keypad',`window.__df.ui.keypad(()=>false)`],
    ['album',`import('./js/df-album.js').then(m=>m.openAlbum(window.__df.ui,window.__df.game))`],
  ];
  const ids=await p.evaluate(()=>import('./js/df-x-shops.js').then(m=>m.SHOPS.map(s=>s.id)));
  for(const id of ids) screens.push(['shop_'+id,`Promise.all([import('./js/df-x-shops.js'),import('./js/df-shop-ui.js')]).then(([a,b])=>b.openShop(window.__df.game,a.SHOPS.find(s=>s.id==='${id}')))`]);
  for(const [name,code] of screens.filter(s=>!only||new RegExp(only).test(s[0]))){
    try{ await p.evaluate(code); await p.waitForTimeout(500); if(name.startsWith('shop_')){ await p.evaluate(()=>{ for(let i=0;i<6&&window.__df.ui.dlg;i++) window.__df.ui.advance(); }); await p.waitForTimeout(500); } const r=await check(); ng+=r.bad.length+(r.n?0:1); console.log(name,'文字',r.n,'読みにくい',r.bad.length,r.bad.join(' | ')); }
    catch(e){ ng++; console.log(name,'ERR',String(e).slice(0,200)); }
    await p.evaluate(()=>{ try{ window.__df.ui.close(); }catch(e){} }); await p.waitForTimeout(200);
  }
  console.log('ERR',errs); console.log('NG',ng+errs.length);
  await b.close(); process.exit(ng+errs.length?1:0);
})();
