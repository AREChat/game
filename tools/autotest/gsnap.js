// node gsnap.js pre  : ゴーストの まえぶたい→ツアーの つなぎめを がめんで みる（dep 0.3/0.6/0.8/0.95/1 と ツアー 0.2/1.0/2.5s）
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:960,height:540}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; const a=window.__df.att.find(q=>q.id==="ghost"); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance(); window.__upd=g.update.bind(g); g.update=function(){}; window.__inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; });
const stepTo=(cond,max)=>p.evaluate(([cond,max])=>{const g=window.__df.game; const f=new Function('g','R','return '+cond); for(let i=0;i<max;i++){ window.__upd(.05,window.__inp); if(window.__df.ui.dlg) window.__df.ui.advance(); const R=g.ride; if(R&&f(g,R)) return [i,R.t&&+R.t.toFixed(1)]; } return 'timeout'; },[cond,max]);
const shot=async(n)=>{ await p.waitForTimeout(250); await p.screenshot({path:`/tmp/dft/tour/gs_${n}.png`}); };
let k=0;
for(const [c,m] of [["R.pre&&R.pre.dep>.5",9000],["R.pre&&R.pre.dep>.9",400],["R.pre&&R.pre.dep>.985",300],["R.tour&&R.t>.0",600],["R.tour&&R.t>1.5",100],["R.tour&&R.t>3.5",100],["R.tour&&R.t>5.5",100],["R.tour&&R.t>9",200]]){ const r=await stepTo(c,m); console.log(c,JSON.stringify(r)); await shot(k++); }
console.log('ERR',JSON.stringify(errs.slice(0,4))); await b.close();})();
