// node vehshot.js 出力先フォルダ モデル名…  : のりものの 形を 1つずつ 同じ 場所・同じ 向きから 撮る（形が かぶって いないかを 見くらべる）
//   例: node tools/autotest/vehshot.js /tmp/veh stn_v_meiji stn_v_kiki ahcar_mine
//   DIST（m）・YAW（のりものの 向き）・ST（撮る のりば の id）を 環境変数で かえられる
const {chromium}=require('playwright');
const [dir,...models]=process.argv.slice(2), ST=process.env.ST||'meiji', DIST=+(process.env.DIST||1), VY=+(process.env.YAW||Math.PI/2);
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:480,height:300}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForFunction(()=>window.__df&&window.__df.game&&document.body.textContent.includes('じゅんび かんりょう'),null,{timeout:90000}); await p.waitForTimeout(800);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
const X0=await p.evaluate((ST)=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g._noQueue=true; const a=window.__df.att.find(q=>q.id===ST); g.x=a.board.x; g.z=a.board.z+3; g.board(a); for(let i=0;i<20&&ui.dlg;i++) ui.advance();
  const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0}; for(let i=0;i<20;i++) g.update(.05,inp);
  const STN=["wheel","sky","mine","ship","worldjet","sweets","aurora","loop","safari","splash","cosmo","yarisugi","drop","ghost","aigaku","meiji","kiki","shoku","devil"]; window.__X0=12000+STN.indexOf(ST)*100;
  g.update=function(){};   // 撮る あいだは 止める
  const od=g.dyn.bind(g); window.__veh=null; g.dyn=function(t){ const D=od(t).filter(d=>!(d.m&&(/^stn_v_|^ahcar|^guest|^stn_door|^sf_/.test(d.m)))); const v=window.__veh; if(v){ if(window.__push) window.__push(D,g,v,0,{model:v.m}); else D.push(v); } return D; };
  return window.__X0; },ST);
if(process.env.RIDERS) await p.evaluate(async()=>{ window.__push=(await import('./js/df-ahead.js')).pushCar; });   // RIDERS=1：乗る人も いっしょに 撮る
for(const m of models){
  await p.evaluate(([m,X0,DIST,VY])=>{const g=window.__df.game; const vx=X0+16, vz=0; window.__veh={m, x:vx, y:.45, z:vz, yaw:VY};
    const dx=-4.6*DIST, dz=-5.2*DIST, cy=.45+3.1*DIST; g._dbgCam=[16+dx, cy, vz+dz, Math.atan2(-dx,-dz), -Math.atan2(cy-1.0, Math.hypot(dx,dz))];
    document.querySelectorAll('.xh,#toast,#dfCap,.xbig,#hud,#ride,#vehicle,#prompt,#dlg,.gear,#areHome').forEach(e=>e.style.visibility='hidden'); },[m,X0,DIST,VY]);
  await p.waitForTimeout(700); await p.screenshot({path:dir+'/'+m+'.png'});
}
console.log('ERR',JSON.stringify(errs.slice(0,6)));
await b.close();})();
