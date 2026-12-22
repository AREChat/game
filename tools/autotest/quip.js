// node quip.js : ハブ共通の ひとこと吹き出し（AREQuip）が、DF では ①歩いている ときだけ 画面上の 通知（toast）に 出る ②［E］ひょうじが 出ている とき・会話中・乗車中は 出ない ③#areQuip が 作られない を、スマホ 320x568 / 390x844 / 844x390（タッチあり）で しらべる（2026-12-23）。NG が 1つでも あれば 末尾に「NG 合計 n」を 出す
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
let fails=0; const ck=(n,ok,x)=>{console.log((ok?'OK  ':'NG  ')+n+(x?' '+x:'')); if(!ok) fails++;};
for(const [vw,vh] of [[320,568],[390,844],[844,390]]){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,deviceScaleFactor:2}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
  const tag=vw+'x'+vh+' ';
  await p.evaluate(()=>{const ui=window.__df.ui; for(let k=0;k<60&&ui.dlg;k++) ui.advance();});
  // 1 歩いている：toast に でる
  let r=await p.evaluate(()=>{const ui=window.__df.ui; document.getElementById('toast').classList.remove('on'); ui.el.prompt.classList.add('on'); AREQuip.say('retry',{force:true,idx:0}); return {on:document.getElementById('toast').classList.contains('on'),quip:!!document.getElementById('areQuip')};});
  ck(tag+'［E］表示が 出ている：toast も 吹き出しも 出ない', !r.on&&!r.quip, JSON.stringify(r));
  r=await p.evaluate(()=>{const g=window.__df.game; window.__df.ui.el.prompt.classList.remove('on'); const ok=AREQuip.say('retry',{force:true,idx:0}); const t=document.getElementById('toast'); return {ok,mode:g.mode,on:t.classList.contains('on'),txt:t.textContent,quip:!!document.getElementById('areQuip')};});
  ck(tag+'歩行中：toast に 出る・#areQuip は 作らない', r.ok&&r.on&&r.txt.length>3&&!r.quip, JSON.stringify(r).slice(0,160));
  await p.screenshot({path:`/tmp/lay/quipwalk_${vw}x${vh}.png`});
  // 2 会話中：出さない
  r=await p.evaluate(()=>{const ui=window.__df.ui; ui.toast('x',1); document.getElementById('toast').classList.remove('on'); ui.dlg={n:'テスト',t:['a'],i:0}; try{ ui.say&&0; }catch(e){} const before=document.getElementById('toast').textContent; AREQuip.say('save',{force:true,idx:0}); const t=document.getElementById('toast'); const res={busy:ui.busy(),on:t.classList.contains('on'),quip:!!document.getElementById('areQuip')}; ui.dlg=null; return res;});
  ck(tag+'会話中(busy)：toast も 吹き出しも 出ない', r.busy&&!r.on&&!r.quip, JSON.stringify(r));
  // 3 乗車中：出さない
  r=await p.evaluate(()=>{const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); g._noQueue=true; const a=window.__df.att.find(q=>q.id==='wheel'); g.board(a); let n=0; while(g.mode!=='ride'&&n++<4000) g.update(.05,{}); for(let i=0;i<200;i++) g.update(.05,{}); document.getElementById('toast').classList.remove('on'); const m=g.mode; AREQuip.say('clear',{force:true,idx:0}); const t=document.getElementById('toast'); return {m,on:t.classList.contains('on'),quip:!!document.getElementById('areQuip')};});
  ck(tag+'乗車中：toast も 吹き出しも 出ない', r.m==='ride'&&!r.on&&!r.quip, JSON.stringify(r));
  ck(tag+'ページエラー なし', errs.length===0, JSON.stringify(errs));
  await ctx.close();
}
console.log(fails?('NG 合計 '+fails):'ぜんぶ OK'); await b.close();})();
