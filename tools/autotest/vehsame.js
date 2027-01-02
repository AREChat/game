// node vehsame.js [id…] : 各アトラクションを 乗り場→ライド→出口まで 進め、出てくる「のりもの」の 形を 集めて くらべる。
//   色を 見ないで 形（部品の 大きさ・位置・向き）が まったく 同じ ものが、ちがう アトラクションで 使われて いたら NG（持ち主の 指示：完全一致は NG）。
//   own＝自分が のる／前後を 走る ほかの お客さんの のりもの。 PAR=同時に 動かす 数
const {chromium}=require('playwright');
const ALL=['wheel','sky','drop','mine','ghost','splash','safari','yarisugi','aigaku','meiji','kiki','shoku','devil','ship','cosmo','worldjet','sweets','aurora','loop','cheese'];
const ids=process.argv.slice(2).length?process.argv.slice(2):ALL, PAR=+(process.env.PAR||3);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const errs=[];
async function one(id){
  const p=await b.newPage({viewport:{width:320,height:180}}); p.on('pageerror',e=>errs.push(id+': '+String(e).slice(0,200)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForFunction(()=>window.__df&&window.__df.game&&document.body.textContent.includes('じゅんび かんりょう'),null,{timeout:120000}); await p.waitForTimeout(500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  const r=await p.evaluate(([id])=>{const g=window.__df.game, ui=window.__df.ui, M=window.__df.world.models; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null;
    const a=window.__df.att.find(q=>q.id===id); g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
    const re=/^(stn_v_|ahcar|sf_car|sp_log|yr_pod|ch_jeep|dk_ship|dk_gondola)/, seen={}; let rideSeen=false, still=0, i=0;
    for(;i<2600*20;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='ride') rideSeen=true;
      if(i%10===0){ for(const d of g.dyn(g.t)){ if(d.m&&re.test(d.m)&&!(d.m==='dk_ship'&&id!=='ship')&&!(d.m==='dk_gondola'&&id!=='wheel')) seen[d.m]=(seen[d.m]||0)+1; } }
      if(g.mode==='walk'&&rideSeen&&g.ride==null){ if(++still>3) break; } else still=0; }
    const f=(v)=>Math.round((v||0)*100)/100;
    const sig=(m)=>(M[m]?M[m].prims:[]).map(q=>[q.t,f(q.x),f(q.y),f(q.z),f(q.w),f(q.h),f(q.d),f(q.r),f(q.rt),f(q.rb),q.seg||0,f(q.sy),f(q.rx),f(q.ry),f(q.rz)].join(',')).sort().join(';');
    return {id, mode:g.mode, steps:i, models:Object.keys(seen).sort(), sig:Object.fromEntries(Object.keys(seen).map(m=>[m,sig(m)]))};
  },[id]);
  await p.close(); return r;
}
const out=[], q=ids.slice(); await Promise.all(Array.from({length:PAR},async()=>{ while(q.length){ const id=q.shift(); try{ out.push(await one(id)); }catch(e){ out.push({id,err:String(e).slice(0,200),models:[],sig:{}}); } } }));
out.sort((x,y)=>ALL.indexOf(x.id)-ALL.indexOf(y.id));
for(const r of out) console.log(r.id.padEnd(9), r.mode||r.err, r.models.join(' ')||'（のりものの 3D模型 なし）');
const by={}; for(const r of out) for(const m of r.models){ if(!r.sig[m]) continue; (by[r.sig[m]]=by[r.sig[m]]||[]).push(r.id+':'+m); }
const dup=Object.values(by).filter(v=>new Set(v.map(s=>s.split(':')[0])).size>1);
console.log(dup.length?'NG 形が 完全に 同じ 組：\n'+dup.map(v=>'  '+v.join(' = ')).join('\n'):'OK 形が 完全に 同じ のりものは ありません');
console.log('ERR',JSON.stringify(errs.slice(0,8)));
await b.close();})();
