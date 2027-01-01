// node tools/autotest/mutechk.js : ⚙ の「音を消す」を オンに すると、効果音（プログラムで 鳴らす 音）も 本当に 出なく なるか。
//   スピーカーへ 出る 直前の 音の 大きさを はかる。はじめから オン／遊びながら オン／また オフ の 3とおり。iPhone の まねも する。ENV: PORT（8098）
const {chromium} = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required']}); let ng = 0;
  const spy = () => {
    const oc = AudioNode.prototype.connect; window.__an = [];
    AudioNode.prototype.connect = function(t, ...r){ const out = oc.call(this, t, ...r); try{ if(t instanceof AudioDestinationNode){ const c = this.context; if(!c.__spy){ c.__spy = c.createAnalyser(); c.__spy.fftSize = 2048; window.__an.push(c.__spy); } oc.call(this, c.__spy); } }catch(_e){} return out; };
    const op = HTMLMediaElement.prototype.play; window.__media = new Set(); HTMLMediaElement.prototype.play = function(){ window.__media.add(this); return op.apply(this, arguments); };
    window.__mediaState = () => [...window.__media].filter((m) => !m.paused).map((m) => ({src: (m.currentSrc || m.src || '').split('/').pop().slice(0, 30), muted: m.muted, vol: +m.volume.toFixed(2)}));
    window.__peak = async (fn) => { let mx = 0; const d = new Float32Array(2048); const t0 = performance.now(); fn(); while(performance.now() - t0 < 900){ for(const a of window.__an){ a.getFloatTimeDomainData(d); for(const v of d) mx = Math.max(mx, Math.abs(v)); } await new Promise((r) => setTimeout(r, 25)); } return +mx.toFixed(3); };
  };
  const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
  for(const [dev, opt] of [['パソコン', {viewport: {width: 640, height: 360}}], ['iPhoneのまね', {viewport: {width: 844, height: 390}, userAgent: ua, hasTouch: true}]]){
    for(const startMuted of [true, false]){
      const cx = await b.newContext(opt); const p = await cx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
      await p.addInitScript(spy); if(startMuted) await p.addInitScript(() => { localStorage.setItem('are_settings', JSON.stringify({mute: true, dv: 1, wake: true, brk: 1})); });
      await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/dream-frontier/index.html');
      await p.waitForFunction(() => { const s = document.getElementById('startBtn'); return s && s.style.display === 'inline-block' && s.onclick; }, null, {timeout: 90000}); await p.waitForTimeout(1500);
      await p.evaluate(() => { const t = document.querySelector('#areTips .ok'); if(t) t.click(); }); await p.click('#startBtn'); await p.waitForFunction(() => window.__dfStarted, null, {timeout: 30000});
      await p.waitForFunction(() => window.AREsettings, null, {timeout: 15000}).catch(() => {}); await p.waitForTimeout(2500);
      const se = () => p.evaluate(async () => { const g = window.__df.game; const r = []; for(const n of ['bell', 'coin', 'stamp']) r.push(await window.__peak(() => g.sfx(n))); return Math.max(...r); });
      const toggle = async () => { await p.click('#areGear'); await p.waitForTimeout(200); const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('#arePanel button')].find((x) => /音を消す/.test((x.closest('div') || x).textContent) && x.dataset && /mute/.test(x.outerHTML)) || document.querySelector('#arePanel [data-k="mute"], #arePanel [data-t="mute"]'); if(b){ b.click(); return true; } return document.getElementById('arePanel') ? document.getElementById('arePanel').innerHTML.slice(0, 1500) : false; }); await p.click('#areGear').catch(() => {}); await p.waitForTimeout(400); return ok; };
      const st = await p.evaluate(() => ({mute: !!(window.AREsettings && window.AREsettings.get().mute), ctx: window.__an.length}));
      const chk = (label, v, wantSound) => { const ok = wantSound ? v > .01 : v < .002; if(!ok) ng++; console.log(dev, label, ok ? 'OK' : 'NG', '音の大きさ', v, wantSound ? '（鳴るはず）' : '（消えるはず）'); };
      console.log(dev, JSON.stringify(st));
      const media = async (label, wantMuted) => { await p.waitForTimeout(1200); const m = await p.evaluate(() => window.__mediaState()); const bad = m.filter((x) => x.muted !== wantMuted); if(!m.length) console.log(dev, label, '鳴っている曲ファイルなし'); else { if(bad.length) ng++; console.log(dev, label, bad.length ? 'NG' : 'OK', '曲ファイル', JSON.stringify(m)); } };
      if(startMuted){ await media('はじめから 消す：曲', true); chk('はじめから 音を消す', await se(), false); const t = await toggle(); if(t !== true) console.log('切りかえ失敗', t); chk('そのあと オフに 戻す', await se(), true); await media('戻したあとの曲', false); }
      else { chk('ふつう', await se(), true); const t = await toggle(); if(t !== true) console.log('切りかえ失敗', t); chk('遊びながら 音を消す', await se(), false); await media('遊びながら 消した曲', true); }
      if(errs.length){ ng++; console.log('ERR', errs.slice(0, 3).join(' | ')); }
      await cx.close();
    }
  }
  console.log('NG', ng); await b.close();
})();
