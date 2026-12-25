// node xbsearch2.js check [id…]   : 出口小屋（XB）の 中と そとの あるき 道に、描画される かたち（W.layers）が めりこんで いないかを しらべる。
// node xbsearch2.js search id…     : めりこみの ない 新しい 置き場所の 候補（いまの 場所に ちかい じゅん）を 出す（ぶつかる 円・スプライト・みずうみ・ほかの 小屋・のりば も よける）。
//  かたちの 高さが 0.13 以下の もの（地面の 飾り・のりばの 低い 土台）と、はるか 上（y>3.8）の ものは むし。 回した 箱（ry）は 向き 2とおりで ためして どちらか あたれば あたり（ざっくり・安全がわ）。
//  環境変数 XBJSON='{"splash":[x,z,yaw]}' で 位置を うわがき。
const {chromium}=require('playwright'); const mode=process.argv[2]||'check'; const ids=process.argv.slice(3); const over=process.env.XBJSON?JSON.parse(process.env.XBJSON):{};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300))); await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(5000);   // 絵（看板など）が 読みこまれてから しらべる
const XB0=await p.evaluate(async()=>{const t=await (await fetch('/dream-frontier/js/df-x-station.js')).text(); const m=t.match(/const XB = (\{[^}]*\});/); return m?(new Function('return '+m[1]))():null;}); Object.assign(XB0,over);
const out=await p.evaluate(([mode,ids,XB])=>{const g=window.__df.game, W=g.world, att=window.__df.att;
 const lakeIn=(x,z)=>x>-28&&x<36&&z>60.4&&z<96&&!(Math.abs(x)<4.8&&z<62.6);
 const SKIPL=/^(ground|paths|pshadow|glow|cloud|water|sky)|^(mars|jupiter|sweets|aurora|aigaku|loop|cheese)_/;
 const P=[]; for(const L of W.layers){ if(SKIPL.test(L.id)) continue; for(const pr of (L.prims||[])){ if(pr.x==null||pr.z==null) continue; const y0=pr.y||0; let top=y0, kind=pr.t, hx=0, hz=0, r=0;
   if(pr.t==='b'){ hx=(pr.w||0)/2; hz=(pr.d||0)/2; top=y0+(pr.h||0); } else if(pr.t==='c'){ r=Math.max(pr.rt||0,pr.rb||0); top=y0+(pr.h||0); } else if(pr.t==='p'){ hx=(pr.w||0)/2; hz=(pr.d||0)/2; top=y0; } else if(pr.t==='s'){ r=(pr.r||.3); top=y0+r*(pr.sy||1)*2; } else continue;
   if(top<=.13||y0>=3.8) continue; P.push({L:L.id,t:pr.t,x:pr.x,z:pr.z,y0,top,hx,hz,r,ry:pr.ry||0,c:pr.c}); } }
 const DY=g.dyn(g.t).filter(o=>o.m&&o.x!=null&&o.z!=null&&!/^(navi|guest|g_|npc_g)/.test(o.m)).map(o=>({m:o.m,x:o.x,z:o.z,y:o.y||0,r:/npc_staff/.test(o.m)?.8:2.2}));   // のりばの のりもの・スタッフ（うごかない もの）
 const dyHit=(x,z,yaw)=>{ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; const hits=[]; for(const d of DY){ const ax=(d.x-x)*dx+(d.z-z)*dz, lx=(d.x-x)*rx+(d.z-z)*rz; const rd=(a0,a1,l0,l1)=>{ const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); return Math.hypot(ax-cx,lx-cl); }; const dd=Math.min(rd(-5.6,1.0,-1.75,1.75),rd(1.0,6,-1.5,1.5)); if(dd<d.r+.2) hits.push(['dyn',d.m,+d.x.toFixed(1),+d.y.toFixed(1),+d.z.toFixed(1),'きょり',+dd.toFixed(1)]); } return hits; };
 const hitP=(pp,x,z)=>{ if(pp.t==='c'||pp.t==='s') return Math.hypot(x-pp.x,z-pp.z)<=pp.r; const ex=x-pp.x, ez=z-pp.z; if(!pp.ry) return Math.abs(ex)<=pp.hx&&Math.abs(ez)<=pp.hz; for(const sg of [1,-1]){ const c=Math.cos(pp.ry*sg), s=Math.sin(pp.ry*sg); const lx=ex*c-ez*s, lz=ex*s+ez*c; if(Math.abs(lx)<=pp.hx&&Math.abs(lz)<=pp.hz) return true; } return false; };
 const overlap=(x,z,yaw,wantList)=>{ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; const near=P.filter(pp=>Math.hypot(pp.x-x,pp.z-z)<14+pp.hx+pp.hz+pp.r); const hits=[]; for(const pp of near){ let inside=false, outside=false; for(let a=-5.6;a<=6.01&&!(inside&&outside);a+=.4){ const ins=a<=1.0; const LW=ins?1.75:1.5; for(let l=-LW;l<=LW;l+=.4){ const px=x+dx*a+rx*l, pz=z+dz*a+rz*l; if(hitP(pp,px,pz)){ if(ins) inside=true; else outside=true; } } } if(inside||outside){ hits.push([pp.L,pp.t,+pp.x.toFixed(1),+pp.y0.toFixed(2),+pp.z.toFixed(1),'上',+pp.top.toFixed(2),inside?'小屋の中':'そとの 道',pp.c]); if(!wantList) return 1; } } return wantList?hits:0; };
 if(mode==='check'){ const res={}; for(const id of (ids.length?ids:Object.keys(XB))){ const q=XB[id]; res[id]={q, hits:overlap(q[0],q[1],q[2],true).concat(dyHit(q[0],q[1],q[2]))}; } return res; }
 // ---- search ----
 function clearRect(x,z,yaw,a0,a1,l0,l1){ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; let worst=1e9; for(const s of W.solids){ const ax=(s.x-x)*dx+(s.z-z)*dz, lx=(s.x-x)*rx+(s.z-z)*rz; const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); const d=Math.hypot(ax-cx,lx-cl)-s.r; if(d<worst) worst=d; } return worst; }
 function lakeRect(x,z,yaw,a0,a1,l0,l1){ const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; for(let a=a0;a<=a1;a+=.5) for(let l=l0;l<=l1;l+=.5) if(lakeIn(x+dx*a+rx*l,z+dz*a+rz*l)) return true; return false; }
 const res={}; for(const id of ids){ const q=XB[id]; const A=att.find(t=>t.id===id); const cands=[];
   for(let ox=-22;ox<=22;ox+=1) for(let oz=-22;oz<=22;oz+=1) for(let k=0;k<16;k++){ const yaw=k*Math.PI/8; const x=q[0]+ox, z=q[1]+oz;
     if(x<W.bounds.x0+6||x>W.bounds.x1-6||z<W.bounds.z0+6||z>W.bounds.z1-6) continue;
     const c1=clearRect(x,z,yaw,-5.8,1.2,-2.1,2.1); if(c1<.9) continue; const c2=clearRect(x,z,yaw,1.2,6,-1.8,1.8); if(c2<.7) continue;
     if(lakeRect(x,z,yaw,-5.8,6,-2.4,2.4)) continue;
     { const dx=Math.sin(yaw), dz=Math.cos(yaw), rx=-dz, rz=dx; let bad=false; for(const pr of W.props){ if((pr.y||0)>2.5) continue; const ax=(pr.x-x)*dx+(pr.z-z)*dz, lx=(pr.x-x)*rx+(pr.z-z)*rz; const r=Math.max((pr.w||0)/2*.7,(pr.h||0)*.25,.4); const dist=(a0,a1,l0,l1)=>{const cx=Math.max(a0,Math.min(a1,ax)), cl=Math.max(l0,Math.min(l1,lx)); return Math.hypot(ax-cx,lx-cl)-r;}; if(dist(-5.6,1.0,-1.9,1.9)<.5||dist(1.0,6,-1.8,1.8)<.4){ bad=true; break; } } if(bad) continue; }
     let tooNear=false; for(const [oid,o] of Object.entries(XB)) if(oid!==id && Math.hypot(o[0]-x,o[1]-z)<14) tooNear=true; if(tooNear) continue;
     let inBoard=false; for(const t of att){ if(t.id!==id && t.board && Math.hypot(t.board.x-x,t.board.z-z)<t.board.r+2.5) inBoard=true; } if(inBoard) continue;
     if(overlap(x,z,yaw,false)) continue; if(dyHit(x,z,yaw).length) continue;
     const dist=Math.hypot(ox,oz), dyaw=Math.abs(Math.atan2(Math.sin(yaw-q[2]),Math.cos(yaw-q[2]))); const bd=A&&A.board?Math.hypot(A.board.x-x,A.board.z-z):0;
     cands.push({x,z,yaw:+yaw.toFixed(3),c1:+c1.toFixed(2),c2:+c2.toFixed(2),dist:+dist.toFixed(1),boardDist:+bd.toFixed(1),score:dist+dyaw*2}); }
   cands.sort((u,v)=>u.score-v.score); res[id]={board:A&&A.board, n:cands.length, top:cands.slice(0,8)}; }
 return res; },[mode,ids,XB0]);
if(mode==='check'){ let bad=0; for(const [id,r] of Object.entries(out)){ bad+=r.hits.length; console.log(id.padEnd(9),JSON.stringify(r.q),r.hits.length?'★めりこみ '+r.hits.length:'OK'); for(const h of r.hits.slice(0,10)) console.log('      ',JSON.stringify(h)); } console.log('めりこみ 合計',bad); }
else{ for(const [k,v] of Object.entries(out)){ console.log(k,'のりば',JSON.stringify(v.board),'候補',v.n); for(const c of v.top) console.log('   ',JSON.stringify(c)); } }
console.log('ERR',JSON.stringify(errs.slice(0,3)));
await b.close();})();
