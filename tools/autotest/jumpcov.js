// node jumpcov.js id… : のりばを とばして 乗車 → 降車 → 出口 → 外 まで 1/30 秒刻みで すすめ、カメラの 大きな 飛び（距離>TH、既定30）ごとに
//  「その 瞬間（±0.12秒）に ディゾルブ（ui.dissolve）が 呼ばれたか」を しらべる。 呼ばれていない 飛び＝ 画面が ぱっと 切りかわる 場所（要確認）。 ui.fade（紺の ぼかし）が 呼ばれたら それも 記録。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const TH=+(process.env.TH||30), VIS=!!process.env.VIS, DT=+(process.env.DT||1/30);
//  VIS=1：毎コマ 実際に 描画して（96x54）、前コマとの 画面の ちがい（md：0〜255 の 平均）も 出す。 ひとつなぎの 画なら md は ちいさい。 DT：刻み（既定 1/30）
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
let bad=0;
for(const arg of ids){ const [id,pat]=arg.split(':');
 const p=await b.newPage({viewport:VIS?{width:96,height:54}:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800);
 const out=await p.evaluate(([id,pat,TH,VIS,DT])=>{const g=window.__df.game, ui=window.__df.ui, B=window.__df.B; const c2=document.createElement('canvas'); c2.width=16; c2.height=9; const x2=c2.getContext('2d',{willReadFrequently:true}); let pg=null; const MD=[]; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id;
   const D=[], F=[]; ui.dissolve=(ms)=>{ D.push(g.t); return true; }; const of=ui.fade.bind(ui); ui.fade=function(){ F.push(g.t); return of.apply(ui,arguments); };
   const t0=g.t; g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const J=[]; let prev=null, rideSeen=false, still=0, lastKey='';
   for(let i=0;i<300000;i++){ g.update(DT,inp); if(ui.dlg) ui.advance(); let c=null; try{ c=g.camera(); }catch(_e){} if(!c) continue; const e=c.eye; const R=g.ride; let md=null; if(VIS){ try{ (window.__df.syncStage&&window.__df.syncStage(),B).frame(c,g.env(),g.dyn(g.t),g.t); const cv=document.getElementById('view'); x2.drawImage(cv,0,0,16,9); const d=x2.getImageData(0,0,16,9).data; const gg=new Float32Array(144); for(let k=0;k<144;k++) gg[k]=d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11; if(pg){ let s=0; for(let k=0;k<144;k++) s+=Math.abs(gg[k]-pg[k]); md=+(s/144).toFixed(1); MD.push(md); } pg=gg; }catch(_e){} }
     if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH){ const cov=D.some(t=>Math.abs(t-g.t)<=.12); J.push({md, t:+(g.t-t0).toFixed(1), rt:R?+(+R.t||0).toFixed(1):null, d:Math.round(d), cov, mode:g.mode, ride:R&&R.a&&R.a.id, ai:R&&R.ai!=null?R.ai:null}); } }
     prev=e.slice(); if(g.mode==='ride') rideSeen=true; if(g.mode==='walk' && rideSeen && !g.ride){ if(++still>30) break; } else still=0; }
   MD.sort((a,b)=>a-b); const q=(f)=>MD.length?MD[Math.min(MD.length-1,Math.floor(MD.length*f))]:null; return {base:{med:q(.5),p95:q(.95),p99:q(.99),max:q(1),n:MD.length}, J, nD:D.length, nF:F.length, T:+(g.t-t0).toFixed(1), mode:g.mode};},[id,pat,TH,VIS,DT]);
 const unc=out.J.filter(j=>!j.cov); bad+=unc.length;
 console.log(arg.padEnd(11),'総時間',out.T,'飛び',out.J.length,'うち ディゾルブ なし',unc.length,'dissolve呼び',out.nD,'fade呼び',out.nF,'終了',out.mode,'ERR',JSON.stringify(errs.slice(0,2))); if(VIS) console.log('    画面差(md) 通常時: 中央値',out.base.med,'95%',out.base.p95,'99%',out.base.p99,'最大',out.base.max,'コマ',out.base.n);
 for(const j of unc) console.log('    ★なし',JSON.stringify(j));
 if(process.env.ALL) for(const j of out.J.filter(j=>j.cov)) console.log('      あり',JSON.stringify(j));
 await p.close();
}
console.log('ディゾルブなしの 飛び 合計',bad);
await b.close();})();
