// node abort.js id… : 乗車の「とちゅうで おりる（Q・Fn・Insert）」を、いろいろな 時刻で 試す（2026-12-23）。
//  のりばを とばして 乗車に はいり、乗車（のりばから かぞえて）T 秒の ところで おりる 操作（inp.esc）を 1回 おし、その あと 3秒 歩いて 実時間で 1.4秒 まって、つぎを しらべる：
//   STUCK（150秒 たっても 歩ける 状態に もどらない。待ち列を 歩いて もどる ときは 1分半ほど かかる）／RIDE（g.ride が のこる）／POS（位置が NaN・遠すぎ・建物の かべの 中）／OVERLAY（画面の 80%以上を おおう 暗幕・白幕が のこる：実効の 濃さ>0.25）／
//   HUD（ライド用の ひょうじ .xpill .xhint .xbig .xh .xmap #dfCap .xsk が のこる）／CLASS（body の riding・x-mod が のこる）／BLANK（画面写真が まっくろ・まっしろ・のっぺり）／
//   NEXT（そのあと ムーンホイール（かスカイ）に 乗って 15秒 すすめて 乗車状態に ならない）／ERR（ページの エラー）。
//  T は 既定 2,8,20,45,80,140,220,330,450,700,1000 のうち 乗車時間より みじかい もの。 TS="30,95" で 指定。 暗幕の ある 場面は SP の 表で 追加（drop 45・130・137 / ghost 95・412 など）。
//  KEY=act2（既定：Q・Fn・おりるボタン）か esc。 画面の おおきさ：VW,VH（既定 480x270）。 DT 既定 .05。 出力は 1行 / 1回。 OK でない 行だけ 見れば よい（ONLYBAD=1）。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const DT=+(process.env.DT||.05), VW=+(process.env.VW||480), VH=+(process.env.VH||270), KEY=process.env.KEY||'act2';
const TS_DEF=[2,8,20,45,80,140,220,330,450,700,1000]; const SP={drop:[45,130,137],ghost:[95,412],cosmo:[30,60,61,120,121],aigaku:[1190,1230],yarisugi:[100,200]};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']}); let bad=0, total=0;
for(const arg of ids){ const [id,pat]=arg.split(':'); const TS=(process.env.TS?process.env.TS.split(',').map(Number):TS_DEF.concat(SP[id]||[])).sort((a,c)=>a-c).filter((v,i,A)=>A.indexOf(v)===i);
 for(const T of TS){
  const p=await b.newPage({viewport:{width:VW,height:VH}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForFunction(()=>{ const l=document.getElementById('loading'); return !l||l.classList.contains('off')||getComputedStyle(l).display==='none'; },null,{timeout:15000}).catch(()=>{}); await p.waitForTimeout(900); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const l=document.getElementById('loading'); if(l) l.style.display='none';});
  const r1=await p.evaluate(([id,pat,T,DT,KEY])=>{const g=window.__df.game, ui=window.__df.ui; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; for(let k=0;k<40&&ui.dlg;k++) ui.advance();
    const inp=()=>({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}); g.board(a); let rideT0=null, n=0, st=''; const sm=[];
    while(n++<400000){ g.update(DT,inp()); if(ui.dlg) ui.advance(); if(g.mode==='ride'||g.mode==='board'||g.mode==='dismount'){ if(rideT0===null) rideT0=g.t; if(g.t-rideT0>=T) break; } else if(rideT0!==null && g.mode==='walk' && !g.ride){ return {ended:true,at:+(g.t-rideT0).toFixed(1)}; } if(n>399000) return {ended:true,at:-1}; }
    const pre={mode:g.mode,x:g.x,z:g.z,stn:g.ride&&g.ride.a&&g.ride.a.stn||'',kind:g.ride&&g.ride.a&&g.ride.a.kind||''}; const e=inp(); e[KEY]=true; g.update(DT,e);   // おりる 操作 1回（KEY: act2＝Q・Fn・画面の「おりる」ボタン／esc＝メニューキー。どちらも 乗車中は おりる）
    let walkAt=null; for(let i=0;i<Math.round(150/DT);i++){ g.update(DT,inp()); if(ui.dlg) ui.advance(); if(g.mode==='walk'&&!g.ride&&!g.dm){ walkAt=i*DT; break; } }
    const mid={mode:g.mode,x:g.x,z:g.z}; for(let i=0;i<60;i++){ const q=inp(); q.my=1; g.update(DT,q); }   // 3秒 歩く
    const S=g.world.solids||[]; let inside=null; for(const s of S){ const d=Math.hypot(g.x-s.x,g.z-s.z); if(d<s.r+.15){ inside={x:s.x,z:s.z,r:s.r,d:+d.toFixed(2)}; break; } }
    return {ended:false,pre,walkAt,mode:g.mode,ride:!!g.ride,dm:!!g.dm,x:g.x,z:g.z,jump:+Math.hypot(mid.x-pre.x,mid.z-pre.z).toFixed(1),inside,cls:document.body.className};},[id,pat,T,DT,KEY]);
  if(r1.ended){ console.log(((id+'@'+T).padEnd(14)),'乗車が T より さきに おわった（'+r1.at+'秒）→ これ以降は ちがう時刻'); await p.close(); break; }
  await p.waitForTimeout(1400);
  const shot=await p.screenshot({type:'jpeg',quality:60});
  const r2=await p.evaluate(async(b64)=>{ const W=innerWidth,H=innerHeight; const view=document.getElementById('view'); const lumOf=(c)=>{ const m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c); if(!m) return null; return {l:(.3*m[1]+.59*m[2]+.11*m[3])/255, a:m[4]===undefined?1:+m[4]}; };
    const effOp=(el)=>{ let o=1; for(let e=el;e&&e!==document.documentElement;e=e.parentElement){ const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') return 0; o*=+cs.opacity; } return o; };
    const ov=[]; for(const el of document.body.querySelectorAll('*')){ if(el===view||el.id==='loading') continue; const r=el.getBoundingClientRect(); if(r.width*r.height<.8*W*H) continue; const cs=getComputedStyle(el); const bg=lumOf(cs.backgroundColor); if(!bg||bg.a<=0) continue; const al=bg.a*effOp(el); if(al>.25) ov.push((el.id?'#'+el.id:el.tagName.toLowerCase())+(typeof el.className==='string'&&el.className?'.'+el.className.trim().split(/\s+/)[0]:'')+' α'+al.toFixed(2)+' L'+bg.l.toFixed(2)); }
    const hud=[]; for(const el of document.querySelectorAll('.xpill,.xhint,.xbig,.xh,.xmap,#dfCap,.xsk')){ if(effOp(el)<.2) continue; const r=el.getBoundingClientRect(); if(r.width<2||r.height<2) continue; hud.push((el.id?'#'+el.id:'.'+String(el.className).trim().split(/\s+/)[0])+'「'+(el.textContent||'').trim().slice(0,10)+'」'); }
    const im=new Image(); im.src='data:image/jpeg;base64,'+b64; await im.decode(); const c=document.createElement('canvas'); c.width=64; c.height=36; const x=c.getContext('2d'); x.drawImage(im,0,0,64,36); const d=x.getImageData(0,0,64,36).data; let s=0,s2=0; const n=d.length/4; for(let i=0;i<d.length;i+=4){ const l=.3*d[i]+.59*d[i+1]+.11*d[i+2]; s+=l; s2+=l*l; } const m=s/n;
    return {ov,hud,lum:+m.toFixed(1),sd:+Math.sqrt(Math.max(0,s2/n-m*m)).toFixed(1),cls:document.body.className,steer:!!window.__dfSteerArrows,modal:!!(window.__df.ui.modal),dlg:!!(window.__df.ui.dlg)}; },shot.toString('base64'));
  // つぎの のりもの（だいじょうぶか）
  const nid=id==='wheel'?'sky':'wheel';
  const r3=await p.evaluate(([nid,DT])=>{ const g=window.__df.game, ui=window.__df.ui; const a=window.__df.att.find(q=>q.id===nid); g._stnSkip=a.id; const inp=()=>({mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}); g.board(a); let rode=false; for(let i=0;i<400;i++){ g.update(DT,inp()); if(ui.dlg) ui.advance(); if(g.mode==='ride'){ rode=true; } } return {rode,mode:g.mode}; },[nid,DT]);
  const bads=[]; if(!r1.walkAt&&r1.walkAt!==0) bads.push('STUCK'); if(r1.ride||r1.dm||r1.mode!=='walk') bads.push('RIDE'); if(!isFinite(r1.x)||!isFinite(r1.z)||Math.abs(r1.x)>400||Math.abs(r1.z)>400) bads.push('POS(範囲)'); if(r1.inside) bads.push('POS(かべの中 '+JSON.stringify(r1.inside)+')');
  if(r2.ov.length) bads.push('OVERLAY '+r2.ov.join('|')); if(r2.hud.length) bads.push('HUD '+r2.hud.slice(0,4).join('|')); if(/\briding\b|\bx-mod\b/.test(r2.cls)) bads.push('CLASS '+r2.cls); if(r2.steer) bads.push('FLAG steer'); if(r2.modal||r2.dlg) bads.push('MODAL/DLG');
  if(r2.lum<14||r2.lum>243||r2.sd<5) bads.push('BLANK 明るさ'+r2.lum+' ばらつき'+r2.sd); if(!r3.rode) bads.push('NEXT '+nid+' に のれない（'+r3.mode+'）'); if(errs.length) bads.push('ERR '+errs.slice(0,2).join(' / '));
  total++; if(bads.length) bad++;
  if(bads.length||!process.env.ONLYBAD) console.log((id+'@'+T).padEnd(14),(bads.length?'NG ':'OK '),'のっていた:',r1.pre.mode+(r1.pre.stn?'/'+r1.pre.stn:'')+(r1.pre.kind?'/'+r1.pre.kind:''),'歩ける までの 秒',r1.walkAt===null?'-':r1.walkAt.toFixed(1),'位置ずれ',r1.jump,'明るさ',r2.lum,bads.length?'→ '+bads.join(' ; '):'');
  await p.close(); }
}
console.log('合計',total,'回、NG',bad,'回'); await b.close();})();
