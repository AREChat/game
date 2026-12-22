// AI学園・おわり：時間を 細かく すすめて 1コマずつ 輝度を はかる（ぱっと 明るく／暗く なる コマが ないか）
// node agflick.js a:b[:step] ...   ENV: W,H, TH(しきい値 default 7)
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright');
const wins=process.argv.slice(2).map(s=>s.split(':').map(Number)); const W=+(process.env.W||480), H=+(process.env.H||270), TH=+(process.env.TH||7);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; g._stnSkip='aigaku'; const a=window.__df.att.find(q=>q.id==='aigaku'); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); window.__upd=g.update.bind(g); g.update=function(){}; });
const lumOf=async()=>{ if(process.env.NOCAP) await p.evaluate(()=>document.querySelectorAll('#dfCap,#toast,.xbig').forEach(e=>e.style.visibility='hidden')); const buf=await p.screenshot({type:'jpeg',quality:55}); return await p.evaluate(async(b64)=>{const img=new Image(); img.src='data:image/jpeg;base64,'+b64; await img.decode(); const c=document.createElement('canvas'); c.width=48;c.height=27; const x=c.getContext('2d'); x.drawImage(img,0,0,48,27); const d=x.getImageData(0,0,48,27).data; let s=0,n=0; const v=[]; for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11; s+=l;n++; v.push(l);} return {m:s/n, v};},buf.toString('base64')); };
for(const [a,bb,st] of wins){
  const step=st||.1;
  await p.evaluate((a)=>{const g=window.__df.game, R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let n=0; while(g.mode==='ride' && R.t<a && n<200000){ window.__upd(.05,inp); n++; } },a);
  await p.waitForTimeout(2200);
  let prev=null, ms=[], flags=[], t=a;
  while(t<=bb+1e-6){
    const L=await lumOf(); ms.push(+L.m.toFixed(0));
    if(prev){ const dm=Math.abs(L.m-prev.m); let dp=0; for(let i=0;i<L.v.length;i++) dp+=Math.abs(L.v[i]-prev.v[i]); dp/=L.v.length; if(dm>TH||dp>TH*1.8) flags.push({t:+t.toFixed(2),dm:+dm.toFixed(1),dpix:+dp.toFixed(1)}); }
    prev=L;
    await p.evaluate((st)=>{const g=window.__df.game, R=g.ride; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; const n=Math.round(st/.05); for(let i=0;i<n;i++) window.__upd(.05,inp); },step);
    await p.waitForTimeout(90); t+=step;
  }
  console.log(`[${a}-${bb}] n=${ms.length} lum:`, ms.join(' ')); console.log('  flags:', JSON.stringify(flags));
}
console.log('ERR',JSON.stringify(errs.slice(0,6)));
await b.close();})();
