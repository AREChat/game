// node tools/autotest/gpulost.js [画像の出力先]  : スマホで 3Dの 表示（WebGL）が 失われた時を まねる。
//  ①Three.js版：失われている間は ゲームが 止まり、すぐ もどれば 案内なしで つづく ②もどらない時：案内と「読み込み直す」が 出て、押すと 読み込み直せる
//  ③自作WebGL2版（?engine=gl2）：もどっても 作り直せないので 案内が 出る。  PORT=8099 で ポートを 変える
const {chromium}=require('playwright');
const OUT=process.argv[2]||process.env.OUT||'', PORT=process.env.PORT||8098;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--autoplay-policy=no-user-gesture-required']});
  let ng=0; const ok=(c,msg)=>{ if(!c) ng++; console.log((c?'OK ':'NG ')+msg); };
  for(const [eng,mode] of [['','back'],['','never'],['gl2','back']]){
    const tag=(eng||'three')+'/'+mode;
    const ctx=await b.newContext({viewport:{width:640,height:360}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    const boot=async()=>{ await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:120000}); await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
      await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); while(window.__df.ui.dlg) window.__df.ui.advance();}); };
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html'+(eng?'?engine='+eng:'')); await boot();
    await p.evaluate(()=>{const g=window.__df.game; g.sv.coins=4321; g.sv.entered=true; g.entry=null; g.save(); g.board(window.__df.att.find(a=>a.id==='sky'));});
    await p.waitForTimeout(2000);
    const t=()=>p.evaluate(()=>window.__df.game.t);
    await p.evaluate(()=>{const B=window.__df.B; const gl=B.renderer?B.renderer.getContext():document.getElementById('view').getContext('webgl2'); window.__ext=gl.getExtension('WEBGL_lose_context'); window.__ext.loseContext();});
    await p.waitForTimeout(500); const t1=await t(); await p.waitForTimeout(1200); const t2=await t();
    ok(Math.abs(t2-t1)<0.01, tag+' 失われている間は ゲームが 止まる（'+t1.toFixed(2)+' → '+t2.toFixed(2)+'）');
    if(mode==='back'){
      await p.evaluate(()=>window.__ext.restoreContext()); await p.waitForTimeout(2500);
      const box=await p.evaluate(()=>!!document.getElementById('dfGpuLost')); const t3=await t(); await p.waitForTimeout(1000); const t4=await t();
      if(!eng){ ok(!box, tag+' すぐ もどれば 案内は 出ない'); ok(t4>t3+0.05, tag+' もどると ゲームが つづく'); }
      else ok(box, tag+' 作り直せない版では 案内が 出る');
      if(OUT) await p.screenshot({path:OUT+'/gpulost_'+(eng||'three')+'_back.png'});
    } else {
      await p.waitForTimeout(2500); const box=await p.evaluate(()=>!!document.getElementById('dfGpuLost')); ok(box, tag+' もどらない時は 3秒ほどで 案内が 出る');
      if(OUT) await p.screenshot({path:OUT+'/gpulost_never.png'});
    }
    if(await p.$('#dfGpuLost button')){
      await Promise.all([p.waitForNavigation({timeout:60000}), p.click('#dfGpuLost button',{timeout:5000})]); await boot();
      const s=await p.evaluate(()=>({coins:window.__df.game.sv.coins, mode:window.__df.game.mode, box:!!document.getElementById('dfGpuLost')}));
      ok(s.coins===4321&&s.mode==='walk'&&!s.box, tag+' 読み込み直すと おかねが のこって 歩ける（'+JSON.stringify(s)+'）');
    }
    ok(errs.length===0, tag+' ページの エラーなし '+JSON.stringify(errs.slice(0,3)));
    await ctx.close();
  }
  console.log('NG', ng); await b.close();
})();
