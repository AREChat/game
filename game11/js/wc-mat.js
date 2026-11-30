"use strict";
/* ことばクラフト：ざいりょう・どうぐ・ものの なまえ 1000しゅるい
   データは wc-mat-d1〜d5.js（1行 = なまえ|English|한국어|えもじ|コード）。ここで 読みこんで「もの」にする。
   コード = ざいりょう1字（おもさ・すべり・はずみ）＋ かたち1字（おおきさ）。
   ・なまえは みじかい ふつうの ことば 1つ。「〜の ブロック」のような ながい なまえは つけない。
   ・えもじ（絵）が その ものを ほんとうに あらわす ものだけ。むし・ブランド名は つかわない。
   ・なまえは 日本語（ひらがな・カタカナ・かんじ）・英語・韓国語。中国語は つかわない。 */
(function(root){
    var P = function(ja, en, ko){ return {ja: ja, en: en, ko: ko}; };

    // ざいりょう：d=おもさ f=すべり r=はずみ c=いろ burn=もえる melt=とける metal=じしゃくに つく
    var MATS = {
        A: {d: 3.0, f: .5, r: .1, c: "#aeb7c4"},
        C: {d: .3, f: 1.1, r: .05, c: "#ff9b6b", burn: 1},
        D: {d: 2.0, f: 2.2, r: 0, c: "#9a7550"},
        E: {d: .9, f: .02, r: .05, c: "#aee6ff", melt: 1},
        F: {d: 1.0, f: .8, r: .1, c: "#f2c27a"},
        G: {d: 1.6, f: .12, r: .1, c: "#bfe9ff"},
        H: {d: .3, f: .3, r: .2, c: "#ffd35a"},
        I: {d: 4.4, f: .5, r: .03, c: "#6b7380", metal: 1},
        J: {d: .8, f: .9, r: .7, c: "#ff8fb8"},
        K: {d: .25, f: 1.2, r: .1, c: "#f6c6e0", burn: 1},
        L: {d: .3, f: .4, r: .35, c: "#dfe6ff"},
        M: {d: 2.4, f: .8, r: .02, c: "#b8a9a0"},
        N: {d: .5, f: .25, r: .05, c: "#f2f8ff", melt: 1},
        P: {d: 1.0, f: .5, r: .3, c: "#7fc8ff"},
        R: {d: .9, f: 1.4, r: .92, c: "#3b3f4c"},
        S: {d: 3.2, f: .65, r: .02, c: "#8d96a6"},
        T: {d: 1.3, f: 4, r: 0, c: "#7a5a3a"},
        V: {d: .4, f: .8, r: .05, c: "#6fcf7a", burn: 1},
        W: {d: 1.0, f: .6, r: .05, c: "#c98a4b", burn: 1},
        Y: {d: 3.8, f: .2, r: .15, c: "#9de8ff"}
    };
    // かたち：s=形 w,h=おおきさ r=はんけい d=おもさ倍 a0=かたむき
    var SHAPES = {
        O: {s: "box", w: 64, h: 64, d: 1.1, q: P("おおきな かたまり。", "A big chunk.", "커다란 덩어리예요.")},
        b: {s: "box", w: 46, h: 46, d: 1, q: P("はこの ような しかく。", "Square like a box.", "상자처럼 네모나요.")},
        c: {s: "box", w: 56, h: 36, d: 1, q: P("ずんぐり した かたまり。", "A stocky block.", "통통한 덩어리예요.")},
        d: {s: "circle", r: 17, d: .8, q: P("まるくて ひらたい。", "Round and flat.", "둥글고 납작해요.")},
        e: {s: "circle", r: 16, d: .9, q: P("たまごの ような かたち。", "Egg-shaped.", "달걀 모양이에요.")},
        g: {s: "circle", r: 22, d: .6, q: P("わっかの かたち。", "Shaped like a ring.", "고리 모양이에요.")},
        h: {s: "box", w: 80, h: 10, d: 1, q: P("うすくて ひらたい。", "Thin and flat.", "얇고 납작해요.")},
        k: {s: "box", w: 120, h: 12, d: 1, q: P("ほそながい。", "Long and thin.", "가늘고 길어요.")},
        l: {s: "box", w: 62, h: 28, d: 1, q: P("こんもり した かたまり。", "A lumpy mound.", "봉긋한 덩어리예요.")},
        n: {s: "box", w: 30, h: 26, d: 1, q: P("ごつごつ した ちいさな かたまり。", "A small rough lump.", "작고 울퉁불퉁한 덩어리예요.")},
        o: {s: "circle", r: 22, d: 1, q: P("ボールの ように まるい。", "Round like a ball.", "공처럼 둥글어요.")},
        p: {s: "box", w: 150, h: 10, d: 1, q: P("ながい いたの かたち。", "A long board.", "긴 판자 모양이에요.")},
        q: {s: "box", w: 100, h: 22, d: 1, q: P("あつみの ある ひらたい もの。", "A thick flat slab.", "두툼하고 납작해요.")},
        r: {s: "box", w: 170, h: 9, d: 1, q: P("ながい ぼうの かたち。", "A long rod.", "긴 막대 모양이에요.")},
        s: {s: "circle", r: 11, d: 1, q: P("つぶのように ちいさく まるい。", "A tiny round grain.", "알갱이처럼 작고 둥글어요.")},
        t: {s: "box", w: 22, h: 84, d: 1, q: P("たてに ながい。", "Tall and upright.", "세로로 길어요.")},
        u: {s: "box", w: 48, h: 32, d: .9, q: P("うつわの ような かたち。", "Shaped like a bowl.", "그릇 모양이에요.")},
        v: {s: "box", w: 22, h: 22, d: 1, q: P("ちいさな かけら。", "A small piece.", "작은 조각이에요.")},
        w: {s: "circle", r: 27, d: .8, q: P("くるくる まわる わの かたち。", "A wheel that spins.", "빙글빙글 도는 바퀴 모양이에요.")},
        y: {s: "box", w: 36, h: 32, d: .9, q: P("ふっくら まるっこい。", "Plump and roundish.", "통통하고 둥그스름해요.")},
        z: {s: "box", w: 28, h: 28, d: 1, a0: 45, q: P("かどが キラッと している。", "Sparkling corners.", "모서리가 반짝여요.")}
    };
    // 分類のえもじ（タブに 出す）
    var CATEM = {earth: "🟫", ore: "⛏️", metal: "🔩", gem: "💎", plant: "🌳", nature: "🌊", sky: "🌙", veg: "🥕", fruit: "🍎", food: "🍙", sweet: "🍰", drink: "🥤", cook: "🍳", dish: "🍽️",
        tool: "🔨", tech: "🧵", machine: "⚙️", electric: "💡", chem: "🧪", furniture: "🪑", house: "🏠", toy: "🧸", sport: "⚽", vehicle: "🚗", school: "✏️", music: "🎵", cloth: "👕",
        adventure: "🗡️", maker: "🟦", program: "💻", animal: "🐱"};

    var CATS = [], CMAP = {}, NOUNS = [], seenKey = {};
    function nk(s){ return String(s || "").normalize("NFKC").toLowerCase().replace(/[\s　・,.、。!！?？'"「」~〜ー-]/g, "").replace(/[ァ-ヶ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 96); }); }
    function uniq(list){ return list.filter(function(w){ var k = nk(w); if(!k || seenKey[k]) return false; seenKey[k] = 1; return true; }); }
    function parseText(txt){
        var cur = null;
        String(txt).split("\n").forEach(function(line){
            line = line.replace(/\s+$/, ""); if(!line) return;
            if(line.charAt(0) === "#"){
                var h = line.slice(1).split("|"), id = h[0];
                if(!CMAP[id]){
                    CMAP[id] = {id: id, em: CATEM[id] || "⭐", n: P(h[1] || id, h[2] || id, h[3] || id), q: P(h[4] || "", h[5] || "", h[6] || ""), items: 0};
                    CATS.push(CMAP[id]);
                }
                cur = CMAP[id]; return;
            }
            if(line.charAt(0) === "+"){      // べつめい：+なまえ|ja べつめい|en べつめい|ko べつめい
                var al = line.slice(1).split("|"), base = null, kk = nk(al[0]);
                for(var q = 0; q < NOUNS.length; q++){ if(NOUNS[q].ja.some(function(w){ return nk(w) === kk; })){ base = NOUNS[q]; break; } }
                if(base){ ["ja", "en", "ko"].forEach(function(l, i){ (al[i + 1] || "").split("/").forEach(function(w){ w = w.trim(); if(w && !seenKey[nk(w)]){ seenKey[nk(w)] = 1; base[l].push(w); } }); }); }
                return;
            }
            var f = line.split("|"); if(f.length < 5 || !cur) return;
            var code = (f[4] || "").trim(); if(code.length < 2 || !MATS[code.charAt(0)] || !SHAPES[code.charAt(1)]) return;
            var split = function(s){ return s.split("/").map(function(x){ return x.trim(); }).filter(Boolean); };
            var allJa = split(f[0]), ja = uniq(allJa); if(!ja.length || ja[0] !== allJa[0]) return;     // おなじ ことばは さいしょの ものが かち
            var en = uniq(split(f[1])), ko = uniq(split(f[2]));
            var m = MATS[code.charAt(0)], s = SHAPES[code.charAt(1)];
            var t = {shape: s.s, density: +(.0014 * m.d * (s.d || 1)).toFixed(5), friction: +Math.max(0, Math.min(8, m.f)).toFixed(2), restitution: m.r, color: m.c};
            if(s.s === "circle") t.r = s.r; else{ t.w = s.w; t.h = s.h; }
            if(s.a0) t.a0 = s.a0;
            if(s.s === "box" && s.w >= 120) t.ramped = 1;
            if(m.burn) t.burn = 1; if(m.melt) t.melt = 1; if(m.metal) t.metal = 1;
            cur.items++;
            NOUNS.push({id: "m-" + ja[0], emoji: f[3].trim(), ja: ja, en: en.length ? en : [split(f[1])[0]], ko: ko.length ? ko : [split(f[2])[0]], cat: cur.id, mat: code.charAt(0), form: code.charAt(1), t: t});
        });
    }
    (function load(){
        if(typeof require !== "undefined" && !root.WCMatText){ ["d1", "d2", "d3", "d4", "d5", "d6", "d7"].forEach(function(n){ try{ require("./wc-mat-" + n + ".js"); }catch(_e){} }); }
        (root.WCMatText || []).forEach(parseText);
    })();
    var NMAP = {}; NOUNS.forEach(function(n){ NMAP[n.id] = n; });

    // とくべつな そざい（うごき・はたらきが ある もの）の なぞなぞ
    var SR = {
        plank: P("たにに わたして むこうぎしへ いける。", "Laid over a gap, you can cross to the far side.", "골짜기에 걸쳐 건너편으로 갈 수 있어요."),
        stick: P("ほそくて ながい。さきで つつけそう。", "Thin and long. You could poke with its tip.", "가늘고 길어요. 끝으로 콕콕 찌를 수 있어요."),
        log: P("もりの おおきな きを きった まるい もの。", "A round cut from a big forest tree.", "숲의 큰 나무를 잘라 둥근 것이에요."),
        stone: P("かわの そこで ころがる かたい まる。", "A hard round thing on a riverbed.", "강바닥의 단단한 동그라미예요."),
        rock: P("やまに ある、いしの おおきい やつ。", "A much bigger stone from the mountains.", "산에 있는 아주 큰 돌이에요."),
        box: P("つみあげて あそぶ しかくい いれもの。", "A square container for stacking.", "쌓아서 노는 네모난 그릇이에요."),
        iron: P("じしゃくが だいすき。おもい かたまり。", "Magnets adore it. A heavy lump.", "자석이 정말 좋아하는 무거운 덩어리예요."),
        ice: P("ふゆに できる すべりやすい かたまり。", "A winter lump that is very slippery.", "겨울에 생기는 아주 미끄러운 덩어리예요."),
        ramp: P("こうえんで すべって あそぶ ななめの いた。", "A tilted board you slide down in the park.", "공원에서 미끄러져 노는 비스듬한 판이에요."),
        spring: P("おすと ぐいっと はねかえす くるくる。", "Push it and it springs right back.", "누르면 쑥 튀어 오르는 빙글빙글이에요."),
        trampoline: P("のって ぴょんぴょん たかく とべる。", "Hop on it and jump up high.", "올라가서 폴짝폴짝 높이 뛰어요."),
        wind: P("めに みえないけど はっぱを ゆらす。", "You can't see it, but it shakes leaves.", "눈에 보이지 않지만 나뭇잎을 흔들어요."),
        fan: P("スイッチを いれると かぜを おくる きかい。", "A machine that blows air when switched on.", "스위치를 켜면 바람을 보내는 기계예요."),
        balloon: P("ひもを つけると そらへ ふわふわ のぼる。", "Tie a string and it floats into the sky.", "끈을 달면 하늘로 둥실 올라가요."),
        rocket: P("カウントダウンの あと、そらへ ビューン。", "After the countdown, it zooms into the sky.", "카운트다운 뒤 하늘로 슝 날아가요."),
        bomb: P("ひを つけると ドカーン！", "Light the fuse and BOOM!", "불을 붙이면 쾅!"),
        fire: P("あつくて ゆらゆら。きを もやしちゃう。", "Hot and flickering. It burns wood.", "뜨겁고 일렁여요. 나무를 태워요."),
        water: P("ごくごく のめる、うみや かわの もと。", "What seas and rivers are made of.", "바다와 강을 이루는 마실 수 있는 것이에요."),
        magnet: P("エヌきょくと エスきょく。てつを ひきよせる。", "Has N and S poles. Pulls iron in.", "N극과 S극이 있어요. 철을 끌어당겨요."),
        feather: P("とりの からだに はえて、とっても かるい。", "Grows on birds and weighs almost nothing.", "새의 몸에 나 있고 아주 가벼워요."),
        seesaw: P("ふたりで のって、ぎったん ばっこん。", "Two ride it: up and down!", "둘이 타고 시소 오르락내리락!"),
        wheel: P("ころころ まわって くるまを はしらせる。", "Rolls round and makes cars go.", "데굴데굴 굴러 자동차를 달리게 해요."),
        cannon: P("たまを どーんと とばす おおきな つつ。", "A big tube that fires shots.", "포탄을 쾅 쏘는 커다란 통이에요."),
        float: P("うえも したも ない ひろい ところ。ふわふわ うかぶ。", "A wide place with no up or down. Things float.", "위도 아래도 없는 넓은 곳. 둥실 떠올라요."),
        glue: P("ぺたっと くっつける。", "Sticks things together.", "착 붙여요."),
        umbrella: P("あめの ひに ひらく。そらから おりるときも。", "Opened on rainy days, or to drift down from the sky.", "비 오는 날 펴요. 하늘에서 내려올 때도 써요."),
        bird: P("つばさで そらを とぶ いきもの。", "A creature that flies on wings.", "날개로 하늘을 나는 생물이에요."),
        ball: P("けって あそぶ まるい もの。", "A round thing you kick around.", "차며 노는 동그란 것이에요.")
    };

    function firstHint(n, l){
        var w = (n[l] && n[l][0]) || n.ja[0], c = Array.from(w)[0] || "";
        if(l === "en") return "Starts with \"" + c.toUpperCase() + "\".";
        if(l === "ko") return "\"" + c + "\"(으)로 시작해요.";
        return "なまえは「" + c + "」から はじまる。";
    }
    /** なぞなぞ：しゅるいの ヒント ＋ かたちの ヒント ＋ さいしょの 1もじ */
    function riddle(id, lang){
        var l = (lang === "en" || lang === "ko") ? lang : "ja";
        var head = {ja: "なぞなぞ：", en: "Riddle: ", ko: "수수께끼: "}[l], tail = {ja: "さて、なんでしょう？", en: "What could it be?", ko: "무엇일까요?"}[l];
        if(SR[id]) return head + SR[id][l] + " " + tail;
        var n = NMAP[id]; if(!n) return "";
        var c = CMAP[n.cat], sh = SHAPES[n.form];
        return head + (c && c.q[l] ? c.q[l] + " " : "") + (sh ? sh.q[l] + " " : "") + firstHint(n, l) + " " + tail;
    }
    root.WCMat = {nouns: NOUNS, cats: CATS, CMAP: CMAP, riddle: riddle, MATS: MATS, SHAPES: SHAPES, nk: nk};
    if(typeof module !== "undefined" && module.exports) module.exports = root.WCMat;
})(typeof window !== "undefined" ? window : globalThis);
