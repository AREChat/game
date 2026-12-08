const {chromium}=require("playwright");const B=(process.env.BASE||"http://127.0.0.1:8312/game")+"/index.html"; // 使い方: ゲームのフォルダを http で出して BASE=http://127.0.0.1:ポート/ node tools/daily-challenge-e2e.js
let ok=0,ng=0;const t=(n,c,x)=>{c?ok++:(ng++,console.log("NG",n,x||""))};
(async()=>{const b=await chromium.launch();
const mk=async(lang,stub)=>{const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 await ctx.addInitScript(([l,s])=>{try{localStorage.setItem("are_lang",l)}catch(e){} window.__sent=[];window.__board={ok:true,day:"x",seed:null,total:0,top:[]};window.__fail=false;
  if(s) Object.defineProperty(window,"AREPWA",{configurable:true,get(){return {gas:(b)=>{window.__sent.push(b);if(window.__fail)return Promise.reject(new Error("net"));if(b.op==="board")return Promise.resolve(window.__board);if(b.op==="submit")return Promise.resolve(window.__submitReply||{ok:true,rank:3,total:12,score:b.ms+b.miss*3000});return Promise.resolve({ok:false})}}},set(){}});},[lang,stub]);
 const pg=await ctx.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));await pg.goto(B,{waitUntil:"load"});await pg.waitForTimeout(900);return {ctx,pg,errs};};
// 問題の決定性
{const {ctx,pg,errs}=await mk("ja",true);
 const r=await pg.evaluate(()=>{const f=AREDaily._makeQuestions;const a=f("ARE-20261205"),b2=f("ARE-20261205"),c=f("ARE-20261206");
  return {same:JSON.stringify(a)===JSON.stringify(b2),diff:JSON.stringify(a)!==JSON.stringify(c),n:a.length,ints:a.every(q=>Number.isInteger(q.a)&&q.a>=0&&q.a<1000),txt:a.map(q=>q.t)}});
 t("同じ日は同じ問題",r.same);t("日がちがえば別の問題",r.diff);t("10問・答えは0〜999の整数",r.n===10&&r.ints,r);
 // 90日ぶん：答えが 負・小数・4桁超にならない
 const bad=await pg.evaluate(()=>{let c=0;for(let d=0;d<400;d++){const s="ARE-"+(20260101+d);AREDaily._makeQuestions(s).forEach(q=>{if(!(Number.isInteger(q.a)&&q.a>=0&&q.a<1000))c++;});}return c});
 t("400日ぶんの問題がすべて妥当",bad===0,bad);
 // 画面
 t("ボタンが出る",await pg.evaluate(()=>{const b=document.getElementById("dailyBtn");return !!b&&!b.hidden&&/チャレンジ/.test(b.textContent)}));
 await pg.click("#dailyBtn");await pg.waitForTimeout(500);
 t("ダイアログが開く",await pg.evaluate(()=>!!document.getElementById("areDailyBox")));
 // ニックネーム未入力は開始しない
 await pg.fill("#areDailyBox input","");await pg.click("#areDailyBox button:has-text('スタート')");await pg.waitForTimeout(200);
 t("ニックネームなしでは始まらない",await pg.evaluate(()=>!document.getElementById("areDailyAns")));
 await pg.fill("#areDailyBox input","テスト太郎");await pg.click("#areDailyBox button:has-text('スタート')");await pg.waitForTimeout(300);
 const qs=await pg.evaluate(()=>AREDaily._makeQuestions("ARE-"+AREDaily._today()));
 // 1問目：まちがえる→正解
 const tap=async(s)=>{for(const ch of String(s))await pg.click(`#areDailyBox [data-k="${ch}"]`);await pg.click('#areDailyBox [data-k="OK"]');await pg.waitForTimeout(60)};
 await tap(qs[0].a+1);t("まちがいは先に進まない・表示が出る",await pg.evaluate(()=>/ちがう/.test(document.getElementById("areDailyBox").innerText)&&/1\s*\/\s*10/.test(document.getElementById("areDailyBox").innerText.replace(/\s+/g," "))||/もんだい 1/.test(document.getElementById("areDailyBox").innerText)));
 for(let i=0;i<10;i++){await tap(qs[i].a);}
 await pg.waitForTimeout(800);
 const sent=await pg.evaluate(()=>window.__sent.filter(x=>x.op==="submit"));
 t("送信は1回・中身（日づけ・ニックネーム・時間・まちがい1）",sent.length===1&&sent[0].action==="daily"&&sent[0].nick==="テスト太郎"&&sent[0].miss===1&&sent[0].ms>=0&&/^[A-Za-z0-9_-]{8,48}$/.test(sent[0].dev)&&sent[0].day.length===8,sent);
 const txt=await pg.evaluate(()=>document.getElementById("areDailyBox").innerText.replace(/\s+/g," "));
 t("結果に順位が出る",/3 位 \/ 12 人/.test(txt)&&/ランキングに のりました/.test(txt),txt.slice(0,200));
 await pg.screenshot({path:"/tmp/daily_result.png"});
 // もう一度開く：遊べない
 await pg.evaluate(()=>AREDaily.close());await pg.evaluate(()=>AREDaily.open());await pg.waitForTimeout(400);
 t("同じ日は2回目を遊べない（結果表示）",await pg.evaluate(()=>/もう あそびました/.test(document.getElementById("areDailyBox").innerText)&&!document.getElementById("areDailyAns")));
 t("再度の送信をしない",await pg.evaluate(()=>window.__sent.filter(x=>x.op==="submit").length)===1);
 t("エラーなし",errs.length===0,errs);await ctx.close();}
// 通信なし（AREPWAなし）でも遊べる
{const {ctx,pg,errs}=await mk("en",false);await pg.click("#dailyBtn");await pg.waitForTimeout(400);
 const txt=await pg.evaluate(()=>document.getElementById("areDailyBox").innerText.replace(/\s+/g," "));
 t("英語表示",/Daily challenge/.test(txt)&&/Start/.test(txt),txt.slice(0,120));
 t("通信なしは 準備中の案内",/not available|Ranking/i.test(txt),txt);
 await pg.fill("#areDailyBox input","Bob");await pg.click("#areDailyBox button:has-text('Start')");await pg.waitForTimeout(200);
 const qs=await pg.evaluate(()=>AREDaily._makeQuestions("ARE-"+AREDaily._today()));
 for(let i=0;i<10;i++){for(const ch of String(qs[i].a))await pg.click(`#areDailyBox [data-k="${ch}"]`);await pg.click('#areDailyBox [data-k="OK"]');await pg.waitForTimeout(40)}
 await pg.waitForTimeout(500);
 const r2=await pg.evaluate(()=>document.getElementById("areDailyBox").innerText.replace(/\s+/g," "));
 t("通信なしでも結果が出て、再送ボタンがある",/Result/.test(r2)&&/Send again/.test(r2),r2.slice(0,300));
 t("エラーなし",errs.length===0,errs);await ctx.close();}
for(const [lang,w] of [["zh","每日挑战"],["ko","오늘의 챌린지"]]){const {ctx,pg,errs}=await mk(lang,true);await pg.click("#dailyBtn");await pg.waitForTimeout(400);
 t(lang+"表示",await pg.evaluate(w=>document.getElementById("areDailyBox").innerText.includes(w),w)&&errs.length===0);await ctx.close();}
// ニックネーム拒否の返答
{const {ctx,pg,errs}=await mk("ja",true);await pg.evaluate(()=>{window.__submitReply={ok:false,message:"bad_nick"}});await pg.click("#dailyBtn");await pg.waitForTimeout(300);
 await pg.fill("#areDailyBox input","ひみつ");await pg.click("#areDailyBox button:has-text('スタート')");await pg.waitForTimeout(200);
 const qs=await pg.evaluate(()=>AREDaily._makeQuestions("ARE-"+AREDaily._today()));
 for(let i=0;i<10;i++){for(const ch of String(qs[i].a))await pg.click(`#areDailyBox [data-k="${ch}"]`);await pg.click('#areDailyBox [data-k="OK"]');await pg.waitForTimeout(40)}
 await pg.waitForTimeout(500);const r3=await pg.evaluate(()=>document.getElementById("areDailyBox").innerText.replace(/\s+/g," "));
 t("サーバーがニックネームを断ったら案内が出る",/ニックネームは 使えません/.test(r3),r3.slice(0,250));await ctx.close();}
console.log(ng?"NG "+ng+" / OK "+ok:"OK ("+ok+")");await b.close();})();
