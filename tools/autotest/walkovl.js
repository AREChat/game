// node tools/autotest/walkovl.js [WxH,WxH…] : 歩き中、瞬間移動で 全アトラクションの 入口へ 行き、実時間で ボタン・札・お知らせの 四角の 重なりを しらべる（2027-01-02。OUT=画面を 保存する 場所、PORT）
const {chromium}=require('playwright'); const S=process.env.OUT||require('os').tmpdir();
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
 for(const wh of (process.argv[2]||'568x320,320x568').split(',')){ const [vw,vh]=wh.split('x').map(Number);
 const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,serviceWorkers:'block'}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForFunction(()=>{ const s=document.getElementById('startBtn'); return s && s.style.display==='inline-block'; },null,{timeout:120000});
 await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.querySelector('.ok') && t.querySelector('.ok').click();}); await p.waitForTimeout(1500);
 const ids=await p.evaluate(()=>window.__df.att.map(a=>a.id));
 const found={}; let shots=0;
 for(const id of ids){
   const ok=await p.evaluate((id)=>{ const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); for(let k=0;k<40&&ui.dlg;k++) ui.advance(); const r=g.teleport(id); return String(r)+' '+g.x.toFixed(1)+','+g.z.toFixed(1); },id);
   await p.waitForTimeout(900);
   const r=await p.evaluate(()=>{ const vis=(e)=>{ for(let x=e;x&&x!==document.documentElement;x=x.parentElement){ const cs=getComputedStyle(x); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.3) return false; } const q=e.getBoundingClientRect(); return q.width>6&&q.height>6&&q.right>0&&q.bottom>0&&q.left<innerWidth&&q.top<innerHeight; };
     const nm=(e)=>(e.id?'#'+e.id:'.'+String(e.className).trim().split(/\s+/)[0])+'「'+(e.textContent||'').trim().slice(0,8)+'」';
     const els=[...document.querySelectorAll('button,.tb,#arePwaUpdBtn,#areOffFab,#stick,#areGear,#areDock,#areNetBadge,#hud .pill,#prompt,#toast,#areaName,#areBgmNow,#dfDateBtn')].filter(vis).filter(e=>!e.parentElement.closest('button,.tb,#areDock'));
     const o=[]; for(let i=0;i<els.length;i++) for(let j=i+1;j<els.length;j++){ const A=els[i].getBoundingClientRect(), B=els[j].getBoundingClientRect(); const w=Math.min(A.right,B.right)-Math.max(A.left,B.left), h=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top); if(w>4&&h>4 && w*h/Math.min(A.width*A.height,B.width*B.height)>.15) o.push([nm(els[i])+' × '+nm(els[j]), Math.round(w)+'x'+Math.round(h)]); }
     return {o, mode:window.__df.game.mode, n:els.length}; });
   for(const [k,v] of r.o){ const key=k.replace(/「[^」]*」/g,''); if(!found[key]){ found[key]={id,k,v}; if(shots<4){ shots++; await p.screenshot({path:S+'/walk_'+wh+'_'+shots+'.png',timeout:90000}); } } }
 }
 console.log(wh, ids.length, 'spots', Object.keys(found).length?'重なり':'OK', JSON.stringify(errs.slice(0,2)));
 for(const v of Object.values(found)) console.log('   ',v.k,v.v,'at',v.id);
 await ctx.close(); }
 await b.close();})();
