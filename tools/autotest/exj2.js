const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright'); const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
for(const id of ids){
const p=await b.newPage({viewport:{width:320,height:180}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1800);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1000);
const out=await p.evaluate((id)=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); a.ext=null; /* つづきの新エリアは とばして 出口だけ 見る */ g._noQueue=true; g._stnSkip=a.id; g.board(a); g.endRide(true); g.ride.u=21;
 const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; let px=null,pz=null,maxd=0,at=0,nwalk=0,inW=0,firstWalk=null,lastxb=null; 
 for(let i=0;i<2400;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='walk'){ if(!firstWalk) firstWalk=[+g.x.toFixed(2),+g.z.toFixed(2)]; if(px!=null){ const d=Math.hypot(g.x-px,g.z-pz); if(d>maxd && inW<400){ maxd=d; at=i; } } px=g.x; pz=g.z; inW++; nwalk++; if(g._xb) lastxb=[+g.x.toFixed(2),+g.z.toFixed(2),+g._xb.n.toFixed(2)]; if(inW>420) break; } }
 return {maxd:+maxd.toFixed(3),at,nwalk,firstWalk,lastxb,xbLeft:!!g._xb,end:[+g.x.toFixed(2),+g.z.toFixed(2)]};},id);
console.log(id.padEnd(9),JSON.stringify(out),'ERR',JSON.stringify(errs.slice(0,2)));
await p.close(); }
await b.close();})();
