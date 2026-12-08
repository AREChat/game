// ダウンロード（ゲームごと／まとめて）の検査：ページ・4言語・容量表示・保存／消す・ふくめるもの・まとめて・ゲーム内パネル
const {chromium}=require("playwright");
const BASE=process.env.BASE||"http://127.0.0.1:8312/game";
let ok=0,ng=0;const t=(n,c,x)=>{c?ok++:(ng++,console.log("NG",n,x===undefined?"":JSON.stringify(x)))};
// 画像・音楽・声のダウンロードは、小さな ダミーの答えに すり替える（本物を 200MB 取らない）
async function fake(ctx,counter){await ctx.route(/\.(webp|png|jpe?g|gif|svg|ico|mp3|ogg|wav|m4a)(\?.*)?$/i,r=>{counter.n++;r.fulfill({status:200,contentType:/mp3|ogg|wav|m4a/i.test(r.request().url())?"audio/mpeg":"image/webp",body:Buffer.from("x")})})}
(async()=>{const b=await chromium.launch();
for(const lang of ["ja","en","zh","ko"]){
 const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 await ctx.addInitScript(l=>{try{localStorage.setItem("are_lang",l);localStorage.setItem("are-off-hide","1")}catch(e){}},lang);
 const cnt={n:0};await fake(ctx,cnt);
 const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));pg.on("dialog",d=>d.accept());
 await pg.goto(BASE+"/download/index.html",{waitUntil:"load"});
 await pg.waitForSelector("#rows .row .aredl .dl-st",{timeout:15000});await pg.waitForTimeout(800);
 const r=await pg.evaluate(()=>({rows:document.querySelectorAll("#rows .row").length,widgets:document.querySelectorAll(".aredl .dl-row").length,h1:document.getElementById("h1").textContent,all:document.querySelector("#allBox .dl-st").textContent,btns:[...document.querySelectorAll("#allBox button")].map(x=>x.textContent)}));
 t(lang+"：全ゲームの行(17)と 一括の行が ある（外のサイトのゲームは 行だけ・ボタンなし）",r.rows===17&&r.widgets===17,r);
 t(lang+"：一括の行に 容量(MB)と 状態が 出る",/\d+(MB|GB)/.test(r.all),r.all);
 if(lang!=="ja"){continue_();}
 function continue_(){}
 if(lang==="ja"){
  // --- ゲームごと：card（小さい）を 保存 → 保存ずみ → 消す
  const sel='#rows .aredl[data-game="card"]';
  const before=await pg.evaluate(()=>document.querySelector('[data-game="card"] .dl-st').textContent);
  t("ja：card は まだ保存していない",/まだ保存していません/.test(before),before);
  await pg.click('[data-game="card"] button:not(.sub)');
  await pg.waitForFunction&&0;
  for(let i=0;i<40;i++){const s=await pg.evaluate(()=>document.querySelector('[data-game="card"] .dl-st').textContent);if(/保存ずみ/.test(s)&&!/まだ/.test(s))break;await pg.waitForTimeout(150)}
  const s1=await pg.evaluate(()=>document.querySelector('[data-game="card"] .dl-st').textContent);
  t("ja：保存したら「保存ずみ」",/✅ 保存ずみ/.test(s1),s1);
  const n1=await pg.evaluate(async()=>{const c=await caches.open("are-media");return (await c.keys()).map(r=>r.url)});
  t("ja：card の画像(7)と共通(19)が are-media に入る／ほかのゲームの画像は入らない",n1.length===26&&n1.every(u=>/\/game4\/card\/|\/(shared|thumbs|genre)\/|\/[^/]+\.(png|webp|jpg|ico)$/.test(u)&&!/\/game12\/|\/dream-frontier\//.test(u)),{n:n1.length,sample:n1.filter(u=>/game12|dream/.test(u)).slice(0,2)});
  // 他ゲームの行は「保存していません」のまま（共通ぶんだけ入っていても）
  const st12=await pg.evaluate(()=>document.querySelector('[data-game="game12"] .dl-st').textContent);
  t("ja：ほかのゲーム(game12)は 保存していないまま",!/✅/.test(st12),st12);
  // 消す
  await pg.click('[data-game="card"] button.sub');await pg.waitForTimeout(600);
  const s2=await pg.evaluate(()=>document.querySelector('[data-game="card"] .dl-st').textContent);
  t("ja：消したら もどる",/まだ保存していません/.test(s2),s2);
  // --- ふくめるもの：画像だけ→ 一括の容量が へる
  const szAll=await pg.evaluate(()=>document.querySelector("#allBox .dl-st").textContent);
  await pg.click('#picker button[data-lv="img"]');await pg.waitForTimeout(500);
  const szImg=await pg.evaluate(()=>document.querySelector("#allBox .dl-st").textContent);
  const num=s=>{const m=/約(\d+(?:\.\d+)?)(MB|GB|KB)/.exec(s);return m?parseFloat(m[1])*({KB:1/1024,MB:1,GB:1024}[m[2]]):0};
  t("ja：「画像だけ」にすると 容量が へる",num(szImg)<num(szAll)&&num(szImg)>0,[szAll,szImg]);
  await pg.click('#picker button[data-lv="full"]');await pg.waitForTimeout(500);
  const szFull=await pg.evaluate(()=>document.querySelector("#allBox .dl-st").textContent);
  t("ja：「ぜんぶ（声も）」は いちばん大きい",num(szFull)>num(szAll),[szAll,szFull]);
  // --- まとめて（声もふくむ）：ぜんぶ入る
  cnt.n=0;
  await pg.click("#allBox button:not(.sub)");
  for(let i=0;i<200;i++){const s=await pg.evaluate(()=>document.querySelector("#allBox .dl-msg").textContent);if(/✅|保存できなかった|いま ダウン|できません/.test(s))break;await pg.waitForTimeout(250)}
  const msg=await pg.evaluate(()=>document.querySelector("#allBox .dl-msg").textContent);
  t("ja：まとめて保存が おわる",/✅/.test(msg),msg);
  const all=await pg.evaluate(async()=>{const c=await caches.open("are-media");return (await c.keys()).length});
  const exp=await pg.evaluate(async()=>{const a=await (await fetch("../precache.json")).json(),v=await (await fetch("../precache-voice.json")).json();return a.image.length+a.audio.length+v.voice.length});
  t("ja：保存した数 ＝ 一覧の ぜんぶ（画像＋音楽＋声）",all===exp,{all,exp});
  const st=await pg.evaluate(()=>document.querySelector("#allBox .dl-st").textContent);
  t("ja：一括の状態が 保存ずみ",/✅ 保存ずみ/.test(st),st);
  const stq=await pg.evaluate(()=>document.querySelector('[data-game="quest2-3"] .dl-st').textContent);
  t("ja：個別の行も 保存ずみ（quest2-3）",/✅ 保存ずみ/.test(stq),stq);
  // 画像だけを消す…ではなく 一括を消す
  await pg.click("#allBox button.sub");await pg.waitForTimeout(1500);
  const left=await pg.evaluate(async()=>{const c=await caches.open("are-media");return (await c.keys()).length});
  t("ja：まとめて消すと 空になる",left===0,left);
  // 追加の検査：消したあとに自動保存が 勝手にもどさない印
  t("ja：消したあと are-off-auto が 今の版に なっている",await pg.evaluate(async()=>{const a=await (await fetch("../precache.json")).json();return localStorage.getItem("are-off-auto")===a.v}));
 }
 t(lang+"：JSエラーなし",errs.length===0,errs);
 await ctx.close();
}
// --- ゲーム内パネル：このゲーム＋ぜんぶ
{
 const ctx=await b.newContext({viewport:{width:900,height:800},serviceWorkers:"block"});
 await ctx.addInitScript(()=>{try{localStorage.setItem("are_lang","ja");localStorage.removeItem("are-off-hide")}catch(e){}});
 const cnt={n:0};await fake(ctx,cnt);const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
 await pg.goto(BASE+"/game12/index.html",{waitUntil:"load"});await pg.waitForTimeout(1500);
 await pg.evaluate(()=>window.areOfflinePanel());await pg.waitForSelector("#areOffPanel .dl-st",{timeout:10000});await pg.waitForTimeout(600);
 const p=await pg.evaluate(()=>({txt:document.getElementById("areOffPanel").innerText,secs:document.querySelectorAll("#areOffPanel .aredl .dl-row").length}));
 t("パネル：「このゲーム」と「全ゲーム一括」の2つ",p.secs===2&&/このゲーム：/.test(p.txt)&&/全ゲーム一括/.test(p.txt),p);
 t("パネル：一括ページへのリンク",await pg.evaluate(()=>!!document.querySelector('#areOffPanel a[href$="download/index.html"]')));
 // このゲームだけ保存
 const first=pg.locator("#areOffPanel .aredl:has(.dl-st)").first();await first.locator("button").first().click();
 for(let i=0;i<40;i++){const s=await first.locator(".dl-st").innerText();if(/✅/.test(s))break;await pg.waitForTimeout(150)}
 t("パネル：このゲーム(game12)を保存→✅",/✅/.test(await first.locator(".dl-st").innerText()));
 t("JSエラーなし(パネル)",errs.length===0,errs);
 await ctx.close();
}
// --- ハブにリンク
{
 const ctx=await b.newContext({viewport:{width:390,height:800},serviceWorkers:"block"});
 await ctx.addInitScript(()=>{try{localStorage.setItem("are_lang","en")}catch(e){}});
 const pg=await ctx.newPage();await pg.goto(BASE+"/index.html",{waitUntil:"load"});await pg.waitForTimeout(1200);
 const l=await pg.evaluate(()=>{const a=document.getElementById("dlLink");return a&&[a.textContent,a.getAttribute("href")]});
 t("ハブ：ダウンロードへのリンク（英語）",l&&/Download/.test(l[0])&&/download\/index\.html/.test(l[1]),l);
 await ctx.close();
}
await b.close();console.log(ng?"NG "+ng:"OK ("+ok+")");process.exit(ng?1:0)})();
