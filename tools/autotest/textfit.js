// node textfit.js : canvas に 描く 文字（のりばの 看板・物語型の「資料の画面」など）が、
//   ① 板の そとに はみ出して 切れて いないか ② カードの わくから はみ出して いないか（画像で 目視）
//   ③ 「undefined」「NaN」などの こわれた 文字が ないか、を 調べる。
//   OUT=保存先 を つけると、資料の画面を 1まいずつ PNG に 保存する。 OVERLAP=1 で 文字どうしの 重なりも 出す。
const {chromium}=require('playwright'); const fs=require('fs');
const SETS=['aigaku','meiji','kiki','shoku','devil'];
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,250)));
await p.addInitScript(()=>{
  const log=window.__TX={all:[],out:[],bad:[]};
  const hook=(proto,name)=>{ const org=proto[name]; proto[name]=function(s,x,y,mw){
    try{ const str=String(s); const m=this.measureText(str); let w=m.width; const squeeze=mw&&w>mw?w/mw:1; if(mw&&w>mw) w=mw;
      const al=this.textAlign; const x0=al==='center'?x-w/2:(al==='right'||al==='end')?x-w:x;
      const asc=m.actualBoundingBoxAscent||0, des=m.actualBoundingBoxDescent||0, t=this.getTransform();
      const pts=[[x0,y-asc],[x0+w,y-asc],[x0,y+des],[x0+w,y+des]].map(([u,v])=>[t.a*u+t.c*v+t.e,t.b*u+t.d*v+t.f]);
      const box=[Math.min(...pts.map(q=>q[0])),Math.min(...pts.map(q=>q[1])),Math.max(...pts.map(q=>q[0])),Math.max(...pts.map(q=>q[1]))].map(v=>+v.toFixed(1));
      const cw=this.canvas.width, ch=this.canvas.height; const rec={s:str,box,cw,ch,set:window.__TXSET||'',i:window.__TXI||0};
      if(log.all.length<20000) log.all.push(rec);
      const over=Math.max(-box[0],-box[1],box[2]-cw,box[3]-ch);
      if(over>1.5||squeeze>1.5) log.out.push(Object.assign({over:+over.toFixed(1),squeeze:+squeeze.toFixed(2)},rec));
      if(/undefined|NaN|null|\[object|Infinity/.test(str)) log.bad.push(rec);
    }catch(_e){}
    return org.apply(this,arguments); }; };
  hook(CanvasRenderingContext2D.prototype,'fillText'); hook(CanvasRenderingContext2D.prototype,'strokeText');
});
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html');
await p.waitForFunction(()=>{const s=document.getElementById('startBtn'); return s&&s.style.display==='inline-block';},null,{timeout:60000});
await p.waitForTimeout(1500);
const boot=await p.evaluate(()=>window.__TX.all.length);
for(const set of SETS){
  const n=await p.evaluate(async(set)=>{ const m=await import('./js/df-x-'+set+'-panels.js'); const pr=await import('./js/df-props.js');
    const org=HTMLCanvasElement.prototype.getContext; let idx=0; const seen=new WeakSet();
    HTMLCanvasElement.prototype.getContext=function(){ if(!seen.has(this)){ seen.add(this); window.__TXI=++idx; } window.__TXSET=set; return org.apply(this,arguments); };
    m.registerPanels(); HTMLCanvasElement.prototype.getContext=org; window.__TXSET='';
    window['__PN_'+set]=m.PANELS.map(k=>{ const c=pr.propImg&&pr.propImg('prop/'+k); return {k,url:c&&c.toDataURL?c.toDataURL():null}; });
    return m.PANELS.length; },set);
  if(process.env.OUT){ fs.mkdirSync(process.env.OUT,{recursive:true}); const list=await p.evaluate(s=>window['__PN_'+s],set);
    for(const q of list) if(q.url) fs.writeFileSync(process.env.OUT+'/'+q.k+'.png',Buffer.from(q.url.split(',')[1],'base64')); }
  console.log(set,'panels',n);
}
await p.evaluate(async()=>{ try{ (await import('./js/df-panel-fix.js')).fixPanels(); }catch(e){} });
if(process.env.OUT){ const pr=await p.evaluate(async()=>{ const m=await import('./js/df-props.js'); return ['db_p_welcome','kk_p_friends'].map(k=>{ const c=m.propImg('prop/'+k); return {k,url:c&&c.toDataURL?c.toDataURL():null}; }); });
  for(const q of pr) if(q.url) fs.writeFileSync(process.env.OUT+'/fixed_'+q.k+'.png',Buffer.from(q.url.split(',')[1],'base64')); }
const R=await p.evaluate(()=>window.__TX);
console.log('drawn texts',R.all.length,'(at boot',boot+')');
console.log('OUT-OF-CANVAS / squeezed',R.out.length); for(const r of R.out.slice(0,60)) console.log(' ',JSON.stringify(r));
console.log('BAD strings',R.bad.length, JSON.stringify(R.bad.slice(0,10)));
if(process.env.OVERLAP){ const g={}; for(const r of R.all) if(r.set)(g[r.set+':'+r.i]=g[r.set+':'+r.i]||[]).push(r);
  let n=0; for(const k in g){ const a=g[k]; for(let i=0;i<a.length;i++) for(let j=i+1;j<a.length;j++){ const A=a[i].box,B=a[j].box; const ox=Math.min(A[2],B[2])-Math.max(A[0],B[0]), oy=Math.min(A[3],B[3])-Math.max(A[1],B[1]);
      if(ox>3&&oy>3&&a[i].s!==a[j].s){ n++; if(n<=60) console.log('  重なり',k,JSON.stringify(a[i].s),JSON.stringify(a[j].s),ox.toFixed(0)+'x'+oy.toFixed(0)); } } }
  console.log('overlaps',n); }
console.log('ERR',JSON.stringify(errs.slice(0,5)));
await b.close();})();
