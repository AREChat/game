// node tools/autotest/ticket.js [id…] : 全部☑（全制覇）の あとの「時短チケット（とばす）」を、のりものごとに 本当に おして 通す。
//  見るもの：固まらないで 歩ける状態に もどる／お金は のりもの 1つにつき 1回だけ へる／暗転・エラー・文字の 消しわすれが ない
//  ／文字の ない 空の ボタンが 出ない／買った あとに ボタンへ 値段（円）が 出つづけない
//  INT=おす間隔（ゲーム内の びょう・ふつう 6）／COINS=持っている お金（0 に すると「たりない」の ときを ためす）／PORT
const {chromium}=require('playwright'), PORT=process.env.PORT||8098;
const INT=+(process.env.INT||6), COINS=process.env.COINS===undefined?1000000:+process.env.COINS;
const ALL=['wheel','drop','ghost','splash','safari','yarisugi','aigaku','ship','cosmo','sweets','cheese','randcoaster','meiji','kiki','shoku','devil'];
const IDS=process.argv.slice(2).length?process.argv.slice(2):ALL;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  let ng=0;
  for(const id of IDS){
    const ctx=await b.newContext({viewport:{width:640,height:360},serviceWorkers:'block'});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,250)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html');
    await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:180000});
    await p.waitForTimeout(1500);   // はじめての 案内カードは 少し あとで 出ることが ある
    const tips=()=>p.evaluate(()=>{const t=document.getElementById('areTips'); if(t&&!t.hidden){const o=t.querySelector('.ok'); if(o) o.click();}});
    await tips(); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800); await tips();
    const r=await p.evaluate(async([id,INT,COINS])=>{
      const g=window.__df.game, ui=window.__df.ui, inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      while(ui.dlg) ui.advance();
      const M=await import('./js/df-data.js'); g.sv.stamps={}; for(const s of M.STAMPS) g.sv.stamps[s]=true; g.sv.unl=true; g.sv.skipFree={}; g.sv.coins=COINS; g.sv.entered=true; g.entry=null;
      const a=window.__df.att.find(q=>q.id===id); if(!a) return {err:'noatt'};
      const clicks=[], dark=[], toasts=[];
      const of=ui.fade.bind(ui); ui.fade=function(){ if(!this._quiet) dark.push(+t.toFixed(1)); return of.apply(null,arguments); };
      const ot=ui.toast.bind(ui); ui.toast=function(s){ if(/時短|お金が|とばせ/.test(s)) toasts.push(s.slice(0,40)); return ot.apply(null,arguments); };
      let t=0, lastClick=-99, seen=false, still=0, stuckPh='', stuckT=0;
      g.update(.05,inp); g.board(a);
      const vis=()=>[...document.querySelectorAll('.xsk, .dfskip, .bs')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');
      const bad=new Set();
      for(let i=0;i<20*2400;i++){
        g.update(.05,inp); if(ui.dlg) ui.advance(); t+=.05;
        const R=g.ride; if(g.mode==='ride'||g.mode==='dismount') seen=true;
        if(i%10===0&&g.ride)  for(const e of vis()){ const lab=e.textContent; if(!lab.trim()) bad.add('空のボタン '+(g.ride.a&&g.ride.a.id)); else if(/円/.test(lab)&&(g.sv.skipFree||{})[g.skipId()]) bad.add('買った後も値段 '+(g.ride.a&&g.ride.a.id)+' '+lab.slice(2,14)); }
        if(i%10===0&&t-lastClick>=INT){ const v=vis(); if(v.length){ const e=v[0], c0=g.sv.coins, lab=e.textContent, rid=R&&R.a&&R.a.id; e.click(); lastClick=t; clicks.push([+t.toFixed(1),rid,lab.slice(0,34),c0-g.sv.coins]); } }
        if(g.mode==='walk'&&seen&&!g.ride){ still++; if(still>60) break; } else still=0;
      }
      const left=vis().map(e=>e.textContent.slice(0,20));
      const big=[...document.querySelectorAll('body *')].filter(e=>{ const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.3||e.tagName==='CANVAS') return false; const r=e.getBoundingClientRect(); return r.width>=innerWidth*.95&&r.height>=innerHeight*.95&&s.backgroundColor!=='rgba(0, 0, 0, 0)'; }).map(e=>(e.id||e.className||e.tagName)+'').slice(0,5);
      return {t:+t.toFixed(0),mode:g.mode,ride:g.ride&&g.ride.a&&g.ride.a.id||null,paid:COINS-g.sv.coins,free:Object.keys(g.sv.skipFree||{}).join(),bad:[...bad],clicks,dark,toasts:[...new Set(toasts)].slice(0,6),left,big,pos:[+g.x.toFixed(1),+g.z.toFixed(1)]};
    },[id,INT,COINS]);
    const paidOk = COINS>=100000 ? r.clicks.filter(c=>c[3]>0).length<=2 : r.clicks.every(c=>c[3]<=0);   // たりない時は 1円も へらない（全部 楽しむと ごほうびで ふえる）
    const good=r.mode==='walk'&&!r.ride&&!r.dark.length&&!errs.length&&!r.left.length&&!r.bad.length&&paidOk;
    if(!good) ng++;
    console.log((good?'OK ':'NG ')+id+' '+JSON.stringify(r)+(errs.length?' ERR '+errs.slice(0,3).join(' | '):''));
    await ctx.close();
  }
  console.log('NG',ng); await b.close();
})();
