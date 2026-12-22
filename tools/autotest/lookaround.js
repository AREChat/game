// node lookaround.js id… : 乗車中の いろいろな 時刻で、みまわしの はしっこ（左右 ±1.5・上下 ±0.9・ななめ4か所）まで 向けて 1コマずつ 描き、「からっぽ（のっぺり）」を さがす（2026-12-23）。
//  描く：B.frame（swapvis.js と おなじ）。 各コマで 明るさの ばらつき（sd）と、いちばん 多い 色の わりあい（dom）を 出す。 FLAG＝ sd<5 か dom>0.93（のっぺり）。
//  上向き（pitch +0.9）の 空だけの コマは 自然なので「上」は FLAG の 数に 入れず 参考で 出す。 SHOT=dir で FLAG の コマ（と 中央の コマ）を PNG に する。
//  T の 既定：5,20,45,80,140,230,350（乗車時間が みじかい ものは 自動で とばす）。 TS="…" で 指定。 VW,VH（既定 192x108）。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const VW=+(process.env.VW||192), VH=+(process.env.VH||108), SHOT=process.env.SHOT||''; const fs=require('fs'); if(SHOT) fs.mkdirSync(SHOT,{recursive:true});
const TS=(process.env.TS?process.env.TS.split(',').map(Number):[5,20,45,80,140,230,350]);
const DIRS=[['中',0,0],['左',1.5,0],['右',-1.5,0],['上',0,.9],['下',0,-.9],['左上',1.5,.9],['右上',-1.5,.9],['左下',1.5,-.9],['右下',-1.5,-.9]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']}); let flags=0, frames=0;
for(const arg of ids){ const [id,pat]=arg.split(':');
 const p=await b.newPage({viewport:{width:VW,height:VH}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{ const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none'; },null,{timeout:15000}).catch(()=>{}); await p.waitForTimeout(900); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const l=document.getElementById('loading'); if(l) l.style.display='none';});
 const out=await p.evaluate(([id,pat,TS,DIRS,SHOT])=>{const g=window.__df.game, ui=window.__df.ui, B=window.__df.B; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); ui.dissolve=()=>true;
   const c2=document.createElement('canvas'); c2.width=48; c2.height=27; const x2=c2.getContext('2d',{willReadFrequently:true}); const res=[]; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
   const measure=()=>{ const c=g.camera(), en=g.env(), dy=g.dyn(g.t); (window.__df.syncStage&&window.__df.syncStage(),B).frame(c,en,dy,g.t); x2.drawImage(document.getElementById('view'),0,0,48,27); const d=x2.getImageData(0,0,48,27).data; let s=0,s2=0; const n=d.length/4, H={}; for(let i=0;i<d.length;i+=4){ const l=.3*d[i]+.59*d[i+1]+.11*d[i+2]; s+=l; s2+=l*l; const k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4); H[k]=(H[k]||0)+1; } const m=s/n; let mx=0; for(const k in H) mx=Math.max(mx,H[k]); return {lum:+m.toFixed(1),sd:+Math.sqrt(Math.max(0,s2/n-m*m)).toFixed(1),dom:+(mx/n).toFixed(2)}; };
   g.board(a); let rideT0=null, ti=0, n=0;
   while(n++<400000 && ti<TS.length){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='ride'||g.mode==='board'||g.mode==='dismount'){ if(rideT0===null) rideT0=g.t; if(g.t-rideT0>=TS[ti]){ const row={T:TS[ti],mode:g.mode,stn:g.ride&&g.ride.a&&g.ride.a.stn||'',m:{}}; const ly=g.lookYaw, lp=g.lookPitch; for(const [nm,yy,pp] of DIRS){ g.lookYaw=yy; g.lookPitch=pp; try{ const q=measure(); if(SHOT&&(nm==='中'||q.sd<5||q.dom>.93)) q.png=document.getElementById('view').toDataURL('image/png'); row.m[nm]=q; }catch(e){ row.m[nm]={err:String(e).slice(0,80)}; } } g.lookYaw=ly; g.lookPitch=lp; res.push(row); ti++; } } else if(rideT0!==null && g.mode==='walk' && !g.ride){ break; } }
   return res;},[id,pat,TS,DIRS,SHOT]).catch(e=>[{err:String(e).slice(0,200)}]);
 for(const row of out){ if(row.err){ console.log(id.padEnd(10),'エラー',row.err); flags++; continue; }
  const fl=[]; for(const [nm,q] of Object.entries(row.m)){ frames++; if(q.err){ fl.push(nm+':ERR '+q.err); continue; } const bad=(q.sd<5||q.dom>.93); if(bad&&nm!=='上'){ fl.push(nm+' sd'+q.sd+' dom'+q.dom+' L'+q.lum); flags++; } }
  console.log((id+'@'+row.T).padEnd(13),row.mode+(row.stn?'/'+row.stn:''),'中 L'+row.m['中'].lum+' sd'+row.m['中'].sd,'上 L'+(row.m['上']||{}).lum+' sd'+(row.m['上']||{}).sd,fl.length?'FLAG '+fl.join(' ; '):'OK');
  if(SHOT) for(const [nm,q] of Object.entries(row.m)) if(q.png){ fs.writeFileSync(SHOT+'/'+id+'_'+row.T+'_'+nm+'.png',Buffer.from(q.png.split(',')[1],'base64')); } }
 if(errs.length) console.log(id,'ページエラー',errs.slice(0,2).join(' / '));
 await p.close(); }
console.log('描いたコマ',frames,'FLAG',flags); await b.close();})();
