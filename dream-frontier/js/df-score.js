// ===== 新アトラクションの きょく（ぜんぶ その場で 音を つくる／メロディも オリジナル）=====
//  mars    … 5びょうし の くりかえし と ブラス（ホルストの「火星」を イメージした クラシックふう）
//  jupiter … はずむ 2びょうし と ホルン（「木星」を イメージ）。ゆっくりな ところでは ひろい 旋律に かわる
//  sweets  … ポップな 4びょうし（ピコピコ ＋ ベル）  /  aurora … ひろがる ぼうけんの きょく（ストリングス ＋ ホルン）
//  のりものの はやさ（intensity 0〜1）で 楽器が ふえたり へったり する。
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---- きょくの せっけい：bar(小節番号, つよさ, add) の中で add(楽器, 音の高さ(MIDI), ステップ, ながさ(ステップ), つよさ) を よぶ ----
const TH_MARS = [[60, 60, 63, 67, 63], [60, 60, 63, 67, 72], [68, 68, 72, 75, 72], [68, 68, 72, 70, 67], [65, 65, 68, 72, 68], [67, 67, 71, 74, 71], [72, 72, 75, 79, 75], [74, 74, 71, 71, 67]];
const TH_JUP = [[[67, 0, 2], [64, 2, 2], [67, 4, 2], [72, 6, 2]], [[69, 0, 2], [67, 2, 2], [64, 4, 2], [62, 6, 2]], [[65, 0, 2], [69, 2, 2], [72, 4, 2], [77, 6, 2]], [[76, 0, 4], [74, 4, 4]],
    [[72, 0, 2], [67, 2, 2], [72, 4, 2], [76, 6, 2]], [[76, 0, 2], [74, 2, 2], [72, 4, 2], [69, 6, 2]], [[74, 0, 4], [71, 4, 2], [74, 6, 2]], [[72, 0, 8]]];
const LEAD_SW = [[[76, 0, 3], [79, 4, 2], [76, 6, 2], [72, 8, 4]], [[76, 0, 3], [81, 4, 2], [79, 6, 2], [76, 8, 4]], [[77, 0, 3], [81, 4, 2], [77, 6, 2], [72, 8, 4]], [[74, 0, 3], [79, 4, 2], [71, 8, 2], [74, 10, 2], [67, 12, 4]]];
const LEAD_AU = [[[69, 0, 6], [72, 6, 2], [76, 8, 8]], [[72, 0, 6], [69, 6, 2], [65, 8, 8]], [[67, 0, 6], [72, 6, 2], [76, 8, 8]], [[74, 0, 8], [71, 8, 4], [67, 12, 4]]];
// ---- 新5アトラクションの きょく（ぜんぶ オリジナル）----
const loopScore = {bpm: 146, beats: 4, sub: 2, gain: 1.0, bar(b, I, add){
    const rt = [0, -4, -2, -5][b % 4], root = 45 + rt, arp = [0, 3, 7, 12, 7, 3, 7, 10];
    for(let i = 0; i < 8; i++){ add("bass", root - 12, i, 1, .34); add("pluck", root + 12 + arp[i], i, 1, .13 + (i % 2 ? 0 : .05)); }
    add("string", root + 12, 0, 8, .1); add("string", root + 19, 0, 8, .08); [0, 4].forEach((st) => add("kick", 60, st, 1, .5)); [2, 6].forEach((st) => add("snare", 60, st, 1, .2)); for(let i = 0; i < 8; i++) add("hat", 60, i, 1, i % 2 ? .1 : .05);
    if(b % 8 >= 4){ [[0, 12, 2], [2, 15, 1], [3, 14, 1], [4, 12, 2], [6, 10, 2]].forEach(([st, m, len]) => add("brass", root + 24 + m - 12, st, len, .22)); add("timp", root, 0, 2, .4); }
    if(b % 8 === 7) for(let k = 0; k < 4; k++) add("snare", 60, 4 + k, 1, .1 + k * .05); if(b % 8 === 0) add("crash", 60, 0, 4, .3);
}};
export const SCORES = {
    loop: loopScore,
    mars: {bpm: 156, beats: 5, sub: 2, gain: 1, bar(b, I, add){
        const r = 36 + [0, 0, -4, -4, -7, -5, 0, -5][b % 8], hits = [0, 2, 3, 5, 7, 8], pit = [0, 0, 7, 0, 1, 7];
        hits.forEach((st, i) => add("pluck", r + 12 + pit[i], st, 1, .34 + .22 * I));
        add("bass", r, 0, 10, .5); if(I > .1){ add("string", r + 12, 0, 10, .12 + .16 * I); add("string", r + 19, 0, 10, .09 + .1 * I); }
        if(I > .35) [0, 5].forEach((st) => add("timp", r, st, 2, .5)); if(I > .65) [2, 3, 7, 8].forEach((st) => add("timp", r, st, 1, .3));
        if(I > .28){ TH_MARS[b % 8].forEach((m, i) => { add("brass", m, i * 2, 2, .42 + .12 * I); if(I > .8) add("brass", m - 12, i * 2, 2, .3); }); }
        if(I > .7 && b % 8 === 0) add("crash", 60, 0, 4, .5); if(I > .55 && b % 8 === 7) for(let k = 0; k < 4; k++) add("snare", 60, 6 + k, 1, .18 + k * .06);
    }},
    jupiter: {bpm: 138, beats: 2, sub: 4, gain: .7, bar(b, I, add){
        const rt = [0, 0, 5, 7, 0, 9, 5, 7][b % 8], root = 36 + rt, tones = (b % 8 === 5) ? [0, 3, 7, 12] : [0, 4, 7, 12], th = TH_JUP[b % 8];
        if(I >= .3){
            [0, 1, 2, 3, 2, 1, 2, 3].forEach((q, st) => add("pluck", root + 24 + tones[q], st, 1, .16 + .1 * I));
            add("bass", root, 0, 2, .55); add("bass", root + 7, 4, 2, .42); add("pluck", root + 19, 2, 1, .12); add("pluck", root + 19, 6, 1, .12);
            if(I > .45) th.forEach(([m, st, len]) => { add("horn", m, st, len, .46 + .1 * I); if(I > .8) add("horn", m - 4, st, len, .26); });
            if(I > .6){ add("timp", root, 0, 2, .4); add("timp", root, 4, 2, .3); } if(I > .85 && b % 8 === 7) add("crash", 60, 0, 4, .4);
        } else {
            tones.slice(0, 3).forEach((q) => add("string", root + 24 + q, 0, 8, .13)); add("bass", root, 0, 8, .4);
            th.forEach(([m, st, len]) => add("string", m, st, Math.max(len, 3), .26));
        }
    }},
    sweets: {bpm: 140, beats: 4, sub: 4, gain: 1.5, bar(b, I, add){
        const rt = [0, 9, 5, 7][b % 4], root = 36 + rt, tones = (b % 4 === 1) ? [0, 3, 7, 12] : [0, 4, 7, 12];
        add("kick", 40, 0, 1, .55); add("kick", 40, 8, 1, .5); if(I > .3){ add("kick", 40, 6, 1, .3); add("kick", 40, 14, 1, .3); } add("snare", 60, 4, 1, .32); add("snare", 60, 12, 1, .32);
        if(I > .3) for(let st = 0; st < 16; st += 2) add("hat", 80, st, 1, .16 + (st % 4 === 2 ? .06 : 0));
        [0, 0, 12, 0, 0, 12, 0, 7].forEach((o, i) => add("chip", root + o, i * 2, 2, .17));
        for(let st = 0; st < 16; st++) add("chip", root + 36 + tones[[0, 1, 2, 3, 2, 1, 2, 3][st % 8]], st, 1, .055 + .03 * I);
        if(I > .25) LEAD_SW[b % 4].forEach(([m, st, len]) => add("bell", m, st, len, .3));
        if(I > .7) LEAD_SW[b % 4].forEach(([m, st, len]) => add("chip", m + 12, st, len, .06));
    }},
    aurora: {bpm: 96, beats: 4, sub: 4, gain: .8, bar(b, I, add){
        const rt = [9, 5, 0, 7][b % 4], root = 36 + rt, minor = b % 4 === 0, tn = [0, 7, 12, minor ? 15 : 16, 19, minor ? 15 : 16, 12, 7];
        [0, 7, minor ? 15 : 16].forEach((q) => add("string", root + 24 + q, 0, 16, .12 + .12 * I)); add("bass", root, 0, 8, .5); add("bass", root, 8, 8, .42);
        for(let i = 0; i < 8; i++) add("bell", root + 36 + tn[i] - 12, i * 2, 2, .1 + .04 * I);
        if(I > .4){ add("timp", root, 0, 2, .4); add("timp", root, 10, 2, .3); } if(I > .55) LEAD_AU[b % 4].forEach(([m, st, len]) => add("horn", m, st, len, .4 + .1 * I));
        if(I > .8){ LEAD_AU[b % 4].forEach(([m, st, len]) => add("string", m + 12, st, len, .14)); if(b % 4 === 0) add("crash", 60, 0, 4, .35); }
    }},
    // 土星（2026-12-23 ジェット・ワールドツアー 第3幕）：ゆっくり ひろがる しずかな きょく（オリジナル）。ひくい 鐘が ぽーん…と なって、ストリングスが のびる。ホルンは ゆるやかな うた
    saturn: {bpm: 58, beats: 4, sub: 2, gain: .9, bar(b, I, add){
        const k = b % 8, roots = [45, 41, 38, 40, 45, 41, 38, 40], third = [3, 4, 3, 4, 3, 4, 3, 4][k], root = roots[k] - 12;
        const MEL = [[[76, 0, 6], [74, 6, 2]], [[72, 0, 4], [77, 4, 4]], [[74, 0, 6], [69, 6, 2]], [[71, 0, 4], [68, 4, 4]], [[76, 0, 4], [81, 4, 4]], [[77, 0, 6], [72, 6, 2]], [[69, 0, 4], [74, 4, 4]], [[68, 0, 4], [69, 4, 4]]][k];
        add("bass", root, 0, 8, .46); add("bass", root + 12, 0, 8, .16);
        [0, third, 7].forEach((q) => add("string", root + 24 + q, 0, 8, .1 + .1 * I));
        add("bell", root + 36, 0, 3, .17 + .05 * I); if(k % 2 === 0) add("bell", root + 43, 4, 3, .1);
        if(I > .12) MEL.forEach(([m, st, len]) => add("horn", m - 12, st, len, .2 + .12 * I));
        if(I > .45) [0, third, 7].forEach((q) => add("string", root + 36 + q, 0, 8, .06 + .06 * I));
        if(I > .5 && k % 4 === 0) add("timp", root, 0, 2, .26);
    }},
    // 月の ウサギの 村（2026-12-23 ムーンホイール つづき）：オルゴールの ような やさしい 3びょうしの 子守うた（オリジナル）。ぺったん、ぺったんと 木の おと（おもちつき）が ゆれる
    wheelx: {bpm: 60, beats: 3, sub: 2, gain: .9, bar(b, I, add){
        const k = b % 8, roots = [38, 43, 38, 45, 38, 43, 45, 38], root = roots[k];
        const MEL = [[[74, 0, 2], [78, 2, 2], [81, 4, 2]], [[79, 0, 3], [78, 3, 1], [76, 4, 2]], [[74, 0, 2], [76, 2, 2], [78, 4, 2]], [[73, 0, 6]], [[81, 0, 2], [78, 2, 2], [74, 4, 2]], [[76, 0, 3], [78, 3, 1], [79, 4, 2]], [[78, 0, 2], [76, 2, 2], [74, 4, 2]], [[74, 0, 6]]][k];
        add("bass", root, 0, 6, .4); add("bass", root + 12, 0, 6, .12);
        [0, 4, 7].forEach((q) => add("string", root + 24 + q, 0, 6, .06 + .06 * I));
        MEL.forEach(([m, st, len]) => add("bell", m, st, len, .2 + .08 * I)); if(I > .2) MEL.forEach(([m, st, len]) => add("bell", m + 12, st + 1, 1, .06));
        for(let i = 0; i < 3; i++) add("pluck", root + 24 + [0, 7, 4][i] + 12, i * 2, 1, .1);
        add("pluck", 50, 0, 1, .16); add("pluck", 45, 3, 1, .13);
    }},
    // 虹の 鍵盤の 橋（2026-12-23 スカイ・ライナー つづき）：鍵盤の 音が 主役なので、うしろは やわらかい 和音と かるい 低音（オリジナル・ハ長調）
    skyx: {bpm: 92, beats: 4, sub: 2, gain: .72, bar(b, I, add){
        const k = b % 8, ch = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 59, 62, 67]][(k >> 1) % 4];
        add("bass", ch[0], 0, 3, .3); add("bass", ch[0] + 7, 4, 3, .2);
        ch.slice(1).forEach((m) => add("string", m, 0, 8, .07 + .04 * I));
        for(let i = 0; i < 4; i++) add("pluck", ch[1 + (i % 3)] + 12, i * 2 + 1, 1, .07);
        if(k % 2 === 1) add("bell", ch[3] + 12, 4, 4, .1 + .06 * I); add("hat", 60, 2, 1, .04); add("hat", 60, 6, 1, .04);
    }},
    kaleido: {bpm: 84, beats: 3, sub: 2, gain: .8, bar(b, I, add){
        const root = [52, 49, 45, 47][b % 4], ch = [[0, 4, 7, 11], [0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 10]][b % 4];
        add("bass", root - 12, 0, 6, .24); add("string", root + ch[1] + 12, 0, 6, .07 + .04 * I); add("string", root + ch[2] + 12, 0, 6, .06 + .03 * I);
        const up = (b >> 2) % 2 ? [3, 2, 1, 0, 1, 2] : [0, 1, 2, 3, 2, 1];
        up.forEach((q, i) => add("bell", root + 24 + ch[q], i, 1, i ? .06 : .1));
        if(b % 2 === 1) add("pluck", root + 36 + ch[3 - (b % 4 > 1 ? 1 : 0)], 3, 3, .08);
    }},
    // 影絵劇場（2026-12-23 ゴースト つづき）：手回しオルガン風の ゆっくりした 3ぴょうし（オリジナル・ト長調）
    kagee: {bpm: 92, beats: 3, sub: 2, gain: .78, bar(b, I, add){
        const root = [43, 48, 50, 43, 40, 48, 50, 43][b % 8], mi = b % 8 === 4;
        add("bass", root, 0, 2, .3); for(const s of [2, 4]){ add("pluck", root + 12 + (mi ? 3 : 4), s, 1, .09); add("pluck", root + 19, s, 1, .08); }
        const mel = [[[74, 0, 4], [71, 4, 2]], [[72, 0, 2], [76, 2, 2], [72, 4, 2]], [[74, 0, 4], [69, 4, 2]], [[71, 0, 6]], [[76, 0, 4], [79, 4, 2]], [[76, 0, 2], [74, 2, 2], [72, 4, 2]], [[74, 0, 2], [72, 2, 2], [69, 4, 2]], [[67, 0, 6]]][b % 8];
        mel.forEach(([m, st, len]) => add("flute", m, st, len, .1 + .04 * I)); add("string", root + 24, 0, 6, .05);
    }},
    // 噴水ショー（2026-12-23 バードスプラッシュ つづき）：ハープ風の のぼる 分散和音と、ふくらむ 弦（オリジナル・ニ長調 4びょうし）
    wshow: {bpm: 112, beats: 4, sub: 2, gain: .84, bar(b, I, add){
        const ch = [[38, 62, 66, 69], [45, 61, 64, 69], [47, 62, 66, 71], [43, 62, 67, 71]][b % 4];
        add("bass", ch[0], 0, 4, .3); add("bass", ch[0] + 7, 4, 4, .2);
        [1, 2, 3, 1, 2, 3, 2, 3].forEach((q, i) => add("pluck", ch[q] + (i > 2 ? 12 : 0) + (i > 5 ? 12 : 0), i, 1, .08 + .02 * I));
        ch.slice(1).forEach((m) => add("string", m, 0, 8, .05 + .04 * I));
        const mel = [[[78, 0, 4], [81, 4, 4]], [[76, 0, 6], [73, 6, 2]], [[74, 0, 4], [78, 4, 4]], [[79, 0, 8]], [[81, 0, 4], [86, 4, 4]], [[85, 0, 6], [81, 6, 2]], [[83, 0, 4], [78, 4, 4]], [[79, 0, 4], [81, 4, 4]]][b % 8];
        mel.forEach(([m, st, len]) => add("flute", m, st, len, .09 + .04 * I));
    }},
    // 大移動（2026-12-23 サファリ つづき）：たいこが 駆ける リズムと、のびやかな ホルン（オリジナル・ハ長調）
    migra: {bpm: 108, beats: 4, sub: 4, gain: .84, bar(b, I, add){
        const root = [36, 41, 43, 36][b % 4];
        for(const s of [0, 3, 6, 8, 11, 14]) add("bass", root + (s === 6 || s === 14 ? 7 : 0), s, 2, s % 8 ? .2 : .34);
        for(let s = 0; s < 16; s += 2) add("hat", 60, s, 1, s % 4 ? .035 : .07);
        [root + 24, root + 28, root + 31].forEach((m) => add("string", m, 0, 16, .05 + .03 * I));
        const mel = [[[67, 0, 8], [72, 8, 8]], [[77, 0, 12], [76, 12, 4]], [[74, 0, 8], [79, 8, 8]], [[76, 0, 16]], [[72, 0, 4], [74, 4, 4], [76, 8, 8]], [[81, 0, 8], [77, 8, 8]], [[79, 0, 6], [77, 6, 2], [74, 8, 8]], [[72, 0, 16]]][b % 8];
        mel.forEach(([m, st, len]) => add("horn", m - 12, st, len, .09 + .05 * I));
        if(b % 2) for(const s of [2, 6, 10, 14]) add("pluck", root + 36 + [0, 4, 7, 4][(s >> 2) % 4], s, 1, .07);
    }},
    rewind: {bpm: 96, beats: 3, sub: 4, gain: .86, bar(b, I, add){   // やりすぎ つづき：下がる 音階の オルゴール風ワルツ（オリジナル）
        const root = [41, 40, 38, 36, 34, 36, 43, 36][b % 8];
        add("bass", root, 0, 4, .34); for(const s of [4, 8]) [root + 16, root + 19].forEach((m) => add("pluck", m + 12, s, 2, .08 + .03 * I));
        const mel = [[[84, 0, 4], [81, 4, 4], [77, 8, 4]], [[83, 0, 6], [79, 6, 6]], [[81, 0, 4], [77, 4, 4], [74, 8, 4]], [[79, 0, 12]], [[77, 0, 4], [74, 4, 4], [70, 8, 4]], [[76, 0, 6], [72, 6, 6]], [[74, 0, 2], [76, 2, 2], [79, 4, 4], [83, 8, 4]], [[84, 0, 12]]][b % 8];
        mel.forEach(([m, st, len]) => { add("pluck", m, st, len, .13); add("bell", m + 12, st, 2, .05 + .02 * I); });
        [root + 24, root + 31].forEach((m) => add("string", m, 0, 12, .05));
    }},
    kujira: {bpm: 66, beats: 4, sub: 2, gain: .9, bar(b, I, add){   // ムーンシップ つづき：ゆったりした くじらの 歌（オリジナル）
        const root = [38, 34, 41, 36, 38, 43, 34, 36][b % 8];
        add("bass", root, 0, 8, .26); [root + 24, root + 31, root + 34].forEach((m) => add("string", m, 0, 8, .055 + .03 * I));
        const mel = [[[74, 0, 6], [77, 6, 2]], [[82, 0, 8]], [[81, 0, 4], [77, 4, 4]], [[79, 0, 8]], [[74, 0, 2], [77, 2, 2], [81, 4, 4]], [[86, 0, 6], [83, 6, 2]], [[82, 0, 4], [77, 4, 4]], [[76, 0, 8]]][b % 8];
        mel.forEach(([m, st, len]) => add("flute", m - 12, st, len, .12 + .05 * I));
        for(const s of [0, 2, 4, 6]) add("pluck", root + 36 + [0, 7, 12, 7][s / 2], s, 2, .05);
        if(b % 4 === 3) add("bell", root + 60, 4, 4, .08);
    }},
    zerog: {bpm: 92, beats: 4, sub: 4, gain: .84, bar(b, I, add){   // コスモ つづき：ふわふわした コメディの 曲（オリジナル）
        const root = [36, 40, 41, 43, 36, 45, 38, 43][b % 8];
        for(const s of [0, 8]) add("bass", root + (s ? 7 : 0), s, 3, .3); for(const s of [4, 12]) [root + 16, root + 19].forEach((m) => add("pluck", m + 12, s, 2, .09));
        const mel = [[[72, 0, 2], [79, 3, 2], [76, 8, 6]], [[76, 0, 2], [83, 3, 2], [80, 8, 6]], [[81, 0, 4], [77, 6, 2], [72, 8, 8]], [[79, 0, 2], [74, 2, 2], [71, 4, 2], [79, 8, 6]], [[84, 0, 3], [79, 6, 3], [76, 12, 3]], [[81, 0, 6], [84, 8, 6]], [[74, 0, 2], [77, 2, 2], [81, 4, 2], [86, 8, 6]], [[83, 0, 4], [79, 4, 4], [74, 8, 2], [67, 12, 4]]][b % 8];
        mel.forEach(([m, st, len]) => add("chip", m - 12, st, len, .07 + .03 * I));
        for(const s of [2, 6, 10, 14]) add("hat", 60, s, 1, .045);
        if(b % 4 === 3) add("bell", root + 48, 14, 2, .1);
    }},
    koubou: {bpm: 96, beats: 4, sub: 4, gain: .84, bar(b, I, add){   // スイーツ つづき：工房の リズム曲（オリジナル）
        const root = [43, 48, 50, 43, 40, 48, 45, 50][b % 8];
        for(const s of [0, 6, 8]) add("bass", root - 12 + (s === 6 ? 7 : 0), s, 2, .3);
        add("kick", 36, 0, 1, .22); add("kick", 36, 8, 1, .2); for(const s of [4, 12]) add("snare", 50, s, 1, .09); for(let s = 2; s < 16; s += 4) add("hat", 60, s, 1, .05);
        const mel = [[[79, 0, 2], [83, 2, 2], [86, 4, 4], [83, 10, 2]], [[84, 0, 2], [88, 2, 2], [91, 4, 4], [88, 10, 2]], [[86, 0, 4], [90, 4, 2], [86, 8, 6]], [[83, 0, 2], [79, 4, 8]], [[76, 0, 2], [79, 2, 2], [83, 4, 4], [86, 10, 2]], [[84, 0, 4], [88, 6, 2], [84, 8, 6]], [[81, 0, 2], [84, 2, 2], [88, 4, 4], [84, 10, 4]], [[86, 0, 2], [81, 4, 2], [86, 8, 2], [90, 12, 4]]][b % 8];
        mel.forEach(([m, st, len]) => { add("pluck", m - 12, st, len, .12); add("bell", m, st, 2, .05 + .03 * I); });
        [root + 12, root + 16, root + 19].forEach((m) => add("string", m, 0, 16, .035 + .02 * I));
    }},
    neon: {bpm: 122, beats: 4, sub: 4, gain: .8, bar(b, I, add){   // ギャラクシー・ループ つづき：夜の 高速ドライブ曲（オリジナル）
        const root = [45, 41, 36, 43, 45, 41, 38, 40][b % 8];
        for(let s = 0; s < 16; s += 2) add("bass", root - 12 + (s % 8 === 6 ? 12 : 0), s, 1, .26);
        for(const s of [0, 4, 8, 12]) add("kick", 36, s, 1, .2); for(const s of [4, 12]) add("snare", 50, s, 1, .1); for(let s = 2; s < 16; s += 4) add("hat", 60, s, 1, .06);
        for(let s = 0; s < 16; s++) add("chip", root + 24 + [0, 7, 12, 7][s % 4], s, 1, .022 + .012 * I);
        const mel = [[[76, 0, 6], [81, 6, 10]], [[84, 0, 8], [81, 8, 8]], [[79, 0, 6], [76, 6, 10]], [[83, 0, 4], [79, 4, 4], [74, 8, 8]], [[88, 0, 6], [84, 6, 10]], [[81, 0, 8], [84, 8, 8]], [[86, 0, 4], [81, 4, 4], [77, 8, 8]], [[80, 0, 8], [83, 8, 8]]][b % 8];
        mel.forEach(([m, st, len]) => add("flute", m - 12, st, len, .1 + .05 * I));
        [root + 12, root + 16, root + 19].forEach((m) => add("string", m, 0, 16, .03));
    }},
    kawa: {bpm: 132, beats: 4, sub: 4, gain: .8, bar(b, I, add){   // チーズいせき つづき：チーズの 川の ドタバタ舟歌（オリジナル）
        const root = [48, 53, 55, 48, 45, 50, 55, 48][b % 8];
        for(const [s, o] of [[0, 0], [4, 7], [8, 0], [12, 7]]) add("bass", root - 12 + o, s, 2, .26);
        for(const s of [2, 6, 10, 14]) [root + 12, root + 16, root + 19].forEach((m) => add("string", m, s, 1, .035));
        add("kick", 36, 0, 1, .16); add("kick", 36, 8, 1, .16); for(const s of [4, 12]) add("snare", 50, s, 1, .08); for(let s = 2; s < 16; s += 4) add("hat", 60, s, 1, .05);
        const mel = [[[72, 0, 2], [76, 2, 2], [79, 4, 4], [76, 8, 4], [72, 12, 4]], [[77, 0, 4], [81, 4, 4], [77, 8, 8]], [[79, 0, 2], [78, 2, 2], [79, 4, 4], [83, 8, 4], [79, 12, 4]], [[76, 0, 6], [72, 6, 2], [67, 8, 8]], [[69, 0, 4], [72, 4, 4], [76, 8, 4], [72, 12, 4]], [[74, 0, 4], [77, 4, 4], [81, 8, 8]], [[79, 0, 2], [81, 2, 2], [79, 4, 2], [77, 6, 2], [74, 8, 4], [71, 12, 4]], [[72, 0, 4], [76, 4, 4], [72, 8, 8]]][b % 8];
        mel.forEach(([m, st, len]) => add("flute", m, st, len, .11 + .05 * I));
    }},
    // バードスプラッシュ（2026-11-29 ログ・スプラッシュとして作成 → 2026-11-30 作りなおし）：ちいさな せかいを ゆらゆら すすむ、やさしい 3ぴょうしの うた（オリジナル）
    splash: {bpm: 104, beats: 3, sub: 2, gain: .88, bar(b, I, add){
        const A = [[[76, 0, 2], [79, 2, 2], [81, 4, 2]], [[79, 0, 3], [76, 3, 3]], [[74, 0, 2], [76, 2, 2], [79, 4, 2]], [[72, 0, 6]], [[81, 0, 2], [79, 2, 2], [76, 4, 2]], [[79, 0, 3], [74, 3, 3]], [[76, 0, 2], [74, 2, 2], [72, 4, 2]], [[72, 0, 3], [67, 3, 3]]];
        const B = [[[84, 0, 2], [81, 2, 2], [79, 4, 2]], [[76, 0, 3], [79, 3, 3]], [[81, 0, 2], [79, 2, 2], [76, 4, 2]], [[74, 0, 6]], [[76, 0, 2], [79, 2, 2], [84, 4, 2]], [[83, 0, 3], [79, 3, 3]], [[81, 0, 2], [79, 2, 2], [74, 4, 2]], [[72, 0, 6]]];
        const k = b % 16, part = k < 8 ? A : B, mel = part[k % 8], rt = (k < 8 ? [0, 0, 7, 0, 5, 0, 7, 0] : [0, 0, 5, 0, 0, 0, 7, 0])[k % 8], root = 36 + rt;
        add("bass", root, 0, 2, .42); add("pluck", root + 16, 2, 1, .12 + .04 * I); add("pluck", root + 19, 4, 1, .12 + .04 * I);
        mel.forEach(([m, st, len]) => add("bell", m, st, len, .13 + .05 * I));
        add("string", root + 24, 0, 6, .1 + .08 * I); add("string", root + 28, 0, 6, .08 + .06 * I);
        if(I > .3) mel.forEach(([m, st, len]) => add("horn", m - 12, st, len, .2 + .1 * I));
        if(I > .55){ add("timp", root, 0, 1, .3); add("timp", root, 3, 1, .22); }
        if(I > .8 && b % 4 === 0) add("crash", 60, 0, 3, .3);
    }},
    // コスモ・クルーズ（2026-11-27）：ひろい うちゅうを ゆったり すすむ、あかるい ぼうけんの きょく（オリジナル）
    cosmo: {bpm: 108, beats: 4, sub: 4, gain: .85, bar(b, I, add){
        const rt = [0, 7, 9, 5, 0, 5, 7, 7][b % 8], root = 38 + rt, third = (b % 8 === 2) ? 3 : 4;
        [0, 7, third + 12].forEach((q) => add("string", root + 12 + q, 0, 16, .1 + .1 * I)); add("bass", root, 0, 6, .46); add("bass", root + 7, 8, 4, .36); add("bass", root, 12, 4, .34);
        const arp = [0, 7, 12, 16, 19, 16, 12, 7];
        for(let i = 0; i < 8; i++) add("bell", root + 24 + (arp[i] === 16 ? third + 12 : arp[i]), i * 2, 2, .08 + .04 * I);
        const mel = [[0, 0, 4], [7, 4, 2], [12, 6, 2], [third + 12, 8, 6], [7, 14, 2]];
        if(I > .3) mel.forEach(([m, st, len]) => add("horn", root + 24 + m + (b % 8 >= 4 ? 2 : 0), st, len, .26 + .1 * I));
        if(I > .5){ add("timp", root, 0, 2, .32); add("timp", root, 8, 2, .26); add("hat", 70, 4, 1, .1); add("hat", 70, 12, 1, .1); }
        if(I > .75 && b % 4 === 0) add("crash", 60, 0, 4, .3);
    }},
    // コスモクルーズ・ミッション：くろがねの かんたい（おもく ぶきみな、ゆっくりの ぎょうれつ）。オリジナル
    cos2dark: {bpm: 78, beats: 4, sub: 4, gain: .9, bar(b, I, add){
        const rt = [0, 0, 3, 1, 0, 0, 5, 3][b % 8], root = 33 + rt;
        [0, 7, 12].forEach((q) => add("string", root + 12 + q, 0, 16, .12 + .06 * I)); add("bass", root, 0, 8, .6); add("bass", root, 8, 4, .5); add("bass", root + 1, 12, 4, .4);
        add("timp", root, 0, 2, .42); add("timp", root, 6, 2, .3); add("timp", root + 5, 10, 2, .34); add("timp", root, 14, 2, .3);
        if(b % 2 === 0){ [[0, 0, 3], [0, 3, 1], [3, 4, 2], [1, 6, 2], [0, 8, 6]].forEach(([m, st, len]) => add("horn", root + 24 + m, st, len, .3)); }
        else add("bell", root + 36, 2, 2, .09), add("bell", root + 31, 10, 2, .08);
        if(b % 4 === 3) add("crash", 55, 0, 4, .25);
    }},
    // コスモクルーズ・ミッション：だっしゅつ（はやい ビートの ひっぱる きょく）。オリジナル
    cos2run: {bpm: 146, beats: 4, sub: 4, gain: .9, bar(b, I, add){
        const rt = [0, 0, 5, 3, 0, 0, 7, 5][b % 8], root = 38 + rt;
        [0, 7, 12].forEach((q) => add("string", root + 12 + q, 0, 16, .12 + .06 * I)); for(let i = 0; i < 8; i++) add("bass", root + (i % 4 === 3 ? 7 : 0), i * 2, 2, .42);
        for(const st of [0, 4, 8, 12]) add("timp", root, st, 1, .4); for(let i = 0; i < 16; i += 2) add("hat", 70, i, 1, .12);
        const arp = [0, 3, 7, 12, 7, 3, 7, 12]; for(let i = 0; i < 8; i++) add("bell", root + 24 + arp[i], i * 2, 2, .09 + .04 * I);
        [[0, 0, 4], [3, 4, 2], [7, 6, 2], [12, 8, 6], [7, 14, 2]].forEach(([m, st, len]) => add("horn", root + 24 + m, st, len, .3));
        if(b % 4 === 0) add("crash", 60, 0, 4, .3);
    }},
    // AI学園（2026-12-21）：みらい がっこうの 4Dシアター。ハ短調の ドライブ感（オリジナル）。はやさ（intensity）で がっきが ふえる
    // 「明示」（2026-12-24）：占いの 館の ふしぎな ワルツ風の きょく（3びょうし・イ短調・オリジナル・歌なし）。 intensity が あがるほど 弦と 打楽器が くわわる。
    meiji: {bpm: 150, beats: 3, sub: 4, gain: .95, bar(b, I, add){
        const k = b % 8, root = [33, 29, 38, 40, 33, 36, 29, 40][k], third = [3, 4, 3, 4, 3, 4, 4, 4][k];
        const MEL = [[[81, 0, 4], [76, 4, 2], [77, 6, 2], [76, 8, 4]], [[77, 0, 6], [72, 6, 2], [74, 8, 4]], [[74, 0, 4], [77, 4, 4], [81, 8, 4]], [[80, 0, 4], [76, 4, 4], [71, 8, 4]],
            [[81, 0, 4], [84, 4, 2], [83, 6, 2], [81, 8, 4]], [[79, 0, 6], [76, 6, 2], [72, 8, 4]], [[77, 0, 4], [81, 4, 4], [84, 8, 4]], [[83, 0, 4], [80, 4, 4], [76, 8, 4]]];
        add("bass", root, 0, 4, .34 + .1 * I); [4, 8].forEach((st) => [third + 12, 19].forEach((q) => add("pluck", root + 12 + q, st, 2, .07 + .03 * I)));
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 12, .055 + .07 * I));
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 4), .09 + .06 * I));
        if(I > .35){ const arp = [0, third, 7, 12, 7, third]; for(let i = 0; i < 6; i++) add("chip", root + 24 + arp[i], i * 2, 1, .05 + .04 * I); }
        if(I > .45) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .09 + .05 * I));
        if(I > .55){ add("kick", 40, 0, 1, .36); add("hat", 70, 4, 1, .1); add("hat", 70, 8, 1, .08); }
        if(I > .7){ MEL[k].forEach(([m, st, len]) => add("brass", m - 12, st, len, .14 + .08 * I)); add("timp", root, 0, 2, .32); }
        if(k === 7 && I > .55) for(let q = 0; q < 4; q++) add("snare", 60, 8 + q, 1, .08 + q * .05);
        if(k === 0 && I > .45) add("crash", 60, 0, 4, .26);
    }},
    // 「危機一髪」（2026-12-24）：夏の 一日の かけぬける きょく（4びょうし・ハ長調・オリジナル・歌なし）。 intensity が あがるほど 楽器が ふえる
    kiki: {bpm: 132, beats: 4, sub: 4, gain: .95, bar(b, I, add){
        const k = b % 8, root = [36, 31, 33, 29, 36, 31, 29, 31][k], third = [4, 4, 3, 4, 4, 4, 4, 4][k];
        const MEL = [[[76, 0, 3], [79, 3, 3], [84, 6, 4], [83, 10, 2], [79, 12, 4]], [[74, 0, 3], [79, 3, 3], [83, 6, 4], [81, 10, 2], [79, 12, 4]], [[72, 0, 3], [76, 3, 3], [81, 6, 4], [79, 10, 2], [76, 12, 4]], [[77, 0, 4], [81, 4, 4], [84, 8, 6]],
            [[88, 0, 3], [86, 3, 3], [84, 6, 4], [79, 10, 2], [84, 12, 4]], [[86, 0, 3], [83, 3, 3], [79, 6, 4], [81, 10, 2], [83, 12, 4]], [[84, 0, 4], [81, 4, 4], [77, 8, 4], [81, 12, 4]], [[79, 0, 8], [83, 8, 4], [86, 12, 4]]];
        [0, 8].forEach((st) => add("bass", root, st, 4, .3 + .1 * I)); add("bass", root + 7, 4, 3, .2 + .08 * I); add("bass", root + 12, 12, 3, .18 + .08 * I);
        [2, 6, 10, 14].forEach((st) => [third + 12, 19, 24].forEach((q) => add("pluck", root + 12 + q, st, 1, .05 + .03 * I)));
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .04 + .06 * I));
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 4), .085 + .06 * I));
        if(I > .3){ add("hat", 70, 4, 1, .09); add("hat", 70, 12, 1, .09); }
        if(I > .45) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .08 + .05 * I));
        if(I > .55){ add("kick", 40, 0, 1, .36); add("kick", 40, 8, 1, .3); add("snare", 60, 4, 1, .12); add("snare", 60, 12, 1, .14); }
        if(I > .7){ MEL[k].forEach(([m, st, len]) => add("brass", m - 12, st, len, .13 + .08 * I)); }
        if(k === 7 && I > .5) for(let q = 0; q < 4; q++) add("snare", 60, 12 + q, 1, .08 + q * .05);
        if(k === 0 && I > .45) add("crash", 60, 0, 4, .24);
    }},
    // 「危機一髪」・おわり：夕焼けの しずかな きょく（ゆっくりの 4びょうし・ヘ長調・オリジナル）
    kiki_end: {bpm: 74, beats: 4, sub: 4, gain: .9, fadeIn: 1.8, bar(b, I, add){
        const k = b % 8, root = [29, 36, 38, 34, 33, 36, 34, 36][k], third = [4, 4, 3, 4, 3, 4, 4, 4][k];
        const MEL = [[[77, 0, 6], [81, 6, 2], [84, 8, 8]], [[83, 0, 6], [79, 6, 2], [76, 8, 8]], [[77, 0, 8], [81, 8, 4], [86, 12, 4]], [[86, 0, 6], [82, 6, 2], [77, 8, 8]],
            [[84, 0, 8], [81, 8, 4], [76, 12, 4]], [[79, 0, 6], [84, 6, 2], [88, 8, 8]], [[86, 0, 4], [82, 4, 4], [81, 8, 4], [82, 12, 4]], [[79, 0, 16]]];
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .05 + .08 * I));
        add("bass", root, 0, 8, .2 + .14 * I); add("bass", root + 7, 8, 8, .14 + .1 * I);
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 6), .085 + .06 * I));
        if(I > .3){ const arp = [0, third, 7, 12, 7, third, 0, third]; for(let i = 0; i < 8; i++) add("pluck", root + 24 + arp[i], i * 2, 2, .035 + .03 * I); }
        if(I > .5) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .06 + .04 * I));
    }},
    kiki_odd: {bpm: 64, beats: 4, sub: 4, gain: .85, fadeIn: 2.4, bar(b, I, add){   // おまけ：本の ページが めくれる ような オルゴール風
        const k = b % 4, root = [38, 34, 31, 33][k], third = [3, 4, 3, 4][k];
        const MEL = [[[74, 0, 4], [81, 4, 4], [77, 8, 8]], [[74, 0, 4], [82, 4, 4], [77, 8, 8]], [[74, 0, 4], [79, 4, 4], [82, 8, 8]], [[73, 0, 4], [76, 4, 4], [81, 8, 8]]];
        add("bass", root, 0, 16, .16 + .1 * I); [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .035 + .05 * I));
        MEL[k].forEach(([m, st, len]) => add("bell", m, st, len, .09 + .04 * I));
        for(let i = 0; i < 8; i += 2) add("bell", root + 36 + [0, third, 7, third][i / 2], i * 2 + 2, 2, .03);
    }},
    kiki_none: {bpm: 60, beats: 4, sub: 4, gain: 1, bar(){}},
    // 「職業選択」（2026-12-24）：まいにちを あるく ような はずむ きょく（4びょうし・ト長調・オリジナル・歌なし）。 intensity が あがるほど 楽器が ふえる
    shoku: {bpm: 116, beats: 4, sub: 4, gain: .95, bar(b, I, add){
        const k = b % 8, root = [31, 28, 36, 38, 31, 35, 36, 38][k], third = [4, 3, 4, 4, 4, 3, 4, 4][k];
        const MEL = [[[74, 0, 2], [79, 2, 2], [83, 4, 4], [81, 8, 2], [79, 10, 2], [74, 12, 4]], [[71, 0, 2], [76, 2, 2], [79, 4, 4], [78, 8, 2], [76, 10, 2], [71, 12, 4]], [[72, 0, 2], [76, 2, 2], [79, 4, 4], [84, 8, 4], [79, 12, 4]], [[78, 0, 3], [81, 3, 3], [86, 6, 6], [81, 12, 4]],
            [[83, 0, 2], [81, 2, 2], [79, 4, 4], [74, 8, 2], [79, 10, 2], [83, 12, 4]], [[86, 0, 3], [83, 3, 3], [78, 6, 4], [74, 10, 2], [78, 12, 4]], [[84, 0, 4], [79, 4, 4], [76, 8, 4], [79, 12, 4]], [[81, 0, 4], [78, 4, 4], [74, 8, 8]]];
        [0, 6, 8].forEach((st, i) => add("bass", root + (i === 1 ? 7 : 0), st, i === 1 ? 2 : 4, .26 + .1 * I)); add("bass", root + 7, 12, 3, .18 + .08 * I);
        [2, 6, 10, 14].forEach((st) => [third + 12, 19].forEach((q) => add("pluck", root + 12 + q, st, 1, .055 + .03 * I)));
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .035 + .055 * I));
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 4), .08 + .055 * I));
        if(I > .3){ add("hat", 70, 4, 1, .08); add("hat", 70, 12, 1, .08); }
        if(I > .45) MEL[k].forEach(([m, st, len]) => add("flute", m, st, len, .07 + .05 * I));
        if(I > .55){ add("kick", 40, 0, 1, .34); add("kick", 40, 8, 1, .28); add("snare", 60, 4, 1, .11); add("snare", 60, 12, 1, .13); }
        if(I > .72) MEL[k].forEach(([m, st, len]) => add("brass", m - 12, st, len, .12 + .08 * I));
        if(k === 0 && I > .45) add("crash", 60, 0, 4, .22);
    }},
    // 「職業選択」・おわり：帰り道の ゆうやけの きょく（ゆっくりの 4びょうし・ニ長調・オリジナル）
    shoku_end: {bpm: 72, beats: 4, sub: 4, gain: .9, fadeIn: 1.8, bar(b, I, add){
        const k = b % 8, root = [38, 33, 35, 31, 38, 30, 31, 33][k], third = [4, 4, 3, 4, 4, 3, 4, 4][k];
        const MEL = [[[78, 0, 6], [81, 6, 2], [86, 8, 8]], [[85, 0, 6], [81, 6, 2], [76, 8, 8]], [[78, 0, 8], [74, 8, 4], [78, 12, 4]], [[79, 0, 6], [83, 6, 2], [86, 8, 8]],
            [[86, 0, 8], [81, 8, 4], [78, 12, 4]], [[81, 0, 6], [85, 6, 2], [78, 8, 8]], [[83, 0, 4], [86, 4, 4], [91, 8, 4], [86, 12, 4]], [[85, 0, 16]]];
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .05 + .075 * I));
        add("bass", root, 0, 8, .2 + .13 * I); add("bass", root + 7, 8, 8, .13 + .1 * I);
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 6), .08 + .055 * I));
        if(I > .3){ const arp = [0, 7, third + 12, 12, 19, 12, third + 12, 7]; for(let i = 0; i < 8; i++) add("pluck", root + 24 + arp[i], i * 2, 2, .03 + .03 * I); }
        if(I > .5) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .055 + .04 * I));
    }},
    shoku_odd: {bpm: 66, beats: 4, sub: 4, gain: .85, fadeIn: 2.4, bar(b, I, add){   // おまけ：ふしぎな 案内人の、時計の ような きょく
        const k = b % 4, root = [28, 36, 33, 35][k], third = [3, 4, 3, 4][k];
        const MEL = [[[76, 0, 4], [79, 4, 4], [83, 8, 8]], [[79, 0, 4], [84, 4, 4], [83, 8, 8]], [[81, 0, 4], [76, 4, 4], [72, 8, 8]], [[78, 0, 4], [83, 4, 4], [87, 8, 8]]];
        add("bass", root, 0, 16, .15 + .1 * I); [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 16, .03 + .045 * I));
        MEL[k].forEach(([m, st, len]) => add("bell", m, st, len, .085 + .04 * I));
        for(let i = 0; i < 16; i += 4) add("pluck", root + 36 + (i % 8 ? 7 : 0), i, 1, .04);
    }},
    shoku_none: {bpm: 60, beats: 4, sub: 4, gain: 1, bar(){}},
    // 「明示」・おわり：あおとの しずかな ひかりの きょく（ゆっくりの 3びょうし・ハ長調・オリジナル）。 intensity が ちいさい ほど、ひとりぼっちの ように。
    meiji_end: {bpm: 76, beats: 3, sub: 4, gain: .9, fadeIn: 1.8, bar(b, I, add){
        const k = b % 8, root = [36, 33, 29, 31, 36, 40, 29, 31][k], third = [4, 3, 4, 4, 4, 3, 4, 4][k];
        const MEL = [[[76, 0, 8], [79, 8, 4]], [[81, 0, 6], [76, 6, 2], [72, 8, 4]], [[77, 0, 8], [81, 8, 4]], [[79, 0, 6], [74, 6, 2], [71, 8, 4]],
            [[84, 0, 6], [83, 6, 2], [79, 8, 4]], [[83, 0, 8], [76, 8, 4]], [[81, 0, 4], [84, 4, 4], [81, 8, 4]], [[79, 0, 12]]];
        [0, third + 12, 19].forEach((q) => add("string", root + 12 + q, 0, 12, .05 + .08 * I));
        add("bass", root, 0, 8, .22 + .14 * I);
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 6), .085 + .06 * I));
        if(I > .3){ const arp = [0, third, 7, 12, 7, third]; for(let i = 0; i < 6; i++) add("bell", root + 24 + arp[i], i * 2, 2, .035 + .03 * I); }
        if(I > .5) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .06 + .04 * I));
    }},
    // 「明示」・おまけ「回答の 記録」：しずかで ぞくっと する きょく。 ひくい うなり・まばらな たかい ベル・とけいの おと。
    meiji_odd: {bpm: 58, beats: 4, sub: 4, gain: .85, fadeIn: 2.4, bar(b, I, add){
        const k = b % 8, BELL = [[[93, 4]], [], [[88, 0], [87, 10]], [], [[95, 8]], [], [[82, 2], [81, 12]], [[100, 6]]][k];
        add("string", 33, 0, 16, .08 + .05 * I); add("string", 39, 0, 16, .05 + .04 * I);   // A と D♯：ぶつかる 2つの おと
        BELL.forEach(([m, st]) => add("bell", m, st, 3, .065 + .055 * I));
        if(I > .06) for(const st of [2, 6, 10, 14]) add("chip", 97, st, 1, .055 + .045 * I);
        if(I > .1) for(const st of [0, 8]){ add("timp", 33, st, 2, .24 + .12 * I); add("timp", 33, st + 3, 2, .14 + .08 * I); }
    }},
    meiji_none: {bpm: 60, beats: 4, sub: 4, gain: 1, bar(){}},   // あおが いなくなった ところの 「むおん」
    aigaku: {bpm: 128, beats: 4, sub: 4, gain: .95, bar(b, I, add){
        const k = b % 8, root = [36, 32, 39, 34, 36, 32, 41, 43][k], third = [3, 4, 4, 4, 3, 4, 4, 4][k];
        const MOT = [[[79, 0, 3], [77, 4, 1], [75, 6, 2], [72, 8, 4], [75, 12, 4]], [[80, 0, 3], [79, 4, 1], [77, 6, 2], [72, 8, 6]], [[79, 0, 2], [82, 2, 2], [84, 4, 4], [82, 8, 2], [79, 10, 6]], [[82, 0, 3], [79, 4, 1], [77, 6, 2], [74, 8, 6]],
            [[79, 0, 3], [77, 4, 1], [75, 6, 2], [72, 8, 4], [75, 12, 4]], [[84, 0, 4], [80, 4, 4], [77, 8, 4], [80, 12, 4]], [[81, 0, 4], [77, 4, 4], [72, 8, 4], [77, 12, 4]], [[79, 0, 2], [83, 2, 2], [86, 4, 4], [83, 8, 2], [79, 10, 2], [74, 12, 4]]];
        [0, 7, third + 12].forEach((q) => add("string", root + 12 + q, 0, 16, .1 + .09 * I));
        for(let i = 0; i < 16; i++) add("bass", root + (i % 8 === 6 ? 7 : 0), i, 1, i % 4 === 0 ? .4 : .26);
        add("kick", 40, 0, 1, .42); add("kick", 40, 4, 1, .34); add("kick", 40, 8, 1, .42); add("kick", 40, 12, 1, .34);
        if(I > .15){ const arp = [0, third, 7, 12, 7, third, 7, 12]; for(let i = 0; i < 16; i++) add("chip", root + 24 + arp[i % 8], i, 1, .08 + .05 * I); }
        if(I > .3) MOT[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 3), .1 + .05 * I));
        if(I > .45) MOT[k].forEach(([m, st, len]) => add("brass", m - 12, st, len, .2 + .08 * I));
        if(I > .55){ for(let i = 0; i < 16; i += 2) add("hat", 70, i, 1, i % 4 === 2 ? .12 : .07); add("snare", 60, 4, 1, .2); add("snare", 60, 12, 1, .22); }
        if(I > .7) MOT[k].forEach(([m, st, len]) => add("string", m, st, len, .12));
        if(k === 7 && I > .5) for(let q = 0; q < 4; q++) add("snare", 60, 12 + q, 1, .1 + q * .05);
        if(k === 0 && I > .4) add("crash", 60, 0, 4, .28);
    }},
    // AI学園・おわり（2026-12-22）：ミライとの おわかれの ねもり うた（ハ短調・ゆっくり・オリジナル）。 intensity が ちいさい ほど、さびしく うすく なる（ベルの メロディだけ → パッドだけ）
    aigaku_end: {bpm: 63, beats: 4, sub: 4, gain: .9, fadeIn: 1.8, bar(b, I, add){
        const k = b % 8, root = [36, 32, 39, 34, 36, 32, 41, 43][k], third = [3, 4, 4, 4, 3, 4, 3, 4][k];
        const MEL = [[[79, 0, 6], [77, 6, 2], [75, 8, 4], [72, 12, 4]], [[72, 0, 6], [75, 6, 2], [80, 8, 8]], [[79, 0, 6], [75, 6, 2], [74, 8, 4], [70, 12, 4]], [[77, 0, 6], [74, 6, 2], [70, 8, 8]],
            [[79, 0, 4], [82, 4, 2], [84, 6, 6], [82, 12, 4]], [[84, 0, 4], [80, 4, 4], [75, 8, 8]], [[77, 0, 6], [80, 6, 2], [84, 8, 4], [80, 12, 4]], [[83, 0, 6], [79, 6, 2], [74, 8, 8]]];
        [0, 7, third + 12].forEach((q) => add("string", root + 12 + q, 0, 16, .06 + .07 * I));
        add("bass", root, 0, 8, .26 + .14 * I); if(I > .2) add("bass", root + 7, 8, 8, .18);
        if(I > .1) MEL[k].forEach(([m, st, len]) => add("bell", m, st, Math.min(len, 6), .085 + .06 * I));
        if(I > .3){ const arp = [0, third, 7, 12, 7, third, 7, 12]; for(let i = 0; i < 8; i++) add("bell", root + 24 + arp[i], i * 2, 2, .04 + .03 * I); }
        if(I > .5) MEL[k].forEach(([m, st, len]) => add("string", m - 12, st, len, .05 + .04 * I));
    }},
    // AI学園・おまけ「ひみつの 記録」（2026-12-22）：しずかで ぞくっと する きょく。 ひくい うなり・まばらな たかい ベル・とけいの ちくたく・しんぞうの おと。 さけび声や きゅうな 大音量は つかわない
    aigaku_odd: {bpm: 60, beats: 4, sub: 4, gain: .85, fadeIn: 2.4, bar(b, I, add){
        const k = b % 8, BELL = [[], [[90, 2]], [], [[85, 6]], [[91, 3], [84, 12]], [], [[79, 8]], [[96, 2], [90, 10]]][k];
        add("string", 36, 0, 16, .08 + .05 * I); add("string", 42, 0, 16, .055 + .04 * I);   // C と F♯：ぶつかる 2つの おと
        BELL.forEach(([m, st]) => add("bell", m, st, 3, .07 + .06 * I));
        if(I > .06) for(const st of [0, 4, 8, 12]) add("chip", 100, st, 1, .07 + .05 * I);   // ちくたく
        if(I > .1) for(const st of [0, 4, 8, 12]){ add("timp", 36, st, 2, .26 + .12 * I); add("timp", 36, st + 2, 2, .16 + .08 * I); }   // どくん・どくん
    }},
    aigaku_none: {bpm: 60, beats: 4, sub: 4, gain: 1, bar(){}},   // ミライが とまった ところの 「むおん」
    // やりすぎアドベンチャー（2026-12-17）：ちょっと こわくて わくわくする ダーク・ライドの きょく（ニ短調・オリジナル）。はやさ（intensity）で がっきが ふえる
    yarisugi: {bpm: 134, beats: 4, sub: 4, gain: .95, bar(b, I, add){
        const k = b % 8, root = [38, 38, 34, 34, 43, 45, 38, 45][k], third = [3, 3, 4, 4, 3, 4, 3, 4][k];
        const MOT = [[[74, 0, 3], [72, 4, 1], [74, 6, 2], [77, 8, 4], [74, 12, 4]], [[76, 0, 3], [74, 4, 1], [72, 6, 2], [69, 8, 6]], [[70, 0, 2], [74, 2, 2], [77, 4, 2], [82, 8, 4], [77, 12, 4]], [[81, 0, 3], [79, 4, 1], [77, 6, 2], [74, 8, 6]],
            [[79, 0, 3], [77, 4, 1], [74, 6, 2], [70, 8, 4], [74, 12, 4]], [[73, 0, 2], [76, 2, 2], [81, 4, 4], [80, 8, 2], [81, 10, 6]], [[77, 0, 4], [74, 4, 4], [69, 8, 4], [74, 12, 4]], [[76, 0, 2], [73, 2, 2], [69, 4, 2], [76, 8, 2], [81, 10, 2], [81, 12, 4]]];
        [0, 7, third + 12].forEach((q) => add("string", root + 12 + q, 0, 16, .1 + .1 * I));
        for(let i = 0; i < 8; i++) add("bass", root + (i % 4 === 3 ? 7 : 0), i * 2, 2, .4);
        add("timp", root, 0, 2, .42); add("timp", root, 6, 2, .3); add("timp", root, 10, 2, .34);
        if(I > .2){ const arp = [0, third, 7, 12, 7, third, 7, 10]; for(let i = 0; i < 8; i++) add("pluck", root + 24 + arp[i], i * 2, 1, .1 + .04 * I); }
        if(I > .3) add("bell", MOT[k][0][0] + 12, 0, 3, .08 + .04 * I);
        if(I > .42) MOT[k].forEach(([m, st, len]) => add("brass", m - 12, st, len, .22 + .08 * I));
        if(I > .6){ for(let i = 0; i < 16; i += 2) add("hat", 70, i, 1, i % 4 === 2 ? .12 : .07); add("snare", 60, 4, 1, .2); add("snare", 60, 12, 1, .22); }
        if(I > .75) MOT[k].forEach(([m, st, len]) => add("string", m, st, len, .12));
        if(k === 7 && I > .5) for(let q = 0; q < 4; q++) add("snare", 60, 12 + q, 1, .1 + q * .05);
        if(k === 0 && I > .4) add("crash", 60, 0, 4, .3);
    }}
};

export function createScore(host){
    let timer = null, name = "", bar = 0, nextT = 0, I = 0, It = 0, master = null, noiseBuf = null;
    const noise = (ac) => { if(noiseBuf) return noiseBuf; const n = ac.sampleRate, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let s = 1234567; for(let i = 0; i < n; i++){ s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; } return noiseBuf = b; };
    function voice(ac, out, inst, midi, t, dur, vel){
        const f = mtof(midi), end = t + dur;
        const env = (a, peak, rel) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, Math.max(t + a, end - rel)); g.gain.exponentialRampToValueAtTime(.0001, end + rel); g.connect(out); return g; };
        const osc = (type, fr, det, dst, st, en) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = fr; if(det) o.detune.value = det; o.connect(dst); o.start(st); o.stop(en); return o; };
        if(inst === "pluck"){ const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0001, t + Math.min(.28, dur * 1.8 + .06)); g.connect(out); osc("triangle", f, 0, g, t, t + .36); osc("square", f * 2, 0, g, t, t + .1); }
        else if(inst === "bass"){ const g = env(.02, vel * .8, .2); osc("sine", f, 0, g, t, end + .3); osc("triangle", f * 2, 0, g, t, end + .3); }
        else if(inst === "brass" || inst === "horn"){ const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = .8; lp.frequency.setValueAtTime(f * 1.6, t); lp.frequency.linearRampToValueAtTime(f * (inst === "brass" ? 5.5 : 4), t + .14); const g = env(inst === "brass" ? .03 : .05, vel * .35, .1); lp.connect(g); osc("sawtooth", f, -6, lp, t, end + .2); osc("sawtooth", f, 6, lp, t, end + .2); if(inst === "horn") osc("square", f, 0, lp, t, end + .2); }
        else if(inst === "string"){ const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; const g = env(.16, vel * .3, .25); lp.connect(g); osc("sawtooth", f, -9, lp, t, end + .5); osc("sawtooth", f, 9, lp, t, end + .5); }
        else if(inst === "bell"){ const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); g.connect(out); osc("sine", f, 0, g, t, t + 1.2); const g2 = ac.createGain(); g2.gain.setValueAtTime(vel * .3, t); g2.gain.exponentialRampToValueAtTime(.0001, t + .5); g2.connect(out); osc("sine", f * 3.01, 0, g2, t, t + .6); }
        else if(inst === "chip"){ const g = ac.createGain(); g.gain.setValueAtTime(vel * .5, t); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.07, dur * .9)); g.connect(out); osc("square", f, 0, g, t, t + Math.max(.1, dur)); }
        else if(inst === "timp"){ const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); g.connect(out); const o = osc("sine", f * 2, 0, g, t, t + .6); o.frequency.exponentialRampToValueAtTime(f, t + .09); }
        else if(inst === "kick"){ const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); g.connect(out); const o = osc("sine", 150, 0, g, t, t + .2); o.frequency.exponentialRampToValueAtTime(42, t + .12); }
        else { const src = ac.createBufferSource(); src.buffer = noise(ac); const fl = ac.createBiquadFilter(), g = ac.createGain(); let len = .1;
            if(inst === "snare"){ fl.type = "bandpass"; fl.frequency.value = 1900; fl.Q.value = .7; len = .13; } else if(inst === "hat"){ fl.type = "highpass"; fl.frequency.value = 7000; len = .045; } else { fl.type = "highpass"; fl.frequency.value = 2800; len = 1.5; }
            g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); src.connect(fl); fl.connect(g); g.connect(out); src.start(t, Math.random() * .5); src.stop(t + len + .05); }
    }
    function schedule(){
        const ac = host.ac(); if(!ac || !master || !name) return; const S = SCORES[name]; if(!S) return;
        const barDur = S.beats * 60 / S.bpm, stepDur = barDur / (S.beats * S.sub);
        if(nextT < ac.currentTime + .05) nextT = ac.currentTime + .08;
        while(nextT < ac.currentTime + .7){
            I += (It - I) * .55; const t0 = nextT;
            S.bar(bar, I, (inst, midi, st, len, vel) => voice(ac, master, inst, midi, t0 + st * stepDur, Math.max(.05, len * stepDur), vel));
            nextT += barDur; bar++;
        }
    }
    return {
        start(n){ if(name === n && timer) return; this.stop(); const ac = host.ac(); if(!ac || !SCORES[n]) return; name = n; bar = 0; I = 0; It = 0; nextT = 0; master = ac.createGain(); { const g0 = .9 * (SCORES[n].gain || 1), fi = SCORES[n].fadeIn; if(fi){ master.gain.setValueAtTime(.0001, ac.currentTime); master.gain.linearRampToValueAtTime(g0, ac.currentTime + fi); } else master.gain.value = g0; } master.connect(host.bus()); schedule(); timer = setInterval(schedule, 120); },
        stop(){ if(timer){ clearInterval(timer); timer = null; } if(master){ const m = master, ac = host.ac(); try{ if(ac){ m.gain.setTargetAtTime(0, ac.currentTime, .08); } setTimeout(() => { try{ m.disconnect(); }catch(e){} }, 600); }catch(e){} master = null; } name = ""; },
        setIntensity(v){ It = Math.max(0, Math.min(1, v)); },
        playing: () => !!timer, name: () => name, bars: () => bar
    };
}
