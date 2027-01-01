// ===== そうさ：キーボード・マウス・タッチ =====
// 「マウスで見渡す」（⚙ の せってい）が オンの ときだけ、マウスの ドラッグで みまわす。オフ（はじめから）は ドラッグしても なにも おきない（クリックの 操作は そのまま）
export const mlookOn = () => !!(window.AREsettings && window.AREsettings.get().mlook === true);
export class Controls{
    constructor(canvas, root){
        this.k = {}; this.pressed = {}; this.lx = 0; this.ly = 0; this.canvas = canvas; this.locked = false; this.drag = null; this.stick = {x: 0, y: 0, id: null}; this.touchLook = null; this.touch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0; this.sens = 1;
        addEventListener("keydown", (e) => { if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; this.padLast = false; const c = e.code; if(!this.k[c]) this.pressed[c] = true; this.k[c] = true; if(/^(Arrow|Space|Tab)/.test(c)) e.preventDefault(); });
        addEventListener("keyup", (e) => { this.k[e.code] = false; });
        addEventListener("blur", () => this.releaseAll());
        document.addEventListener("visibilitychange", () => { if(document.hidden) this.releaseAll(); });
        addEventListener("pointerdown", () => { this.padLast = false; }, true);   // さいごに つかったのが コントローラーか どうか（まどで えらんでいる 枠を 出すか きめる）
        const lockOk = !!canvas.requestPointerLock;
        canvas.addEventListener("mousedown", (e) => { if(e.button !== 0) return; this.fireDown = true; this.pressed.Click = true; if(this.locked) this.pressed.LockClick = true;   /* 2027-01-02：マウスで見渡す（ロック中）の クリック。会話を 送るのに 使う */ const ml = mlookOn(); if(lockOk && ml && !this.touchOnly && !("ontouchstart" in window && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)){ try{ canvas.requestPointerLock(); }catch(_e){} } this.drag = ml ? {x: e.clientX, y: e.clientY} : null; });
        addEventListener("mouseup", () => { this.drag = null; this.fireDown = false; if(this._mb){ this.k[this._mb] = false; this._mb = null; }   /* 2027-01-01：画面の ボタンを マウスで おしたまま 外へ ずらして はなすと、「はしる」が おしっぱなしに なった */ });
        document.addEventListener("pointerlockchange", () => { this.locked = document.pointerLockElement === canvas; });
        addEventListener("mousemove", (e) => { const s = .0024 * this.sens; if(this.locked){ this.lx += e.movementX * s; this.ly += e.movementY * s; } else if(this.drag){ this.lx += (e.clientX - this.drag.x) * s * 1.2; this.ly += (e.clientY - this.drag.y) * s * 1.2; this.drag = {x: e.clientX, y: e.clientY}; } });
        // タッチ
        const stickEl = root.querySelector("#stick"), knob = root.querySelector("#knob");
        const onT = (e) => { for(const t of e.changedTouches){ if(t.target === stickEl || (stickEl && stickEl.contains(t.target))){ if(e.type === "touchstart") this.stick.id = t.identifier; } } };
        stickEl && stickEl.addEventListener("touchstart", (e) => { e.preventDefault(); for(const t of e.changedTouches){ this.stick.id = t.identifier; this.stickMove(t, stickEl, knob); } }, {passive: false});
        addEventListener("touchmove", (e) => { for(const t of e.changedTouches){ if(t.identifier === this.stick.id) this.stickMove(t, stickEl, knob); else if(this.touchLook && t.identifier === this.touchLook.id){ this.lx += (t.clientX - this.touchLook.x) * .006 * this.sens; this.ly += (t.clientY - this.touchLook.y) * .006 * this.sens; this.touchLook.x = t.clientX; this.touchLook.y = t.clientY; } } if(this.stick.id !== null || this.touchLook) e.preventDefault(); }, {passive: false});
        // 指を はなした とき。通知を 下ろす・電話・画面の はしの スワイプ などで 中断された ときは touchend で なく touchcancel に なる
        //  （2026-12-26：前は 中断されると スティックが たおれた まま 勝手に 歩き、見回しも できなくなった）
        const lift = (e) => { for(const t of e.changedTouches){ if(t.identifier === this.stick.id){ this.stick = {x: 0, y: 0, id: null}; if(knob) knob.style.transform = "translate(0,0)"; } if(this.touchLook && t.identifier === this.touchLook.id) this.touchLook = null; } };
        addEventListener("touchend", lift); addEventListener("touchcancel", lift);
        this.knobEl = knob;
        canvas.addEventListener("touchstart", (e) => { for(const t of e.changedTouches){ if(!this.touchLook){ this.touchLook = {id: t.identifier, x: t.clientX, y: t.clientY}; } } }, {passive: true});
        for(const b of root.querySelectorAll("[data-btn]")){ const n = b.dataset.btn; const dn = (e) => { e.preventDefault(); if(n === "exit"){ this.exitTap(); return; } this.pressed[n] = true; this.k[n] = true; }, up = (e) => { if(e.cancelable !== false) e.preventDefault(); this.k[n] = false; }; b.addEventListener("touchstart", dn, {passive: false}); b.addEventListener("touchend", up, {passive: false}); b.addEventListener("touchcancel", up); b.addEventListener("mousedown", (e) => { this._mb = n; dn(e); }); b.addEventListener("mouseup", up); }
    }
    // おしている もの（キー・スティック・見回しの 指・ドラッグ）を ぜんぶ はなす
    releaseAll(){ this.k = {}; this.stick = {x: 0, y: 0, id: null}; this.touchLook = null; this.drag = null; this.fireDown = false; if(this.knobEl) this.knobEl.style.transform = "translate(0,0)"; }
    // 「おりる」：1回（2回）で おりる。 すばやく 3回で、いまの 場面を むりょうで とばす（パソコンの Delete と おなじ）：2026-12-23
    exitTap(){
        const now = performance.now(); this._xn = now - (this._xt ?? -1e9) < 450 ? (this._xn || 0) + 1 : 1; this._xt = now; clearTimeout(this._xto);
        if(this._xn >= 3){ this._xn = 0; this._xt = -1e9; if(this.onTripleExit) this.onTripleExit(); return; }
        this._xto = setTimeout(() => { this._xn = 0; this.pressed.exit = true; }, 450);   // つづけて おされないか すこし まってから「おりる」
    }
    stickMove(t, el, knob){ const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (t.clientX - cx) / (r.width / 2), dy = (t.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if(l > 1){ dx /= l; dy /= l; } this.stick.x = dx; this.stick.y = dy; if(knob) knob.style.transform = "translate(" + dx * r.width * .3 + "px," + dy * r.height * .3 + "px)"; }
    read(dt){
        const k = this.k, P = this.pressed; const dz = (v) => Math.abs(v) < .15 ? 0 : v;
        // 向きを 回す 速さは 時間で そろえる（2027-01-01：まえは 1コマごとで、画面の 更新が 1秒144回の 端末では 2.4倍 速く、30回の 端末では 半分だった）。1秒60回のときは これまでと 同じ
        const fr = dt > 0 ? Math.min(3, dt * 60) : 1;
        let mx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + dz(this.stick.x), my = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - dz(this.stick.y);
        const ax = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), turn = window.__dfSteerArrows ? 0 : ax * .035 * fr;   // チーズいせき：← → は ハンドル（みまわしでは ない）
        const o = {ax: window.__dfSteerArrows ? ax : 0, mx: Math.max(-1, Math.min(1, mx)), my: Math.max(-1, Math.min(1, my)), lx: this.lx + turn, ly: this.ly, run: !!(k.ShiftLeft || k.ShiftRight || k.run), act: !!(P.KeyE || P.Space || P.Enter || P.act || (P.Click && this.wantClickAct)), act2: !!(P.KeyX || P.exit), esc: !!(P.Escape || P.KeyM || P.menu), looking: !!(this.locked || this.drag || this.touchLook), anyDown: !!(k.KeyE || k.Space || k.Enter || k.act || this.fireDown)};
        // ゲームパッド（Switch Proコン ほか）：左スティック／十字キー＝いどう　右スティック＝みまわし　A(右)＝はなす／のる　B＝はしる　X＝おりる　＋＝メニュー
        try{
            const pads = (navigator.getGamepads && navigator.getGamepads()) || []; const prev = this._gpPrev || {}; const cur = {};
            for(const gp of pads){
                if(!gp || !gp.connected) continue;
                const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes || [];
                const OK = 1, NO = 0;   // ニンテンドー配置が標準（Xbox・Steam配置は共通の「ボタン設定」で入れかえ）
                const gx = Math.abs(ax[0] || 0) > .18 ? ax[0] : 0, gy = Math.abs(ax[1] || 0) > .18 ? ax[1] : 0, rx = Math.abs(ax[2] || 0) > .2 ? ax[2] : 0, ry = Math.abs(ax[3] || 0) > .2 ? ax[3] : 0;
                o.mx = Math.max(-1, Math.min(1, o.mx + gx + (b(15) ? 1 : 0) - (b(14) ? 1 : 0)));
                o.my = Math.max(-1, Math.min(1, o.my - gy + (b(12) ? 1 : 0) - (b(13) ? 1 : 0)));
                o.lx += rx * .045 * fr; o.ly += ry * .03 * fr; if(ry) o.ry = ry * fr;
                if(gx || gy || rx || ry || gp.buttons.some((q) => q && q.pressed)) this.padLast = true;
                if(b(NO) || b(10)) o.run = true;
                cur.ok = cur.ok || b(OK); cur.no = cur.no || b(NO); cur.x = cur.x || b(3); cur.plus = cur.plus || b(9);
            }
            if(cur.ok && !prev.ok){ o.act = true; o.anyDown = true; }
            if(cur.ok) o.anyDown = true;
            if(cur.x && !prev.x) o.act2 = true;
            if(cur.plus && !prev.plus) o.esc = true;
            if(cur.no && !prev.no) o.back = true;   // B（下）：まどを とじる（歩いている ときは これまでどおり「はしる」）
            this._gpPrev = cur;
        }catch(_e){}
        o.pad = !!this.padLast; o.K = k; o.P = P; this.lx = 0; this.ly = 0; this.pressed = {}; return o;
    }
}
