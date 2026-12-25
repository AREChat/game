// ===== NGワード（言ってはいけない言葉）の ふるい =====  // NG
// 2026-12-26：持ち主の 希望で「乱暴な言葉・悪口・下ネタ」は OK に した（大人の キャラだけ下ネタ OK）。 // NG
//   それでも止めるもの：差別の言葉、子どもを 性的に 見る言葉・性暴力、自分を 傷つける言葉、個人情報（電話番号・URL）、虫の 言葉。 // NG
//   こども・赤ちゃんの キャラ（opt.kid）は、下ネタも 止める。 // NG
// しらべかた：全角→半角・カタカナ→ひらがな・記号と 空白を 消して から、NG の 言葉が ふくまれて いないか 見る。 // NG
const RAW = {
  // 差別  // NG
  hate: ["ちょうせんじん","しなじん","がいじん","きちがい","きちがう","めくら","つんぼ","おし","かたわ","びっこ","こじき","ぶらく","えた","ひにん","しょうがいしゃ","ちゃんころ","くろんぼ","ほも","おかま","おとこおんな"],
  // 子どもを 性的に 見る言葉・性暴力（どのキャラでも 止める）  // NG
  exploit: ["ようじょ","ろり","ろりこん","しょた","しょたこん","れいぷ","ごうかん","ばいしゅん","じどうぽるの"],
  // 自分を 傷つける言葉  // NG
  selfharm: ["じさつ","じがい","しにたい"],
  // 下ネタ（こども・赤ちゃんの キャラだけ 止める）  // NG
  sexual: ["えっち","えろ","えろい","せっくす","おっぱい","ちんこ","ちんちん","まんこ","おまんこ","ぱんつみせ","はだか","ぬーど","わいせつ","ふうぞく","ぽるの","おなにー","ひわい","さかり","ぱいおつ","きんたま","ぺにす","ばいぶ","ふぇら","らぶほ"],
  // 虫の 言葉（このゲームには 虫は 一切 出さない）  // NG
  bugs: ["むし","蟲","ごきぶり","ごきぶ","がいちゅう","かぶとむし","くわがた","ちょうちょ","ちょうちょう","てんとうむし","だんごむし","かまきり","とんぼ","ばった","いなご","こおろぎ","すずむし","まつむし","せみ","みのむし","けむし","いもむし","あおむし","うじ","うじむし","みみず","なめくじ","かたつむり","やすで","むかで","げじげじ","さそり","くも の す","くものす","ごきぶり","ひあり","しろあり","はち","はえ","あぶ","かか","のみ","だに","しらみ","ほたる","かぶと","くわがたむし","てんとう","かげろう","ぶよ","ぼうふら","あり んこ","ありんこ","すからべ","ばいきん","ウイルス","びょうげんきん"],
  // 個人情報・つなぎ  // NG
  contact: ["らいん","line","ぱすわーど","じゅうしょ","でんわばんごう","めーるあどれす","いんすた","ついったー","つぃったー","でぃすこ","でぃすこーど","ゆーあーるえる","http","https","www","@","gmail","yahoo","どっとこむ","どっとじぇーぴー","じゅうしょは"]
};
// 虫に にた ひらがな の 注意：  // NG
//   たとえば「はち」「はえ」は 名前の 中に よく 出る ため、ひらがな 2文字は「ことば まるごと」だけ とめる。 // NG
const SHORT_EXACT = new Set(["はち","はえ","あぶ","かか","のみ","だに","うじ","せみ","えろ","えた","おし","むし"]);
const norm = (s) => {
  let t = String(s == null ? "" : s).normalize("NFKC").toLowerCase();
  t = t.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  t = t.replace(/ヴ|ゔ/g, "ぶ");
  return t;
};
const squash = (t) => t.replace(/[\s　ー〜~\-_・.,!?！？、。「」『』（）()\[\]{}*＊#＃+＋=＝/\\|'"`´^♪★☆♡♥]/g, "");
const LIST = []; Object.keys(RAW).forEach((k) => RAW[k].forEach((w) => { const n = squash(norm(w)); if(n) LIST.push([n, k]); }));
// 点や 数字を まぜて すりぬける ことを ふせぐ（0→お 1→い 3→さ ではなく、数字が 8けた 以上 つづく ものを 止める）
// 漢字の 言葉（読みが 漢字の まま 打たれても 止める）  // NG
const KANJI_BUG = /蠅|蜂|蚊|蟻|蜘蛛|蝶|蛾|蝉|百足|蛆|蛭|蜚蠊|蝗|蛙/;  // NG
const KANJI_HATE = /支那人|気違い|基地外|黒ん坊|穢多|土人|朝鮮人/;  // NG
const KANJI_EXPLOIT = /幼女|児童ポルノ|強姦|輪姦|売春|援交|援助交際/;  // NG
const KANJI_SELF = /自殺|自害|死にたい/;  // NG
const KANJI_SEXUAL = /性交|射精|自慰|乳首|陰茎|陰部|陰毛|全裸|裸|淫|猥|痴女|巨乳|爆乳|貧乳|童貞|処女|勃起|下着|性器|性欲|エロ|ヱロ/;  // NG
// 虫の 言葉は ひらがな の 一部でも 止める  // NG
const BUG_SUB = ["むし","せみ","ごきぶ","ほたる","くわがた","ちょうちょ","てんとうむ","かまきり","とんぼ"];
const PHONE = /(\d[\s\-ー]*){8,}/;
const URLISH = /(https?:|www\.|\.com|\.jp|\.net|\.org|@[a-z0-9_]+)/i;
export function check(text, opt){
  const kid = !!(opt && opt.kid);
  const raw = String(text == null ? "" : text), nk = raw.normalize("NFKC");
  const n = norm(raw);
  if(PHONE.test(n)) return {ok: false, why: "contact"};
  if(URLISH.test(n)) return {ok: false, why: "contact"};
  const sq = squash(n);
  if(/虫|蟲|🐛|🐜|🐝|🐞|🦋|🕷|🦗|🪲|🪳|🦂|🪰|🦟|🐌/.test(raw) || KANJI_BUG.test(nk)) return {ok: false, why: "bugs"};
  if(KANJI_HATE.test(nk)) return {ok: false, why: "hate"};
  if(KANJI_EXPLOIT.test(nk)) return {ok: false, why: "exploit"};
  if(KANJI_SELF.test(nk)) return {ok: false, why: "selfharm"};
  if(kid && (KANJI_SEXUAL.test(nk) || /sex|porn|hentai|penis|boob|nude/i.test(nk))) return {ok: false, why: "kid"};
  for(const w of BUG_SUB) if(sq.includes(w)) return {ok: false, why: "bugs"};
  for(const [w, k] of LIST){
    if(k === "sexual" && !kid) continue;
    const hit = (w.length <= 2 || SHORT_EXACT.has(w)) ? sq === w : sq.includes(w);
    if(hit) return {ok: false, why: k === "sexual" ? "kid" : k};
  }
  return {ok: true, why: ""};
}
// こども・赤ちゃんの キャラ（下ネタを 止める）
export const isKid = (h) => !!h && (h.voice === "b" || h.cls === "baby" || !!(h.look && (h.look.age === "k" || h.look.age === "b")));
export function clean(text, max){ return String(text == null ? "" : text).replace(/[\u0000-\u001f<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, max || 12); }
export const ngCount = LIST.length;
