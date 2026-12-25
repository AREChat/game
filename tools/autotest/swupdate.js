// node swupdate.js : 更新の 保存（サービスワーカー）の テスト。サーバーは この中で 立てる（ポート 8097）。
//   1回目：df-xlib.js と df-score.js を わざと 古い中身で 配る（公開の 直後の まざりの まね）→ その2つは「確かめた」と 覚えない こと
//   2回目：版を 上げて 正しい中身を 配る → その2つを 取り直して 入れかわる こと
const {chromium}=require('playwright'); const http=require('http'), fs=require('fs'), path=require('path');
const ROOT=path.resolve(__dirname,'../..'); const STALE=['dream-frontier/js/df-xlib.js','dream-frontier/js/df-score.js'];
let stale=STALE.slice(), ver='-t1'; const hits={};
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.wasm':'application/wasm'};
const srv=http.createServer((q,r)=>{ let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,''); if(p===''||p.endsWith('/')) p+='index.html'; const f=path.join(ROOT,p); if(!f.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
  fs.readFile(f,(e,b)=>{ if(e){ r.writeHead(404); return r.end(); } hits[p]=(hits[p]||0)+1; if(stale.includes(p)) b=Buffer.concat([b,Buffer.from('\n/*OLD*/\n')]); if(p==='sw.js') b=Buffer.from(b.toString().replace(/const CACHE = "([^"]+)"/,(m,v)=>'const CACHE = "'+v+ver+'"')); r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'}); r.end(b); }); });
(async()=>{
await new Promise((ok)=>srv.listen(8097,'127.0.0.1',ok));
const b=await chromium.launch(); const p=await (await b.newContext()).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('http://localhost:8097/index.html');
const look=(suffix)=>p.evaluate(async(suffix)=>{ const name=(await caches.keys()).find(k=>k.endsWith(suffix)); if(!name) return null; const c=await caches.open(name); const hr=await c.match('__shell-hash'); if(!hr) return null; const h=await hr.json(); const x=await c.match(location.origin+'/dream-frontier/js/df-xlib.js'); return {entries:(await c.keys()).length, recorded:Object.keys(h).length, xlibKnown:!!h['dream-frontier/js/df-xlib.js'], scoreKnown:!!h['dream-frontier/js/df-score.js'], xlibOld:x?(await x.text()).includes('/*OLD*/'):null}; },suffix);
const wait=async(suffix)=>{ for(let i=0;i<240;i++){ const r=await look(suffix); if(r) return r; await p.waitForTimeout(500); } return null; };
const a=await wait('-t1'); console.log('1回目', JSON.stringify(a));
stale=[]; ver='-t2'; const before=Object.assign({},hits);
await p.evaluate(async()=>{ const reg=await navigator.serviceWorker.getRegistration(); await reg.update(); });
const z=await wait('-t2'); console.log('2回目', JSON.stringify(z));
console.log('2回目に 取り直した', JSON.stringify(Object.keys(hits).filter(k=>hits[k]>(before[k]||0))));
const ok=a&&z&&!a.xlibKnown&&!a.scoreKnown&&a.xlibOld===true&&z.xlibKnown&&z.scoreKnown&&z.xlibOld===false&&!errs.length;
console.log(ok?'OK':'NG', 'ERR', JSON.stringify(errs.slice(0,3)));
await b.close(); srv.close();})();
