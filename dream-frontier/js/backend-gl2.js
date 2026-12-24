// ===== 描画バックエンド①：外部ライブラリなしの WebGL2（自作 gl.js）=====
//  Three.js が 使えない時の 代替として そのまま ゲームが うごく。
import {createRenderer, M4, Geo} from "./gl.js";
import {texCanvas} from "./textures.js";
import {propImg, propNear, nearFadeK, propPending, whenProp} from "./df-props.js";
import {SPRITE_H, spriteImage, pickView, spriteReady} from "./df-sprites.js";

const mat = (p) => { let m = M4.T(p.x || 0, p.y || 0, p.z || 0); if(p.ry) m = M4.mul(m, M4.RY(p.ry)); if(p.rx) m = M4.mul(m, M4.RX(p.rx)); if(p.rz) m = M4.mul(m, M4.RZ(p.rz)); return m; };
export function addPrim(g, p){
    const m = mat(p), c = p.c || "#ffffff";
    if(p.t === "b") g.box(p.w, p.h, p.d, c, m);
    else if(p.t === "c") g.cyl(p.rt, p.rb === undefined ? p.rt : p.rb, p.h, p.seg || 8, c, m, true);
    else if(p.t === "s") g.sphere(p.r, p.seg || 8, p.rings || 5, c, (p.sx || p.sy || p.sz) ? M4.mul(m, M4.S(p.sx || 1, p.sy || 1, p.sz || 1)) : m);
    else if(p.t === "p") g.plane(p.w, p.d, c, m, p.ux || 1, p.uy || 1);
}
export async function create(canvas, opts){
    const o = opts || {};
    const R = createRenderer(canvas, {keep: !!o.keep});
    if(!R){ const e = new Error("WebGL2 を 取得できませんでした（この ブラウザ／端末では 3D が 使えません）"); e.code = "NO_WEBGL2"; throw e; }
    const pTex = {}; const texCache = {}; const tex = (n) => texCache[n] || (texCache[n] = R.tex(texCanvas(n), {repeat: true}));
    const sg = new Geo(); sg.sprite(1, 1, [1, 1, 1], M4.id()); const spr = R.mesh(sg);
    const B = {name: "webgl2", info: "自作 WebGL2（外部ライブラリなし）", R, layers: [], models: {}, spr, props: [], propsOn: true};
    B.showProps = (on) => { B.propsOn = !!on; };
    const nearPot = (n) => Math.max(64, Math.min(1024, Math.pow(2, Math.round(Math.log2(Math.max(2, n))))));
    const propTex = {}; const ptex = (name) => propTex[name] || (propTex[name] = (() => { const im = propImg(name); const c = document.createElement("canvas"); c.width = nearPot(im.naturalWidth); c.height = nearPot(im.naturalHeight); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return R.tex(c, {}); })());
    B.resize = (w, h, scale) => R.resize(w, h, scale);
    B.getSize = () => [R.w, R.h];
    const build = (prims) => { const g = new Geo(); for(const p of prims) addPrim(g, p); return g; };
    B.setScene = (scene) => {
        for(const l of B.layers) R.free(l.mesh); for(const k of Object.keys(B.models)) R.free(B.models[k].mesh); B.layers = []; B.models = {};
        for(const L of scene.layers){ const g = build(L.prims); if(!g.n) continue; B.layers.push({id: L.id, mesh: R.mesh(g), hidden: !!L.hidden, scroll: L.scroll, opt: {mode: L.tex ? 1 : 0, tex: L.tex ? tex(L.tex) : undefined, tint: L.tint, blend: !!(L.blend || L.add), add: !!L.add, cull: L.cull}}); }
        for(const [name, M] of Object.entries(scene.models)){ const g = build(M.prims); if(g.n) B.models[name] = {mesh: R.mesh(g), opt: M.self ? {mode: 3, tint: [.9, .86, .82, 1]} : {mode: 0, tint: M.tint, blend: !!(M.blend || M.add), add: !!M.add}}; }
        B.props = []; const gen = B.gen = (B.gen || 0) + 1;
        const addProp = (d) => { const im = propImg(d.img); if(!im) return; const H = d.h, W = d.w || H * im.naturalWidth / im.naturalHeight; B.props.push({d, tex: null, W, H, rad: Math.hypot(W, H) / 2, near: propNear(d.img)}); };
        for(const d of (scene.props || [])){ if(propImg(d.img)) addProp(d); else if(propPending(d.img)) whenProp(d.img, () => { if(B.gen === gen) addProp(d); }); }   // テクスチャは 近くで はじめて 見えた ときに つくる（たて絵が 500まい あっても 軽く）
    };
    B.setHidden = (id, hidden) => { for(const l of B.layers) if(l.id === id) l.hidden = !!hidden; };
    B.setOffset = (id, dx, dz) => { for(const l of B.layers) if(l.id === id) l.off = (dx || dz) ? M4.T(dx, 0, dz) : null; };
    B.frame = (cam, env, dyn, t) => {
        const cp = Math.cos(cam.pitch), eye = cam.eye; const tgt = [eye[0] + Math.sin(cam.yaw) * cp, eye[1] + Math.sin(cam.pitch), eye[2] + Math.cos(cam.yaw) * cp];
        const up = cam.roll ? (() => { const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), sp = Math.sin(cam.pitch), cq = Math.cos(cam.pitch), F = [sy * cq, sp, cy * cq], u0 = [-sy * sp, cq, -cy * sp], r0 = [F[1] * u0[2] - F[2] * u0[1], F[2] * u0[0] - F[0] * u0[2], F[0] * u0[1] - F[1] * u0[0]], c = Math.cos(cam.roll), s = Math.sin(cam.roll); return [u0[0] * c + r0[0] * s, u0[1] * c + r0[1] * s, u0[2] * c + r0[2] * s]; })() : [0, 1, 0];
        R.begin({eye, target: tgt, up, fov: cam.fov * Math.PI / 180}, {fogC: env.fog, fogNear: env.near, fogFar: env.far, amb: env.amb, light: env.light});
        for(const l of B.layers){ if(l.hidden) continue; R.draw(l.mesh, (l.scroll || l.off) ? Object.assign({}, l.opt, l.scroll ? {uv: [t * l.scroll[0], t * l.scroll[1]]} : {}, l.off ? {m: l.off} : {}) : l.opt); }
        if(B.propsOn){   // たてえ（木・花・岩・街灯・雲・山・建物の正面）
            const kk = Math.max(.45, Math.min(1, (env.amb[0] + env.amb[1] + env.amb[2]) / 3 * 1.5)), fr = (env.far || 150) * 1.12, fx = Math.sin(cam.yaw) * cp, fz = Math.cos(cam.yaw) * cp;
            const qs = B.qOnly ? Math.floor((eye[0] - 2600 + 65) / 100) : null;   // 待ち列の 中では、ほかの アトラクションの 待ち列の 立て絵は ださない
            for(const p of B.props){ const d = p.d, dx = eye[0] - d.x, dz = eye[2] - d.z; if(qs !== null && Math.floor((d.x - 2600 + 65) / 100) !== qs) continue; if(!d.far && dx * dx + dz * dz > fr * fr) continue; if(-dx * fx - dz * fz < -p.rad - 2) continue;
                let face = d.yaw !== undefined ? d.yaw : Math.atan2(dx, dz); if(d.two && dx * Math.sin(face) + dz * Math.cos(face) < 0) face += Math.PI;   /* 2026-12-24：両面の 看板は 裏から 見ても 文字が 反対に ならない ように 向きを かえる */
                const nk = (p.near ? nearFadeK(Math.hypot(dx, dz), d.img, d.h) : 1) * (d.fade ? d.fade() : 1); if(nk <= 0) continue;   // のりばの かんばんは 近づくと うすく→きえる
                R.draw(spr, {m: M4.mul(M4.T(d.x, d.y || 0, d.z), M4.mul(M4.RY(face), M4.S(p.W, p.H, 1))), tex: p.tex || (p.tex = ptex(d.img)), mode: 2, cut: nk < 1 ? .02 : .42, blend: nk < 1, cull: d.two ? false : true, tint: [kk, kk, kk, nk]}); }
        }
        for(const d of dyn){
            if(d.p && spriteReady(d.p)){   // 1枚絵の人（画像が そろっていれば）
                const pv = pickView(eye, d.x, d.z, d.yaw), im = spriteImage(d.p, pv.view), H = (SPRITE_H[d.p] || 2.2) * (d.ss || 1) * im.img.naturalHeight / 256, W = H * im.img.naturalWidth / im.img.naturalHeight;
                const key = d.p + "_" + pv.view; const t = pTex[key] || (pTex[key] = R.tex(im.img));
                R.draw(spr, {m: M4.mul(M4.T(d.x, d.y || 0, d.z), M4.mul(M4.RY(d.fixed ? d.yaw : pv.face), M4.S(W, H, 1))), tex: t, mode: 2, blend: true, cut: .05});   // fixed：かべの 絵など、 カメラの ほうを むかない
                continue;
            }
            if(d.m){ const M = B.models[d.m]; if(!M) continue; let m = M4.T(d.x, d.y || 0, d.z); if(d.yaw) m = M4.mul(m, M4.RY(d.yaw)); if(d.rx) m = M4.mul(m, M4.RX(d.rx)); if(d.rz) m = M4.mul(m, M4.RZ(d.rz)); if(d.sx || d.sy || d.sz) m = M4.mul(m, M4.S(d.sx || 1, d.sy || 1, d.sz || 1)); R.draw(M.mesh, Object.assign({}, M.opt, {m})); }
            else if(d.s){ const face = Math.atan2(eye[0] - d.x, eye[2] - d.z), w = d.w || d.size || 1, h = d.h || d.size || 1, c = d.c || [1, 1, 1]; R.draw(spr, {m: M4.mul(M4.T(d.x, d.y - h / 2, d.z), M4.mul(M4.RY(face), M4.S(w, h, 1))), tex: tex(d.s), mode: 2, add: d.add !== false, blend: d.add === false, tint: [c[0], c[1], c[2], (d.a === undefined ? .8 : d.a) * (d.s === "star" ? Math.max(0, Math.min(1, (Math.hypot(d.x - eye[0], d.y - eye[1], d.z - eye[2]) / w - 1.2) / 1.8)) : 1)]}); }   // 近い 星は うすく（画面いっぱいの 白い 光に しない）
        }
        R.flush();
    };
    return B;
}
