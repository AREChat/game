// ネットが 切れた ときの 確認：いちど 開いて サービスワーカーに 保存させたあと、テスト用サーバーを 止めて 開きなおし、
// 20の アトラクションを 乗り場から 降りるまで すすめて、エラーと 読めなかった プログラム（js/css/json）を 数える。画像・音は「オフライン準備」ボタンを おさないと 保存されないので 別に 数える。
// 使い方（ゲームの いちばん上の フォルダで）: node tools/autotest/offline.js  （自分で 8097番の サーバーを 立てて 止める）
//   PREP=1 を 付けると、右下の「オフライン準備」→「このゲーム」の ダウンロードを じっさいに おしてから ネットを 切り、
//   ドリーム・フロンティアの 画像・音・声が ぜんぶ 読めるか（fetch と <img>／<audio>）も 調べる。 PREP=all なら「全ゲーム」を おす。 RIDE=0 で アトラクションの 通しを 省く。
const PREP=process.env.PREP||'', RIDE=process.env.RIDE!=='0';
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
  let want=null;
  if(PREP){
    await p.waitForTimeout(4000);
    await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t) t.remove(); }); await p.waitForTimeout(2000);
    await p.click('#areOffFab');
    const idx=PREP==='all'?1:0;   // パネルの 行：0＝このゲーム、1＝全ゲーム
    await p.waitForSelector('#areOffPanel .dl-row button');
    const row=p.locator('#areOffPanel .dl-row').nth(idx);
    await p.waitForFunction((i)=>{ const r=document.querySelectorAll('#areOffPanel .dl-row')[i]; return r&&r.querySelector('.dl-st').textContent.length>0; },idx);
    console.log('パネルの 表示:', await row.locator('.dl-st').textContent());
    await row.locator('button').first().click();
    const t0=Date.now();
    await p.waitForFunction((i)=>{ const h=document.querySelectorAll('#areOffPanel .dl-row')[i].parentElement; const m=h.querySelector('.dl-msg').textContent; return m&&!/保存中/.test(m); },idx,{timeout:900000,polling:2000});
    console.log('ダウンロードの 結果:', await p.locator('#areOffPanel .dl-msg').nth(idx).textContent(), Math.round((Date.now()-t0)/1000)+'秒');
    const st=await p.evaluate(async(g)=>window.AREOffline.status(g,'all'), PREP==='all'?'all':'dream');
    console.log('保存ずみ', st.have+'/'+st.total);
  }
  if(PREP){
    // ドリーム・フロンティアが 使う 画像・音・声の 一覧（ネットを 切る まえに つくる）
    want=await p.evaluate(async()=>{ const d=await (await fetch('../precache.json')).json(); const f=(a)=>a.filter(x=>x.startsWith('dream-frontier/')); return {img:f(d.image), au:f(d.audio).concat((d.groups.dream||{}).also||[])}; });
  }
  stop(); await new Promise(r=>setTimeout(r,800));
  const errs=[], miss=new Set(), media=new Set();
  p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  const other=new Set();   // ほかの ゲームの 画像（are-offline.js の「1分 つながったら じどうで 保存」が 読みに いく もの。このゲームでは つかわない）
  const note=(u)=>{ const q=new URL(u).pathname; if(/\.(png|webp|jpe?g|gif|mp3|mp4|wav|ogg)$/i.test(q)){ if(/^\/(dream-frontier|shared)\/|^\/game2\/quest2\/bgm\/|^\/apple-touch-icon/.test(q)) media.add(q); else other.add(q); } else miss.add(q); };
  let aborted=0;   // 読みかけを ページの ほうで やめた もの（ERR_ABORTED）は、読めなかった ことに しない
  p.on('requestfailed',r=>{ const t=(r.failure()||{}).errorText||''; if(/ERR_ABORTED/.test(t)) aborted++; else note(r.url()); }); p.on('response',r=>{ if(r.status()>=400) note(r.url()); });
  await p.reload(); await p.waitForTimeout(4000);
  const boot=await p.evaluate(()=>!!(window.__df&&window.__df.game)&&!!document.getElementById('startBtn'));
  console.log('ネットなしで 開ける', boot);
  if(want){
    const r=await p.evaluate(async(want)=>{
      const abs=(f)=>new URL('../'+f, location.href).href; const bad={fetch:[], img:[], audio:[]};
      const pool=async(list,n,fn)=>{ let i=0; await Promise.all(Array.from({length:n},async()=>{ while(i<list.length){ await fn(list[i++]); } })); };
      await pool(want.img.concat(want.au), 8, async(f)=>{ try{ const res=await fetch(abs(f)); if(!res.ok) bad.fetch.push(f); else { const b=await res.arrayBuffer(); if(!b.byteLength) bad.fetch.push(f+' (0バイト)'); } }catch(e){ bad.fetch.push(f); } });
      await pool(want.img, 8, (f)=>new Promise((ok)=>{ const im=new Image(); im.onload=()=>ok(); im.onerror=()=>{ bad.img.push(f); ok(); }; im.src=abs(f); }));
      // 音は <audio> で 実際に 読ませる（BGM ぜんぶ と 声を 40こおきに）
      const au=want.au.filter((f,i)=>/\/bgm\//.test(f)||i%40===0);   // bgm/ には 「いままでの曲」の game2/quest2/bgm も 入る
      await pool(au, 4, (f)=>new Promise((ok)=>{ const a=new Audio(); let done=false; const end=(good)=>{ if(done) return; done=true; if(!good) bad.audio.push(f); a.removeAttribute('src'); a.load(); ok(); }; a.preload='auto'; a.oncanplaythrough=()=>end(true); a.onloadeddata=()=>end(true); a.onerror=()=>end(false); setTimeout(()=>end(false),8000); a.src=abs(f); }));
      return {n:{fetch:want.img.length+want.au.length, img:want.img.length, audio:au.length}, bad:{fetch:bad.fetch.length, img:bad.img.length, audio:bad.audio.length}, ex:bad.fetch.concat(bad.img,bad.audio).slice(0,10)};
    }, want);
    console.log('ネットなしの 読みこみ（調べた数）', JSON.stringify(r.n), '読めなかった数', JSON.stringify(r.bad), r.ex.join(' '));
  }
  await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ const t=document.getElementById('areTips'); if(t) t.remove(); });
  const ids=await p.evaluate(()=>window.__df.att.map(a=>a.id).filter(id=>id!=='parade'&&id!=='randcoaster'));
  let ok=0;
  for(const id of (RIDE?ids:[])){
    const before=errs.length;
    const r=await p.evaluate(async(id)=>{ const g=window.__df.game, ui=window.__df.ui; g.sv.coins=100000; g.sv.entered=true; g.entry=null; g.setAuto(false); const a=window.__df.att.find(q=>q.id===id); g._noQueue=true; g._stnSkip=a.id; ui.dissolve=()=>true; for(let k=0;k<40&&ui.dlg;k++) ui.advance(); g.board(a); const inp={mx:0,my:0,lx:0,ly:0,act:0,act2:0,esc:0,run:0};
      let seen=false, still=0, err=null;
      try{ for(let i=0;i<400000;i++){ g.update(.05,inp); if(ui.dlg) ui.advance(); if(i%400===0) await new Promise(res=>setTimeout(res,16)); if(g.mode==='ride') seen=true; if(g.mode==='walk'&&seen&&!g.ride){ if(++still>30) break; } else still=0; } }catch(e){ err=String(e).slice(0,200); }
      return {seen, mode:g.mode, err}; },id);
    const good=r.seen&&r.mode==='walk'&&!r.err&&errs.length===before; if(good) ok++;
    console.log(id.padEnd(10), good?'OK':'NG', JSON.stringify(r), errs.slice(before,before+2).join(' | '));
  }
  console.log('結果：', ok+'/'+(RIDE?ids.length:0), '／エラー', errs.length, '／読めなかった プログラムなど', miss.size, '／読めなかった 画像・音', media.size, '（ページ側で やめた 読みこみ', aborted, '件は のぞく）', '／ほかの ゲームの じどう保存ぶん', other.size);
  if(miss.size) console.log([...miss].slice(0,20).join('\n'));
  if(media.size) console.log('画像・音の れい:', [...media].slice(0,5).join(' '));
}finally{ stop(); await b.close(); }
})();
