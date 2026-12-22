// node swapvis.js id[:パターン]… : （1回め）のりばを とばして 乗車→降車→出口→外 を 一気に すすめ、カメラの 大きな 飛び（距離>TH 既定30）が 起きる コマ番号を あつめる。
//  （2回め）同じ 手順を もう一度 やり、飛びの 前後 4コマだけ 実際に 描画して、前のコマとの 画面の ちがい md（0〜255）を 出す。 ディゾルブが 呼ばれたかも 一緒に 出す。
//  md が 大きい ＆ ディゾルブなし ＝ 見えている 場面が ぱっと 切りかわる 場所。 乱数は 固定（シード）して 1回めと 2回めを そろえる。 DT 既定 0.05。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const TH=+(process.env.TH||30), DT=+(process.env.DT||.05), SHOT=process.env.SHOT||'', VW=+(process.env.VW||160), VH=+(process.env.VH||90), ONLY=process.env.ONLY||'';   // SHOT=ディレクトリ：飛びの まえあと4コマを PNG で ほぞん（VW,VH：2回めの 画面の おおきさ）。 ONLY=last：さいごの 飛び（出口→外）だけ
const SEED=()=>{ let s=123456789; window.__seed=(v)=>{ s=(v||123456789)>>>0; }; Math.random=()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; }; };
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const mk=async(w,h)=>{ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200))); await p.addInitScript(SEED); await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800); return [p,errs]; };
const run=(p,id,pat,W,shot)=>p.evaluate(([id,pat,TH,DT,W,shot])=>{ window.__shot=shot; window.__seed(777); const g=window.__df.game, ui=window.__df.ui, B=window.__df.B; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id;
  const c2=document.createElement('canvas'); c2.width=16; c2.height=9; const x2=c2.getContext('2d',{willReadFrequently:true}); let pg=null; const gray=()=>{ (window.__df.syncStage&&window.__df.syncStage(),B).frame(window.__lc[0],window.__lc[1],window.__lc[2],window.__lc[3]); x2.drawImage(document.getElementById('view'),0,0,16,9); const d=x2.getImageData(0,0,16,9).data; const o=new Float32Array(144); for(let k=0;k<144;k++) o[k]=d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11; return o; };
  const Wset=W?new Set(W):null; const Dl=[]; ui.dissolve=(ms)=>{ Dl.push(g.t); return true; }; g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const J=[], R2=[]; let prev=null, rideSeen=false, still=0; const t0=g.t; let lum=null;
  for(let i=0;i<400000;i++){ g.update(DT,inp); if(ui.dlg) ui.advance(); let c=null; try{ c=g.camera(); }catch(_e){} const en=g.env(), dy=g.dyn(g.t); if(!c) continue; const e=c.eye; const R=g.ride; window.__lc=[c,en,dy,g.t];
    if(Wset){ if(Wset.has(i)){ const gg=gray(); let m=null; if(pg){ let s=0; for(let k=0;k<144;k++) s+=Math.abs(gg[k]-pg[k]); m=+(s/144).toFixed(1); } let L=0; for(let k=0;k<144;k++) L+=gg[k]; R2.push([i,m,+(L/144).toFixed(1),+(g.t-t0).toFixed(1), window.__shot?document.getElementById('view').toDataURL('image/png'):null]); pg=gg; } else pg=null; }
    if(prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH){ const cov=Dl.some(t=>Math.abs(t-g.t)<=.12); J.push({i, t:+(g.t-t0).toFixed(1), d:Math.round(d), cov, mode:g.mode, ride:R&&R.a&&R.a.id, rt:R?+(+R.t||0).toFixed(1):null}); } } prev=e.slice();
    if(g.mode==='ride') rideSeen=true; if(g.mode==='walk' && rideSeen && !g.ride){ if(++still>30) break; } else still=0; }
  return {J,R2,T:+(g.t-t0).toFixed(1),mode:g.mode}; },[id,pat,TH,DT,W,shot]);
let bad=0;
for(const arg of ids){ const [id,pat]=arg.split(':');
  const [p1,e1]=await mk(320,180); const o1=await run(p1,id,pat,null); await p1.close();
  const W=[]; const JJ=ONLY==='last'?o1.J.slice(-1):o1.J; for(const j of JJ) for(const k of [-2,-1,0,1]) W.push(j.i+k);
  const [p2,e2]=await mk(VW,VH); const o2=await run(p2,id,pat,W,!!SHOT); await p2.close(); if(SHOT){ const fs=require('fs'); fs.mkdirSync(SHOT,{recursive:true}); for(const r of o2.R2) if(r[4]) fs.writeFileSync(SHOT+'/'+id+'_'+r[0]+'.png', Buffer.from(r[4].split(',')[1],'base64')); }
  console.log(arg.padEnd(11),'総時間',o1.T,'飛び',o1.J.length,'終了',o1.mode,'ERR',JSON.stringify([...e1,...e2].slice(0,2)));
  for(const j of (ONLY==='last'?o1.J.slice(-1):o1.J)){ const f=o2.R2.find(r=>r[0]===j.i), f0=o2.R2.find(r=>r[0]===j.i-1), f2=o2.R2.find(r=>r[0]===j.i+1); const md=f?f[1]:null, base=Math.max(f0?f0[1]||0:0, f2?f2[1]||0:0); const mark=(!j.cov && md!==null && md>Math.max(12,base*3))?'★見える切りかわり（ディゾルブなし）':(!j.cov?'△ディゾルブなし・画面差は小さい':'ディゾルブあり'); if(mark.startsWith('★')) bad++;
    console.log('   ',JSON.stringify(j),'画面差md(前コマ→この飛び)',md,'前後の通常差',f0&&f0[1],f2&&f2[1],'輝度',f0&&f0[2],'→',f&&f[2],mark); }
}
console.log('★の 合計',bad);
await b.close();})();
