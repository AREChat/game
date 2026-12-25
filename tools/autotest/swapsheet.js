// node swapsheet.js id[:パターン]… : のりば も ふくめて 全部の 流れ（待ち列→プレーショー→のりば→乗車→降車→出口→外）を すすめ、
//  カメラの 大きな 飛び（距離>TH 既定30＝せかいの 入れかえ）の「直前」と「直後」の 画面を 左右に ならべた 一覧画像を 作る。
//  右上の 数字 md は 2まいの 画面の ちがい（0〜255）。大きいほど「ぱっと 切りかわって」見える うたがいが つよい（画像で 目で たしかめること）。
//  OUT=出力先（既定 一時フォルダ） TW,TH_=1まいの 大きさ（既定 384x216） PORT（既定 8098） ADD=n：直後から n コマ あとの 画面も 3まいめに ならべる
const {chromium}=require('playwright'); const fs=require('fs');
const OUT=process.env.OUT||require('os').tmpdir(); const ids=process.argv.slice(2);
const TH=+(process.env.TH||30), DT=.05, VW=+(process.env.TW||384), VH=+(process.env.TH_||216), ADD=+(process.env.ADD||0), DFD=+(process.env.DFD||0);
const SEED=()=>{ let s=123456789; window.__seed=(v)=>{ s=(v||123456789)>>>0; }; Math.random=()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; }; };
(async()=>{ fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const mk=async(w,h)=>{ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200))); await p.addInitScript(SEED);
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
  await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();}); return [p,errs]; };
const run=(p,id,pat,want)=>p.evaluate(([id,pat,TH,DT,want,DFD])=>{ window.__seed(777); const g=window.__df.game, ui=window.__df.ui, B=window.__df.B; if(pat) g._cosPat=pat; if(DFD) g._dfd=DFD; g.sv.coins=100000; g.sv.entered=true; g.entry=null;
  const a=window.__df.att.find(q=>q.id===id); if(!a) return {J:[],S:{},mode:'noatt'}; g.setAuto(true); g.auto.tgt=null; g.auto.wait=99999; g._noQueue=false; g._wk=null;
  ui.dissolve=()=>true; g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const J=[], S={}; const W=want?new Set(want):null; let last=want?Math.max(...want):1e9;
  let prev=null, pk=null, rideSeen=false, still=0, t=0;
  for(let i=0;i<120000;i++){ g.update(DT,inp); if(ui.dlg) ui.advance(); t+=DT; let c=null; try{ c=g.camera(); }catch(_e){} if(!c) continue; const en=g.env(), dy=g.dyn(g.t), e=c.eye, R=g.ride;
    const k=g.mode+'|'+(R&&R.a&&R.a.id||'')+(R&&R.a&&R.a._ext?'+ext':'');
    if(W&&W.has(i)){ window.__df.syncStage&&window.__df.syncStage(); B.frame(c,en,dy,g.t); B.frame(c,en,dy,g.t); /* 舞台を 出した 直後の 1回めの 描画だけ 明るく 写る ので 2回 描く（実際の ループでは 出ない） */ S[i]={url:document.getElementById('view').toDataURL('image/jpeg',.85), t:+t.toFixed(1), k}; }
    if(!W&&prev){ const d=Math.hypot(e[0]-prev[0],e[1]-prev[1],e[2]-prev[2]); if(d>TH) J.push({i, t:+t.toFixed(1), d:Math.round(d), from:pk, to:k}); }
    prev=e.slice(); pk=k; if(g.mode==='ride') rideSeen=true; if(g.mode==='walk'&&rideSeen&&!g.ride){ if(++still>30) break; } else still=0; if(W&&i>=last) break; }
  return {J,S,mode:g.mode}; },[id,pat,TH,DT,want,DFD]);
for(const arg of ids){ const [id,pat]=arg.split(':');
  const [p1,e1]=await mk(320,180); const o1=await run(p1,id,pat,null); await p1.close();
  if(!o1.J.length){ console.log(id,'飛びなし 終了',o1.mode,JSON.stringify(e1.slice(0,2))); continue; }
  const want=[]; for(const j of o1.J){ want.push(j.i-1,j.i); if(ADD) want.push(j.i+ADD); }
  const [p2,e2]=await mk(VW,VH); const o2=await run(p2,id,pat,want);
  const rows=o1.J.map(j=>({j, a:o2.S[j.i-1], b:o2.S[j.i], c:ADD?o2.S[j.i+ADD]:null}));
  const res=await p2.evaluate(async ([rows,VW,VH,ADD,id])=>{ const load=(u)=>new Promise((r)=>{ if(!u) return r(null); const im=new Image(); im.onload=()=>r(im); im.src=u.url; });
    const n=ADD?3:2, LH=22; const cv=document.createElement('canvas'); cv.width=VW*n+8*(n-1); cv.height=rows.length*(VH+LH+6); const x=cv.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,cv.width,cv.height);
    const g9=(im)=>{ const c=document.createElement('canvas'); c.width=32; c.height=18; const q=c.getContext('2d',{willReadFrequently:true}); q.drawImage(im,0,0,32,18); return q.getImageData(0,0,32,18).data; };
    const out=[]; let y=0; for(const r of rows){ const A=await load(r.a), Bm=await load(r.b), C=await load(r.c); let md=null; if(A&&Bm){ const p=g9(A), q=g9(Bm); let s=0; for(let k=0;k<p.length;k+=4) s+=Math.abs(p[k]*.3+p[k+1]*.59+p[k+2]*.11-q[k]*.3-q[k+1]*.59-q[k+2]*.11); md=+(s/(p.length/4)).toFixed(1); }
      x.fillStyle='#fff'; x.font='15px sans-serif'; x.fillText(id+'  t='+r.j.t+'  '+r.j.from+'  →  '+r.j.to+'   md='+md, 4, y+16);
      if(A) x.drawImage(A,0,y+LH,VW,VH); if(Bm) x.drawImage(Bm,VW+8,y+LH,VW,VH); if(C) x.drawImage(C,(VW+8)*2,y+LH,VW,VH); out.push({t:r.j.t, from:r.j.from, to:r.j.to, md}); y+=VH+LH+6; }
    return {out, url:cv.toDataURL('image/jpeg',.82)}; },[rows,VW,VH,ADD,id]);
  const f=`${OUT}/sheet_${id}.jpg`; fs.writeFileSync(f, Buffer.from(res.url.split(',')[1],'base64')); await p2.close();
  console.log(id,'終了',o1.mode,'ERR',JSON.stringify([...e1,...e2].slice(0,2)),f); for(const r of res.out) console.log('    t='+r.t, r.from,'→',r.to,'md='+r.md); }
await b.close();})();
