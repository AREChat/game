// node tools/autotest/syncride.js [id…] : ランダムコースターで 乗っている 最中に、ほかの端末の 記録が 届いても、
//  ランダムコースターの スタンプが 付いて、届いた 記録も のこるかを 確かめる（サーバーは 使わない・まねごと）。PORT で ポート
//  5本の コースター（mine loop aurora worldjet sky）は 単独の スタンプは なく、ランダムコースターの 1こだけ。
const {chromium}=require('playwright'), PORT=process.env.PORT||8098, KEY='dreamFrontier_v1';
const IDS=process.argv.slice(2).length?process.argv.slice(2):['mine','loop','aurora','worldjet','sky'];
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  let ng=0;
  for(const id of IDS) for(const when of ['乗る前の歩き','乗車3秒め']){
    const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html');
    await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:180000});
    await p.waitForTimeout(1500);   // はじめての 案内カードは 少し あとで 出ることが ある
    const tips=()=>p.evaluate(()=>{const t=document.getElementById('areTips'); if(t&&!t.hidden){const o=t.querySelector('.ok'); if(o) o.click();}});
    await tips(); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800); await tips();
    const r=await p.evaluate(([id,when,KEY])=>{
      const g=window.__df.game, ui=window.__df.ui, inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      while(ui.dlg) ui.advance();
      g.sv.coins=1000; g.sv.entered=true; g.entry=null; g.sv.stamps={}; g.save();
      const rc=window.__df.att.find(q=>q.id==='randcoaster'); g._randPick=id; g._noQueue=true; g.board(rc);
      let t=0, sent=false, sawRide=false, sawStation=false, rideId=null;
      const send=()=>{ const s=JSON.parse(localStorage.getItem(KEY)); s.wish=77; s.coins=5000; s.stamps={ghost:true}; s.stampHash={ghost:(s.stampHash||{}).ghost||g.sv.stampHash&&g.sv.stampHash.ghost||''};
        localStorage.setItem(KEY,JSON.stringify(s)); window.dispatchEvent(new CustomEvent('are-data-synced',{detail:{names:[KEY]}})); sent=true; };
      for(let i=0;i<20*1500;i++){
        g.update(.05,inp); if(ui.dlg) ui.advance(); t+=.05;
        const R=g.ride;
        if(R&&R.a&&R.a.id===id&&R.rt>0){ sawRide=true; rideId=R.a.id; }
        else if(R&&!sawRide) sawStation=true;
        if(!sent){ if(when==='乗る前の歩き'&&R&&!(R.a.id===id&&R.rt>0)&&t>1) send(); if(when==='乗車3秒め'&&R&&R.a&&R.a.id===id&&R.rt>=3) send(); }
        if(g.mode==='walk'&&sawRide&&!R) break;
      }
      return {sent,sawRide,sawStation,rideId,mode:g.mode,t:+t.toFixed(0),stamps:Object.keys(g.sv.stamps).filter(k=>g.sv.stamps[k]).sort().join(),wish:g.sv.wish,coins:g.sv.coins};
    },[id,when,KEY]);
    const good=r.sent&&r.sawRide&&r.mode==='walk'&&r.stamps.includes('randcoaster')&&r.wish===77&&!errs.length;
    if(!good) ng++;
    console.log((good?'OK ':'NG ')+id+'（'+when+'）'+JSON.stringify(r)+(errs.length?' ERR '+errs.slice(0,2):''));
    await ctx.close();
  }
  console.log('NG',ng); await b.close();
})();
