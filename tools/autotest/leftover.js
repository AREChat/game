// node leftover.js id… : 時間差で 動く 表示（タイマー）の 消え残りを しらべる（2026-12-31）。
//  ほかの テストは 時間を まとめて 進めるので、setTimeout の 中身が 一度も 動かない。ここでは
//  ① 最後まで 乗る ② 乗車中の「タイマーを 使う 演出」の 直後に「おりる」 の 2通りで 歩ける 状態に 戻り、
//  実際の 時間で WAIT ミリ秒（既定 9000）待ってから、乗る前には 無かった 表示が 画面に 残っていないかを 出す。
//  出力の「残り」が 空なら OK。 MAXQ=「おりる」を 試す 回数の 上限（既定 3）。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const WAIT=+(process.env.WAIT||9000), MAXQ=+(process.env.MAXQ||3);
const VIS=`(()=>{ const eff=(el)=>{ let o=1; for(let e=el;e&&e!==document.documentElement;e=e.parentElement){ const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') return 0; o*=+cs.opacity; } return o; };
  const out=[]; for(const el of document.body.querySelectorAll('*')){ if(el.id==='view'||el.id==='loading'||el.closest('#loading')) continue; const r=el.getBoundingClientRect(); if(r.width<3||r.height<3||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight) continue; if(eff(el)<.1) continue;
    const cs=getComputedStyle(el); const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(''); const bg=/rgba?\\([^)]*\\)/.exec(cs.backgroundColor); const al=bg?(bg[0].split(',')[3]===undefined?1:parseFloat(bg[0].split(',')[3])):0; const paints=own||al>.1||cs.backgroundImage!=='none'||/^(IMG|SVG|CANVAS|VIDEO)$/i.test(el.tagName); if(!paints) continue;
    let path=[]; for(let e=el;e&&e!==document.body&&path.length<3;e=e.parentElement){ path.unshift((e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/)[0]:''))); if(e.id) break; }
    out.push({k:path.join('>'), t:own.slice(0,24)}); }
  return out; })()`;
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
 async function open(){ const p=await b.newPage({viewport:{width:480,height:270}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.addInitScript(()=>{ window.__tmr=[]; const os=window.setTimeout; window.__os=os; window.setTimeout=function(f,ms,...a){ try{ if(window.__rec){ const s=String(new Error().stack); const m=/\/(df-x-[\w-]+|df-game|df-coaster|df-ride|df-voice)\.js:\d+/.exec(s.split('\n').slice(2,4).join(' ')); if(m&&(ms||0)>=300) window.__tmr.push([+window.__rec(),m[1],ms]); } }catch(_e){} return os.call(window,f,ms,...a); }; });
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{ const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none'; },null,{timeout:20000}).catch(()=>{}); await p.waitForTimeout(900);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const l=document.getElementById('loading'); if(l) l.style.display='none'; const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; for(let k=0;k<40&&window.__df.ui.dlg;k++) window.__df.ui.advance(); });
  await p.waitForTimeout(1500); return {p,errs}; }
 const ride=(p,id,quitAt)=>p.evaluate(([id,quitAt])=>{ const g=window.__df.game, ui=window.__df.ui; const inp=()=>({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0});
    g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'}; g._noQueue=true; g._stnSkip=a.id; let t0=null; window.__rec=()=>t0===null?0:+(g.t-t0).toFixed(1); g.board(a); let quit=false, n=0;
    while(n++<60000){ const e=inp(); const on=g.mode==='ride'||g.mode==='board'||g.mode==='dismount'; if(on&&t0===null) t0=g.t; if(quitAt!=null&&!quit&&t0!==null&&g.t-t0>=quitAt&&on){ e.act2=1; quit=true; } g.update(.05,e); if(ui.dlg) ui.advance(); if(t0!==null&&g.mode==='walk'&&!g.ride&&!g.dm) break; }
    window.__rec=null; return {mode:g.mode, ride:!!g.ride, at:t0===null?0:+(g.t-t0).toFixed(1), quit, tmr:window.__tmr.slice(0,4000)}; },[id,quitAt]);
 for(const id of ids){ const times=[]; let line=[];
  for(let k=0;k<=MAXQ;k++){ const quitAt=k===0?null:times[k-1]; if(k>0&&quitAt===undefined) break; const {p,errs}=await open();
    const before=await p.evaluate(VIS); const r=await ride(p,id,quitAt); if(r.err){ console.log(id,r.err); await p.close(); break; }
    if(k===0){ // タイマーを 使う 演出の 時刻を えらぶ（種類の ちがうものを 時間を ばらして）
      const seen={}; const list=[]; for(const [t,mod,ms] of r.tmr){ const key=mod+':'+ms; (seen[key]=seen[key]||[]).push(t); } const keys=Object.keys(seen).sort((x,y)=>parseInt(y.split(':')[1])-parseInt(x.split(':')[1]));
      for(const key of keys){ const arr=seen[key]; const t=arr[Math.floor(arr.length/2)]; if(t>0&&t<r.at-2&&!list.some(v=>Math.abs(v-t)<8)) list.push(+(t+.1).toFixed(2)); if(list.length>=MAXQ) break; }
      for(const f of [.35,.7,.15]){ if(list.length>=MAXQ) break; const t=+(r.at*f).toFixed(1); if(t>1&&!list.some(v=>Math.abs(v-t)<8)) list.push(t); } times.push(...list); }
    await p.waitForTimeout(WAIT); const after=await p.evaluate(VIS); const shotName=(process.env.OUT||require('os').tmpdir())+'/left_'+id+'_'+k+'.jpg';
    const bk=new Set(before.map(o=>o.k)); const rest=after.filter(o=>!bk.has(o.k)); if(rest.length) await p.screenshot({path:shotName,type:'jpeg',quality:70});
    console.log((id+(quitAt==null?' 最後まで':' '+quitAt+'秒で おりる')).padEnd(28), r.mode+(r.ride?'(ride)':''), '残り', JSON.stringify(rest.slice(0,8).map(o=>o.k+(o.t?'「'+o.t+'」':''))), errs.length?'ERR '+errs.slice(0,2).join(' / '):'');
    await p.close(); }
 }
 await b.close(); })();
