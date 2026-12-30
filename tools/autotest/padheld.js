// 「🎮 ボタン設定」のまどを パッドの A や B で とじた とき、おしたままの ボタンが ゲームに 伝わらないか（共通の shared/are-padmap.js）。
// 使い方: node tools/autotest/padheld.js   （ENV: PORT）  ※実機の コントローラーでの 確認の かわりには ならない
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const ctx=await b.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{ const pad={id:'Test Pad (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}; window.__pad=pad; Object.defineProperty(navigator,'getGamepads',{configurable:true,writable:true,value:()=>[pad,null,null,null]}); });
const base='http://localhost:'+(process.env.PORT||8098);
const frames=(n)=>p.evaluate((n)=>new Promise(res=>{ let i=0; const f=()=>{ if(++i>=n) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }),n);
const btn=(i,v)=>p.evaluate(([i,v])=>{ const q=window.__pad.buttons[i]; q.pressed=v; q.value=v?1:0; },[i,v]);
const press=async(i)=>{ await btn(i,true); await frames(3); await btn(i,false); await frames(3); };
let ok=0, ng=0; const check=(name,cond,info)=>{ if(cond){ ok++; console.log('OK ',name); } else { ng++; console.log('NG ',name, JSON.stringify(info===undefined?'':info)); } };
const game=(i)=>p.evaluate((i)=>!!navigator.getGamepads()[0].buttons[i].pressed,i);   // ゲームが 受けとる 値
const isOpen=()=>p.evaluate(()=>!!document.querySelector('[role="dialog"][aria-label="ボタン設定"]'));
const openPanel=async()=>{ await p.evaluate(()=>window.AREPadMap.open()); await frames(4); };
const A=1,B=0,UP=12;
// --- タイトル画面 ---
await p.goto(base+'/dream-frontier/index.html?q=0'); await p.waitForFunction(()=>getComputedStyle(document.getElementById('startBtn')).display!=='none',null,{timeout:60000});
await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t) t.remove(); }); await frames(6);
const started=()=>p.evaluate(()=>!!window.__dfStarted);
// 「とじる」は いちばん下 → はじめの えらび位置から 上へ 1回まわると まだ とじるでは ないので、下から かぞえる
const toClose=async()=>{ for(let i=0;i<40;i++){ const t=await p.evaluate(()=>{ const d=document.querySelector('[role="dialog"][aria-label="ボタン設定"]'); const el=[...d.querySelectorAll('div')].find(x=>x.style.outline&&/solid/.test(x.style.outline)&&/255, 216, 107|ffd86b/.test(x.style.outline)); return el?el.textContent.trim():''; }); if(t==='とじる') return true; await press(UP); } return false; };
await openPanel(); check('タイトルで まどが ひらく',await isOpen());
check('「とじる」を えらべる',await toClose());
await btn(A,true); await frames(8); check('A で まどが とじる',!(await isOpen()));
check('おしたままの A は ゲームに 伝わらない（タイトル）',!(await game(A))&&!(await started()),[await game(A),await started()]);
await btn(A,false); await frames(4); check('はなしても ゲームは 始まらない',!(await started()));
await openPanel(); await btn(B,true); await frames(8); check('B で まどが とじる',!(await isOpen())); check('おしたままの B は 伝わらない・始まらない',!(await game(B))&&!(await started())); await btn(B,false); await frames(4);
await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t) t.remove(); }); await frames(3);   // あとから 出る「はじめての 案内」は、さいしょの A で とじる きまり
await press(A); await frames(6); check('そのあと A を おしなおすと ふつうに 始まる',await started());
// --- ゲーム中（歩いている） ---
await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; for(let k=0;k<60&&ui.dlg;k++) ui.advance(); g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); window.__acts=0; const u=g.update.bind(g); g.update=(dt,inp)=>{ if(inp&&inp.act) window.__acts++; return u(dt,inp); }; });
await frames(6);
for(const [n,i] of [['A',A],['B',B]]){
  await p.evaluate(()=>{ window.__acts=0; }); await openPanel();
  if(i===A){ await toClose(); }
  await btn(i,true); await frames(20); const open=await isOpen(), v=await game(i), acts=await p.evaluate(()=>window.__acts); await btn(i,false); await frames(6);
  check(n+' で とじても ゲームは「'+n+' を おした」と 受けとらない',!open&&!v&&acts===0,{open,v,acts});
  await btn(i,true); await frames(4); const v2=await game(i); await btn(i,false); await frames(4); check(n+' を はなして おしなおせば 伝わる',v2,v2);
}
// --- A と B を 入れかえた 設定（Xbox・Steam配置）でも 同じ ---
await p.evaluate(()=>window.AREPadMap.setLayout('xbox')); await openPanel(); await toClose();
await btn(A,true); await frames(12); const sw=[await isOpen(), await game(0), await game(1)]; await btn(A,false); await frames(4); check('入れかえ設定でも おしたままは 伝わらない',!sw[0]&&!sw[1]&&!sw[2],sw);
await btn(A,true); await frames(4); const sw2=[await game(0), await game(1)]; await btn(A,false); await frames(3); check('入れかえ設定：おしなおすと 入れかえた ボタンに なる',sw2[0]&&!sw2[1],sw2);
await p.evaluate(()=>window.AREPadMap.reset()); await frames(3);
// --- マウスや キーで とじた ときは、そのあとの ボタンは すぐ 使える ---
await openPanel(); await p.evaluate(()=>window.AREPadMap.close()); await frames(3); await btn(A,true); await frames(3); const after=await game(A); await btn(A,false); check('おさずに とじた あとは すぐ 使える',after);
console.log('結果：', ok+'/'+(ok+ng), '／エラー', errs.length, errs.slice(0,3).join(' | '));
await b.close();})();
