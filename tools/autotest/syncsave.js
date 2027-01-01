// node tools/autotest/syncsave.js : ゲームを 遊んでいる 途中で、ほかの端末の 記録（are-sync）や ほかのタブの 記録が 届いたとき、
//  ゲームの 自動保存が 古い記録で 上書きしないかを 確かめる。サーバー（Supabase）は にせもの（本物には つながない）。PORT で ポート
const {chromium}=require('playwright'), PORT=process.env.PORT||8098, SB='https://kzrrnuzzvwijujhlbtln.supabase.co', KEY='dreamFrontier_v1';
const h32=(s,seed)=>{let h=seed>>>0; for(let i=0;i<s.length;i++){h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0;} return h;};
const hex8=(n)=>('00000000'+(n>>>0).toString(16)).slice(-8), idOf='k'+hex8(h32(KEY,2166136261))+hex8(h32(KEY,0x9747b28c));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  let ng=0; const ok=(c,m)=>{ if(!c) ng++; console.log((c?'OK ':'NG ')+m); };
  const boot=async(p)=>{ await p.waitForFunction(()=>window.__df&&document.getElementById('startBtn').offsetParent,null,{timeout:120000}); await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t&&!t.hidden){const o=t.querySelector('.ok'); if(o) o.click();}}); await p.click('#startBtn'); await p.waitForTimeout(1000); await p.evaluate(()=>{ while(window.__df.ui.dlg) window.__df.ui.advance(); }); };
  const read=(p)=>p.evaluate((K)=>{ const s=JSON.parse(localStorage.getItem(K)||'{}'); return {wish:s.wish||0, stamps:Object.keys(s.stamps||{}).filter(k=>s.stamps[k]).sort().join(), coins:s.coins}; },KEY);
  const waitSave=async(p,sec)=>{ const t0=await p.evaluate(()=>window.__df.game.t); await p.waitForFunction((t)=>window.__df.game.t>t,t0+sec,{timeout:240000}); };

  // ① ほかの端末の 記録を サーバーから 受け取る
  {
    const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'});
    let remote=null; const posts=[]; let release; const gate=new Promise(r=>release=r);
    await ctx.route(SB+'/**',async(route)=>{ const rq=route.request(), u=decodeURIComponent(rq.url()); const json=(o)=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
      if(rq.method()==='OPTIONS') return json({});
      if(u.includes('guest_status_me')) return json({guest:false});
      if(rq.method()==='POST'&&u.includes('user_prefs')){ try{ for(const r of JSON.parse(rq.postData()||'[]')) if(r.value&&r.value.k===KEY) posts.push(r.value); }catch(e){} return json([]); }
      if(u.includes('user_prefs')){ await gate; if(!remote) return json([]);
        if(u.includes('select=key,value')) return json([{key:'gh:games:'+idOf,value:remote}]);
        return json([{key:'gh:games:'+idOf,t:String(remote.t),k:KEY,n:null,len:null,g:null,d:null}]); }
      return json({}); });
    await ctx.addInitScript(()=>{ try{ localStorage.setItem('sb-kzrrnuzzvwijujhlbtln-auth-token',JSON.stringify({access_token:'test',refresh_token:'test',expires_at:4102444800,user:{id:'00000000-0000-0000-0000-000000000001'}})); }catch(e){} });
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html'); await boot(p);
    await p.evaluate(()=>{ const g=window.__df.game; g.sv.entered=true; g.entry=null; g.save(); });
    const before=await p.evaluate((K)=>JSON.parse(localStorage.getItem(K)),KEY);
    remote={k:KEY,t:Date.now()+3600e3,v:JSON.stringify(Object.assign({},before,{wish:77,coins:123456,stamps:Object.assign({},before.stamps,{ghost:true,ship:true})}))};
    release();   // ここで「ほかの端末の 記録」が 届く（もう 遊びはじめている）
    await p.waitForFunction(()=>window.AREDataSync.state().applied.length>0,null,{timeout:60000});
    const got=await read(p); ok(got.wish===77, '①受け取った直後の 端末の記録 '+JSON.stringify(got));
    await waitSave(p,12); await sleep(3500);   // 自動保存（10秒ごと）と 送信（2.5秒後）を 待つ
    const after=await read(p); ok(after.wish===77&&after.stamps.includes('ghost')&&after.stamps.includes('ship'), '①自動保存の あとも 受け取った記録が のこる '+JSON.stringify(after));
    const bad=posts.filter(v=>{ try{ return JSON.parse(v.v).wish!==77; }catch(e){ return true; } });
    ok(bad.length===0, '①受け取ったあとに 古い記録を サーバーへ 送らない（古い送信 '+bad.length+'件／全 '+posts.length+'件）');
    const live=await p.evaluate(()=>({wish:window.__df.game.sv.wish, mode:window.__df.game.mode, hud:document.getElementById('hudStamps').textContent}));
    ok(live.wish===77&&live.mode==='walk', '①遊んでいる ゲームにも 反映される '+JSON.stringify(live));
    ok(errs.length===0,'①ページの エラーなし '+JSON.stringify(errs.slice(0,3))); await ctx.close();
  }
  // ② 同じ端末の 2つの タブ
  {
    const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html'); await boot(p);
    await p.evaluate(()=>{ const g=window.__df.game; g.sv.entered=true; g.entry=null; g.save(); });
    const q=await ctx.newPage(); q.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await q.goto('http://localhost:'+PORT+'/dream-frontier/index.html'); await boot(q);
    await q.evaluate(()=>{ const g=window.__df.game; g.sv.entered=true; g.entry=null; g.sv.wish=55; g.sv.stamps.ghost=true; g.save(); });
    await q.close(); await p.bringToFront(); await p.waitForTimeout(500); await waitSave(p,12);   // もう一方を 閉じて、前からの タブに もどる
    const after=await read(p); ok(after.wish===55&&after.stamps.includes('ghost'), '②もう一方の タブの 記録が、前からの タブの 自動保存で 消えない '+JSON.stringify(after));
    ok(errs.length===0,'②ページの エラーなし '+JSON.stringify(errs.slice(0,3))); await ctx.close();
  }
  // ③ ⚙の「バックアップを 読み込む・戻す」（同じ画面で 書いて、少しあとに 読み直す。合図は 出ない）
  {
    const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html'); await boot(p);
    await p.evaluate((K)=>{ const g=window.__df.game; g.sv.entered=true; g.entry=null; g.save(); const s=JSON.parse(localStorage.getItem(K)); s.wish=88; s.stamps.ship=true; localStorage.setItem(K,JSON.stringify(s)); },KEY);
    await waitSave(p,12); const after=await read(p); ok(after.wish===88&&after.stamps.includes('ship'), '③戻した記録が、自動保存で 消えない '+JSON.stringify(after));
    await p.evaluate(()=>{ window.__df.game.sv.wish++; window.__df.game.save(); }); const nxt=await read(p); ok(nxt.wish===89, '③そのあとの 保存は ふつうに できる '+JSON.stringify(nxt));
    ok(errs.length===0,'③ページの エラーなし '+JSON.stringify(errs.slice(0,3))); await ctx.close();
  }
  // ④ 同じ端末で 別の人に 切りかわる（are-sync が 前の人の 記録を 消す）。前の人の 記録を 書きもどさず、新しい人の サーバーへ 送らない（2027-01-01）
  {
    const ctx=await b.newContext({viewport:{width:320,height:180},serviceWorkers:'block'}); const posts=[];
    await ctx.route(SB+'/**',async(route)=>{ const rq=route.request(), u=decodeURIComponent(rq.url()); const json=(o)=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
      if(rq.method()==='OPTIONS') return json({});
      if(u.includes('guest_status_me')){ await sleep(3000); return json({guest:false}); }   // 通信に すこし 時間が かかる（ゲームが 前の人の 記録を 読んだ あとに 消える）
      if(rq.method()==='POST'&&u.includes('user_prefs')){ try{ for(const r of JSON.parse(rq.postData()||'[]')) if(r.value&&r.value.k===KEY) posts.push(r.value.v); }catch(e){} return json([]); }
      return json([]); });   // 新しい人は サーバーに 何も ない
    await ctx.addInitScript((K)=>{ try{ if(!localStorage.getItem('__seeded')){ localStorage.setItem('__seeded','1');
        localStorage.setItem(K,JSON.stringify({stamps:{},coins:777777,wish:9,entered:true,entryDay:new Date(Date.now()+9*3600e3).toISOString().slice(0,10)}));
        localStorage.setItem('are_gs_meta_games',JSON.stringify({uid:'00000000-0000-0000-0000-00000000000a',keys:{}})); }
      localStorage.setItem('sb-kzrrnuzzvwijujhlbtln-auth-token',JSON.stringify({access_token:'test',refresh_token:'test',expires_at:4102444800,user:{id:'00000000-0000-0000-0000-00000000000b'}})); }catch(e){} },KEY);
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
    await p.goto('http://localhost:'+PORT+'/dream-frontier/index.html'); await boot(p);
    await waitSave(p,23); await sleep(3500);   // 自動保存 2回分（1回目で 消えたことに 気づき、2回目で 新しく 書く）と 送信
    const after=await read(p); const bad=posts.filter(v=>{ try{ return JSON.parse(v).coins===777777; }catch(e){ return true; } });
    ok(after.coins!==777777&&after.wish===0, '④別の人に 切りかわったら、前の人の 記録を 書きもどさない '+JSON.stringify(after));
    ok(bad.length===0, '④前の人の 記録を 新しい人の サーバーへ 送らない（前の人の 送信 '+bad.length+'件／全 '+posts.length+'件）');
    ok(errs.length===0,'④ページの エラーなし '+JSON.stringify(errs.slice(0,3))); await ctx.close();
  }
  console.log('NG',ng); await b.close();
})();
