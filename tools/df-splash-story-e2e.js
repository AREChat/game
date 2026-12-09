// バードスプラッシュ：20わの おはなしを ぜんぶ しらべる（2026-12-06）
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else { ng++; console.log("NG: " + m); } };
(async () => {
  const browser = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
  const ctx = await browser.newContext({viewport: {width: 800, height: 520}, serviceWorkers: "block"});
  await ctx.addInitScript(() => { try{ localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_age20", "1"); }catch(_e){} });
  const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(BASE + "/dream-frontier/index.html"); await page.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000});
  const R = await page.evaluate(async () => {
    const m = await import("/dream-frontier/js/df-x-splash.js"), st = await import("/dream-frontier/js/df-x-splash-story.js"), Z = m.sim(), out = {total: Z.total, st: {}, n: st.BSTORY_N};
    for(let n = 1; n <= 20; n++){
      const sch = m.scheduleFor(n); let t = 0, maxWait = 0, overl = 0, bad = 0, ends = 0, sumDur = 0;
      for(const e of sch){ if(!(e.dur > 0.3)) bad++; const st0 = Math.max(e.t, t); maxWait = Math.max(maxWait, st0 - e.t); t = st0 + e.dur + 0.15; sumDur += e.dur; }
      const files = []; for(const e of sch){ const r = await fetch("/dream-frontier/voice/spl_" + e.id + ".mp3"); files.push(r.status === 200); }
      out.st[n] = {hasA: sch.some((e) => e.id === "s" + String(n).padStart(2, "0") + "_A0"), has03: sch.some((e) => e.id === "03" || e.id === "04"), has32: sch.some((e) => e.id === "32"), k: sch.length, maxWait: +maxWait.toFixed(2), end: +t.toFixed(1), bad, files: files.filter((x) => !x).length, sumDur: +sumDur.toFixed(0), names: n === 4 ? "" : (st.BSTORY[n] || {}).names};
    }
    return out;
  });
  check(R.n === 20, "20わ");
  for(let n = 1; n <= 20; n++){ const s = R.st[n]; if(!s){ check(false, "はなし" + n); continue; }
    if(n !== 4){ check(s.hasA, "はなし" + n + " はじまりの かいわ（A）が ない"); check(!s.has03 && !s.has32, "はなし" + n + " フォロワーの せりふが のこっている"); } else check(s.has03, "はなし4 は これまでの 03");
    check(s.k >= 40, "はなし" + n + " せりふ " + s.k); check(s.files === 0, "はなし" + n + " 声ファイル ない " + s.files); check(s.bad === 0, "はなし" + n + " ながさ 0");
    check(s.maxWait <= 3.5, "はなし" + n + " 声の まち " + s.maxWait + "s"); check(s.end <= R.total + 1, "はなし" + n + " ライドの おわりを こえる " + s.end + "/" + R.total);
  }
  console.log("  " + Object.keys(R.st).map((n) => n + ":" + R.st[n].k + "本/まち" + R.st[n].maxWait + "/" + R.st[n].end + "s").join(" "));
  check(errs.length === 0, "エラー " + errs.join("|"));
  console.log("df-splash-story-e2e: OK " + ok + " / NG " + ng); await browser.close(); process.exit(ng ? 1 : 0);
})();
