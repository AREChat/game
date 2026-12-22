// node xbaerial.js id : 出口小屋を うえ/よこ から みる（カメラを じゆうに）
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright'); const id=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:640,height:360}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate((id)=>{const g=window.__df.game; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; g.board(a); window.__upd=g.update.bind(g); g.endRide(true); g.ride.u=21; },id);
await p.evaluate(()=>{ const g=window.__df.game, ui=window.__df.ui; const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<2000;i++){ window.__upd(.05,inp); if(ui.dlg) ui.advance(); if(g.mode==='walk') break; } for(let i=0;i<3;i++) window.__upd(.05,inp); window.__df.game.update=function(){}; const oc=g.camera.bind(g); g.camera=()=>{const c=oc(); if(window.__cam) Object.assign(c,window.__cam); return c;}; for(const e of document.body.children){ if(e.tagName==='CANVAS') continue; if(!e.querySelector('canvas')) e.style.visibility='hidden'; } });
const shots=[];
const cam=async(name,eye,yaw,pitch)=>{ await p.evaluate(([e,y,pt])=>{ window.__cam={eye:e,yaw:y,pitch:pt}; },[eye,yaw,pitch]); await p.waitForTimeout(900); const f=OUT+'/_xba_'+id+'_'+name+'.png'; await p.screenshot({path:f}); shots.push(f); };
const B=await p.evaluate(()=>{const b=window.__df.game._xb; return {x:b.x,z:b.z,yaw:b.yaw};});
// yaw=0 is +z ; (dx,dz)=(sin,cos). camera looks along (sin yaw, cos yaw).
const dx=Math.sin(B.yaw), dz=Math.cos(B.yaw), rx=-dz, rz=dx;
const at=(a,l,h)=>[B.x+dx*a+rx*l, h, B.z+dz*a+rz*l];
// 1: 外がわうえから しょうめん（出口の とびらの むこうから ふりかえる）
await cam('front_up', at(11,0,7), B.yaw+Math.PI, -.38);
// 2: 右よこ うえ
await cam('right_up', at(-2,13,8), B.yaw-Math.PI/2, -.45);
// 3: 左よこ うえ
await cam('left_up',  at(-2,-13,8), B.yaw+Math.PI/2, -.45);
// 4: うしろ から（かんぜんな うしろ＝ たてものがわ）
await cam('back_up', at(-14,0,8), B.yaw, -.4);
// 5: まうえ
await cam('top', at(-2,0,26), B.yaw, -1.5);
console.log(id, JSON.stringify(B), JSON.stringify(shots), 'ERR', JSON.stringify(errs.slice(0,2)));
await b.close();})();
