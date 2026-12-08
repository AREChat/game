# 開発者ツールを開いたら ウイルス画面へ飛ぶ（game / learnlab124 共通のテスト）
# 使い方: python3 tools/devwatch_e2e.py http://localhost:8098 /index.html
import sys, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1].rstrip("/"); PAGE = sys.argv[2] if len(sys.argv) > 2 else "/index.html"
res = []
def check(n, ok, note=""):
    res.append(bool(ok)); print(("OK  " if ok else "NG  ") + n + ((" : " + str(note)) if note else ""))
def virus(pg): return "virus-dev.html" in pg.url
def wait_v(pg, s):
    t = time.time()
    while time.time() - t < s:
        if virus(pg): return True
        pg.wait_for_timeout(150)
    return virus(pg)
def mk(p, w=1000, h=700, touch=False, neutral=True, init=""):
    b = p.chromium.launch(); c = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch)
    c.add_init_script("try{localStorage.setItem('are_gtips_off','1');localStorage.setItem('are_install_taps','3')}catch(e){}")
    if neutral: c.add_init_script("console.debug=function(){}")
    if init: c.add_init_script(init)
    return b, c, c.new_page()
with sync_playwright() as p:
    b, c, pg = mk(p); pg.goto(BASE + PAGE); pg.wait_for_timeout(3500)
    check("1 ふだんは 飛ばない", not virus(pg), pg.url)
    pg.keyboard.press("F12"); check("2 F12 で 飛ぶ", wait_v(pg, 3), pg.url); b.close()
    b, c, pg = mk(p, init="try{localStorage.setItem('are_dev_exempt','1')}catch(e){}"); pg.goto(BASE + PAGE); pg.wait_for_timeout(2500); pg.keyboard.press("F12"); pg.wait_for_timeout(1200)
    check("3 管理者・家族は 飛ばない", not virus(pg)); b.close()
    b, c, pg = mk(p); pg.goto(BASE + PAGE); pg.wait_for_timeout(3000)
    cdp = c.new_cdp_session(pg)
    def pz(_e):
        time.sleep(0.35)
        try: cdp.send("Debugger.resume")
        except Exception: pass
    cdp.on("Debugger.paused", pz); cdp.send("Debugger.enable")
    check("4 デバッガ停止で 飛ぶ", wait_v(pg, 8), pg.url); b.close()
    b, c, pg = mk(p, neutral=False); cdp = c.new_cdp_session(pg)
    cdp.on("Debugger.paused", lambda e: cdp.send("Debugger.resume"))
    def oc(e):
        for a in e.get("args", []):
            o = a.get("objectId")
            if o:
                try: cdp.send("Runtime.callFunctionOn", {"objectId": o, "functionDeclaration": "function(){try{return String(this.stack)+String(this.id)}catch(e){return ''}}"})
                except Exception: pass
    cdp.on("Runtime.consoleAPICalled", oc); cdp.send("Runtime.enable"); cdp.send("Debugger.enable"); pg.goto(BASE + PAGE, wait_until="commit")
    check("5 コンソールのおとりで 飛ぶ", wait_v(pg, 9), pg.url); b.close()
    b, c, pg = mk(p, init="Object.defineProperty(window,'outerWidth',{get(){return window.innerWidth+420}});Object.defineProperty(window,'outerHeight',{get(){return window.innerHeight+90}})"); pg.goto(BASE + PAGE)
    check("6 横にひらいた大きさで 飛ぶ", wait_v(pg, 8), pg.url); b.close()
    b, c, pg = mk(p, init="window.__ex=16;Object.defineProperty(window,'outerWidth',{get(){return 1000}});Object.defineProperty(window,'innerWidth',{get(){return 1000-window.__ex}});Object.defineProperty(window,'outerHeight',{get(){return 790}});Object.defineProperty(window,'innerHeight',{get(){return 700}})"); pg.goto(BASE + PAGE); pg.wait_for_timeout(3000)
    ok1 = not virus(pg); pg.evaluate("window.__ex=256")
    check("7 あとから ひらいた分（250px）で 飛ぶ", ok1 and wait_v(pg, 6), pg.url); b.close()
    b, c, pg = mk(p, init="window.__z=1;Object.defineProperty(window,'outerWidth',{get(){return 1000}});Object.defineProperty(window,'outerHeight',{get(){return 790}});Object.defineProperty(window,'innerWidth',{get(){return 1000/window.__z}});Object.defineProperty(window,'innerHeight',{get(){return 700/window.__z}})"); pg.goto(BASE + PAGE); pg.wait_for_timeout(2500); pg.evaluate("window.__z=1.5"); pg.wait_for_timeout(3500)
    check("8 ブラウザの拡大では 飛ばない", not virus(pg), pg.url); b.close()
    b, c, pg = mk(p, 390, 700, True, init="Object.defineProperty(window,'outerWidth',{get(){return window.innerWidth+420}})"); pg.goto(BASE + PAGE); pg.wait_for_timeout(4000)
    check("9 スマホは 大きさだけでは 飛ばない", not virus(pg), pg.url)
    pg.evaluate("document.body.appendChild(Object.assign(document.createElement('div'),{id:'eruda'}))"); check("10 スマホ用の道具（eruda）で 飛ぶ", wait_v(pg, 5), pg.url); b.close()
    b, c, pg = mk(p); pg.goto(BASE + PAGE); pg.wait_for_timeout(3000)
    pg.evaluate("window.__r=0;try{Object.defineProperty(Location.prototype,'replace',{value:function(){window.__r++},configurable:true})}catch(e){}"); pg.keyboard.press("F12")
    check("11 location.replace を止められても 予備で 飛ぶ", wait_v(pg, 5), pg.url); b.close()
print(sum(res), "/", len(res)); sys.exit(0 if all(res) else 1)
