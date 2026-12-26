// node tools/autotest/touchcancel.js ：スマホで 指の 操作が 中断されたり（touchcancel：通知・電話・画面の はしの スワイプ）、別の画面に 切りかえたりしても、
//   スティックが たおれた まま・見回し できない・「はしる」が 押しっぱなし に ならないか（本物の タッチを CDP で 送る。実機の 代わりには ならない）。ENV: PORT
const {chromium,devices}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const cx=await b.newContext({viewport:{width:844,height:390}, hasTouch:true, isMobile:true, serviceWorkers:'block'}); const p=await cx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(2000);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove(); const g=window.__df.game; g.sv.entered=true; g.entry=null; g.x=0; g.z=20; g.yaw=0; const u=window.__df.ui; if(u.modal) u.close(); while(u.dlg) u.advance(); const o=document.getElementById('areOrient'); if(o) o.remove(); document.body.classList.remove('are-orient-bad'); });
await p.waitForTimeout(500);
const cdp=await cx.newCDPSession(p);
const box=async sel=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};},sel);
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
const state=()=>p.evaluate(()=>{const c=window.__df.controls; return {stick:+c.stick.y.toFixed(2), stickId:c.stick.id, look:!!c.touchLook, run:!!c.k.run};});
const pos=()=>p.evaluate(()=>{const g=window.__df.game; return [+g.x.toFixed(2), +g.z.toFixed(2), +g.yaw.toFixed(3)];});
const res={};
// 1) スティックを前にたおして中断
const s=await box('#stick'); console.log('stick box',JSON.stringify(s), await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y); return (e&&(e.id||e.className||e.tagName))+' bodyClass='+document.body.className+' mode='+window.__df.game.mode+' busy='+window.__df.ui.busy();},[s.x,s.y]));
await touch('touchStart',[{x:s.x,y:s.y,id:1}]); await touch('touchMove',[{x:s.x,y:s.y-s.h*.45,id:1}]); await p.waitForTimeout(400);
await touch('touchCancel',[]); await p.waitForTimeout(300); const p1=await pos(); await p.waitForTimeout(1500); const p2=await pos();
res.stick={after:await state(), moved:+Math.hypot(p2[0]-p1[0],p2[1]-p1[1]).toFixed(2)};
// 2) 見回し中に中断 → 次の指で見回せるか
await touch('touchStart',[{x:520,y:120,id:2}]); await touch('touchMove',[{x:480,y:120,id:2}]); await touch('touchCancel',[]); await p.waitForTimeout(300);
const y1=(await pos())[2]; await touch('touchStart',[{x:520,y:120,id:7}]); for(let i=1;i<=6;i++) await touch('touchMove',[{x:520-i*15,y:120,id:7}]); await touch('touchEnd',[]); await p.waitForTimeout(500); const y2=(await pos())[2];
res.look={after:await state(), turned:+Math.abs(y2-y1).toFixed(3)};
// 3) 「はしる」などのボタンを押したまま中断
const btn=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-btn]')].find(e=>e.dataset.btn==='run'&&e.offsetParent); if(!e) return [...document.querySelectorAll('[data-btn]')].map(e=>e.dataset.btn); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};});
if(btn.x){ await touch('touchStart',[{x:btn.x,y:btn.y,id:9}]); await p.waitForTimeout(200); await touch('touchCancel',[]); await p.waitForTimeout(300); res.button={after:await state()}; } else res.button={buttons:btn};
// 4) スティックを倒したまま別の画面へ（blur / 非表示）
await touch('touchStart',[{x:s.x,y:s.y,id:11}]); await touch('touchMove',[{x:s.x,y:s.y-s.h*.45,id:11}]); await p.waitForTimeout(200);
await p.evaluate(()=>window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(200); res.blur={after:await state()}; await touch('touchEnd',[]);
// 5) ふつうの操作はそのまま使えるか：倒す→歩く→はなす→止まる
await touch('touchStart',[{x:s.x,y:s.y,id:13}]); await touch('touchMove',[{x:s.x,y:s.y-s.h*.45,id:13}]); const q1=await pos(); await p.waitForTimeout(900); const q2=await pos(); await touch('touchEnd',[]); await p.waitForTimeout(300); const q3=await pos(); await p.waitForTimeout(600); const q4=await pos();
res.normal={walk:+Math.hypot(q2[0]-q1[0],q2[1]-q1[1]).toFixed(2), afterRelease:+Math.hypot(q4[0]-q3[0],q4[1]-q3[1]).toFixed(2)};
const bad=[]; const free=(a)=>a&&a.stick===0&&a.stickId===null&&!a.look&&!a.run;
if(!(free(res.stick.after)&&res.stick.moved<.05)) bad.push('中断後も スティックが 効いたまま');
if(!(res.look.turned>.2)) bad.push('中断後に 見回せない');
if(!(res.button.after&&free(res.button.after))) bad.push('中断後も ボタンが 押しっぱなし');
if(!free(res.blur.after)) bad.push('画面の 切りかえ後も スティックが 効いたまま');
if(!(res.normal.walk>1&&res.normal.afterRelease<.05)) bad.push('ふつうの 歩きが おかしい');
console.log(JSON.stringify(res)); console.log('ERR',JSON.stringify(errs.slice(0,3))); console.log(bad.length||errs.length?'NG: '+bad.join(' / '):'OK'); process.exitCode=bad.length||errs.length?1:0; await b.close();})();
