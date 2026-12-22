// node fuzz.js id… : 乱数の 操作（スティック・みまわし・E ボタン・はしる）を まいフレーム あたえながら、のりばから 出口まで 通す（2026-12-23）。
//  「だれも しない 触り方」で 例外・NaN・とまる・おわらない を さがす。 おりる（act2・esc）は 押さない（それは abort.js）。 SEEDS（既定 3）、MAXT（ゲーム内の 上限 秒。既定 1500）、
//  FULL=1 で のりば（待ち列・プレーショー・のりば）も あるく。 出力は 1行 / 1回：OK か、NG（EXC 例外／NAN／STUCK／ERR ページ エラー／END おわったとき 歩けない）。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const SEEDS=+(process.env.SEEDS||3), MAXT=+(process.env.MAXT||1500), FULL=!!process.env.FULL, DT=+(process.env.DT||.05);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']}); let bad=0,total=0;
for(const arg of ids){ const [id,pat]=arg.split(':');
 for(let sd=1;sd<=SEEDS;sd++){
  const p=await b.newPage({viewport:{width:480,height:270}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{ const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none'; },null,{timeout:15000}).catch(()=>{}); await p.waitForTimeout(900); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const l=document.getElementById('loading'); if(l) l.style.display='none';});
  const r=await p.evaluate(([id,pat,sd,MAXT,FULL,DT])=>{const g=window.__df.game, ui=window.__df.ui; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; if(!FULL) g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance();
    let seed=sd*7919+13; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    let ax=0, ay=0, alx=0, aly=0, run=false; const t0=g.t; g.board(a); let rideSeen=false, still=0, nan=0, exc=null, steps=0, minY=1e9, maxS=0;
    try{ for(let i=0;i<400000;i++){
        ax+= (rnd()-.5)*.5-ax*.1; ay+=(rnd()-.5)*.5-ay*.1; alx=(rnd()-.5)*.14; aly=(rnd()-.5)*.1; if(rnd()<.02) run=!run;
        const inp={mx:Math.max(-1,Math.min(1,ax)),my:Math.max(-1,Math.min(1,ay)),lx:alx,ly:aly,act:(rnd()<.06&&!still)?true:0,act2:0,esc:0,run,ax:Math.max(-1,Math.min(1,ax)),anyDown:rnd()<.1,looking:rnd()<.5};
        g.update(DT,inp); steps++; if(ui.dlg) ui.advance();
        let c=null; c=g.camera(); if(c){ const e=c.eye; if(!e.every(Number.isFinite)||!Number.isFinite(c.yaw)||!Number.isFinite(c.pitch)) nan++; else minY=Math.min(minY,e[1]); }
        if(g.mode==='ride') rideSeen=true; if(g.mode==='walk'&&rideSeen&&!g.ride){ if(++still>20) break; } else still=0;
        if(g.t-t0>MAXT) break; }
    }catch(e){ exc=String(e&&e.stack||e).split('\n').slice(0,3).join(' | ').slice(0,260)+' @t='+(g.t-t0).toFixed(1); }
    return {T:+(g.t-t0).toFixed(1),mode:g.mode,ride:!!g.ride,nan,exc,steps,minY:+minY.toFixed(1),x:+g.x.toFixed(1),z:+g.z.toFixed(1)};},[id,pat,sd,MAXT,FULL,DT]).catch(e=>({exc:'evaluate 失敗: '+String(e).slice(0,200)}));
  const bads=[]; if(r.exc) bads.push('EXC '+r.exc); if(r.nan) bads.push('NAN '+r.nan+'フレーム'); if(!r.exc&&(r.mode!=='walk'||r.ride)) bads.push('STUCK mode='+r.mode+' T='+r.T); if(errs.length) bads.push('ERR '+errs.slice(0,2).join(' / '));
  total++; if(bads.length) bad++;
  console.log((id+' seed'+sd).padEnd(16),(bads.length?'NG ':'OK '),'ゲーム内 '+(r.T||'-')+'秒','最低の 目の高さ',r.minY,bads.length?'→ '+bads.join(' ; '):'');
  await p.close(); }
}
console.log('合計',total,'回、NG',bad,'回'); await b.close();})();
