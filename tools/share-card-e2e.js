const {chromium}=require("playwright");const B=(process.env.BASE||"http://127.0.0.1:8312/game")+"/index.html";
let ok=0,ng=0;const t=(n,c,x)=>{c?ok++:(ng++,console.log("NG",n,x||""))};
(async()=>{const b=await chromium.launch();
for(const lang of ["ja","en","zh","ko"]){
 const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true,serviceWorkers:"block",acceptDownloads:true});
 await ctx.addInitScript(l=>{try{localStorage.setItem("are_lang",l)}catch(e){} window.__shared=null;
   navigator.canShare=(d)=>!!(d&&d.files&&d.files.length);navigator.share=(d)=>{window.__shared={n:d.files&&d.files.length,type:d.files&&d.files[0]&&d.files[0].type,size:d.files&&d.files[0]&&d.files[0].size,text:d.text,url:d.url};return Promise.resolve()};},lang);
 const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));await pg.goto(B,{waitUntil:"load"});await pg.waitForTimeout(800);
 await pg.evaluate(()=>AREShare.card({kind:"daily",day:"20261205",title:"🏆 今日のチャレンジ",main:"12.3秒",sub:"かかった時間 9.3秒 / まちがい 1",rank:"3 位 / 12 人"}));
 await pg.waitForTimeout(500);
 const r=await pg.evaluate(async()=>{const im=document.querySelector("#areShareBox img");await new Promise(r=>{if(im.complete)r();else im.onload=r});
  const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let bright=0,colors=new Set();for(let i=0;i<d.length;i+=4*997){colors.add((d[i]>>5)+","+(d[i+1]>>5)+","+(d[i+2]>>5));if(d[i]>200&&d[i+1]>200&&d[i+2]>200)bright++;}
  return {w:im.naturalWidth,h:im.naturalHeight,colors:colors.size,bright,btns:[...document.querySelectorAll("#areShareBox button")].map(b=>b.textContent)}});
 t(lang+"：画像は1080×1080・白でも1色でもない",r.w===1080&&r.h===1080&&r.colors>8&&r.bright>3,r);
 t(lang+"：ボタン4つ（シェア・保存・コピー・閉じる）",r.btns.length===4,r.btns);
 if(lang==="ja")await pg.screenshot({path:"/tmp/share_ja.png"});
 await pg.click("#areShareBox button:nth-child(1)");await pg.waitForTimeout(300);
 const sh=await pg.evaluate(()=>window.__shared);
 t(lang+"：共有に PNG が 1枚つく",sh&&sh.n===1&&sh.type==="image/png"&&sh.size>5000&&/ARE/.test(sh.text||""),sh);
 const [dl]=await Promise.all([pg.waitForEvent("download",{timeout:3000}).catch(()=>null),pg.click("#areShareBox button:nth-child(2)")]);
 t(lang+"：保存で PNG がダウンロードされる",!!dl&&/\.png$/.test(dl.suggestedFilename()),dl&&dl.suggestedFilename());
 await pg.click("#areShareBox button:nth-child(4)");await pg.waitForTimeout(200);
 t(lang+"：閉じる",await pg.evaluate(()=>!document.getElementById("areShareBox")));
 t(lang+"：エラーなし",errs.length===0,errs);await ctx.close();}
// 共有が使えない端末
{const ctx=await b.newContext({viewport:{width:390,height:800},serviceWorkers:"block"});await ctx.addInitScript(()=>{try{delete navigator.share;Object.defineProperty(navigator,"share",{value:undefined});Object.defineProperty(navigator,"canShare",{value:undefined})}catch(e){}});
 const pg=await ctx.newPage();await pg.goto(B,{waitUntil:"load"});await pg.waitForTimeout(500);
 await pg.evaluate(()=>AREShare.card({kind:"x",title:"とても とても ながい ながい 見出しの テストです。はみだしませんように。はみだしませんように",main:"123456789.0秒 すごいすごい",sub:"あ".repeat(200)}));await pg.waitForTimeout(400);
 const btns=await pg.evaluate(()=>[...document.querySelectorAll("#areShareBox button")].map(b=>b.textContent));
 t("共有が使えない端末：シェアは出さず 保存・コピー・閉じる",btns.length===3&&!btns.some(x=>/シェア/.test(x)),btns);
 await pg.screenshot({path:"/tmp/share_long.png"});await ctx.close();}
console.log(ng?"NG "+ng+" / OK "+ok:"OK ("+ok+")");await b.close();})();
