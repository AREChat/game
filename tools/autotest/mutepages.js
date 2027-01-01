// node tools/autotest/mutepages.js : 共通の 設定（⚙・音を消す）を 使う 全部の ページを 開き、⚙ の「音を消す」を 押して 戻して、エラーが 出ないか。ENV: PORT（8098）
const {chromium} = require('playwright');
const PAGES = 'index.html help.html guide/index.html genre/index.html download/index.html game/index.html game2/index.html game2/quest2/index.html game2/quest2/manual.html game2/quest3/index.html game4/index.html game4/starweaver/index.html game4/card/index.html game5/index.html game5/play/index.html game5/blocks/index.html game6/index.html game7/index.html game8/index.html game9/index.html game10/index.html game11/index.html game11/rules.html game11/words.html game12/index.html game13/index.html game14/index.html game15/index.html game16/index.html game17/index.html dream-frontier/index.html'.split(' ');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']}); let ng = 0, tg = 0;
  for(const path of PAGES){
    const cx = await b.newContext({viewport: {width: 900, height: 600}, serviceWorkers: 'block'}); const p = await cx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).split('\n')[0].slice(0, 160))); p.on('dialog', (d) => d.dismiss().catch(() => {}));
    await p.addInitScript(() => { try{ localStorage.setItem('are_gtips_off', '1'); localStorage.setItem('are_age20', '1'); }catch(_e){} });
    await p.goto('http://localhost:' + (process.env.PORT || 8098) + '/' + path, {timeout: 60000}).catch((e) => errs.push('goto ' + String(e).slice(0, 80)));
    const has = await p.waitForFunction(() => window.AREsettings && document.getElementById('areGear'), null, {timeout: 12000}).then(() => true, () => false);
    await p.mouse.click(5, 300).catch(() => {}); await p.waitForTimeout(500);
    let st = 'ギアなし';
    if(has){
      const flip = async () => { await p.evaluate(() => document.getElementById('areGear').click()); await p.waitForTimeout(200); const ok = await p.evaluate(() => { const e = document.querySelector('#arePanel [data-k="mute"], #arePanel [data-t="mute"]'); if(e){ e.click(); return true; } return false; }); await p.evaluate(() => { const g = document.getElementById('areGear'); if(g && document.getElementById('arePanel')) g.click(); }); await p.waitForTimeout(400); return {ok, mute: await p.evaluate(() => !!window.AREsettings.get().mute)}; };
      const a = await flip(), c = await flip(); st = a.ok && a.mute && c.ok && !c.mute ? 'OK' : 'NG ' + JSON.stringify([a, c]); if(st === 'OK') tg++;
    }
    if(errs.length || /^NG/.test(st)) ng++;
    console.log(path.padEnd(30), st, errs.length ? 'ERR ' + errs.slice(0, 3).join(' | ') : '');
    await cx.close();
  }
  console.log('切りかえ OK', tg, '/', PAGES.length, ' 問題', ng); await b.close();
})();
