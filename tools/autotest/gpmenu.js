// まねした コントローラーだけで、はじめての 案内・メニュー・お店・入園の 手荷物けんさ・瞬間移動などの「まど」を そうさできるか。
// 使い方: node tools/autotest/gpmenu.js [画面サイズ 例 844x390]（ENV: PORT, SHOT=画像の出力先）  ※実機の コントローラーでの 確認の かわりには ならない
const {chromium}=require('playwright'); const [W,H]=(process.argv[2]||'844x390').split('x').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:W,height:H},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200))); let native=0; p.on('dialog',d=>{native++; d.dismiss();});
await p.addInitScript(()=>{ const pad={id:'Test Pad (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}; window.__pad=pad; Object.defineProperty(navigator,'getGamepads',{configurable:true,writable:true,value:()=>[pad,null,null,null]}); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html?tips=1&q=0'); await p.waitForSelector('#areTips',{timeout:30000}); await p.waitForFunction(()=>getComputedStyle(document.getElementById('startBtn')).display!=='none',null,{timeout:60000});
const frames=(n)=>p.evaluate((n)=>new Promise(res=>{ let i=0; const f=()=>{ if(++i>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }),n);
const btn=(i,v)=>p.evaluate(([i,v])=>{ const q=window.__pad.buttons[i]; q.pressed=v; q.value=v?1:0; },[i,v]);
// ボタンは 2フレームだけ おす（2027-01-01：テスト機は 1フレーム 約0.16秒。3フレームだと 約0.5秒の「おしっぱなし」に なり、くりかえし入力で 行きすぎて NG が 出た）
const press=async(i)=>{ await btn(i,true); await frames(2); await btn(i,false); await frames(3); };
const axis=async(i,v,n)=>{ await p.evaluate(([i,v])=>{ window.__pad.axes[i]=v; },[i,v]); await frames(n); await p.evaluate((i)=>{ window.__pad.axes[i]=0; },i); await frames(3); };
const st=()=>p.evaluate(()=>{ const ui=window.__df.ui, g=window.__df.game, m=ui.el.modal; const s=m.querySelector('.padsel'); const ch=[...m.querySelectorAll('[data-ch]')].find(x=>x.style.outline&&!/none/.test(x.style.outline)); const h=m.querySelector('h2'); const ps=document.getElementById('pystatsPanel'); return {open:!!ui.modal, title:h?h.textContent:'', sel:s?(s.textContent.trim().slice(0,24)):(ch?ch.textContent:null), dlg:ui.dlg?ui.dlg.i:null, tips:!!document.getElementById('areTips'), py:!!(ps&&ps.style.display==='flex'), mode:g.mode, auto:!!g.auto.on, coins:g.sv.coins, loading:!document.getElementById('loading').classList.contains('off'), x:+g.x.toFixed(1), z:+g.z.toFixed(1)}; });
const A=1,B=0,X=3,PLUS=9,UP=12,DOWN=13,LEFT=14,RIGHT=15; let ok=0, ng=0;
const check=(name,cond,info)=>{ if(cond){ ok++; console.log('OK ',name); } else { ng++; console.log('NG ',name, JSON.stringify(info||'')); } };
const shot=async(n)=>{ if(process.env.SHOT) await p.screenshot({path:process.env.SHOT+'/'+n+'.png'}); };
let s=await st(); check('タイトルに 案内の カード',s.tips&&s.loading,s);
await press(A); s=await st(); check('A で 案内だけ とじる（まだ 始まらない）',!s.tips&&s.loading,s);
await press(A); await frames(4); s=await st(); check('もう一度 A で 始まる・最初の せりふは 1行目のまま',!s.loading&&s.dlg===0,s);
await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); });
// --- メニュー ---
const openMenu=async()=>{ await press(PLUS); return st(); };
// 名前の ボタンまで 十字キーで すすむ（下 → だめなら 右・左）
const goto=async(re)=>{ for(let i=0;i<20;i++){ const q=await st(); if(process.env.DEBUG) console.log('   goto',re.source,q.title.slice(0,10),q.sel); if(q.sel&&re.test(q.sel)) return true; const L=await p.evaluate((src)=>{ const re=new RegExp(src); const m=window.__df.ui.el.modal; const s=m.querySelector('.padsel'); const t=[...m.querySelectorAll('button')].find(x=>re.test(x.textContent)); if(!t) return null; if(!s) return 'd'; const a=s.getBoundingClientRect(), c=t.getBoundingClientRect(); if(c.top>a.top+a.height/2) return 'd'; if(c.bottom<a.top+a.height/2) return 'u'; return c.left>a.left?'r':'l'; },re.source); if(!L) return false; await press({d:DOWN,u:UP,r:RIGHT,l:LEFT}[L]); } return false; };
s=await openMenu(); check('＋で メニュー・さいしょから 1つ えらばれている',s.open&&/メニュー/.test(s.title)&&!!s.sel,s); await shot('menu');
await press(B); s=await st(); check('B で とじる',!s.open,s);
s=await openMenu(); await press(DOWN); const s1=await st(); await press(UP); const s2=await st(); check('十字キー 下・上で えらぶ所が うごいて もどる',s1.sel!==s.sel&&s2.sel===s.sel,[s.sel,s1.sel,s2.sel]);
await axis(1,.9,4); const s3=await st(); check('左スティックでも うごく',s3.sel!==s2.sel,[s2.sel,s3.sel]); await press(X); s=await st(); check('X でも とじる',!s.open,s);
// スタンプちょう：下へ よみすすむ → ずかん → 右スティックで よみすすむ
await openMenu(); let r=await goto(/スタンプちょう/); await press(A); s=await st(); check('A で スタンプちょう',r&&/スタンプちょう/.test(s.title),s);
const top=()=>p.evaluate(()=>Math.max(...[...window.__df.ui.el.modal.querySelectorAll('.card, .card *')].map(e=>e.scrollTop)));
for(let i=0;i<30;i++) await press(DOWN); let t=await top(); s=await st(); await shot('stamps_down'); check('下を おして いくと いちばん下まで よめる（ずかん／とじる が えらべる）',t>200&&/ずかん|とじる/.test(s.sel||''),[t,s.sel]);
r=await goto(/ずかん/); await press(A); await p.waitForFunction(()=>/ずかん/.test((window.__df.ui.el.modal.querySelector('h2')||{}).textContent||''),null,{timeout:8000}).catch(()=>{}); s=await st(); check('A で ずかん',/ずかん/.test(s.title),s);
await axis(3,.95,30); t=await top(); check('右スティックで ずかんが スクロール',t>100,t); await press(B); s=await st(); check('B で ずかんを とじる',!s.open,s);
// まち時間・そうさ説明
await openMenu(); await goto(/まち時間ひょう/); await press(A); s=await st(); check('まち時間ひょう',/まち時間/.test(s.title),s);
r=await goto(/アトラクション じゅん/); await press(A); s=await st(); check('ならべかえ → 同じ ボタンが えらばれたまま',r&&/まち時間/.test(s.title)&&/アトラクション じゅん/.test(s.sel||''),s); await press(B);
await openMenu(); await goto(/そうさ説明/); await press(A); s=await st(); check('そうさ説明',/そうさ説明/.test(s.title),s); await press(B); s=await st(); check('そうさ説明を B で とじる',!s.open,s);
// らいえん分析（べつの まど）
await openMenu(); await goto(/らいえん分析/); await press(A); await frames(4); s=await st(); check('らいえん分析が ひらく',s.py,s);
const before=await st(); await axis(1,-.9,20); const after=await st(); check('分析の まどの 間は 歩かない',before.x===after.x&&before.z===after.z,[before,after]);
await press(B); s=await st(); check('らいえん分析を B で とじる',!s.py,s);
// はじめから（たしかめる まど。はじめは「やめる」）
await openMenu(); await goto(/はじめから/); await press(A); s=await st(); check('はじめから → たしかめる まど（はじめは「やめる」）',s.open&&s.sel==='やめる',s); await shot('reset'); await press(A); s=await st(); check('A で やめる（記録は そのまま）',!s.open&&s.coins===100000&&native===0,[s,native]);
// 瞬間移動
await openMenu(); r=await goto(/瞬間移動/); await press(A); s=await st(); check('メニューから 瞬間移動',r&&/瞬間移動/.test(s.title),s); await shot('tp');
await press(DOWN); await press(DOWN); s=await st(); const dest=s.sel; const p0=[s.x,s.z]; await press(A); await frames(40); s=await st(); check('行き先を えらんで とぶ（'+dest+'）',!s.open&&(s.x!==p0[0]||s.z!==p0[1]),[p0,s]);
// 自動
await openMenu(); r=await goto(/自動で あそぶ/); await press(A); s=await st(); check('メニューから 自動を 入れる',r&&s.auto,s);
await p.evaluate(()=>{ const ui=window.__df.ui; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); }); s=await openMenu(); r=await goto(/自動を 止める/); await press(A); s=await st(); check('メニューから 自動を 止める',r&&!s.auto,s);
// --- お店 ---
await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; if(g.ride) g.endRide(false); ui.close(); for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.setAuto(false); g.x=-12; g.z=-38; });
await frames(6);
const openShopNow=()=>p.evaluate(async()=>{ const g=window.__df.game; const m=await import('./js/df-shop-ui.js'); const d=await import('./js/df-x-shops.js'); m.openShop(g,d.SHOPS.find(q=>q.id==='snack_sw')); });
await openShopNow(); await frames(4); const c0=(await st()).coins; await press(A); await press(A); s=await st(); check('A を つづけて おしても 買わない（お店は はじめ「とじる」）',s.coins===c0&&!s.open,[c0,s]);
await openShopNow(); await frames(4); await press(A); s=await st(); check('お店の まど',s.open&&s.sel==='とじる',s); await shot('shop');
await press(UP); await press(UP); s=await st(); const item=s.sel; await press(A); s=await st(); check('上で しなものを えらんで A で 買う（'+item+'）',s.coins<c0&&s.open,[c0,s]);
check('買ったあとも 同じ しなものが えらばれたまま',s.sel===item,[item,s.sel]); await press(B); s=await st(); check('お店を B で とじる',!s.open,s);
// --- 入園の 手荷物けんさ ---
await p.evaluate(()=>{ const g=window.__df.game; g.entry={st:1}; g.entryStep(1); }); await frames(4); s=await st(); check('手荷物けんさの まど・「とじる」が えらばれている',s.open&&s.sel==='とじる',s);
await press(A); s=await st(); check('A で すすむ（次の せりふ）',!s.open&&s.dlg===0,s);
await p.evaluate(()=>{ const ui=window.__df.ui; for(let k=0;k<20&&ui.dlg;k++) ui.advance(); window.__df.game.entry=null; });
// --- 画面を さわると 枠は 出ない ---
await p.mouse.click(5,H-5); await p.evaluate(()=>{ window.__df.ui.showStamps(window.__df.game); }); await frames(4); s=await st(); check('マウス・指の 人には 枠を 出さない',s.open&&!s.sel,s);
await p.evaluate(()=>window.__df.ui.close());
console.log('結果：', ok+'/'+(ok+ng), '／エラー', errs.length, errs.slice(0,3).join(' | '));
await b.close();})();
