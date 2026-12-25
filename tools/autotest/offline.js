// ネットが 切れた ときの 確認：いちど 開いて サービスワーカーに 保存させたあと、テスト用サーバーを 止めて 開きなおし、
// 20の アトラクションを 乗り場から 降りるまで すすめて、エラーと 読めなかった プログラム（js/css/json）を 数える。画像・音は「オフライン準備」ボタンを おさないと 保存されないので 別に 数える。
// 使い方（ゲームの いちばん上の フォルダで）: node tools/autotest/offline.js  （自分で 8097番の サーバーを 立てて 止める）
const {chromium}=require('playwright'); const {spawn}=require('child_process'); const PORT=8097;
(async()=>{
const srv=spawn('python3',['-m','http.server',String(PORT),'--bind','127.0.0.1'],{stdio:'ignore'}); await new Promise(r=>setTimeout(r,1200));
let alive=true; const stop=()=>{ if(alive){ srv.kill(); alive=false; } };
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
try{
  const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}); const p=await ctx.newPage();
  const url='http://localhost:'+PORT+'/dream-frontier/index.html';
  await p.goto(url); await p.evaluate(()=>navigator.serviceWorker.ready);
  // 保存が おわる まで まつ（控えの 件数が 10秒 かわらなく なったら おわり）
  let last=-1, same=0, n=0; for(let i=0;i<180&&same<5;i++){ await p.waitForTimeout(2000); n=await p.evaluate(async()=>{ let s=0; for(const k of await caches.keys()) s+=(await (await caches.open(k)).keys()).length; return s; }); if(n===last) same++; else same=0; last=n; }
  console.log('保存した ファイル数', n);
  await p.reload(); await p.waitForTimeout(2500);   // いちど 開きなおして、開くと 読む ファイルも 保存させる
  stop(); await new Promise(r=>setTimeout(r,800));
  const errs=[], miss=new Set(), media=new Set();
  p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  const note=(u)=>{ const q=new URL(u).pathname; if(/\.(png|webp|jpe?g|gif|mp3|mp4|wav|ogg)$/i.test(q)) media.add(q); else miss.add(q); };
  p.on('requestfailed',r=>note(r.url())); p.on('response',r=>{ if(r.status()>=400) note(r.url()); });
  await p.reload(); await p.waitForTimeout(4000);
  const boot=await p.evaluate(()=>!!(window.__df&&window.__df.game)&&!!document.getElementById('startBtn'));
  console.log('ネットなしで 開ける', boot);
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t) t.remove(); });
  const ids=await p.evaluate(()=>window.__df.att.map(a=>a.id).filter(id=>id!=='parade'&&id!=='randcoaster'));
  let ok=0;
  for(const id of ids){
    const before=errs.length;
    const r=await p.evaluate(async(id)=>{ const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; ui.dissolve=()=>true; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      let seen=false, still=0, err=null;
      try{ for(let i=0;i<400000;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(i%400===0) await new Promise(res=>setTimeout(res,16)); if(g.mode==='ride') seen=true; if(g.mode==='walk'&&seen&&!g.ride){ if(++still>30) break; } else still=0; } }catch(e){ err=String(e).slice(0,200); }
      return {seen, mode:g.mode, err}; },id);
    const good=r.seen&&r.mode==='walk'&&!r.err&&errs.length===before; if(good) ok++;
    console.log(id.padEnd(10), good?'OK':'NG', JSON.stringify(r), errs.slice(before,before+2).join(' | '));
  }
  console.log('結果：', ok+'/'+ids.length, '／エラー', errs.length, '／読めなかった プログラムなど', miss.size, '／読めなかった 画像・音', media.size);
  if(miss.size) console.log([...miss].slice(0,20).join('\n'));
  if(media.size) console.log('画像・音の れい:', [...media].slice(0,5).join(' '));
}finally{ stop(); await b.close(); }
})();
