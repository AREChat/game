// aregames（Swift版）：ARE ゲーム置き場の「一覧（shared/games-registry.json）」を読んで、見たり・検査したりする道具。
// Foundation だけで動きます（外のライブラリなし）。
//
//   swift build -c release
//   .build/release/aregames list [-root ../../..] [-lang ja]    … ゲームの 一覧を 出す
//   .build/release/aregames lint [-root ../../..] [-strict]     … 一覧の 形・ことば（4言語）・色・場所・虫 を検査（NG があれば 終了コード 1）
//
// Go 版（tools/go/aregames）・Kotlin 版（tools/kotlin/aregames）と おなじ 一覧を 読みます。
// ※ この環境には Swift の コンパイラが ないため、まだ コンパイルして 動かした 確認は できていません（README を見てください）。
import Foundation

let LANGS = ["ja", "en", "zh", "ko"]

struct Issue { let level: String; let msg: String }

func isMatch(_ pattern: String, _ s: String) -> Bool {
    return s.range(of: pattern, options: .regularExpression) != nil
}

func str(_ v: Any?) -> String { return (v as? String) ?? "" }
func dict(_ v: Any?) -> [String: Any] { return (v as? [String: Any]) ?? [:] }
func arr(_ v: Any?) -> [Any] { return (v as? [Any]) ?? [] }

func isBug(_ text: String) -> Bool {
    // 虫は 一切 出さない。語は 文字コードで 書く（虫チェックの道具に 自分が ひっかからないように）
    for u in text.unicodeScalars {
        let c = u.value
        if (c >= 0x1F41B && c <= 0x1F41E) || (c >= 0x1FAB0 && c <= 0x1FAB3) || c == 0x1F577 || c == 0x1F578 || c == 0x1F982 { return true }
        if c == 0x866B || c == 0x87F2 { return true }
    }
    return text.contains("\u{BC8C}\u{B808}") || text.contains("\u{ACE0}\u{CDA9}")
}

func load(_ root: String) throws -> [String: Any] {
    let url = URL(fileURLWithPath: root).appendingPathComponent("shared/games-registry.json")
    guard let data = try? Data(contentsOf: url) else {
        throw NSError(domain: "aregames", code: 1, userInfo: [NSLocalizedDescriptionKey: "一覧が よめません: \(url.path)"])
    }
    guard let obj = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
        throw NSError(domain: "aregames", code: 2, userInfo: [NSLocalizedDescriptionKey: "一覧の 形が ちがいます"])
    }
    return obj
}

func exists(_ root: String, _ rel: String, dir: Bool) -> Bool {
    var isDir: ObjCBool = false
    let ok = FileManager.default.fileExists(atPath: URL(fileURLWithPath: root).appendingPathComponent(rel).path, isDirectory: &isDir)
    return ok && isDir.boolValue == dir
}

func lint(_ root: String) -> [Issue] {
    var out: [Issue] = []
    func ng(_ m: String) { out.append(Issue(level: "NG", msg: m)) }
    func warn(_ m: String) { out.append(Issue(level: "警告", msg: m)) }
    let reg: [String: Any]
    do { reg = try load(root) } catch { return [Issue(level: "NG", msg: error.localizedDescription)] }
    if (reg["schema"] as? Int) != 1 { ng("schema は 1 のはず: \(String(describing: reg["schema"]))") }
    if (reg["langs"] as? [String]) ?? [] != LANGS { ng("langs は \(LANGS) のはず") }
    var genres = Set<String>()
    for g in arr(reg["genres"]) {
        let m = dict(g), id = str(m["id"])
        if !isMatch("^[a-z0-9-]+$", id) { ng("ジャンル \"\(id)\": id の 文字") }
        if genres.contains(id) { ng("ジャンル \"\(id)\": ダブり") }
        genres.insert(id)
        for k in ["name", "blurb"] { for l in LANGS { if str(dict(m[k])[l]).trimmingCharacters(in: .whitespaces).isEmpty { ng("ジャンル \(id): \(k).\(l) が ありません") } } }
    }
    var ids = Set<String>(), orders = Set<Int>()
    for g in arr(reg["games"]) {
        let m = dict(g), id = str(m["id"]), tag = "ゲーム \(id)"
        if !isMatch("^[a-z0-9-]+$", id) { ng("\(tag): id の 文字") }
        if ids.contains(id) { ng("\(tag): ダブり") }
        ids.insert(id)
        if !genres.contains(str(m["genre"])) { ng("\(tag): ジャンル \(str(m["genre"])) が ありません") }
        for k in ["c1", "c2"] { if !isMatch("^#[0-9a-fA-F]{6}$", str(m[k])) { ng("\(tag): \(k) は #rrggbb のはず: \(str(m[k]))") } }
        for k in ["name", "sub", "desc"] { for l in LANGS { if str(dict(m[k])[l]).trimmingCharacters(in: .whitespaces).isEmpty { ng("\(tag): \(k).\(l) が ありません") } } }
        if let o = m["order"] as? Int { if orders.contains(o) { ng("\(tag): order \(o) が ダブり") }; orders.insert(o) } else { ng("\(tag): order が ありません") }
        let href = str(m["href"])
        if (m["ext"] as? Bool) == true {
            if !isMatch("^https://arechat\\.github\\.io/", href) { ng("\(tag): 外のリンクは https://arechat.github.io/ だけ: \(href)") }
        } else {
            if !exists(root, str(m["folder"]), dir: true) { ng("\(tag): フォルダ \(str(m["folder"])) が ありません") }
            if !exists(root, href, dir: false) { ng("\(tag): \(href) が ありません") }
        }
        if let img = m["img"] as? String { if !exists(root, img, dir: false) { ng("\(tag): 画像 \(img) が ありません") } } else { warn("\(tag): img（サムネ）が ありません") }
        var parts: [String] = [str(m["emoji"])]
        for k in ["name", "sub", "desc"] { for l in LANGS { parts.append(str(dict(m[k])[l])) } }
        if isBug(parts.joined(separator: " ")) { ng("\(tag): 虫に あたる ことばや 絵文字") }
    }
    return out
}

func fail(_ m: String, _ code: Int32) -> Never {
    FileHandle.standardError.write((m + "\n").data(using: .utf8)!)
    exit(code)
}

let args = Array(CommandLine.arguments.dropFirst())
if args.isEmpty { fail("つかいかた: list | lint  [-root DIR] [-lang ja|en|zh|ko] [-strict]", 2) }
var root = ".", lang = "ja", strict = false
var i = 1
while i < args.count {
    if args[i] == "-root", i + 1 < args.count { root = args[i + 1]; i += 1 }
    else if args[i] == "-lang", i + 1 < args.count { lang = args[i + 1]; i += 1 }
    else if args[i] == "-strict" { strict = true }
    else { fail("しらない 引数: \(args[i])", 2) }
    i += 1
}

if args[0] == "list" {
    do {
        let reg = try load(root)
        var gn: [String: String] = [:]
        for g in arr(reg["genres"]) { gn[str(dict(g)["id"])] = str(dict(dict(g)["name"])[lang]) }
        let games = arr(reg["games"]).sorted { ((dict($0)["order"] as? Int) ?? 0) < ((dict($1)["order"] as? Int) ?? 0) }
        for g in games {
            let m = dict(g)
            let o = (m["order"] as? Int) ?? 0
            let name = str(dict(m["name"])[lang])
            print(String(format: "%2d  ", o) + str(m["id"]).padding(toLength: 14, withPad: " ", startingAt: 0) + " " + (gn[str(m["genre"])] ?? "").padding(toLength: 10, withPad: " ", startingAt: 0) + " " + name)
        }
    } catch { fail(error.localizedDescription, 1) }
} else if args[0] == "lint" {
    let issues = lint(root).sorted { $0.level < $1.level }
    var ng = 0, w = 0
    for x in issues { print("\(x.level): \(x.msg)"); if x.level == "NG" { ng += 1 } else { w += 1 } }
    let ok = ng == 0 && (!strict || w == 0)
    print(ok ? "OK（NG 0 ／ 警告 \(w)）" : "NG \(ng) ／ 警告 \(w)")
    exit(ok ? 0 : 1)
} else {
    fail("しらない コマンド: \(args[0])", 2)
}
