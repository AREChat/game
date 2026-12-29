// ===== ものがたりの 4D ライド（明示・危機一髪）の しくみ =====
//  AI学園（df-x-aigaku.js）と おなじ 作り：4D シートで 17の 場面を めぐる。 そうこう → スクリーンの まえで ゆっくり ものがたり。
//  クライマックスで ボタンを 2回 押す（がめんを タップ／Aキー。おしそびれても じどうで おされる）→ おわりの 大きな 1まい → ご乗車 ありがとうございました。
//  ものがたり ごとの せりふ・いろ・しかけ・絵は cfg で わたす（df-x-meiji.js／df-x-kiki.js）。 ひかりの ちかちかは ゆるやかに。
import {TAU, clamp, lerp, ease, wrapPi, root, clearRoot, el, bodyOn, setBig, isTouch, fitFov} from "./df-xlib.js";
import {speak, stopVoices, preloadVoices, capShow, capHide, fxFlashSoft, WHO_OVR, WCOL} from "./df-voice.js";
import {ZONES} from "./df-data.js";
import {ASK_WIN} from "./df-x-story-plan.js";
import {dropInit, speedLines, confetti} from "./df-x-dropfx.js";
const sn = Math.sin, cs = Math.cos;

export function makeStory(cfg){
    const {plan, pos, screenAt} = cfg.P;
    const ENV = cfg.env;
    let SAVE_OVR = null, SAVE_COL = null;
    const ENVKEY = cfg.id + "_cur";
    const ZENV = () => ZONES[ENVKEY] || (ZONES[ENVKEY] = JSON.parse(JSON.stringify(ENV.gate)));
    function setEnv(k, dt){
        const E = ENV[k] || ENV.gate, Zc = ZENV(), f = dt === null ? 1 : 1 - Math.exp(-dt * .9);
        for(const key of ["fog", "amb", "light"]) for(let i = 0; i < 3; i++) Zc[key][i] += (E[key][i] - Zc[key][i]) * f;
        Zc.near += (E.near - Zc.near) * f; Zc.far += (E.far - Zc.far) * f;
    }
    function events(){
        const P = plan(), E = [];
        for(const z of P.Z) for(const l of z.lines) E.push({t: l.t, k: "v", l});
        for(const [key, off, kind, arg] of cfg.fx){
            let l = null; for(const z of P.Z){ l = z.lines.find((q) => q.k === key); if(l) break; } if(!l) continue;
            const t = typeof off === "string" ? l.t + l.dur + parseFloat(off.slice(1)) : l.t + off; E.push({t, k: kind, n: arg});
        }
        for(const z of P.Z){ if(z.id === "timeslip") E.push({t: z.t0 + .3, k: "warp"}); if(z.id === "tunnel") E.push({t: z.t0 + .3, k: "tunnelgo"}); if(z.id === "lab") E.push({t: z.t0 + .2, k: "drop"}); if(z.id === "farewell") E.push({t: z.t0 + 2.4, k: "ov", n: "face"}); if(z.id === "reveal") E.push({t: z.t0 + .2, k: "ov", n: "reveal"}); }
        return E.sort((a, b) => a.t - b.t);
    }
    const word = (R, text, sec) => { R.word = {text, until: R.t + (sec || 2.2)}; };
    function fire(g, R, e){
        if(e.k === "v"){ const l = e.l; R.beat = {t: R.t, who: l.who}; speak(g, R, cfg.vp + l.k, l.who, l.text, l.dur, false, {keep: true}); return; }
        const sh = (v) => { R.shake = Math.max(R.shake, v); };
        switch(e.k){
            case "word": word(R, e.n, 2.4); g.sfx("sparkle"); break;
            case "shake": sh(e.n); g.sfx("rumble"); break;
            case "gust": g.sfx("whoosh"); sh(.5); R.gust = R.t; break;
            case "boom": fxFlashSoft(.22, "#9ad8ff"); g.sfx("crash"); sh(.9); if(e.n) word(R, e.n, 1.8); R.vig = .4; R.vigC = "#101830"; break;
            case "sparkle": g.sfx("sparkle"); break;
            case "alarm": R.alarm = e.n ? 1 : 0; if(e.n) g.sfx("clue"); break;
            case "count": word(R, String(e.n), .9); g.sfx(e.n === 1 ? "gold" : "clue"); sh(.25 + (3 - e.n) * .12); break;
            case "launch": g.sfx("whoosh"); sh(.7); R.launch = R.t; break;
            case "warp": fxFlashSoft(.3, cfg.words.warpColor || "#c8a8ff"); g.sfx("whoosh"); g.sfx("rumble"); word(R, cfg.words.warp, 2.6); R.warp = 1; break;
            case "tunnelgo": g.sfx("whoosh"); R.tun = 1; break;
            case "dropwarn": g.sfx("rumble"); sh(.6); break;
            case "drop": g.sfx("whoosh"); sh(1); R.dropT = R.t; word(R, cfg.words.drop, 2.4); R.vig = .55; R.vigC = "#bcd8ff"; confetti(R, ["💨", "✨"], 14, "burst"); break;
            case "laugh": g.sfx("cheer"); confetti(R, ["✨", "⭐"], 20, "burst"); break;
            case "swerve": R.swerve = R.t; g.sfx("whoosh"); sh(.6); break;
            case "ask": { const A = cfg.ask[e.n - 1]; R.ask = {n: e.n, t0: R.t, t1: R.t + ASK_WIN + .2, done: false, auto: R.t + 1.2 + (g.auto && g.auto.on ? 0 : 2.6)}; if(R.hud.btn) R.hud.btn.textContent = A.btn; break; }
            case "reject": R.alarm = 1; fxFlashSoft(.26, "#ff4a6a"); g.sfx("crash"); sh(.9); word(R, cfg.words.reject, 2.4); R.vig = .6; R.vigC = "#3a0a1a"; setTimeout(() => { R.alarm = 0; }, 2600); break;
            case "success": fxFlashSoft(.3, "#8ad8ff"); g.sfx("gold"); g.sfx("whoosh"); sh(1); word(R, cfg.words.success, 2.8); R.win = R.t; confetti(R, ["✨", "⭐", "💙"], 40, "burst"); break;
            case "party": g.sfx("cheer"); confetti(R, ["🎉", "🎊", "⭐", "✨"], 44, "burst"); break;
            case "ov": case "face": case "gauge": case "rise": case "scan": case "ret": case "tag": case "sim": case "board": case "holo": cfg.end.event(R, e.k, e.n); if(e.k === "scan") g.sfx("scan"); break;
            case "bgm": R.bgmO = e.n; break;
            case "mus": R.musO = e.n; break;
            case "ping": case "powerdown": case "blip": case "hum": case "scanse": case "gold": case "sparkle2": g.sfx(e.k === "scanse" ? "scan" : e.k === "sparkle2" ? "sparkle" : e.k); break;
            case "memfade": R.memT0 = R.t; R.memDur = e.n || 16; break;
            case "end": word(R, "完", 4); g.sfx("ping"); break;
            default: break;
        }
    }
    function pressAsk(g, R, why){
        const a = R.ask; if(!a || a.done) return; a.done = true; R.pressed = (R.pressed || 0) + (why === "auto" ? 0 : 1);
        if(R.hud && R.hud.btn) R.hud.btn.style.display = "none";   // 2026-12-25：おした その コマから ボタンを 消す（大きな 字と 1コマ かさならない ように）
        g.sfx("gold"); fxFlashSoft(.2, "#8affd0"); R.shake = Math.max(R.shake, .5); R.push = R.t; word(R, cfg.ask[a.n - 1].word, 1.9); confetti(R, ["✨", "⭐"], 16, "burst");
    }
    function updateHud(R, z){
        const h = R.hud; if(!h.big) return; const P = plan(), w = R.word, hx = w && R.t < w.until && !(R.ask && !R.ask.done && R.t < R.ask.t1);   // 2026-12-25：ボタンが 出て いる あいだは 大きな 字を 出さない（よこ向き スマホで「残り 1分」が ボタンに かさなった）
        setBig(h.big, hx ? w.text : ""); h.big.style.opacity = hx ? 1 : 0;
        h.stat.innerHTML = "<div class='sc'>" + Math.round(R.v * 3.6) + "<small> km/h</small></div><small>🕒 " + z.clock + "</small><small>　" + cfg.icon + " " + z.name + "</small>";
        h.bar.firstChild.style.width = Math.round(R.t / P.T * 100) + "%";
    }
    const ride = {
        cfg,
        build(K){ cfg.art.buildModels(K); cfg.art.buildStage(K); },
        init(g, R){
            const P = plan(); R.t = 0; R.v = 0; R.evi = 0; R.ev = events(); R.hud = {}; R.bgmO = null; R.musO = null; R.memT0 = undefined; R.holoK = 0; R.shake = 0; R.fin = 0; R.word = null; R.zl = ""; R.alarm = 0; R.ask = null; R.pressed = 0; R.vig = 0; R.vigC = "#000";
            SAVE_OVR = {}; SAVE_COL = {}; for(const k of Object.keys(cfg.nm)){ SAVE_OVR[k] = WHO_OVR[k]; SAVE_COL[k] = WCOL[k]; WHO_OVR[k] = cfg.nm[k]; WCOL[k] = cfg.nc[k]; }
            R.A.env = ENVKEY; R.A.music = cfg.bgm; R.A.bgm = cfg.bgm; g.lookYaw = 0; g.lookPitch = 0; setEnv("gate", null);
            preloadVoices(P.Z.flatMap((z) => z.lines.map((l) => cfg.vp + l.k)));
            bodyOn(cfg.id, true); const r = root(); clearRoot(); const h = R.hud;
            h.big = el("div", "xbig", "", "top:20%;font-size:clamp(28px,8.4vw,80px);color:#f4e8ff;text-shadow:0 3px 8px #000"); h.stat = el("div", "xh xtop", "", "left:10px;top:94px;font-size:clamp(12px,2.6vw,17px);line-height:1.3"); h.bar = el("div", "xbar", "<i></i>", "top:6px");
            h.vig = el("div", "xvig", "", "position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 42%,var(--vc,#000) 128%)");
            h.btn = el("button", "", cfg.ask[0].btn, "position:fixed;left:50%;bottom:9%;transform:translateX(-50%);z-index:8;display:none;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;width:max-content;max-width:calc(100vw - 24px);min-width:min(220px,calc(100vw - 24px));min-height:56px;padding:14px 22px;border-radius:16px;border:3px solid " + cfg.accent + ";background:rgba(24,16,48,.86);color:#fff;font:800 clamp(16px,4vw,26px) inherit;box-shadow:0 0 22px " + cfg.accent + ";cursor:pointer");
            h.btn.addEventListener("pointerdown", (ev) => { ev.preventDefault(); ev.stopPropagation(); pressAsk(g, R, "tap"); });
            for(const e of [h.big, h.stat, h.bar, h.vig, h.btn]) r.appendChild(e);
            dropInit(r, R);
            cfg.end.init(R, r);
            g.ui.toast(cfg.toast.start, 4800);
        },
        update(g, R, dt, inp){
            const P = plan(), t = R.t, z = P.zAt(t), s = P.sAt(t), v = P.vAt(t); R.s = s; R.v = v; R.zone = z; R.frac = clamp(t / P.T, 0, 1);
            setEnv(z.env, dt); R.shake = Math.max(0, R.shake - dt * 1.5); R.vig = Math.max(0, (R.vig || 0) - dt * 1.6);
            { const h = R.hud, base = clamp((v - 10) / 14, 0, 1) * .3 + (R.alarm ? .22 + .08 * sn(t * 7.5) : 0), a = Math.min(.9, Math.max(base, R.vig)); if(h.vig){ h.vig.style.opacity = a < .02 ? "0" : a.toFixed(2); h.vig.style.setProperty("--vc", R.alarm && R.vig <= base ? "#a01028" : (R.vigC || "#000")); } }
            if(z.id !== R.zl){ R.zl = z.id; R.bgmO = null; R.musO = null; if(t > .5) g.ui.toast("🕒 " + z.clock + "　" + z.name, 2800); }
            while(R.evi < R.ev.length && t >= R.ev[R.evi].t){ fire(g, R, R.ev[R.evi]); R.evi++; }
            const a = R.ask; if(a){ const open = t < a.t1 && !a.done; R.hud.btn.style.display = open ? "block" : "none"; if(open && !a.pos){ a.pos = 1; const c = document.getElementById("dfCap"), cb = c ? parseFloat(getComputedStyle(c).bottom) : NaN, tp = isTouch() && innerHeight > innerWidth, b0 = tp ? 170 : innerHeight * .09; R.hud.btn.style.bottom = (isFinite(cb) && cb < b0 + 62 && cb + 98 > b0) ? Math.round(cb + 102) + "px" : tp ? "170px" : "9%"; }   /* 2026-12-25：スマホ たては、下の 操作ボタン（ぐるぐる・E・はしる・おりる）の 下に かくれて 押せなかった */
            if(open){ R.hud.btn.style.transform = "translateX(-50%) scale(" + (1 + .05 * sn(t * 8)).toFixed(3) + ")"; if(inp.act && t - a.t0 > .25) pressAsk(g, R, "key"); else if(t > a.auto) pressAsk(g, R, "auto"); } else if(!a.done){ pressAsk(g, R, "auto"); R.hud.btn.style.display = "none"; } if(a.done && t > a.t1) R.ask = null; }
            const fastZ = z.id === "timeslip" || z.id === "tunnel", moving = t < z.tH || fastZ;
            if(moving && v > 8) R.shake = Math.max(R.shake, clamp((v - 8) / 40, 0, .42));
            speedLines(R, moving ? clamp((v - 7) / 12, 0, 1) * (z.id === "cliff" ? .6 : .95) : (z.id === "cliff" ? .35 : 0), cfg.lineColor[z.id] || "#ffffff");
            if(!R.fin && t >= P.T - .2){ R.fin = 1; R.finT = t; g.sv.coins += 20 + (R.pressed || 0) * 5; g.ui.toast(cfg.toast.end, 5000); }
            if(R.fin && t - R.finT > 2.6) g.endRide(true, true);
            R.A.bgm = R.bgmO || z.bgm || cfg.bgm;
            const mus = R.musO != null ? R.musO : z.mus != null ? z.mus : clamp(.3 + v / 24 + (R.alarm ? .2 : 0), 0, 1);
            try{ g.hooks.ride && g.hooks.ride({v: clamp(v / 22, 0, 1), music: mus}); }catch(_e){}
            cfg.end.update(R, dt);
            capShow(R, g); updateHud(R, z);
        },
        camera(g, R){
            const P = plan(), t = R.t, s = R.s, z = R.zone || P.zAt(t), a = pos(s, 0), b = pos(s + 3, 0), c = pos(s + 8, 0), v = R.v;
            let yaw = Math.atan2(b.x - a.x, b.z - a.z); const yaw2 = Math.atan2(c.x - b.x, c.z - b.z), turn = wrapPi(yaw2 - yaw);
            let pit = a.pit * .9, roll = clamp(turn * v * .5, -.4, .4), fov = 72 + clamp(v / 24, 0, 1) * 26, sh = R.shake * .05 + clamp(v / 24, 0, 1) * .006;
            const yaw0 = yaw, pit0 = pit; let focus = 0; if(z.scr && !z.fast){ focus = ease((t - z.tH) / 1.6) * (1 - ease((t - (z.t1 - 1.5)) / 1.4)); const A = screenAt(z), dx = A.base.x - a.x, dz = A.base.z - a.z; yaw += wrapPi(Math.atan2(dx, dz) - yaw) * focus; pit += (clamp(Math.atan2(A.base.y + 13.2 - (a.y + 1.55), Math.hypot(dx, dz)), -.2, .3) - pit) * focus; fov -= 4 * focus; fov = lerp(fov, fitFov(fov, Math.hypot(dx, dz), 21), focus); }
            const lookY = yaw - yaw0, lookP = pit - pit0;   // スクリーンを 見る ぶんは 首だけ（座席は むけない）
            const eye = [a.x + sn(t * 27) * sh, a.y + 1.55 + sn(t * 23 + 1) * sh, a.z + cs(t * 29) * sh * .6], rt = [cs(a.yaw), -sn(a.yaw)];
            const hold = focus * (.45 + .25 * R.shake);
            roll += sn(t * .9) * .03 * hold + sn(t * 2.3) * .012 * hold; pit += sn(t * 1.1 + 1) * .014 * hold; eye[1] += sn(t * 1.7) * .1 * hold;
            if(z.id === "farewell" || z.id === "reveal"){ roll += sn(t * .5) * .012; pit += sn(t * .7 + 1) * .008; eye[1] += sn(t * .9) * .03; }
            if(R.launch !== undefined){ const u = t - R.launch; if(u > 0 && u < 2.2){ const e = Math.sin(clamp(u / .4, 0, 1) * 1.57) * Math.exp(-u * 1.6); pit += .22 * e; fov += 8 * e; } }
            // 場面ごとの ゆれは、場面の はじめと おわりで 少しずつ 強く／弱くする（さかいで 画角・傾きが 1コマで とんでいた：2026-12-30）
            const zk = ease(clamp((t - z.t0) / 1.4, 0, 1)) * (1 - ease(clamp((t - (z.t1 - 1.4)) / 1.4, 0, 1)));
            if(z.id === "timeslip"){ const k = (cfg.warpRoll != null ? cfg.warpRoll : 1) * zk; roll += (sn(t * .55) * .55 + sn(t * 1.7) * .1) * k; fov += 14 * k; eye[0] += rt[0] * sn(t * 1.3) * .6 * k; eye[2] += rt[1] * sn(t * 1.3) * .6 * k; }
            if(z.id === "tunnel"){ const sw = R.swerve !== undefined ? Math.max(0, 1 - Math.abs(t - R.swerve - 1.2) / 1.2) : 0, wv = (sn(t * .9) * 1.4 + sn(t * 2.1) * .5 + sw * 1.2 * sn(t * 4)) * zk; eye[0] += rt[0] * wv; eye[2] += rt[1] * wv; roll += wv * .09; fov += 12 * zk; }
            if(z.id === "cliff"){ const dl = ease(clamp((t - z.tH) / 1.2, 0, 1)); pit -= (.07 + .1 * dl + sn(t * .8) * .02) * zk; roll += sn(t * 1.3) * .025 * zk; if(R.gust !== undefined && t - R.gust < 1.2){ const k = Math.exp(-(t - R.gust) * 3); roll += .1 * k; yaw += .04 * k; } }
            if(R.dropT !== undefined){ const u = t - R.dropT; if(u > 0 && u < 3.2){ const e = Math.sin(clamp(u / .5, 0, 1) * 1.57) * Math.exp(-Math.max(0, u - .5) * 1.1); pit -= .15 * e; fov += 18 * e; roll += sn(u * 5) * .06 * e; } }
            if(R.win !== undefined){ const u = t - R.win; if(u > 0 && u < 2.2) fov += 10 * Math.exp(-u * 1.8); }
            R.seatPose = {x: eye[0], y: eye[1], z: eye[2], yaw: yaw - lookY, pit: pit - lookP, roll};
            return {eye, yaw: yaw + g.lookYaw, pitch: pit + g.lookPitch, roll, fov};
        },
        dyn(g, R, D){
            const P = plan(), T = g.t, t = R.t, s = R.s, z = R.zone || P.zAt(t), cam = ride.camera(g, R).eye;
            const glow = (x, y, zz, w, c, a, k) => D.push({s: k || "glow", x, y, z: zz, w, h: w, c, a});
            const around = (n, rad, h0, hr, spd, w, c, a, k, up) => { for(let i = 0; i < n; i++){ const u = (T * spd + i * .2597) % 1, an = i * 2.39; glow(cam[0] + cs(an) * (2.2 + (i % 9) * rad / 9), cam[1] - h0 + (up ? u : 1 - u) * hr, cam[2] + sn(an) * (2.2 + (i % 9) * rad / 9), w + (i % 3) * .08, c, a * sn(u * 3.14), k); } };
            cfg.fxDyn(D, g, R, z, cam);
            for(const q of cfg.art.PEOPLE){ if(Math.abs(q.s - s) > 110) continue;
                if(q.still){ D.push({m: q.m, x: q.x, y: q.y + Math.abs(sn(T * 1.4 + q.ph)) * .04, z: q.z, yaw: Math.atan2(cam[0] - q.x, cam[2] - q.z) + sn(T * .7 + q.ph) * .12, sx: q.sc, sy: q.sc, sz: q.sc}); continue; }
                const bob = Math.abs(sn(T * 2.6 + q.ph)) * .05; D.push({m: q.m, p: q.m, x: q.x, y: q.y + bob, z: q.z, yaw: Math.atan2(cam[0] - q.x, cam[2] - q.z), sx: q.sc, sy: q.sc, sz: q.sc}); }
            cfg.dyn && cfg.dyn(D, g, R, z, cam, {glow, around});
        },
        hud(R){ const z = R.zone; return (z ? z.clock + "　" + z.name : cfg.title) + (R.v ? "　" + Math.round(R.v * 3.6) + " km/h" : ""); },
        end(g, R){ stopVoices(R); capHide(); try{ speedLines(R, 0); }catch(_e){} clearRoot(); bodyOn(cfg.id, false); if(SAVE_OVR){ for(const k of Object.keys(SAVE_OVR)){ if(SAVE_OVR[k] === undefined) delete WHO_OVR[k]; else WHO_OVR[k] = SAVE_OVR[k]; if(SAVE_COL[k] === undefined) delete WCOL[k]; else WCOL[k] = SAVE_COL[k]; } SAVE_OVR = SAVE_COL = null; } }
    };
    return ride;
}
