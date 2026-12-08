// 音量は つねに 最大：どの ゲームにも 音量を さげる ボタン・スライダーが ない／ほぞんされた 小さい 値でも 最大／BGMの パネルは 出ない
const {chromium} = require("playwright");
const BASE = process.env.BASE || "http://localhost:8098";
let ok = 0, ng = 0; const check = (c, m) => { if(c) ok++; else { ng++; console.log("NG", m); } };
(async () => {
  const browser = await chromium.launch({args: ["--autoplay-policy=no-user-gesture-required", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]});
  const ctx = await browser.newContext({viewport: {width: 420, height: 800}, serviceWorkers: "block"});
  // 前の 版で 小さく していた 人の 保存データを まねる
  await ctx.addInitScript(() => { try{
    localStorage.setItem("are_common", JSON.stringify({vol: 0, mute: false}));
    localStorage.setItem("are_gtips_off", "1"); localStorage.setItem("are_bgm_vol", "0.1"); localStorage.setItem("gfx_vol", "0.1");
    localStorage.setItem("areq4_snd", JSON.stringify({on: true, vol: 0.1}));
    localStorage.setItem("areq2_cfg", JSON.stringify({bgmVol: 0.25, seVol: 0.3, vmax: 1}));
  }catch(_e){} });
  const errs = [];
  async function open(path, wait){ const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(path + " " + e)); await p.goto(BASE + path); await p.waitForTimeout(wait || 1500); return p; }

  // 共通せってい
  let p = await open("/game6/index.html");
  await p.click("#areGear"); await p.waitForTimeout(300);
  check((await p.locator("#arePanel [data-k=vol]").count()) === 0, "共通せってい：音量ボタンが ない");
  check((await p.locator("#arePanel").innerText()).indexOf("音の大きさ") < 0, "共通せってい：「音の大きさ」の ことばが ない");
  check((await p.locator("#areBgmBtn").count()) === 0, "BGM ボタンが ない");
  await p.close();

  // ドリーム・フロンティア：メニューに スライダーが ない／音量は 最大
  p = await open("/dream-frontier/index.html", 500);
  try{ await p.waitForFunction(() => window.__dfBoot === "ready", null, {timeout: 90000}); }catch(_e){}
  const dfv = await p.evaluate(async () => { const m = await import("./js/audio.js"); const Snd = m.Snd || m.default || m; m.Snd && m.Snd.setVol && m.Snd.setVol(0.1); return {bgm: (m.Snd || Snd).getVol(), se: (m.Snd || Snd).getSeVol()}; });
  check(dfv.bgm === 1 && dfv.se === 1, "ドリーム・フロンティア：音量は 最大（さげようとしても 1）：" + JSON.stringify(dfv));
  const mn = await p.evaluate(() => { const ranges = document.querySelectorAll("input[type=range]").length; return ranges; });
  check(mn === 0, "ドリーム・フロンティア：画面に スライダーが ない：" + mn);
  await p.close();

  // 各ゲームの 画面に 音量の スライダーが ない
  for(const [path, ids] of [["/game9/index.html", ["volBgm", "volSe"]], ["/game4/card/index.html", ["sndVol"]]]){
    p = await open(path);
    for(const id of ids) check((await p.locator("#" + id).count()) === 0, path + "：#" + id + " が ない");
    await p.close();
  }
  // ARE QUEST（game）：せってい画面
  p = await open("/game/index.html", 2500);
  const gs = await p.evaluate(() => { try{ return typeof tqBgmVol === "function" ? tqBgmVol() : "nofn"; }catch(_e){ return "err"; } });
  check(gs === 1 || gs === "nofn", "ARE QUEST：BGM の 音量は 1：" + gs);
  await p.close();
  // リズム：せってい項目に 音量が ない（ファイルの 中身で かくにん）
  const fs = require("fs"); const sets = fs.readFileSync(__dirname + "/../game15/js/pk-set.js", "utf8");
  check(!/k: "vMaster", type: "range"|k: "vMusic", type: "range"|k: "vSe", type: "range"/.test(sets), "リズム：音量スライダーの 項目が ない");
  const q2 = fs.readFileSync(__dirname + "/../game2/quest2/js/main.js", "utf8"), q3 = fs.readFileSync(__dirname + "/../game2/quest3/js/main.js", "utf8");
  check(!/おおきさ/.test(q2) && !/おおきさ/.test(q3), "ARE QUEST 2・3：おおきさ の 項目が ない");
  const real = errs.filter((e) => !/ResizeObserver|Failed to fetch|NotAllowedError|WebGL|net::/.test(e));
  check(real.length === 0, "pageerror：" + real.slice(0, 3).join(" / "));
  await browser.close();
  console.log(ng ? ("NG " + ng + " 件 ／ OK " + ok) : ("OK（" + ok + "）"));
  process.exit(ng ? 1 : 0);
})().catch((e) => { console.log("EXC", e); process.exit(2); });
