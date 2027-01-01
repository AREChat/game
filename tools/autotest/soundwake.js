// node tools/autotest/soundwake.js : 電話などの 割り込みで 音の しくみ（AudioContext）が 止まった ままに なっても、
//   次の 操作（タップ・クリック・キー）や 画面に もどった ときに、もう一度 動き出すか（OK / NG）。
//   iPhone の 止まり方（state が "interrupted"）は まねして 調べる。実機の 確認の 代わりには ならない。
const {chromium} = require('playwright');
const PORT = process.env.PORT || 8098;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']});
  const p = await (await b.newContext({viewport: {width: 640, height: 360}, serviceWorkers: 'block'})).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.addInitScript(() => {
    const C = window.AudioContext; window.__acs = [];
    window.AudioContext = class extends C{ constructor(...a){ super(...a); window.__acs.push(this); } };
  });
  await p.goto(`http://localhost:${PORT}/dream-frontier/index.html`); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('startBtn').click());
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || l.classList.contains('off'); }, null, {timeout: 60000}).catch(() => {});
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const t = document.getElementById('areTips'); if(t){ const ok = t.querySelector('.ok'); if(ok) ok.click(); t.remove(); } });   // 案内は「わかった」を 押してから 消す（消すだけだと キーが 止められた ままに なる）
  const states = () => p.evaluate(() => window.__acs.map((c) => c.state).join(','));
  console.log('はじめ', await states(), '（ゲームの 音:', await p.evaluate(() => window.__dfAudioDbg && window.__dfAudioDbg().state), '）');
  let ng = 0;
  // 割り込みを まねる：ゲームの 音の しくみを 止め、state を "interrupted" に 見せる（resume されたら 本当の 値に もどる）
  const cut = (fake) => p.evaluate(async (fake) => {
    for(const c of window.__acs){ await c.suspend(); if(fake){ const orig = c.resume.bind(c); Object.defineProperty(c, 'state', {configurable: true, get: () => 'interrupted'}); c.resume = () => { delete c.state; c.resume = orig; return orig(); }; } }
  }, fake);
  const game = () => p.evaluate(() => window.__dfAudioDbg().state);
  for(const fake of [false, true]){
    for(const [name, act] of [
      ['クリック', () => p.mouse.click(320, 180)],
      ['キー', () => p.keyboard.press('KeyW')],
      ['画面に もどる', () => p.evaluate(() => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => true}); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', {configurable: true, get: () => false}); document.dispatchEvent(new Event('visibilitychange')); })]
    ]){
      await cut(fake); const before = await game(); await act(); await p.waitForTimeout(700); const after = await game();
      const ok = after === 'running'; if(!ok) ng++;
      console.log(`${ok ? 'OK' : 'NG'}  ${fake ? 'interrupted' : 'suspended  '} → ${name}: ${before} → ${after}`);
    }
  }
  if(errs.length) console.log('PAGEERR', errs.slice(0, 3).join(' | '));
  console.log(ng || errs.length ? `NG ${ng}` : 'すべて OK');
  await b.close();
})();
