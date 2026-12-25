// node twice.js id… : 同じ アトラクションに つづけて 2回 乗る（自動）。1回めと 2回めの 所要時間・場面の数・カメラの小さい飛び、
//   降りたあとに 残った 状態（乗り物・つなぎ・待ち列の 印）や、画面を おおう 表示が のこっていないかを くらべる。
//   TOGGLE=1 … 自動で のる とちゅうで「▶ 自動」を 数秒ごとに 入れ切り して（手で Eを 押しながら）、固まらずに 外へ 出られるかを 見る。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const TOGGLE=+(process.env.TOGGLE||0);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids){
  const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,250)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
  await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  const res=[];
  for(let run=1; run<=2; run++){
    const r=await p.evaluate(([id,TOGGLE,run])=>{
      const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null;
      const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'};
      g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null;
      g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      let t=0, prev=null, small=[], still=0, rideSeen=false, nph=0, last='', toggles=0, stuckAt=null, lastMove=0, lastKey='';
      let nextT=7;
      for(let i=0;i<60000 && t<2600;i++){
        if(TOGGLE){ inp.act = (i%37===0)?1:0; if(t>=nextT){ nextT+=7+(toggles%3)*4; const on=!g.auto.on; g.setAuto(on); if(on){ g.auto.tgt=null; g.auto.wait=99999; } toggles++; } }
        g.update(.05,inp); if(ui.dlg) ui.advance(); t+=.05;
        let e=null; try{ e=g.camera().eye; }catch(_e){}
        const R=g.ride; const k=g.mode+'|'+(R&&R.a&&R.a.id)+'|'+(R&&(R.ph||R.phase||R.mode||'')); if(k!==last){ nph++; last=k; }
        if(e&&prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>2.2&&d<1000) small.push([+t.toFixed(1),+d.toFixed(1),k]); }
        prev=e&&e.slice();
        if(g.mode==='ride') rideSeen=true;
        if(g.mode==='walk' && rideSeen && !g.ride){ if(++still>40) break; if(TOGGLE && g.auto.on) g.setAuto(false); } else still=0;
      }
      const left={mode:g.mode, ride:g.ride&&g.ride.a&&g.ride.a.id||null, tb:!!g.tb, noq:!!g._noQueue, wk:!!g._wk, stnSkip:g._stnSkip||null, dockAt:g._dockAt||null, via:!!g._via, xb:!!g._xb, qEntry:g._qEntry||null, auto:g.auto.on};
      return {t:+t.toFixed(1), nph, small:small.slice(0,6), ns:small.length, toggles, left, pos:[+g.x.toFixed(1),+g.z.toFixed(1)]};
    },[id,TOGGLE,run]);
    await p.waitForTimeout(2600);   // 文字の とけ方（CSS）や 知らせが 消えるのを まつ
    r.cover=await p.evaluate(()=>{ const out=[]; const W=innerWidth,H=innerHeight; for(const el of document.querySelectorAll('body *')){ if(el.tagName==='CANVAS'||el.closest('#touch')||el.id==='loading'||el.id==='dfXf') continue; const s=getComputedStyle(el); if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05) continue; const q=el.getBoundingClientRect(); const w=Math.max(0,Math.min(W,q.right)-Math.max(0,q.left)), h=Math.max(0,Math.min(H,q.bottom)-Math.max(0,q.top)); if(w*h>W*H*.55){ const bg=s.backgroundColor, bi=s.backgroundImage; if((bg&&bg!=='rgba(0, 0, 0, 0)')||bi!=='none') out.push((el.id||el.className||el.tagName)+':'+s.opacity+':'+bg.slice(0,30)); } } return out.slice(0,5); });
    r.hud=await p.evaluate(()=>({frame:(document.getElementById('vehicle')||{}).className||'', rideHud:getComputedStyle(document.getElementById('rideHud')).display, dlg:getComputedStyle(document.getElementById('dlg')).display, modal:(document.getElementById('modal')||{}).className||''}));
    res.push(r);
  }
  console.log(id.padEnd(9), JSON.stringify(res[0]));
  console.log(''.padEnd(9), JSON.stringify(res[1]));
  console.log(''.padEnd(9),'ERR', JSON.stringify(errs.slice(0,3)));
  await p.close();
}
await b.close();})();
