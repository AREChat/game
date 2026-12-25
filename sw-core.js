"use strict";
// ===== ARE 共通のオフライン処理（sw.js と game/sw.js が importScripts で読む）=====
// ・ページの本体（html/js/css/json）: ネット優先（4秒まって だめなら 控え）。成功したら控えを更新 → 更新が 古いままに ならない。
// ・画像・音楽: 保存ずみなら それを使う（オフラインでも あそべる）。音楽の Range（とちゅう再生）にも 対応。
// ・保存の 本体は shared/are-offline.js の「ダウンロード」ボタンが 'are-media' に 入れる。
// ・POST など GET 以外／ほかのサイトには さわらない。
self.areCore = function(opt){
  const SHELL = opt.shell, MEDIA = "are-media", ROOT = new URL(opt.root, self.location.href);
  const isAudio = (p) => /\.(mp3|mp4|wav|ogg|m4a)$/i.test(p);
  const isImg = (p) => /\.(webp|png|jpg|jpeg|gif|svg|ico)$/i.test(p);
  const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));

  // 保存の一覧の「指紋」（md5 の 先頭）と、取ってきた中身が 同じかを 確かめる（ブラウザに md5 は ないので ここで 数える）
  function md5(buf){
    const R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], K = new Int32Array(64);
    for(let i = 0; i < 64; i++) K[i] = (Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
    const src = new Uint8Array(buf), n = src.length, total = (((n + 8) >>> 6) + 1) * 64, d = new Uint8Array(total);
    d.set(src); d[n] = 128;
    const v = new DataView(d.buffer); v.setUint32(total - 8, (n << 3) >>> 0, true); v.setUint32(total - 4, Math.floor(n / 536870912), true);
    let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    const M = new Int32Array(16);
    for(let off = 0; off < total; off += 64){
      for(let j = 0; j < 16; j++) M[j] = v.getInt32(off + j * 4, true);
      let A = a0, B = b0, C = c0, D = d0;
      for(let i = 0; i < 64; i++){
        let F, g;
        if(i < 16){ F = (B & C) | (~B & D); g = i; }
        else if(i < 32){ F = (D & B) | (~D & C); g = (5 * i + 1) & 15; }
        else if(i < 48){ F = B ^ C ^ D; g = (3 * i + 5) & 15; }
        else{ F = C ^ (B | ~D); g = (7 * i) & 15; }
        F = (F + A + K[i] + M[g]) | 0;
        const s = R[(i >> 4) * 4 + (i & 3)];
        A = D; D = C; C = B; B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    let hex = "";
    for(const w of [a0, b0, c0, d0]) for(let k = 0; k < 4; k++) hex += (((w >>> (k * 8)) & 255) + 256).toString(16).slice(1);
    return hex;
  }
  const same = async (res, h) => { try{ return md5(await res.clone().arrayBuffer()).slice(0, h.length) === h; }catch(_e){ return false; } };

  // 更新のたびに全部を取り直さない：前の版の控えに「中身が同じ（ハッシュが同じ）」ファイルがあれば、ネットを使わずにコピーする
  // （モバイル回線では、更新1回につき数MBの通信が、変わったファイルの分だけになる）
  async function precache(){
    const M = self.ARE_MANIFEST || {}, list = M.shell || [], H = M.h || {};
    const c = await caches.open(SHELL);
    const olds = [];
    try{
      const pre = (/^(.*?-v)\d/.exec(SHELL) || [])[1];
      if(pre) for(const k of await caches.keys()) if(k !== SHELL && k.indexOf(pre) === 0) olds.push(await caches.open(k));
    }catch(_e){}
    const oldH = [];
    for(const oc of olds){ try{ const r = await oc.match("__shell-hash"); oldH.push(r ? await r.json() : {}); }catch(_e){ oldH.push({}); } }
    const slow = (() => { try{ const n = self.navigator && self.navigator.connection; return !!(n && (n.saveData || /(^|-)2g$/.test(n.effectiveType || ""))); }catch(_e){ return false; } })();
    let i = 0, again = 3;
    const unsure = [];   // 中身が 指紋と ちがった ファイル（次の 更新で かならず 取り直す）
    async function worker(){
      while(i < list.length){
        const f = list[i++];
        try{
          const u = new URL(f, ROOT).href;
          if(H[f]){
            let done = false;
            for(let k = 0; k < olds.length && !done; k++){
              if(oldH[k][f] === H[f]){ const hit = await olds[k].match(u); if(hit){ await c.put(u, hit); done = true; } }
            }
            if(done) continue;
          }
          let res = await fetch(u, {cache: "no-cache"});
          if(res && res.status === 200 && res.type === "basic"){
            // 公開の 直後は、配信の 控えが 少しの あいだ 古い ファイルを 返すことが ある（2026-12-26）。
            // そのまま「新しい版」として 覚えると、次に そのファイルが 変わるまで 古いまま 使い続けるので、指紋が ちがう ものは 覚えない。
            if(H[f] && !(await same(res, H[f]))){
              if(again > 0){
                again--;
                await new Promise((ok) => setTimeout(ok, 3000));
                const r2 = await fetch(u, {cache: "reload"}).catch(() => null);
                if(r2 && r2.status === 200 && r2.type === "basic") res = r2;
              }
              if(!(await same(res, H[f]))) unsure.push(f);
            }
            await c.put(u, res);
          }
        }catch(_e){}
      }
    }
    // データ節約モード・2G のときは、ひとつずつ（画面の読み込みをじゃましない）
    await Promise.all(slow ? [worker()] : [worker(), worker(), worker(), worker()]);
    const sure = Object.assign({}, H); for(const f of unsure) delete sure[f];
    try{ await c.put("__shell-hash", new Response(JSON.stringify(sure), {headers: {"Content-Type": "application/json"}})); }catch(_e){}
  }

  async function lookup(req, navigate){
    let hit = await caches.match(req);
    if(hit) return hit;
    const u = new URL(req.url);
    if(u.search){ hit = await caches.match(u.origin + u.pathname); if(hit) return hit; }
    if(/\/$/.test(u.pathname)){ hit = await caches.match(u.origin + u.pathname + "index.html"); if(hit) return hit; }
    if(navigate){ hit = await caches.match(new URL("index.html", ROOT).href); if(hit) return hit; }
    return null;
  }

  async function netFirst(req, navigate){
    const cached = await lookup(req, false);
    try{
      const p = fetch(req, {cache: "no-cache"});
      const res = cached ? await Promise.race([p, timeout(1500)]) : await p;
      if(res && res.status === 200 && res.type === "basic"){ const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }catch(err){
      if(cached) return cached;
      const hit = await lookup(req, navigate);
      if(hit) return hit;
      throw err;
    }
  }

  async function slice(hit, req){
    const buf = await hit.arrayBuffer(), size = buf.byteLength;
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
    let s = m && m[1] ? +m[1] : 0, e = m && m[2] ? +m[2] : size - 1;
    if(s >= size) return new Response("", {status: 416, headers: {"Content-Range": "bytes */" + size}});
    e = Math.min(e, size - 1);
    return new Response(buf.slice(s, e + 1), {status: 206, headers: {"Content-Type": hit.headers.get("Content-Type") || "audio/mpeg", "Content-Range": "bytes " + s + "-" + e + "/" + size, "Content-Length": String(e - s + 1), "Accept-Ranges": "bytes"}});
  }

  self.addEventListener("install", (event) => { if(opt.precache) event.waitUntil(precache()); });
  function audio(event){
    const req = event.request, url = new URL(req.url);
    event.respondWith((async () => {
      const hit = await caches.match(url.origin + url.pathname);
      if(hit) return req.headers.has("range") ? slice(hit, req) : hit;
      return fetch(req);
    })());
  }
  if(opt.owns){
    self.addEventListener("activate", (event) => {
      event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => opt.owns(k) && k !== SHELL).map((k) => caches.delete(k)));
        await self.clients.claim();
      })());
    });
  }
  self.addEventListener("message", (event) => { if(event.data && event.data.type === "SKIP_WAITING") self.skipWaiting(); });
  if(opt.fetch === false) return {audio, isAudio, lookup};
  self.addEventListener("fetch", (event) => {
    const req = event.request;
    if(req.method !== "GET") return;
    let url; try{ url = new URL(req.url); }catch(_e){ return; }
    if(url.origin !== self.location.origin) return;
    const p = url.pathname;
    if(isAudio(p)){ audio(event); return; }
    if(isImg(p)){
      event.respondWith((async () => {
        const hit = await caches.match(req);
        if(hit) return hit;
        const res = await fetch(req);
        return res;
      })());
      return;
    }
    if(req.headers.has("range")) return;
    if(opt.swr && req.mode !== "navigate" && /\.(js|css|json|webmanifest|txt|woff2?|ttf)$/i.test(p)){   // 控え先・裏で更新（2回目から速い）
      event.respondWith((async () => {
        const hit = await lookup(req, false);
        const upd = fetch(req, {cache: "no-cache"}).then((res) => { if(res && res.status === 200 && res.type === "basic"){ const cp = res.clone(); caches.open(SHELL).then((c) => c.put(req, cp)).catch(() => {}); } return res; });
        if(hit){ event.waitUntil(upd.catch(() => {})); return hit; }
        return upd;
      })());
      return;
    }
    event.respondWith(netFirst(req, req.mode === "navigate"));
  });
  return {audio, isAudio, lookup};
};
