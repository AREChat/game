// node autoall.js : 「▶ 自動」だけで 入園から 全部まわって、噴水の 証明書まで すすめる（長時間の テスト）。
//   のりもの ごとの 乗車、歩いて 移る 間の 「ぱっと 移る」（1コマ 2.2m 超）、壁への めりこみ、行けずに あとまわし、
//   立ち往生、例外を 数える。  DFD=1..6 で きせつ指定。MAXT=ゲーム内の 上限秒（既定 40000）。
const {chromium}=require('playwright'); const MAXT=+(process.env.MAXT||40000);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,250)));
p.on('console',m=>{ if(m.type()==='error') errs.push('console:'+m.text().slice(0,200)); });
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(([DFD])=>{ const g=window.__df.game; if(DFD) g._dfd=DFD; const S={t:0,prev:null,jumps:[],deep:[],rides:[],skips:[],walkDist:0,walkT:0,maxStuck:0,cert:false,lastRide:null,prevMode:null,prevXZ:null,entry0:!!g.entry,still:0,stillMax:0,stillAt:null}; window.__AA=S;
  g.on&&g.on('complete',()=>{S.cert=true;}); const uc=window.__df.ui.cert.bind(window.__df.ui); window.__df.ui.cert=(x)=>{ S.cert=true; return uc(x); }; g.setAuto(true); },[+(process.env.DFD||0)]);
let done=false, chunk=0;
while(!done){
  const r=await p.evaluate(([MAXT])=>{ const g=window.__df.game, ui=window.__df.ui, S=window.__AA; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
    S.prev=null; S.prevXZ=null;   // 区切りの あいだに ゲームが すすんだ ぶんは「飛び」に かぞえない
    for(let i=0;i<8000;i++){
      g.update(.05,inp); if(ui.dlg) ui.advance(); S.t+=.05;
      let e=null; try{ e=g.camera().eye; }catch(_e){}
      const rid=g.ride&&g.ride.a&&g.ride.a.id||null;
      if(e&&S.prev){ const d=Math.hypot(e[0]-S.prev[0],e[1]-S.prev[1],e[2]-S.prev[2]); const walking=g.mode==='walk'&&S.prevMode==='walk';
        if(d>2.2&&walking) S.jumps.push([+S.t.toFixed(1),+d.toFixed(1),S.prev.map(v=>+v.toFixed(1)),e.map(v=>+v.toFixed(1)),g.auto.tgt&&g.auto.tgt.id]);
        if(d>2.2&&d<1000&&!walking&&!/^stn_/.test(rid||'')) S.jumps.push([+S.t.toFixed(1),+d.toFixed(1),g.mode+'/'+S.prevMode,rid]); }
      if(g.mode==='walk'){ const XZ=[g.x,g.z]; if(S.prevMode==='walk'&&S.prevXZ){ const d=Math.hypot(XZ[0]-S.prevXZ[0],XZ[1]-S.prevXZ[1]); S.walkDist+=d; S.walkT+=.05; if(d<.002&&!(g.auto.wait>0)&&!ui.busy()){ S.still+=.05; if(S.still>S.stillMax){ S.stillMax=S.still; S.stillAt=[+g.x.toFixed(1),+g.z.toFixed(1),g.auto.tgt&&g.auto.tgt.id]; } } else S.still=0; }
          S.prevXZ=XZ;
          if((i%5)===0&&g.world&&g.world.solids) for(let k=0;k<Math.min(64,g.world.solids.length);k++){ const s=g.world.solids[k]; const dd=Math.hypot(g.x-s.x,g.z-s.z); if(dd<s.r-.15&&S.deep.length<12&&!S.deep.some(q=>q[0]===k)) S.deep.push([k,+(s.r-dd).toFixed(2),+g.x.toFixed(1),+g.z.toFixed(1)]); }
          if(g.auto.stuck>S.maxStuck) S.maxStuck=g.auto.stuck;
          if(g.auto.skip&&!S.skips.some(q=>q[0]===g.auto.skip&&Math.abs(q[1]-S.t)<3)) S.skips.push([g.auto.skip,+S.t.toFixed(1),+g.x.toFixed(1),+g.z.toFixed(1)]);
      } else S.prevXZ=null;
      const main=rid&&!/^(q_|stn_)/.test(rid)?rid:null; if(main&&main!==S.lastRide){ S.rides.push([main,+S.t.toFixed(0)]); S.lastRide=main; } if(g.mode==='walk'&&!g.ride) S.lastRide=null;
      S.prev=e&&e.slice(); S.prevMode=g.mode;
      if(S.cert||S.t>MAXT||!g.auto.on) break;
    }
    return {t:+S.t.toFixed(0), cert:S.cert, auto:g.auto.on, n:S.rides.length, count:g.count(), mode:g.mode, rid:g.ride&&g.ride.a&&g.ride.a.id||null, tgt:g.auto.tgt&&g.auto.tgt.id, pos:[+g.x.toFixed(1),+g.z.toFixed(1)]}; },[MAXT]);
  chunk++; if(chunk%5===0||r.cert) console.log(JSON.stringify(r));
  done = r.cert || r.t>MAXT || !r.auto || chunk>400;
  if(!r.auto) console.log('自動が 止まった', JSON.stringify(r));
}
const S=await p.evaluate(()=>{ const s=window.__AA; delete s.prev; delete s.prevXZ; return s; });
console.log('RESULT', JSON.stringify({cert:S.cert,t:+S.t.toFixed(0),rides:S.rides.map(r=>r[0]).join(','),n:S.rides.length,walkDist:+S.walkDist.toFixed(0),walkT:+S.walkT.toFixed(0),jumps:S.jumps.slice(0,12),nj:S.jumps.length,deep:S.deep,skips:S.skips.slice(0,10),maxStuck:+S.maxStuck.toFixed(1),stillMax:+S.stillMax.toFixed(1),stillAt:S.stillAt}));
console.log('ERR', JSON.stringify(errs.slice(0,8)));
await b.close();})();
