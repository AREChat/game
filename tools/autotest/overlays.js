// node overlays.js id[:パターン]… : のりばを とばして 乗車→降車→出口→外 を 1コマずつ（DT 既定 .05）すすめ、画面の ほぼ全面（80%以上）を おおう 要素（暗幕・白い閃光・色ブロック）が 濃く（実効の濃さ>0.25） なった 時間帯を 一覧する。
//  3D の 描画（#view）の 明るさだけでは わからない「HTMLの 暗幕」を 見つける ため。 DIM＝くらく する もの、FLASH＝あかるく する もの。 CSSアニメーション（#fade の fd）は 実時間で うごくので ここでは 見えない（darkcheck.js が ui.fade の 呼び出しで 見る）。
const {chromium}=require('playwright'); const ids=process.argv.slice(2); const FULL=!!process.env.FULL, DT=+(process.env.DT||.05), TH=+(process.env.OTH||.25);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const arg of ids){ const [id,pat]=arg.split(':');
 const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(800); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
 const out=await p.evaluate(([id,pat,DT,TH,FULL])=>{const g=window.__df.game, ui=window.__df.ui; if(pat) g._cosPat=pat; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; if(!FULL) g._stnSkip=a.id; ui.dissolve=()=>true; const W=innerWidth,H=innerHeight; const t0=g.t; g.board(a);
   const pts=[[W/2,H/2],[W*.2,H*.2],[W*.8,H*.2],[W*.2,H*.8],[W*.8,H*.8]]; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
   const lumOf=(c)=>{ const m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c); if(!m) return null; return {l:(.3*m[1]+.59*m[2]+.11*m[3])/255, a:m[4]===undefined?1:+m[4]}; };
   const effOp=(el)=>{ let o=1; for(let e=el;e&&e!==document.documentElement;e=e.parentElement){ const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') return 0; o*=+cs.opacity; } return o; };
   const zi=(e)=>{ const cs=getComputedStyle(e); const pos=cs.position!=='static'; return {z:(pos||cs.display.includes('flex')||cs.display.includes('grid'))&&cs.zIndex!=='auto'?parseInt(cs.zIndex)||0:0, pos}; };
   const view=document.getElementById('view'); const chain=(e)=>{ const c=[]; for(let x=e;x;x=x.parentElement) c.push(x); return c; };
   const above=(el)=>{ if(!view) return true; const ca=chain(el), cv=chain(view); let A=null, ia=-1, iv=-1; for(let i=0;i<ca.length;i++){ const j=cv.indexOf(ca[i]); if(j>=0){ A=ca[i]; ia=i; iv=j; break; } } if(!A) return true; if(ia===0) return false; if(iv===0) return true; const Ea=ca[ia-1], Ev=cv[iv-1]; const a=zi(Ea), v=zi(Ev); if(a.z!==v.z) return a.z>v.z; if(a.pos!==v.pos) return a.pos; return !!(Ev.compareDocumentPosition(Ea)&Node.DOCUMENT_POSITION_FOLLOWING); };
   const desc=(el)=>{ const f=(e)=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).join('.'):''); const st=(el.getAttribute('style')||'').replace(/opacity:\s*[\d.]*;?/g,'').replace(/\s+/g,' ').slice(0,70); return (el.parentElement?f(el.parentElement)+' > ':'')+f(el)+(st?' ['+st+']':''); };
   const ev={}; let rideSeen=false, still=0, nEl=-1, cands=[]; const key=(el)=>(el.id?('#'+el.id):el.tagName.toLowerCase())+(el.className&&typeof el.className==='string'?('.'+el.className.trim().split(/\s+/).join('.')):'');
   for(let i=0;i<400000;i++){ g.update(DT,inp); if(ui.dlg) ui.advance();
     if(i%20===0 || document.getElementsByTagName('*').length!==nEl){ nEl=document.getElementsByTagName('*').length; cands=[]; for(const el of document.body.querySelectorAll('*')){ if(el.id==='view') continue; const r=el.getBoundingClientRect(); if(r.width*r.height>=.8*W*H && above(el)) cands.push(el); } }
     const seen=new Set(); for(const el of cands){ const cs=getComputedStyle(el); const bg=lumOf(cs.backgroundColor); if(!bg||bg.a<=0) continue; const al=bg.a*effOp(el); if(al<TH) continue; const k=desc(el); if(seen.has(k)) continue; seen.add(k); const dim=al*(1-bg.l), fl=al*bg.l; const kind=dim>=fl?'DIM':'FLASH'; const e=ev[k]||(ev[k]={k,kind,col:cs.backgroundColor,max:0,spans:[]}); const v=kind==='DIM'?dim:fl; if(v>e.max) e.max=+v.toFixed(2); const tt=+(g.t-t0).toFixed(1); const sp=e.spans[e.spans.length-1]; if(sp&&tt-sp[1]<=DT*3) sp[1]=tt; else e.spans.push([tt,tt,g.ride?+(+g.ride.t||0).toFixed(1):null]); }
     if(g.mode==='ride') rideSeen=true; if(g.mode==='walk' && rideSeen && !g.ride){ if(++still>30) break; } else still=0; }
   return {ev:Object.values(ev), T:+(g.t-t0).toFixed(1)};},[id,pat,DT,TH,FULL]);
 console.log(arg.padEnd(11),'総時間',out.T,'全面おおい',out.ev.length,'種類','ERR',JSON.stringify(errs.slice(0,2)));
 for(const e of out.ev){ const one=e.spans.filter(s=>s[0]===s[1]); console.log('   ',e.kind,e.k,'色',e.col,'最大の濃さ',e.max,'回数',e.spans.length,'うち1コマだけ',one.length,(one.length&&e.max>=.5?'★':''),'時間帯(秒)',JSON.stringify(e.spans.slice(0,10).map(s=>s[0]===s[1]?[s[0]]:[s[0],s[1]])),e.spans.length>10?'…':''); }
 await p.close(); }
await b.close();})();
