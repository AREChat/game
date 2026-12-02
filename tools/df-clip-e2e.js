// 「柱・かべ・ものの なかを つきぬけて いないか」を ぜんぶの のりもので しらべる テスト（めのいち＝カメラの 位置が 立体の中に入ったら NG）。
//   cd game && python3 -m http.server 8098 &     BASE=http://localhost:8098 NODE_PATH=$(npm root -g) node tools/df-clip-e2e.js [のりものID ...]
//   MARGIN=0.25（カメラ周りの よゆう m）／ SHOW=12（NGの けいさい 数）／ BODY=1 で のりもの本体の まわり（まえ・よこ）も しらべる
// やりかた：ライドを 1/20びょうずつ すすめ、カメラの 位置（前の 位置との あいだも 0.2m ごとに）が、いまの ステージの 「_solid」レイヤーの
//   はこ・えんちゅう・たまの 内がわに（MARGIN ぶん ふくらませて）入って いないかを 見る。入った ところは「どの 立体か・いつ・どこで」を まとめて ほうこく。
"use strict";
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
const MARGIN = +(process.env.MARGIN || .25), SHOW = +(process.env.SHOW || 12), BODY = process.env.BODY === "1";
const want = process.argv.slice(2);
let ok = 0, ng = 0;
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { window.Audio = class { constructor(){ this.volume = 1; this.paused = true; this.currentTime = 0; } load(){} play(){ return Promise.resolve(); } pause(){} addEventListener(){} removeEventListener(){} }; try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html");
  await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(300);
  const ids = await page.evaluate(() => window.__df.att.filter((a) => a.kind !== "show" && a.kind !== "quest").map((a) => a.id));
  for(const id of ids){
    if(want.length && !want.includes(id)) continue;
    const r = await page.evaluate(async ({id, MARGIN, BODY}) => {
      const G = window.__df.game, a = window.__df.att.find((x) => x.id === id), W = window.__df.world;
      const {M4} = await import("/dream-frontier/js/gl.js"), ST = await import("/dream-frontier/js/df-stages.js");
      G.sv.coins = 99999; G.mode = "walk"; G.ride = null; G._noQueue = true; G._noBoard = true;
      const INP = {mx: 0, my: 0, lx: 0, ly: 0, act: false, act2: false, esc: false, run: false};
      G.board(a); if(G.mode !== "ride") return {err: "のれなかった"};
      const stage = G.stageName && G.stageName(), ids = stage ? (ST.STAGE_LAYERS[stage] || []).filter((x) => /_solid$/.test(x)) : ["solid"];
      // 立体の リスト（ワールドざひょうの はこ＋ ローカルへ もどす 行列）
      const P = [];
      for(const l of W.layers){ if(!ids.includes(l.id)) continue;
        l.prims.forEach((p, i) => {
          if(p.t !== "b" && p.t !== "c" && p.t !== "s") return;
          let m = M4.T(p.x || 0, p.y || 0, p.z || 0); if(p.ry) m = M4.mul(m, M4.RY(p.ry)); if(p.rx) m = M4.mul(m, M4.RX(p.rx)); if(p.rz) m = M4.mul(m, M4.RZ(p.rz));
          let lo, hi;
          if(p.t === "b"){ lo = [-p.w / 2, 0, -p.d / 2]; hi = [p.w / 2, p.h, p.d / 2]; }
          else if(p.t === "c"){ const r = Math.max(p.rt || 0, p.rb === undefined ? p.rt : p.rb); if(r <= 0 || !(p.h > 0)) return; lo = [-r, 0, -r]; hi = [r, p.h, r]; }
          else { const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1; lo = [-p.r * sx, -p.r * sy, -p.r * sz]; hi = [p.r * sx, p.r * sy, p.r * sz]; }
          let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
          for(let k = 0; k < 8; k++){ const q = [k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2]];
            const X = m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12], Y = m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13], Z = m[2] * q[0] + m[6] * q[1] + m[10] * q[2] + m[14];
            x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); }
          const th = p.t === "b" ? Math.min(p.w, p.h, p.d) : p.t === "c" ? Math.min(2 * Math.max(p.rt || 0, p.rb || 0), p.h) : 2 * p.r;   // うすい もの（板・ひも）は よゆうを ちいさく
          P.push({l: l.id, i, p, m, mg: Math.min(MARGIN, th * .5 + .02), x0, y0, z0, x1, y1, z1});
        }); }
      const inside = (q, x, y, z, mg) => {
        const p = q.p, m = q.m, dx = x - m[12], dy = y - m[13], dz = z - m[14];
        const lx = m[0] * dx + m[1] * dy + m[2] * dz, ly = m[4] * dx + m[5] * dy + m[6] * dz, lz = m[8] * dx + m[9] * dy + m[10] * dz;   // 回転の ぎゃく（直交）
        if(p.t === "b") return Math.abs(lx) < p.w / 2 + mg && ly > -mg && ly < p.h + mg && Math.abs(lz) < p.d / 2 + mg;
        if(p.t === "c"){ if(ly < -mg || ly > p.h + mg) return false; const rb = p.rb === undefined ? p.rt : p.rb, t = Math.max(0, Math.min(1, ly / p.h)), r = rb + ((p.rt || 0) - rb) * t; return Math.hypot(lx, lz) < r + mg; }
        const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1; return Math.pow(lx / (p.r * sx + mg), 2) + Math.pow(ly / (p.r * sy + mg), 2) + Math.pow(lz / (p.r * sz + mg), 2) < 1;
      };
      const depth = (q, x, y, z) => {   // たて・よこ・おくゆき の いちばん あさい ほうの ふかさ（マイナス＝そとがわ）
        const p = q.p, m = q.m, dx = x - m[12], dy = y - m[13], dz = z - m[14];
        const lx = m[0] * dx + m[1] * dy + m[2] * dz, ly = m[4] * dx + m[5] * dy + m[6] * dz, lz = m[8] * dx + m[9] * dy + m[10] * dz;
        if(p.t === "b") return Math.min(p.w / 2 - Math.abs(lx), ly, p.h - ly, p.d / 2 - Math.abs(lz));
        if(p.t === "c"){ const rb = p.rb === undefined ? p.rt : p.rb, t = Math.max(0, Math.min(1, ly / p.h)), r = rb + ((p.rt || 0) - rb) * t; return Math.min(r - Math.hypot(lx, lz), ly, p.h - ly); }
        return Math.min(p.r * (p.sx || 1), p.r * (p.sy || 1), p.r * (p.sz || 1)) - Math.hypot(lx, ly, lz);
      };
      const hits = new Map(), out = {stage: stage || "(こうえん)", n: P.length, steps: 0, dur: 0};
      // うごく もの（G.dyn の モデル）も しらべる：モデルごとの 立体の リスト（ローカルざひょう）。rx/rz の ある もの（かいてんする もの）は とばす
      const MP = {}; const mprims = (name) => { if(MP[name] !== undefined) return MP[name]; const md = W.models[name]; if(!md || !md.prims){ MP[name] = null; return null; }
        const L = []; let rr = 0; for(const p of md.prims){ if(p.t !== "b" && p.t !== "c" && p.t !== "s") continue;
          let m = M4.T(p.x || 0, p.y || 0, p.z || 0); if(p.ry) m = M4.mul(m, M4.RY(p.ry)); if(p.rx) m = M4.mul(m, M4.RX(p.rx)); if(p.rz) m = M4.mul(m, M4.RZ(p.rz));
          const ext = p.t === "b" ? Math.hypot(p.w, p.h, p.d) : p.t === "c" ? Math.hypot(Math.max(p.rt || 0, p.rb || 0) * 2, p.h) : p.r * 2 * Math.max(p.sx || 1, p.sy || 1, p.sz || 1);
          rr = Math.max(rr, Math.hypot(m[12], m[13], m[14]) + ext); L.push({p, m, mg: .2}); }
        return (MP[name] = {L, rr}); };
      const dynHits = new Map(); let nSteps = 0;
      const probeDyn = (D, e, t) => { nSteps++;
        for(const d of D){ if(!d.m || d.rx || d.rz) continue; const md = mprims(d.m); if(!md) continue; const sc = Math.max(d.sx || d.s || 1, d.sy || 1, d.sz || 1) || 1;
          if(Math.hypot(e[0] - d.x, e[1] - (d.y || 0), e[2] - d.z) > md.rr * sc + 1) continue;
          const sx = d.sx || (typeof d.s === "number" ? d.s : 1), sy = d.sy || (typeof d.s === "number" ? d.s : 1), sz = d.sz || (typeof d.s === "number" ? d.s : 1), c = Math.cos(d.yaw || 0), sn = Math.sin(d.yaw || 0);
          const dx = e[0] - d.x, dy = e[1] - (d.y || 0), dz = e[2] - d.z, lx = (c * dx - sn * dz) / sx, lz = (sn * dx + c * dz) / sz, ly = dy / sy;   // RY の ぎゃく（M4.RY: x'=c·x+s·z, z'=-s·x+c·z）
          for(const q of md.L){ if(inside(q, lx, ly, lz, q.mg / Math.min(sx, sy, sz))){ const key = d.m, h = dynHits.get(key); if(h){ h.t1 = t; h.n++; } else dynHits.set(key, {m: d.m, t0: t, t1: t, n: 1, at: [e[0], e[1], e[2]].map((v) => +v.toFixed(1)), pr: JSON.stringify(q.p).slice(0, 110), item: JSON.stringify(d).slice(0, 130)}); break; } } } };
      let prev = null; const t0 = G.t;
      const probe = (x, y, z, t, tag) => {
        for(const q of P){ if(x < q.x0 - q.mg || x > q.x1 + q.mg || y < q.y0 - q.mg || y > q.y1 + q.mg || z < q.z0 - q.mg || z > q.z1 + q.mg) continue;
          if(!inside(q, x, y, z, q.mg)) continue; const key = q.l + "#" + q.i + tag, h = hits.get(key);
          const dp = depth(q, x, y, z); if(h){ h.t1 = t; h.n++; if(dp > h.dp) h.dp = dp; } else hits.set(key, {l: q.l, i: q.i, tag, t0: t, t1: t, n: 1, dp, at: [x, y, z].map((v) => +v.toFixed(1)), pr: JSON.stringify(Object.fromEntries(Object.entries(q.p).map(([k, v]) => [k, typeof v === "number" ? +v.toFixed(2) : v]))) }); }
      };
      while(G.mode === "ride" && out.steps < 24000){
        G.update(.05, INP); out.steps++; if(G.mode !== "ride") break;
        let cam; try{ cam = G.camera(); }catch(_e){ continue; } const e = cam && cam.eye; if(!e) continue; const t = G.t - t0;
        try{ probeDyn(G.dyn(G.t), e, t); }catch(_e){}
        const pts = [[e[0], e[1], e[2], ""]];
        if(BODY && cam.yaw !== undefined){ const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); for(const [f, sd, dy] of [[1.6, 0, -.8], [-1.6, 0, -.8], [0, .9, -.8], [0, -.9, -.8]]) pts.push([e[0] + s * f + c * sd, e[1] + dy, e[2] + c * f - s * sd, "@body"]); }
        for(let k = 0; k < pts.length; k++){ const pt = pts[k];
          if(prev && prev[k] && Math.hypot(pt[0] - prev[k][0], pt[1] - prev[k][1], pt[2] - prev[k][2]) < 40){ const d = Math.hypot(pt[0] - prev[k][0], pt[1] - prev[k][1], pt[2] - prev[k][2]), n = Math.max(1, Math.ceil(d / .2));
            for(let j = 1; j < n; j++){ const u = j / n; probe(prev[k][0] + (pt[0] - prev[k][0]) * u, prev[k][1] + (pt[1] - prev[k][1]) * u, prev[k][2] + (pt[2] - prev[k][2]) * u, t - .05 * (1 - u), pt[3]); } }
          probe(pt[0], pt[1], pt[2], t, pt[3]); }
        prev = pts;
      }
      out.dur = +(G.t - t0).toFixed(1); out.ended = G.mode !== "ride";
      out.dyn = [...dynHits.values()].map((h) => Object.assign(h, {frac: +(h.n / Math.max(1, nSteps)).toFixed(2)})); out.hits = [...hits.values()].sort((A, B) => A.t0 - B.t0);
      if(G.mode === "ride" && G.endRide) G.endRide(false, false);
      return out;
    }, {id, MARGIN, BODY});
    if(r.err){ console.log("NG: [" + id + "] " + r.err); ng++; continue; }
    const OKRE = new RegExp(process.env.DYN_OK || "ring|station|paw|plank|^ch_(boy|girl)|dart|fan$|^(giraffe|elephant|fluffy|lion|ghost|starkid)$|^gh_|^cs[0-9]_", "i");   // わざと くぐる／あたる もの（わっか・ステーション・ネコの て・おちる いた・ともだち）は NG に しない
    const dynAll = r.dyn || [], dynVeh = dynAll.filter((h) => h.frac > .5), dynOk = dynAll.filter((h) => h.frac <= .5 && OKRE.test(h.m)), dynNg = dynAll.filter((h) => h.frac <= .5 && !OKRE.test(h.m));   // ずっと めりこんでいる ものは「じぶんの のりもの」とみなす
    const body = r.hits.filter((h) => h.tag), eyeH = r.hits.filter((h) => !h.tag);
    if(eyeH.length === 0 && body.length === 0 && dynNg.length === 0) ok++; else ng++;
    console.log((eyeH.length || body.length || dynNg.length ? "NG" : "OK") + ": [" + id + "] stage=" + r.stage + " 立体 " + r.n + " ／ " + r.dur + "びょう ／ 目が めりこみ " + eyeH.length + "ヶ所／ うごくもの " + dynNg.length + (dynOk.length ? "（わざと: " + dynOk.map((h) => h.m).join(",") + "）" : "") + (dynVeh.length ? "（のりもの: " + dynVeh.map((h) => h.m).join(",") + "）" : "") + (BODY ? "／ 本体 " + body.length : "") + (r.ended ? "" : " ／（おわらず）"));
    for(const h of r.hits.slice(0, SHOW)) console.log("    " + h.t0.toFixed(1) + "–" + h.t1.toFixed(1) + "s " + h.l + "#" + h.i + (h.tag || "") + " ふかさ" + h.dp.toFixed(2) + " ×" + h.n + " at " + h.at.join(",") + " " + h.pr);
    for(const h of dynNg.slice(0, SHOW)) console.log("    [dyn] " + h.t0.toFixed(1) + "–" + h.t1.toFixed(1) + "s " + h.m + " ×" + h.n + " at " + h.at.join(",") + " " + h.pr + " " + h.item);
    if(r.hits.length > SHOW) console.log("    …ほか " + (r.hits.length - SHOW) + " ヶ所");
  }
  if(errs.length){ ng++; console.log("NG: JSエラー", errs.slice(0, 3)); }
  console.log(ng ? "NG " + ng + " ／ OK " + ok : "OK（" + ok + " ライド）");
  await browser.close(); process.exit(ng ? 1 : 0);
})();
