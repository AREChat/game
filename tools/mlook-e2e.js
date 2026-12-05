// 「マウスで見渡す」：共通せっていに ボタン／オフなら クリックしても 視点を固定（ポインターロック）しない／オンなら 固定する
const {chromium}=require("playwright");const B=process.env.BASE||"http://127.0.0.1:8312/game";
let ok=0,ng=0;const t=(n,c,x)=>{c?ok++:(ng++,console.log("NG",n,x===undefined?"":JSON.stringify(x)))};
const TARGETS=[["dream-frontier/index.html","dream"],["game9/index.html","game9"],["game2/quest3/index.html","quest3"]];
(async()=>{const b=await chromium.launch();
for(const lang of ["ja","en","zh","ko"]){
 const ctx=await b.newContext({viewport:{width:1100,height:760},serviceWorkers:"block"});
 await ctx.addInitScript(l=>{try{localStorage.setItem("are_lang",l);localStorage.setItem("are-off-hide","1");localStorage.setItem("are_gtips_off","1")}catch(e){}window.__locks=0;HTMLCanvasElement.prototype.requestPointerLock=function(){window.__locks++};},lang);
 const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto(B+"/dream-frontier/index.html",{waitUntil:"load"});await pg.waitForSelector("#areGear",{timeout:15000});
 await pg.click("#areGear");await pg.waitForSelector('#arePanel button[data-k="mlook"]');
 const w={ja:"マウスで見渡す",en:"Look around with mouse",zh:"用鼠标环视",ko:"마우스로 둘러보기"}[lang];
 const txt=await pg.textContent('#arePanel button[data-k="mlook"]');
 t(lang+"：ボタンが ある（初期はオン）",txt.indexOf(w)===0&&/オン|On|开|켜짐/.test(txt),txt);
 t(lang+"：AREsettings.mlook は 初期でオン",await pg.evaluate(()=>window.AREsettings.get().mlook!==false));
 if(lang==="ja"){
  // オフにする
  await pg.click('#arePanel button[data-k="mlook"]');await pg.waitForTimeout(200);
  t("ja：オフにすると 設定に反映",await pg.evaluate(()=>window.AREsettings.get().mlook===false&&JSON.parse(localStorage.getItem("are_settings")).mlook===false));
  t("ja：ボタン表示が オフ",/オフ/.test(await pg.textContent('#arePanel button[data-k="mlook"]')));
 }
 t(lang+"：JSエラーなし",errs.length===0,errs);await ctx.close();
}
// 中身：ゲームごとに、オン→クリックで ロック／オフ→ロックしない
for(const [path,name] of TARGETS){
 for(const mode of ["on","off"]){
  const ctx=await b.newContext({viewport:{width:1100,height:760},serviceWorkers:"block"});
  await ctx.addInitScript(m=>{try{localStorage.setItem("are_lang","ja");localStorage.setItem("are-off-hide","1");localStorage.setItem("are_gtips_off","1");if(m==="off")localStorage.setItem("are_settings",JSON.stringify({mlook:false,dv:1}))}catch(e){}window.__locks=0;HTMLCanvasElement.prototype.requestPointerLock=function(){window.__locks++};},mode);
  const pg=await ctx.newPage();pg.on("pageerror",()=>{});await pg.goto(B+"/"+path,{waitUntil:"load"});await pg.waitForTimeout(2500);
  // ゲームを始める（ボタンがあれば）
  for(const sel of ["#startBtn","#playBtn","button:has-text('あそぶ')","button:has-text('ゲームスタート')","#btnStart"]){const e=pg.locator(sel).first();if(await e.count()){try{await e.click({timeout:1500});await pg.waitForTimeout(1500);break}catch(_e){}}}
  const info=await pg.evaluate(()=>[...document.querySelectorAll("canvas")].map(c=>c.id+":"+c.getBoundingClientRect().width));
  await pg.evaluate(()=>{window.__locks=0});
  for(const c of await pg.$$("canvas")){const bx=await c.boundingBox();if(!bx||bx.width<100)continue;await pg.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await pg.mouse.down();await pg.mouse.up();}
  await pg.waitForTimeout(300);const n=await pg.evaluate(()=>window.__locks);
  if(mode==="off")t(name+"：オフなら クリックしても ロックしない",n===0,{n,info});
  else console.log("  (参考) "+name+" オン時の ロック要求数:",n,JSON.stringify(info));
  await ctx.close();
 }
}
await b.close();console.log(ng?"NG "+ng:"OK ("+ok+")");process.exit(ng?1:0)})();
